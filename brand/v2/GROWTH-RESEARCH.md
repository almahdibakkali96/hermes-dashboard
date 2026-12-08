# ArabTides growth research (2026-11-18)

How ArabTides can grow, based on: the site's own Search Console export (28 days to 7 Nov), the Google autocomplete
scrape in `seo-research-2026-11-05/` (12 Arab countries), tide ranges computed from the site's own constituents,
and web research on tides, fishermen, culture and society. It extends `brand/v2/PLAN.md` and does not repeat it;
where it changes the plan's order, it says so.

> Business document: keep it out of commits (the repo is public), like PLAN.md. Figures from news sites and
> third-party trackers are marked as estimates; check the official source before quoting them in public copy.

---

## 0. The short answer

1. **Sea state («حالة البحر») is the biggest demand the site doesn't serve.** People search «حالة البحر في <city>
   اليوم / غدا» in all 12 countries in the autocomplete data. The demand is heaviest on the coasts where the tide is
   only a few centimetres (Mediterranean, central Red Sea), so on those coasts a tide site alone has little to offer.
   There is now a source that is free for commercial use (ECMWF open data, CC BY 4.0). **Move it ahead of PLAN.md's
   phase B.**
2. **Lean into the culture the competitors can't copy:**
   - the Hijri month: «أفضل أيام الصيد في الشهر الهجري» is a real search, and the "white days" (13–15) are the full-moon spring tides;
   - the traditional seasons (سهيل، الوسم، المربعانية، الصفري، القيظ, all searched in Saudi Arabia and the UAE);
   - tide-based heritage (the Gulf's hadra, Kerkennah's charfia on UNESCO's list, the Imraguen, pearling).
3. **Be the trusted reference.** Fishermen distrust anything that looks like "AI content". Two things fix that:
   - publish a comparison with the official tide books (Saudi Arabia's GEOSA and Bahrain's SLRB both publish yearly tables);
   - add a dated, sourced page of seasonal fishing bans and licences for each country.
4. **French for the Maghreb.** French tide searches already reach the site («marée casablanca», «horaire marée
   casablanca», «marée pêche bizerte/zarzis»). Competing sites in French are generic, so French pages for the Maghreb ports are a cheap second language.
5. **Go where Saudis and Gulf anglers actually are.** In Saudi Arabia:
   - Instagram reaches about 41% of people;
   - Snapchat about 84%, TikTok about 77% and WhatsApp about 93%.

   Post the Reels there too and open a WhatsApp Channel.
6. **Money: charters and clubs before gear.**
   - The UAE alone has 63 charters on FishingBooker, with trips from about US$436.
   - Fishbrain found that app users don't turn into gear shoppers.

   So charter leads and branded calendars for clubs and charters come before any affiliate gear links.

---

## 1. What our own data says

**Search Console, 28 days to 7 Nov:**
- **Totals:** 367 clicks and 25.8K impressions; 94% of impressions are on phones.
- **Top countries by clicks:**

  | Country | Clicks | Impressions |
  |---|---|---|
  | Morocco | 84 | 4.0K |
  | Saudi Arabia | 62 | 2.6K |
  | Tunisia | 35 | 1.8K |
  | Oman | 28 | 1.3K |
  | UAE | 19 | 1.3K |
  | Egypt | 16 | 2.4K |

  Egypt and Kuwait get many impressions but few clicks: 0.66% and 0.7% CTR.

**Queries that point beyond tide times:**
- **French:** «marée casablanca» (61 impressions), «maree peche» (32), «heure / horaire marée casablanca», «marée
  basse agadir», «marée dakhla 2026», «marée pêche tunisie».
- **Fishing, not tides:**
  - «حالة الصيد اليوم», «اوقات الصيد», «جدول الصيد 2026», «توقعات الصيد», «نسبة الصيد اليوم»;
  - «حالة البحر الداخلة للصيد», «حالة البحر المد والجزر اليوم».
- **Fish names in English or French:** «sole / cobia / hamour fish in arabic», and in Morocco «اسم سمك الفرخ
  بالفرنسية» and «اسم سمك السلمون بالدارجة المغربية».
- **Lunar calendar:** «افضل ايام الصيد في الشهر العربي» (position 1, few impressions, but it shows the framing people use).

**Google autocomplete (12 countries, `seo-research-2026-11-05/google-autocomplete-12-countries.json`):**
- **«حالة البحر» is completed with city names everywhere:**
  - Morocco: الحسيمة، طنجة، السعيدية، الدار البيضاء غدا;
  - Tunisia: نابل، المهدية، بنزرت، قليبية، الحمامات;
  - Egypt: مطروح، الإسكندرية، الساحل الشمالي غدا;
  - UAE: every emirate;
  - Kuwait: «حالة البحر الكويت غداً» and «… يوم الجمعة»;
  - Algeria: «حالة البحر جيجل 10 أيام».
- **Friday:** «حالة البحر يوم الجمعة» appears in Saudi Arabia and Kuwait. The weekend is when most people fish.
- **Traditional seasons in Saudi Arabia and the UAE:** «موسم سهيل», «موسم الوسم», «موسم الصفري», «موسم القيظ»,
  and «موسم الصرب في صلالة».
- **Morocco:** «أفضل أيام الصيد من الشاطئ / من القارب / بالقصبة», «أفضل أيام الصيد في الشهر الهجري», «المد والجزر
  بالفرنسية» and «المد والجزر تعريف» (students).

**What it means:** people don't only want tide times. They want to know whether they can go out today or on Friday,
and where. Tides, sea state, fishing rating and the weekend belong on one page.

---

## 2. Tides: where they matter and where they don't

The largest daily range in a year, computed from the site's own EOT20 constituents. These are rough figures: no
nodal corrections, and the mean sea level is ignored.

| Coast | Port (largest daily range in a year) | What visitors need most |
|---|---|---|
| Northern Gulf | Kuwait ~4.5 m, Dammam ~2.7 m | **Tide times** + safety (flats flood fast) |
| Atlantic Morocco | Casablanca ~3.7 m, Agadir ~3.5 m, Dakhla ~2.5 m, Tangier ~2.2 m | **Tide times**, coefficient, low-tide gathering, kite/surf windows |
| Oman / Gulf of Aden | Muscat ~3.3 m, Aden ~2.8 m, Salalah ~2 m | Tide + monsoon sea state (Khareef) |
| Lower Gulf | Dubai ~2.3 m, Manama ~2.2 m, Doha ~2.1 m (**mixed, mostly diurnal**: often one high a day) | Tide + "why only one tide today?" |
| Gulf of Suez / Gulf of Gabès | Suez ~2 m, Gabès ~2.2 m (the Med's largest; [Copernicus OS 2025](https://os.copernicus.org/articles/21/2643/2025/), [Wikipedia](https://en.wikipedia.org/wiki/Gulf_of_Gab%C3%A8s)) | Tide times |
| Central Red Sea | Jeddah ~0.36 m, Port Sudan ~0.19 m (the M2 amphidrome lies between them; [Red Sea model study](https://file.scirp.org/Html/3-1470181_55174.htm)) | **Sea state, wind, solunar**: the tide is a few cm |
| Mediterranean (Egypt, Libya, Algeria, North Tunisia, Levant, Moroccan Med) | Alexandria ~0.35 m, Tunis ~0.36 m, Algiers ~0.18 m, Martil ~0.9 m | **Sea state, wind, solunar** |

**Product consequence:** the site has three kinds of coast, and the port page should lead with what matters on each.
- **Big tides:** lead with the tide.
- **Small tides:** lead with «حالة البحر» and the fishing hours, and keep the tide below them.
- **Diurnal Gulf:** explain the "one tide a day" days. It's a natural article and Reel: «لماذا يأتي المد مرة واحدة في الدوحة أحياناً؟».

This matches the autocomplete data: the «حالة البحر» demand is strongest exactly on the small-tide coasts (Tunisia,
Egypt's north coast, Algeria, Morocco's Mediterranean side).

---

## 3. Fishermen and the other people at the shore

ArabTides serves more groups than "fishermen". Each group needs something different:

| Group | Size (best available, mostly estimates) | Needs | What ArabTides can give |
|---|---|---|---|
| **Small-scale professionals** | Morocco: 16,993 small boats, ~60,000 jobs at sea ([Atalayar 2025](https://www.atalayar.com/en/articulo/economy-and-business/morocco-breaks-records-and-reinforces-the-competitiveness-of-its-fishing-sector/20250212110000211082.html)). Oman, Al Wusta alone: 4,670+ registered fishermen ([Oman Observer](https://www.omanobserver.om/ampArticle/1155346)). Yemen: 60–70K ([World Bank](https://documents1.worldbank.org/curated/en/603351468168235834/pdf/404440YE0Fisheries01PUBLIC1.pdf), older). Small-scale fishing is 80–90% of Middle East landings ([FAO](https://sfcs.fao.org/neareast/main-topics/regional-priorities/rp3/sustainable-fisheries-management-and-aquaculture-development/fisheries/en)) | Sea state, seasons and bans, prices | Sea state, ban calendar, WhatsApp updates |
| **Recreational anglers** | Licensed in several countries: Abu Dhabi AED 30 a week or AED 120 a year via TAMM ([The National 2023](https://www.thenationalnews.com/uae/government/2023/06/13/abu-dhabi-introduces-new-rules-for-recreational-fishing)); Egypt 150 EGP a year at 44 offices ([Egypt Telegraph](https://www.egypttelegraph.com/article/219001/)); Saudi rod licence reportedly via the Naama portal (unverified travel guide) | When to go, where, what bait, the rules | The core site + a rules and licence hub |
| **Shore and corniche anglers** | Alexandria's corniche (access disputes with cafés, [ARIJ](https://arij.net/investigations/beach-privatization-Egypt/en/alexandria-beaches.html)), Moroccan rock fishing («بالقصبة») | Best hours, sea state, safety on rocks | Fishing rating, sea state, spring-tide warnings |
| **Women shellfish gatherers** | About 10,000 on the Moroccan coast, working at low tide, at risk from rising water ([UN Women](https://www.unwomen.org/en/news-stories/feature-story/2022/03/in-morocco-fisherwomen-adopt-new-climate-resilient-practices)) | Low-tide windows, safety | Low-tide times + coefficient; a story worth telling (with care) |
| **Beach families and swimmers** | Morocco: 14,040 drowning or near-drowning incidents between 1 May and 15 Jul 2025, and 3,315 seasonal lifeguards ([Morocco World News](https://www.moroccoworldnews.com/2025/08/238166/moroccos-summer-beaches-see-14040-drowning-cases-in-two-months/), [Bladi](https://en.bladi.net/morocco-boosts-beach-safety-300-lifeguards-and-equipment-summer-season,94088.html)) | Is the sea calm today; tide safety | Summer safety box, sea state |
| **Kite and surf** | Dakhla's lagoon: flat water at low tide, bigger tides at new and full moon, season Apr–Sep ([sun-trails](https://www.sun-trails.com/morocco-travel-experiences/dakhla-morocco-kitesurfing)) | Low-tide windows + wind | Tide + wind (needs the sea-state layer); mostly French and English speakers |
| **Charter customers (Gulf)** | 63 UAE charters on FishingBooker, 27 in Dubai, trips from ~US$436, 25% deposit ([FishingBooker UAE](https://fishingbooker.com/destinations/country/ae)) | Best day to book | Best-days lists → charter leads (revenue) |
| **Students** | «المد والجزر تعريف» in autocomplete | A clear explanation | One very good explainer page with diagrams |
| **Gulf fishing crews** | Largely migrant workers from South Asia ([Migrant-Rights](https://www.migrant-rights.org/wp-content/uploads/2021/01/Fishermen-White-Paper_Arabic_Hyperlinks-1.pdf)) | Sea state, in their languages | Later, maybe: not an Arabic-brand priority |

---

## 4. Culture and heritage: what competitors can't copy

Tide sites like tide-forecast.com, tidesatlas, windfinder and tides4fishing all do tide times. None of them speaks
the region's own language about the sea. These traditions are tied to the tide or the moon, and each one is an
article, a Reel and sometimes a feature:

### Traditions built on the tide
- **الحضرة / الحضور (Gulf):** a V-shaped fixed trap on the shallows. Fish enter on the flood and are left on the ebb. Kuwait
  had 570 licensed hadras until a 2005 decision removed them (about 10 remain). Local researchers say they once helped
  mark Kuwait's northern border at Khor Abdullah ([Al-Rai](https://www.alraimedia.com/article/1553549), [Al-Madina](https://www.al-madina.com/article/674182)).
- **الشرفية (Kerkennah, Tunisia):** a palm-frond barrier that catches fish on the ebb, used only from the autumn equinox
  to June. **On UNESCO's Intangible Heritage list since 2020** ([UNESCO](https://ich.unesco.org/en/RL/01566)).
  Tunisia is our #3 country, and Kerkennah sits next to Sfax and Gabès, where the Med's largest tides are.
- **إمراقن (Banc d'Arguin, Mauritania):** the "people who fish walking in the sea". They waded out and called
  Atlantic humpback dolphins, which drove mullet into their nets. The practice is now rare ([Wikipedia](https://wiki.krisyotam.com/content/wikipedia_en_all_nopic_2026-03/Imraguen)).
- **Shellfish gathering at low tide (Morocco):** see section 3.
- **Pearling (Bahrain):** "Pearling, Testimony of an Island Economy", UNESCO World Heritage since 2012: three oyster
  beds and 17 buildings in Muharraq ([UNESCO](https://whc.unesco.org/en/list/1364)).

### Knowledge systems
- **Abu Ma'shar al-Balkhi (9th century):** chapters 4–8 of the third treatise of *al-Madkhal al-Kabir* argue that the
  moon causes the tide, list factors for strong and weak tides, and rebut those who disagreed. The work influenced
  medieval Europe ([Arabic text, Würzburg corpus](https://www.arabic-latin-corpus.philosophie.uni-wuerzburg.de/text/Albu_Intro_ar.index.xhtml),
  [Safahat](https://www.safahat.org/books/51419736/0.4/)). It's a strong trust Reel: «قبل نيوتن بثمانية قرون، كتب
  أبو معشر أن القمر علة المد». Keep the wording careful: «من أوائل من…», not «أول من».
- **Ahmad ibn Majid:** the navigator from Julfar. His *al-Fawa'id* is the key Arab text on sailing by the stars
  ([Al Jazeera 2025](https://www.aljazeera.net/culture/2025/9/28/أحمد-بن-ماجد-أسد-البحار-الذي-صنع-تاريخ)).
- **حساب الدرور (Oman and the UAE):**
  - the year is split into 36 "durur" of 10 days;
  - fishermen start counting in early or mid-September, about 15 days after Suhail rises;
  - it was used to judge fishing seasons and the sea ([Oman Daily](https://www.omandaily.om/ampArticle/1188598)).
- **The Suhail year and the anwa':**
  - سهيل rises about 24 Aug and starts الصفري;
  - الوسم starts in mid-October and lasts ~50 days;
  - المربعانية starts about 7 Dec and lasts ~40 days ([hijri-calendars](https://hijri-calendars.com/blog/saudi-seasons-anwaa-guide-2026), [ArabiaWeather](https://www.arabiaweather.com/ar/content/%D8%B1%D8%B2%D9%86%D8%A7%D9%85%D8%A9-%D8%A7%D9%84%D9%85%D9%88%D8%A7%D8%B3%D9%85-%D9%88%D8%A7%D9%84%D9%81%D8%B5%D9%88%D9%84-%D8%B9%D9%86%D8%AF-%D8%A7%D9%84%D8%B9%D8%B1%D8%A8-%D9%88%D8%A7%D9%84%D9%82%D8%A8%D8%A7%D8%A6%D9%84-%D8%A7%D9%84%D8%A8%D8%AF%D9%88%D9%8A%D8%A9), [Al-Ain](https://al-ain.com/article/suhail-season-temperature-refraction)).
  - These names are searched (section 1).

### The lunar month and spring tides
- **How it works:** a Hijri month starts at the new crescent. So the spring tides fall around days 1–3 and 14–17 of
  every Hijri month (allow a 1–2 day lag after new and full moon). The neap tides fall around days 7–8 and 21–23.
- **The white days:** «الأيام البيض» (13–15), the days many people fast, are full-moon days. Spring tides follow them.
  This is a respectful, factual link between the calendar people already live by and the tide.
- **The Hareed festival (Farasan, Jazan):**
  - parrotfish arrive in the shallows once a year, late March to May;
  - locals expect them after sunset on the 15th of the lunar month, i.e. at the full moon;
  - first seen ~17 Apr in 2022 and ~2 May in 2024 ([Sabq](https://sabq.org/article/waLzWOM), [Okaz](https://www.okaz.com.sa/ampArticle/2192666)).

### Tournaments and festivals (partners and dates for content)
- **Al Dhafra Grand Kingfish Championship (Abu Dhabi):** the final was 11–13 Apr 2024, and there is a kingfish season
  around it ([Abu Dhabi Media Office](https://www.mediaoffice.abudhabi/ar/sport/under-the-patronage-hamdan-bin-zayed-final-leg-of-5th-al-dhafra-grand-kingfish-championship-to-take-place-from-11-13-april-2024/),
  [WAM](https://www.wam.ae/ar/article/b2frff0-انطلاق-المرحلة-الختامية-بطولة-الظفرة-لصيد-الكنعد)).
- **Others:** Abu Dhabi Marine Sports Club kingfish rounds, Hurghada sport fishing at the Marine Sports Club, and the Hareed festival.

---

## 5. Society: rules, safety, platforms, language

### Seasonal bans and openings (verify every year: dates move by decision)
| Country | Rule | Source |
|---|---|---|
| UAE | No catching or selling صافي and شعري, 1 Mar – 30 Apr (Decision 501/2015) | [Gulf News](https://gulfnews.com/uae/shari-and-safi-fishing-ban-implemented-during-march-and-april-in-abu-dhabi-1.70261361), [Khaleej Times](https://www.khaleejtimes.com/uae/why-2-fish-varieties-are-banned-in-uae-from-next-month) |
| Kuwait | زبيدي (pomfret) 45-day ban, about 1 Jun – 15 Jul. Shrimp: ~7-month ban, opens 1 Aug in the EEZ and 1 Sep in territorial waters | [Arab Times](https://arabtimesonline.com/news/fishing-zubaidi-banned-for-45-days-in-kuwaiti-territorial-waters), [Kuwait Times](https://kuwaittimes.com/shrimping-season-in-intl-waters-starts-today-after-seven-month-ban/) |
| Oman | Kingfish season 15 Aug – 15 Oct (2014 decision; check it's current). Abalone (صفيلح): 10 fishing days in 2024, 2,475 licences. Shrimp: season and ban until Aug 2026 | [Oman Daily](https://www.omandaily.om/ampArticle/1173008), [Oman Observer](https://www.omanobserver.om/ampArticle/1180116) |
| Morocco | Octopus "repos biologique", changed by decision each year (spring and autumn rests are common) | [Tridge](https://www.tridge.com/news/the-moroccan-octopus-fishing-season-will-res-gzizbe), [SNRT](https://snrtnews.com/fr/article/flambee-des-prix-du-poisson-au-maroc-vers-une-detente-apres-la-fin-du-repos-biologique) |
| Saudi Arabia | Daily catch limits, minimum sizes and a seasonal calendar from MEWA | [KAUST guidelines](https://hse.kaust.edu.sa/safety/community-safety/recreation-safety/recreational-safety-guidelines/fishing-guidelines) |

The site already has a kanad article about its ban season. A per-country hub would turn this into a recurring
traffic source: «متى ينتهي منع صيد الصافي؟», «موسم صيد الروبيان 2027», «متى يفتح صيد الزبيدي».

### Safety
- **Morocco:** 14,040 drowning or near-drowning incidents in 2.5 months of summer 2025 (DGPC). Casablanca banned
  swimming near the Hassan II Mosque ([Bladi](https://en.bladi.net/casablanca-bans-swimming-near-hassan-mosque-prevent-drownings,109110.html)).
- **UAE:** a car was swallowed by the rising tide at Ghantoot in May 2025
  ([The National](https://www.thenationalnews.com/news/uae/2025/05/01/uae-rescue-team-recovers-submerged-suv-from-sea-after-tide-pulls-it-underwater)).
  Ras Al Khaimah police asked people to watch the tides when fishing or swimming
  ([Gulf News](https://gulfnews.com/uae/emergencies/uae-residents-rescue-3-youth-stranded-in-rough-seas-off-ras-al-khaimah-1.104693377)).
- **What it means for us:** a public-good angle that earns links and press, especially in Moroccan summers and around
  Gulf spring tides. The site already has the rule-of-twelfths article. What's missing is a **daily** warning on the
  port page.

### Platforms
- **Saudi Internet 2025 report:** WhatsApp ~93%, Snapchat ~84%, TikTok ~77%, YouTube ~76%, Instagram ~41%
  ([Al-Watan](https://www.alwatan.com.sa/ampArticle/1183380), [Sahm Capital](https://www.sahmcapital.com/news/content/%D9%88%D8%A7%D8%AA%D8%B3%D8%A7%D8%A8-%D9%88%D9%8A%D9%88%D8%AA%D9%8A%D9%88%D8%A8-%D9%88%D8%B3%D9%86%D8%A7%D8%A8-%D8%B4%D8%A7%D8%AA-%D8%A7%D9%84%D8%AA%D8%B7%D8%A8%D9%8A%D9%82%D8%A7%D8%AA-%D8%A7%D9%84%D8%A3%D9%83%D8%AB%D8%B1-%D8%A7%D8%B3%D8%AA%D8%AE%D8%AF%D8%A7%D9%85%D8%A7%D9%8B-%D9%81%D9%8A-%D8%A7%D9%84%D8%B3%D8%B9%D9%88%D8%AF%D9%8A%D8%A9-2025-05-21)).
  - Ages 10–19 lead on Snapchat (85.9%).
  - Saudi Arabia is our #2 country, and Instagram reaches the fewest people there.
- **WhatsApp Channels:** live across MENA ([Arab News](https://www.arabnews.com/node/2373246/amp)).
- **Arabic YouTube fishing creators exist but are mid-sized:** e.g. the Moroccan "omar peche vlog", about 154K
  subscribers ([vling](https://vling.net/en/channel/UC2bBSfS84kUn-zh7TIwQuvg/channel-info)). That's the right size for
  collaborations.

### Language
- **Arabic's share of web content:** estimates range from 1% to ~5% ([PwC Strategy&](https://www.strategyand.pwc.com/m1/en/industries/culture-and-entertainment/from-roots-to-relevance/from-roots-to-relevance.pdf),
  [MEED](https://www.meed.com/reaching-out-to-arab-users/)). The gap is still ArabTides' reason to exist.
- **The Maghreb also searches in French:**
  - French tide queries already reach us;
  - competitors in French are generic (cabaigne.net, nashaplaneta, tides4fishing) ([cabaigne](https://www.cabaigne.net/afrique/maroc/horaire-marees.html));
  - Moroccans ask for fish names in French and Darija.

---

## 6. Competitors and reference sources

- **Tide-time sites in English and other languages:** tide-forecast.com (ranks for Arabic Casablanca queries),
  tidesatlas (130 Moroccan stations), windfinder, cabaigne.net (French).
  - None of them has native Arabic copy, a fishing rating built for this region, Hijri dates and prayer times, local
    fish names, or culture.
- **tides4fishing / Nautide:**
  - the site has an Arabic option, and the Nautide app lists Arabic among its languages;
  - it's subscription-based: solunar and best-times sections are behind a paywall ([App Store](https://apps.apple.com/app/id1413108902)).
  - This is the closest competitor. ArabTides beats it on Arabic quality, local names and trust, not on features.
- **Sea state:** the national weather services (Saudi NCM, Morocco DGM, EMA Egypt, Kuwait Met) publish «حالة البحر»
  for regions, not for ports. Our per-port page combining tide, sea state and fishing rating is the opening.
- **Official tide books (for validation and trust):**
  - Saudi Arabia's GEOSA runs 12 tide stations (7 on the Red Sea and Gulf of Aqaba, 5 on the Gulf) and publishes a
    yearly tide-table book ([UN-GGIM presentation](https://ggim.un.org/meetings/2022/3rd-WG-MGI/documents/Session%203-Saud%20Al-Ruways.pdf),
    [GEOSA](https://geosa.gov.sa/en/About/NationalProject/MSProjects/Tidestationsproject/Pages/TargetsAndPhases.aspx));
  - Bahrain's SLRB published "Tides and Currents 2026" ([SLRB](https://www.slrb.gov.bh/en/survey-and-land-registration-bureau-issues-the-tides-and-currents-2026-book)).
- **Fishbrain, the global leader:**
  - 13–15M registered users and an estimated $5–10M a year (Similarweb), from a freemium Pro subscription plus ads;
  - its CMO says registered users "did not convert to shoppers at any meaningful rate";
  - users complain about the paywall ([Similarweb](https://www.similarweb.com/company/fishbrain.com), [Sub Club / RevenueCat](https://www.betterlaunch.co/playbooks/episodes/lisa-kennelly-fishbrain), [marlvel](https://marlvel.ai/intel-report/sports/com-fishbrain-app)).
  - **Lesson:** forecasts and alerts are worth paying for at scale; a gear shop isn't.

---

## 7. What to build, in order

New items unless marked "(PLAN.md)". The order is value ÷ effort with today's traffic.

### 7.1 «حالة البحر» on every port page (moved up from PLAN.md phase C)
- **What visitors see:** wave height, period and direction, plus wind speed and direction, for today, tomorrow and
  **Friday**, next to the tide table. Add a one-line verdict:
  - «البحر هادئ: مناسب للصيد من الشاطئ والقوارب الصغيرة»;
  - «موج 1.5–2 م: الصيد من الصخور خطر اليوم».
  - Show the thresholds and a disclaimer.
- **Small-tide coasts** (Med, central Red Sea): put this block **above** the tide chart.
- **Data that is free for commercial use:** ECMWF open data, CC BY 4.0 with attribution. It includes significant wave
  height (swh), wave period and direction, and 10 m wind, at 0.25° ([ECMWF open data](https://ecmwf.int/en/forecasts/datasets/open-data)).
  - Pipeline: a daily GitHub Action (Python plus eccodes) samples the nearest sea cell for each place and writes
    `src/data/sea/latest.json`; the Vercel builds read it.
  - The simpler, paid alternative is an Open-Meteo commercial plan. Ask info@open-meteo.com for the price; it isn't
    published clearly ([Open-Meteo pricing](https://open-meteo.com/en/pricing)).
- **SEO:**
  - titles «المد والجزر وحالة البحر في <port> اليوم»;
  - country hubs «حالة البحر في تونس اليوم» listing every port;
  - FAQ «هل البحر مناسب للصيد يوم الجمعة في <port>؟».
- **It doesn't conflict with the calendar rule:** forecasts only cover a few days, and the year stays the paid product.

### 7.2 The Hijri month and the traditional seasons
- **Page «أفضل أيام الصيد في <الشهر الهجري> <السنة> في <الدولة>»:** current and next Hijri month only (inside the free
  window), from the existing rating engine. Mark «الأيام البيض» and the spring tides that follow them. This answers
  «افضل ايام الصيد في الشهر الهجري / العربي». It also pairs with PLAN.md's monthly pages, so do them together.
- **A line on Gulf, Saudi, Yemeni and Omani port pages:** «نحن في موسم الوسم: اليوم 34 من 52» (سهيل، الصفري، الوسم،
  المربعانية، الشبط…). Add «حساب الدرور» for Oman and the UAE.
  - Use fixed solar dates from published season calendars.
  - Label it as the traditional calendar, and note that dates vary by region.
  - Nobody else has this, and the names are searched.

### 7.3 Trust: accuracy page + rules hub
- **«مقارنة مع الجداول الرسمية»** on /methodology:
  - compare a month of our highs and lows with the GEOSA (Saudi) and SLRB (Bahrain) books, and with NOAA for world places;
  - publish the mean time and height errors, including the ones we lose on.
  - This is the answer to the trust problem from the "Contenu IA" label.
- **«مواسم الصيد والمنع والرخص»: one page per country (UAE, Kuwait, Oman, Saudi Arabia, Bahrain, Qatar, Morocco, Egypt first):**
  - each rule has the species, the dates, the official source link and «آخر تحقق: <date>»;
  - port pages' fish strips show «ممنوع صيده الآن» during a ban (e.g. صافي and شعري in the UAE from 1 Mar).
  - The licence section covers how, where and how much (TAMM in Abu Dhabi, the 44 offices in Egypt, …).
  - Upkeep: one check a year per country, plus news alerts.

### 7.4 Spring-tide safety on port pages
- **Big-range ports, on days the range is in the year's top ~15%:** «مد كبير اليوم: أعلى ماء 18:42، انتبه للصخور
  والممرات التي يغمرها الماء». Link it to the rule-of-twelfths article.
- **Moroccan Atlantic beaches, June–September:** a «سلامة الشاطئ» box (rip currents, flags, lifeguard zones), and a
  Reel series. Pitch it to the Protection Civile and the press as a free public-safety resource; that earns `.ma` links.

### 7.5 Heritage series (articles + Reels)
One article a fortnight. Each ties a tradition to how the tide works and links to a port page:
1. «الحضرة: مصيدة صنعها المد» (Kuwait, Bahrain, Qatif) → Kuwait / Dammam pages
2. «الشرفية في قرقنة: صيد بالجزر على قائمة اليونسكو» → Sfax / Gabès
3. «الأيام البيض والمد الكبير» → every port, the Hijri month page
4. «أبو معشر البلخي: القمر علة المد، قبل نيوتن بثمانية قرون»: trust and authority
5. «الحريد في فرسان: موعد يحدده القمر» (publish in March, before the festival) → Jazan / Farasan
6. «إمراقن: صيادو موريتانيا والدلافين» → Nouakchott / Nouadhibou
7. «حساب الدرور وسهيل: تقويم أهل البحر» → Oman / UAE
8. «جامعات المحار: عمل يحكمه الجزر» (Morocco, written with respect; ideally with a cooperative's voice)
9. «لماذا يأتي المد مرة واحدة في اليوم في الدوحة؟» → Doha / Bahrain

Photos only with open licences and credits, as on the fish pages. This kind of content is what AI Overviews already
cite from the site (the fish pages), and it builds the brand on Instagram.

### 7.6 French for the Maghreb
- **Pages:** `/fr/maree/<port>` for Moroccan, Algerian, Tunisian and Mauritanian places («Marées Casablanca aujourd'hui
  – horaires et coefficient»), with hreflang to the Arabic page. Arabic stays the default and the brand.
- **Start small:** 10 Moroccan ports, then check Search Console after 6 weeks.
- **Fish guide:** add a French name (and Darija where it differs) to each fish in `fish.ts`, on the Arabic pages too.
  Moroccans search «اسم سمك … بالفرنسية».

### 7.7 Distribution
- **Every Reel also goes to TikTok, YouTube Shorts and Snapchat Spotlight** (Snapchat is the addition for Saudi Arabia).
- **WhatsApp Channel (PLAN.md):** split by region (Morocco, Gulf, Egypt and the Levant). Each week: Friday's sea state
  and best hours.
- **Creators:** offer mid-size fishing creators (Morocco, Saudi Arabia, Kuwait) a custom "golden hours" card for their
  trips and a calendar for their port. That gets the brand into their videos.
- **Tournaments and festivals:** give organisers (Al Dhafra kingfish, Abu Dhabi Marine Sports Club, the Hareed festival,
  Hurghada) a free day sheet for the event (tide, sea state, golden hours) with the ArabTides name. That brings links,
  local press and sponsors.

### 7.8 Money: adjustments to PLAN.md section 6
- **Raise charter leads to #2.** One booked UAE trip (~US$436 and up) at 10–15% commission is worth more than a calendar
  sale. Start with Dubai, Abu Dhabi and Muscat, and add the form next to the Friday sea-state line.
- **Branded calendars and day sheets for clubs, charters and marinas:** this goes with the tournament outreach.
- **App premium (PLAN.md #4):** keep it a one-time purchase. Fishbrain's subscription draws complaints, and alerts are
  the real value ("sea calm and an excellent day on Friday").
- **Gear affiliate links:** drop them to the bottom (Fishbrain's commerce lesson).
- **Port sponsorship (PLAN.md #2):** sea state brings daily return visits, which make a «برعاية» card worth more. Price it after 7.1 ships.

---

## 8. A 2027 calendar of moments
Hijri dates are approximate and depend on moon sighting.

| When | Moment | Use it for |
|---|---|---|
| Dec–Feb | Gulf winter season (kingfish, hamour); المربعانية from ~7 Dec | Gulf Reels, charter leads |
| ~8 Feb 2027 | Ramadan 1448 begins (night fishing after tarawih) | «أفضل ساعات الصيد بعد التراويح», prayer + tide |
| ~9 Mar 2027 | Eid al-Fitr | Beach holiday: sea state + safety |
| 1 Mar – 30 Apr | UAE ban on صافي and شعري | Rules hub, "banned now" badges |
| Mar–May | Hareed in Farasan (after the 15th of the lunar month); kingfish championship finals (April) | Heritage article, partnerships |
| ~16 May 2027 | Eid al-Adha | Beach holiday |
| Apr–Sep | Dakhla kite season | French pages, low-tide windows |
| Jun–Sep | Maghreb beach season (drownings); Kuwait zubaidi ban (~1 Jun – 15 Jul); Dhofar Khareef (rough sea) | Safety series, sea state |
| ~24 Aug | سهيل rises → الصفري, the Gulf heat breaks; Kuwait shrimp opens 1 Aug (EEZ) / 1 Sep | Seasons line, Reels |
| Mid-Oct | الوسم; Gulf fishing season reopens | Seasons line, Gulf push |
| Nov | 2028 calendar launch | Product |

---

## 9. What not to do
- Don't open the full year for free (the Hijri and monthly pages stay inside "this month and next").
- No display ads on port pages or /calendar. No gear shop.
- Don't publish a ban date or licence fee without an official source and a «آخر تحقق» date. A wrong ban date hurts trust more than a missing one.
- Don't overclaim history or religion («من أوائل», not «أول»; the white days are a calendar fact, not a fishing promise).
- Videos still never show Iran. Copy never states a port count for the calendar.

## 10. What to measure
- Search Console: impressions and clicks for «حالة البحر» queries, French pages, and Hijri month pages.
- Returning-visitor share (sea state should raise it), WhatsApp Channel followers, charter leads per month.
- Trust: how often fishermen cite or share the accuracy page and the rules hub (DMs, comments).

## 11. Suggested order (next ~90 days)
1. **Dec:**
   - rules hub for the UAE, Kuwait and Oman (before the UAE ban on 1 Mar);
   - accuracy comparison with GEOSA and SLRB;
   - first two heritage articles (الحضرة, الشرفية).
2. **Jan:**
   - decide the sea-state data source (ECMWF pipeline or an Open-Meteo plan), then ship 7.1;
   - Hijri month pages together with PLAN.md's monthly pages;
   - Snapchat and TikTok cross-posting.
3. **Feb:** Ramadan content, traditional seasons line, French pilot (10 Moroccan ports).
4. **Mar–Apr:** Hareed article and tournament outreach, "banned now" badges live for the UAE ban, charter lead form.
5. **May–Jun:** Moroccan summer safety campaign.
