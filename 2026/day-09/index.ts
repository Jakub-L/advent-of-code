import { readFile } from "@jakub-l/aoc-lib/input-parsing";
import {
  difference,
  intersection,
  isDisjointFrom,
  isSubsetOf
} from "@jakub-l/aoc-lib/collections";

let iter = 0;

// Type
enum Direction {
  UP = 1,
  DOWN = 2,
  LEFT = 4,
  RIGHT = 8
}
type TraceDetails = {
  char: string;
  required: Set<Direction>;
  printTime: number;
};
type Neighbour = { dRow: number; dCol: number; connection: Direction };
type Node = {
  char: string;
  required: Set<Direction>;
  blocked: Set<Direction>;
};

// Constants
const DAMAGED_TRACE = ".";
const OBSTRUCTION = "#";

const TRACES: TraceDetails[] = [
  {
    char: "|",
    required: new Set([Direction.UP, Direction.DOWN]),
    printTime: 2
  },
  {
    char: "-",
    required: new Set([Direction.LEFT, Direction.RIGHT]),
    printTime: 3
  },
  {
    char: "F",
    required: new Set([Direction.DOWN, Direction.RIGHT]),
    printTime: 5
  },
  {
    char: "7",
    required: new Set([Direction.DOWN, Direction.LEFT]),
    printTime: 7
  },
  {
    char: "L",
    required: new Set([Direction.UP, Direction.RIGHT]),
    printTime: 11
  },
  {
    char: "J",
    required: new Set([Direction.UP, Direction.LEFT]),
    printTime: 13
  }
];
const TRACE_LOOKUP: Record<string, TraceDetails> = Object.fromEntries(
  TRACES.map(t => [t.char, t])
);

const ALL_DIRECTIONS = new Set([
  Direction.UP,
  Direction.DOWN,
  Direction.LEFT,
  Direction.RIGHT
]);
const DIRECTION_PAIR: Record<Direction, Direction> = {
  [Direction.UP]: Direction.DOWN,
  [Direction.DOWN]: Direction.UP,
  [Direction.LEFT]: Direction.RIGHT,
  [Direction.RIGHT]: Direction.LEFT
};

const NEIGHBOURS: Neighbour[] = [
  { dRow: -1, dCol: 0, connection: Direction.UP },
  { dRow: 0, dCol: -1, connection: Direction.LEFT },
  { dRow: 0, dCol: 1, connection: Direction.RIGHT },
  { dRow: 1, dCol: 0, connection: Direction.DOWN }
];

// Input
const input: string[][] = readFile(__dirname + "/input.txt", ["\n", ""]);

// Part 1
const setsEqual = <T>(A: Set<T>, B: Set<T>): boolean => isSubsetOf(A, B) && isSubsetOf(B, A);

class Grid {
  _nodes: Node[][];

  constructor(schematic: string[][]) {
    // Initialise layout to all damaged traces
    this._nodes = Array.from({ length: schematic.length }).map(row =>
      Array.from({ length: schematic[0].length }).map(_ => ({
        char: DAMAGED_TRACE,
        required: new Set<Direction>(),
        blocked: new Set<Direction>()
      }))
    );

    for (let row = 0; row < schematic.length; row++) {
      for (let col = 0; col < schematic[0].length; col++) {
        const char = schematic[row][col];
        if (char !== DAMAGED_TRACE) this._setNode(this._nodes, row, col, char);

        for (const { dRow, dCol, connection } of NEIGHBOURS) {
          if (!this._nodes[row + dRow]?.[col + dCol]) {
            this._nodes[row][col].blocked.add(connection);
          }
        }
      }
    }
  }

  repair(nodes: Node[][] = this._nodes): { isValid: boolean; nodes: Node[][] } {
    let hasNodeChanged = true;
    while (hasNodeChanged) {
      const { changed, isValid } = this._repairPass(nodes);
      if (!isValid) return { isValid, nodes };
      hasNodeChanged = changed;
    }
    return { isValid: true, nodes };
  }

  solve(nodes: Node[][] = this._nodes, seen: Set<string> = new Set()): { isValid: boolean; nodes: Node[][] } {
    if (seen.has(JSON.stringify(nodes))) return { isValid: false, nodes };
    // Run the repair algorithm to fix as many nodes as possible
    const { isValid, nodes: repairedNodes } = this.repair(nodes);
    if (!isValid) return { isValid, nodes };

    const unresolvedNodes = repairedNodes
      .flatMap(row => row)
      .filter(node => node.char === DAMAGED_TRACE);
    console.log(unresolvedNodes.length);
    if (unresolvedNodes.length === 0) {
      console.log(repairedNodes.map(row => row.map(node => node.char).join("")).join("\n"));
      return { isValid: true, nodes: repairedNodes };
    }

    for (let row = 0; row < repairedNodes.length; row++) {
      for (let col = 0; col < repairedNodes[0].length; col++) {
        const node = repairedNodes[row][col];
        if (node.char !== DAMAGED_TRACE) continue;

        const possibleTraces = this._getPossibleTraces(node);
        if (possibleTraces.length === 0) return { isValid: false, nodes: repairedNodes };

        for (const trace of possibleTraces) {
          const newNodes = repairedNodes.map(row =>
            row.map(node => ({
              char: node.char,
              required: new Set(node.required),
              blocked: new Set(node.blocked)
            }))
          );
          this._setNode(newNodes, row, col, trace.char);
          const { isValid, nodes: solvedNodes } = this.solve(newNodes, seen);
          if (isValid) return { isValid, nodes: solvedNodes };
          seen.add(JSON.stringify(newNodes));
        }
        return { isValid: false, nodes };
      }
    }
    return { isValid: false, nodes };
  }

