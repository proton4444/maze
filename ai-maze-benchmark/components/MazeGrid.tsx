'use client';

/**
 * Component for rendering a maze grid with animated path
 */

import { memo, useMemo } from 'react';
import { Position } from '@/lib/maze';

interface MazeGridProps {
  maze: string[];
  start: Position;
  exit: Position;
  pathCells: Position[];
  currentStep: number;
}

/**
 * Cell component - renders a single maze cell
 */
const Cell = memo(({ className }: { className: string }) => (
  <div className={className} />
));

Cell.displayName = 'Cell';

/**
 * MazeGrid - renders the maze with path visualization
 */
const MazeGrid = memo(({
  maze,
  start,
  exit,
  pathCells,
  currentStep
}: MazeGridProps) => {
  const rows = maze.length;
  const cols = maze[0]?.length || 0;

  /**
   * Check if a cell is in the path up to current step
   */
  const isInPath = useMemo(() => {
    const pathSet = new Set<string>();
    pathCells.forEach((cell, idx) => {
      if (idx <= currentStep) {
        pathSet.add(`${cell.row},${cell.col}`);
      }
    });
    return (row: number, col: number) => pathSet.has(`${row},${col}`);
  }, [pathCells, currentStep]);

  /**
   * Check if a cell is the current position
   */
  const isCurrentPosition = useMemo(() => {
    if (currentStep < 0 || currentStep >= pathCells.length) {
      return () => false;
    }
    const current = pathCells[currentStep];
    return (row: number, col: number) =>
      current.row === row && current.col === col;
  }, [pathCells, currentStep]);

  /**
   * Get cell styling based on cell type and state
   */
  const getCellClass = (row: number, col: number, char: string): string => {
    const baseClass = 'aspect-square';

    // Walls
    if (char === '#') {
      return `${baseClass} bg-gray-700`;
    }

    // Start position
    if (char === 'S' || (row === start.row && col === start.col)) {
      return `${baseClass} bg-green-500`;
    }

    // Exit position
    if (char === 'E' || (row === exit.row && col === exit.col)) {
      return `${baseClass} bg-red-500`;
    }

    // Current position during animation
    if (isCurrentPosition(row, col)) {
      return `${baseClass} bg-yellow-400 animate-pulse`;
    }

    // Visited path
    if (isInPath(row, col)) {
      return `${baseClass} bg-blue-400`;
    }

    // Empty cell
    return `${baseClass} bg-gray-800`;
  };

  return (
    <div
      className="inline-grid gap-[1px] bg-gray-900 p-1 rounded"
      style={{
        gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
        maxWidth: '300px',
        width: '100%'
      }}
    >
      {maze.map((row, rowIdx) =>
        row.split('').map((char, colIdx) => (
          <Cell
            key={`${rowIdx}-${colIdx}`}
            className={getCellClass(rowIdx, colIdx, char)}
          />
        ))
      )}
    </div>
  );
});

MazeGrid.displayName = 'MazeGrid';

export default MazeGrid;
