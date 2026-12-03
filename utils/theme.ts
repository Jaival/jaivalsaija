// The page background of each theme as hex, for <meta name="theme-color">:
// the root layout sets it per colour scheme, and the theme toggle
// (hooks/useViewTransitionTheme.ts) rewrites it on a manual change. Equal to
// --background in app/globals.css; test/palette-contrast.test.ts checks that.
export const themeColor = {
  light: '#faf8f3',
  dark: '#121211',
} as const;
