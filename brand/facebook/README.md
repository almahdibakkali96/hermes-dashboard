# ArabTides on Facebook

Photos, carousels (multi-photo posts) and Stories for the ArabTides Facebook Page. Videos and Reels are made elsewhere
(`brand/video/`, `brand/render-video.mjs`), not here.

- Sources: `src/fb-NN-<name>.html` (one page per post, `?s=N` shows slide N, `?all` stacks them for review), with
  `src/fb.css` (the Instagram brand from `brand/src/brand.css`, titles in Noto Kufi Arabic because Reem Kufi
  misplaces dots) and `src/fb.js` (waves + footer).
- Export: `bash brand/facebook/render.sh` (headless Chrome) → `NN-<name>/*.png` next to each post's caption.
- Sizes: feed photos and carousels 1080×1350 (4:5); Stories 1080×1920.
- Data: numbers come from the site engine (`src/lib/tides.ts`). `src/tide-range-data.mjs` prints the average and
  largest daily range of 2026 for every Arab place (run from the repo root with
  `npx -y -p node@22 node brand/facebook/src/tide-range-data.mjs`). Iran is never shown; counts use Arab places only.

## Posts

| # | folder | format | post on |
|---|---|---|---|
| 01 | `01-quiz/` | single photo: «في أيّ مدينة يرتفع البحر أكثر؟» | day 1 |
| 02 | `02-tide-ranking/` | 8-photo post, the answer: ranking by sea | day 2 (the quiz says «الجواب غداً») |
| 03 | `03-two-hours-stories/` | 3 Stories: the two-hours rule + link sticker | any day |
| 04 | `04-group-tide-matters/` | group post (photo + personal text, link only in a comment if allowed) | fishing groups, one group a day |
| 05 | `05-highlight-covers/` | 4 Instagram Highlight covers (Story + 1080×1080 cover) | once |
| 06 | `06-stories/` | 2 Stories: dawn/sunset poll, 2027 calendar + link | any day |
| 07 | `07-updates-story/` | Story «موقعنا تغيّر» (new ports, live tide, worldwide) for the «التحديثات» highlight | now |
