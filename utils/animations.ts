/**
 * Motion tokens — the single source of truth for every animation in the app.
 *
 * The CSS side of these tokens lives in `app/globals.css` (`--ease-out`,
 * `--ease-in-out`, `--ease-drawer`). Keep the two in sync.
 *
 * Rules of thumb:
 * - UI feedback (hover, press, tooltip, menu) stays under 300ms.
 * - No entrances, except one CSS fade on the home headline (`.animate-enter`).
 *   Content is never hidden waiting for JS or scroll.
 */

/** Strong ease-out. Things entering or settling in place. */
export const easeOut = [0.23, 1, 0.32, 1] as const;

/** Strong ease-in-out. Things moving across the screen. */
export const easeInOut = [0.77, 0, 0.175, 1] as const;

export const durations = {
  /** Press feedback. */
  press: 0.16,
  /** Hover, tooltips, icon swaps. */
  fast: 0.2,
  /** Menus, layout shifts. */
  base: 0.3,
} as const;

/** Default spring: critically damped, no overshoot. */
export const spring = {
  type: 'spring',
  bounce: 0,
  duration: 0.35,
} as const;

export const fastTransition = {
  duration: durations.fast,
  ease: easeOut,
} as const;
