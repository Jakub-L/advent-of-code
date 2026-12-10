import { readFile } from "@jakub-l/aoc-lib/input-parsing";
import { prod, sum } from "@jakub-l/aoc-lib/math";
import { gridDijkstra } from "@jakub-l/aoc-lib/pathfinding";

// Types
type Point = [row: number, col: number];
type RegionMap = string[][];

// Constants
const START = "@";
const END = "S";
const WALL = "#";

// Input
const input: RegionMap[] = readFile(__dirname + "/input.txt", ["\n\n", "\n", ""]);

// Part 1
const regionInstructionCount = (rawMap: RegionMap): number => {
  // Parse data
  const distanceGrid: number[][] = [];
  const startLocations: Point[] = [];
  const endLocations: Point[] = [];

  for (let row = 0; row < rawMap.length; row++) {
    let distanceRow = [];
    for (let col = 0; col < rawMap[row].length; col++) {
      const char = rawMap[row][col];
      if (char === START) startLocations.push([row, col]);
      if (char === END) endLocations.push([row, col]);
      distanceRow.push(char === WALL ? Infinity : 1);
    }
    distanceGrid.push(distanceRow);
  }

  // Find minimal distances
  const minimumDistances = startLocations.map(_ => Infinity);
  for (let i = 0; i < startLocations.length; i++) {
    for (const endLocation of endLocations) {
      const distance = gridDijkstra(distanceGrid, {
        start: startLocations[i],
        end: endLocation
      });
      minimumDistances[i] = Math.min(minimumDistances[i], distance);
    }
  }

  return sum(minimumDistances);
};

const findInstructionProduct = (regions: RegionMap[]): number =>
  prod(regions.map(regionInstructionCount));

// Results
console.log(findInstructionProduct(input));
