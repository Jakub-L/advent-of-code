import { readFile } from "@jakub-l/aoc-lib/input-parsing";

// Types
type Password = { seed: string; start: number; length: number };

// Input
const parseRawDefinition = (rawDefinition: string): Password => {
  const [_, seed, start, length] = /.* (\w+)\n.* (\d+)\n.* (\d+)/.exec(rawDefinition)!;
  return { seed, start: Number(start), length: Number(length) };
};

const input: Password = readFile(__dirname + "/input.txt", [], parseRawDefinition);

// Part 1
/**
 * Naively builds the password until it has the required length
 * 
 * @param passwordDefinition - The definition of the password, specifying the seed, start
 *        and length.
 * @returns The password
 */
const buildPassword = ({ seed, start, length }: Password): string => {
  let password = seed;
  let step = 0;
  while (password.length < length + start) {
    for (let i = 2 * step; i >= step; i--) password += password[i];
    step += 1;
  }

  return password.slice(start - 1, start + length - 1);
};

// Results
console.log(`Part 1: ${buildPassword(input)}`);
