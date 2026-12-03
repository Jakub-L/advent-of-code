import { readFile } from "@jakub-l/aoc-lib/input-parsing";

// Constants
const TREE = "#";

// Input
const input: string[] = readFile(__dirname + "/input.txt", ["\n", ""]);

// Part 1 & 2
class TreeMap {
  /* Positions of all trees, one row per map row, cols represented as entries in row array */
  private _treeMap: number[][] = [];
  /* Set of all tree locations in the form "row,col" */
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

  /**
   * Counts the number of squares on a given treemap
   *
   * @param options - Options object for counting squares
   * @param options.orthogonalOnly - Whether only orthogonal squares should be counted or whether
   *        rotations are also permitted
   * @returns Number of squares within a given map
   */
  public countSquares(options: { orthogonalOnly: boolean }): number {
    const { orthogonalOnly = true } = options;
    let count = 0;
    for (let row = 0; row < this._treeMap.length; row += 1) {
      for (let col of this._treeMap[row]) {
        count += this._countSquaresFromPoint(row, col, orthogonalOnly);
      }
    }
    return count;
  }

  /**
   * Counts the number of squares originating at a given location
   * 
   * @param originRow - The row containing the origin tree
   * @param originCol - The column containing the origin tree
   * @param orthogonalOnly - Whether only orthogonal squares should be counted or whether
   *        rotations are also permitted
   * @returns The number of squares in the tree map that originate at the specified coordinates
   */
  private _countSquaresFromPoint(
    originRow: number,
    originCol: number,
    orthogonalOnly: boolean
  ): number {
    let count = 0;

    for (let candidateRow = originRow; candidateRow < this._treeMap.length; candidateRow++) {
      for (let candidateCol of this._treeMap[candidateRow]) {
        const dR = candidateRow - originRow;
        const dC = candidateCol - originCol;
        if ((orthogonalOnly && dR !== 0) || dC <= 0 || dR < 0) continue;
        if (
          this._treeSet.has(`${candidateRow + dC},${candidateCol - dR}`) &&         // Third corner
          this._treeSet.has(`${candidateRow + dC - dR},${candidateCol - dR - dC}`)  // Fourth corner
        ) {
          count += 1;
        }
      }
    }
    return count;
  }
}

// Results
const treeMap = new TreeMap(input);

console.log(`Part 1: ${treeMap.countSquares({ orthogonalOnly: true })}`);
console.log(`Part 2: ${treeMap.countSquares({ orthogonalOnly: false })}`);
