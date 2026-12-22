/**
 * The Learning list's saver: the phone's share button posts a link here, and it becomes a row in the Learning tab.
 *
 * It is a Google Apps Script web app, a separate copy pasted into script.google.com (apps-script/README.md). The row is
 * written before anything is looked up, with the link standing in for the name, so a failed lookup never loses a link.
 * fillIn() then replaces the link with the real title; it runs at once and again every hour for any row still waiting.
 */
const SHEET_ID = 'YOUR_SHEET_ID_HERE';
const TAB = 'Learning';
// Column A is one formula that makes every id: nothing here may write to it.
const COL = { date: 3, name: 4, author: 5, type: 6, link: 7, notes: 9 };
const GIVE_UP_DAYS = 14;

/** Run this once by hand after pasting: it asks for permission and sets the hourly retry. */
function setup() {
  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('fillIn').timeBased().everyHours(1).create();
  fillIn();
}

function doGet() {
  return say('The Learning saver is running.');
}

/** The answer is plain words, because the phone shows it as it is. */
function doPost(e) {
  try {
    return say(save(readLink(e.postData.contents)));
  } catch (err) {
    return say('Not saved: ' + err.message);
  }
}

function say(text) {
  return ContentService.createTextOutput(text).setMimeType(ContentService.MimeType.TEXT);
}

