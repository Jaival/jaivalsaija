# Animation plans

Written by `improve-animations` at commit `27bf611` (2026-12-04). Plans live here because `plans/`
holds the redesign docs.

| #                                             | Title                                                             | Severity | Status                    |
| --------------------------------------------- | ----------------------------------------------------------------- | -------- | ------------------------- |
| [001](001-press-feedback-scale-transition.md) | Make press feedback animate (transition `scale`, not `transform`) | HIGH     | DONE (feel check pending) |
| [002](002-shared-button-class.md)             | One shared class for the primary and outline buttons              | LOW      | DONE (feel check pending) |
| [003](003-back-to-top-press-depth.md)         | Soften the back-to-top press to 0.95                              | LOW      | DONE (feel check pending) |
| [004](004-family-switch-crossfade.md)         | Crossfade the page when the colour family changes                 | LOW      | DONE (feel check pending) |
| [005](005-view-transition-pointer-events.md)  | Let clicks through while a view transition runs                   | MEDIUM   | DONE (feel check pending) |
| [006](006-theme-reveal-ease-out.md)           | Theme reveal: strong ease-out, 400ms                              | MEDIUM   | DONE (feel check pending) |
| [007](007-nav-underline-layout-root.md)       | Nav underline: stop it flying in from mid-screen after a scroll   | HIGH     | DONE (feel check pending) |

## Execution order

1. 001 and 007 — the two bug fixes (independent).
2. 002 — depends on 001 (it extracts the fixed strings).
3. 005 — before or with 004 (both use view transitions).
4. 003, 004, 006 — independent of each other and of 001/002. 006 ends with an owner feel check.

## Not planned (by design)

- Page transitions: rejected again 2026-12-04. Navigation is the most frequent action and v5 has no
  entrances; the nav underline spring already links pages (after 007 fixes it on scrolled pages).
- Smooth scroll on route change: `data-scroll-behavior='smooth'` in `app/layout.tsx` already handles
  it. In-page jumps are smooth, instant under reduced motion, and anchors have `scroll-mt-28`.
