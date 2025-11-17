/**
 * Shared TypeScript types
 */

import { Position } from './maze';

export interface ModelRun {
  model: string;
  displayName: string;
  status: 'REACHED_EXIT' | 'HIT_WALL' | 'OUT_OF_BOUNDS' | 'DID_NOT_REACH_EXIT' | 'INVALID_FORMAT' | 'ERROR';
  stepsTaken: number | null;
  isOptimal: boolean | null;
  pathCells: Position[];
  error?: string;
}

export interface BenchmarkResult {
  maze: string[];
  start: Position;
  exit: Position;
  optimalSteps: number;
  runs: ModelRun[];
  timestamp: number;
}