function readLink(body) {
  let sent = body;
  try { sent = JSON.parse(body).url; } catch (err) { /* plain text, not JSON */ }
  const found = String(Array.isArray(sent) ? sent.join(' ') : sent || '').match(/https?:\/\/[^\s"<>]+/i);
  if (!found) throw new Error('no link was shared.');
  return tidy(found[0]);
}

/** The list is public, so a link that could let someone in is refused. Tracking parameters are cut. */
function tidy(link) {
  const m = link.match(/^(https?):\/\/([^\/?#]+)([^?#]*)(\?[^#]*)?(#.*)?$/i);
  if (!m) throw new Error('that link is not readable.');
  const host = m[2].toLowerCase();
  const params = (m[4] || '').slice(1).split('&').filter(Boolean);
  const names = params.concat((m[5] || '').slice(1).split('&')).map(p => p.split('=')[0]);
  const secret = /token|secret|passw|api[-_]?key|^key$|access[-_]?key|signature|^sig$|^auth|credential|session|^x-(amz|goog)-/i;
  if (host.includes('@') || !host.includes('.') || /^[\d.:]+$/.test(host) || names.some(n => secret.test(n)) ||
      /(^|\.)(slack\.com|webhook\.site)$|^hooks\./.test(host)) {
    throw new Error('that looks like a private link, and the list is public.');
  }
  const post = tweetOf(link);
  if (post) return 'https://x.com/' + post.user + '/status/' + post.id;
  const kept = params.filter(p => !/^(utm_\w+|si|fbclid|gclid|ref|ref_src|feature|pp|igsh)=/i.test(p));
  return m[1].toLowerCase() + '://' + host + m[3] + (kept.length ? '?' + kept.join('&') : '') + (m[5] || '');
}

function tweetOf(link) {
  const m = link.match(/^https?:\/\/(?:www\.|mobile\.)?(?:twitter|x)\.com\/(\w+)\/status\/(\d+)/i);
  return m && { user: m[1], id: m[2] };
}

function typeOf(link) {
  if (tweetOf(link)) return 'tweet';
  if (/^https?:\/\/([\w-]+\.)?(youtube\.com|youtu\.be|vimeo\.com)\//i.test(link)) return 'video';
  if (/^https?:\/\/([\w-]+\.)?(arxiv\.org|openreview\.net|aclanthology\.org)\/|\.pdf($|[?#])/i.test(link)) return 'paper';
  return 'article';
}

/** Two addresses of the same thing: a tweet is its number, whoever's name is in front of it. */
function sameKey(link) {
  const post = tweetOf(link);
  return post ? post.id : String(link).replace(/^https?:\/\/(www\.)?/i, '').replace(/\/(?=$|\?|#)/, '');
}

function save(link) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  let row;
  const sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName(TAB);
  try {
    const rows = sheet.getRange(1, 1, sheet.getLastRow(), COL.notes).getValues();
    const old = rows.find(r => r[COL.link - 1] && sameKey(r[COL.link - 1]) === sameKey(link));
    if (old) return 'Already in the list: ' + old[COL.name - 1];
    // the formula in A makes the last row unreliable, so the next free one is counted from the links and names
    row = rows.reduce((last, r, i) => (r[COL.link - 1] || r[COL.name - 1] ? i + 1 : last), 1) + 1;
    if (row > sheet.getMaxRows()) sheet.insertRowAfter(sheet.getMaxRows());
    sheet.getRange(row, 2, 1, 9).setValues([[false, new Date(), link, '', typeOf(link), link, '', '', false]]);
    sheet.getRange(row, 2).insertCheckboxes();
    sheet.getRange(row, 10).insertCheckboxes();
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }
  // from here on the link is safe: whatever goes wrong below, the hourly run tries again
  try {
    return 'Saved: ' + fillRow(sheet, link);
  } catch (err) {
    return 'Saved. The title will follow.';
  }
}

/** Every row whose name is still its link. Stops itself before Google's 6-minute limit; the next run carries on. */
function fillIn() {
  const start = Date.now();
  const sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName(TAB);
  const rows = sheet.getRange(1, 1, sheet.getLastRow(), COL.notes).getValues();
  rows.forEach(r => {
    const link = r[COL.link - 1];
    if (!link || r[COL.name - 1] !== link || Date.now() - start > 4 * 60000) return;
    if (r[COL.date - 1] instanceof Date && start - Math.max(r[COL.date - 1], firstTry(link)) > GIVE_UP_DAYS * 86400000) return;
    try {
      fillRow(sheet, link);
    } catch (err) {
      console.warn('Still waiting for ' + link + ': ' + err.message);
    }
    Utilities.sleep(300);
  });
}

/** When a link was first tried, so an old link added by hand gets its two weeks too. */
function firstTry(link) {
  const store = PropertiesService.getScriptProperties();
  const key = 'try ' + sameKey(link).slice(0, 200);
  const at = store.getProperty(key);
  if (at) return Number(at);
  store.setProperty(key, String(Date.now()));
  return Date.now();
}

/** Looks the link up and writes what it found. The row is found again by its link, since rows can have moved. */
function fillRow(sheet, link) {
  const found = lookUp(link);
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const links = sheet.getRange(1, COL.link, sheet.getLastRow(), 1).getValues();
    const row = links.findIndex(r => r[0] === link) + 1;
    if (!row) return found.name;
    const cell = (col, text) => { if (text) sheet.getRange(row, col).setValue(plain(text)); };
    cell(COL.name, found.name);
    cell(COL.author, found.author);
    cell(COL.notes, found.notes);
  } finally {
    lock.releaseLock();
  }
  PropertiesService.getScriptProperties().deleteProperty('try ' + sameKey(link).slice(0, 200));
  return found.name;
}

/** A page's title must land in the sheet as words, never as a formula. */
function plain(text) {
  return /^[=+]/.test(text) ? "'" + text : text;
}

function lookUp(link) {
  const post = tweetOf(link);
  if (post) return lookUpTweet(link, post);
  if (/^https?:\/\/([\w-]+\.)?(youtube\.com|youtu\.be)\//i.test(link)) {
    const v = JSON.parse(get('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent(link)).getContentText());
    return { name: clip(v.title, 300), author: v.author_name };
  }
  return lookUpPage(link.replace(/^(https?:\/\/(?:www\.)?arxiv\.org)\/pdf\/([^?#]+?)(\.pdf)?([?#].*)?$/i, '$1/abs/$2'));
}

/** X's official, free lookup. It gives the words and the author, not the pictures: the site shows those with X's embed. */
function lookUpTweet(link, post) {
  const res = get('https://publish.twitter.com/oembed?omit_script=true&url=' + encodeURIComponent(link), true);
  if (res.getResponseCode() === 404) return { name: 'Post by @' + post.user + ' (no longer on X)', author: '@' + post.user };
  const html = JSON.parse(ok(res).getContentText()).html;
  const text = words((html.match(/<p[^>]*>([\s\S]*?)<\/p>/) || [])[1] || '');
  return { name: clip(text.replace(/\s*pic\.twitter\.com\/\w+/g, '').trim(), 120) || 'Post by @' + post.user,
    author: '@' + post.user, notes: text };
}

function lookUpPage(link) {
  const res = ok(get(link, true));
  const file = decodeURIComponent(link.replace(/[?#].*$/, '').replace(/\/$/, '').split('/').pop());
  if (!/html/i.test(String(res.getHeaders()['Content-Type'] || ''))) return { name: clip(file, 300) };
  const html = res.getContentText().slice(0, 600000);
  const meta = name => {
    const tag = (html.match(/<meta\b[^>]*>/gi) || [])
      .find(t => new RegExp('(?:name|property)\\s*=\\s*["\']' + name + '["\']', 'i').test(t) && /content\s*=/i.test(t));
    const m = tag && (tag.match(/content\s*=\s*"([^"]*)"/i) || tag.match(/content\s*=\s*'([^']*)'/i));
    return m ? words(m[1]) : '';
  };
  const title = meta('citation_title') || meta('og:title') || words((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '');
  if (!title) throw new Error('the page has no title');
  if (/^(verifying your browser|just a moment|attention required|access denied|are you a robot)/i.test(title)) throw new Error('the site turned the lookup away');
  const writers = (html.match(/<meta\b[^>]*name\s*=\s*["']citation_author["'][^>]*>/gi) || []).length;
  const first = meta('citation_author').split(',')[0];
  return { name: clip(title, 300), author: first ? first + (writers > 1 ? ' et al.' : '') : clip(meta('author') || meta('og:site_name'), 100) };
}

function get(url, anyAnswer) {
  const res = UrlFetchApp.fetch(url, { muteHttpExceptions: true, followRedirects: true });
  return anyAnswer ? res : ok(res);
}

function ok(res) {
  if (res.getResponseCode() !== 200) throw new Error('the site answered ' + res.getResponseCode());
  return res;
}

/** HTML to plain words. */
function words(html) {
  const named = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', mdash: '—', ndash: '–', hellip: '…',
    lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”' };
  return html.replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '')
    .replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (all, c) => c[0] !== '#' ? named[c.toLowerCase()] || all
      : String.fromCodePoint(/^#x/i.test(c) ? parseInt(c.slice(2), 16) : Number(c.slice(1))))
    .replace(/\s+/g, ' ').trim();
}

function clip(text, most) {
  const all = Array.from(text || '');
  return all.length > most ? all.slice(0, most).join('') + '…' : all.join('');
}
