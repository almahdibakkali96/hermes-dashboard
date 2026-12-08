// Series "ساعة الصيد هذا الأسبوع": writes one Reel for a city and a week, from the site engine.
//   npx -y -p node@22 node brand/series/golden-hour/make.mjs casablanca 2026-11-23
// Writes brand/src/gh-<id>-<date>.html (+ .voice.txt with 3 hook variants) and brand/video/gh-<id>-<date>-caption.txt.
// Then, for each hook N you want to test:
//   HOOK=N FIRST_LEAD=0.15 VOICE_SPEED=1.15 VOICE_MODEL=eleven_v3 VOICE_LANG=ar node brand/voiceover.mjs gh-<id>-<date>
//   HOOK=N node brand/render-video.mjs gh-<id>-<date>
// Needs a shore photo in photos/<id>/ (tools/commons-get.mjs records the credit) and an entry in photos.json.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { weekPlan } from './data.mjs';
import { applyLexicon, bare } from '../../tools/tashkeel.mjs';

const here = dirname(fileURLToPath(import.meta.url)), brand = resolve(here, '../..');
const [id = 'casablanca', start = '2026-11-23'] = process.argv.slice(2);
const plan = weekPlan(id, start), pick = plan.pick, b = pick.best;
const photos = JSON.parse(readFileSync(resolve(here, 'photos.json'), 'utf8'));
const ph = photos[id]; if (!ph) throw new Error(`add a photo for ${id} to photos.json`);
const credits = JSON.parse(readFileSync(resolve(here, 'photos', id, 'credits.json'), 'utf8'))[ph.file];

// ---- Arabic words (fully voweled, waqf endings) ----
const ORD = ['', 'الْوَاحِدَة', 'الثَّانِيَة', 'الثَّالِثَة', 'الرَّابِعَة', 'الْخَامِسَة', 'السَّادِسَة', 'السَّابِعَة', 'الثَّامِنَة', 'التَّاسِعَة', 'الْعَاشِرَة', 'الْحَادِيَةَ عَشْرَة', 'الثَّانِيَةَ عَشْرَة'];
const WD = ['الْأَحَد', 'الِاثْنَيْن', 'الثُّلَاثَاء', 'الْأَرْبِعَاء', 'الْخَمِيس', 'الْجُمُعَة', 'السَّبْت'];
const WD_SHORT = ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];
const WD_SCREEN = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const NUM = ['', 'وَاحِد', 'اثْنَان', 'ثَلَاثَة', 'أَرْبَعَة', 'خَمْسَة'];
const period = H => H >= 4 && H < 6 ? 'فَجْراً' : H < 12 && H >= 6 ? 'صَبَاحاً' : H >= 12 && H < 15 ? 'ظُهْراً' : H >= 15 && H < 18 ? 'عَصْراً' : H >= 18 && H < 21 ? 'مَسَاءً' : 'لَيْلاً';
const MIN = { 0: '', 5: ' وَخَمْسُ دَقَائِق', 10: ' وَعَشْرُ دَقَائِق', 15: ' وَالرُّبْع', 20: ' وَالثُّلُث', 25: ' وَالنِّصْفُ إِلَّا خَمْسَ دَقَائِق', 30: ' وَالنِّصْف', 35: ' وَالنِّصْفُ وَخَمْسُ دَقَائِق' };
const LESS = { 40: ' إِلَّا ثُلُثاً', 45: ' إِلَّا رُبْعاً', 50: ' إِلَّا عَشْرَ دَقَائِق', 55: ' إِلَّا خَمْسَ دَقَائِق' };
function timeWords(hhmm) {
  let H = +hhmm.slice(0, 2), m = Math.round(+hhmm.slice(3, 5) / 5) * 5;
  if (m === 60) { H = (H + 1) % 24; m = 0; }
  const spokenH = m >= 40 ? (H + 1) % 24 : H, h12 = spokenH % 12 || 12;
  return { words: ORD[h12] + (m >= 40 ? LESS[m] : MIN[m]), period: period(spokenH) };
}
const hrs = s => +s.slice(0, 2) + +s.slice(3, 5) / 60;
const within = (t, a, z) => { const x = hrs(t), p = hrs(a), q = hrs(z); return p <= q ? x >= p && x <= q : x >= p || x <= q; };

