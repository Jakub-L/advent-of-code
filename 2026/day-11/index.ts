import { readFile } from "@jakub-l/aoc-lib/input-parsing";

// Constants
const INSTRUCTION_MATCHER = new RegExp(
  /acc = (?:(?:acc \+ (-?\d+))|(?:(-?\d+) - acc))(?: if acc (<|>) (-?\d+))?/
);

// Input
const input: string[] = readFile(__dirname + "/input.txt");

// Part 1
const parseInstruction = (acc: number, instruction: string): number => {
  const [_, accAddToStr, accSubFromStr, compareOperation, conditionStr] =
    INSTRUCTION_MATCHER.exec(instruction)!;
  const [accAddTo, accSubFrom, condition] = [accAddToStr, accSubFromStr, conditionStr].map(
    Number
  );

  if (compareOperation === ">" && acc <= condition) return acc;
  if (compareOperation === "<" && acc >= condition) return acc;
  if (!isNaN(accAddTo)) return acc + accAddTo;
  if (!isNaN(accSubFrom)) return accSubFrom - acc;

  return NaN;
};

console.log(input.reduce((acc, instr) => parseInstruction(acc, instr), 2026));
