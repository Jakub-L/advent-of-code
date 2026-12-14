import { MinHeap } from "@jakub-l/aoc-lib/data-structures";
import { readFile } from "@jakub-l/aoc-lib/input-parsing";

// Types
type RoomDefinition = {
  id: string;
  mundane: string[][];
  recursive: string[][];
};
type PathfindingNode = { x: number; y: number; dist: number };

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
class Room {
  /** The size of the room, assuming square */
  readonly size: number;
  /** The recursive layout of the room */
  readonly recursive: string[][];
  /** Coordinates that are passable in the mundane layout */
  private _mundane: Set<string> = new Set();
  /** The lengths of paths between exits in the room, keyed by "x1,y1->x2,y2" */
  readonly mundanePaths: Map<string, number> = new Map();

  /**
   * Creates a new room
   *
   * @param definition - The definition of the room
   */
  constructor(definition: RoomDefinition) {
    this.size = definition.mundane.length;
    this.recursive = definition.recursive;
    for (let row = 0; row < definition.mundane.length; row++) {
      for (let col = 0; col < definition.mundane[row].length; col++) {
        let char = definition.mundane[row][col];
        if (char !== WALL) this._mundane.add(`${row},${col}`);
      }
    }
    this._findMundanePaths();
  }

  /**
   * Uses BFS to calculate the distances between all mundane exits */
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
        const forwardKey = `${xs},${ys}->${xe},${ye}`;
        const reverseKey = `${xe},${ye}->${xs},${ys}`;
        if (this.mundanePaths.has(forwardKey)) continue;
        const queue = new MinHeap<PathfindingNode>([{ x: xs, y: ys, dist: 0 }], v => v.dist);
        const visited = new Set<string>();

        while (!queue.isEmpty) {
          const { x, y, dist } = queue.pop()!;
          if (x === xe && y === ye) {
            this.mundanePaths.set(forwardKey, dist);
            this.mundanePaths.set(reverseKey, dist);
            break;
          }
          if (visited.has(`${x},${y}`)) continue;
          visited.add(`${x},${y}`);

          for (const [dx, dy] of MOVES) {
            const [xx, yy] = [x + dx, y + dy];
            if (this._mundane.has(`${xx},${yy}`)) {
              queue.add({ x: xx, y: yy, dist: dist + 1 });
            }
          }
        }
      }
    }
  }
}

// Results
// console.log(`Part 1: ${}`)
// console.log(`Part 2: ${}`)