const cityScreen = ph.screenName || plan.name.replace(/\s*\(.*\)\s*/, '');
const cityV = applyLexicon(ph.voiceName || cityScreen);
const t1 = timeWords(b.start), t2 = timeWords(b.end);
const when = `مِنَ ${t1.words}${t1.period === t2.period ? '' : ' ' + t1.period} إِلَى ${t2.words} ${t2.period}`;

// reasons, most important first, at most 3
const reasons = [];
if (b.high) reasons.push(within(b.high.t, b.start, b.end)
  ? { icon: 'tide', v: 'الْمَدُّ الْعَالِي فِي وَسَطِهَا', s: 'المد العالي في وسطها', value: b.high.t }
  : { icon: 'tide', v: 'وَتَبْدَأُ قُرْبَ الْمَدِّ الْعَالِي', s: 'قرب المد العالي', value: b.high.t });
if (b.sunrise) reasons.push({ icon: 'sun', v: 'وَالشَّمْسُ تُشْرِقُ مَعَهَا', s: 'الشمس تشرق معها', value: pick.sunrise });
if (b.sunset) reasons.push({ icon: 'sun', v: 'وَالشَّمْسُ تَغْرُبُ مَعَهَا', s: 'الشمس تغرب معها', value: pick.sunset });
if (pick.moonAge >= 13 && pick.moonAge <= 16.5) reasons.push({ icon: 'moon', v: 'وَالْقَمَرُ بَدْر', s: 'القمر بدر' });
if (pick.moonAge <= 1.5 || pick.moonAge >= 28) reasons.push({ icon: 'newmoon', v: 'وَالْقَمَرُ مُحَاق', s: 'القمر محاق' });
reasons.push({ icon: 'star', v: `وَتَقْيِيمُ الْيَوْمِ ${NUM[pick.rating]} مِنْ خَمْسَة`, s: 'تقييم اليوم', value: `${pick.rating}/5` });
const R = reasons.slice(0, 3);
const reasonVoice = R.map((r, j) => j === 0 ? r.v.replace(/^وَ/, '') : r.v).join('، ') + '.';

// the window is a major (2 h) or minor (1 h) solunar period: say which
const oneHour = hrs(b.end) - hrs(b.start) < 1.5;
const durV = oneHour ? 'سَاعَةً وَاحِدَة' : 'سَاعَتَيْن', durBestV = oneHour ? 'أَفْضَلُ سَاعَةٍ' : 'أَفْضَلُ سَاعَتَيْنِ';
const durS = oneHour ? 'ساعة واحدة' : 'ساعتين';
const fives = plan.days.filter(d => d.rating === 5).length, top = Math.max(...plan.days.map(d => d.rating));
const hooksV = [
  `فِي ${cityV}، لَا تَصْطَدِ الْأُسْبُوعَ كُلَّه… اصْطَدْ ${durV}.`,
  `${durBestV} لِلصَّيْدِ فِي ${cityV} هَذَا الْأُسْبُوع.`,
  `يَا صَيَّادِي ${cityV}… هَذِهِ سَاعَتُكُم.`,
];
const voice = [
  hooksV.join(' || '),
  `يَوْمَ ${WD[pick.weekday]}، ${when}.`,
  reasonVoice,
  'وَهَذَا أُسْبُوعُكَ كُلُّه، يَوْماً بِيَوْم.',
  `أَرْسِلْهَا لِصَاحِبِكَ الَّذِي يَصْطَادُ فِي ${cityV}.`,
];

