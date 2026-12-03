import { readFile } from "@jakub-l/aoc-lib/input-parsing";
import { prod } from "@jakub-l/aoc-lib/math";
import { Counter } from "@jakub-l/aoc-lib/collections";

// Constants
const TREE = "#";

// Input
const input: string[] = readFile(__dirname + "/input.txt", ["\n", ""]);

// Part 1
class TreesMap {
  private _treeMap: number[][] = [];
  private _treeSet: Set<string> = new Set();

  constructor(input: string[]) {
    for (let row = 0; row < input.length; row++) {
      this._treeMap.push([]);
      for (let col = 0; col < input[row].length; col++) {
        if (input[row][col] === TREE) {
          this._treeMap[row].push(col);
          this._treeSet.add(`${row},${col}`);
        }
      }
    }
  }

  public countSquares(): number {
    let count = 0;
    for (let row = 0; row < this._treeMap.length; row += 1) {
      for (let col of this._treeMap[row]) {
        count += this._countSquaresFromPoint(row, col);
      }
    }
    return count;
  }

  private _countSquaresFromPoint(originRow: number, originCol: number): number {
    let count = 0;
    for (let candidateCol of this._treeMap[originRow]) {
      const delta = candidateCol - originCol;
      if (delta <= 0) continue;
      if (
        this._treeSet.has(`${originRow + delta},${originCol}`) &&
        this._treeSet.has(`${originRow + delta},${originCol + delta}`)
      ) {
        count += 1;
      }
    }
    return count;
  }
}

// Results
const tm = new TreesMap(input);
console.log(tm.countSquares());
