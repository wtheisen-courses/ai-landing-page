#!/bin/sh
# The published books (every course's book folder: ai2ai/, ballm/, rl/ …), which aren't in this repo's git (2026-12-17):
# billding-blocks publishing (its tools/site_books.py) puts every built file in this repo's release "books", one tar.gz a
# site folder, and lecture ink and the Colab/molab notebooks on the branch "published". This lays them out in _books/,
# the branch over the release, and Eleventy copies _books/ to the site's root (.eleventy.js). No list of the books here:
# a course's book comes with whatever folders the release and the branch hold (2026-12-21). The build runs it
# (scheduled-build.yml); run it by hand to see the books locally. Needs gh (signed in, or GH_TOKEN).
set -eu
cd "$(dirname "$0")/.."
repo=${GITHUB_REPOSITORY:-wtheisen-courses/ai-landing-page}
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
gh release download books -R "$repo" -D "$tmp" --pattern '*.tar.gz'
rm -rf _books && mkdir _books
for f in "$tmp"/*.tar.gz; do tar -xzf "$f" -C _books; done
git fetch -q --depth 1 "https://github.com/$repo.git" published
git archive FETCH_HEAD | tar -x -C _books
rm -f _books/.gitignore _books/.book-published.json   # (the branch's rule and publishing's record: not the site's)
test -f _books/ai2ai/index.html || { echo "no ai2ai/index.html: the books didn't come" >&2; exit 1; }
echo "books: $(ls "$tmp" | wc -l | tr -d ' ') release folders, the published branch over them: $(ls _books | tr '\n' ' ')"
