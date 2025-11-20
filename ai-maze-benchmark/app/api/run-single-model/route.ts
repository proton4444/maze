/**
 * API route for running a single model on a maze
 */

import { NextResponse } from "next/server";
import { validatePath, extractPathFromResponse, MazeData } from "@/lib/maze";
import { callOpenRouter, generateMazePrompt } from "@/lib/openrouter";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { modelId, displayName, mazeData } = body as {
      modelId: string;
      displayName: string;
      mazeData: MazeData;
    };

    if (!modelId || !displayName || !mazeData) {
      return NextResponse.json(
        { error: "Missing required parameters" },
        { status: 400 },
      );
    }

    console.log(`Testing model: ${displayName}`);

    try {
      // Generate prompt
      const messages = generateMazePrompt(mazeData.grid);

      // Call OpenRouter
      const startTime = Date.now();
      const response = await callOpenRouter({
        model: modelId,
        messages,
      });
      const duration = Date.now() - startTime;

      console.log(`${displayName} responded in ${duration}ms`);
      console.log(`Response: ${response.substring(0, 100)}...`);

      // Extract path from response
      const pathString = extractPathFromResponse(response);

      if (!pathString) {
        return NextResponse.json({
          model: modelId,
          displayName,
          status: "INVALID_FORMAT",
          stepsTaken: null,
          isOptimal: null,
          pathCells: [mazeData.start],
          error: "Could not find PATH: in response",
        });
      }

      // Validate path
      const validation = validatePath(
        mazeData.grid,
        mazeData.start,
        mazeData.exit,
        pathString,
        mazeData.optimalSteps,
      );

      console.log(
        `${displayName}: ${validation.status} - ${validation.stepsTaken} steps`,
      );

      return NextResponse.json({
        model: modelId,
        displayName,
        status: validation.status,
        stepsTaken: validation.stepsTaken,
        isOptimal: validation.isOptimal,
        pathCells: validation.pathCells,
        error: validation.error,
      });
    } catch (error) {
      console.error(`Error with model ${displayName}:`, error);

      return NextResponse.json({
        model: modelId,
        displayName,
        status: "ERROR",
        stepsTaken: null,
        isOptimal: null,
        pathCells: [mazeData.start],
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  } catch (error) {
    console.error("API error:", error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unknown error",
        details: "Failed to run model",
      },
      { status: 500 },
    );
  }
}
