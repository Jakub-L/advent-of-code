import { readFile } from "@jakub-l/aoc-lib/input-parsing";
import { sum } from "@jakub-l/aoc-lib/math";

// Constants
const WILDCARD = "?";

// Input
const input: string[] = readFile(__dirname + "/input.txt");

// Parts 1 & 2
/**
 * Finds the length of the shortest instruction that, when repeated, could make
 * the barcode.
 * 
 * @param barcode - The barcode to check
 * @returns Length of the shortest possible instruction that could make this
 *          barcode
 */
const findShortestInstruction = (barcode: string) => {
  for (let length = 1; length <= barcode.length; length++) {
    const instruction = barcode.slice(0, length).split("");
    let isPossibleInstruction = true;

    for (let i = 0; i < barcode.length; i++) {
      const barcodeChar = barcode[i];
      const instructionIndex = i % instruction.length;

      // If barcode char is a wildcard, this doesn't restrict the instructions
      // so we just move on to the next character
      if (barcodeChar === WILDCARD) continue;
      if (instruction[instructionIndex] === WILDCARD) {
        // If the instruction char is a wildcard, but the barcode isn't, then we
        // can narrow it down for future checking.
        instruction[instructionIndex] = barcodeChar;
      } else if (instruction[instructionIndex] !== barcodeChar) {
        // If neither chars are wildcards then they must match for this to be a
        // possible instruction
        isPossibleInstruction = false;
        break;
      }
    }

    if (isPossibleInstruction) {
      return length;
    }
  }
  return 0;
};

// Results
console.log(`Part 1: ${sum(input.map(findShortestInstruction))}`);
console.log(`Part 2: ${findShortestInstruction(input.join(""))}`);
