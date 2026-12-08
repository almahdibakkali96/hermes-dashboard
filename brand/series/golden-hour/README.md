# Series: ساعة الصيد هذا الأسبوع

One Reel per city per week: that city's best 2-hour fishing window of the week, from the site engine (rating as on the
port page, best solunar window scored by high tide and sunrise/sunset as in `brand/forecast-data.mjs`), over a real
photo of that city's shore. About 27 s, five voice lines, three hook variants for Trial Reels. See `brand/PLAYBOOK.md`.

## Make one

```bash
# 1. a shore photo for a new city (once): search, download (writes credits.json), add it to photos.json
node brand/tools/commons-search.mjs "Kuwait corniche" image 12
node brand/tools/commons-get.mjs brand/series/golden-hour/photos/kuwait "File:....jpg"

# 2. the Reel for a week (Node 22 for current time-zone data)
npx -y -p node@22 node brand/series/golden-hour/make.mjs casablanca 2026-11-23

# 3. voice and render each hook variant (lines 2-5 are recorded once and shared)
for h in 1 2 3; do
  HOOK=$h FIRST_LEAD=0.15 VOICE_SPEED=1.15 VOICE_MODEL=eleven_v3 VOICE_LANG=ar node brand/voiceover.mjs gh-casablanca-2026-11-23
  HOOK=$h node brand/render-video.mjs gh-casablanca-2026-11-23
done
```

Outputs: `brand/video/gh-<id>-<date>.h1.mp4` … `.h3.mp4` and `gh-<id>-<date>-caption.txt`.
If the voiceover stops on words without shakl (a new city name), add them to `brand/voice-lexicon.json`.

Files: `data.mjs` (the week), `make.mjs` (page, voice, caption), `template.html`, `photos.json` + `photos/<id>/`.
