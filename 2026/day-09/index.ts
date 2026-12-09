import { readFile } from "@jakub-l/aoc-lib/input-parsing";
import { difference, isSubsetOf } from "@jakub-l/aoc-lib/collections";

// Type
type Direction = "up" | "down" | "left" | "right";
type Neighbour = { dRow: number; dCol: number; connection: Direction };
type Node = {
  char: string;
  requiredConnections: Set<Direction>;
  blockedConnections: Set<Direction>;
};

// Constants
const DAMAGED_TRACE = ".";
const OBSTRUCTION = "#";

const TRACE_REQUIRED_CONNECTIONS: Record<string, Set<Direction>> = {
  "-": new Set(["left", "right"]),
  "|": new Set(["up", "down"]),
  L: new Set(["up", "right"]),
  F: new Set(["down", "right"]),
  J: new Set(["up", "left"]),
  "7": new Set(["down", "left"]),
  "#": new Set<Direction>()
};

const ALL_DIRECTIONS = new Set<Direction>(["up", "down", "left", "right"]);
const DIRECTION_PAIR: Record<Direction, Direction> = {
  up: "down",
  down: "up",
  left: "right",
  right: "left"
};

const NEIGHBOURS: Neighbour[] = [
  { dRow: -1, dCol: 0, connection: "up" },
  { dRow: 0, dCol: -1, connection: "left" },
  { dRow: 0, dCol: 1, connection: "right" },
  { dRow: 1, dCol: 0, connection: "down" }
];

const BASE_PRINT_TIME: Record<string, number> = {
  ".": 0,
  "#": 0,
  "|": 2,
  "-": 3,
  F: 5,
  "7": 7,
  L: 11,
  J: 13
};

// Input
const input: string[][] = readFile(__dirname + "/input.txt", ["\n", ""]);

// Part 1
const setsEqual = <T>(A: Set<T>, B: Set<T>): boolean => A.isSubsetOf(B) && B.isSubsetOf(A);

class Grid {
  _nodes: Node[][];

  constructor(schematic: string[][]) {
    // Initialise layout to all damaged traces
    this._nodes = Array.from({ length: schematic.length }).map(row =>
      Array.from({ length: schematic[0].length }).map(_ => ({
        char: ".",
        requiredConnections: new Set(),
        blockedConnections: new Set()
      }))
    );

    for (let row = 0; row < schematic.length; row++) {
      for (let col = 0; col < schematic[0].length; col++) {
        const char = schematic[row][col];
        if (char !== DAMAGED_TRACE) this._setNode(row, col, char);
        else {
          for (const { dRow, dCol, connection } of NEIGHBOURS) {
            if (!this._nodes[row + dRow]?.[col + dCol]) {
              this._nodes[row][col].blockedConnections.add(connection);
            }
          }
        }
      }
    }
  }

  repair(): void {
    let hasNodeChanged = true;
    while (hasNodeChanged) {
      hasNodeChanged = this._repairPass();
    }
  }

  _repairPass(): boolean {
    let hasNodeChanged = false;
    for (let row = 0; row < this._nodes.length; row++) {
      for (let col = 0; col < this._nodes[0].length; col++) {
        const node = this._nodes[row][col];
        if (node.char !== DAMAGED_TRACE) continue;

        if (setsEqual(ALL_DIRECTIONS, node.blockedConnections)) {
          this._setNode(row, col, OBSTRUCTION);
          hasNodeChanged = true;
        } else if (node.requiredConnections.size === 2) {
          const trace = Object.entries(TRACE_REQUIRED_CONNECTIONS).find(([_, connections]) =>
            setsEqual(connections, node.requiredConnections)
          )![0];
          this._setNode(row, col, trace);
          hasNodeChanged = true;
        } else if (node.blockedConnections.size === 2) {
          const impliedRequiredConnections = difference(
            ALL_DIRECTIONS,
            node.blockedConnections
          );
          const trace = Object.entries(TRACE_REQUIRED_CONNECTIONS).find(([_, connections]) =>
            setsEqual(connections, impliedRequiredConnections)
          )![0];
          this._setNode(row, col, trace);
          hasNodeChanged = true;
        }
      }
    }

    return hasNodeChanged;
  }

  _setNode(row: number, col: number, char: string) {
    const requiredConnections = TRACE_REQUIRED_CONNECTIONS[char];
    const node = this._nodes[row][col];
    node.char = char;
    node.blockedConnections = difference(ALL_DIRECTIONS, requiredConnections);
    node.requiredConnections = new Set(requiredConnections);

    for (const { dRow, dCol, connection } of NEIGHBOURS) {
      const neighbour = this._nodes[row + dRow]?.[col + dCol];
      if (!neighbour) {
        node.blockedConnections.add(connection);
        node.requiredConnections.delete(connection);
        continue;
      }

      // If our new node requires a certain connection, that means the neighbour
      // must have its paired connection
      if (requiredConnections.has(connection)) {
        neighbour.requiredConnections.add(DIRECTION_PAIR[connection]);
      } else {
        // Otherwise, neighbouring node must not connect to us
        neighbour.blockedConnections.add(DIRECTION_PAIR[connection]);
      }
    }
  }

  get printTime(): number {
    let printTime = 0;
    for (let row = 0; row < this._nodes.length; row++) {
      for (let col = 0; col < this._nodes[0].length; col++) {
        const char = this._nodes[row][col].char;
        printTime += BASE_PRINT_TIME[char] * (1 + row + 1000 * col);
      }
    }
    return printTime
  }

  get layout(): string {
    return this._nodes.map(row => row.map(node => node.char).join("")).join("\n");
  }
}

// Results
const grid = new Grid(input);
grid.repair();
console.log(grid.printTime);
