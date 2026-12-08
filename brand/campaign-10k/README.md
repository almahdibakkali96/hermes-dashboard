# Campaign 10K: the guide goes on pause → 2027 calendar launch

Written Thu 5 Nov 2026. Instagram @arabtides is close to 10,000 followers. At this size the guide only makes a few sales, so the
campaign is about **growth and the email list** more than revenue:
(1) **the guide goes off sale after this weekend while we improve it**: the first edition's last chance at 2.99$, no code.
A better second edition is relaunched later, once the account is bigger (see "Guide 2nd edition" below);
(2) **the 2027 fishing & tide calendar takes its place**, launched on the full moon of **Tue 24 Nov 2026**;
(3) every step collects emails with a port, so each later launch (the calendar, the guide's 2nd edition) starts with a list.

| File | What |
|---|---|
| `README.md` | this plan: phases, dates, decisions, KPIs |
| `assets.md` | every Story and Reel to make, with the Arabic copy, stickers and what each one reuses |
| `tracker.md` | fill it in as results come in (sales, poll votes, sign-ups, followers) |
| `WEBSITE-BRIEF.md` | the brief for the agent working on the website, so the site matches each phase |
| `<phase>/` folders | the rendered files go here as they're made (`01-guide-last-chance/` …) |

## The moon sets the calendar

- **Mon 9 Nov**: new moon (strong tides, already in videos 26, 27, 47)
- **Tue 24 Nov**: full moon, the launch peak. "Open your calendar at the full moon page" is the hook.
- The weekend covers both Fri–Sat (Gulf) and Sat–Sun (Maghreb), so the guide's sale ends **Sun 8 Nov 23:59 Mecca time (UTC+3)**.

## Phases

| # | Dates | Phase | Goal | Main assets |
|---|---|---|---|---|
| 1 | Thu 5 – Sun 8 Nov | **The guide's 1st edition: last weekend** | a few last sales + ideas for the 2nd edition | Stories A–D (light: no new Reel), question box «ماذا نضيف إلى الدليل؟», reposts of Reels 24, 34 and video Story 33 |
| 2 | Mon 9 – Tue 10 Nov | **Guide on pause** | close it cleanly, collect the buyer list | Story "off sale while we improve it, thank you, buyers get 2027 first" + teaser "something for 2027" |
| 3 | Tue 10 – Thu 12 Nov | **Calendar tease + price poll** | interest, the price, which ports | Reel 49 (your whole year on one page), video Story 50 (price poll), question box "your port?" |
| 4 | Fri 13 – Wed 18 Nov | **Waitlist** | sign-ups with their port | /calendar on the site in waitlist mode, Reel 51 (best day of 2027 per country; made 15 Nov as video 52), Reel 53 (how to read a month page), sign-up Stories |
| 4b | ~~the day we pass 10K~~ **on hold (15 Nov)** | **10K thank-you + giveaway** | comments, shares, follows | Reel 52: thank you + 10 free calendars (winners on launch day) |
| 5 | Thu 19 Nov | **Early access** | reward guide buyers and the list | email + DMs to guide buyers, «نعم» voters and the waitlist: the launch-price link 24 h before everyone |
| 5 | Fri 20 – Tue 24 Nov | **Public launch** | sales | Reel 54 (launch + how to order), launch Stories daily, Reel 55 on full moon day (last day of the launch price) |
| 6 | Wed 25 Nov on | **Evergreen** | steady sales | calendar in the bio link and on port pages; buyers' catch stories; December best days Reel |

## Decisions

1. **The guide's 1st edition goes off sale after Sun 8 Nov 23:59 UTC+3.** No code and no discount, just 2.99$ and a Buy
   button. The deadline is real: **no extension**, and the 1st edition never comes back at 2.99$. What we say is true and
   simple: «نوقف بيع الدليل لنطوّره، وتعود طبعة ثانية أفضل لاحقاً». No date or price promised for the 2nd edition.
   - The owner deactivates the guide's Payment Link in Stripe at the deadline; the site removes the Buy buttons at the same minute.
   - Past buyers keep their file: re-sends through the contact page as now.
   - The free cheat sheet (`public/downloads/`) stays, as the sign-up gift.
2. **Guide buyers are rewarded**: they get the calendar's launch-price link first on Thu 19 Nov (export their emails
   from Stripe → Customers / Payments with `client_reference_id = moon-tide-guide`).
