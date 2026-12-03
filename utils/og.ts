import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { siteUrl } from '@/utils/site';

// Shared by the Open Graph images (app/opengraph-image.tsx and
// app/blog/[slug]/opengraph-image.tsx): the dark "A" theme, flat, and the
// site's two fonts. Runs at build time only.

/** The dark theme tokens of app/globals.css; test/palette-contrast.test.ts checks they match. */
export const ogColor = {
  background: '#121211',
  foreground: '#edeae3',
  muted: '#b5b1a8',
  border: '#262522',
  primary: '#e9a23b',
} as const;

// ImageResponse (satori) reads TTF/OTF/WOFF, not WOFF2 or variable axes, so
// these are static files: Atkinson from @fontsource, Obel Mono from
// scripts/obel-mono-static.py.
const atkinson = (weight: 400 | 700) =>
  path.join(
    process.cwd(),
    'node_modules/@fontsource/atkinson-hyperlegible-next/files',
    `atkinson-hyperlegible-next-latin-${weight}-normal.woff`,
  );

export async function ogFonts() {
  const [regular, bold, mono] = await Promise.all([
    readFile(atkinson(400)),
    readFile(atkinson(700)),
    readFile(path.join(process.cwd(), 'app/fonts/ObelMono-Latin-400.ttf')),
  ]);
  return [
    { name: 'Atkinson', data: regular, weight: 400 as const },
    { name: 'Atkinson', data: bold, weight: 700 as const },
    { name: 'Obel Mono', data: mono, weight: 400 as const },
  ];
}

/** The site host without the scheme, e.g. "www.jaivalsaija.dev". */
export const ogHost = new URL(siteUrl).host;
