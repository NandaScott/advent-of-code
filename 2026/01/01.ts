function count(input: string[]): Record<string, number> {
  const countMap: Record<string, number> = {};
  for (let i = 0; i < input.length; i++) {
    const num = input[i];
    if (num in countMap) {
      countMap[num] += 1;
    } else {
      countMap[num] = 1;
    }
  }

  return countMap;
}

function sortPart1(a: [string, number], b: [string, number]): number {
  return b[1] - a[1];
}

function sortPart2(a: [string, number], b: [string, number]): number {
  return a[1] - b[1];
}

function getSorter(part: 1 | 2): typeof sortPart1 | typeof sortPart2 {
  if (part === 1) return sortPart1;
  if (part === 2) return sortPart2;
  throw new Error('duh');
}

function multiplySorted(sorted: Array<[string, number]>): number {
  const nums = [];
  for (let i = 0; i < sorted.length; i++) {
    const [num, _] = sorted[i];
    nums.push(num);
  }

  return Array.from(nums)
    .map((val) => Number.parseInt(val))
    .reduce((a, b) => a * b);
}

export default function main(input: string[], part: 1 | 2 = 1) {
  const counted = count(input);
  const sorted = Object.entries(counted).sort(getSorter(part));
  const multiplied = multiplySorted(sorted.slice(0, 3));

  return multiplied;
}
