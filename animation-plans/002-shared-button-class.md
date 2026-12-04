# 002 — One shared class for the primary and outline buttons

- **Status**: DONE 2026-12-04 (uncommitted), feel check pending
- **Commit**: 27bf611
- **Severity**: LOW
- **Category**: Cohesion & tokens
- **Estimated scope**: 1 new file, 6 edited files

## Problem

The primary button class string is pasted in 6 files and an outline variant in

1. Because it was copied, the `transform`-instead-of-`scale` bug (plan 001) landed in every copy.
   After plan 001 the primary string reads:

```
inline-flex items-center justify-center h-11 px-8 text-sm font-medium rounded-md bg-primary text-primary-foreground transition-[background-color,scale] duration-[160ms] ease-out hover:bg-primary/90 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background
```

Copies (some add a margin before it, e.g. `mt-8 ` / `mt-6 ` / `mt-4 `):

- `components/aboutme.tsx:49` (`mt-8 ` prefix)
- `components/contactme.tsx:97` (`mt-4 ` prefix)
- `components/contactForm.tsx:178`
- `components/cv/cvDownload.tsx:9`
- `components/ErrorBoundary.tsx:66`
- `app/not-found.tsx:24` (`mt-6 ` prefix)

Outline copy at `components/ErrorBoundary.tsx:76`:

```
inline-flex items-center justify-center h-11 px-8 text-sm font-medium rounded-md border-2 border-primary text-primary transition-[background-color,color,scale] duration-[160ms] ease-out hover:bg-primary hover:text-primary-foreground active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background
```

## Target

New file `utils/buttons.ts`:

```ts
// Shared button classes. Press feedback is the `scale` property (Tailwind v4
// `scale-*`), so the transition must list `scale`, not `transform`.

const base =
  'inline-flex items-center justify-center h-11 px-8 text-sm font-medium rounded-md transition-[background-color,color,scale] duration-[160ms] ease-out active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background';

/** Filled button: the one main action on a page. */
export const buttonPrimary = `${base} bg-primary text-primary-foreground hover:bg-primary/90`;

/** Outlined button: a second action beside a primary one. */
export const buttonOutline = `${base} border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground`;
```

Each call site uses the const, with any margin kept in a template string:

```tsx
className={`mt-8 ${buttonPrimary}`}
```

## Repo conventions to follow

- Shared helpers live in `utils/` and are imported with `@/utils/...` (exemplar:
  `components/familyPicker.tsx:4` imports from `@/utils/theme`).
- Local shared class strings are plain `const` strings (exemplar: `components/projects.tsx:17`,
  `components/postRows.tsx:9`).

## Steps

1. Confirm plan 001 is applied: the strings above contain `scale]`. If they still contain
   `transform]`, STOP.
2. Create `utils/buttons.ts` with the exact content in Target.
3. In each primary site, replace the full class string with `buttonPrimary` (or
   `` `mt-N ${buttonPrimary}` `` where a margin prefix exists), and add
   `import { buttonPrimary } from '@/utils/buttons';`. Keep import order as the file already sorts
   imports (lint will tell you).
4. In `components/ErrorBoundary.tsx:66` use `buttonPrimary`; at `:76` use `buttonOutline`.
5. Leave `components/hero.tsx:46` alone: it is a different size (`px-5`, `font-semibold`) on
   purpose.

## Boundaries

- Do NOT change any visual value (size, colour, radius, focus ring).
- Do NOT add a `cva` / class-variance dependency.
- Do NOT touch `components/navbar.tsx` or `components/backToTop.tsx`.
- Do NOT edit `AGENTS.md` or `advisor-plans/`.

## Verification

- **Mechanical**: `bun run lint`, `bun run type-check`, `bun test`, `bun run build` pass.
  `grep -rn "h-11 px-8" app components` returns nothing.
- **Feel check**: the buttons on `/about`, `/contact`, `/cv` and the 404 page look and press exactly
  as after plan 001 (no visual diff).
- **Done when**: one source for the button classes; all checks pass.
