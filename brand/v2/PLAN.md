# ArabTides V2: plan (written 2026-11-18, at 10K Instagram followers)

Goals: more visitors, more pages per visit (lower bounce), more sales, and a bigger email list.
Build #075 (this session) delivers the first part. The rest is listed in order, so each step can be done later at
lower effort. Section 5 is the worldwide plan; section 6 covers money.

> The repo is public. This file holds business plans, so keep it out of commits (like `brand/campaign-10k/`) or
> add `brand/v2/` to `.gitignore`.

---

## 1. Where we are (data)

- **Search Console, 28 days to 7 Nov:** 367 clicks / 25.8K impressions. **94% of impressions and 93% of clicks
  are on phones.** Brand queries (arabtides…) are 97 of the 367 clicks. Port pages are the landing pages (avg.
  position 6–8, CTR 0.3–2.5%). Top countries by clicks: Morocco 84, Saudi Arabia 62, Tunisia 35, Oman 28.
- **Demand we don't serve yet:** `seo-research-2026-11-05/missing-places.csv` lists about 40 Arab coastal places
  that people search for and that have no page (Ain Sokhna, Ras Sudr, Qatif, Mohammedia, Temara, Khiran, Ajman,
  Matrouh, Larache, Bouznika, Ras Tanura, Jubail, Yanbu, Jazan, Suez…). The same research shows «حالة البحر»
  (sea state: wind and waves) searches.
- **Fish pages:** about 5.4K impressions at position ~10, but almost no clicks (seahorse alone 1.9K impressions).
- **Product:** the 2027 calendar has a waitlist; sales run 19–24 Nov. The guide's 2nd edition has a waitlist.
- **Build:** 180 pages in ~27 s. A port page takes ~60 ms to render. The 2027 numbers are cached once per
  build (`portYearSummary`).

## 2. Shipped in build #075

