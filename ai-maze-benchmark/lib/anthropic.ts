/**
 * Anthropic API integration
 */

import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export interface AnthropicMessage {
  role: "user" | "assistant";
  content: string;
}

export interface AnthropicRequest {
  model: string;
  messages: AnthropicMessage[];
  temperature?: number;
  max_tokens?: number;
}

/**
 * Call Anthropic API
 */
export async function callAnthropic(
  request: AnthropicRequest
): Promise<string> {
  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    throw new Error(
      "ANTHROPIC_API_KEY environment variable is not set. " +
        "Please add it to your .env.local file or Vercel environment variables."
    );
  }

  const response = await client.messages.create({
    model: request.model,
    max_tokens: request.max_tokens ?? 500,
    temperature: request.temperature ?? 0.1,
    messages: request.messages,
  });

  if (!response.content || response.content.length === 0) {
    throw new Error("No response from Anthropic API");
  }

  const content = response.content[0];
  if (content.type !== "text") {
    throw new Error("Unexpected response type from Anthropic API");
  }

  return content.text;
}

/**
 * Generate the maze-solving prompt
 */
export function generateMazePrompt(mazeGrid: string[]): AnthropicMessage[] {
  const mazeText = mazeGrid.join("\n");

  return [
    {
      role: "user",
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

${mazeText}`,
    },
  ];
}
