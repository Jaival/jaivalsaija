# 001 — Make press feedback animate (transition `scale`, not `transform`)

- **Status**: DONE 2026-12-04 (uncommitted), feel check pending
- **Commit**: 27bf611
- **Severity**: HIGH
- **Category**: Physicality & origin / Performance
- **Estimated scope**: 9 files, ~11 one-line class edits

## Problem

Tailwind CSS v4 compiles `scale-*` utilities to the individual CSS `scale`
property, not to `transform`. The production CSS confirms it:

```css
/* .next/static/chunks/*.css — built output */
.active\:scale-\[0\.97\]:active { scale: .97 }
.transition-\[background-color\,transform\] { transition-property: background-color, transform; ... }
```

So every button whose class lists `transform` in `transition-[...]` while using
`active:scale-[...]` gets **no transition on the press**: it jumps to 0.97 on
pointer-down and jumps back on release. The same bug stops the theme-toggle
icons from scaling during their crossfade (only opacity and blur animate).

The one place that does it right is `components/backToTop.tsx:68`, which lists
`scale`:

```tsx
'... transition-[background-color,color,scale] duration-200 ease-out hover:bg-primary ... active:scale-90'
```

Current code at each broken site (copy exactly; the token to change is bold in
the description):

1. `components/aboutme.tsx:49`, `components/contactme.tsx:97`,
   `components/contactForm.tsx:178`, `components/cv/cvDownload.tsx:9`,
   `components/ErrorBoundary.tsx:66`, `app/not-found.tsx:24` — primary button:
   ```
   transition-[background-color,transform] duration-200 ease-out hover:bg-primary/90 active:scale-[0.97]
   ```
2. `components/ErrorBoundary.tsx:76` — outline button:
   ```
   transition-[background-color,color,transform] duration-200 ease-out hover:bg-primary hover:text-primary-foreground active:scale-[0.97]
   ```
3. `components/navbar.tsx:104` — `squareButton` (theme toggle + mobile menu button):
   ```
   'relative size-10 p-2 rounded-md border border-border transition-[background-color,transform] duration-200 ease-out hover:bg-muted active:scale-[0.94]'
   ```
4. `components/navbar.tsx:255` — mobile menu links:
   ```
   transition-[color,background-color,transform] duration-200 ease-out active:scale-[0.98]
   ```
5. `components/navbar.tsx:120` and `:123` — theme icons:
   ```
   transition-[opacity,transform,filter] duration-200 ease-out opacity-0 scale-75 blur-[3px] dark:opacity-100 dark:scale-100 dark:blur-none
   ```
6. `components/hero.tsx:46` — the home "Download CV" primary button has **no
   press feedback at all**:
   ```
   'inline-flex h-11 items-center rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors duration-200 ease-out hover:bg-primary/90 focus-visible:ring-2 ...'
   ```

## Target

- Every `transition-[...]` list that pairs with a `scale-*` utility names
  `scale` instead of `transform`.
- Button press uses the press duration from `utils/animations.ts`
  (`durations.press: 0.16` = **160ms**). For button strings (sites 1, 2, 3, 6)
  change `duration-200` to `duration-[160ms]`. The hover colour then also runs
  at 160ms; that is intended.
- Mobile menu links (site 4) and theme icons (site 5): keep `duration-200`.
  They are a menu item and an icon swap, not a button press.
- Easing stays `ease-out`. In this repo `ease-out` is overridden in
  `app/globals.css:8` to `cubic-bezier(0.23, 1, 0.32, 1)`. Do not change it.

Resulting strings:

```
/* sites 1 */  transition-[background-color,scale] duration-[160ms] ease-out hover:bg-primary/90 active:scale-[0.97]
/* site 2 */   transition-[background-color,color,scale] duration-[160ms] ease-out hover:bg-primary hover:text-primary-foreground active:scale-[0.97]
/* site 3 */   'relative size-10 p-2 rounded-md border border-border transition-[background-color,scale] duration-[160ms] ease-out hover:bg-muted active:scale-[0.94]'
/* site 4 */   transition-[color,background-color,scale] duration-200 ease-out active:scale-[0.98]
/* site 5 */   transition-[opacity,scale,filter] duration-200 ease-out ...   (rest unchanged)
/* site 6 */   '... text-primary-foreground transition-[background-color,scale] duration-[160ms] ease-out hover:bg-primary/90 active:scale-[0.97] focus-visible:ring-2 ...'
```

## Repo conventions to follow

- Name transition properties explicitly; never `transition-all`
  (`plans/v3-upgrade.md`, finding 16).
- Exemplar: `components/backToTop.tsx:68` (`transition-[...,scale]`).
- "One owner per CSS property" (`AGENTS.md`, Motion): these are CSS-only; no
  framer-motion touches these elements.

## Steps

1. In each file of site 1, replace the substring
   `transition-[background-color,transform] duration-200` with
   `transition-[background-color,scale] duration-[160ms]`.
2. In `components/ErrorBoundary.tsx:76`, replace
   `transition-[background-color,color,transform] duration-200` with
   `transition-[background-color,color,scale] duration-[160ms]`.
3. In `components/navbar.tsx:104`, replace
   `transition-[background-color,transform] duration-200` with
   `transition-[background-color,scale] duration-[160ms]`.
4. In `components/navbar.tsx:255`, replace
   `transition-[color,background-color,transform]` with
   `transition-[color,background-color,scale]`.
5. In `components/navbar.tsx:120` and `:123`, replace
   `transition-[opacity,transform,filter]` with
   `transition-[opacity,scale,filter]`.
6. In `components/hero.tsx:46`, replace `transition-colors duration-200 ease-out hover:bg-primary/90`
   with `transition-[background-color,scale] duration-[160ms] ease-out hover:bg-primary/90 active:scale-[0.97]`.
7. Run `grep -rn "transform\]" app components` — no result may sit on a line
   that also has a `scale-` utility.

## Boundaries

- Do NOT touch `components/backToTop.tsx` (plan 003 owns it).
- Do NOT extract a shared class here (plan 002 does that).
- Do NOT change markup, colours, sizes, or easing.
- Do NOT edit `AGENTS.md` (it has the owner's uncommitted edits) or `advisor-plans/`.
- If a quoted string does not match the file (drift since 27bf611), STOP and report.

## Verification

- **Mechanical**: `bun run lint`, `bun run type-check`, `bun test`,
  `bun run build` all pass. In the built CSS, `transition-\[background-color\,scale\]`
  exists and `transition-\[background-color\,transform\]` does not.
- **Feel check** (`bun run dev`):
  - Press and hold "Download CV" on `/`: the button shrinks smoothly to 0.97
    over ~160ms, and grows back smoothly on release. Before, it snapped.
  - Same on `/about`, `/contact` ("Send via email"), `/cv`, and a 404 page.
  - Click the theme toggle: the incoming icon grows from 75% while it fades in,
    not only fades.
  - DevTools > Animations panel at 10% playback: the press shows a scale
    transition, not a single-frame jump.
  - Rendering panel > emulate `prefers-reduced-motion: reduce`: the press may
    still scale (0.97 is feedback, not movement across the screen). That is accepted.
- **Done when**: steps 1–7 applied, all checks pass, the press visibly eases in and out.
