import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { ogColor } from '@/utils/og';
import { defaultFamily, families, themeColor } from '@/utils/theme';

// Reads the theme tokens straight from app/globals.css, so the CSS stays the
// one source: every text pair the site paints, in every family and mode, must
// clear WCAG AA (4.5:1).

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

// The cascade on <html data-family='x' class='dark'>: :root, then .dark, then
// the family's light block, then its dark block. Merging in that order also
// catches a light value that the family's dark block forgets to override.
const themes = families.flatMap(family => {
  if (family === defaultFamily) {
    return [
      { family, mode: 'light', vars: light },
      { family, mode: 'dark', vars: dark },
    ] as const;
  }
  const own = block(`[data-family='${family}']`);
  const ownDark = block(`[data-family='${family}'].dark`);
  return [
    { family, mode: 'light', vars: { ...light, ...own } },
    { family, mode: 'dark', vars: { ...dark, ...own, ...ownDark } },
  ] as const;
});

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

describe.each(themes.map(t => [`${t.family} ${t.mode}`, t] as const))(
  '%s',
  (_, { family, mode, vars }) => {
    test.each(pairs)('%s on %s clears 4.5:1', (fg, bg) => {
      const a = resolve(vars, fg);
      const b = resolve(vars, bg);
      expect(a).toMatch(/^#[0-9a-f]{6}$/i);
      expect(b).toMatch(/^#[0-9a-f]{6}$/i);
      expect(contrast(a, b)).toBeGreaterThanOrEqual(4.5);
    });

    test('--input on --background clears 3:1 (non-text UI)', () => {
      const a = resolve(vars, '--input');
      const b = resolve(vars, '--background');
      expect(a).toMatch(/^#[0-9a-f]{6}$/i);
      expect(b).toMatch(/^#[0-9a-f]{6}$/i);
      expect(contrast(a, b)).toBeGreaterThanOrEqual(3);
    });

    test('theme-color meta equals --background', () => {
      expect<string>(themeColor[family][mode]).toBe(
        resolve(vars, '--background'),
      );
    });
  },
);

test('every family has a light and a dark block', () => {
  for (const family of families.filter(f => f !== defaultFamily)) {
    expect(
      Object.keys(block(`[data-family='${family}']`)).length,
    ).toBeGreaterThan(0);
    expect(
      Object.keys(block(`[data-family='${family}'].dark`)).length,
    ).toBeGreaterThan(0);
  }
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
