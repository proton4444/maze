/**
 * Custom hook for animating maze path
 */

import { useState, useEffect } from 'react';
import { Position } from '@/lib/maze';
import { ANIMATION } from '@/lib/constants';

export interface UsePathAnimationReturn {
  currentStep: number;
  isAnimating: boolean;
}

interface UsePathAnimationOptions {
  pathCells: Position[];
  status: string;
  stepDelayMs?: number;
}

/**
 * Hook for animating path traversal through maze
 */
export function usePathAnimation({
  pathCells,
  status,
  stepDelayMs = ANIMATION.STEP_DELAY_MS
}: UsePathAnimationOptions): UsePathAnimationReturn {
  const [currentStep, setCurrentStep] = useState(-1);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    // Skip animation for errors or single-cell paths
    if (pathCells.length <= 1 || status === 'ERROR') {
      setCurrentStep(-1);
      setIsAnimating(false);
      return;
    }

    setIsAnimating(true);
    setCurrentStep(0);

    const interval = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev >= pathCells.length - 1) {
          setIsAnimating(false);
          clearInterval(interval);
          return prev;
        }
        return prev + 1;
      });
    }, stepDelayMs);

    return () => clearInterval(interval);
  }, [pathCells.length, status, stepDelayMs]);

  return {
    currentStep,
    isAnimating,
  };
}
