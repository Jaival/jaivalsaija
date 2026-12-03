# v5 redesign: remove the "AI template" look

Status: **steps 1–9 built** (PRs #70–#77 plus the step 9 PR, stacked). Branch: `redesign/v5` (from
`origin/main`).

Mock-ups were in `app/theme-lab/` and screenshots in `plans/v5-shots/`. Step 9 deleted both; they
are in git history at `80a1e8f`. Paths below that point there are historical.

## Decisions (2026-12-02)

- Theme structure: **option (a)** in two steps (A/E first, then families + hidden picker).
- Green family: success gets its own colour. H `#7FC08A` (8.61:1), L `#2A7448` (4.95:1).
- Headline entrance: **one subtle fade** (400 ms, 6 px; none under reduced motion).
- Screenshots are committed for the review; deleted with the lab before merge.
- `v4` branch cut at `b08c0af` (the production commit) and pushed.
- Fonts: **Atkinson Hyperlegible Next + Obel Mono** (site, OG images). The CV PDF keeps Google
  Sans + JetBrains Mono (user, 2026-12-03: different fonts are fine there). Obel Mono (OFL 1.1,
  typographic.systems) replaced Atkinson Hyperlegible Mono on 2026-12-03, after the side-by-side in
  `plans/v5-shots/fonts/compare-mono-*.png`. Self-hosted Latin subset, weights 400–700, 22 KB
  (`scripts/subset-obel-mono.py`). The subset has no arrows (Obel draws them small); they come from
  the fallback font, as on v4. OG images use the static TTFs.
- Photo: keep the current headshot uncropped ("left one"), at 60px, no shadow.
- Approved: about text with the io1 → gp2 story (no 30/20); "ships" label removed (second muted
  paragraph); CV tagline → "Junior DevOps Engineer · AWS, GitHub Actions, Docker".
- PR 1 note: E success darkened to `#2a7448` (4.39 → 4.95 on the code surface). Atkinson Next has no
  next/font fallback metrics (build warning); check CLS in Lighthouse. Obel Mono, a local font, gets
  them.
- Families (step 8, 2026-12-03): keep all four: Amber (A/E, default), Green (H/L), Ice (J/J2), Rust
  (K2/K). The `~/.theme` mono menu goes in the **footer**, as an inline row of buttons
  (`aria-pressed`, current family in the accent), not a popup. Error and Shiki `constant` /
  `function` colours are shared per mode across families (lowest: L destructive on surface, 5.21).
  J2 success darkened to `#2a7448` (4.45 → 5.02 on the code surface), as E in PR 1.

## 1. Audit

Baseline screenshots of the live site:
`plans/v5-shots/baseline/live-{home,projects}-{375,1280}-{light,dark}.png`.

