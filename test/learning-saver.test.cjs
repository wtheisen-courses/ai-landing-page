// The Learning saver (apps-script/learning-saver.js) against a pretend sheet and pretend sites. npm test runs it.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const CODE = fs.readFileSync(path.join(__dirname, '..', 'apps-script', 'learning-saver.js'), 'utf8');
const HEAD = ['id', 'Read', 'Date Added', 'Name', 'Author', 'Type', 'Link', 'Rating', 'Notes', 'Checked Out'];

function world(sites = {}, rows = []) {
  const grid = [HEAD, ...rows], props = {}, wrote = [], blank = 5;   // the formula in A runs past the real rows
  const at = (r, c) => (grid[r - 1] || [])[c - 1] ?? '';
  const sheet = {
    getLastRow: () => grid.length + blank, getMaxRows: () => 100, insertRowAfter() {},
    getRange: (r, c, h = 1, w = 1) => ({
      getValues: () => Array.from({ length: h }, (_, i) => Array.from({ length: w }, (_, j) => at(r + i, c + j))),
      setValues: v => v.forEach((line, i) => line.forEach((x, j) => put(r + i, c + j, x))),
      setValue: x => put(r, c, x), insertCheckboxes() {},
    }),
  };
  const put = (r, c, x) => { wrote.push(c); (grid[r - 1] ||= Array(10).fill(''))[c - 1] = x; };
  const g = {
    SpreadsheetApp: { openById: () => ({ getSheetByName: () => sheet }), flush() {} },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => props[k] ?? null, setProperty: (k, v) => { props[k] = v; }, deleteProperty: k => { delete props[k]; } }) },
    ContentService: { createTextOutput: t => ({ setMimeType: () => t }), MimeType: {} },
    Utilities: { sleep() {} }, console: { warn() {} },
    UrlFetchApp: { fetch: u => {
      const s = Object.entries(sites).find(([k]) => decodeURIComponent(u).includes(k));
      const [code, body, type] = s ? s[1] : [500, '', 'text/html'];
      return { getResponseCode: () => code, getContentText: () => body, getHeaders: () => ({ 'Content-Type': type || 'text/html' }) };
    } },
  };
  const api = new Function(...Object.keys(g), CODE + '\nreturn { doPost, fillIn, tidy };')(...Object.values(g));
  return { grid, wrote, ...api, share: url => api.doPost({ postData: { contents: JSON.stringify({ url }) } }) };
}
const oembed = p => [200, JSON.stringify({ html: `<blockquote><p lang="en">${p}</p>&mdash; A</blockquote>` })];

test('a shared tweet becomes a filled row, and column A is never written', () => {
  const w = world({ 'status/12': oembed('so true &amp; funny<br>indeed <a href="x">pic.twitter.com/abc</a>') });
  assert.equal(w.share('https://twitter.com/Someone/status/12?s=12'), 'Saved: so true & funny indeed');
  assert.deepEqual(w.grid[1].slice(3, 7), ['so true & funny indeed', '@Someone', 'tweet', 'https://x.com/Someone/status/12']);
  assert.equal(w.grid[1][8], 'so true & funny indeed pic.twitter.com/abc');
  assert.ok(!w.wrote.includes(1));
});
test('when the lookup fails the link is still saved, and the hourly run fills it later', () => {
  const sites = {}, w = world(sites);
  assert.equal(w.share('https://x.com/a/status/5'), 'Saved. The title will follow.');
  assert.equal(w.grid[1][3], 'https://x.com/a/status/5');
  sites['status/5'] = oembed('back again');
  w.fillIn();
  assert.equal(w.grid[1][3], 'back again');
});
test("a site's robot check is not taken for a title", () => {
  const w = world({ 'openreview.net/forum': [200, '<title>Verifying your browser | OpenReview</title>'] });
  assert.equal(w.share('https://openreview.net/forum?id=ab'), 'Saved. The title will follow.');
  assert.equal(w.grid[1][3], 'https://openreview.net/forum?id=ab');
});
test('the same tweet twice is one row', () => {
  const w = world({ 'status/5': oembed('hi') });
  w.share('https://x.com/a/status/5'); assert.equal(w.share('https://x.com/i/status/5?s=20'), 'Already in the list: hi');
  assert.equal(w.grid.length, 2);
});
test('a deleted tweet is named as gone and not tried forever', () => {
  const w = world({ 'status/9': [404, ''] });
  assert.equal(w.share('https://x.com/a/status/9'), 'Saved: Post by @a (no longer on X)');
});
test('papers, videos and pages get their titles', () => {
  const w = world({ 'arxiv.org/abs/1706.03762': [200, '<meta name="citation_title" content="Attention Is All You Need"/><meta name="citation_author" content="Vaswani, Ashish"/><meta name="citation_author" content="Shazeer, Noam"/>'],
    'youtube.com/oembed': [200, '{"title":"A video","author_name":"3b1b"}'], 'blog.dev/p': [200, "<title>=IMPORTXML(1)</title>"] });
  w.share('https://arxiv.org/pdf/1706.03762'); w.share('https://youtu.be/abc?si=1'); w.share('https://blog.dev/p?utm_source=x&id=3');
  assert.deepEqual(w.grid[1].slice(3, 7), ['Attention Is All You Need', 'Vaswani et al.', 'paper', 'https://arxiv.org/pdf/1706.03762']);
  assert.deepEqual(w.grid[2].slice(3, 7), ['A video', '3b1b', 'video', 'https://youtu.be/abc']);
  assert.equal(w.grid[3][3], "'=IMPORTXML(1)"); assert.equal(w.grid[3][6], 'https://blog.dev/p?id=3');
});
test('private links are refused, and say so', () => {
  const w = world();
  for (const u of ['https://a.com/f?X-Amz-Signature=1', 'https://a.com/#access_token=1', 'https://me:pw@a.com/', 'http://10.0.0.1/x', 'https://hooks.slack.com/services/1', 'https://a.com/?api_key=1'])
    assert.match(w.share(u), /^Not saved: that looks like a private link/, u);
  assert.match(w.share('no link here'), /^Not saved: no link/);
  assert.equal(w.grid.length, 1);
});
