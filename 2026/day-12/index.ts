import type { DijkstraGraph } from "@jakub-l/aoc-lib/pathfinding";
import { readFile } from "@jakub-l/aoc-lib/input-parsing";
import { dijkstra } from "@jakub-l/aoc-lib/pathfinding";

// Types
type RoomDefinition = {
  id: string;
  mundane: string[][];
  recursive: string[][];
};
type Point = [row: number, col: number];
type Path = DijkstraGraph<Point>[number];

// Constants
const WALL = "#";
const MOVES: [dRow: number, dCol: number][] = [
  [-1, 0],
  [0, -1],
  [0, 1],
  [1, 0]
];

// Input
const parseRoomSchematic = (roomSchematic: string): RoomDefinition => {
  const [name, recursive, mundane] = roomSchematic.split("\n\n");
  const [_, id] = /Room \"(\w+)\"/.exec(name)!;

  return {
    id,
    mundane: mundane.split("\n").map(line => line.split("")),
    recursive: recursive.split("\n").map(line => line.split(""))
  };
};

const input: RoomDefinition[] = readFile(
  __dirname + "/input.txt",
  ["\n\n\n"],
  parseRoomSchematic
);

// Part 1
/** Finds the shortest path for each unordered pair of room exits. */
const findExitPaths = (graph: DijkstraGraph<Point>, size: number): Path[] => {
  const halfSize = Math.floor(size / 2);
  const exits: Point[] = [
    [0, halfSize],
    [halfSize, 0],
    [halfSize, size - 1],
    [size - 1, halfSize]
  ];
  const paths: Path[] = [];

  for (const [index, from] of exits.entries()) {
    for (const to of exits.slice(index + 1)) {
      if (from[0] === to[0] && from[1] === to[1]) continue;
      const distance = dijkstra({ graph, start: from, end: to });
      if (distance !== -1) paths.push({ from, to, distance });
    }
  }

  return paths;
};

class Room {
  id: string;
  /** The size of the room, assuming square */
  readonly size: number;
  /** The recursive layout of the room */
  readonly recursive: string[][];
  /** Shortest paths between the mundane exits */
  readonly mundanePaths: Path[];

  /**
   * Creates a new room
   *
   * @param definition - The definition of the room
   */
  constructor(definition: RoomDefinition) {
    this.id = definition.id;
    this.size = definition.mundane.length;
    this.recursive = definition.recursive;

    const graph: DijkstraGraph<Point> = [];
    for (let row = 0; row < definition.mundane.length; row++) {
      for (let col = 0; col < definition.mundane[row].length; col++) {
        if (definition.mundane[row][col] === WALL) continue;
        const from: Point = [row, col];
        for (const [dRow, dCol] of MOVES) {
          const [nextRow, nextCol] = [row + dRow, col + dCol];
          const char = definition.mundane[nextRow]?.[nextCol];
          if (char !== undefined && char !== WALL) {
            graph.push({ from, to: [nextRow, nextCol], distance: 1 });
          }
        }
      }
    }
    this.mundanePaths = findExitPaths(graph, this.size);
  }
}

const recursivelyExpandRoom = (
  id: string,
  level: number,
  rooms: Room[],
  memo: Map<string, Path[]> = new Map()
): Path[] => {
  const memoKey = `${id},${level}`;
  const cachedPaths = memo.get(memoKey);
  if (cachedPaths) return cachedPaths;
  const room = rooms.find(room => room.id === id);
  if (!room) throw new Error(`Room ${id} not found`);
  const { recursive, mundanePaths, size } = room;
  if (level === 0) return mundanePaths;

  const subRoomSize = size ** level;
  const graph: DijkstraGraph<Point> = [];
  const points = new Map<string, Point>();

  // Convert each sub-room into global coordinates and add each sub-room's paths
  for (let row = 0; row < recursive.length; row++) {
    for (let col = 0; col < recursive[row].length; col++) {
      const paths = recursivelyExpandRoom(recursive[row][col], level - 1, rooms, memo);
      const rowOffset = row * subRoomSize;
      const colOffset = col * subRoomSize;

      for (const { from, to, distance } of paths) {
        const globalFrom: Point = [from[0] + rowOffset, from[1] + colOffset];
        const globalTo: Point = [to[0] + rowOffset, to[1] + colOffset];

        points.set(JSON.stringify(globalFrom), globalFrom);
        points.set(JSON.stringify(globalTo), globalTo);
        // Room paths are bidirectional, but the graph stores directed edges.
        graph.push(
          { from: globalFrom, to: globalTo, distance },
          { from: globalTo, to: globalFrom, distance }
        );
      }
    }
  }

  // Add room connections
  for (const point of points.values()) {
    const [row, col] = point;
    for (const [dRow, dCol] of MOVES) {
      const neighbour = points.get(JSON.stringify([row + dRow, col + dCol]));
      if (neighbour) {
        graph.push({ from: point, to: neighbour, distance: 1 });
      }
    }
  }

  const newPaths = findExitPaths(graph, size * subRoomSize);
  memo.set(memoKey, newPaths);
  return newPaths;
};

console.time("Setup rooms");
const rooms = input.map(room => new Room(room));
console.timeEnd("Setup rooms");

// The input has only one path across the graph, so take its distance.
// The 9 in the expansion level accounts for the additional expansion that happens at level 0
console.time("Calculate distance");
const [path] = recursivelyExpandRoom("T", 9, rooms);
const distance = path?.distance;
console.timeEnd("Calculate distance");

// Results
console.log(distance === 907931040455146);
console.log(`Part 1: ${distance}`);
