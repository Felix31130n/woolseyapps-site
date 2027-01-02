# woolseyapps.com
`src/apps.json` is the list of apps. Change a status, then run `python3 build.py` and push. `docs/` is what the web serves.

`docs/twc-email.js` holds the TWC Cost per SF contact address, typed by hand. Empty means the studio email shows.

Live on GitHub Pages at www.woolseyapps.com since 2026-12-30 (branch claude/project-thread-vuw54w, folder /docs). Domain records are in Wix; the earlier ones are in the project files, studios-website/dns-before-switch.txt.

## Pages for search (added January 1, 2027)
- `src/pages_apps.py`: one page per app that has no browser game. `src/pages_guides.py`: question pages, free tools, and the questions under each game. `src/tools/`: the four tools. `src/pictures.py`: the drawings.
- Every page is in the sitemap by itself. New page: add it, run `python3 build.py`, then `node make_share.js missing` (share picture), then `python3 build.py` again. New app page: add its pictures with `python3 make_pictures.py`.
- When an app goes live, change its status in `src/apps.json`. Its page's buttons follow. Then take "Coming soon" out of its `desc` in `pages_apps.py` or `meta.json`.
- `apple_pt` in `src/apps.json` is App Store Connect's campaign provider number. While it is empty, Apple links are plain. Google links always carry the page's name.
- The grief page gets none of this: no tags, no store links.
