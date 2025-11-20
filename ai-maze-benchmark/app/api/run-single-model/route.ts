/**
 * API route for running a single model benchmark
 */

import { NextRequest, NextResponse } from 'next/server';
import { generateMaze, validatePath, extractPathFromResponse } from '@/lib/maze';
import { callOpenRouter, generateMazePrompt } from '@/lib/openrouter';
import { MAZE_CONFIG } from '@/config/models';
import { ModelRun } from '@/lib/types';
import { createErrorResponse, validateRequiredFields } from '@/lib/api-utils';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { modelId, displayName, mazeData } = body;

    // Validate required fields
    const validation = validateRequiredFields(body, ['modelId']);
    if (!validation.valid) {
      return NextResponse.json(
        { error: `Missing required fields: ${validation.missing.join(', ')}` },
        { status: 400 }
      );
    }

    // Use provided maze or generate new one
    const maze = mazeData || generateMaze(MAZE_CONFIG.rows, MAZE_CONFIG.cols);
    const { grid, start, exit, optimalSteps } = maze;

    console.log(`Testing model: ${displayName || modelId}`);

    try {
      // Generate prompt
      const messages = generateMazePrompt(grid);

      // Call OpenRouter
      const startTime = Date.now();
      const response = await callOpenRouter({
        model: modelId,
        messages,
      });
      const duration = Date.now() - startTime;

      console.log(`${displayName || modelId} responded in ${duration}ms`);
      console.log(`Response preview: ${response.substring(0, 100)}...`);

      // Extract path from response
      const pathString = extractPathFromResponse(response);

      if (!pathString) {
        const result: ModelRun = {
          model: modelId,
          displayName: displayName || modelId,
          status: 'INVALID_FORMAT',
          stepsTaken: null,
          isOptimal: null,
          pathCells: [start],
          error: 'Could not find PATH: in response',
        };

        return NextResponse.json({
          ...result,
          maze: grid,
          start,
          exit,
          optimalSteps,
        });
      }

      // Validate path
      const validation = validatePath(grid, start, exit, pathString, optimalSteps);

      const result: ModelRun = {
        model: modelId,
        displayName: displayName || modelId,
        status: validation.status,
        stepsTaken: validation.stepsTaken,
        isOptimal: validation.isOptimal,
        pathCells: validation.pathCells,
        error: validation.error,
      };

      console.log(`${displayName || modelId}: ${validation.status} - ${validation.stepsTaken} steps`);

      return NextResponse.json({
        ...result,
        maze: grid,
        start,
        exit,
        optimalSteps,
      });

    } catch (error) {
      console.error(`Error with model ${displayName || modelId}:`, error);

      const result: ModelRun = {
        model: modelId,
        displayName: displayName || modelId,
        status: 'ERROR',
        stepsTaken: null,
        isOptimal: null,
        pathCells: [start],
        error: error instanceof Error ? error.message : 'Unknown error',
      };

      return NextResponse.json({
        ...result,
        maze: grid,
        start,
        exit,
        optimalSteps,
      });
    }

  } catch (error) {
    return createErrorResponse(error, 'Failed to run single model benchmark');
  }
}
