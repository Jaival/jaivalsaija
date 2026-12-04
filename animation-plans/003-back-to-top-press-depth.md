# 003 — Soften the back-to-top press to 0.95

- **Status**: DONE 2026-12-04 (uncommitted), feel check pending
- **Commit**: 27bf611
- **Severity**: LOW
- **Category**: Physicality & origin
- **Estimated scope**: 1 file, 1 class edit

## Problem

`components/backToTop.tsx:68` presses to `scale(0.9)`. Press feedback should stay subtle, in the
0.95–0.98 range. Every other button here uses 0.94–0.98.

```tsx
// components/backToTop.tsx:68 — current
className =
  'grid relative after:absolute after:-inset-0.5 size-5 md:size-6 shrink-0 place-items-center rounded-full border-[1.5px] border-primary bg-background text-primary transition-[background-color,color,scale] duration-200 ease-out hover:bg-primary hover:text-primary-foreground active:scale-90';
```

On a 20–24px button, 0.9 is only ~2px, so this is a judgment call. Do the feel check.

## Target

```
... transition-[background-color,color,scale] duration-[160ms] ease-out hover:bg-primary hover:text-primary-foreground active:scale-[0.95]
```

- `active:scale-90` → `active:scale-[0.95]`
- `duration-200` → `duration-[160ms]` (press duration, `durations.press` in `utils/animations.ts`)

## Repo conventions to follow

- Exemplar for a press: `components/navbar.tsx:104` (`active:scale-[0.94]`).

## Steps

1. In `components/backToTop.tsx:68`, replace `duration-200` with `duration-[160ms]`.
2. In the same string, replace `active:scale-90` with `active:scale-[0.95]`.

## Boundaries

- Do NOT touch the rail's fade (`:61`) or the framer-motion `scaleY` / `top` parts.
- Do NOT change size or colour.

## Verification

- **Mechanical**: `bun run lint`, `bun run type-check`, `bun run build` pass.
- **Feel check**: open a long blog post, scroll past the first screen, press and hold the arrow on
  the rail. It should dip a little and still read as a press. On a phone (375 px), it must still
  feel pressed. If 0.95 feels dead at 20px, keep 0.95 and report it. Do not go back to 0.9 without
  the owner.
- **Done when**: both edits applied, checks pass.
