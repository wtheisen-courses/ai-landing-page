// The exam-rules block type's renderer: the course's exam rules (course.json exams.rules: ctx.course.exams.rules,
// BookModel BlockType.course and book.js Book.courseFor give a type the course.json fields its block.json's "course"
// names), one bullet each, wrapped to the block's width. The rules live once, in course.json, so every exam screen of
// the course shows the same ones (Eric, 2026-12-17).
function render(data, ctx) {
  const navy = '#002B5B', ink = '#222222', muted = '#666666';
  const rules = (((ctx.course || {}).exams || {}).rules || []).filter(r => typeof r === 'string' && r.trim());
  const w = ctx.width, size = Math.round(w * 0.042), lead = Math.round(size * 1.3), gap = Math.round(size * 0.45);
  const indent = Math.round(size * 1.1), per = Math.max(8, Math.floor((w - indent) / (size * 0.52)));
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const wrap = s => {   // (by an average letter's width: the editor's SVG reader measures nothing)
    const lines = [];
    let line = '';
    for (const word of s.trim().split(/\s+/)) {
      if (line && (line + ' ' + word).length > per) { lines.push(line); line = word; } else line = line ? line + ' ' + word : word;
    }
    return lines.concat(line ? [line] : []);
  };
  if (!rules.length) {
    const h = Math.round(size * 2);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><text x="0" y="${Math.round(size * 1.2)}" font-family="Arial" font-style="italic" font-size="${Math.round(size * 0.8)}" fill="${muted}">No exam rules yet: the course's course.json lists them (exams.rules)</text></svg>`;
  }
  let y = 0, out = '';
  for (const r of rules) {
    const lines = wrap(r);
    out += `<text x="${Math.round(size * 0.2)}" y="${y + size}" font-family="Arial" font-weight="bold" font-size="${size}" fill="${navy}">•</text>`;
    lines.forEach((l, k) => { out += `<text x="${indent}" y="${y + size + k * lead}" font-family="Arial" font-size="${size}" fill="${ink}">${esc(l)}</text>`; });
    y += lines.length * lead + gap;
  }
  const h = Math.round(y - gap + size * 0.4);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${out}</svg>`;
}
