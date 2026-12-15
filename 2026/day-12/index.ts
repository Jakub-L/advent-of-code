import type { DijkstraGraph } from "@jakub-l/aoc-lib/pathfinding";
import { readFile } from "@jakub-l/aoc-lib/input-parsing";
import { dijkstra } from "@jakub-l/aoc-lib/pathfinding";

// Types
type RoomDefinition = {
  id: string;
  mundane: string[][];
  recursive: string[][];
};
type Point = [number, number];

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
/** Generates a string key for a point or a pair of points */
const k = (p: Point | [Point, Point]) =>
  Array.isArray(p) ? JSON.stringify(p) : JSON.stringify([p]);

class Room {
  id: string;
  /** The size of the room, assuming square */
  readonly size: number;
  /** The recursive layout of the room */
  readonly recursive: string[][];
  /** Edges between passable coordinates in the mundane layout */
  private readonly _mundane: DijkstraGraph = [];
  /** The distances between mundane exits, keyed by the coordinate pair */
  readonly mundanePaths: Map<string, number> = new Map();

  /**
   * Creates a new room
   *
   * @param definition - The definition of the room
   */
  constructor(definition: RoomDefinition) {
    this.id = definition.id;
    this.size = definition.mundane.length;
    this.recursive = definition.recursive;

    for (let row = 0; row < definition.mundane.length; row++) {
      for (let col = 0; col < definition.mundane[row].length; col++) {
        if (definition.mundane[row][col] === WALL) continue;
        const from = k([row, col]);
        for (const [dRow, dCol] of MOVES) {
          const [nextRow, nextCol] = [row + dRow, col + dCol];
          const char = definition.mundane[nextRow]?.[nextCol];
          if (char !== undefined && char !== WALL) {
            this._mundane.push({ from, to: k([nextRow, nextCol]), distance: 1 });
          }
        }
      }
    }
    this._findMundanePaths();
  }

  /** Uses Dijkstra's algorithm to calculate the distances between all mundane exits */
  private _findMundanePaths() {
    const halfSize = Math.floor(this.size / 2);
    const exits = [
      [0, halfSize],
      [halfSize, 0],
      [halfSize, this.size - 1],
      [this.size - 1, halfSize]
    ];

    for (const [xs, ys] of exits) {
      for (const [xe, ye] of exits) {
        if (xs === xe && ys === ye) continue;
        const forwardKey = k([
          [xs, ys],
          [xe, ye]
        ]);
        const reverseKey = k([
          [xe, ye],
          [xs, ys]
        ]);
        if (this.mundanePaths.has(forwardKey)) continue;
        const distance = dijkstra(this._mundane, k([xs, ys]), k([xe, ye]));
        if (distance !== -1) {
          this.mundanePaths.set(forwardKey, distance);
          this.mundanePaths.set(reverseKey, distance);
        }
      }
    }
  }
}

const recursivelyExpandRoom = (
  id: string,
  level: number,
  rooms: Room[],
  memo: Map<string, Map<string, number>> = new Map()
): Map<string, number> => {
  if (memo.has(`${id},${level}`)) return memo.get(`${id},${level}`)!;
  const room = rooms.find(room => room.id === id);
  if (!room) throw new Error(`Room ${id} not found`);
  const { recursive, mundanePaths, size } = room;
  if (level === 0) return mundanePaths;

  const subRoomSize = size ** level;
  const graph: DijkstraGraph = [];
  const points = new Set<string>();
  const newPaths = new Map<string, number>();

  // Convert each sub-room into global coordinates and add each sub-room's paths
  for (let row = 0; row < recursive.length; row++) {
    for (let col = 0; col < recursive[row].length; col++) {
      const paths = recursivelyExpandRoom(recursive[row][col], level - 1, rooms, memo);

      for (const [key, distance] of paths) {
        const [[row1, col1], [row2, col2]] = JSON.parse(key) as [number, number][];

        // Converts coordinates from room coordinates to global coordinates
        const p1: string = k([row1 + row * subRoomSize, col1 + col * subRoomSize]);
        const p2: string = k([row2 + row * subRoomSize, col2 + col * subRoomSize]);

        points.add(p1);
        points.add(p2);
        graph.push({ from: p1, to: p2, distance });
      }
    }
  }

  // Add room connections
  for (const point of points) {
    const [x, y] = JSON.parse(point) as Point;
    for (const [dx, dy] of MOVES) {
      const neighbour: string = k([x + dx, y + dy]);
      if (points.has(neighbour)) {
        graph.push({ from: point, to: neighbour, distance: 1 });
      }
    }
  }

  // Use Dijkstra's algorithm to find the shortest path between all the midpoints of the new
  // larger room
  const newSize = size * subRoomSize;
  const newHalfSize = Math.floor(newSize / 2);
  const exits: Point[] = [
    [0, newHalfSize],
    [newHalfSize, 0],
    [newHalfSize, newSize - 1],
    [newSize - 1, newHalfSize]
  ];

  for (let start of exits) {
    for (let end of exits) {
      if (start === end) continue;
      const forwardKey = k([start, end]);
      if (newPaths.has(forwardKey)) continue;
      const distance = dijkstra(graph, k(start), k(end));
      if (distance !== -1) {
        newPaths.set(forwardKey, distance);
        newPaths.set(k([end, start]), distance);
      }
    }
  }

  memo.set(`${id},${level}`, newPaths);
  return newPaths;
};

const rooms = input.map(room => new Room(room));

// Turns out that due to a property of the input, there is only one path across the graph.
// We can just take the first value in the map.
// The 9 in the expansion level accounts for the additional expansion that happens at level 0
const distance = Array.from(recursivelyExpandRoom("T", 9, rooms).values())[0];

// Results
console.log(`Part 1: ${distance}`);
