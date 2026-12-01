// Shared helpers for talking to adventofcode.com.
// Follows the site's automation guidelines: every file is downloaded once and
// cached on disk, requests carry a User-Agent, and nothing is submitted
// without confirmation.
import { appendFileSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export const ROOT = join(import.meta.dir, '..');
process.chdir(ROOT);

const BASE = 'https://adventofcode.com';
const USER_AGENT = process.env.AOC_USER_AGENT ?? 'advent-of-code bun scripts (personal use)';

export function fail(msg: string): never {
  console.error(`✗ ${msg}`);
  process.exit(1);
}

export type Day = {
  year: number;
  day: number;
  dd: string;
  id: string; // "2026-01"
  dir: string; // "2026/01"
  file: (ext: string) => string; // file('ts') → "2026/01/01.ts"
  url: string; // "/2026/day/1"
};

export function parseDay(arg?: string): Day {
  const raw = (arg ?? prompt('What day are you doing? (e.g. 2026-01):') ?? '').trim();
  const m = raw.match(/^(\d{4})-(\d{1,2})$/);
  if (!m || +m[2] < 1 || +m[2] > 25) fail(`Expected YYYY-DD with a day from 01 to 25, got "${raw}"`);
  const year = +m[1];
  const day = +m[2];
  const dd = String(day).padStart(2, '0');
  const dir = `${year}/${dd}`;
  return { year, day, dd, id: `${year}-${dd}`, dir, file: (ext) => `${dir}/${dd}.${ext}`, url: `/${year}/day/${day}` };
}

export const hasContent = (path: string) => existsSync(path) && statSync(path).size > 0;

/** Write the file only if it's missing or empty, so finished work is never clobbered. */
export function writeIfEmpty(path: string, content: string): boolean {
  if (hasContent(path)) {
    console.log(`  · kept ${path}`);
    return false;
  }
  write(path, content);
  return true;
}

export function write(path: string, content: string) {
  mkdirSync(path.slice(0, path.lastIndexOf('/')), { recursive: true });
  writeFileSync(path, content);
  console.log(`  ✓ wrote ${path}`);
}

function readEnvFile(key: string): string | undefined {
  if (!existsSync('.env')) return;
  const line = readFileSync('.env', 'utf8').split('\n').findLast((l) => l.startsWith(`${key}=`));
  return line?.slice(key.length + 1).trim().replace(/^(['"])(.*)\1$/, '$2') || undefined;
}

function session(): string {
  const existing = process.env.AOC_SESSION ?? readEnvFile('AOC_SESSION');
  if (existing) return existing;

  console.log(`
No AOC_SESSION found. One-time setup:
  1. Log in at ${BASE}
  2. Open DevTools → Application (Chrome) / Storage (Firefox, Safari) → Cookies → ${BASE}
  3. Copy the value of the "session" cookie
`);
  const s = prompt('Paste your session cookie:')?.trim();
  if (!s) fail('No session cookie given.');
  const env = existsSync('.env') ? readFileSync('.env', 'utf8') : '';
  appendFileSync('.env', `${env && !env.endsWith('\n') ? '\n' : ''}AOC_SESSION=${s}\n`);
  process.env.AOC_SESSION = s;
  console.log('  ✓ saved AOC_SESSION to .env (gitignored)\n');
  return s;
}

export async function aoc(path: string, init: RequestInit = {}): Promise<string> {
  const res = await fetch(BASE + path, {
    ...init,
    headers: { Cookie: `session=${session()}`, 'User-Agent': USER_AGENT, ...init.headers },
  });
  if (res.status === 404) fail(`${path} isn't available yet. Is the puzzle unlocked?`);
  if (res.status === 400 || res.status === 500) {
    fail(`adventofcode.com rejected the request (${res.status}). Your session cookie has probably expired: remove AOC_SESSION from .env and re-run.`);
  }
  if (!res.ok) fail(`${res.status} ${res.statusText} for ${path}`);
  return res.text();
}

// ---------- HTML → text ----------

const decode = (s: string) =>
  s
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n))
    .replace(/&amp;/g, '&');

export const stripTags = (s: string) => decode(s.replace(/<[^>]+>/g, ''));

function articleToMarkdown(h: string): string {
  return decode(
    h
      .replace(/<pre><code>([\s\S]*?)<\/code><\/pre>/g, (_, c) => '\n```\n' + c.replace(/<[^>]+>/g, '').trimEnd() + '\n```\n\n')
      .replace(/<h2[^>]*>([\s\S]*?)<\/h2>/g, '## $1\n\n')
      .replace(/<code><em>([\s\S]*?)<\/em><\/code>/g, '**`$1`**')
      .replace(/<em[^>]*>([\s\S]*?)<\/em>/g, '**$1**')
      .replace(/<code>([\s\S]*?)<\/code>/g, '`$1`')
      .replace(/<a href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g, (_, href, text) => `[${text}](${href.startsWith('/') ? BASE + href : href})`)
      .replace(/<li>/g, '- ')
      .replace(/<\/li>/g, '\n')
      .replace(/<\/?ul>/g, '\n')
      .replace(/<\/p>/g, '\n\n')
      .replace(/<[^>]+>/g, ''),
  )
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** The puzzle page as Markdown: part 1, part 2 once unlocked, and any accepted answers. */
export function puzzleMarkdown(html: string, d: Day): string {
  const articles = [...html.matchAll(/<article class="day-desc">([\s\S]*?)<\/article>/g)].map((m) => articleToMarkdown(m[1]));
  const answers = [...html.matchAll(/Your puzzle answer was <code>([\s\S]*?)<\/code>/g)].map((m) => decode(m[1]));
  const parts = articles.map((a, i) => (answers[i] ? `${a}\n\n> ✓ Your answer: \`${answers[i]}\`` : a));
  return `<!-- ${BASE}${d.url} -->\n\n${parts.join('\n\n---\n\n')}\n`;
}

/** Best guess at the example input: the first code block introduced by text mentioning "example". */
export function extractExample(html: string): string | undefined {
  const article = html.match(/<article class="day-desc">([\s\S]*?)<\/article>/)?.[1] ?? '';
  const re = /<pre><code>([\s\S]*?)<\/code><\/pre>/g;
  let first: string | undefined;
  let lastEnd = 0;
  for (let m; (m = re.exec(article)); lastEnd = re.lastIndex) {
    first ??= m[1];
    if (/example/i.test(article.slice(lastEnd, m.index))) return stripTags(m[1]).replace(/\n+$/, '');
  }
  return first && stripTags(first).replace(/\n+$/, '');
}
