# Website brief: Campaign 10K (the guide goes on pause → 2027 calendar)

For the agent working on the site (`src/`). The full marketing plan is in `brand/campaign-10k/README.md`, and the
Instagram assets are in `assets.md`. The site must match each phase on the same day the Stories go out. Follow
`CLAUDE.md`: one numbered build per change (`src/build.json`, commit `#NNN: …`), Arabic per `ARABIC_CONTENT.txt`,
links from `BASE`, logical CSS properties, no PDFs in the public repo.

**Two key facts:**
1. The guide (`moon-tide-guide`) goes **off sale after Sun 8 Nov 23:59 UTC+3** while it is improved; a 2nd edition is relaunched later (no date). So /guide becomes a "coming back" page with its own waitlist, not a dead end.
2. **No promotion codes anywhere** (followers couldn't find Stripe's "Add promotion code"). Each price is its own Payment Link, and the site switches links on schedule.

## Timeline (all times UTC+3, Mecca)

| Phase | From | Until | What the site must show |
|---|---|---|---|
| 1. Guide's last weekend | **Thu 5 Nov** (ship ASAP) | **Sun 8 Nov 23:59** | «آخر فرصة» banner + live countdown on /guide, the homepage, port pages, and anywhere `GuidePromo` appears; price 2.99$; Buy works |
| 2. Guide on pause | **Mon 9 Nov 00:00** (client-side, exact minute) | until the 2nd edition | every guide Buy button and promo gone; /guide becomes a "2nd edition coming" page with a guide waitlist + the calendar waitlist; homepage/port strips show the free cheat sheet or a «قريباً: تقويم 2027» teaser |
| 3. Tease | Tue 10 Nov | Thu 12 Nov | «قريباً: تقويم 2027 لميناءك» teaser (no price) |
| 4. Waitlist | **Fri 13 Nov** | Wed 18 Nov | **/calendar** live in waitlist mode: previews + sign-up with port |
| 5a. Early access | **Thu 19 Nov** | Fri 20 Nov 00:00 | /calendar sales mode at the launch price, reachable only through the private link `/calendar?early=1` |
| 5b. Public launch | **Fri 20 Nov** | **Tue 24 Nov 23:59** | /calendar sales mode at the launch price + «سعر الإطلاق ينتهي ليلة البدر» countdown |
| 6. Evergreen | Wed 25 Nov 00:00 | — | full-price link; calendar CTAs on port and country pages |

