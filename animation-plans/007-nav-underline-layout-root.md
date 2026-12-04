# 007 — Nav underline: stop it flying in from mid-screen after a scroll

- **Status**: DONE 2026-12-04 (uncommitted). `layoutRoot` did NOT fix it (measured: line still
  started ~880px low). Replaced `layoutId` with one underline in `DesktopNav`
  (`components/navbar.tsx`), moved by x / scaleX measured from the links. Verified: top stays at
  y=44 during a scrolled navigation.
- **Commit**: 27bf611
- **Severity**: HIGH
- **Category**: Physicality & origin
- **Estimated scope**: 1 file, 2 lines

## Problem

Reported by the owner: scroll down a page, click another nav link, and the underline appears from
the middle of the screen and swings up into place.

Cause: the underline is a shared `layoutId` element inside the **sticky** navbar.

```tsx
// components/navbar.tsx:54-59 — current
{
  isActive && (
    <motion.span
      layoutId='navbar-underline'
      transition={spring}
      className='absolute inset-x-0 bottom-1 h-0.5 bg-primary'
    />
  );
}
```

```tsx
// components/navbar.tsx:202-204 — current
<div className='sticky top-0 z-50 border-b border-border bg-background'>
  <nav aria-label='Main' className='relative'>
```

framer-motion measures layout in page coordinates (viewport box + window scroll). At scrollY 2000
the old underline is at page y ≈ 2040. The navigation resets scroll to 0, so the new underline is at
page y ≈ 40. framer sees a 2000px jump and animates that distance with the spring. The underline is
a 2px line in a sticky bar, so the line only seems to come from mid-screen.

framer's fix for sticky elements is `layoutRoot` (motion-dom type docs: "all children will be forced
to resolve relatively to it. This includes shared `layoutId` elements … Currently used for
`position: sticky` elements").

## Target

The sticky wrapper becomes a `motion.div` with `layoutRoot`. The underline then animates relative to
the navbar: a horizontal slide between links, the same at any scroll position.

```tsx
// components/navbar.tsx — target
<motion.div layoutRoot className='sticky top-0 z-50 border-b border-border bg-background'>
  <nav aria-label='Main' className='relative'>
    ...
  </nav>
</motion.div>
```

The spring stays `{ type: 'spring', bounce: 0, duration: 0.35 }` (`spring` in
`utils/animations.ts`). No other change.

## Repo conventions to follow

- `motion` is already imported in `components/navbar.tsx:3`
  (`import { AnimatePresence, motion } from 'framer-motion';`).
- framer-motion is for interaction only (`AGENTS.md`, Motion). `layoutRoot` adds no animation, it
  only changes how the existing one measures.

## Steps

1. In `components/navbar.tsx` (~line 202), change the opening
   `<div className='sticky top-0 z-50 border-b border-border bg-background'>` to
   `<motion.div layoutRoot className='sticky top-0 z-50 border-b border-border bg-background'>`.
2. Change its matching closing `</div>` (the last `</div>` before `);` of `Navbar`, ~line 273) to
   `</motion.div>`.
3. Keep the comment above it (`// Chrome seen on every page view …`).

## Boundaries

- Do NOT remove `layoutId` or change the spring.
- Do NOT add `layout` to the wrapper (it must not animate itself).
- Do NOT touch the mobile menu `AnimatePresence`.
- Do NOT edit `AGENTS.md` or `advisor-plans/`.
- If `layoutRoot` does not fix the feel check, STOP and report. Fallback for the owner to choose:
  drop `layoutId` and let the underline jump with no motion.

## Verification

- **Mechanical**: `bun run lint`, `bun run type-check`, `bun test`, `bun run build` pass.
- **Feel check** (desktop width ≥ 768px; the underline is desktop only):
  - On `/`, click `about`: the underline slides sideways (unchanged).
  - On a long page (a blog post), scroll to the bottom, click another nav link. The underline slides
    sideways inside the navbar. It must never come from below the bar.
  - Use the browser Back button after scrolling: same result.
  - DevTools Animations at 10% after a scrolled navigation: the line moves on the x axis only.
  - Emulate `prefers-reduced-motion: reduce`: the underline jumps
    (`MotionConfig reducedMotion='user'` in `utils/provider.tsx`).
- **Done when**: no vertical fly-in at any scroll position; checks pass.
