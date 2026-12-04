# 004 — Crossfade the page when the colour family changes

- **Status**: DONE 2026-12-04 (uncommitted), feel check pending
- **Commit**: 27bf611
- **Severity**: LOW (missed opportunity)
- **Category**: Missed opportunities
- **Estimated scope**: 1 file, ~25 lines

## Problem

The footer `~/.theme` row (`components/familyPicker.tsx:48-53`) switches the
colour family of the whole page in one frame:

```tsx
// components/familyPicker.tsx:48 — current
<button
  type='button'
  aria-pressed={active === family}
  onClick={() => setFamily(family)}
  ...
```

`setFamily` (`utils/theme.ts:54`) is synchronous. It sets
`document.documentElement.dataset.family` and syncs `theme-color`. People
rarely switch the family, and it is a moment to enjoy, so a short crossfade is
worth it.

Note: `app/globals.css:41-45` sets `animation: none` on
`::view-transition-old(root), ::view-transition-new(root)` (for the theme
toggle's circular reveal). So the browser's default crossfade is off. This plan
drives the fade itself with WAAPI, like `hooks/useViewTransitionTheme.ts` does.

## Target

On click, if the browser supports `document.startViewTransition` and the user
does not prefer reduced motion:

- Run `setFamily(family)` inside `startViewTransition`.
- After `transition.ready`, fade `::view-transition-new(root)` in from opacity 0 to 1.
- Use **200ms** and `cubic-bezier(0.23, 1, 0.32, 1)` (the repo's `--ease-out`).

Otherwise call `setFamily(family)` directly (no animation). Only opacity
changes, so reduced-motion users could keep it. But the theme toggle skips its
view transition under reduced motion, and this matches it for consistency.

```tsx
// components/familyPicker.tsx — target helper, above the component
/** Matches --ease-out in app/globals.css. */
const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';

async function switchFamily(family: Family) {
  const canAnimate =
    'startViewTransition' in document &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!canAnimate) {
    setFamily(family);
    return;
  }
  const transition = (
    document as Document & {
      startViewTransition: (cb: () => void) => { ready: Promise<void> };
    }
  ).startViewTransition(() => setFamily(family));
  await transition.ready;
  document.documentElement.animate(
    { opacity: [0, 1] },
    { duration: 200, easing: EASE_OUT, pseudoElement: '::view-transition-new(root)' },
  );
}
```

And the button: `onClick={() => switchFamily(family)}`.

## Repo conventions to follow

- Exemplar: `hooks/useViewTransitionTheme.ts` (same `canAnimate` check, same
  `startViewTransition` cast, same `animate(..., { pseudoElement })` call).
- Inline easing string with a comment naming the CSS token it mirrors, as in
  `hooks/useViewTransitionTheme.ts:8`.

## Steps

1. In `components/familyPicker.tsx`, add `type Family` to the import from
   `@/utils/theme` (it is exported at `utils/theme.ts:7`).
2. Add `EASE_OUT` and `switchFamily` from Target above the `FamilyPicker` component.
3. Change the button's `onClick` to `() => switchFamily(family)`.
4. Do not edit `utils/theme.ts`.

## Boundaries

- Do NOT change `app/globals.css` (the `animation: none` rule must stay; the
  theme toggle depends on it).
- Do NOT add a dependency or a new hook file.
- Do NOT animate on page load or when the head script sets the family.
- Do NOT edit `AGENTS.md` or `advisor-plans/`.

## Verification

- **Mechanical**: `bun run lint`, `bun run type-check`, `bun test`,
  `bun run build` pass.
- **Feel check** (`bun run build && bun run start`, Chrome):
  - Click `green`, `ice`, `rust`, `amber` in the footer. The page colours
    crossfade over ~200ms. They do not snap, and there is no white flash.
  - Click two families fast, one after the other. The second click wins and
    the page ends on the second family (a new view transition skips the old one).
  - Toggle dark mode after a family switch. The circular reveal still works
    as before.
  - Emulate `prefers-reduced-motion: reduce`: the family switches instantly.
  - Firefox without View Transitions: switches instantly, no error in the console.
  - DevTools Animations at 10%: one opacity fade on `::view-transition-new(root)`.
- **Done when**: the crossfade works in Chrome, the fallback is instant elsewhere, and checks pass.
