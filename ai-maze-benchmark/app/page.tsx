'use client';

/**
 * Main page for AI Maze Benchmark
 */

import { useEffect } from 'react';
import { useBenchmark } from '@/hooks/useBenchmark';
import { useAutoRun } from '@/hooks/useAutoRun';
import { ANIMATION } from '@/lib/constants';
import ModelRunCard from '@/components/ModelRunCard';

/**
 * Home page - AI World Mazes benchmark interface
 */
export default function Home() {
  const { benchmarkData, loading, error, runBenchmark } = useBenchmark();
  const { autoRun, countdown, toggleAutoRun, resetCountdown } = useAutoRun({
    onTrigger: runBenchmark,
    intervalSeconds: ANIMATION.AUTO_RUN_INTERVAL_SECONDS,
  });

  // Run benchmark on initial load
  useEffect(() => {
    runBenchmark();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Reset countdown when benchmark completes
  useEffect(() => {
    if (benchmarkData && autoRun) {
      resetCountdown();
    }
  }, [benchmarkData, autoRun, resetCountdown]);

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur">
        <div className="container mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
            AI World Mazes
          </h1>
          <p className="text-gray-400 text-sm mt-2 max-w-2xl">
            Each tile shows a live maze run for a different LLM via OpenRouter.
            Models receive the same maze and must find a path from start (green) to exit (red).
          </p>
        </div>
      </header>

      {/* Controls */}
      <div className="container mx-auto px-4 py-6">
        <div className="flex flex-wrap items-center gap-4">
          <button
            onClick={runBenchmark}
            disabled={loading}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:cursor-not-allowed rounded-lg font-medium transition-colors"
          >
            {loading ? 'Running Benchmark...' : 'Run New Benchmark'}
          </button>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={autoRun}
              onChange={toggleAutoRun}
              className="w-4 h-4 rounded"
            />
            <span className="text-sm text-gray-300">
              Auto-run every {ANIMATION.AUTO_RUN_INTERVAL_SECONDS}s
              {autoRun && ` (next in ${countdown}s)`}
            </span>
          </label>

          {benchmarkData && (
            <div className="ml-auto text-sm text-gray-400">
              Optimal path: {benchmarkData.optimalSteps} steps
            </div>
          )}
        </div>
      </div>

      {/* Loading state */}
      {loading && !benchmarkData && (
        <div className="container mx-auto px-4 py-12">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            <p className="mt-4 text-gray-400">Running maze benchmark...</p>
          </div>
        </div>
      )}

      {/* Error state */}
      {error && (
        <div className="container mx-auto px-4 py-6">
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
            <p className="text-red-400 font-medium">Error</p>
            <p className="text-red-300 text-sm mt-1">{error}</p>
          </div>
        </div>
      )}

      {/* Results grid */}
      {benchmarkData && (
        <div className="container mx-auto px-4 py-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {benchmarkData.runs.map((run) => (
              <ModelRunCard
                key={run.model}
                run={run}
                maze={benchmarkData.maze}
                start={benchmarkData.start}
                exit={benchmarkData.exit}
                optimalSteps={benchmarkData.optimalSteps}
              />
            ))}
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="container mx-auto px-4 py-8 mt-12 border-t border-gray-800">
        <div className="text-center text-sm text-gray-500">
          <p>
            Built with Next.js, OpenRouter, and TypeScript.{' '}
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-400 hover:text-blue-300"
            >
              View source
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
