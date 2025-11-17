'use client';

/**
 * Component for rendering a maze grid
 */

import { Position } from '@/lib/maze';

interface MazeGridProps {
  maze: string[];
  start: Position;
  exit: Position;
  pathCells: Position[];
  currentStep: number;
}

export default function MazeGrid({
  maze,
  start,
  exit,
  pathCells,
  currentStep
}: MazeGridProps) {
  const rows = maze.length;
  const cols = maze[0]?.length || 0;

  // Check if a cell is in the path up to current step
  const isInPath = (row: number, col: number): boolean => {
    return pathCells.some((cell, idx) =>
      idx <= currentStep && cell.row === row && cell.col === col
    );
  };

  // Check if a cell is the current position
  const isCurrentPosition = (row: number, col: number): boolean => {
    if (currentStep < 0 || currentStep >= pathCells.length) return false;
    const current = pathCells[currentStep];
    return current.row === row && current.col === col;
  };

  // Get cell styling
  const getCellClass = (row: number, col: number, char: string): string => {
    const baseClass = 'aspect-square';

    if (char === '#') {
      return `${baseClass} bg-gray-700`;
    }

    if (char === 'S' || (row === start.row && col === start.col)) {
      return `${baseClass} bg-green-500`;
    }

    if (char === 'E' || (row === exit.row && col === exit.col)) {
      return `${baseClass} bg-red-500`;
    }

    if (isCurrentPosition(row, col)) {
      return `${baseClass} bg-yellow-400 animate-pulse`;
    }

    if (isInPath(row, col)) {
      return `${baseClass} bg-blue-400`;
    }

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
          <div
            key={`${rowIdx}-${colIdx}`}
            className={getCellClass(rowIdx, colIdx, char)}
          />
        ))
      )}
    </div>
  );
}
