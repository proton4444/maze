'use client';

/**
 * Card component for displaying a model's maze run
 */

import { memo } from 'react';
import { ModelRun } from '@/lib/types';
import { Position } from '@/lib/maze';
import { getStatusBadgeConfig, formatRunStats, classNames } from '@/lib/utils';
import { usePathAnimation } from '@/hooks/usePathAnimation';
import MazeGrid from './MazeGrid';

interface ModelRunCardProps {
  run: ModelRun;
  maze: string[];
  start: Position;
  exit: Position;
  optimalSteps: number;
}

/**
 * StatusBadge component - displays the run status
 */
const StatusBadge = memo(({ status }: { status: ModelRun['status'] }) => {
  const { symbol, message, colors } = getStatusBadgeConfig(status);

  return (
    <span
      className={classNames(
        'inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium border',
        colors.bg,
        colors.text,
        colors.border
      )}
    >
      {symbol} {message}
    </span>
  );
});

StatusBadge.displayName = 'StatusBadge';

/**
 * StatsText component - displays run statistics
 */
const StatsText = memo(({
  run,
  optimalSteps
}: {
  run: ModelRun;
  optimalSteps: number
}) => {
  // Error states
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

  // Format stats
  const statsText = formatRunStats(run, optimalSteps);

  if (!statsText) {
    return null;
  }

  return (
    <p className="text-xs text-gray-400">
      {statsText}
    </p>
  );
});

StatsText.displayName = 'StatsText';

/**
 * ModelRunCard - displays a single model's maze solving attempt
 */
const ModelRunCard = memo(({
  run,
  maze,
  start,
  exit,
  optimalSteps
}: ModelRunCardProps) => {
  const { currentStep, isAnimating } = usePathAnimation({
    pathCells: run.pathCells,
    status: run.status,
  });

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
        <StatusBadge status={run.status} />
        <StatsText run={run} optimalSteps={optimalSteps} />
        {isAnimating && (
          <p className="text-xs text-gray-500 italic">
            Animating step {currentStep + 1} of {run.pathCells.length}...
          </p>
        )}
      </div>
    </div>
  );
});

ModelRunCard.displayName = 'ModelRunCard';

export default ModelRunCard;
