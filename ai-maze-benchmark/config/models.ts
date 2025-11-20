/**
 * Configuration for LLM models to benchmark
 * Add or remove models from this list to customize the benchmark
 * Model IDs from: https://openrouter.ai/models
 */

export interface ModelConfig {
  id: string;
  displayName: string;
}

export const MODELS: ModelConfig[] = [
  {
    id: 'anthropic/claude-3.5-sonnet',
    displayName: 'Claude 3.5 Sonnet'
  },
  {
    id: 'openai/gpt-4o',
    displayName: 'GPT-4o'
  },
  {
    id: 'openai/gpt-4o-mini',
    displayName: 'GPT-4o Mini'
  },
  {
    id: 'google/gemini-2.0-flash-exp:free',
    displayName: 'Gemini 2.0 Flash'
  },
  {
    id: 'google/gemini-pro-1.5',
    displayName: 'Gemini Pro 1.5'
  },
  {
    id: 'meta-llama/llama-3.3-70b-instruct',
    displayName: 'Llama 3.3 70B'
  },
  {
    id: 'meta-llama/llama-3.1-70b-instruct',
    displayName: 'Llama 3.1 70B'
  },
  {
    id: 'meta-llama/llama-3.1-8b-instruct:free',
    displayName: 'Llama 3.1 8B'
  },
  {
    id: 'mistralai/mistral-7b-instruct:free',
    displayName: 'Mistral 7B'
  },
  {
    id: 'mistralai/mixtral-8x7b-instruct',
    displayName: 'Mixtral 8x7B'
  },
  {
    id: 'qwen/qwen-2-7b-instruct:free',
    displayName: 'Qwen 2 7B'
  },
  {
    id: 'anthropic/claude-3-haiku',
    displayName: 'Claude 3 Haiku'
  }
];

/**
 * Maze configuration
 */
export const MAZE_CONFIG = {
  rows: 11,
  cols: 19
};
