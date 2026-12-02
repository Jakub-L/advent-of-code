import { readFile } from "@jakub-l/aoc-lib/input-parsing";
import { sum } from "@jakub-l/aoc-lib/math";

const POSITIONS: Record<string, number> = { r: 0, o: 1, y: 2, g: 3, b: 4, v: 5 };
const SIZE = Object.keys(POSITIONS).length;

// Input
const input: string[] = readFile(__dirname + "/input.txt", [""]);

// Part 1
const distance = (origin: string, target: string): number =>
  1 + ((POSITIONS[target] - POSITIONS[origin] + SIZE - 1) % SIZE);

const getTotalDistance = (input: string[]): number =>
  sum(input.map((e, i, arr) => distance(arr[i - 1] ?? "r", e)));

// Results
console.log(`Part 1: ${getTotalDistance(input)}`);
