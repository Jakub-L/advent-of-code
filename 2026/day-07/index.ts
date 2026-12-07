import { readFile } from "@jakub-l/aoc-lib/input-parsing";
import { gcd } from "@jakub-l/aoc-lib/math";

// Constants
const AT_MATCH = /([A-Z]+) is at (\d+),(\d+)/;
const FROM_MATCH = /([A-Z]+) is ([+-]\d+),([+-]\d+) from ([A-Z]+)/;
const BETWEEN_MATCH = /([A-Z]+) is between ([A-Z]+) and ([A-Z]+)/;

// Types
type Point = { x: number; y: number };

// Input
const input: string[] = readFile(__dirname + "/input.txt");

// Parts 1 & 2
/**
 * Represents a system of linear equations.
 *
 * This class solves an integer linear programming problem: given a set of relations
 * between locations, what are their values?
 *
 * The approach uses Gauss-Jordan elimination over integers to transform the system
 * into reduced row echelon form. We can then use that form to find the solutions
 * for any variable.
 *
 * Built based on the Advent of Code 2025 Day 10 solution.
 */
class EquationSystem {
  /**
   * The coefficient matrix where each row represents an equation and each
   * column represents a location.
   */
  private _coefficients: number[][] = [];

  /**
   * The right-hand side of each equation, representing the target value
   * each counter must reach (initially the joltage values).
   */
  private _rhs: Point[] = [];

  /**
   * The names of locations representing each column in the coefficient matrix.
   */
  private _locations: string[] = [];

  /**
   * Constructs the equation system from a set of location instructions.
   *
   * Each location instruction becomes a row in the coefficient matrix in the following forms:
   * 1. "A is at x, y"
   *    This becomes A = (x,y)
   * 2. "A is dx, dy from B"
   *    This becomes A - B = (dx, dy)
   * 3. "A is between B and C"
   *    This becomes A = (B + C) / 2
   *    i.e. 2A - B - C = (0,0)
   *
   * @param instructions - The puzzle input containing locations and their relationships
   */
  constructor(instructions: string[]) {
    const locationIdxs: Record<string, number> = {};

    // Collect all location names
    for (const instruction of instructions) {
      const mentionedInstructions = instruction.matchAll(/([A-Z])+/g).toArray();
      for (const [loc] of mentionedInstructions) {
        if (!(loc in locationIdxs)) {
          locationIdxs[loc] = this._locations.length;
          this._locations.push(loc);
        }
      }
    }

    // Parse instructions into the coefficient matrix and rhs
    for (const instruction of instructions) {
      const row = new Array(this._locations.length).fill(0);
      const rhs = { x: 0, y: 0 };
      if (instruction.includes("at")) {
        const [_, loc, x, y] = AT_MATCH.exec(instruction)!;
        row[locationIdxs[loc]] = 1;
        rhs.x = Number(x);
        rhs.y = Number(y);
      } else if (instruction.includes("from")) {
        const [_, loc, dx, dy, ref] = FROM_MATCH.exec(instruction)!;
        row[locationIdxs[loc]] = 1;
        row[locationIdxs[ref]] = -1;
        rhs.x = Number(dx);
        rhs.y = Number(dy);
      } else {
        const [_, loc, ref1, ref2] = BETWEEN_MATCH.exec(instruction)!;
        row[locationIdxs[loc]] = 2;
        row[locationIdxs[ref1]] = -1;
        row[locationIdxs[ref2]] = -1;
      }
      this._coefficients.push(row);
      this._rhs.push(rhs);
    }

    // Solve
    this._reduce();
  }

  /**
   * Returns the coordinates of the specified location if it exists in the system.
   *
   * @param name - The name of the location to find
   * @returns The coordinates of the location as a Point, or undefined if not found
   */
  public getVariable(name: string): Point | undefined {
    const locationIndex = this._locations.indexOf(name);
    if (locationIndex === -1) return undefined;
    const rowIndex = this._coefficients.findIndex(row => row[locationIndex] !== 0);
    const coefficient = this._coefficients[rowIndex][locationIndex];
    return { x: this._rhs[rowIndex].x / coefficient, y: this._rhs[rowIndex].y / coefficient };
  }

  /**
   * Transforms the system to reduced row echelon form using Gauss-Jordan elimination.
   *
   * The algorithm proceeds in two phases:
   * 1. Forward elimination: For each pivot position, find a non-zero element
   *    (swapping columns if needed to find one), move it to the pivot position,
   *    then eliminate all elements below it.
   * 2. Back substitution: Eliminate elements above each pivot, working from
   *    bottom to top.
   *
   * Column swapping is used instead of just row swapping because we need to
   * handle underdetermined systems where some columns may be linearly dependent.
   * When columns are swapped, the corresponding rhs-vectors are also swapped to
   * maintain the association between columns and locations.
   *
   * Zero rows are removed after forward elimination to simplify back substitution.
   */
  private _reduce(): void {
    this._forwardElimination();
    this._removeZeroRows();
    this._backSubstitution();
  }

