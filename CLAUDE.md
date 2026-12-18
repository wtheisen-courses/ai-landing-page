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

## 4. Figma Workflow — CORE WORKFLOW SECTION

**The loop is: Code -> Figma -> Code**

### 4a: First-Time Setup

Run once to configure the Figma integration:

1. Use the `figma:create-design-system-rules` skill to generate project-specific rules. **DONE**: see section 5.
   - Feed it: two-panel layout, Bootstrap 3 patterns, CSS custom properties, compact sizing.
2. Code Connect mappings (linking Figma components to Nunjucks macros) require a Figma Organization/Enterprise plan.
   - **Current plan:** Professional/Free — Code Connect is NOT available.
   - **Workaround:** The component mapping table in 4c serves as the manual equivalent.
   - If the plan is upgraded later, use the `figma:code-connect-components` skill to set up automated mappings.

### 4b: The Primary Workflow Loop

**Step 1 — Claude builds a first pass in code:**
- Implement the visualization following ALL the rules in library `guides/visualizations.md`.
- Correct two-panel layout, proper tabs, compact sizing, full interactivity.
- This should be high-quality code, not a rough prototype.
- Run `npm run serve` to verify it works.

**Step 2 — Capture to Figma with interaction documentation:**
- Use `generate_figma_design` to capture the running implementation.
- **Layer naming limitation:** The Figma capture script (`capture.js`) names layers using `tagName.toUpperCase()` ONLY — it does NOT read `id`, `class`, `aria-label`, or any `data-*` attributes. All `<div>` elements become "DIV", all `<span>` become "SPAN", etc. To get better names:
  - Use semantic HTML tags where possible (`<section>`, `<article>`, `<figure>`, `<nav>`, `<header>`, `<output>`, `<code>`) instead of generic `<div>`/`<span>`.
  - After capture, use Figma's **"Rename layers with AI"** feature (right-click layer > Rename, or Plugins > Rename layers with AI) to auto-name layers based on their visual content.
  - `aria-label` and `id` attributes are still valuable for accessibility and JS wiring — just don't expect them to appear as Figma layer names.
- Capture BOTH themes (bluegold + gruvbox-dark).
- Capture MULTIPLE STATES of interactive elements:
  - Default state (nothing selected)
  - Hover states (element highlighted)
  - Clicked/expanded states (e.g., architecture block expanded)
  - Different tab states (each tab active)
- Use FigJam (`generate_diagram`) to create a flow diagram showing interaction pathways:
  - Which elements are clickable, what happens when clicked
  - Data flow: "user clicks Conv2D block -> block expands -> shows feature map detail"
  - State transitions between views
- **Act as a Figma guide:** The user is learning Figma. Explain Figma concepts in plain language when relevant:
  - Frames, components, variants, auto-layout, prototyping connections
  - How to use the captured states to iterate on layout
  - How to move/resize elements in Figma to adjust the design
  - Suggest what to look at and modify in the Figma file

**Step 3 — User iterates in Figma:**
- User adjusts layout, proportions, interaction flows in Figma.
- Claude helps explain Figma tools/concepts as needed.
- User provides updated Figma URL when ready.

**Step 4 — Claude polishes code from Figma feedback:**
1. `get_design_context` with updated Figma URL to see what changed.
2. `get_screenshot` for visual verification.
3. Analyze differences: what did the user change vs. the first pass?
4. **Suggest any concerns BEFORE implementing** (for example: "You moved controls outside tabs: should I keep them in a Controls tab per the guide, or follow your Figma layout?").
5. Implement the changes, mapping Figma colors to CSS custom properties.
6. Note all adjustments: "Figma changed panel split to ~60/40 -> updated to col-md-8/col-md-4"

**Step 5 — Capture again and repeat if needed.**

### 4c: Building the Component Library

As components are implemented and captured to Figma:
1. Figma components accumulate naturally via `generate_figma_design` captures.
2. The mapping table below tracks which Nunjucks macro corresponds to which Figma element.
3. **If upgraded to Org/Enterprise plan:** use `get_code_connect_suggestions` + `send_code_connect_mappings` to automate the link between Figma components and code files.

Priority mappings:
```
Figma Component          -> Code Component
-----------------------------------------------------------
Info Tabs Panel          -> components/info-tabs.njk (infoTabs macro; all in library visualizations/lib/components/)
Controls Bar             -> components/controls-bar.njk (controlsBar macro)
Playback Controls        -> components/playback-controls.njk (playbackControls macro)
Algorithm Options        -> components/algorithm-options.njk (algorithmOptions macro)
Metrics Panel            -> components/metrics-panel.njk (metricsPanel macro)
Legend                   -> components/legend.njk (legend macro)
Dataset Selector         -> components/dataset-selector.njk (datasetSelector macro)
Edit Toolbar             -> components/edit-toolbar.njk (editToolbar macro)
Stepper Control          -> components/stepper-control.njk (stepperControl macro)
Speed Control            -> components/speed-control.njk (speedControl macro)
Share Button             -> components/share-button.njk (include, not a macro)
```

