/**
 * Custom hook for auto-run functionality with countdown
 */

import { useState, useEffect, useCallback } from 'react';
import { ANIMATION } from '@/lib/constants';

export interface UseAutoRunReturn {
  autoRun: boolean;
  countdown: number;
  toggleAutoRun: () => void;
  resetCountdown: () => void;
}

interface UseAutoRunOptions {
  onTrigger: () => void | Promise<void>;
  intervalSeconds?: number;
}

/**
 * Hook for managing auto-run functionality with countdown timer
 */
export function useAutoRun({
  onTrigger,
  intervalSeconds = ANIMATION.AUTO_RUN_INTERVAL_SECONDS
}: UseAutoRunOptions): UseAutoRunReturn {
  const [autoRun, setAutoRun] = useState(false);
  const [countdown, setCountdown] = useState(intervalSeconds);

  const toggleAutoRun = useCallback(() => {
    setAutoRun(prev => !prev);
  }, []);

  const resetCountdown = useCallback(() => {
    setCountdown(intervalSeconds);
  }, [intervalSeconds]);

  // Auto-run interval effect
  useEffect(() => {
    if (!autoRun) return;

    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          onTrigger();
          return intervalSeconds;
        }
        return prev - 1;
      });
    }, ANIMATION.COUNTDOWN_UPDATE_MS);

    return () => clearInterval(interval);
  }, [autoRun, intervalSeconds, onTrigger]);

  return {
    autoRun,
    countdown,
    toggleAutoRun,
    resetCountdown,
  };
}
