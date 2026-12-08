import { readFile } from "@jakub-l/aoc-lib/input-parsing";

// Types
type Password = { seed: string; start: number; length: number };

// Input
const parseRawDefinition = (rawDefinition: string): Password => {
  const [_, seed, start, length] = /.* (\w+)\n.* (\d+)\n.* (\d+)/.exec(rawDefinition)!;
  return { seed, start: Number(start), length: Number(length) };
};

const input: Password = readFile(__dirname + "/input.txt", [], parseRawDefinition);

// Parts 1 & 2
/**
 * Recursively finds the n-th character in the password.
 *
 * If we look at how the password is generated, for example with a 5-character seed:
 *   1-5 is in the seed
 *   6              is copied from           1
 *   7, 8           are copied from       3, 2
 *   9, 10, 11      are copied from    5, 4, 3
 *   12, 13, 14, 15 are copied from 7, 6, 5, 4
 *
 * Each iteration of building the password adds iteration characters, therefore after N
 * iterations, we can find the total length is:
 *   L = L(seed) + (N * (N + 1))/2
 * So we can reverse that to find that for position x, the iteration at which it was added was:
 *   0 = N² + N - 2(x - L(seed))
 * Let us define x' = x - L(seed), the position after the seed of the character of interest
 * Solving using quadratic formula:
 *   Δ = 1 + 8x'
 *   N = (-1 ± √Δ)/2
 * We can ignore the subtracted delta root, since that would give a negative result.
 *   N = (-1 + √(1 + 8x'))/2
 * Rounded up to account for the fact that we can't have partial iterations.
 *
 * We also know that character at position u' = (N * (N + 1))/2 was the last character to be added
 * and therefore was copied from position N. We can find the difference between the character of
 * interest and this final character to find what earlier character was copied. The whole process
 * can then be repeated, recursively.
 *
 * For example, let us say that we are interested in the character at x = 13, using the 5-length
 * seed from above.
 *   x' = x - L(seed) = 13 - 5 = 8
 *   N = (-1 + √(1 + 8*8))/2 = (-1 + √65) / 2 ≈ 3.53
 * So position 13 was added during the 4th iteration.
 * The ending position for that iteration is:
 *   u' = (N * (N+1))/2 = 10
 * The difference between the two, dx is:
 *   dx = u' - x' = 2
 * Hence the character at x = 13 has been copied from
 *   x = N + dx = 4 + 2 = 6
 *
 * We can then repeat the process for x = 6 until we find a value that falls within a seed.
 *
 *
 * @param x - The 1-indexed position of the character
 * @param seed - The starting seed
 * @returns The nth character in the built up password
 */
const getCharacter = (x: number, seed: string) => {
  if (x <= 0) throw Error();
  if (x >= 1 && x <= seed.length) return seed[x - 1];

  const xPrime = x - seed.length;
  const N = Math.ceil((-1 + Math.sqrt(1 + 8 * xPrime)) / 2);
  const uPrime = (N * (N + 1)) / 2;
  const dx = uPrime - xPrime;
  const target = N + dx;

  return getCharacter(target, seed);
};

/**
 * Builds the password character by character, by recursively finding each character
 *
 * @param passwordDefinition - The definition of the password, specifying the seed, start
 *        and length.
 * @param startDelta - The offset to apply to the starting point
 * @returns The password
 */
const buildPassword = ({ seed, start, length }: Password, startDelta: number = 0): string =>
  Array.from({ length })
    .map((_, i) => getCharacter(i + start + startDelta, seed))
    .join("");

// Results
console.log(`Part 1: ${buildPassword(input)}`);
console.log(`Part 2: ${buildPassword(input, 100_000_000_000_000)}`);
