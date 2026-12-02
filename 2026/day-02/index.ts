import { readFile } from "@jakub-l/aoc-lib/input-parsing";
import { sum } from "@jakub-l/aoc-lib/math";

// Types
type Waypoint = "r" | "o" | "y" | "g" | "b" | "v";

// Constants
const STARTING_NODE: Waypoint = "r";
const POSITIONS: Record<Waypoint, number> = { r: 0, o: 1, y: 2, g: 3, b: 4, v: 5 };
const SIZE = Object.keys(POSITIONS).length;

// Input
const input: Waypoint[] = readFile(__dirname + "/input.txt", [""]);

// Part 1
const distance = (origin: Waypoint, target: Waypoint): number => {
  return 1 + ((POSITIONS[target] - POSITIONS[origin] + SIZE - 1) % SIZE);
};

const getTotalDistance = (input: Waypoint[]): number => {
  return sum(input.map((target, i, arr) => distance(arr[i - 1] ?? STARTING_NODE, target)));
};

// Part 2
const findMaximumDistance = (input: Waypoint[]): number => {
  let current: Waypoint = "r";
  let waypoints = input.toSorted((a, b) => distance(current, b) - distance(current, a));
  let totalDistance = 0;

  while (waypoints.length > 0) {
    const target = waypoints.shift()!;
    totalDistance += distance(current, target);
    current = target;
    waypoints = waypoints.toSorted((a, b) => distance(current, b) - distance(current, a));
  }

  return totalDistance;
};

// Results
console.log(`Part 1: ${getTotalDistance(input)}`);
console.log(`Part 2: ${findMaximumDistance(input)}`);
