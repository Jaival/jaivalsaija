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
