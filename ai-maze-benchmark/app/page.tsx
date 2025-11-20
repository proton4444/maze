'use client';

/**
 * Main page for AI Maze Benchmark - Individual Model Control
 */

import { useState, useCallback, useEffect } from 'react';
import { generateMaze, MazeData } from '@/lib/maze';
import { MODELS, MAZE_CONFIG } from '@/config/models';
import { ModelRun } from '@/lib/types';
import ModelRunCard from '@/components/ModelRunCard';

/**
 * Home page - AI World Mazes benchmark interface
 */
export default function Home() {
  const [mazeData, setMazeData] = useState<MazeData | null>(null);
  const [modelRuns, setModelRuns] = useState<Map<string, ModelRun>>(new Map());
  const [runningModels, setRunningModels] = useState<Set<string>>(new Set());

  // Generate initial maze
  useEffect(() => {
    const maze = generateMaze(MAZE_CONFIG.rows, MAZE_CONFIG.cols);
    setMazeData(maze);
  }, []);

  // Generate new maze
  const handleNewMaze = useCallback(() => {
    const maze = generateMaze(MAZE_CONFIG.rows, MAZE_CONFIG.cols);
    setMazeData(maze);
    setModelRuns(new Map());
  }, []);

  // Run all models
  const handleRunAll = useCallback(async () => {
    if (!mazeData) return;

    for (const model of MODELS) {
      if (!runningModels.has(model.id)) {
        handleRunSingleModel(model.id, model.displayName);
      }
    }
  }, [mazeData, runningModels]);

  // Run a single model
  const handleRunSingleModel = useCallback(async (modelId: string, displayName: string) => {
    if (!mazeData) return;

    setRunningModels(prev => new Set(prev).add(modelId));

    try {
      const response = await fetch('/api/run-single-model', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          modelId,
          displayName,
          mazeData,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();

      // Update model runs
      setModelRuns(prev => {
        const newMap = new Map(prev);
        newMap.set(modelId, {
          model: data.model,
          displayName: data.displayName,
          status: data.status,
          stepsTaken: data.stepsTaken,
          isOptimal: data.isOptimal,
          pathCells: data.pathCells,
          error: data.error,
        });
        return newMap;
      });
    } catch (error) {
      console.error(`Error running model ${modelId}:`, error);

      // Set error state
      setModelRuns(prev => {
        const newMap = new Map(prev);
        newMap.set(modelId, {
          model: modelId,
          displayName,
          status: 'ERROR',
          stepsTaken: null,
          isOptimal: null,
          pathCells: mazeData ? [mazeData.start] : [],
          error: error instanceof Error ? error.message : 'Failed to run model',
        });
        return newMap;
      });
    } finally {
      setRunningModels(prev => {
        const newSet = new Set(prev);
        newSet.delete(modelId);
        return newSet;
      });
    }
  }, [mazeData]);

  // Calculate statistics
  const completedCount = Array.from(modelRuns.values()).filter(
    run => run.status === 'REACHED_EXIT'
  ).length;

  const optimalCount = Array.from(modelRuns.values()).filter(
    run => run.isOptimal === true
  ).length;

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur">
        <div className="container mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
            AI World Mazes
          </h1>
          <p className="text-gray-400 text-sm mt-2 max-w-2xl">
            Test different LLMs on maze-solving. Each model can be run individually with its own Start button.
            Models receive the same maze and must find a path from start (green) to exit (red).
          </p>
        </div>
      </header>

      {/* Controls */}
      <div className="container mx-auto px-4 py-6">
        <div className="flex flex-wrap items-center gap-4">
          <button
            onClick={handleNewMaze}
            className="px-6 py-2 bg-green-600 hover:bg-green-700 rounded-lg font-medium transition-colors"
          >
            Generate New Maze
          </button>

          <button
            onClick={handleRunAll}
            disabled={!mazeData || runningModels.size > 0}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:cursor-not-allowed rounded-lg font-medium transition-colors"
          >
            {runningModels.size > 0 ? `Running ${runningModels.size} models...` : 'Run All Models'}
          </button>

          {mazeData && (
            <div className="ml-auto text-sm text-gray-400 flex gap-4">
              <span>Optimal: {mazeData.optimalSteps} steps</span>
              <span>•</span>
              <span>Completed: {completedCount}/{MODELS.length}</span>
              <span>•</span>
              <span>Optimal: {optimalCount}/{MODELS.length}</span>
            </div>
          )}
        </div>
      </div>

      {/* Results grid */}
      {mazeData && (
        <div className="container mx-auto px-4 py-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {MODELS.map((model) => {
              const run = modelRuns.get(model.id);
              return (
                <ModelRunCard
                  key={model.id}
                  modelId={model.id}
                  displayName={model.displayName}
                  maze={mazeData.grid}
                  start={mazeData.start}
                  exit={mazeData.exit}
                  optimalSteps={mazeData.optimalSteps}
                  run={run}
                  sharedMazeData={mazeData}
                  onRunModel={handleRunSingleModel}
                />
              );
            })}
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="container mx-auto px-4 py-8 mt-12 border-t border-gray-800">
        <div className="text-center text-sm text-gray-500">
          <p>
            Built with Next.js, OpenRouter, and TypeScript.{' '}
            <a
              href="https://openrouter.ai/models"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-400 hover:text-blue-300"
            >
              View available models
            </a>
          </p>
          <p className="mt-2">
            Legend: Green = Start • Red = Exit • Yellow = Current • Blue = Visited • Gray = Wall
          </p>
        </div>
      </footer>
    </div>
  );
}
