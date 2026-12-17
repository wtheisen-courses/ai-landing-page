#!/bin/sh
# The published books (AI2AI's ai2ai/ and BaLLM's ballm/), which aren't in this repo's git (2026-12-17): billding-blocks
# publishing (its tools/site_books.py) puts every built file in this repo's release "books", one tar.gz a site folder,
# and lecture ink and the Colab/molab notebooks on the branch "published". This lays them out here, the branch over the
# release, as the site serves them. The build runs it (scheduled-build.yml); run it by hand to see the books locally.
# Needs gh (signed in, or GH_TOKEN).
set -eu
cd "$(dirname "$0")/.."
repo=${GITHUB_REPOSITORY:-wtheisen-courses/ai-landing-page}
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
gh release download books -R "$repo" -D "$tmp" --pattern '*.tar.gz'
rm -rf ai2ai ballm
for f in "$tmp"/*.tar.gz; do tar -xzf "$f"; done
git fetch -q --depth 1 "https://github.com/$repo.git" published
git archive FETCH_HEAD -- ai2ai ballm | tar -x
for b in ai2ai ballm; do test -f "$b/index.html" || { echo "no $b/index.html: the books didn't come" >&2; exit 1; }; done
echo "books: $(ls "$tmp" | wc -l | tr -d ' ') release folders, the published branch over them"
