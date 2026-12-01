// Scaffold a day and download its puzzle, example and input.
//   bun run new-day 2026-01            (prompts for the day if omitted)
//   bun run new-day 2026-01 --refresh  (re-download the puzzle text, e.g. to see part 2)
import { aoc, extractExample, hasContent, parseDay, puzzleMarkdown, write, writeIfEmpty } from './aoc';

const args = Bun.argv.slice(2);
const refresh = args.includes('--refresh');
const d = parseDay(args.find((a) => !a.startsWith('--')));
const [ts, test, example, input, md] = ['ts', 'test.ts', 'example.txt', 'input.txt', 'md'].map(d.file);

console.log(`\nAdvent of Code ${d.id}\n`);

writeIfEmpty(
  ts,
  `export default function main(input: string[], part: 1 | 2 = 1) {
  return 0;
}
`,
);

writeIfEmpty(
  test,
  `import { describe, expect, test } from 'bun:test';
import main from './${d.dd}';
import getInput from '../../utils/getInput';

const input = await getInput('./${input}', true);

const exampleInput = await getInput('./${example}', true);

describe('${d.id}', () => {
  test('program should solve example 1', () => {
    const output = main(exampleInput, 1);
    expect(output).toBe(0);
  });

  test('program will finish puzzle 1', () => {
    const output = main(input, 1);
    console.log('${d.id} part 1:', output);
    // expect(output).toBe();
  });

  // Skipped until part 1 is accepted; \`bun run submit\` unskips them.
  test.skip('program should solve example 2', () => {
    const output = main(exampleInput, 2);
    expect(output).toBe(0);
  });

  test.skip('program will finish puzzle 2', () => {
    const output = main(input, 2);
    console.log('${d.id} part 2:', output);
    // expect(output).toBe();
  });
});
`,
);

if (hasContent(input)) console.log(`  · kept ${input}`);
else write(input, (await aoc(`${d.url}/input`)).replace(/\n+$/, ''));

if (refresh || !hasContent(md) || !hasContent(example)) {
  const html = await aoc(d.url);
  write(md, puzzleMarkdown(html, d));
  const ex = extractExample(html);
  if (ex) writeIfEmpty(example, ex);
  else console.log(`  ! couldn't find an example block; paste it into ${example} yourself`);
} else {
  console.log(`  · kept ${md}`);
  console.log(`  · kept ${example}`);
}

console.log(`
Next:
  • read the puzzle:    ${md}
  • check the example:  ${example}  (auto-detected, so give it a glance)
  • solve in ${ts}, then:
      bun test ${d.dir}
      bun run submit ${d.id} 1
`);
