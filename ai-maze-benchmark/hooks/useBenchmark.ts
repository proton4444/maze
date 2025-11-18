/**
 * Custom hook for managing benchmark state and operations
 */

import { useState, useCallback } from 'react';
import { BenchmarkResult } from '@/lib/types';
import { API } from '@/lib/constants';

export interface UseBenchmarkReturn {
  benchmarkData: BenchmarkResult | null;
  loading: boolean;
  error: string | null;
  runBenchmark: () => Promise<void>;
}

/**
 * Hook for fetching and managing benchmark data
 */
export function useBenchmark(): UseBenchmarkReturn {
  const [benchmarkData, setBenchmarkData] = useState<BenchmarkResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runBenchmark = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(API.RUN_BENCHMARK, {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data: BenchmarkResult = await response.json();
      setBenchmarkData(data);
    } catch (err) {
      console.error('Benchmark error:', err);
      setError(err instanceof Error ? err.message : 'Failed to run benchmark');
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    benchmarkData,
    loading,
    error,
    runBenchmark,
  };
}
