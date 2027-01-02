# woolseyapps.com
`src/apps.json` is the list of apps. Change a status, then run `python3 build.py` and push. `docs/` is what the web serves.

`docs/twc-email.js` holds the TWC Cost per SF contact address, typed by hand. Empty means the studio email shows.

Live on GitHub Pages at www.woolseyapps.com since 2026-12-30 (branch claude/project-thread-vuw54w, folder /docs). Domain records are in Wix; the earlier ones are in the project files, studios-website/dns-before-switch.txt.

## Pages for search (added January 1, 2027)
- `src/pages_apps.py`: the search page of each app whose game isn't embedded in one. `src/pages_guides.py`: question pages, free tools, and the questions under each game. `src/tools/`: the four tools. `src/pictures.py`: the drawings.
- Every page is in the sitemap by itself. New page: add it, run `python3 build.py`, then `node make_share.js missing` (share picture), then `python3 build.py` again. New app page: add its pictures with `python3 make_pictures.py`.
- When an app goes live on a store, set its status to `live` in `src/apps.json` and give it that store's id (`apple` and/or `play`; leave out a store it isn't on yet). Every button and every "coming soon" sentence follows by itself.
- `apple_pt` in `src/apps.json` is App Store Connect's campaign provider number. While it is empty, Apple links are plain. Google links always carry the page's name.
- The grief page gets none of this: no tags, no store links.

## Free in your browser

- Every app says "Free in your browser" on its card and opens its own full-screen page at `/<icon>/` (soccer, math, philosophy...), like `/grief/`. `own_page()` in `build.py` makes them for every app that has `src/play/<icon>.html` or `src/play/<icon>/`. Google is pointed to the app's search page (canonical), so they are not in the sitemap.
- The store buttons on cards, in the bar and at each unlock point all come from `src/apps.json` (`status`, `apple`, `play`). When an app goes live on a store, change only that and run the build. `docs/play/stores.js` is written by the build.
- No review code, or fingerprint of one, belongs in `src/play`: this repository is public.
- `src/play/web.js` takes the place of `store.js` in the 13 apps that are folders: it turns the buy button into store buttons and hides restore and review codes. The browser versions sell nothing.
- The three courses ship Parts 1 to 3 only. Later parts are names in `later.js`; their lessons must never be put here, because this repository and the site are public. The folders are made by `web-twins/webapps/all.sh` in the project files, from the store versions.
