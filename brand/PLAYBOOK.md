# ArabTides Reels playbook

Written 21 Nov 2026 after the late-November Reels underperformed. The rules marked ✓ are checked automatically by
`voiceover.mjs` (lines starting `REEL CHECK:`); they are warnings, not blocks.

## What the evidence says

**Our own history (Instagram, numbers shared 24 Oct 2026).** The hits were short and practical: «ساعات الصيد الذهبية»
(video 03, 33 s, 186K views, 5.9K shares, more shares than likes), «متى تنشط الأسماك» (02, 29 s), «3 أخطاء» (09, 39 s),
«أين أقوى مد» (04, 38 s). Since late October the Reels grew to 55–101 s, and many were product news (guide, calendar,
site update), date-bound events (supermoon) or science explainers.

**Our YouTube Shorts (public counts, 21 Nov 2026, channel of 14 subscribers, median ~600 views):**

| views | length | title |
|---:|---:|---|
| 1,200 | 29 s | متى تنشط الأسماك؟ |
| 1,200 | 57 s | الكويت 4 أمتار والإسكندرية 29 سم |
| 1,000 | 80 s | لا تصطد الأسبوع كلّه… اصطد هذه الساعة في مدينتك |
| 905 | 33 s | القمر لا يحرّك البحر فقط… بل يوقظ الأسماك أيضاً |
| 393 | 34 s | احفظ هذا الفيديو قبل رحلة الصيد القادمة |
| 365 | 38 s | لماذا يرتفع البحر 4 أمتار في الكويت، ولا يكاد يتحرك في جدة؟ |
| 293 | 101 s | قمر عملاق يوم الثلاثاء 24 نوفمبر… |