3. **No promotion codes anywhere in the campaign.** Few followers managed to enter WELCOME25, even with Reel 30, so every
   price is a plain Payment Link: tap Buy, pay, download.
4. **Calendar price**: decided by the poll on Wed 11 Nov (2.99$ / 4.99$ / 6.99$ / 9.99$). Rule: the option with the most
   votes, unless the top two are within 10 points, then the lower one. The **launch price** is about 25% below
   it (example: 4.99$ → 3.99$), on its own Payment Link, until Tue 24 Nov 23:59 UTC+3; then the site switches to
   the full-price link.
5. **What a buyer gets**: one payment opens the link to the folder of all port PDFs (the Stripe confirmation page,
   `products/tide-calendar-2027/stripe-confirmation.txt`) and they pick their port, so every other port comes too.
6. **Port count in public copy**: **63 Arab ports**. The folder has 65 PDFs (Bushehr and Bandar Abbas are included), but
   Reels and posts never show or count Iran. Fix `products/tide-calendar-2027/stripe-description.txt` («65 ميناءً عربياً»).
7. **Giveaway: on hold since Sun 15 Nov (owner cancelled it for now; do not make Reel 52 or announce winners).** Original plan: 10 calendars free (winner picks a port). Entry: comment your port and share the Reel with a friend who fishes.
   Random draw from the comments on Thu 19 Nov, announced in the launch Stories. Caption: closing date and «المسابقة غير مرتبطة بإنستغرام».

## Guide 2nd edition (later, when the account is bigger)

- **When**: a trigger, not a date. Relaunch once one of these is true: 25K followers, or 1,000 emails on the list, or a
  Reel with 500K+ views in the month before.
- **What to improve**: collected now. Friday's question box «ماذا نضيف إلى الطبعة الثانية؟», the feedback Story answers
  (`instagram/09-guide-feedback/`), buyers' DMs and the most asked comments. Log them in `tracker.md`.
  Likely candidates: a chapter per sea with that sea's fish and seasons, a worked example per region, knots and rigs
  for shore fishing, and the calendar section moved to 2027.
- **Who hears first**: 1st-edition buyers (free or reduced upgrade, decide at the time) and the guide waitlist on `/guide`.
- **How**: the same flow as the calendar: tease, waitlist, early access, launch on a full or new moon; no codes.

## What the weekend numbers tell us (phase 2)

A few sales are expected; the weekend mostly tells us which Story moves people.

| Weekend sales (Thu–Sun) | Calendar plan |
|---|---|
| 0–5 (expected) | lead with free value (the free January page for your port) and the waitlist; keep the calendar price low (the poll's lower options) |
| 6+ | as written; open early access to guide buyers first (Wed 18 evening), then the list on Thu 19 |

Note which Story got the link taps (insights → link clicks) and which day sold, and reuse that format for the calendar.

## KPIs (targets)

The main goals are followers and emails; sales are a bonus at this size.

- 10K followers reached before Thu 19 Nov (shares of the giveaway Reel are the lever)
- Waitlist: 300 sign-ups, each with a port
- Price poll: 500 votes; question boxes: 50 answers (ports + ideas for the guide's 2nd edition)
- Guide's last weekend: 3–5 sales
- Calendar launch week (19–24 Nov): 15–25 sales

## Rules that apply to every asset

- Arabic voice + music via ElevenLabs (`eleven_v3` + `ar` whenever a city is named). Light-blue brand with the ArabTides logo pill.
- Real numbers only: tides, ratings and best days come from the site engine / `products/tide-calendar-2027/build-data.mjs`. Never invent a date.
- No Iran on screen and no Iranian ports in counts. Follower photos: no names or faces.
- Each Story with a link uses `?utm_source=instagram&utm_medium=story&utm_campaign=10k&utm_content=<asset id>` (Reels: `utm_medium=reel`).
- One ask per asset (buy, vote, sign up, comment or share, but only one).
- After Mon 9 Nov, answer comments under older guide Reels (24, 25, 30) with «أوقفنا بيع الدليل لنطوّره، وتعود طبعة ثانية أفضل. وفي الأثناء تقويم 2027 قادم: سجّل من الرابط في البايو».
