# The Learning saver

Sharing a link from the phone puts it in the **Learning** tab of the "Bill Artificial Intelligence Learning" Sheet, and
the site's build (every half hour) shows it in the Learning section.

- `learning-saver.js` is the Apps Script web app the phone's shortcut posts to. The installed copy lives in Google and is
  separate: after a change here, paste it in again and publish a new version (below).
- The link is written to the list first, with the link as its name. The title, author and text follow, at once or on an
  hourly retry, for two weeks. A row whose name is still a link is one that hasn't been found yet.
- X's free lookup gives a tweet's words but not its pictures, so the site shows those with X's own embed.
- The list is public, so links that carry a key, a login or a signature are refused, and the phone says so.

## Installing a new version

1. In the Sheet: Extensions, Apps Script. Replace the code, keeping the Sheet's id in `SHEET_ID`.
2. Choose `setup` in the toolbar and press Run once. Google asks for permission the first time.
3. Deploy, Manage deployments, the pencil, Version: New version, Deploy. This keeps the web address the phone uses; a
   *new deployment* would change it.

The shortcut posts `{"url": …}` and should show the answer it gets back ("Saved: …" or "Not saved: …").
