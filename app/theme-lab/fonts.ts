// Theme-lab only. Candidate type pairings for v5, picked with `?f=<id>`.
// Each sets three families: text, headings and mono (logo, labels, dates).
import {
  Atkinson_Hyperlegible_Mono,
  Atkinson_Hyperlegible_Next,
  IBM_Plex_Mono,
  IBM_Plex_Sans,
  Martian_Mono,
  Mona_Sans,
  Red_Hat_Display,
  Red_Hat_Mono,
  Red_Hat_Text,
  Source_Code_Pro,
  Source_Sans_3,
  Source_Serif_4,
  Ubuntu_Sans,
  Ubuntu_Sans_Mono,
} from 'next/font/google';
import localFont from 'next/font/local';

// Obel Mono 1.004 (OFL 1.1, typographic.systems): the site's Latin subset.
const obelMono = localFont({
  src: '../fonts/ObelMono-Latin-VF.woff2',
  weight: '400 700',
  display: 'swap',
});

const plexSans = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
});
const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
});
const redHatText = Red_Hat_Text({ subsets: ['latin'] });
const redHatDisplay = Red_Hat_Display({ subsets: ['latin'] });
const redHatMono = Red_Hat_Mono({ subsets: ['latin'] });
const atkinson = Atkinson_Hyperlegible_Next({ subsets: ['latin'] });
const atkinsonMono = Atkinson_Hyperlegible_Mono({ subsets: ['latin'] });
const ubuntuSans = Ubuntu_Sans({ subsets: ['latin'] });
const ubuntuMono = Ubuntu_Sans_Mono({ subsets: ['latin'] });
const sourceSerif = Source_Serif_4({ subsets: ['latin'] });
const sourceSans = Source_Sans_3({ subsets: ['latin'] });
const sourceCode = Source_Code_Pro({ subsets: ['latin'] });
const mona = Mona_Sans({ subsets: ['latin'] });
const martian = Martian_Mono({ subsets: ['latin'] });

export interface FontSet {
  id: string;
  name: string;
  text: string;
  head: string;
  mono: string;
}

const set = (
  id: string,
  name: string,
  text: { style: { fontFamily: string } },
  head: { style: { fontFamily: string } },
  mono: { style: { fontFamily: string } },
): FontSet => ({
  id,
  name,
  text: text.style.fontFamily,
  head: head.style.fontFamily,
  mono: mono.style.fontFamily,
});

export const fontSets: FontSet[] = [
  set('plex', 'IBM Plex Sans + Plex Mono', plexSans, plexSans, plexMono),
  set(
    'redhat',
    'Red Hat Text / Display + Red Hat Mono',
    redHatText,
    redHatDisplay,
    redHatMono,
  ),
  set(
    'atkinson',
    'Atkinson Hyperlegible Next + Mono',
    atkinson,
    atkinson,
    atkinsonMono,
  ),
  set(
    'obel',
    'Atkinson Hyperlegible Next + Obel Mono',
    atkinson,
    atkinson,
    obelMono,
  ),
  set(
    'ubuntu',
    'Ubuntu Sans + Ubuntu Sans Mono',
    ubuntuSans,
    ubuntuSans,
    ubuntuMono,
  ),
  set(
    'source',
    'Source Sans 3 + Source Serif 4 headings + Source Code Pro',
    sourceSans,
    sourceSerif,
    sourceCode,
  ),
  set('mona', 'Mona Sans + Martian Mono', mona, mona, martian),
];
