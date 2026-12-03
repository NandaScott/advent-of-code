const distanceOffset = Array.from('roygbv');

function buildSequence(starting: string) {
  const idx = distanceOffset.indexOf(starting);
  const prev = distanceOffset.slice(0, idx);
  const rest = distanceOffset.slice(idx);
  return [...rest, ...prev];
}

function traverse(input: string): number {
  let distance = 0;
  let position = 'r';

  for (const currentInstruction of input) {
    const sequence = buildSequence(position);

    const delta = sequence.indexOf(currentInstruction);

    distance += delta === 0 ? 6 : delta;
    position = currentInstruction;
  }

  return distance;
}

/* If you think about roygbv like a piano, then the "octave" of "r" is always going to be 6 which makes it the highest value relative to itself. So really the order is oygbvr going from 1-6. If we reverse that, then we can work our way down in order in one pass. */
const priority = Array.from('rvbgyo');

export default function main(input: string[], part: 1 | 2 = 1) {
  if (part === 1) return traverse(input[0]);

  const sorted = Array.from(input[0])
    .sort((a, b) => {
      return priority.indexOf(a) - priority.indexOf(b);
    })
    .join('');

  return traverse(sorted);
}
