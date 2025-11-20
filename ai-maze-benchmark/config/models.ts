/**
 * Configuration for LLM models to benchmark
 * Add or remove models from this list to customize the benchmark
 */

export interface ModelConfig {
  id: string;
  displayName: string;
}

export const MODELS: ModelConfig[] = [
  {
    id: "anthropic/claude-3.5-sonnet",
    displayName: "Claude 3.5 Sonnet",
  },
  {
    id: "openai/gpt-5.1",
    displayName: "GPT-5.1",
  },
  {
    id: "openai/gpt-4o",
    displayName: "GPT-4o",
  },
  {
    id: "google/gemini-2.0-flash-exp:free",
    displayName: "Gemini 2.0 Flash",
  },
  {
    id: "meta-llama/llama-3.1-70b-instruct",
    displayName: "Llama 3.1 70B",
  },
];

/**
 * Maze configuration
 */
export const MAZE_CONFIG = {
  rows: 11,
  cols: 19,
};
