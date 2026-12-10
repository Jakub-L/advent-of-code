import { isSubsetOf } from "@jakub-l/aoc-lib/collections";
import { readFile } from "@jakub-l/aoc-lib/input-parsing";

// Type
type Point = [number, number];
type Grid = Record<string, string[]>;

// Constants
const UP: Point = [-1, 0];
const DOWN: Point = [1, 0];
const LEFT: Point = [0, -1];
const RIGHT: Point = [0, 1];

const TRACES: Record<string, Point[]> = {
  "|": [UP, DOWN],
  "-": [LEFT, RIGHT],
  F: [DOWN, RIGHT],
  "7": [DOWN, LEFT],
  L: [UP, RIGHT],
  J: [UP, LEFT],
  ".": [UP, DOWN, LEFT, RIGHT],
  "#": []
};

const COSTS: Record<string, number> = {
  "|": 2,
  "-": 3,
  F: 5,
  "7": 7,
  L: 11,
  J: 13,
  ".": 0,
  "#": 0
};

// Input
const input: string[][] = readFile(__dirname + "/input.txt", ["\n", ""]);

// Part 1 & 2
const isEqual = <T>(A: Set<T>, B: Set<T>): boolean => isSubsetOf(A, B) && isSubsetOf(B, A);

/**
 * Returns a deterministic string representing a grid. Since the grid is an object, insertion
 * order may not be preserved. This ensures that it's kept stable.
 *
 * @param grid - The trace grid
 * @returns String representation of the grid
 */
const getGridString = (grid: Grid) => {
  return JSON.stringify(
    Object.entries(grid)
      .sort(([keyA], [keyB]) => keyA.localeCompare(keyB))
      .map(([key, points]) => [key, [...points].sort((a, b) => a.localeCompare(b))])
  );
};

/**
 * Converts a raw input into a grid object
 *
 * The grid object is keyed by [row,col] position of each cell and represents the _possible_
 * connections, i.e. a `.` (damaged trace) could connect to all four locations. Only looks
 * at given locations and doens't consider neighbours or circuit board bounds.
 *
 * @param input - Raw input of characters at each trace location
 * @returns A Grid object representing the circuit board
 */
const buildGrid = (input: string[][]): Grid => {
  const grid: Grid = {};
  for (let row = 0; row < input.length; row++) {
    for (let col = 0; col < input[row].length; col++) {
      const char = input[row][col];
      const directions = TRACES[char];
      grid[JSON.stringify([row, col])] = directions.map(([dRow, dCol]) =>
        JSON.stringify([row + dRow, col + dCol])
      );
    }
  }
  return grid;
};

/**
 * Finds the traces on a damaged circuit board
 *
 * @param grid - The initial state of the trace grid
 * @param onlyCertain - Whether to "guess" at nodes, used for Part 2
 * @returns A repaired copy of the input grid
 */
const findTraces = (grid: Grid, onlyCertain: boolean = true): Grid => {
  const gridCopy: Record<string, string[]> = JSON.parse(JSON.stringify(grid));

  while (true) {
    const previousGrid = getGridString(gridCopy);

    for (let key in gridCopy) {
      if (gridCopy[key].length === 2) continue;

      // Remove connections where the neighbour doesn't exist or couldn't connect back
      gridCopy[key] = gridCopy[key].filter(p => p in gridCopy && gridCopy[p].includes(key));

      // Find constrained neighbours. If there are two neighbours who can't be changed
      // then this also constrains this location
      const constrainedNeighbours = gridCopy[key].filter(p => gridCopy[p].length === 2);
      if (constrainedNeighbours.length === 2) gridCopy[key] = constrainedNeighbours;

      // Additional trimming for part 2
      // If we have a single defined neighbour, we can move to that neighbour and then
      // further to its fixed neighbours. Eventually, we'll hit a node that isn't fixed
      // and has connections 'open'. We know this cannot connect back to our starting
      // node, since this would create a smaller loop within the circuit board.
      if (constrainedNeighbours.length === 1 && !onlyCertain) {
        let prev = key;
        let curr = constrainedNeighbours[0];

        while (gridCopy[curr].length === 2) {
          // There's only 2 neighbours and we need to find the one that isn't the node
          // we just came from
          const next = gridCopy[curr].find(p => p !== prev)!;
          prev = curr;
          curr = next;
        }

        // Once we find a final, flexible cell, we remove it from the original possible
        // connections
        gridCopy[key] = gridCopy[key].filter(p => p !== curr);
      }
    }

    if (previousGrid === getGridString(gridCopy)) return gridCopy;
  }
};

/**
 * Finds the printing time for a given grid
 *
 * @param grid - The trace grid
 * @returns The total printing time in microseconds
 */
const getPrintTime = (grid: Grid) => {
  let cost = 0;

  for (const [key, neighbours] of Object.entries(grid)) {
    const [row, col]: Point = JSON.parse(key);
    const neighbourSet = new Set(neighbours);

    for (const [char, directions] of Object.entries(TRACES)) {
      const traceSet = new Set(
        directions.map(([dRow, dCol]) => JSON.stringify([row + dRow, col + dCol]))
      );
      if (isEqual(traceSet, neighbourSet)) {
        cost += COSTS[char] * (1 + row + 1000 * col);
        break;
      }
    }
  }
  return cost;
};

// Results
const grid = buildGrid(input);
console.log(`Part 1: ${getPrintTime(findTraces(grid))}`);
console.log(`Part 2: ${getPrintTime(findTraces(grid, false))}`);
