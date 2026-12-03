// Theme-lab only (deleted before merge). The candidate palettes for the v5
// redesign: the six from the brief plus the counterparts made for the
// families that had only one mode. `surface` (code blocks, the one filled
// button's hover) is derived here, not part of the brief.

export interface Palette {
  id: string;
  name: string;
  mode: 'dark' | 'light';
  /** True for a counterpart made for the lab, not in the brief. */
  isNew?: boolean;
  bg: string;
  fg: string;
  fg2: string;
  muted: string;
  rule: string;
  accent: string;
  onAccent: string;
  success: string;
  surface: string;
}

export const palettes: Palette[] = [
  {
    id: 'A',
    name: 'Amber terminal',
    mode: 'dark',
    bg: '#121211',
    fg: '#EDEAE3',
    fg2: '#B5B1A8',
    muted: '#A8A49C',
    rule: '#262522',
    accent: '#E9A23B',
    onAccent: '#121211',
    success: '#7FC08A',
    surface: '#1A1A18',
  },
  {
    id: 'E',
    name: 'Amber on paper',
    mode: 'light',
    bg: '#FAF8F3',
    fg: '#1A1917',
    fg2: '#55524B',
    muted: '#5F5B54',
    rule: '#E5E0D6',
    accent: '#9A5B00',
    onAccent: '#FFFFFF',
    success: '#2E7D4F',
    surface: '#F2EFE7',
  },
  {
    id: 'H',
    name: 'Acid lime',
    mode: 'dark',
    bg: '#141414',
    fg: '#EEEEEA',
    fg2: '#B7B7B1',
    muted: '#A2A29C',
    rule: '#282828',
    accent: '#C6F432',
    onAccent: '#141414',
    success: '#7FC08A',
    surface: '#1C1C1C',
  },
  {
    id: 'L',
    name: 'Forest on stone',
    mode: 'light',
    bg: '#EFEEE9',
    fg: '#1E211D',
    fg2: '#565A52',
    muted: '#5F635A',
    rule: '#DAD8CF',
    accent: '#3F6B4A',
    onAccent: '#FFFFFF',
    success: '#2A7448',
    surface: '#E6E5DE',
  },
  {
    id: 'J',
    name: 'Ice blue',
    mode: 'dark',
    bg: '#0B0D10',
    fg: '#E8EDF3',
    fg2: '#AAB3BF',
    muted: '#99A3AF',
    rule: '#1E232B',
    accent: '#7DB4FF',
    onAccent: '#0B0D10',
    success: '#7FC08A',
    surface: '#13161B',
  },
  {
    id: 'J2',
    name: 'Ice blue, light',
    mode: 'light',
    isNew: true,
    bg: '#F6F8FB',
    fg: '#0F141A',
    fg2: '#4A5462',
    muted: '#566070',
    rule: '#DCE2EA',
    accent: '#1F5FB8',
    onAccent: '#FFFFFF',
    success: '#2A7448',
    surface: '#EDF1F6',
  },
  {
    id: 'K',
    name: 'Rust on cream',
    mode: 'light',
    bg: '#F4EFE6',
    fg: '#221E1A',
    fg2: '#5A534A',
    muted: '#625A50',
    rule: '#E2D9CA',
    accent: '#B4441E',
    onAccent: '#FFFFFF',
    success: '#2A7448',
    surface: '#F0EADF',
  },
  {
    id: 'K2',
    name: 'Rust at night',
    mode: 'dark',
    isNew: true,
    bg: '#161311',
    fg: '#EFE8DE',
    fg2: '#BCB2A5',
    muted: '#ABA194',
    rule: '#2C2621',
    accent: '#E07A50',
    onAccent: '#161311',
    success: '#7FC08A',
    surface: '#1E1A17',
  },
];

/** The structure options, each a list of [dark, light] families. */
export const families: { id: string; label: string; pair: [string, string] }[] =
  [
    { id: 'amber', label: 'Amber (A + E)', pair: ['A', 'E'] },
    { id: 'green', label: 'Green (H + L)', pair: ['H', 'L'] },
    { id: 'ice', label: 'Ice (J + J2 new)', pair: ['J', 'J2'] },
    { id: 'rust', label: 'Rust (K2 new + K)', pair: ['K2', 'K'] },
  ];

const channel = (hex: string, i: number) => {
  const c = parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const luminance = (hex: string) =>
  0.2126 * channel(hex, 0) +
  0.7152 * channel(hex, 1) +
  0.0722 * channel(hex, 2);

/** WCAG 2 contrast ratio of two #RRGGBB colours. */
export function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Every pair the redesign puts on screen, with the ratio it needs. */
export function checks(p: Palette) {
  return [
    ['text / bg', p.fg, p.bg, 4.5],
    ['secondary / bg', p.fg2, p.bg, 4.5],
    ['muted label / bg', p.muted, p.bg, 4.5],
    ['accent text / bg', p.accent, p.bg, 4.5],
    ['on-accent / accent', p.onAccent, p.accent, 4.5],
    ['success / bg', p.success, p.bg, 4.5],
    ['muted / code surface', p.muted, p.surface, 4.5],
    ['accent / code surface', p.accent, p.surface, 4.5],
    ['focus ring (accent) / bg', p.accent, p.bg, 3],
  ] as const;
}
