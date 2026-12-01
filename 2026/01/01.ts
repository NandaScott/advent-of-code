type CountEntry = [line: string, count: number];

function count(input: string[]): Map<string, number> {
  const counts = new Map<string, number>();

  for (const line of input) {
    if (line === '') continue;
    counts.set(line, (counts.get(line) ?? 0) + 1);
  }

  return counts;
}

export default function main(input: string[], part: 1 | 2 = 1) {
  // part 1: most common first; part 2: least common
  const direction = part === 1 ? -1 : 1;

  return [...count(input)]
    .sort((a: CountEntry, b: CountEntry) => direction * (a[1] - b[1]))
    .slice(0, 3)
    .reduce((acc, [value]) => acc * Number(value), 1);
}
