# 005 — Let clicks through while a view transition runs

- **Status**: DONE 2026-12-04 (uncommitted), feel check pending
- **Commit**: 27bf611
- **Severity**: MEDIUM
- **Category**: Interruptibility
- **Estimated scope**: 1 file, ~4 lines of CSS

## Problem

While a view transition runs, the `::view-transition` overlay sits on top of
the page and captures pointer events. Any click during the transition is lost.

This site runs a view transition on every theme toggle
(`hooks/useViewTransitionTheme.ts`, 500ms circular reveal). After plan 004 it
also runs one on a colour-family change. A reader who toggles the theme and
clicks a link right away gets nothing for up to 500ms.

The Next.js 16 guide (`node_modules/next/dist/docs/01-app/02-guides/view-transitions.md`,
"Keeping the page interactive") documents the fix.

Current CSS (`app/globals.css:40-45`):

```css
/* View Transition API - Theme Animation */
::view-transition-old(root),
::view-transition-new(root) {
  animation: none;
  mix-blend-mode: normal;
}
```

## Target

```css
/* View Transition API - Theme Animation */
::view-transition-old(root),
::view-transition-new(root) {
  animation: none;
  mix-blend-mode: normal;
}

/* The overlay would swallow clicks for the whole transition; let them reach
   the live page. No element is named, so nothing is skipped by hit-testing. */
::view-transition {
  pointer-events: none;
}
```

## Repo conventions to follow

- Comments explain why, in plain first person/neutral prose, above the rule
  (exemplar: `app/globals.css:282-285`, the `enter` keyframes comment).

## Steps

1. In `app/globals.css`, directly after the `::view-transition-old(root), ::view-transition-new(root)`
   block (ends near line 45), add the `::view-transition` rule with its comment,
   exactly as in Target.

## Boundaries

- Do NOT change the existing `::view-transition-old/new(root)` block.
- Do NOT add `view-transition-name` to any element.
- Do NOT touch `hooks/useViewTransitionTheme.ts`.
- Do NOT edit `AGENTS.md` or `advisor-plans/`.
- Format only the lines you changed (CRLF note in `AGENTS.md` Checks).

## Verification

- **Mechanical**: `bun run lint`, `bun run build` pass.
- **Feel check** (`bun run build && bun run start`, Chrome):
  - Click the theme toggle, then click a nav link within ~200ms. The
    navigation happens. Before, the click was lost.
  - The circular reveal still plays as before.
  - DevTools > Elements: during a slowed transition (Animations panel 10%),
    `::view-transition` shows `pointer-events: none`.
- **Done when**: a click during the reveal reaches the page; checks pass.
