import { readFile } from "@jakub-l/aoc-lib/input-parsing";

// Types
type RoomDefinition = {
  id: string;
  mundane: string[][];
  recursive: string[][];
};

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
  const [name, mundane, recursive] = roomSchematic.split("\n\n");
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
  readonly mundane: Set<string> = new Set();

  constructor(definition: RoomDefinition) {
    this.size = definition.mundane.length;
    this.recursive = definition.recursive;
    for (let row = 0; row < definition.mundane.length; row++) {
      for (let col = 0; col < definition.mundane[row].length; col++) {
        let char = definition.mundane[row][col];
        if (char !== WALL) this.mundane.add(`${row},${col}`);
      }
    }
  }
}
// Results
// console.log(`Part 1: ${}`)
// console.log(`Part 2: ${}`)
