import { readFile } from "@jakub-l/aoc-lib/input-parsing";

// Types
type Point = [x: number, y: number];

// Input
const input: Record<string, string> = Object.fromEntries(
  readFile(__dirname + "/input.txt", ["\n", " is "])
);

// Part 1
const getValue = (instructions: Record<string, string>, target: string): Point => {
  const memo: Map<string, Point> = new Map();

  const parseInstruction = (location: string): Point => {
    if (memo.has(location)) return memo.get(location)!;

    const instruction = instructions[location];
    if (!instruction) throw Error(`Missing location: ${location}`);

    let value: Point = [NaN, NaN];
    if (instruction.includes("at")) {
      const [_, x, y] = /(\d+),(\d+)/.exec(instruction)!;
      value = [Number(x), Number(y)];
    } else if (instruction.includes("from")) {
      const [_, dx, dy, loc] = /([+|-]\d+),([+|-]\d+) from (\w+)/.exec(instruction)!;
      const [x, y] = parseInstruction(loc);
      value = [x + Number(dx), y + Number(dy)];
    } else if (instruction.includes("between")) {
      const [_, locA, locB] = /between (\w+) and (\w+)/.exec(instruction)!;
      const [xA, yA] = parseInstruction(locA);
      const [xB, yB] = parseInstruction(locB);
      value = [(xA + xB) / 2, (yA + yB) / 2];
    }
    memo.set(location, value);
    return value;
  };

  return parseInstruction(target);
};

// Results
console.log(`Part 1: ${getValue(input, "SHOVEL").join(",")}`);
