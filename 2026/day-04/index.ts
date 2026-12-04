import { MinHeap } from "@jakub-l/aoc-lib/data-structures";
import { readFile } from "@jakub-l/aoc-lib/input-parsing";
import { sum } from "@jakub-l/aoc-lib/math";

// Constants
const COLORS: string[] = ["r", "o", "y", "g", "b", "v"];
const WILDCARD = "?";

// Input
const input: string[] = readFile(__dirname + "/input.txt");

// Part 1
const makesBarcode = (instruction: string, barcode: string): boolean => {
  const repeats = Math.ceil(barcode.length / instruction.length);
  const instructedBarcode = instruction.repeat(repeats).slice(0, barcode.length);

  return instructedBarcode
    .split("")
    .every((char, i) => char === barcode[i] || barcode[i] === WILDCARD);
};

const findShortestInstructions = (barcode: string) => {
  // Shortcut for a string of only wildcards
  const regex = new RegExp(`^\\${WILDCARD}+$`);
  if (regex.test(barcode)) return 1;

  let candidates = [""];

  for (let i = 0; i < barcode.length; i++) {
    const char = barcode[i];
    if (char === WILDCARD) {
      candidates = candidates.flatMap(candidate =>
        COLORS.map(color => `${candidate}${color}`)
      );
    } else {
      candidates = candidates.map(candidate => `${candidate}${char}`);
    }

    for (let candidate of candidates) {
      if (makesBarcode(candidate, barcode)) return candidate.length;
    }
  }

  return -1;
};

// Results
console.log(sum(input.map(findShortestInstructions)));
