// Colour families: a second theme axis next to light/dark (next-themes owns
// that one). The family sits on <html> as `data-family` and in localStorage
// as `family`; Amber is the default and has no attribute. app/globals.css has
// one token block per family and mode.

export const families = ['amber', 'green', 'ice', 'rust'] as const;
export type Family = (typeof families)[number];
export const defaultFamily: Family = 'amber';
export const familyStorageKey = 'family';

// The page background of each family and mode as hex, for
// <meta name="theme-color">. Equal to --background in app/globals.css;
// test/palette-contrast.test.ts checks that.
export const themeColor = {
  amber: { light: '#faf8f3', dark: '#121211' },
  green: { light: '#efeee9', dark: '#141414' },
  ice: { light: '#f6f8fb', dark: '#0b0d10' },
  rust: { light: '#f4efe6', dark: '#161311' },
} as const satisfies Record<Family, { light: string; dark: string }>;

const isFamily = (value: string | null | undefined): value is Family =>
  families.includes(value as Family);

/** The family on <html> now (client only). */
export function currentFamily(): Family {
  const value = document.documentElement.dataset.family;
  return isFamily(value) ? value : defaultFamily;
}

/**
 * Rewrites <meta name="theme-color"> for the current family. With `mode`
 * (a manual light/dark change) every tag gets that colour and drops its
 * media query; without it, each tag keeps its own query.
 */
export function syncThemeColor(mode?: 'light' | 'dark') {
  const colors = themeColor[currentFamily()];
  const dark = document.documentElement.classList.contains('dark');
  document
    .querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')
    .forEach(meta => {
      if (mode) {
        meta.removeAttribute('media');
      }
      const tagDark = mode
        ? mode === 'dark'
        : meta.media
          ? meta.media.includes('dark')
          : dark;
      meta.content = colors[tagDark ? 'dark' : 'light'];
    });
}

/** Applies and stores a family (client only). */
export function setFamily(family: Family) {
  const root = document.documentElement;
  if (family === defaultFamily) {
    delete root.dataset.family;
    localStorage.removeItem(familyStorageKey);
  } else {
    root.dataset.family = family;
    localStorage.setItem(familyStorageKey, family);
  }
  syncThemeColor();
}

// Runs before first paint (inline in app/layout.tsx), so a stored family
// never flashes Amber. It checks the stored value against the known families
// and fixes the theme-color tags the layout rendered for Amber.
// The colours are constants, but escape what could end the <script> or break
// the JS anyway, so the inline code never depends on an unchecked value.
const unsafe: Record<string, string> = {
  '<': '\\u003C',
  '>': '\\u003E',
  '/': '\\u002F',
  '\u2028': '\\u2028',
  '\u2029': '\\u2029',
};
const stored = JSON.stringify(
  Object.fromEntries(
    Object.entries(themeColor).filter(([family]) => family !== defaultFamily),
  ),
).replace(/[<>/\u2028\u2029]/g, char => unsafe[char]);
export const familyScript = `(function(){try{var f=localStorage.getItem('${familyStorageKey}'),s=${stored},c=s.hasOwnProperty(f)&&s[f];if(c){document.documentElement.dataset.family=f;document.querySelectorAll('meta[name="theme-color"]').forEach(function(m){m.content=c[/dark/.test(m.media)?'dark':'light']})}}catch(e){}})()`;