  /**
   * Performs forward elimination to create an upper triangular matrix.
   *
   * For each pivot position, searches rightward for a column with a non-zero
   * element in the pivot row or below. If found, swaps columns to bring it
   * to the pivot position, then eliminates all elements below the pivot.
   */
  private _forwardElimination(): void {
    const numCols = this._coefficients[0].length;
    const numRows = this._coefficients.length;

    for (let pivotIdx = 0; pivotIdx < numCols; pivotIdx++) {
      const pivotRow = this._findAndPositionPivot(pivotIdx, numCols, numRows);
      if (pivotRow === -1) break;

      for (let targetRow = pivotIdx + 1; targetRow < numRows; targetRow++) {
        this._eliminateElement(pivotIdx, targetRow);
      }
    }
  }

  /**
   * Finds a non-zero pivot element and positions it at the diagonal.
   *
   * Searches columns from pivotIdx rightward for one containing a non-zero
   * element at or below row pivotIdx. Swaps columns and rows as needed
   * to position the pivot on the diagonal.
   *
   * @param pivotIdx - The current pivot position (row and target column)
   * @param numCols - Total number of columns
   * @param numRows - Total number of rows
   * @returns The row index of the pivot, or -1 if no pivot found
   */
  private _findAndPositionPivot(pivotIdx: number, numCols: number, numRows: number): number {
    for (let searchCol = pivotIdx; searchCol < numCols; searchCol++) {
      for (let row = pivotIdx; row < numRows; row++) {
        if (this._coefficients[row][searchCol] !== 0) {
          this._swapCols(pivotIdx, searchCol);
          this._swapRows(pivotIdx, row);
          return row;
        }
      }
    }
    return -1;
  }

  /**
   * Removes rows that are entirely zero from the system.
   *
   * After forward elimination, zero rows represent redundant equations
   * and can be safely removed. This reduces the system size and reveals
   * the true rank, which determines how many free parameters exist.
   */
  private _removeZeroRows(): void {
    const validIndices: number[] = [];
    for (let row = 0; row < this._coefficients.length; row++) {
      if (this._coefficients[row].some(val => val !== 0)) {
        validIndices.push(row);
      }
    }
    this._coefficients = validIndices.map(i => this._coefficients[i]);
    this._rhs = validIndices.map(i => this._rhs[i]);
  }

  /**
   * Performs back substitution to achieve reduced row echelon form.
   *
   * Working from the bottom row upward, eliminates all elements above
   * each pivot. Combined with forward elimination, this produces a
   * matrix where each pivot column has exactly one non-zero element.
   */
  private _backSubstitution(): void {
    for (let pivotRow = this._coefficients.length - 1; pivotRow >= 0; pivotRow--) {
      for (let targetRow = 0; targetRow < pivotRow; targetRow++) {
        this._eliminateElement(pivotRow, targetRow);
      }
    }
  }

  /**
   * Swaps two rows in both the coefficient matrix and rhs vector.
   *
   * @param i - First row index
   * @param j - Second row index
   */
  private _swapRows(i: number, j: number): void {
    if (i === j) return;
    [this._coefficients[i], this._coefficients[j]] = [
      this._coefficients[j],
      this._coefficients[i]
    ];
    [this._rhs[i], this._rhs[j]] = [this._rhs[j], this._rhs[i]];
  }

  /**
   * Swaps two columns in both the coefficient matrix and locations array.
   *
   * Column swapping reorders which button corresponds to which column.
   * The locations array must be swapped in parallel to maintain the correct
   * variable-to-column mapping.
   *
   * @param i - First column index
   * @param j - Second column index
   */
  private _swapCols(i: number, j: number): void {
    if (i === j) return;
    for (const row of this._coefficients) {
      [row[i], row[j]] = [row[j], row[i]];
    }
    [this._locations[i], this._locations[j]] = [this._locations[j], this._locations[i]];
  }

  /**
   * Eliminates the element at the pivot column in the target row.
   *
   * Uses integer-preserving row operations: instead of dividing to get
   * a multiplier, we scale both rows and divide by their GCD. This
   * ensures all values remain integers, which is essential for finding
   * exact Diophantine solutions.
   *
   * The operation is: targetRow = (scale1 * pivotRow + scale2 * targetRow) / gcd
   * where scale1 and scale2 are chosen to zero out the target element.
   *
   * @param pivotRow - The row containing the pivot element
   * @param targetRow - The row to eliminate into
   */
  private _eliminateElement(pivotRow: number, targetRow: number): void {
    const pivotValue = this._coefficients[pivotRow][pivotRow];
    if (pivotValue === 0) return;

    const targetValue = this._coefficients[targetRow][pivotRow];
    if (targetValue === 0) return;

    const scale1 = -targetValue;
    const scale2 = pivotValue;
    const divisor = gcd(scale1, scale2);

    const pivotRhs = this._rhs[pivotRow];
    const targetRhs = this._rhs[targetRow];

    this._coefficients[targetRow] = this._coefficients[targetRow].map(
      (val, col) => (scale1 * this._coefficients[pivotRow][col] + scale2 * val) / divisor
    );
    this._rhs[targetRow] = {
      x: (scale1 * pivotRhs.x + scale2 * targetRhs.x) / divisor,
      y: (scale1 * pivotRhs.y + scale2 * targetRhs.y) / divisor
    };
  }
}

// Results
const solver = new EquationSystem(input);
const shovel = solver.getVariable("SHOVEL")!;
const x = solver.getVariable("X")!;

console.log(`Part 1: ${shovel.x},${shovel.y}`);
console.log(`Part 2: ${x.x},${x.y}`);
