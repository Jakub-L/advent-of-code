import { Counter } from "@jakub-l/aoc-lib/collections";
import { readFile } from "@jakub-l/aoc-lib/input-parsing";
import { sum } from "@jakub-l/aoc-lib/math";

// Types
type Instruction = {
  operation: "add-to-acc" | "subtract-acc-from";
  operationValue: number;
  comparator: string | null;
  comparatorValue: number;
};

// Constants
const INSTRUCTION_MATCHER = new RegExp(
  /acc = (?:(?:acc \+ (-?\d+))|(?:(-?\d+) - acc))(?: if acc (<|>) (-?\d+))?/
);

// Input
const parseInstruction = (instruction: string): Instruction => {
  const [_, addToAccStr, accSubFromStr, comparator, conditionStr] =
    INSTRUCTION_MATCHER.exec(instruction)!;
  const [addToAcc, accSubFrom, comparatorValue] = [
    addToAccStr,
    accSubFromStr,
    conditionStr
  ].map(Number);

  return {
    operation: isNaN(addToAcc) ? "subtract-acc-from" : "add-to-acc",
    operationValue: isNaN(addToAcc) ? accSubFrom : addToAcc,
    comparator: comparator ?? null,
    comparatorValue
  };
};

const input: Instruction[] = readFile(__dirname + "/input.txt", ["\n"], parseInstruction);

// Part 1 & 2
class Interval {
  /** The minimum value of the interval */
  readonly min: number;
  /** The maximum value of the interval */
  readonly max: number;
  /**
   * The count of how many different starting accumulator values lead to each element interval.
   * For example, count 3 for a min of 5 and maximum of 6 means there are 3 initial accumulator
   * values that lead to 5, three that lead to 6.
   */
  readonly count: number;

  constructor(min: number, max: number, count?: number) {
    this.min = min;
    this.max = max;
    this.count = count ?? 1;
  }

  /** Adds an addend to minimum and maximum */
  add(addend: number): Interval {
    return new Interval(this.min + addend, this.max + addend, this.count);
  }

  /** Inverts the interval by negating min/max and swapping them, so [1, 3] becomes [-3, -1] */
  negate(): Interval {
    return new Interval(-this.max, -this.min, this.count);
  }

  /** Splits interval into two, at midpoint. Midpoint falls in the second interval. */
  splitAt(midpoint: number): Interval[] {
    return [
      new Interval(this.min, Math.min(midpoint - 1, this.max), this.count),
      new Interval(Math.max(midpoint, this.min), this.max, this.count)
    ];
  }

  /**
   * Checks if this vector is lexicographically "earlier" than another.
   * Checks the minima, and if they are equal, checks the maxima.
   * @param comparator - Interval to compare to
   * @returns True is the comparator is greater than this interval
   */
  lessThan(comparator: Interval): boolean {
    return (
      this.min < comparator.min || (this.min === comparator.min && this.max < comparator.max)
    );
  }

  /** Checks if n falls within the interval, inclusive of endpoints */
  contains(n: number): boolean {
    return this.min <= n && this.max >= n;
  }
}

/**
 * Combines overlapping intervals into a normalized set. Counts are combined for overlaps.
 *
 * @param intervals - Intervals to normalize
 * @returns Normalized intervals
 */
const normalizeIntervals = (intervals: Interval[]): Interval[] => {
  const points = new Counter();
  const newIntervals: Interval[] = [];

  // Builds a running tally of what changes to make at what point.
  // For example, at the end of this, step, your points counter might be:
  // { 1: 5, 5: 3, 11: -5, 16: -3 }
  // Which basically means:
  // - when you hit 1, add 5 to the tally
  // - when you hit 5, add another 3
  // - when you hit 11, subtract 5
  // - when you hit 16, subtract 3
  for (const { min, max, count } of intervals) {
    if (min <= max) {
      points.set(min, points.get(min) + count);
      points.set(max + 1, points.get(max + 1) - count);
    }
  }

  // Sorts points by interval minimum, from lowest to highest. The counter is not guaranteed
  // to be in order of smallest to highest minimum, so this is a required step
  const sortedPoints = Array.from(points.entries()).toSorted(([a], [b]) => a - b);
  let start = NaN;
  let runningCount = 0;

  // Iterates through the sorted points, building new intervals based on the running count.
  // For each point, if the running count is not zero, it means there is an active interval
  // from the previous start to the current point - 1. We then update the start and running
  // count.
  for (const [current, count] of sortedPoints) {
    if (runningCount !== 0) newIntervals.push(new Interval(start, current - 1, runningCount));
    start = current;
    runningCount += count;
  }

  return newIntervals;
};

/**
 * Applies a set of instructions to an interval and returns the resulting intervals.
 *
 * @param interval - The interval to apply instructions to
 * @param instructions - The set of instructions to apply
 * @returns The resulting intervals after applying the instructions
 */
const applyInstructions = (interval: Interval, instructions: Instruction[]): Interval[] => {
  let intervals = [interval];
  for (const { comparator, comparatorValue, operation, operationValue } of instructions) {
    intervals = normalizeIntervals(
      intervals.flatMap(intv => {
        if (operation === "add-to-acc") {
          if (comparator === null) return intv.add(operationValue);
          if (comparator === "<") {
            const [intvA, intvB] = intv.splitAt(comparatorValue);
            return [intvA.add(operationValue), intvB];
          } else {
            const [intvA, intvB] = intv.splitAt(comparatorValue + 1);
            return [intvA, intvB.add(operationValue)];
          }
        } else {
          if (comparator === null) return intv.negate().add(operationValue);
          if (comparator === "<") {
            const [intvA, intvB] = intv.splitAt(comparatorValue);
            return [intvA.negate().add(operationValue), intvB];
          } else {
            const [intvA, intvB] = intv.splitAt(comparatorValue + 1);
            return [intvA, intvB.negate().add(operationValue)];
          }
        }
      })
    );
  }
  return intervals;
};

// Results
const part1 = applyInstructions(new Interval(2026, 2026), input);
const part2 = applyInstructions(new Interval(-Infinity, Infinity), input)
  .filter(intv => intv.contains(2026))
  .map(intv => intv.count);

console.log(`Part 1: ${part1[0].min}`);
console.log(`Part 2: ${sum(part2)}`);
// console.log(findAllLocationIdCount(2026, input));
