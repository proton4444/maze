/**
 * API route for running maze benchmark
 */

import { NextResponse } from "next/server";
import {
  generateMaze,
  validatePath,
  extractPathFromResponse,
} from "@/lib/maze";
import { callOpenRouter, generateMazePrompt } from "@/lib/openrouter";
import { MODELS, MAZE_CONFIG } from "@/config/models";
import { BenchmarkResult, ModelRun } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  try {
    // Generate a new maze
    const mazeData = generateMaze(MAZE_CONFIG.rows, MAZE_CONFIG.cols);
    const { grid, start, exit, optimalSteps } = mazeData;

    console.log("Generated maze with optimal path length:", optimalSteps);

    // Run benchmark for each model
    const runs: ModelRun[] = [];

    for (const modelConfig of MODELS) {
      console.log(`Testing model: ${modelConfig.displayName}`);

      try {
        // Generate prompt
        const messages = generateMazePrompt(grid);

        // Call OpenRouter
        const startTime = Date.now();
        const response = await callOpenRouter({
          model: modelConfig.id,
          messages,
        });
        const duration = Date.now() - startTime;

        console.log(`${modelConfig.displayName} responded in ${duration}ms`);
        console.log(`Response: ${response.substring(0, 100)}...`);

        // Extract path from response
        const pathString = extractPathFromResponse(response);

        if (!pathString) {
          runs.push({
            model: modelConfig.id,
            displayName: modelConfig.displayName,
            status: "INVALID_FORMAT",
            stepsTaken: null,
            isOptimal: null,
            pathCells: [start],
            error: "Could not find PATH: in response",
          });
          continue;
        }

        // Validate path
        const validation = validatePath(
          grid,
          start,
          exit,
          pathString,
          optimalSteps,
        );

        runs.push({
          model: modelConfig.id,
          displayName: modelConfig.displayName,
          status: validation.status,
          stepsTaken: validation.stepsTaken,
          isOptimal: validation.isOptimal,
          pathCells: validation.pathCells,
          error: validation.error,
        });

        console.log(
          `${modelConfig.displayName}: ${validation.status} - ${validation.stepsTaken} steps`,
        );
      } catch (error) {
        console.error(`Error with model ${modelConfig.displayName}:`, error);

        runs.push({
          model: modelConfig.id,
          displayName: modelConfig.displayName,
          status: "ERROR",
          stepsTaken: null,
          isOptimal: null,
          pathCells: [start],
          error: error instanceof Error ? error.message : "Unknown error",
        });
      }
    }

    const result: BenchmarkResult = {
      maze: grid,
      start,
      exit,
      optimalSteps,
      runs,
      timestamp: Date.now(),
    };

    return NextResponse.json(result);
  } catch (error) {
    console.error("Benchmark error:", error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unknown error",
        details: "Failed to run benchmark",
      },
      { status: 500 },
    );
  }
}

export async function GET() {
  return POST();
}
