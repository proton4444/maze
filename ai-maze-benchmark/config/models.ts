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
    id: "anthropic/claude-3-opus",
    displayName: "Claude 3 Opus",
  },
  {
    id: "openai/gpt-4-turbo",
    displayName: "GPT-4 Turbo",
  },
  {
    id: "openai/gpt-4o-mini",
    displayName: "GPT-4o Mini",
  },
  {
    id: "google/gemini-2.0-flash-exp",
    displayName: "Gemini 2.0 Flash",
  },
  {
    id: "google/gemini-1.5-pro",
    displayName: "Gemini 1.5 Pro",
  },
  {
    id: "meta-llama/llama-3.1-70b-instruct",
    displayName: "Llama 3.1 70B",
  },
  {
    id: "meta-llama/llama-3.3-70b-instruct",
    displayName: "Llama 3.3 70B",
  },
  {
    id: "mistralai/mistral-large-2411",
    displayName: "Mistral Large 2411",
  },
  {
    id: "mistralai/mistral-small-24b",
    displayName: "Mistral Small 24B",
  },
  {
    id: "deepseek/deepseek-chat",
    displayName: "DeepSeek Chat",
  },
  {
    id: "qwen/qwen-2-72b-instruct",
    displayName: "Qwen 2 72B",
  },
];

/**
 * Maze configuration
 */
export const MAZE_CONFIG = {
  rows: 21, // Increased from 11
  cols: 31, // Increased from 19
};
