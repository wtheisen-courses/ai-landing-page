# ai.williamtheisen.com

The public site for Eric Theisen's courses: an Eleventy build (`npm run build` into `docs/`, `npm run serve` to preview).

- **No student data, ever**: rosters, grades or names. A roster was purged from this repo's history on 2026-12-17 (FERPA),
  so never push a clone or branch made before then.
- The visualizers aren't here. They live in `wtheisen-courses/library` (`visualizations/`, its `AGENTS.md` and
  `guides/visualizations.md`), and `scripts/stage_visualizations.sh` copies them in at build time. Change them there.
- The books aren't in git either. billding-blocks publishes them, and `scripts/fetch_books.sh` fetches them at build time.
- Bootstrap is 3.3.7: Bootstrap 4 and 5 classes (`card`, `d-flex`, `gap-*`) do nothing. No frameworks or new
  dependencies; pages are Nunjucks and plain JavaScript.
- Pages have a light and a dark theme (`data-theme`). Take colours from the shared palette (`var(--book-*)`), never a hex
  value. `visualizations.css` is generated: don't edit it.
