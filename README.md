# Living Lamb
Plain HTML, CSS and JavaScript. No build step: serve this folder from any static host.
- `index.html`, `site.css`, `app.js` (pages, reader, search, plans UI, verse of the day), `audio.js` (player), `plans.js` (questions, plan library, scheduler), `books.js` (book facts, engravings, home story)
- `data/` the Bible text, one file per book: the Berean Standard Bible at the top, `kjv/`, `web/` and `asv/` in the same format. A chapter is a list of blocks: `[style, ...]` where a number is a verse number, a string is text, `["j", text]` is Jesus speaking, `["n", text]` is a footnote. `index.json` holds verse, word and red-word counts per chapter.
- `audio/` recorded chapters and daily verses for Grace and Silas (American) and Clare and Alban (British), with verse timings in `<name>.json`. All four are Kokoro voices (Apache 2.0): af_heart, am_michael, bf_emma, bm_george. `tools/gen_gb.py` and `tools/pack_gb.py` make the British ones
- `tools/` the scripts that made data, art and audio

## Versions
`VERSIONS` in `books.js` lists what a reader can choose. To add one, put its files in `data/<folder>/` and add a line. `ai:false` keeps a version's text away from Berea and the live voices. Recorded narration is Berean only.
- KJV: github.com/nolanbaxter/kjv-bible (CC0, Pure Cambridge text). `[ ]` marks words the translators added.
- WEB: github.com/seven1m/open-bibles, `eng-web.usfx.xml` (public domain, from eBible.org).
- ASV: github.com/scrollmapper/bible_databases (public domain). Its red letters were carried over from the KJV by `tools/versions.py`.
- NIV: not included. Biblica asks for a license for the full text, licenses a full Bible only to registered organizations, and bars AI features without written permission (biblica.com/permissions, checked 2026-12-29).

Page numbers and reading times are counted from the Berean and stay the same in every version.

## Connecting the ESV
`book()` in `app.js` is the only place text comes from. The Crossway key must stay on a server, never in these files. ESV rules: non-commercial, at most 500 verses (or half a book) stored, ESV notice and a link to esv.org shown, and no AI voice may read the ESV, so its audio must be Crossway's own.

## Berea, accounts and admin
- `ask.js` is Berea. It works from the Berean text through `bsb()`. Verses in the reader's own version are added only when its `ai` flag is true. When the ESV goes in, give it `ai:false`: that also stops the live AI voices.
- `study/` holds one file per book: `intro`, `n` notes `[chapter, verse, end chapter, end verse, text]`, `x` cross-references, `w` original words. Notes are CC BY-SA 4.0 (Aquifer Open Study Notes, from Tyndale Open Study Notes), cross-references CC BY (OpenBible.info). Keep the credits, and keep `study/` under CC BY-SA.
- `account.js` uses the claude.ai page features `user` and `db`. Personal data is at `data/users/<id>/...`, private to that person. `site/settings` is writable by the owner only. The site owner is the only admin.
- `dial.js` is the pace dial. Default pace is .92, the range is .7 to 1.3.

## Before a public launch on its own hosting
Replace `window.claude` (sign-in, storage, AI, live voices) with a real sign-in provider, a database with per-user rules, and a server that holds the ESV and AI keys, checks sign-in, and limits how often each person can call it. Fix the admin to the owner's account ID on the server, never to "first to sign up". Send Content-Security-Policy, HSTS, nosniff and a frame-ancestors rule.

## Licenses
The Bible texts and Doré's engravings are in the public domain (the KJV is under Crown rights in the UK). `study/` is CC BY-SA 4.0 with cross-references CC BY; see the site footer for credits.
