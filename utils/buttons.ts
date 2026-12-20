// Shared button and link classes. Press feedback is the `scale` property
// (Tailwind v4 `scale-*`), so the transition must list `scale`, not `transform`.

const base =
  'inline-flex items-center justify-center h-11 px-8 text-sm font-medium rounded-md transition-[background-color,color,scale] duration-[160ms] ease-out active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background';

/** Filled button: the one main action on a page. */
export const buttonPrimary = `${base} bg-primary text-primary-foreground hover:bg-primary/90`;

/**
 * Muted mono link, like "all posts" on home: the secondary action beside a
 * button, or a "see more" under a list. inline-block + py-0.5 makes it a 24px
 * target even when placed directly inside a block container.
 */
export const mutedLink =
  'inline-block py-0.5 font-mono text-sm text-muted-foreground underline decoration-border underline-offset-4 transition-colors duration-200 ease-out hover:text-primary hover:decoration-primary';
