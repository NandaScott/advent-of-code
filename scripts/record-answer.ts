// Edits a day's .test.ts in place, using the test names that new-day scaffolds.

const exampleTest = (part: 1 | 2) => `program should solve example ${part}`;
const puzzleTest = (part: 1 | 2) => `program will finish puzzle ${part}`;

// A whole `test(...)` or `test.skip(...)` block with the given name, up to its closing `});`.
const block = (name: string) => new RegExp(`test(?:\\.skip)?\\(\\s*'${name}',[\\s\\S]*?\\n\\s*\\}\\);`);

/** How an answer is written inside `toBe(...)`. */
export function literal(answer: unknown): string {
  if (typeof answer === 'number') return String(answer);
  if (typeof answer === 'bigint') return `${answer}n`;
  return JSON.stringify(String(answer));
}

/** The accepted answer already recorded in the puzzle test, if any (as a literal). */
export function recordedAnswer(src: string, part: 1 | 2): string | undefined {
  return src.match(block(puzzleTest(part)))?.[0].match(/^\s*expect\(output\)\.toBe\((.+)\);/m)?.[1];
}

/**
 * Record an accepted answer in the puzzle test (dropping its console.log), and once
 * part 1 is accepted, unskip the part 2 tests. Returns null if the puzzle test isn't found.
 */
export function recordAnswer(src: string, part: 1 | 2, answer: unknown): { src: string; changes: string[] } | null {
  const re = block(puzzleTest(part));
  const original = src.match(re)?.[0];
  if (!original) return null;

  const expectLine = `expect(output).toBe(${literal(answer)});`;
  let updated = original
    .replace(/^test\.skip\(/, 'test(')
    .replace(/\n[ \t]*console\.log\(.*\);[ \t]*(?=\n)/, '');
  updated = /(\/\/\s*)?expect\(output\)\.toBe\(.*\);/.test(updated)
    ? updated.replace(/(\/\/\s*)?expect\(output\)\.toBe\(.*\);/, expectLine)
    : updated.replace(/(\n([ \t]*)const output = .*)/, `$1\n$2${expectLine}`);

  const changes = [`puzzle ${part} now expects ${literal(answer)}`];
  let out = src.replace(re, () => updated);

  if (part === 1) {
    for (const name of [exampleTest(2), puzzleTest(2)]) {
      const next = out.replace(new RegExp(`test\\.skip\\(\\s*'${name}'`), `test('${name}'`);
      if (next !== out) changes.push(`unskipped "${name}"`);
      out = next;
    }
    out = out.replace(/\n[ \t]*\/\/ Skipped until part 1 is accepted.*/, '');
  }
  return { src: out, changes };
}
