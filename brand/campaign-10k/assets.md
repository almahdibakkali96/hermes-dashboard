# Campaign 10K: assets

Story frames are 1080×1920 and Reels are 1080×1920 with voice + music. Video numbers continue from 47.
Sources go in `brand/src/`, renders in `brand/video/` and a copy in the phase folder here. Arabic is MSA, 24-hour times.
Run every caption and on-screen line through the ig-human check before it goes out.

---

## Phase 1: The guide's 1st edition, last weekend (Thu 5 – Sun 8 Nov) → `01-guide-last-chance/`

The message: the guide goes off sale after Sunday while we improve it; a better 2nd edition comes back later.
This weekend is the 1st edition's last chance, at 2.99$ with **no code**: tap Buy, pay, download.
Kept light on purpose (few sales are expected at this size): Stories only, no new Reel.
Reuses: Reel 24 (the old man and the guide), 25 (myth), 34 (follower catch), video Story 33 (instant download).
Don't repost Reel 30 (it teaches the WELCOME25 code).

### Story A: Thursday evening, 4 frames
| Frame | On screen | Sticker |
|---|---|---|
| A1 | «اقتربنا من 10,000 متابع 🎉» / «شكراً لكل من يصطاد معنا» | none |
| A2 | «خبر مهم: نوقف بيع دليل القمر والمد والجزر ليلة الأحد لنطوّره» / «وتعود طبعة ثانية أفضل لاحقاً» | **Countdown**: «آخر فرصة لشراء الدليل», Sun 8 Nov 23:59 |
| A3 | real pages fanned out: «44 صفحة · 52 سمكة · تقويم 12 شهراً» / «2.99$ فقط» | none |
| A4 | «اضغط، ادفع، وحمّله فوراً» | **Link**: arabtides.com/guide?utm_…&utm_content=story-a |

### Story B: Friday, 2 frames (ideas for the 2nd edition)
- B1: «ماذا نضيف إلى الطبعة الثانية من الدليل؟ 👇» + **Question box**. This feeds the 2nd edition; log the answers in `tracker.md`.
- B2: repost Reel 24 (the old man and the guide) + link sticker
- (optional, if questions come in) answers. Prepared:
  - «هل يصلح لبلدي؟ نعم، كل البحار العربية من المحيط الأطلسي إلى الخليج.»
  - «كيف أدفع؟ ببطاقة بنكية عبر Stripe، دفعة واحدة، بلا كود.»
  - «لماذا يتوقف؟ لنطوّره. وتعود طبعة ثانية أفضل، ومن اشترى الأولى يسمع بها أولاً.»

### Story C: Saturday, 3 frames
- C1: repost Reel 34 (follower catch) with «كنتم على حق 🎣»
- C2: «بقي يومان على توقف الطبعة الأولى من الدليل» + the same countdown sticker (everyone who tapped it gets the reminder)
- C3: video Story 33 (pay → instant download link) + link sticker

### Story D: Sunday, 3 posts across the day
- D1 (morning): «اليوم آخر يوم لشراء الدليل» + link
- D2 (21:00 UTC+3): «بقيت 3 ساعات، ثم يتوقف بيع الطبعة الأولى» + link
- D3 (Mon morning): «توقف بيع الدليل لنطوّره. شكراً لكل من اشتراه 🙏» / «ومن اشتراه سيحصل على مفاجأة 2027 قبل الجميع، وبسعر الإطلاق 📅» (no link; this bridges to phase 3)

---

## Phase 2: Weekend review (Mon 9 – Tue 10 Nov)
No new asset except D3. Export the guide buyers' emails from Stripe for early access. Fill in `tracker.md` and apply the table in `README.md`. Monday's content stays the new-moon forecast (video 47 and similar).

---

## Phase 3: Calendar tease + price poll (Tue 10 – Thu 12 Nov) → `03-calendar-tease/`

### Reel 49: «سنة 2027 كاملة لميناءك… في ملف واحد», ~40 s
Hook options: «أين ستصطاد يوم 23 يناير 2027؟» / «هذا أفضل يوم للصيد في 2027… في ميناءك».
Beats: real Dubai or Casablanca pages from `products/tide-calendar-2027/dist/previews/` (cover → year at a glance → zoom to a 5/5 day → month page rows) → «هل تريده لميناءك؟ اكتب اسم ميناءك» (ask: comment). No price yet.
Caption: comment ask, «قريباً».

### Video Story 50: price poll (Wed 11 Nov), ~20 s, same layout as video 45 (empty band for the sticker)
Frame shows what's inside first (19 pages, every day: tides + moon + solunar + rating + Hijri, best 12 days, fish of your port, bans, catch log), then the question.
**Poll** (4 options): «كم تدفع مقابل تقويم ميناءك لسنة 2027؟» → «2.99$» / «4.99$» / «6.99$» / «9.99$»
Next day: Story with the result («اخترتم … وسيكون سعر الإطلاق أقل من ذلك لمن يسجّل أولاً»).

