#!/bin/sh
# The visualizations (their pages, scripts, styles, cards, data and tests), which live in the library repo
# (wtheisen-courses/library, its visualizations/, since 2026-12-17), not here. Its stage.mjs is the one place that knows
# where each file goes; this lays them into this tree at the URLs they have always had. The build runs it
# (scheduled-build.yml) before the tests; run it by hand to work on the site locally:
#   scripts/stage_visualizations.sh [LIBRARY_CHECKOUT]   (default ../library)
# Change a visualization in the library, never here: the staged files are ignored by git (.gitignore).
set -eu
cd "$(dirname "$0")/.."
lib=${1:-../library}
test -f "$lib/visualizations/stage.mjs" || { echo "no $lib/visualizations/stage.mjs: check out wtheisen-courses/library there" >&2; exit 1; }
node "$lib/visualizations/stage.mjs" .
