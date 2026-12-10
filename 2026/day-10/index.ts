import { MinHeap, Queue } from "@jakub-l/aoc-lib/data-structures";
import { readFile } from "@jakub-l/aoc-lib/input-parsing";
import { prod } from "@jakub-l/aoc-lib/math";

// Types
type BFSNode = { id: string; dist: number };
type AStarNode = { count: number; heur: number; botPositions: number[][] };
type Region = {
  spaces: Set<string>;
  starts: Set<string>;
  ends: Set<string>;
};

// Constants
const START = "@";
const END = "S";
const WALL = "#";
const MOVES = [
  [-1, 0],
  [0, -1],
  [0, 1],
  [1, 0]
];

// Input
const parseRegion = (rawRegion: string): Region => {
  const grid = rawRegion.split("\n").map(row => row.split(""));

  const spaces = new Set<string>();
  const starts = new Set<string>();
  const ends = new Set<string>();
  let sum = 0;

  for (let row = 0; row < grid.length; row++) {
    for (let col = 0; col < grid[row].length; col++) {
      const char = grid[row][col];
      if (char === START) starts.add(`[${row},${col}]`);
      if (char === END) ends.add(`[${row},${col}]`);
      if (char !== WALL) spaces.add(`[${row},${col}]`);
    }
  }

  return { spaces, starts, ends };
};

const input: Region[] = readFile(__dirname + "/input.txt", ["\n\n"], parseRegion);

// Part 1
/**
 * Finds the minimum sum of instructions needed to get all robots in shelters using
 * breadth-first search. In individual mode each robot can be moved separately
 *
 * @param region - The layout of the region
 * @returns - The minimum number of instructions to get all robots in their shelters
 */
const getIndividualModeSum = (region: Region): number => {
  const { spaces, starts, ends } = region;
  let sum = 0;

  for (const start of starts) {
    const queue = new MinHeap<BFSNode>([{ id: start, dist: 0 }], node => node.dist);
    const visited = new Set<string>();

    while (!queue.isEmpty) {
      const { id, dist } = queue.pop()!;
      if (visited.has(id)) continue;
      if (ends.has(id)) {
        sum += dist;
        break;
      }

      visited.add(id);
      const [x, y]: number[] = JSON.parse(id);
      for (const [dx, dy] of MOVES) {
        const [xx, yy] = [x + dx, y + dy];
        if (spaces.has(`[${xx},${yy}]`)) queue.add({ id: `[${xx},${yy}]`, dist: dist + 1 });
      }
    }
  }
  return sum;
};

// Part 2
/**
 * Finds the minimum sum of instructions needed to get all robots in shelters using
 * A* pathfinding algorithm. In broadcast mode each instruction moves all robots simultaneously.
 *
 * @param region - The layout of the region
 * @returns - The minimum number of instructions to get all robots in their shelters
 */
const getBroadcastModeSum = (region: Region): number => {
  const { spaces, starts, ends } = region;
  let sum = 0;

  // Compute the distance to the nearest shelter for every space
  const distanceToEnd = new Map<string, number>();
  const distanceQueue = new Queue(Array.from(ends).map(e => ({ id: e, dist: 0 })));

  while (!distanceQueue.isEmpty) {
    const { id, dist } = distanceQueue.dequeue()!;
    if (distanceToEnd.has(id) && distanceToEnd.get(id)! <= dist) continue;
    distanceToEnd.set(id, dist);
    const [x, y]: number[] = JSON.parse(id);
    for (const [dx, dy] of MOVES) {
      const [xx, yy] = [x + dx, y + dy];
      if (spaces.has(`[${xx},${yy}]`)) {
        distanceQueue.enqueue({ id: `[${xx},${yy}]`, dist: dist + 1 });
      }
    }
  }

  // Search through the graph by moving all the robots at the same time
  const startPoints: [number, number][] = Array.from(starts).map(p => JSON.parse(p));
  const startingNode: AStarNode = {
    count: 0,
    heur: 0,
    botPositions: startPoints
  };
  const queue = new MinHeap<AStarNode>([startingNode], n => n.heur);
  const visited = new Map<string, number>([[JSON.stringify(startingNode.botPositions), 0]]);

  while (!queue.isEmpty) {
    const { count, botPositions } = queue.pop()!;

    if (botPositions.every(pos => ends.has(JSON.stringify(pos)))) {
      sum += count;
      break;
    }

    for (const [dx, dy] of MOVES) {
      const newBotPos = botPositions.map(([x, y]) => {
        const newPos = [x + dx, y + dy];
        return spaces.has(JSON.stringify(newPos)) ? newPos : [x, y];
      });
      const newBotPosId = JSON.stringify(newBotPos);
      const newCount = count + 1;
      if (!visited.has(newBotPosId) || visited.get(newBotPosId)! > newCount) {
        // The heuristic is based on the maximum of all possible minimum distances to the ends
        // i.e. if we moved perfectly from here, what minimum number of instructions could
        // we possibly have.
        const minExtraCount = Math.max(
          ...newBotPos.map(p => distanceToEnd.get(JSON.stringify(p))!)
        );
        queue.add({
          count: newCount,
          heur: newCount + minExtraCount,
          botPositions: newBotPos
        });
        visited.set(newBotPosId, newCount);
      }
    }
  }

  return sum;
};

// Results
console.time("1");
console.log(`Part 1: ${prod(input.map(getIndividualModeSum))}`);
console.timeEnd("1");
console.time("2");
console.log(`Part 2: ${prod(input.map(getBroadcastModeSum))}`);
console.timeEnd("2");