### Story: «ما ميناؤك؟» (Thu 12 Nov)
**Question box**: «اكتب اسم ميناءك 👇 نرسل لك صفحة يناير 2027 منه مجاناً»
Reply by DM with the January page image (from the port's PDF, page 5). Keep the list of ports in `tracker.md`.

---

## Phase 4: Waitlist (Fri 13 – Wed 18 Nov) → `04-waitlist/`
The bio link becomes arabtides.com/calendar (the site is in waitlist mode, see `WEBSITE-BRIEF.md`).

### Reel 51: «أفضل يوم للصيد في 2027… في كل دولة», ~70 s: MADE as video 52 (Sun 15 Nov), 64 s → `04-waitlist/`
From `build-data.mjs`: for one port per Arab country, the top-rated day of 2027 with its tide range (map like video 20/47, west to east). Ask: «اكتب ميناءك ونقول لك يومه». Last line: «التقويم كامل لميناءك قريباً. سجّل في القائمة.»
Made: 10 of 22 countries fall on 21–24 Jan (full moon Fri 22); Kuwait 24 Jan 411 cm. The file number 51 went to the twelfths Reel, so this is `video/video-52-best-day-2027.mp4`.
`/calendar` was not live on 15 Nov, so the video ends on the comment ask and «تقويم 2027 لميناءك · قريباً» with no "sign up".
Answer the comments from `video/video-52-replies.txt` (best day for each of the 63 Arab ports, ready to paste).

### Reel 53: «كيف تقرأ صفحة الشهر؟», ~45 s (a save Reel)
One real month row explained: Hijri date, moon, high/low + cm, coefficient, sunrise/sunset, major periods, rating, ✦ (high tide at sunrise or sunset). Ask: save.

### Sign-up Stories (one every day, Fri–Wed)
- «سجّل في القائمة: سعر الإطلاق لك قبل الجميع بيوم» + link /calendar?utm_…
- show a real page per day (Monday: the year at a glance; Tuesday: best 12 days; Wednesday: fish of the port; …)
- a count Story once it's worth showing («200 صياد سجّلوا»), with the real number only

### Reel 52: 10K thank-you + giveaway: ON HOLD (owner cancelled it on Sun 15 Nov; do not make it)
«10,000… شكراً» with a montage of the year's Reels and follower catches (no faces) → «هديتنا: 10 تقاويم 2027 مجاناً» → «اكتب اسم ميناءك في التعليقات، وأرسل الفيديو لصديق يصطاد» → «نعلن الفائزين يوم 19 نوفمبر».
Caption: rules, closing date (Wed 18 Nov 23:59 UTC+3), «المسابقة غير مرتبطة بإنستغرام».

---

## Phase 5: Launch (Thu 19 – Tue 24 Nov) → `05-launch/`

### Thu 19: early access
- Email to the guide buyers (Stripe export) and the waitlist (Sheet), and DMs to the «نعم» voters from video 45 and the guide buyers:
  «التقويم جاهز 📅 وأنت من أول من يحصل عليه: هذا رابط الشراء بسعر الإطلاق، قبل الجميع بيوم.» (the launch-price link, no code)
- ~~Story: giveaway winners~~ (giveaway on hold since 15 Nov)

### Reel 54 (Fri 20): «تقويم 2027 وصل», ~60 s
Hook, what's inside on the real pages, "pick your port, all 63 Arab ports", the launch price next to the struck-out full price, the order steps on a phone in 3 taps (calendar page → Buy → pay → folder → your port's PDF; no code), trust (one payment, Stripe, instant download). Ask: link in bio.

### Launch Stories (daily, Fri 20 – Tue 24)
- Fri: Reel 54 + link + countdown «سعر الإطلاق ينتهي ليلة البدر» (Tue 24 Nov 23:59)
- Sat: «ما ميناؤك؟» answers → show that port's January page
- Sun: a buyer's first reaction or question (with permission), or the best 12 days page + link
- Mon: «غداً البدر» + the full moon row of a real calendar page
- Tue: Reel 55 + «آخر يوم لسعر الإطلاق»

### Reel 55 (Tue 24, full moon): «الليلة بدر: افتح صفحته في تقويمك», ~40 s
The real 24 Nov rows for 3–4 ports (high tide time + cm, major period, rating), "this is one page of 365 days". Ask: «آخر يوم لسعر الإطلاق».

---

## Phase 6: After the launch
- Buyers' catches → follower-catch Stories ("he picked the day from his calendar"), with their permission.
- December best-days Reel (like video 14) ending on the calendar.
- Feedback Story for calendar buyers (like `instagram/09-guide-feedback/`).
