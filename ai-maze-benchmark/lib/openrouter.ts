/**
 * OpenRouter API integration
 */

const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";

export interface OpenRouterMessage {
  role: "system" | "user" | "assistant";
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
  request: OpenRouterRequest,
): Promise<string> {
  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    throw new Error(
      "OPENROUTER_API_KEY environment variable is not set. " +
        "Please add it to your .env.local file or Vercel environment variables.",
    );
  }

  const response = await fetch(OPENROUTER_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "https://github.com/your-username/ai-maze-benchmark",
      "X-Title": "AI Maze Benchmark",
    },
    body: JSON.stringify({
      ...request,
      temperature: request.temperature ?? 0.1,
      max_tokens: request.max_tokens ?? 500,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`OpenRouter API error (${response.status}): ${errorText}`);
  }

  const data: OpenRouterResponse = await response.json();

  if (!data.choices || data.choices.length === 0) {
    throw new Error("No response from OpenRouter API");
  }

  return data.choices[0].message.content;
}

/**
 * Generate the maze-solving prompt
 */
export function generateMazePrompt(mazeGrid: string[]): OpenRouterMessage[] {
  const mazeText = mazeGrid.join("\n");

  return [
    {
      role: "user",
      content: `You are a maze-solving AI. Your goal is to find the shortest path from START to EXIT.

MAZE LEGEND:
• '#' = WALL (you cannot pass through walls)
• '.' = OPEN PATH (you can walk here)
• 'S' = START position
• 'E' = EXIT position

MOVEMENT RULES:
• You can only move ONE cell at a time
• Valid moves: UP, DOWN, LEFT, RIGHT (no diagonal movement)
• You must stay within the maze boundaries
• You cannot walk through walls '#'

YOUR TASK:
Find an efficient path from 'S' to 'E' using the smallest number of moves possible.

OUTPUT FORMAT:
You MUST respond with ONLY this exact format:

PATH: UDLRR...

Where:
• U = move UP (decrease row by 1)
• D = move DOWN (increase row by 1)
• L = move LEFT (decrease column by 1)
• R = move RIGHT (increase column by 1)

EXAMPLE:
If the solution requires moving down twice, then right three times, then up once:
PATH: DDRRRRU

IMPORTANT:
• Do NOT include any explanations, reasoning, or code blocks
• Do NOT include markdown formatting
• Output ONLY the PATH line
• Make sure your path is valid and reaches the exit

THE MAZE:

${mazeText}`,
    },
  ];
}