## 1. One place for dates and links: `src/lib/campaign.ts`
```ts
export const GUIDE_END = '2026-11-08T23:59:00+03:00';       // 1st edition off sale after this
export const CAL = {
  id: 'tide-calendar-2027',
  waitlistFrom: '2026-11-13T00:00:00+03:00',
  earlyAccess:  '2026-11-19T00:00:00+03:00',
  launch:       '2026-11-20T00:00:00+03:00',
  launchPriceEnd: '2026-11-24T23:59:00+03:00',
  price: null as number | null,        // full price, set after the poll on Wed 11 Nov
  launchPrice: null as number | null,  // ~25% lower
  ports: 63,                           // Arab ports; never count Bushehr/Bandar Abbas in copy
};
```
The site is rebuilt just after midnight in each port timezone, which handles day-level switches at build time.
Anything that must flip at an exact minute (the guide's end, the launch-price end, countdowns) is done client-side
in `<script is:inline>` reading `data-end`, like the monthly fishing conclusion: render both states and toggle on
`Date.now()`. With JS off, the state of the build date is shown; once the deadline has passed, the Buy button must
not show (if the next rebuild is late, the client-side check still hides it).

## 2. Phase 1 (ship now): the guide's last weekend
- `GuidePromo.astro` (banner/card/strip) and `/guide`: «آخر فرصة لشراء الدليل: نوقف بيعه ليلة الأحد لنطوّره» + a
  countdown «ينتهي خلال 2 يوم 05:12:40» to `GUIDE_END`; price 2.99$; the Buy button as now. **No code, no strike-through price.**
- Remove any WELCOME25 mention from the site, if there is one.
- **Never reset or extend the countdown.**

## 3. Phase 2 (automatic at Mon 9 Nov 00:00): the guide is on pause
- `/guide` stays online (it has search traffic, so don't 404 it) but becomes: «أوقفنا بيع الدليل لنطوّره، وتعود طبعة ثانية أفضل.
  سجّل لتعرف أولاً» with a sign-up (`product=guide-2nd-edition`), what's inside (short), the free cheat sheet download,
  and a «تقويم 2027 قادم» card with its own sign-up (`product=tide-calendar-2027`). No date or price for the 2nd edition.
  Set the `Offer` structured data `availability` to `OutOfStock` (or remove it).
- Keep the guide's content and components in the code behind a switch (`GUIDE_ON_SALE` in `campaign.ts`), so the 2nd
  edition relaunch is a config change plus new content, not a rebuild of the page.
- `/guide/thanks` stays (late buyers who paid before 23:59 land there).
- Every other guide CTA (homepage, port pages, country pages, articles, header/footer, `llms.txt`) is removed or replaced by the calendar teaser.
  Grep for `GUIDE`, `GuidePromo`, `buyUrl(` and `/guide`.
- The owner deactivates the guide Payment Link in Stripe at the same time. **Note:** the current `STRIPE_LINK` is
  "shared by every 2.99 product" and its confirmation page delivers the guide, so the calendar must **not** reuse it.

## 4. Phase 4: `/calendar` page (waitlist mode)
New page `src/pages/calendar/index.astro`, Arabic, in the sitemap, `llms.txt` updated.
- Hero: «تقويم الصيد والمد والجزر 2027 لميناءك», subtitle «سنة كاملة، يوماً بيوم، في ملف واحد».
- What's inside (from `products/tide-calendar-2027/README.md`, 19 pages): each day's high/low tides (time + cm), tide
  coefficient, moon, sunrise/sunset, the two major periods, Hijri date, 1–5 rating, ✦ when a high tide falls at sunrise or
  sunset; year at a glance; best 12 days; the port's 10 fish; bans and seasons; catch log.
- Preview images: `products/tide-calendar-2027/dist/previews/*.png` → `public/calendar/` (webp, resized). **Images only, never the PDFs.**
- **Port selector** (all ports from `places_index.json`, grouped by country with `Flag.astro`), reading `?port=<id>`. For the
  chosen port, show its real 2027 headline numbers (largest range + date, number of 5/5 days, best month), computed at
  build time with the site engine, as on page 2 of the PDF (`build-data.mjs`).
- **Sign-up** (reuse `SignupForm.astro`): email + port + hidden `product=tide-calendar-2027` + `utm_*` from the URL.
  Text: «سجّل، ويصلك سعر الإطلاق قبل الجميع بيوم». Update the Apps Script in `tools/signup-sheet/` to store
  product, port, utm_source, utm_content, and document it.
- Optional lead magnet (recommended): after sign-up, «حمّل صفحة يناير 2027 لميناءك مجاناً» → `public/calendar/january/<id>.webp`
  (one month per port, fine to publish).

## 5. Phase 5: `/calendar` sales mode
- `src/lib/shop.ts`: add `CALENDAR_LAUNCH_LINK` and `CALENDAR_LINK` (env `PUBLIC_STRIPE_CALENDAR_LAUNCH_URL`,
  `PUBLIC_STRIPE_CALENDAR_URL`). Before `CAL.launchPriceEnd` the Buy button uses the launch link and shows
  ~~full price~~ launch price; afterwards, the full-price link (client-side switch at the exact minute). `client_reference_id`
  = `tide-calendar-2027-<portId>` (letters, digits, `-`, `_` only), so Stripe shows which port sold. Empty link → «قريباً».
- Delivery = the Stripe confirmation page (a link to the folder of all port PDFs; text in
  `products/tide-calendar-2027/stripe-confirmation.txt`). Add `/calendar/thanks` (noindex) as the after-payment redirect:
  "open the folder link on the confirmation page, find your port by its English name, save the PDF", plus contact for help.
- `?early=1`: shows sales mode before `CAL.launch` (render both states, switch client-side).
- Countdown banner «سعر الإطلاق ينتهي ليلة البدر» to `CAL.launchPriceEnd` (reuse the phase 1 countdown component, parameterised).
- Copy rule: «63 ميناءً عربياً», never "65 Arab ports".

## 6. Entry points across the site (phase 4 on)
- Port pages: a card under the fishing rating: «تقويم 2027 لـ{port name}: كل أيام السنة في ملف واحد» → `/calendar?port=<id>`.
  Country pages: the same, listing their ports.
- Homepage strip, header and footer: «تقويم 2027» where the guide link was.
- Optional: a «10,000 متابع على إنستغرام 🎉 شكراً» line in the footer once the owner confirms 10K.

## 7. Measurement
- Carry `utm_*` from the landing URL into the sign-up form. Don't put utm in `client_reference_id` (only letters, digits, `-`, `_`,
  max 200 chars): record it in analytics.
- Vercel Analytics custom events (and GA when `PUBLIC_GA_ID` is set): `buy_click` {product, port, phase}, `signup` {product, port}, `port_select` {port}.

## 8. Checklist (owner does the Stripe parts)
- [ ] Thu 5 Nov: phase 1 live (countdown), with phase 2 built in and switching itself on at Mon 9 Nov 00:00 UTC+3
- [ ] Sun 8 Nov 23:59: owner deactivates the guide Payment Link
- [ ] Wed 11 Nov: poll result → set `CAL.price` / `CAL.launchPrice`; owner creates two Payment Links (launch + full price), both redirecting to `/calendar/thanks`
- [ ] Fix `products/tide-calendar-2027/stripe-description.txt` («65 ميناءً عربياً» → 63)
- [ ] Fri 13 Nov: /calendar waitlist mode live; owner sets the bio link to /calendar
- [ ] Thu 19 Nov: sales mode via `?early=1`; email the waitlist and the guide buyers
- [ ] Fri 20 Nov: public sales mode + launch-price countdown
- [ ] Wed 25 Nov: full-price link (automatic); evergreen CTAs remain
- [ ] Each step: `npm run build` passes, `docs/` refreshed, build number bumped