| Item                            | Where                                                                                                                                                                                                                                                                                                                                          |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.app-bg` radial glow           | `app/globals.css:272` (3 radial gradients), applied in `app/layout.tsx:116`                                                                                                                                                                                                                                                                    |
| `.noise-overlay` grain          | `app/globals.css:347`, `:358` (dark), element in `app/layout.tsx:118`                                                                                                                                                                                                                                                                          |
| Tidewater teal palette          | `app/globals.css` `:root` / `.dark` blocks (oklch hue 200–220)                                                                                                                                                                                                                                                                                 |
| `--brand-from/--brand-to`       | `app/globals.css` (both themes + `@theme inline`). No component uses them any more                                                                                                                                                                                                                                                             |
| Cyan gradients in OG images     | `app/opengraph-image.tsx` (bg radial gradients, initials tile, bar), `app/blog/[slug]/opengraph-image.tsx` (same three)                                                                                                                                                                                                                        |
| Space Grotesk                   | `app/layout.tsx:2,15-20`, `--font-sans` in `app/globals.css`. JetBrains Mono: `layout.tsx:24`, CV PDF (`components/cv/pdfShared.tsx`, `cvPdfPipeline.tsx`)                                                                                                                                                                                     |
| "Available now" pill            | `components/hero.tsx:25-34` (`availability.summary`, `utils/data.ts:190`)                                                                                                                                                                                                                                                                      |
| Filter that hides "Start"       | `components/hero.tsx:90`                                                                                                                                                                                                                                                                                                                       |
| Outlined "View my work"         | `components/hero.tsx:61-66`                                                                                                                                                                                                                                                                                                                    |
| 144px photo + `shadow-md`       | `components/hero.tsx:70-80`; same on `/cv`: `components/cv/cvPage.tsx:87`                                                                                                                                                                                                                                                                      |
| Filled, bordered pipeline cards | `components/pipelineCards.tsx:45` (`bg-card border rounded-lg p-4`)                                                                                                                                                                                                                                                                            |
| Filled/bordered tag pills       | `KindTag` in `components/pipeline.tsx`; used in `recentPosts.tsx:50`, `postRows.tsx:27-28`, `postMeta.tsx:80`                                                                                                                                                                                                                                  |
| Accent left-border timeline     | `Timeline` in `components/pipeline.tsx`; used in `projects.tsx:38`, `cvEntry.tsx:49` (so `/experience` and `/cv`)                                                                                                                                                                                                                              |
| Decorative `$ command` lines    | `CommandLine` in `pipeline.tsx`; used in `app/blog/page.tsx:55`, `app/blog/series/[series]/page.tsx:108`, `app/not-found.tsx:19`, `aboutme.tsx:27`, `contactme.tsx:31`, `experience.tsx:24`, `postArticle.tsx:53`, `projects.tsx:113`, and `cv/cvPage.tsx:46` (CV tagline, see Q6). Logo prompt (`navbar.tsx` `Prompt`) stays                  |
| snake_case labels               | `flagLabel` in `pipeline.tsx:105`; used in `hero.tsx:91`, `aboutme.tsx:61`                                                                                                                                                                                                                                                                     |
| Staggered entrances             | `animate-enter` + `--stagger` in 13 files (`hero`, `pipelineCards`, `projects`, `experience`, `aboutme`, `contactme`, `cv/cvPage`, `postArticle`, `postRows`, `blog/page`, `series/page`, `not-found`, `ErrorBoundary`); `Reveal` in 8 (`aboutme`, `cvPage`, `experience`, `postRows`, `postVersions`, `projects`, `recentPosts`, `seriesNav`) |
| Navbar backdrop blur            | `components/navbar.tsx:201`                                                                                                                                                                                                                                                                                                                    |
| Unused shadcn tokens            | `--chart-1..5`, `--sidebar-*` in `app/globals.css` (both themes + `@theme inline`). No usage in code                                                                                                                                                                                                                                           |
| "ships:" label ×7               | `components/projects.tsx:81`; text in `utils/data.ts` (every project)                                                                                                                                                                                                                                                                          |
| 30% / 20% without a baseline    | `utils/data.ts:183` (about, 4th paragraph)                                                                                                                                                                                                                                                                                                     |

Found on the way (not in the brief):

- **Content is invisible until scrolled.** In a full-page capture of the live home page, the whole
  git log is empty (`live-home-*`): `Reveal` ships at opacity 0 and waits for `whileInView`. Print,
  "find in page" jumps and fast scrolls see blank space too. Removing `Reveal` fixes it.
- Other template marks: mobile menu `shadow-xl` (`navbar.tsx:238`); the back-to-top rail's rounded
  pill and glow ring (`backToTop.tsx:68-84`); `ErrorBoundary` red circle icon.
- `--highlight*` (coral) is still used by the version timeline (`postVersions.tsx`), the back-to-top
  label and MDX blockquotes (`mdx-components.tsx:102`). It needs a place in the new palette or a
  swap to the accent (proposal: accent, one accent colour only).
- Code blocks use Shiki `github-light` / `github-dark-dimmed` (`next.config.js:109`) plus two
  comment-grey AA overrides in `globals.css`. Those colours won't match an amber page.
- `utils/theme.ts` (`#f7fbfb` / `#071318`) must change with the palette.
- I could not open the mock-up artifact (claude.ai links need your sign-in). The lab follows the
  written brief. Please compare it with your mock-up.

## 2. Themes: options

