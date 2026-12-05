# Design

## Product identity

- **What and for whom:** Jaival Saija's portfolio. Recruiters and hiring managers for working
  student / junior DevOps, cloud and platform roles in Germany. They must find status, projects and
  the CV at once.
- **Feel:** flat, personal, plain.
- **Real-world anchor:** a terminal and a CI run: shell prompt, `git log`, pipeline status,
  `--flags`, ruled rows like command output.
- **Constraints:**
  - Fonts: Atkinson Hyperlegible Next (sans) + Obel Mono (mono), self-hosted in `app/fonts/`. The CV
    PDF keeps Google Sans + JetBrains Mono.
  - Four colour families (Amber default, Green, Ice, Rust), light and dark, picked in the footer
    `~/.theme` row. Contrast is tested for every family and mode.
  - Motion: no entrances except the home headline fade and a 160 ms fade-in of the page content on
    route change (see `AGENTS.md`, Motion).
  - Decisions and history: `plans/v5-redesign.md`.

## Page restyle: home, about, projects, contact (2026-12-05)

Goal: give these pages the same Editorial identity as `/blog` (#93), each with one signature of its
own. `/cv` stays as it is: it mirrors the PDF and must stay plain for print and ATS.

Prototypes (open in a browser; fonts load from `app/fonts/`):

- `docs/design/prototypes/about-contact-cv.html`: the three directions, each on about, experience
  and contact (experience was later swapped for projects).
  - **A · Editorial**: the `/blog` system (kicker, two-line headline with an amber second line,
    facts `dl`, drop cap, lettered rows) plus one huge real number per page. Cost: reads as "the
    blog, again".
  - **B · git log**: story and jobs as commits on a rail, the career break as a merged branch,
    contact as `git commit` + `git remote -v`. Cost: can feel like a gimmick to non-developers.
  - **C · Runbook**: ops-document pages: big metrics in a margin column, a status strip, contact as
    an escalation policy (L1 mail → L3 GitHub). Cost: dense; the margin collapses on phones.
- `docs/design/prototypes/about-contact-cv-mix.html`: **the pick**, a mix with A as the base:
  - Home: A header (two-line headline, keeps `animate-enter`), status rows as the facts column,
    pipelines and `tail blog` as ruled rows, posts numbered like `/blog`.
  - About: A header + B commit rail (`git log --reverse story.md`, HEAD = now). The hashes are
    decoration, hidden from screen readers.
  - Projects: A header + a featured project as the lead story (jobhunt-agent for now) + C margin
    (number, dates, kind, live CI) + a pipeline strip per project. The strip replaces the `ships`
    sentence and needs a new stages field per project.
  - Contact: A header with the email address at headline size + C escalation rows + the form with
    ruled fields.

Why: A alone repeats the blog; B and C alone are too themed for recruiters. The mix keeps one system
and gives each page a signature taken from the terminal / CI anchor.

Shipped differently from the mockup:

- Home headline "I make deploys boring. / So you can ship on Friday."; About headline "How I got
  here. / One commit at a time." (so the two don't both say "boring"). Languages stays on `/cv`
  only.
- Home keeps its `git log` post rows; they already fit, so no numbering.
- The contact form keeps boxed fields: underline-only inputs are harder to find.
- The page head is one component, `components/editorial.tsx`, used by `/blog` too.
