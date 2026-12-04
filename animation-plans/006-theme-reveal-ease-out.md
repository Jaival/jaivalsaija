# 006 — Theme reveal: strong ease-out, 400ms

- **Status**: DONE 2026-12-04 (uncommitted), feel check pending
- **Commit**: 27bf611
- **Severity**: MEDIUM
- **Category**: Easing & duration
- **Estimated scope**: 1 file, 3 lines (+1 line in `plans/v3-upgrade.md`)

## Problem

The theme toggle's circular reveal (`hooks/useViewTransitionTheme.ts`) uses a
strong ease-in-out for 500ms:

```ts
// hooks/useViewTransitionTheme.ts:7-8 — current
/** Matches --ease-in-out in globals.css: on-screen movement. */
const EASE_IN_OUT = 'cubic-bezier(0.77, 0, 0.175, 1)';
```

```ts
// hooks/useViewTransitionTheme.ts:63-67 — current
      {
        duration: 500,
        easing: EASE_IN_OUT,
        pseudoElement: '::view-transition-new(root)',
      },
```

`cubic-bezier(0.77, 0, 0.175, 1)` barely moves for the first ~100ms, at the
button the user just clicked. The revealed area grows with the radius squared,
so most of the screen changes in the last part. The response feels late. The
reveal answers a click (something entering), so the rule is ease-out.

## Target

- Easing: `cubic-bezier(0.23, 1, 0.32, 1)` (the repo's `--ease-out`, `app/globals.css:8`).
- Duration: `400` ms.

```ts
// hooks/useViewTransitionTheme.ts — target
/** Matches --ease-out in globals.css: the reveal answers a click. */
const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';
...
      {
        duration: 400,
        easing: EASE_OUT,
        pseudoElement: '::view-transition-new(root)',
      },
```

## Repo conventions to follow

- Inline easing string with a comment naming the CSS token it mirrors
  (exemplar: the current `hooks/useViewTransitionTheme.ts:7-8`).
- Tokens: `app/globals.css:8` `--ease-out` and `utils/animations.ts` `easeOut`.
  Do not add a new token.

## Steps

1. In `hooks/useViewTransitionTheme.ts`, replace the `EASE_IN_OUT` constant and
   its comment (lines 7-8) with `EASE_OUT` and its comment from Target.
2. In the `animate` options (near line 64), change `duration: 500` to
   `duration: 400` and `easing: EASE_IN_OUT` to `easing: EASE_OUT`.
3. In `plans/v3-upgrade.md:77-78`, append to the "Theme change" bullet:
   ` Changed 2026-12-04 to the strong ease-out at 400ms: the ease-in-out start lagged the click (animation-plans/006).`

## Boundaries

- Do NOT change the clip-path geometry (`circle(...)`, `maxRadius`).
- Do NOT change the reduced-motion / no-support fallback.
- Do NOT touch `app/globals.css`.
- Do NOT edit `AGENTS.md` or `advisor-plans/`.

## Verification

- **Mechanical**: `bun run lint`, `bun run type-check`, `bun run build` pass.
- **Feel check** (Chrome, `bun run build && bun run start`). This decides the plan:
  - Toggle the theme 5 times. The new theme appears at the button at once, then
    the edge slows as it reaches the far corner. No pause after the click.
  - DevTools > Animations at 10%. Compare with `git stash` (old curve): the old
    one holds a tiny circle for several frames; the new one grows at once.
  - On a 375px viewport and a wide desktop window, the end must not feel
    like it crawls. If the last corner fill feels slow on desktop, try
    `duration: 350` and report it. Do not change the curve.
  - Emulate `prefers-reduced-motion: reduce`: the theme swaps with no reveal
    (unchanged).
- **Done when**: the owner agrees the reveal feels faster; checks pass. If the
  owner prefers the old feel, revert and mark this plan WONTFIX.
