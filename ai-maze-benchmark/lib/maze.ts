/**
 * Maze generation and solving utilities
 */

export interface Position {
  row: number;
  col: number;
}

export interface MazeData {
  grid: string[];
  start: Position;
  exit: Position;
  optimalSteps: number;
}

export interface PathValidationResult {
  status:
    | "REACHED_EXIT"
    | "HIT_WALL"
    | "OUT_OF_BOUNDS"
    | "DID_NOT_REACH_EXIT"
    | "INVALID_FORMAT";
  pathCells: Position[];
  stepsTaken: number | null;
  isOptimal: boolean | null;
  error?: string;
}

/**
 * Generate a random maze using recursive backtracker algorithm
 */
export function generateMaze(rows: number = 11, cols: number = 19): MazeData {
  // Ensure odd dimensions for perfect maze generation
  const actualRows = rows % 2 === 0 ? rows + 1 : rows;
  const actualCols = cols % 2 === 0 ? cols + 1 : cols;

  // Initialize grid with all walls
  const grid: string[][] = Array(actualRows)
    .fill(null)
    .map(() => Array(actualCols).fill("#"));

  // Recursive backtracker maze generation
  function carve(row: number, col: number) {
    grid[row][col] = ".";

    // Define directions: up, right, down, left
    const directions: [number, number][] = [
      [-2, 0],
      [0, 2],
      [2, 0],
      [0, -2],
    ];

    // Shuffle directions
    for (let i = directions.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [directions[i], directions[j]] = [directions[j], directions[i]];
    }

    for (const [dr, dc] of directions) {
      const newRow = row + dr;
      const newCol = col + dc;

      if (
        newRow > 0 &&
        newRow < actualRows - 1 &&
        newCol > 0 &&
        newCol < actualCols - 1 &&
        grid[newRow][newCol] === "#"
      ) {
        // Carve the wall between current cell and new cell
        grid[row + dr / 2][col + dc / 2] = ".";
        carve(newRow, newCol);
      }
    }
  }

  // Start carving from position (1, 1)
  carve(1, 1);

  // Set start and exit positions (ensure they are on open cells)
  const start: Position = { row: 1, col: 1 };
  const exit: Position = { row: actualRows - 2, col: actualCols - 2 };

  // Ensure start and exit are open spaces
  grid[start.row][start.col] = ".";
  grid[exit.row][exit.col] = ".";

  // Convert grid to string array and mark start/exit
  const gridStrings = grid.map((row, r) =>
    row
      .map((cell, c) => {
        if (r === start.row && c === start.col) return "S";
        if (r === exit.row && c === exit.col) return "E";
        return cell;
      })
      .join(""),
  );

  // Calculate optimal path length
  const optimalSteps = calculateShortestPath(gridStrings, start, exit);

  return {
    grid: gridStrings,
    start,
    exit,
    optimalSteps,
  };
}

/**
 * Calculate shortest path using BFS
 */
function calculateShortestPath(
  grid: string[],
  start: Position,
  exit: Position,
): number {
  const rows = grid.length;
  const cols = grid[0].length;
  const visited = new Set<string>();
  const queue: { pos: Position; steps: number }[] = [{ pos: start, steps: 0 }];

  visited.add(`${start.row},${start.col}`);

  const directions: [number, number][] = [
    [-1, 0], // up
    [1, 0], // down
    [0, -1], // left
    [0, 1], // right
  ];

  while (queue.length > 0) {
    const { pos, steps } = queue.shift()!;

    if (pos.row === exit.row && pos.col === exit.col) {
      return steps;
    }

    for (const [dr, dc] of directions) {
      const newRow = pos.row + dr;
      const newCol = pos.col + dc;
      const key = `${newRow},${newCol}`;

      if (
        newRow >= 0 &&
        newRow < rows &&
        newCol >= 0 &&
        newCol < cols &&
        !visited.has(key) &&
        grid[newRow].charAt(newCol) !== "#"
      ) {
        visited.add(key);
        queue.push({
          pos: { row: newRow, col: newCol },
          steps: steps + 1,
        });
      }
    }
  }

  // Should never reach here in a valid maze
  return -1;
}

/**
 * Validate and simulate a path through the maze
 */
export function validatePath(
  grid: string[],
  start: Position,
  exit: Position,
  pathString: string,
  optimalSteps: number,
): PathValidationResult {
  // Clean and validate path string
  const cleanPath = pathString.trim().toUpperCase();

  if (!/^[UDLR]+$/.test(cleanPath)) {
    return {
      status: "INVALID_FORMAT",
      pathCells: [],
      stepsTaken: null,
      isOptimal: null,
      error: "Path must only contain U, D, L, R characters",
    };
  }

  const rows = grid.length;
  const cols = grid[0].length;
  const pathCells: Position[] = [{ ...start }];
  let currentPos = { ...start };

  // Direction mappings
  const directionMap: Record<string, [number, number]> = {
    U: [-1, 0],
    D: [1, 0],
    L: [0, -1],
    R: [0, 1],
  };

  // Simulate each step
  for (const move of cleanPath) {
    const [dr, dc] = directionMap[move];
    currentPos.row += dr;
    currentPos.col += dc;

    // Check out of bounds
    if (
      currentPos.row < 0 ||
      currentPos.row >= rows ||
      currentPos.col < 0 ||
      currentPos.col >= cols
    ) {
      return {
        status: "OUT_OF_BOUNDS",
        pathCells,
        stepsTaken: pathCells.length - 1,
        isOptimal: false,
        error: `Moved out of bounds at step ${pathCells.length}`,
      };
    }

    // Check wall collision
    const cellChar = grid[currentPos.row].charAt(currentPos.col);
    if (cellChar === "#") {
      return {
        status: "HIT_WALL",
        pathCells,
        stepsTaken: pathCells.length - 1,
        isOptimal: false,
        error: `Hit wall at position (${currentPos.row}, ${currentPos.col})`,
      };
    }

    pathCells.push({ ...currentPos });
  }

  // Check if reached exit
  if (currentPos.row === exit.row && currentPos.col === exit.col) {
    return {
      status: "REACHED_EXIT",
      pathCells,
      stepsTaken: cleanPath.length,
      isOptimal: cleanPath.length === optimalSteps,
    };
  }

  return {
    status: "DID_NOT_REACH_EXIT",
    pathCells,
    stepsTaken: cleanPath.length,
    isOptimal: false,
    error: `Stopped at (${currentPos.row}, ${currentPos.col}), exit is at (${exit.row}, ${exit.col})`,
  };
}

/**
 * Extract path from model response
 */
export function extractPathFromResponse(response: string): string | null {
  // Look for "PATH:" followed by the path
  const match = response.match(/PATH:\s*([UDLR]+)/i);
  return match ? match[1] : null;
}
