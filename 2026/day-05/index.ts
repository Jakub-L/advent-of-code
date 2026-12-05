import { Queue } from "@jakub-l/aoc-lib/data-structures";
import { readFile } from "@jakub-l/aoc-lib/input-parsing";
import { sum } from "@jakub-l/aoc-lib/math";

// Types
type FindReachableNumbersParams = {
  buttons: string[];
  maxSteps: number;
};

type Node = {
  value: number;
  steps: number;
};

// Input
const input: string[] = readFile(__dirname + "/input.txt", [" "]);

// Part 1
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

const findReachableNumbers = ({ buttons, maxSteps }: FindReachableNumbersParams): number[] => {
  const queue = new Queue<Node>([{ value: 0, steps: 0 }]);
  const visited = new Map<number, number>([[0, 0]]);

  while (!queue.isEmpty) {
    const current = queue.dequeue()!;
    for (const button of buttons) {
      const value = pressButton(current.value, button);
      const steps = current.steps + 1;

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

console.log(sum(findReachableNumbers({ buttons: input, maxSteps: 3 })));
