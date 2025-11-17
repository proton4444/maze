'use client';

/**
 * Card component for displaying a model's maze run
 */

import { useState, useEffect } from 'react';
import { ModelRun } from '@/lib/types';
import { Position } from '@/lib/maze';
import MazeGrid from './MazeGrid';

interface ModelRunCardProps {
  run: ModelRun;
  maze: string[];
  start: Position;
  exit: Position;
  optimalSteps: number;
}

export default function ModelRunCard({
  run,
  maze,
  start,
  exit,
  optimalSteps
}: ModelRunCardProps) {
  const [currentStep, setCurrentStep] = useState(-1);
  const [isAnimating, setIsAnimating] = useState(false);

  // Animation effect
  useEffect(() => {
    if (run.pathCells.length <= 1 || run.status === 'ERROR') {
      return;
    }

    setIsAnimating(true);
    setCurrentStep(0);

    const interval = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev >= run.pathCells.length - 1) {
          setIsAnimating(false);
          clearInterval(interval);
          return prev;
        }
        return prev + 1;
      });
    }, 200); // 200ms per step

    return () => clearInterval(interval);
  }, [run.pathCells.length, run.status]);

  // Status badge
  const getStatusBadge = () => {
    switch (run.status) {
      case 'REACHED_EXIT':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium bg-green-500/20 text-green-400 border border-green-500/30">
            ✓ Reached Exit
          </span>
        );
      case 'HIT_WALL':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium bg-red-500/20 text-red-400 border border-red-500/30">
            ✗ Hit Wall
          </span>
        );
      case 'OUT_OF_BOUNDS':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium bg-orange-500/20 text-orange-400 border border-orange-500/30">
            ✗ Out of Bounds
          </span>
        );
      case 'DID_NOT_REACH_EXIT':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium bg-yellow-500/20 text-yellow-400 border border-yellow-500/30">
            ⚠ Incomplete
          </span>
        );
      case 'INVALID_FORMAT':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium bg-purple-500/20 text-purple-400 border border-purple-500/30">
            ⚠ Invalid Format
          </span>
        );
      case 'ERROR':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium bg-red-500/20 text-red-400 border border-red-500/30">
            ⚠ Error
          </span>
        );
    }
  };

  // Stats text
  const getStatsText = () => {
    if (run.status === 'ERROR') {
      return (
        <p className="text-xs text-red-400">
          {run.error || 'Unknown error occurred'}
        </p>
      );
    }

    if (run.status === 'INVALID_FORMAT') {
      return (
        <p className="text-xs text-gray-400">
          {run.error || 'Invalid response format'}
        </p>
      );
    }

    if (run.stepsTaken === null) {
      return null;
    }

    const parts = [];

    parts.push(`${run.stepsTaken} steps`);

    if (run.status === 'REACHED_EXIT') {
      parts.push(`optimal: ${optimalSteps}`);
      if (run.isOptimal) {
        parts.push('🎯 OPTIMAL!');
      } else {
        const extra = run.stepsTaken - optimalSteps;
        parts.push(`(+${extra})`);
      }
    }

    return (
      <p className="text-xs text-gray-400">
        {parts.join(' • ')}
      </p>
    );
  };

  return (
    <div className="bg-gray-900 rounded-lg p-4 border border-gray-800 flex flex-col gap-3">
      {/* Model name */}
      <div>
        <h3 className="font-semibold text-white text-sm">
          {run.displayName}
        </h3>
        <p className="text-xs text-gray-500 font-mono">
          {run.model}
        </p>
      </div>

      {/* Maze grid */}
      <div className="flex justify-center">
        <MazeGrid
          maze={maze}
          start={start}
          exit={exit}
          pathCells={run.pathCells}
          currentStep={currentStep}
        />
      </div>

      {/* Status and stats */}
      <div className="space-y-2">
        {getStatusBadge()}
        {getStatsText()}
        {isAnimating && (
          <p className="text-xs text-gray-500 italic">
            Animating step {currentStep + 1} of {run.pathCells.length}...
          </p>
        )}
      </div>
    </div>
  );
}
