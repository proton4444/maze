/**
 * OpenRouter API integration
 */

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

export interface OpenRouterMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface OpenRouterRequest {
  model: string;
  messages: OpenRouterMessage[];
  temperature?: number;
  max_tokens?: number;
}

export interface OpenRouterResponse {
  id: string;
  choices: {
    message: {
      role: string;
      content: string;
    };
    finish_reason: string;
  }[];
  model: string;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

/**
 * Call OpenRouter API
 */
export async function callOpenRouter(
  request: OpenRouterRequest
): Promise<string> {
  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    throw new Error(
      'OPENROUTER_API_KEY environment variable is not set. ' +
      'Please add it to your .env.local file or Vercel environment variables.'
    );
  }

  const response = await fetch(OPENROUTER_API_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'https://github.com/your-username/ai-maze-benchmark',
      'X-Title': 'AI Maze Benchmark'
    },
    body: JSON.stringify({
      ...request,
      temperature: request.temperature ?? 0.1,
      max_tokens: request.max_tokens ?? 500
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `OpenRouter API error (${response.status}): ${errorText}`
    );
  }

  const data: OpenRouterResponse = await response.json();

  if (!data.choices || data.choices.length === 0) {
    throw new Error('No response from OpenRouter API');
  }

  return data.choices[0].message.content;
}

/**
 * Generate the maze-solving prompt
 */
export function generateMazePrompt(mazeGrid: string[]): OpenRouterMessage[] {
  const mazeText = mazeGrid.join('\n');

  return [
    {
      role: 'user',
      content: `You are solving a maze.

The maze is given as a grid of characters:
- '#' = wall (cannot move there)
- '.' = open space (you can move there)
- 'S' = start
- 'E' = exit

You can move one step at a time: up, down, left, or right (no diagonals).

Your task: find one valid path from S to E.

Output your answer ONLY as a single line:

PATH: <sequence>

where <sequence> is a string of characters using:
- U = move up
- D = move down
- L = move left
- R = move right

Example of a valid answer:
PATH: DDRRUL

Do not include explanations, code blocks, or anything else. Just output the PATH line.

Here is the maze:

${mazeText}`
    }
  ];
}
