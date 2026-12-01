// Run a day's main() on your input and submit the answer.
//   bun run submit 2026-01 1   (prompts for day/part if omitted)
import getInput from '../utils/getInput';
import { aoc, fail, parseDay, puzzleMarkdown, ROOT, stripTags, write } from './aoc';
import { literal, recordAnswer, recordedAnswer } from './record-answer';

const d = parseDay(Bun.argv[2]);
const part = Number(Bun.argv[3] ?? prompt('Which part? (1/2):'));
if (part !== 1 && part !== 2) fail('Part must be 1 or 2.');

const { default: main } = await import(`${ROOT}/${d.file('ts')}`);
const input = await getInput(`./${d.file('input.txt')}`, true);
const answer = await main(input, part);

console.log(`\n${d.id} part ${part} answer: ${answer}\n`);
if (answer === undefined || answer === null || String(answer).trim() === '') fail('main() returned nothing to submit.');

// Don't resubmit: the test file records answers that were already accepted.
const testPath = d.file('test.ts');
const testSrc = await Bun.file(testPath).text().catch(() => '');
const recorded = recordedAnswer(testSrc, part);
if (recorded === literal(answer)) {
  console.log(`✓ Already accepted (recorded in ${testPath}). Nothing to submit.\n`);
  process.exit(0);
}
if (recorded) fail(`${testPath} records ${recorded} as the accepted answer, but main() returned ${literal(answer)}.`);

if (!confirm(`Submit ${answer} to adventofcode.com?`)) process.exit(0);

const html = await aoc(`${d.url}/answer`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({ level: String(part), answer: String(answer) }),
});

const message = stripTags(html.match(/<article>([\s\S]*?)<\/article>/)?.[1] ?? html)
  .replace(/\s+/g, ' ')
  .replace(/\[Return to.*$/, '')
  .trim();

if (/That's the right answer/.test(message)) {
  console.log(`\n⭐ ${message}\n`);

  const result = recordAnswer(testSrc, part, answer);
  if (result) {
    await Bun.write(testPath, result.src);
    console.log(`  ✓ updated ${testPath}: ${result.changes.join(', ')}`);
  } else {
    console.log(`  ! couldn't find the "program will finish puzzle ${part}" test in ${testPath}; add the answer yourself`);
  }

  // Refresh the puzzle text so part 2 (or the final answers) show up in the .md.
  write(d.file('md'), puzzleMarkdown(await aoc(d.url), d));
  if (part === 1) console.log(`\nPart 2 is now in ${d.file('md')}. Put its example answer in the "example 2" test.\n`);
} else {
  const icon = /not the right answer/.test(message) ? '✗' : /too recently/.test(message) ? '⏳' : '·';
  console.log(`\n${icon} ${message}\n`);
}