**The niche (36 YouTube Shorts from 9 Arabic fishing/outdoor channels, ranked against each channel's own median):**

| × median | channel (subs) | hook |
|---:|---|---|
| 23× | GhaFishingGuide (1.6K) | مونطاج صيد قوي بجوج سنارات (a rig how-to) |
| 11× | GhaFishingGuide | سمكة المورينا المخيفة: هل عضّتها خطيرة؟ |
| 9.3× | GhaFishingGuide | المد والجزر: أفضل وقت لصيد القاروص والدنيس والشرغو |
| 8.7× | moroccanwilderness (9K) | الثعلب ماشي هو المشكل! شكون كيهلك الحجل؟ |
| 8.3× | moroccanwilderness | أحسن وقت لصيد الحجل! إلا خرجتي فهاد الوقت غادي ترجع عامر |
| 7.3× | GhaFishingGuide | سمكة الدنيس… هل تعلم أنها تغيّر جنسها؟ |
| 5× | Ahmed_Mansour (3K) | صيد البوري في خمس دقائق |
| 714× | angler_faisal (75K) | كيف ترسل طعم حي داخل البحر (real footage) |
| **0.1×** | GhaFishingGuide | توقعات البحر والصيد اليوم 11 نونبر… (dated bulletin) |
| **0.2–0.4×** | angler_faisal | السحب بكره / يمكن تكون نصيبك (giveaways) |

The hooks that won were 8 words long on average (losers 10.5), and the median length of the ranking Shorts was 28 s.
Confidence: moderate. These are titles rather than spoken hooks, on YouTube rather than Instagram, and 36 rows. Confirm
with Instagram insights (views, 3-second hold, shares) for our last 15 Reels when they are available.

## The rules

1. ✓ **25–35 s, five voice lines:** hook, payoff, why, proof, ask. Longer explainers go to YouTube long-form.
2. ✓ **Hook ≤ 8 words**, a practical promise to the viewer (when / where / how to catch), naming their place when we
   can. ✓ No date, ✓ no product, ✓ no "save / share" in the hook.
3. **The payoff lands by second 5.** The time, the place, the answer, then the reasons.
4. ✓ **One ask, at the end.** Sharing works best (our hit had more shares than likes): «أرسلها لصاحبك الذي يصطاد في …».
5. **The product comes last and stays light:** a specific page on the end card (`arabtides.com/ports/<id>`). At most one
   product Reel in five.
6. **Real imagery beats drawings.** Use a real photo or footage of the place, with our data drawn on top.
7. **Say what only we can say:** numbers computed for a named city. If any fishing channel could post it, rework it.
8. **Pronunciation:** every line passes through `voice-lexicon.json`, the lint blocks words without shakl, and a
   local Whisper model listens to each recording and re-records garbled lines once (`tools/voice-check.py`).
9. **Test hooks, don't guess.** Each Reel gets two or three hook variants (`A || B || C` on line 1 of the `.voice.txt`).

## Formats

| | format | status |
|---|---|---|
| A | **ساعة الصيد هذا الأسبوع** (one city's best 2-hour window of the week, real photo of its shore) | automated: `series/golden-hour/` |
| B | **A real catch, explained.** A follower's or our own clip; freeze it and draw the tide stage and golden window of that minute on it (the Lemo *telestrator* grammar: watch it, freeze, one finding per freeze) | next: needs clips |
| C | **A myth or a mystery in 25 s** (does the sea bream change sex, is a moray bite dangerous), with Commons footage | next |
| D | **How to … in 5 minutes** (rig, bait), on real footage | needs the user's own footage |

**Stop:** dated bulletins in the hook, giveaways, product updates as standalone Reels, long science explainers on
Instagram, and "save this video" as a hook.

## Testing and cadence

- Post the hook variants as **Instagram Trial Reels** (shown to non-followers first). After 24–48 h, keep the one with
  the best 3-second hold and shares, and share it to the main grid. Note the winning hook in the tracker.
- Golden hour Reels: one city a day, rotating countries (each one is a new local audience). Remake anything over 30K
  views for other cities; drop formats that stay under 5K after three tries.
- Record per Reel: views, 3-second hold, average watch time, shares, saves, follows.

## Making one (workflow, added 26 Nov 2026)

1. `node tools/new-video.mjs <from> <to>`: start from `video-73-octopus-vanish` (Reel on the **Reel kit v2**, the
   default look since 27 Nov 2026) or `video-72-app-out-story` (Story with an empty link-sticker zone).
   The kit (`src/kit/reel-kit.css` + `reel-kit.js`) gives: a 1032x880 panel of native-resolution footage (extract with
   `extp` in `footage/extract.sh`, crop x centred on the subject) over a frosted light-blue backdrop of the same
   footage, word-by-word subtitles (the spoken word on a teal chip), a teal/navy wipe between scenes, a progress bar,
   grain, marine snow, rings, leader lines and glass callouts (`RK.ring`, `RK.leader`, `.rk-call`), a `dark(i)` night
   variant and an end card. A page only writes its scenes; see the header of `reel-kit.js`.
2. Media: `node tools/commons-search.mjs "<q>" video|image N`, then `NAMES=a,b node tools/commons-get.mjs <dir> "File:…"`
   (writes `credits.json`). Footage → card frames with `footage/extract.sh`. Look at a contact sheet before choosing.
3. Voice: `FIT=1 VOICE_MODEL=eleven_v3 VOICE_LANG=ar VOICE_SPEED=1.15 FIRST_LEAD=0.15 node voiceover.mjs <to>`.
   `FIT=1` sizes each scene to its line and writes the times back into `var DESIGN`, so there is no dead air and no
   hand-copying. A `VOICE CHECK:` line is a word to reword (prefer a common synonym over fighting the lexicon: «ينام
   السمك» was misread, «تنام الأسماك» passed). Words Whisper spells in Latin (App Store, iPhone) are not flagged.
4. Look: `SHEET=1 node tools/frame-shots.mjs <to> <tmpDir> t1 t2 …` → one `sheet.jpg` (`QUERY=?zone` for Stories).
5. `node render-video.mjs <to>` (about 5–10 min for footage pages; run it in the background), then
   `COVER=1 node tools/frame-shots.mjs <to> <tmpDir>` → `video/<video-NN>-cover.png`, caption, README row.

**Gotchas we hit:**
- Never put a headline in a flex box: each text run and `<br>` becomes its own flex item and the lines scramble.
- RTL pages: an absolutely positioned `<img>` with no `left` lines up from the right edge, so a photo wider than its
  card shifts left and leaves a gap. Set `left: 0; top: 0` and move it with transforms.
- Whisper hears short questions badly; keep the hook a clear, common phrasing.
- Facts: say "scientists say / not settled" when it isn't (videos 67, 69, 71), and cite the study in the caption.
- Footage: pick calm shots (no feeding frenzies); photos of a fish need the whole fish or a deliberate close-up.
