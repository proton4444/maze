/**
 * Utility functions
 */

import { ModelRun } from './types';
import { STATUS_MESSAGES, STATUS_COLORS, STATUS_SYMBOLS } from './constants';

/**
 * Get status badge configuration
 */
export function getStatusBadgeConfig(status: ModelRun['status']) {
  return {
    symbol: STATUS_SYMBOLS[status],
    message: STATUS_MESSAGES[status],
    colors: STATUS_COLORS[status],
  };
}

/**
 * Format stats text for a model run
 */
export function formatRunStats(run: ModelRun, optimalSteps: number): string | null {
  if (run.status === 'ERROR' || run.status === 'INVALID_FORMAT') {
    return run.error || null;
  }

  if (run.stepsTaken === null) {
    return null;
  }

  const parts: string[] = [];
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

  return parts.join(' • ');
}

/**
 * Combine CSS class names, filtering out falsy values
 */
export function classNames(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ');
}
