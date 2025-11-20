/**
 * Application-wide constants
 */

/**
 * Animation and timing constants
 */
export const ANIMATION = {
  /** Delay between each step in path animation (milliseconds) */
  STEP_DELAY_MS: 100, // Faster animation - was 200ms
  /** Auto-run interval (seconds) */
  AUTO_RUN_INTERVAL_SECONDS: 60,
  /** Countdown update interval (milliseconds) */
  COUNTDOWN_UPDATE_MS: 1000,
} as const;

/**
 * API endpoints
 */
export const API = {
  RUN_BENCHMARK: "/api/run-benchmark",
} as const;

/**
 * Status messages
 */
export const STATUS_MESSAGES = {
  REACHED_EXIT: "Reached Exit",
  HIT_WALL: "Hit Wall",
  OUT_OF_BOUNDS: "Out of Bounds",
  DID_NOT_REACH_EXIT: "Incomplete",
  INVALID_FORMAT: "Invalid Format",
  ERROR: "Error",
} as const;

/**
 * Status colors for badges
 */
export const STATUS_COLORS = {
  REACHED_EXIT: {
    bg: "bg-green-500/20",
    text: "text-green-400",
    border: "border-green-500/30",
  },
  HIT_WALL: {
    bg: "bg-red-500/20",
    text: "text-red-400",
    border: "border-red-500/30",
  },
  OUT_OF_BOUNDS: {
    bg: "bg-orange-500/20",
    text: "text-orange-400",
    border: "border-orange-500/30",
  },
  DID_NOT_REACH_EXIT: {
    bg: "bg-yellow-500/20",
    text: "text-yellow-400",
    border: "border-yellow-500/30",
  },
  INVALID_FORMAT: {
    bg: "bg-purple-500/20",
    text: "text-purple-400",
    border: "border-purple-500/30",
  },
  ERROR: {
    bg: "bg-red-500/20",
    text: "text-red-400",
    border: "border-red-500/30",
  },
} as const;

/**
 * Status symbols
 */
export const STATUS_SYMBOLS = {
  REACHED_EXIT: "✓",
  HIT_WALL: "✗",
  OUT_OF_BOUNDS: "✗",
  DID_NOT_REACH_EXIT: "⚠",
  INVALID_FORMAT: "⚠",
  ERROR: "⚠",
} as const;