### 4d: Figma-First (Alternate Path)

Sometimes you may start in Figma instead of code:
1. `get_design_context` + `get_screenshot` + `get_variable_defs` to read the design.
2. Analyze and **suggest improvements vs. project patterns BEFORE implementing**.
3. Wait for approval, then implement.
4. Capture back to Figma for further iteration.

---

---

## 5. Figma MCP Integration Rules

These rules define how to translate Figma inputs into code for this project. Follow them for every Figma-driven change.

### Required Flow (do not skip)

1. Run `get_design_context` first to fetch the structured representation for the exact node(s).
2. If the response is too large or truncated, run `get_metadata` to get the high-level node map, then re-fetch only the required node(s) with `get_design_context`.
3. Run `get_screenshot` for a visual reference of the node/variant being implemented.
4. Only after you have both `get_design_context` and `get_screenshot`, download any assets needed and start implementation.
5. Translate the output into this project's conventions (Nunjucks + Bootstrap 3 + vanilla JS + CSS custom properties). The Figma MCP output is typically React + Tailwind — treat it as a **representation of design and behavior**, not as final code.
6. Validate against the Figma screenshot for 1:1 look and behavior before marking complete.

### Translation Rules (Figma Output -> This Project)

**Layout mapping:**
- Figma `flex` containers with horizontal layout -> Bootstrap `row` + `col-md-*`
- Figma auto-layout vertical stacking -> `panel panel-default` > `panel-heading` + `panel-body`
- Figma tabs/segmented controls -> `infoTabs()` macro
- Any Tailwind classes in Figma output -> equivalent CSS custom properties or Bootstrap 3 classes

**Color mapping:**
- Map Figma fill colors to the nearest shared palette token (`--book-*`, library `guides/visuals.md`)
- If the palette lacks it, add it to billding-blocks `style/style.json` (light and dark) and regenerate, never a one-page token
- IMPORTANT: Never hardcode hex colors in HTML or CSS. Always use `var(--token-name)`.

**Typography mapping:**
- Figma text sizes -> figures at the book's figure sizes (labels 15, captions 17: `--fig-*`), panels and controls compact (11 to 13)
- Figma monospace text -> `font-family: var(--viz-mono-font)`
- Figma bold/semibold -> `font-weight: 600`

**Component mapping:**
- Reuse the existing Nunjucks macros (library `visualizations/lib/components/README.md`)
- Figma button groups -> Bootstrap 3 `btn-group btn-group-sm`
- Figma inputs/selects -> `form-control input-sm`
- Figma tables -> `table table-condensed table-striped`

**Spacing:**
- Figma padding/gaps -> compact values: 4px, 6px, 8px, 10px, 12px, 15px
- Don't use Figma's large spacing values verbatim; compress to match the dense/compact aesthetic

### Asset Handling

- The Figma MCP server provides an assets endpoint for images and SVGs.
- IMPORTANT: If the Figma MCP server returns a localhost source for an image or SVG, use that source directly.
- IMPORTANT: DO NOT import/add new icon packages — all icons use Font Awesome 6.x (already loaded via CDN kit).
- IMPORTANT: DO NOT use or create placeholder images if a localhost source is provided.
- Store downloaded assets in `static/img/` (general) or `static/img/vis_cards/` (card thumbnails).

### Dual Theme Requirement

- Every Figma implementation must work in both `bluegold` (light) and `gruvbox-dark` themes.
- When capturing to Figma, capture BOTH theme variants.
- When implementing from Figma, take every colour from the shared palette, which has light and dark values (style.json `dark`).

### What NOT to Do

- IMPORTANT: Do NOT use React, Vue, or any framework syntax. This project is vanilla JS (ES modules) + Nunjucks.
- IMPORTANT: Do NOT use Tailwind classes. This project uses Bootstrap 3.3.7 + custom CSS.
- IMPORTANT: Do NOT use Bootstrap 4/5 classes (`card`, `d-flex`, `d-grid`, `gap-*`, etc.).
- IMPORTANT: Do NOT add new CSS frameworks, icon libraries, or JS dependencies.
- IMPORTANT: Do NOT create separate panels in the right column. All right-column content goes inside one `infoTabs()` call.
