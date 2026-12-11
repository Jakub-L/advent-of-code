import { readFile } from "@jakub-l/aoc-lib/input-parsing";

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

// Part 1
const findLocationId = (itemNumber: number, instructions: Instruction[]): number => {
  return instructions.reduce((acc, instr) => {
    const { operation, operationValue, comparator, comparatorValue } = instr;
    if (comparator === ">" && acc <= comparatorValue) return acc;
    if (comparator === "<" && acc >= comparatorValue) return acc;
    if (operation === "add-to-acc") return acc + operationValue;
    if (operation === "subtract-acc-from") return operationValue - acc;
    return NaN;
  }, itemNumber);
};

// Part 2
const invertInstruction = (acc: number, instruction: Instruction): number[] => {
  const { operation, operationValue, comparator, comparatorValue } = instruction;
  const results: number[] = [];
  let possibleInput = NaN;

  // Check what input acc could give the output we want for the instruction
  // If A' = A + X, then A = A' - X
  if (operation === "add-to-acc") possibleInput = acc - operationValue;
  // If A' = X - A, then A = X - A'
  if (operation === "subtract-acc-from") possibleInput = operationValue - acc;

  // If there is a condition, check if the possible input passed it. If no condition, just return
  if (comparator === null) return [possibleInput];
  if (comparator === ">" && possibleInput > comparatorValue) results.push(possibleInput);
  if (comparator === "<" && possibleInput < comparatorValue) results.push(possibleInput);

  // Also check if just using the output would fail the condition. If that is the case, then a
  // no-op is possible
  if (comparator === ">" && acc <= comparatorValue) results.push(acc);
  if (comparator === "<" && acc >= comparatorValue) results.push(acc);

  return results;
};

const findAllLocationIdCount = (itemNumber: number, instructions: Instruction[]): number => {
  let locationIds: Record<number, boolean> = { [itemNumber]: true };

  for (let i = instructions.length - 1; i >= 0; i--) {
    const newLocationIds: Record<number, boolean> = {};
    for (let id in locationIds) {
      const possibilities = invertInstruction(Number(id), instructions[i]);
      for (let p of possibilities) newLocationIds[p] = true;
    }
    locationIds = newLocationIds;
    console.log(i, Object.keys(locationIds).length);
  }

  return Object.keys(locationIds).length;
};

// Results
// console.log(findLocationId(2026, input));
console.log(findAllLocationIdCount(2026, input));
