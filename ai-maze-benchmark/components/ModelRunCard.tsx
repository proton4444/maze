'use client';

/**
 * Card component for displaying a model's maze run with individual controls
 */

import { memo, useState, useCallback } from 'react';
import { ModelRun } from '@/lib/types';
import { Position, MazeData } from '@/lib/maze';
import { getStatusBadgeConfig, formatRunStats, classNames } from '@/lib/utils';
import { usePathAnimation } from '@/hooks/usePathAnimation';
import MazeGrid from './MazeGrid';

interface ModelRunCardProps {
  modelId: string;
  displayName: string;
  maze?: string[];
  start?: Position;
  exit?: Position;
  optimalSteps?: number;
  run?: ModelRun;
  sharedMazeData?: MazeData;
  onRunModel?: (modelId: string, displayName: string) => Promise<void>;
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
  optimalSteps?: number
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
  if (!optimalSteps) return null;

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
  modelId,
  displayName,
  maze,
  start,
  exit,
  optimalSteps,
  run,
  sharedMazeData,
  onRunModel,
}: ModelRunCardProps) => {
  const [isRunning, setIsRunning] = useState(false);
  const [localRun, setLocalRun] = useState<ModelRun | null>(run || null);

  const { currentStep, isAnimating } = usePathAnimation({
    pathCells: localRun?.pathCells || [],
    status: localRun?.status || 'ERROR',
  });

  const handleRunModel = useCallback(async () => {
    if (!onRunModel) return;

    setIsRunning(true);
    try {
      await onRunModel(modelId, displayName);
    } catch (error) {
      console.error('Error running model:', error);
    } finally {
      setIsRunning(false);
    }
  }, [onRunModel, modelId, displayName]);

  // Use run data if provided, otherwise show placeholder
  const displayMaze = maze || sharedMazeData?.grid || [];
  const displayStart = start || sharedMazeData?.start || { row: 0, col: 0 };
  const displayExit = exit || sharedMazeData?.exit || { row: 0, col: 0 };
  const displayOptimal = optimalSteps || sharedMazeData?.optimalSteps || 0;
  const displayRun = localRun || run;

  return (
    <div className="bg-gray-900 rounded-lg p-4 border border-gray-800 flex flex-col gap-3">
      {/* Model name and run button */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-white text-sm truncate">
            {displayName}
          </h3>
          <p className="text-xs text-gray-500 font-mono truncate">
            {modelId}
          </p>
        </div>
        {onRunModel && (
          <button
            onClick={handleRunModel}
            disabled={isRunning}
            className={classNames(
              'px-3 py-1 text-xs font-medium rounded transition-colors flex-shrink-0',
              isRunning
                ? 'bg-gray-700 text-gray-400 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700 text-white'
            )}
          >
            {isRunning ? 'Running...' : 'Start'}
          </button>
        )}
      </div>

      {/* Maze grid */}
      {displayMaze.length > 0 && (
        <div className="flex justify-center">
          <MazeGrid
            maze={displayMaze}
            start={displayStart}
            exit={displayExit}
            pathCells={displayRun?.pathCells || [displayStart]}
            currentStep={currentStep}
          />
        </div>
      )}

      {/* Status and stats */}
      {displayRun && (
        <div className="space-y-2">
          <StatusBadge status={displayRun.status} />
          <StatsText run={displayRun} optimalSteps={displayOptimal} />
          {isAnimating && (
            <p className="text-xs text-gray-500 italic">
              Animating step {currentStep + 1} of {displayRun.pathCells.length}...
            </p>
          )}
        </div>
      )}

      {/* Empty state */}
      {!displayRun && !isRunning && displayMaze.length === 0 && (
        <div className="text-center py-8 text-gray-500 text-sm">
          Click Start to run this model
        </div>
      )}
    </div>
  );
});

ModelRunCard.displayName = 'ModelRunCard';

export default ModelRunCard;