| What | Where | Why |
|---|---|---|
| **Day picker on the tide chart**: tabs for today + 6 days (each with its fishing-rating colour) and a date picker for any day of this month and next. The chart, the high/low tiles and a facts row (rating, best hours, sunrise/sunset, moon, coefficient) are redrawn in the browser by the site's own engine. A `?d=YYYY-MM-DD` link opens that day. | `src/scripts/port-day.ts`, port page | More value per visit; answers «المد والجزر غداً» |
| **Touch the chart** to read the height at any minute (drag on phones, hover on desktop) | same | Engagement, "how much water at 3 pm?" |
| **"Water rising now"** line in the hero: rising/falling, height now, time to the next turn (updates every minute) | same | The first thing a visitor at the shore wants |
| **Calendar upsell at the edge of the free window**: picking a day past next month says where to find it: «تجد 1 يونيو 2027 وكل أيام سنة 2027 في تقويم 2027 للدار البيضاء» | same | Sells the calendar at the moment of intent |
| **The port's own 2027 numbers on the calendar card/strip** (excellent days, best month, largest range) | `CalendarPromo.astro` + `portYearSummary` | Personal, data-driven CTA |
| **Nearby ports** (≤ 400 km) with live next high tide and today's rating | port page | Second page view; people fish between ports |
| **"Nearest port to me"** button on the homepage (location stays in the browser) | `index.astro` | First-time visitors find their port in one tap |
| **Recently viewed ports** replace "most searched" chips for returning visitors | homepage + port pages | Returning Instagram followers |
| **«متى المد والجزر غداً في …؟»** FAQ (and JSON-LD) on every port page | port page | "غدا" queries |
| **Analytics events**: `day_view`, `chart_scrub`, `day_out_of_range`, `near_me`, `calendar_cta` (with `where` = banner/card/strip/day-viewer) | `BaseLayout.astro` (`data-track`), `port-day.ts` | Measure what V2 changes |
| Privacy page: geolocation, browser storage, fonts are self-hosted (it still said Google Fonts) | `privacy.astro` | Accuracy |
| **New type:** Noto Kufi Arabic headings (the Reels' title font; Reem Kufi broke some dots and squeezed words) and IBM Plex Sans Arabic for text and UI (was Noto Naskh). Section titles get a teal bar; cards are slightly rounder | `BaseLayout.astro`, `global.css` | A modern, app-like look; easier reading on phones |
| **Our own map** in the Reels' style (dark navy, Arab countries highlighted, Morocco with its Sahara), replacing OpenStreetMap + Leaflet. Homepage: live dots, ↑ rising / ↓ falling now or today's fishing rating; tabs zoom to each sea; names never overlap; a tap opens the port's card (next tides, rating, link). Opens on the visitor's saved port | `PortsMap.astro`, `ports-map.ts`, `public/map/land.svg` (`tools/map/build-land.mjs`) | Graphical, on-brand, a reason to explore; no third-party tiles (faster, more private) |
| Port pages: a mini-map of the port and the ports around it (links), with an "open in Google Maps" link | `PortMiniMap.astro` | Location at a glance, more internal links |
| Homepage: the map moved up to second place; port tiles are two per row on phones with a filled curve; the "what each port page has" cards are shorter; the calendar banner's cover is smaller on phones | `index.astro` | Less scrolling (the phone homepage is ~140 px shorter even with the bigger map) |
| Port page summary shows 4 lines on phones with "اقرأ الملخص كاملاً" (the full text stays in the page for search engines) | port page | The chart comes up sooner |

**Decision to keep:** the day picker stops at the end of next month (the same days the month calendar already
shows) **on purpose**. The calendar's FAQ says "the site shows the coming days; the calendar has the whole year".
Showing the whole year for free would undercut the product. The days past the window are the calendar's upsell.

**Engine parity:** times in the browser use the UTC offsets computed by the build (`engineCfg.offsets`), not the
visitor's browser time-zone data. Old browsers have stale data (for example, Morocco shows 1 h off).

## 3. Measure (do first)

1. **Set `PUBLIC_GA_ID`** (GA4, free) in Vercel. The site already sends events to GA when it's set. Vercel
   Analytics shows visitors and bounce rate, but check whether your Vercel plan records custom events (they
   are usually a paid-plan feature).
2. Weekly numbers to track: pages per visit and bounce on port pages; `calendar_cta` clicks per 100 port-page
   visits; waitlist sign-ups; Search Console clicks per day (baseline ~20/day, Google only).
3. At the next Search Console export (~1 Dec), compare port-page CTR for «غدا» queries.

## 4. Roadmap

### Phase A — now → December: finish the Arab coast (highest SEO return, low effort)
Add the ~40 places in `missing-places.csv`. Each new page answers searches that already exist, and the pipeline is ready:
`places_index.json` → `python tools/tides/extract.py <EOT20 dir> <ids>` → `node tools/datum/lat.mjs <id>` →
`portSea` in `seaNames.ts` → `portNames.ts` (spellings) → `node tools/fish-photos/inat-counts.mjs` →
`npx -y -p node@22 node app/tool/sync_data.mjs`. Keep the "63 Arab ports" copy in step (`CAL.ports`, footer,
homepage, `BaseLayout` WebSite description). Places close to an existing port (Temara–Rabat) still get their own
page: the search is for that name. Nearby-ports links tie them together.

### Phase B — December → January: bring people back
1. **Weekly "best days for your port" email (Thursday).** Sign-up on port pages with the port filled in (reuse
   `SignupForm`, `product=weekly-<id>`). Sending: Brevo or MailerLite free tier, with the content generated by a
   script from the same engine. This list sells the guide's 2nd edition and the 2028 calendar.
2. **WhatsApp Channel**: the same weekly best days. WhatsApp is how this audience shares (the port pages already
   have a WhatsApp button).
3. **Shareable daily image**: an OG image per port with today's curve, so a WhatsApp share shows the chart. Use
   satori + resvg at build time (65 PNGs, +10–20 s per build).
4. **Monthly pages** `/ports/<id>/<yyyy-mm>` («جدول المد والجزر في الدار البيضاء ديسمبر 2026»), current and
   next month only. These serve monthly-table searches without giving the year away.
5. **Android app banner** for Android visitors once the app is on Play.

### Phase C — February: «حالة البحر» (wind and waves)
Anglers check wind and waves as much as tides, and the searches exist. Open-Meteo Marine has a free
non-commercial API. ArabTides sells products, so take their commercial plan (check the price) or another
licensed source. Fetch **at build time** (65 ports × 5 builds/day = trivial volume; static site; if the API fails,
skip the section). Show wave height, period, and wind for 3 days next to the 7-day tide table.

### Phase D — March onwards: worldwide (section 5)

## 5. Worldwide in Arabic

### Can we? Data
- **Yes, with the same data and tools.** EOT20 is global (1/8° grid, the same 17 constituents and the same
  CC BY 4.0 licence), and `extract.py` / `lat.mjs` work anywhere. Today's ports sit 7 km from their water cell on
  average (20 km at most).
- **Where EOT20 is weak:** shallow, complex coasts and estuaries (English Channel and North Sea harbours,
  Bristol Channel, Bay of Fundy, river ports such as London, Hamburg or Bordeaux). It has one shallow-water
  constituent (M4) and 1/8° cells. Open coasts and islands are fine.
- **So validate before publishing.** Write `tools/tides/validate.mjs`: compare a month of highs and lows with
  NOAA CO-OPS predictions (free API, US stations) and with published tables elsewhere. Publish a place only if the
  mean time error is < 20 min and the height error is < 15 cm. Skip upriver and estuary ports.

### Which places first
Places Arabic speakers travel to, live in or fish from. Rank them with the same Google autocomplete script used
for `seo-research-2026-11-05` («المد والجزر في <place>», «حالة البحر في <place>»).
- **Tier 1 (~40):** Maldives (Malé), Sri Lanka (Colombo), Thailand (Phuket), Malaysia (Langkawi, Penang), Indonesia
  (Bali), Zanzibar, Mombasa, Seychelles, Mauritius; Turkey (Istanbul, Antalya, Bodrum, Trabzon: small tides but
  heavy Arab tourism); Spain (Málaga, Almería, Algeciras, Ceuta, Melilla) and France (Marseille, Brest, Saint-Malo:
  Europe's biggest tides) for the Maghreb diaspora; Pakistan (Karachi, Gwadar) and India (Mumbai, Kochi) for Gulf
  residents; Eritrea (Massawa).
- **Tier 2:** diaspora cities: New York, Miami, Los Angeles, Vancouver, Sydney, Melbourne, Brighton.

### What has to change in the code (in this order)
1. **Time zones per place:** `extract.py` maps time zones by country (`TIMEZONES`). Countries with several zones
   (US, Canada, Australia, Indonesia, Brazil) need a per-place IANA zone: use `timezonefinder` in `extract.py`.
2. **Day boundaries for negative offsets:** `yearStats` (`src/lib/seas.ts`) steps days at **midnight UTC**. For
   UTC−5 that maps to the previous local day. Switch to noon UTC like `portDay()` before adding the Americas.
3. **The nightly rebuild:** the cron-job.org deploy hook fires at 20–23 and 0 UTC (local midnight for UTC+0…+4).
   Each new offset band needs its own rebuild time, or a world page shows yesterday until the next build. The
   browser engine (`port-day.ts`) can also redraw "today" on the client when the build date ≠ the visitor's port date.
4. **Region switches** in the port template for non-Arab places:
   - fish strip: hide it (the fish guide covers Arab seas only);
   - prayer method: MWL for Europe/Asia, ISNA for the Americas (`prayer.ts` has `MWL`; add ISNA);
   - calendar CTA: Arab ports only, unless the PDF pipeline is extended;
   - `portSea`: add a `world` sea or make it optional (`yearStats` reads it);
   - Arab-only articles (`strongest-tides-arab-world` already filters Iran): filter by region.
5. **Names:** Arabic names from Wikidata labels, checked against `ARABIC_CONTENT.txt`. Country names: replace the
   23-entry map in `countries.ts` with `new Intl.DisplayNames('ar', { type: 'region' })` (all countries, free).
   Flags: copy the needed SVGs from flag-icons (MIT) into `public/flags/`.
6. **Scale:**
   - The homepage embeds every place in the search JSON and the map. Past ~300 places, fetch a `/search.json`
     and cluster the map.
   - The sitemap is fine up to 50K URLs.
   - At 1,000 places, expect about +1 min of render plus `yearStats` per build; check your Vercel build-minute quota.
7. **Brand and copy:** keep "ArabTides". World pages use «المد والجزر بالعربية» instead of «للموانئ العربية».
   Add a `/world` hub (continent → country → place). Split counts: "Arab ports" (63, used in Reels) vs "places
   worldwide". The Instagram rule (no Iran in videos) doesn't change.
8. **App:** rerun `sync_data.mjs`. The app grows by about 1 KB per place.

### Later-session checklist
1. Run autocomplete for demand, then pick 30–50 places.
2. Add them to `places_index.json` (+ a `region` field).
3. Run `extract.py` (with timezonefinder), then `lat.mjs`.
4. Run `validate.mjs` and drop places that fail.
5. Update `countries.ts` (`Intl.DisplayNames`) and the flags.
6. Template region switches.
7. `/world` hub, copy counts, sitemap, `llms.txt`.
8. Cron bands.
9. `npm run build`, app sync, build number, commit `#NNN`.

## 6. Money: ranked by value now ÷ effort

1. **The 2027 calendar (live now).** #075 puts each port's own numbers on its CTA. Next ideas:
   - **Printed wall edition** (A3, printed and shipped locally): a higher price. Test demand with a Story poll first.
   - **Branded copies for fishing shops, clubs and marinas** (their logo on the cover), sold by DM.
   - Keep: no promo codes, each price its own Payment Link (per the campaign notes).
2. **Port-page sponsorship («برعاية»):** one fishing shop, charter or marina per port, for a monthly fee. Put a
   clearly labelled card under the chart, starting with the ports that get the most traffic (Casablanca, Dammam,
   Doha, Kuwait, Muscat, Jeddah). Sell by Instagram DM to local businesses that already follow.
   Implementation: `src/data/sponsors.json` + one component, a few hours.
3. **Charter leads:** an «احجز رحلة صيد في …» form on port pages, forwarded to partner charters for a fee per lead
   or a commission. Pairs with 2.
4. **App premium (one-time purchase):** a free app with today + 7 days. The purchase unlocks the full year,
   **alerts** ("1 h before high tide", "excellent day this week") and a home-screen widget. Alerts are what a
   website can't do.
5. **Gear affiliate links:** Amazon Associates (check amazon.sa / .ae / .eg) and noon's affiliate programme. Add a
   «العُدّة المناسبة» box on fish pages (each fish already has bait and method) and gear articles. Small at today's
   traffic, but it grows with SEO and needs no stock.
6. **Free embeddable tide widget** with an ArabTides link, for shops, clubs and beach hotels. It brings backlinks
   (SEO) and brand; a paid white-label version can come later.
7. **Display ads (AdSense):** the privacy page is ready, but ads slow phones, raise bounce and pay little in
   Arabic. If ever, put them only on articles and fish pages, never on port pages or `/calendar`. Not now.
8. **Guide 2nd edition:** already planned, with a waitlist.

## 7. More site improvements (backlog)

1. Fish pages CTR (position ~10, near-zero CTR): sharper titles and meta, and a «أين تصطاده قرب…» block linking
   to ports.
2. Homepage: lead with "my port" / nearest port; trim the long tail (the map and the full port list repeat each other).
3. Dark mode for night fishing (`prefers-color-scheme`). Many light Tailwind colours are hard-coded
   (`bg-white`, `bg-teal-50`…): about a day of work.
4. Keyboard support for the chart (focusable, arrow keys move the reading).
5. Tide alerts by web push: a service worker plus a push server. The app is the better home for alerts.
