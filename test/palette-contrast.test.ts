import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { ogColor } from '@/utils/og';
import { themeColor } from '@/utils/theme';

// Reads the theme tokens straight from app/globals.css, so the CSS stays the
// one source: every text pair the site paints must clear WCAG AA (4.5:1).

const css = readFileSync(
  path.join(import.meta.dir, '../app/globals.css'),
  'utf8',
);

/** `--name: value;` pairs of every top-level block opened by `selector {`. */
function block(selector: string) {
  const vars: Record<string, string> = {};
  const lines = css.replace(/\r\n/g, '\n');
  for (let start = lines.indexOf(`\n${selector} {`); start >= 0;) {
    const body = lines.slice(start, lines.indexOf('\n}', start));
    for (const [, k, v] of body.matchAll(/(--[\w-]+):\s*([^;]+);/g)) {
      vars[k] = v.trim();
    }
    start = lines.indexOf(`\n${selector} {`, start + 1);
  }
  return vars;
}

const light = block(':root');
const dark = { ...light, ...block('.dark') };

function resolve(vars: Record<string, string>, name: string): string {
  const value = vars[name];
  const ref = value?.match(/^var\((--[\w-]+)\)$/);
  return ref ? resolve(vars, ref[1]) : value;
}

const channel = (hex: string, i: number) => {
  const c = parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const luminance = (hex: string) =>
  0.2126 * channel(hex, 0) +
  0.7152 * channel(hex, 1) +
  0.0722 * channel(hex, 2);
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const code = [
  'keyword',
  'string',
  'comment',
  'constant',
  'function',
  'punctuation',
  'parameter',
].map(t => `--shiki-token-${t}`);

/** [text, background] pairs the site puts on screen. */
const pairs: [string, string][] = [
  ['--foreground', '--background'],
  ['--muted-foreground', '--background'],
  ['--primary', '--background'],
  ['--success', '--background'],
  ['--destructive', '--background'],
  ['--foreground', '--muted'],
  ['--muted-foreground', '--muted'],
  ['--primary', '--muted'],
  ['--success', '--muted'],
  ['--primary-foreground', '--primary'],
  ['--destructive-foreground', '--destructive'],
  // Code sits on muted at 60% over the page, so check both ends.
  ...code.flatMap(t => [
    [t, '--muted'] as [string, string],
    [t, '--background'] as [string, string],
  ]),
];

describe.each([
  ['light', light],
  ['dark', dark],
] as const)('%s theme', (mode, vars) => {
  test.each(pairs)('%s on %s clears 4.5:1', (fg, bg) => {
    const a = resolve(vars, fg);
    const b = resolve(vars, bg);
    expect(a).toMatch(/^#[0-9a-f]{6}$/i);
    expect(b).toMatch(/^#[0-9a-f]{6}$/i);
    expect(contrast(a, b)).toBeGreaterThanOrEqual(4.5);
  });

  test('theme-color meta equals --background', () => {
    expect<string>(themeColor[mode]).toBe(resolve(vars, '--background'));
  });
});

test('Open Graph colours equal the dark theme tokens', () => {
  expect<Record<string, string>>(ogColor).toEqual({
    background: resolve(dark, '--background'),
    foreground: resolve(dark, '--foreground'),
    muted: resolve(dark, '--muted-foreground'),
    border: resolve(dark, '--border'),
    primary: resolve(dark, '--primary'),
  });
});