// subtitles: the voice lines without shakl, cut at punctuation into short chunks
const chunks = s => {
  const parts = bare(s).split(/(?<=[،…:.؟])\s*/).filter(Boolean), out = [];
  for (const p of parts) { if (out.length && (out[out.length - 1] + ' ' + p).length <= 30) out[out.length - 1] += ' ' + p; else out.push(p); }
  return out;
};
const [y, m, d] = pick.date.split('-').map(Number);
const data = {
  design: [0, 2.4, 6.4, 12.0, 16.0, 19.5],
  city: cityScreen,
  hooks: ['لا تصطد <span class="t">الأسبوع كله</span>', `أفضل <span class="t">${oneHour ? 'ساعة' : 'ساعتين'}</span> للصيد`, 'هذه <span class="t">ساعتكم</span>'],
  day: { weekday: WD_SCREEN[pick.weekday], date: `<span class="k">${d}</span> ${MONTHS[m - 1]}`, start: b.start, end: b.end, h0: hrs(b.start), h1: hrs(b.end) },
  reasons: R.map(r => ({ icon: r.icon, text: r.s, value: r.value || '' })),
  weekHead: `أسبوعك في <span style="color:#5eead4">${cityScreen}</span>`,
  week: plan.days.map(dd => ({ short: WD_SHORT[dd.weekday], dnum: +dd.date.slice(8), rating: dd.rating, pick: dd.date === pick.date })),
  weekNote: fives ? `${fives === 1 ? 'يوم واحد' : fives === 2 ? 'يومان' : `<span class="t k">${fives}</span> ${fives <= 10 ? 'أيام' : 'يوماً'}`} بتقييم <span class="t k">5/5</span>` : `أفضل تقييم هذا الأسبوع: <span class="t k">${top}/5</span>`,
  ask: `أرسلها لصاحبك الذي يصطاد في <span class="t">${cityScreen}</span>`,
  url: `arabtides.com/ports/${id}`,
  credit: `Photo: ${credits.author} · ${credits.license} · Wikimedia Commons`,
  photo: { src: `../series/golden-hour/photos/${id}/${ph.bg || ph.file}`, focusX: ph.focusX ?? 0.5 },
  subs: [hooksV.map(chunks), ...voice.slice(1).map(chunks)],
};

// a 2000 px tall copy of the photo keeps every frame light
const bgOut = resolve(here, 'photos', id, 'bg.jpg');
if (!existsSync(bgOut)) execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', resolve(here, 'photos', id, ph.file), '-vf', 'scale=-2:2000', '-q:v', '3', bgOut]);
data.photo.src = `../series/golden-hour/photos/${id}/bg.jpg`;

const name = `gh-${id}-${start}`;
const html = readFileSync(resolve(here, 'template.html'), 'utf8').replace('/*DATA*/', JSON.stringify(data).replace(/</g, '\\u003c'));
writeFileSync(resolve(brand, 'src', `${name}.html`), html);
writeFileSync(resolve(brand, 'src', `${name}.voice.txt`), voice.join('\n') + '\n');
const caption = [
  `في ${cityScreen}، لا تصطد الأسبوع كله… اصطد ${durS} 🎣`,
  '',
  `📍 ${WD_SCREEN[pick.weekday]} ${d} ${MONTHS[m - 1]}، من ${b.start} إلى ${b.end}.`,
  `لماذا؟ ${R.map(r => r.s + (r.value ? ' (' + r.value + ')' : '')).join('، ')}.`,
  '',
  `تقييم كل يوم من الأسبوع في الفيديو، ومواعيد المد والجزر لكل يوم على arabtides.com/ports/${id}`,
  '',
  `📤 أرسلها لصاحبك الذي يصطاد في ${cityScreen}.`,
  '',
  `صورة الخلفية: ${credits.author}، ${credits.license}، ويكيميديا كومنز.`,
  '',
  `#صيد_السمك #المد_والجزر #${cityScreen.replace(/\s+/g, '_')}`,
].join('\n');
writeFileSync(resolve(brand, 'video', `${name}-caption.txt`), caption + '\n');
console.log(JSON.stringify({ name, pick: { date: pick.date, start: b.start, end: b.end, rating: pick.rating }, voice }, null, 1));
