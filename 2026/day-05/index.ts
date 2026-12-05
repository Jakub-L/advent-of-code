import { Queue } from "@jakub-l/aoc-lib/data-structures";
import { readFile } from "@jakub-l/aoc-lib/input-parsing";
import { sum } from "@jakub-l/aoc-lib/math";

// Types
type FindReachableNumbersParams = {
  buttons: string[];
  maxSteps?: number;
  maxDigits?: number;
};

type Node = {
  value: number;
  steps: number;
};

// Input
const input: string[] = readFile(__dirname + "/input.txt", [" "]);

// Parts 1 & 2
/**
 * Presses the button with a given value on the screen and returns the new screen value
 *
 * [bksp] removes the rightmost character
 * [oct]  converts the display to octal
 * [A]    appends A on the right of the value
 * [*A]   multiplues value by A
 * [/A]   divides, rounding down, value by A
 * [A->B] replaces all occurences of A with B in value
 *
 * @param value - The initial value of the display
 * @param button - The string specifying the button to be pressed
 * @returns The new value of the display
 */
const pressButton = (value: number, button: string): number => {
  if (button === "[bksp]") return Math.trunc(value / 10);
  if (button === "[oct]") return Number(value.toString(8));
  if (button.includes("->")) {
    const [_, a, b] = /(\d+)->(\d+)/.exec(button)!;
    return Number(value.toString().replaceAll(a, b));
  }
  const [a] = /(\d+)/.exec(button)!;
  if (button.includes("/")) return Math.floor(value / Number(a));
  if (button.includes("*")) return value * Number(a);
  return value * 10 + Number(a);
};

/**
 * Finds all the numbers reachable on a microwave
 *
 * Performs a breadth-first search starting from 0, constraining the maximum number
 * of steps on the graph and the maximum size of the display at any given time.
 *
 * @param params - The function parameters
 * @param params.buttons - The array of buttons on the microwave
 * @param params.maxSteps - The maximum number of button presses allowed
 * @param params.maxDigits - The maximum number of digits displayed on the screen
 * @returns An array of all numbers that can be reached on the microwave display
 */
const findReachableNumbers = ({
  buttons,
  maxSteps = Number.MAX_SAFE_INTEGER,
  maxDigits = Number.MAX_SAFE_INTEGER
}: FindReachableNumbersParams): number[] => {
  const queue = new Queue<Node>([{ value: 0, steps: 0 }]);
  const visited = new Map<number, number>([[0, 0]]);

  while (!queue.isEmpty) {
    const current = queue.dequeue()!;
    for (const button of buttons) {
      const value = pressButton(current.value, button);
      const steps = current.steps + 1;

      // If the number would exceed the allowed digits, we don't need to investigate further
      if (value.toString().length > maxDigits) continue;

      // If we've already been here in fewer steps, we don't need to investigate further
      if ((visited.get(value) ?? Number.MAX_SAFE_INTEGER) <= steps) continue;

      // If we would be at too many steps, we don't need to investigate further
      if (steps > maxSteps) continue;

      // Otherwise we add it to visited and the queue
      visited.set(value, steps);
      queue.enqueue({ value, steps });
    }
  }

  return visited.keys().toArray();
};

// Results
console.log(`Part 1: ${sum(findReachableNumbers({ buttons: input, maxSteps: 3 }))}`);
console.log(`Part 2: ${sum(findReachableNumbers({ buttons: input, maxDigits: 4 }))}`);