|                     | (a) A/E default + hidden picker                                                                    | (b) 3–4 families, picker visible                 | (c) A/E only                    |
| ------------------- | -------------------------------------------------------------------------------------------------- | ------------------------------------------------ | ------------------------------- |
| What a visitor sees | Light/dark toggle. A `~/.theme` mono menu (in the footer or behind the logo prompt) lists families | Toggle + a family picker in the navbar           | Toggle only                     |
| Code                | Token blocks per family, small inline script for `data-family`, menu component                     | Same, plus a visible picker on phone and desktop | Two token blocks. No new script |
| Maintenance         | Every UI change checked in 8 palettes                                                              | Same, plus nav space on phones                   | 2 palettes                      |
| Risk                | Low: default stays one designed pair                                                               | Navbar crowding at 375px; the brand gets diluted | None                            |
| Recruiter value     | None directly; a small, personal detail for engineers who find it                                  | Low                                              | Same as (a) for 99% of visits   |

**Recommendation: (a), shipped in two steps.** Step 1 is (c): A/E only, every page migrated. Step 2
is one separate PR that adds the families and the hidden picker. If step 2 slips, nothing is half
done. Families for step 2: Amber (A/E), Green (H/L), Ice (J + J2 new), Rust (K2 new + K). Any of
them can drop out at the lab review.

Mechanics (both steps):

- `next-themes` keeps owning light/dark/system exactly as now (`attribute='class'`,
  `defaultTheme='system'`, no flash).
- Family is a second axis: `data-family` on `<html>`, stored in `localStorage` (`family`).
  next-themes 0.4 ignores a nested provider, so a 3-line blocking script in `<head>` sets the
  attribute before paint (no flash). Default `amber` needs no script.
- `theme-color`: `utils/theme.ts` becomes `{ [family]: { light, dark } }`. The layout's `viewport`
  emits the default family per media query; the inline script and the toggle rewrite the meta for a
  stored family.

## 3. Palettes and contrast

