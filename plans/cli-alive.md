# CLI alive: prompt, commands, command bar

Status: built 2026-12-05 (#89 A, #90 B, #91 C); waiting on merge.

## Why

The v5 CLI look lived only in the chrome (the `jaival@saija:~$` logo, mono labels). The body read as
a plain résumé, so the site felt static and generic. The user picked all three ideas from the
throwaway `/cli-lab` page (uncommitted, delete in step 4).

## Steps (one branch and PR each, in this order)

1. **A: live prompt** (`feat/cli-prompt`). The navbar prompt shows the current path (`~/projects`,
   `~/blog/<slug>`, cut short with an ellipsis when narrow) and a block cursor after the `$`. Hover
   or focus on a desktop nav link shows `cd <page>` after the `$`. No typing animation: the text
   swaps at once.
2. **B: commands as labels.** Only the h2 `SectionLabel`s change; h1 page titles stay sans. Each
   label becomes `$ <real command>` that would print that section (home: `cat status`,
   `gh run list --limit 3`, `git log --oneline -3`; /site: `gh run list`,
   `cat .github/workflows/ci.yml`, `bun test`, `vercel deploy --prod`). Send the user the full list
   (~15 labels) before building.
3. **C: command bar.** Opens on a click on the prompt cursor or Ctrl/⌘ K. No bare `:` or `/`
   shortcut (WCAG 2.1.4; `/` is Firefox quick find). Commands: `cd <page>`, `open cv`,
   `theme <family>`, `contact`, `help`; tab completes. Hidden `sudo hire` (not in `help`) shows a
   playful granted message and opens mail; other `sudo` says "not allowed. Try sudo hire". Every
   command duplicates an existing link. Lazy-load the bar on first open.
4. **Cleanup.** Delete `app/cli-lab/`. Run all checks; report any Lighthouse change. Done
   2026-12-05: lab deleted (never committed); lint, type-check, 290 tests and build pass. No
   Lighthouse CLI on the dev machine, so measured home first-load JS instead: main 248.0 KB gzip,
   A + C 250.4 KB (+2.3 KB, ~1%). The command bar chunk is not in the first load.

## Decisions (user, 2026-12-04)

- All three, order A → B → C.
- Keep both `contact` (listed) and `sudo hire` (hidden).
- Recruiters never need C; it is extra for engineers.
