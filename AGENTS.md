<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Portfolio

Jaival Saija's personal site. Edit outside the block above; `next dev` owns it.

## Content

- Site copy (projects, about, links) lives in `utils/data.ts`; CV content (experience, education,
  skills) lives in `utils/cv.ts`. Content changes usually touch only one of the two.
- Project card images go in `public/projects/`. `imgUrl` is optional: a card without one shows its
  title on a gradient, so leave it out rather than adding a placeholder.
- Site content types (`Project`, `About`, ...) are declared once, in `utils/data.ts`; CV types
  (`Cv`, `CvEntry`, ...) in `utils/cv.ts`. Components import them from there. Blog types live in
  `utils/blog/types.ts`.

## Blog

- `getBlog()` in `utils/blog/` is the only way to read posts. It validates all of `content/` once
  per render, so a content mistake fails the build.
- Build every blog URL with `utils/blog/paths.ts`; don't write `/blog/...` by hand.
- Show a post's kind with `kindLabel(postKind(post))` (a release is derived, not a `type`) and its
  dates with `formatPostDate` / `calendarDay`, all in `utils/blog/kind.ts`. Dates are calendar days; never format them in local time.
- Tests: `bun run test`. They run `loadBlog` on posts from memory, not on `content/`.
- Copy voice: first person, plain and concrete (real numbers, real stack names). Match the existing
  entries; write project descriptions from the project's own README.

## Motion

- No entrance animations on elements. Two exceptions:
  - The home headline: the CSS `animate-enter` utility (400 ms fade, 6 px, none under reduced
    motion).
  - Route changes: `components/pageTransition.tsx` fades the new page content in (160 ms, opacity
    only, CSS in `app/globals.css`). The old page leaves at once; a crossfade doubles text. Navbar
    and footer don't move.
- Content is never hidden waiting for JS or scroll: no scroll reveals, no stagger, no blur.
- framer-motion is for interaction only (nav underline, mobile menu, back-to-top, contact-form notice).
- Easing and duration tokens live in `utils/animations.ts` and mirror CSS variables in
  `app/globals.css`; change both together.
- One owner per CSS property: a hover `transform` is CSS or framer-motion, never both.
- `plans/v3-upgrade.md` has the reasoning behind these rules; read it before reworking animation.

## Checks

- Lint: `bun run lint`
- Typecheck: `bun run type-check`
- Test: `bun test`
- Build: `bun run build`

- With `core.autocrlf=true` on Windows, `prettier --check` flags untouched CRLF files. Judge a
  formatting failure only on files you changed.
