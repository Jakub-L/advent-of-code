import { MinHeap } from "@jakub-l/aoc-lib/data-structures";
import { readFile } from "@jakub-l/aoc-lib/input-parsing";
import { prod } from "@jakub-l/aoc-lib/math";

// Types
type Node = { id: string; dist: number };
type RegionMap = string[][];

// Constants
const START = "@";
const END = "S";
const WALL = "#";
const NEIGHBOURS = [
  [-1, 0],
  [0, -1],
  [0, 1],
  [1, 0]
];

// Input
const input: RegionMap[] = readFile(__dirname + "/input.txt", ["\n\n", "\n", ""]);

// Part 1
/**
 * Finds the minimum sum of instructions needed to get all robots in shelters using 
 * breadth-first search.
 * 
 * @param region - The layout of the region
 * @returns - The minimum number of instructions to get all robots in their shelters
 */
const getRegionSum = (region: RegionMap): number => {
  const spaces = new Set<string>();
  const starts = new Set<string>();
  const ends = new Set<string>();
  let sum = 0;

  for (let row = 0; row < region.length; row++) {
    for (let col = 0; col < region[row].length; col++) {
      const char = region[row][col];
      if (char === START) starts.add(`[${row},${col}]`);
      if (char === END) ends.add(`[${row},${col}]`);
      if (char !== WALL) spaces.add(`[${row},${col}]`);
    }
  }

  for (const start of starts) {
    const queue = new MinHeap<Node>([{ id: start, dist: 0 }], node => node.dist);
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
      for (const [dx, dy] of NEIGHBOURS) {
        const [xx, yy] = [x + dx, y + dy];
        if (spaces.has(`[${xx},${yy}]`)) queue.add({ id: `[${xx},${yy}]`, dist: dist + 1 });
      }
    }
  }
  return sum;
};

// Results
console.log(`Part 1: ${prod(input.map(getRegionSum))}`);