  private _repairPass(nodes: Node[][]): { changed: boolean; isValid: boolean } {
    let changed = false;
    for (let row = 0; row < nodes.length; row++) {
      for (let col = 0; col < nodes[0].length; col++) {
        const node = nodes[row][col];
        if (!this._isNodeValid(node)) return { changed, isValid: false };
        if (node.char !== DAMAGED_TRACE) continue;

        if (node.required.size === 2) {
          const trace = TRACES.find(({ required }) => setsEqual(required, node.required))!;
          this._setNode(nodes, row, col, trace.char);
          changed = true;
        } else if (node.blocked.size === 2) {
          const impliedRequired = difference(ALL_DIRECTIONS, node.blocked);
          const trace = TRACES.find(({ required }) => setsEqual(required, impliedRequired))!;
          this._setNode(nodes, row, col, trace.char);
          changed = true;
        }
      }
    }

    // Check is performed after a pass since nodes can change neighbours behind them
    // in the iteration order.
    for (let row = 0; row < nodes.length; row++) {
      for (const node of nodes[row]) {
        if (!this._isNodeValid(node)) return { changed, isValid: false };
      }
    }

    return { changed, isValid: true };
  }

  /**
   * Checks if the node is valid according to the schematic rules.
   *
   * @param node - Node to check
   * @returns True if the node is valid, false otherwise
   */
  private _isNodeValid(node: Node): boolean {
    // More than 3 required connections
    if (node.required.size >= 3) return false;
    // A connection required and blocked
    if (intersection(node.required, node.blocked).size > 0) return false;
    // An obstruction with a required connection
    if (node.char === OBSTRUCTION && node.required.size !== 0) return false;
    // A placed trace not having the required connections
    if (
      ![OBSTRUCTION, DAMAGED_TRACE].includes(node.char) &&
      !setsEqual(TRACE_LOOKUP[node.char].required, node.required)
    )
      return false;
    return true;
  }

  private _isGridFilled(nodes: Node[][]): boolean {
    return nodes.flatMap(row => row).every(node => node.char !== DAMAGED_TRACE);
  }

  _getPossibleTraces(node: Node): TraceDetails[] {
    return TRACES.filter(
      ({ required }) =>
        isDisjointFrom(required, node.blocked) && isSubsetOf(node.required, required)
    );
  }

  /**
   * Sets the node at the specified row and column to the given character and updates its
   * neighbours' required and blocked connections accordingly.
   *
   * @param row - The row coordinate
   * @param col - The col coordinate
   * @param char - The character to set the node
   */
  private _setNode(nodes: Node[][], row: number, col: number, char: string) {
    const node = nodes[row][col];
    const requiredConnections = TRACE_LOOKUP[char]?.required ?? new Set();
    node.char = char;
    node.blocked = difference(ALL_DIRECTIONS, requiredConnections);
    node.required = new Set(requiredConnections);

    for (const { dRow, dCol, connection } of NEIGHBOURS) {
      const neighbour = nodes[row + dRow]?.[col + dCol];
      if (!neighbour) continue;

      // If our new node requires a certain connection, that means the neighbour
      // must have its paired connection. Otherwise, that connection must be blocked.
      if (requiredConnections.has(connection)) {
        neighbour.required.add(DIRECTION_PAIR[connection]);
      } else {
        neighbour.blocked.add(DIRECTION_PAIR[connection]);
      }
    }
  }

  /** Returns the total print time for the current grid configuration. */
  get printTime(): number {
    let printTime = 0;
    for (let row = 0; row < this._nodes.length; row++) {
      for (let col = 0; col < this._nodes[0].length; col++) {
        const char = this._nodes[row][col].char;
        printTime += (TRACE_LOOKUP[char]?.printTime ?? 0) * (1 + row + 1000 * col);
      }
    }
    return printTime;
  }

  get layout(): string {
    return this._nodes.map(row => row.map(node => node.char).join("")).join("\n");
  }
}

// Results
const grid = new Grid(input);
// grid.repair();
grid.solve();
// console.log(grid.layout);