All pairs pass AA (the lab's contrast script, 0 failing; now `test/palette-contrast.test.ts`). One
brief shade failed and is changed:

- **K Rust on cream**: success `#2E7D4F` was 4.40 on `#F4EFE6` → **`#2A7448`** (4.97). The derived
  code surface for K is `#F0EADF`, so the accent stays 4.63 on it.

New counterparts (marked `*` in the lab):

| id  | name            | mode  | bg      | text    | secondary | muted   | rule    | accent  | on accent | success |
| --- | --------------- | ----- | ------- | ------- | --------- | ------- | ------- | ------- | --------- | ------- |
| J2  | Ice blue, light | light | #F6F8FB | #0F141A | #4A5462   | #566070 | #DCE2EA | #1F5FB8 | #FFFFFF   | #2E7D4F |
| K2  | Rust at night   | dark  | #161311 | #EFE8DE | #BCB2A5   | #ABA194 | #2C2621 | #E07A50 | #161311   | #7FC08A |

Each palette also gets a derived `surface` (code blocks, inline code). Lowest ratios: E accent on
surface 4.72, J2 success 4.74, L muted on surface 4.86. The table in the lab page shows all nine
pairs per palette.

Notes: H and L now have a success colour of their own (see Decisions). The rule colour (`#262522`
etc.) is decorative and is not a UI boundary, so it has no 3:1 need.

## 4. Token structure

Keep the shadcn names the components already use, and cut the rest:

```css
:root,
[data-family='amber'] {
  /* E */
  --background: #faf8f3;
  --foreground: #1a1917;
  --muted-foreground: #55524b; /* secondary text */
  --subtle-foreground: #5f5b54; /* mono labels, dates (new) */
  --border: #e5e0d6; /* rules */
  --primary: #9a5b00;
  --primary-foreground: #ffffff;
  --success: #2e7d4f;
  --muted: #f2efe7; /* surface */
  --ring: var(--primary);
}
.dark,
[data-family='amber'].dark {
  /* A */
}
[data-family='green'] {
  /* L */
}
[data-family='green'].dark {
  /* H */
}
```

- Removed: `--card*`, `--popover*` (→ `--background`), `--secondary*`, `--accent*`, `--highlight*`,
  `--brand-*`, `--chart-*`, `--sidebar-*`, `--warning*`, `--input`. Each one is grepped and swapped
  in the token PR; `--destructive` stays (contact form errors).
- Code blocks: Shiki `css-variables` theme, mapped to `--primary` / `--success` /
  `--subtle-foreground` / `--foreground`. One theme for every family, and the two comment-grey
  overrides go away.
- Fonts: the pair chosen in section 7 → `--font-sans` / `--font-mono` (and `--font-heading` if it
  differs), via `next/font/google`.

## 5. Migration (small commits, integration branch like v4)

Sub-branches merge into `redesign/v5`; one PR `redesign/v5` → `main` at the end.

1. **tokens-fonts**: new token blocks (A/E), the chosen fonts, drop glow/noise/brand/chart/sidebar,
   `theme-color`, Shiki `css-variables`. Pages look recoloured but keep their layout.
2. **motion**: delete the stagger, `Reveal` and `aboveFoldLead`; keep one `animate-enter` on the
   home headline (400 ms, 6 px, none under reduced motion). Update the Motion section of
   `AGENTS.md`. framer-motion stays (nav underline, mobile menu, back-to-top).
3. **home**: hero (60px photo, name + degree, headline, "Download CV" + `pipelines ↓`), status rows
   with "Start", pipelines and git log as ruled rows. Remove `availability.summary`.
4. **primitives**: `SectionLabel` muted mono, `Rows` with rules, `Timeline` → top-rule rows,
   `KindTag` → plain mono text, delete `CommandLine` and `flagLabel`. Touches projects, experience,
   cv, aboutme, contactme, blog list, series, post, not-found.
5. **chrome**: solid navbar (no blur), mobile menu without shadow, footer, back-to-top rail,
   `postVersions` on the accent.
6. **og-images**: flat A background, the chosen fonts from `@fontsource`, no gradients.
7. **copy**: "ships" and the 30/20 figures (needs your answers, Q4/Q5).
8. **families + picker** (step 2 of option a, only if you choose it).
9. **cleanup**: delete `app/theme-lab/` and `plans/v5-shots/`, handoff note.

## 7. Fonts (open)

Lab: `?f=plex|redhat|atkinson|ubuntu|source|mona`. Sheets: `plans/v5-shots/fonts/`. Left out on
purpose: Inter, Geist, Space Grotesk, JetBrains Mono (the template defaults).

| id       | Text / headings / mono                                         | For                                                                                                    | Against                                                             |
| -------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------- |
| plex     | IBM Plex Sans / Plex Sans / Plex Mono                          | Engineered, very legible, strong mono; the approved mock-up                                            | Corporate (IBM); common on dev blogs                                |
| redhat   | Red Hat Text / Red Hat Display / Red Hat Mono                  | Open-source + Linux heritage fits DevOps; rare on portfolios                                           | Display looks light at 600; needs 700 for the headline              |
| atkinson | Atkinson Hyperlegible Next / same / Atkinson Hyperlegible Mono | Made for low-vision readers: clear I/l/1, 0/O. Matches the a11y work. Distinctive, one variable family | Slightly quirky shapes; mono is new (2025)                          |
| ubuntu   | Ubuntu Sans / same / Ubuntu Sans Mono                          | Linux nod, warm humanist                                                                               | Reads as "Ubuntu desktop UI"                                        |
| source   | Source Sans 3 / Source Serif 4 / Source Code Pro               | Serif headings: most editorial, least template                                                         | Serif + terminal logo is a mixed message; more writer than engineer |
| mona     | Mona Sans / same / Martian Mono                                | GitHub's sans; Martian is a striking wide mono                                                         | Wide mono wraps labels at 375 px; looks like GitHub marketing       |

Whatever wins, the OG images and the CV PDF use the same fonts, from `@fontsource/*` (woff, which
`ImageResponse` and react-pdf accept; the PDF already does this for JetBrains Mono).

## 6. Verification

- Per PR: `bun run lint`, `bun run type-check`, `bun test`, `bun run build`.
- Contrast: the lab script becomes `test/palette-contrast.test.ts`, reading the palettes from one TS
  source that `globals.css` mirrors (same rule as `utils/animations.ts`).
- Screenshots: a Playwright script captures home, /projects, /experience, /blog and one post at 375
  and 1280, light and dark, every family; compared with `plans/v5-shots/baseline/` (deleted in step
  9; restore from `80a1e8f` to compare again).
- Keyboard pass: skip link, nav, toggle, picker menu, focus ring visible in every palette.
- Lighthouse CI (`lighthouserc.json`) on the PR: perf ≥ 0.9, a11y ≥ 0.95. Check LCP on the headline
  after the entrance change.
- No flash: load with a stored family + dark, with JS throttled.
