import { readFile } from "@jakub-l/aoc-lib/input-parsing";
import { prod } from "@jakub-l/aoc-lib/math";
import { Counter } from "@jakub-l/aoc-lib/collections";

// Input
const input: string[] = readFile(__dirname + "/input.txt", ["\n"], Number);

// Part 1 & 2
const counts = new Counter(input);
const part1 = prod(counts.mostCommon(3).map(([id]) => id));
const part2 = prod(counts.leastCommon(3).map(([id]) => id));

// Results
console.log(`Part 1: ${part1}`);
console.log(`Part 2: ${part2}`);
