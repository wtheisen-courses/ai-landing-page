# CLAUDE.md — ai.williamtheisen.com

## 1. Project Overview

**Project:** "Exploring Artificial Intelligence" — the course landing site, ai.williamtheisen.com
**Author:** William Theisen, University of Notre Dame
**Repo:** Eleventy static site: the page shell, the build, curated resources, and the books (built, not committed).

**The visualizations live in the library repo** (`wtheisen-courses/library`, `visualizations/`, since 2026-12-17),
and so do the rules for them:
- `library/guides/visualizations.md`: how a visualizer should look and behave (layout, interaction, type sizes,
  colour). It replaces the old design-principles file and this file's layout sections.
- `library/visualizations/AGENTS.md` and `VIZ_RUNTIME.md`: how one is built on the shared runtime.
- `library/guides/`: the rest of the style guides (colours, notation), one copy for every course and agent.

This repo has none of the visualizers' files in git: `scripts/stage_visualizations.sh [LIBRARY_CHECKOUT]` lays them
into this tree (the build does it before `npm test`), and git ignores them. Change a visualization in the library,
never here. The shared palette (`visualizations.css`, staged at `static/css/`) is generated from billding-blocks'
`style/style.json` into the library's copy: never edit it here.

**Build & Run:**
```bash
npm run build    # Build to docs/
npm run serve    # Dev server with hot reload
```

---

## 2. Tech Stack

**Static Site Generator:** Eleventy 3.0.0
- Input: `src/` | Output: `docs/` | Includes: `src/_includes/` | Data: `src/_data/`
- Templates: Nunjucks (`.njk`), Markdown (`.md`)
- Config: `.eleventy.js`

**CSS Framework:** Bootstrap 3.3.7 (CDN). **NEVER** Bootstrap 4/5 classes (`card`, `d-flex`, `d-grid`, `gap-*`, …).

**JavaScript:** jQuery 1.11.3 (CDN), Font Awesome 6.x (CDN kit). Visualizers are ES modules on the shared runtime
(library `visualizations/lib/viz-runtime.js`).

**Themes:** Dual-theme via `data-theme` attribute on `<html>`
- `bluegold` (default light) — `static/css/bluegold.css`
- `gruvbox-dark` — `static/css/gruvbox-dark.css`
- Colours: the shared palette, `var(--book-*)` in CSS and `EAIColor('blue')` on a canvas (library
  `guides/visuals.md`, `guides/visualizations.md` "Colour"). Never a hex value of your own.

---

## 3. Frontend Design Skill — AUTO-USE

**IMPORTANT:** When building or significantly redesigning any visualization's frontend (new `.njk` template, new CSS, or major visual overhaul), **always invoke the `frontend-design` skill** before writing code. This applies to:

- Creating a new visualization from scratch
- Rebuilding a visualization's rendering approach (e.g., canvas → DOM)
- Redesigning layout, color schemes, or visual structure of an existing visualization
- Any task where the user asks to "build", "design", "create", or "redesign" a UI/page/component

**How to use it:** Call the `frontend-design` skill with context about the visualization's purpose, the project's constraints (Bootstrap 3, dual theme, compact sizing), and what the output should look like. The skill produces high-quality, distinctive frontend code. Adapt its output to this project's conventions (Nunjucks templates, the shared palette, ES modules on the runtime) and to library `guides/visualizations.md`.

**When NOT to use it:** Small tweaks, bug fixes, adding a single control, changing a color token, or non-visual JS logic changes.

---

## 4. Rules

### What NOT to Do

- IMPORTANT: Do NOT use React, Vue, or any framework syntax. This project is vanilla JS (ES modules) + Nunjucks.
- IMPORTANT: Do NOT use Bootstrap 4/5 classes (`card`, `d-flex`, `d-grid`, `gap-*`, etc.).
- IMPORTANT: Do NOT add new CSS frameworks, icon libraries, or JS dependencies.
- IMPORTANT: Do NOT create separate panels in the right column. All right-column content goes inside one `infoTabs()` call.
- IMPORTANT: No student data, ever. A roster was purged from this repo's history on 2026-12-17 (FERPA). Never commit
  rosters, grades or students' names, and never push a clone or branch of this repo made before then.

### The books

The courses' books (AI2AI's ai2ai/, BaLLM's ballm/, RL's rl/) aren't in git here: billding-blocks (tools/site_books.py)
publishes them to this repo's release `books` and branch `published`, and `scripts/fetch_books.sh` puts them in
`_books/` at build time, which Eleventy copies to the site's root. Neither side keeps a list of the books.
