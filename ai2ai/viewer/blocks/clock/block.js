// The clock block type's renderer: the time of day, large, and under it the minutes left to `end` (red for the last
// `warn` minutes, then "Time is up"). ctx.now is the time it is drawn at, "HH:MM" (BookModel BlockArt.context and
// book.js give it to a type whose block.json says "time": true; Bill's Editor draws such a block again each minute).
function render(data, ctx) {
  const navy = '#002B5B', red = (ctx.style.families.red || ['', '', '#CC0000'])[2], muted = '#666666';
  const hm = s => { const m = /^(\d\d):(\d\d)$/.exec(s || ''); return m ? +m[1] * 60 + +m[2] : null; };
  let now = hm(ctx.now);
  if (now === null) { const d = new Date(); now = d.getHours() * 60 + d.getMinutes(); }
  const twelve = t => { const h = Math.floor(t / 60) % 12 || 12, m = t % 60; return h + ':' + (m < 10 ? '0' : '') + m; };
  const half = t => (Math.floor(t / 60) % 24 < 12 ? 'AM' : 'PM');
  const end = hm(data.end), warn = data.warn === undefined ? 10 : data.warn;
  const left = end === null ? null : end - now;
  const late = left !== null && left <= warn;
  const w = ctx.width, h = Math.round(w * (end === null ? 0.3 : 0.4)), big = Math.round(w * 0.24);
  let out = `<text x="${w / 2}" y="${Math.round(big * 0.95)}" text-anchor="middle" font-family="Inconsolata LGC" font-weight="bold" font-size="${big}" fill="${late ? red : navy}">${twelve(now)}<tspan font-size="${Math.round(big * 0.3)}" dx="${Math.round(big * 0.08)}">${half(now)}</tspan></text>`;
  if (end !== null) {
    const min = n => n + (n === 1 ? ' minute' : ' minutes');
    const say = left <= 0 ? 'Time is up'
      : (left < 60 ? min(left) : Math.floor(left / 60) + ' h' + (left % 60 ? ' ' + min(left % 60) : '')) + ' left · ends at ' + twelve(end);
    out += `<text x="${w / 2}" y="${h - Math.round(w * 0.03)}" text-anchor="middle" font-family="Arial" font-weight="${late ? 'bold' : 'normal'}" font-size="${Math.round(w * 0.05)}" fill="${late ? red : muted}">${say}</text>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${out}</svg>`;
}
