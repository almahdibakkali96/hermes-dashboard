// "Golden hour of the week" for one port: 7 days rated like the port page, each day's best fishing window
// (the solunar period scored as in brand/forecast-data.mjs), and the single best window of the week.
// Run with npx node@22 (current tz data): npx -y -p node@22 node brand/series/golden-hour/data.mjs casablanca 2026-11-23
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dayExtremes, getTimezoneOffset } from '../../../src/lib/tides.ts';
import { moonPhase, sunTimes, moonTimes, solunarPeriods } from '../../../src/lib/astronomy.ts';
// src/lib/fishing.ts imports './tides' without an extension, which Node can't load directly, so its rating
// is copied here unchanged (calcFish + ratingsFrom: moon age score + the day's range against its month's largest).
const moonScoreFromAge = age => {
  const a = ((age % 29.53) + 29.53) % 29.53;
  if (a <= 2 || a >= 28.0) return 3; if (a <= 3.5 || a >= 27.0) return 2; if (a <= 5 || a >= 25.5) return 1;
  if (a >= 13.5 && a <= 16.0) return 3; if (a >= 12.5 && a <= 17.0) return 2; if (a >= 11.5 && a <= 18.0) return 1;
  return 0;
};
const calcFish = (range, age, max) => { const pct = range / (max || 1); return Math.max(1, Math.min(5, 1 + moonScoreFromAge(age) + (pct >= 0.8 ? 2 : pct >= 0.5 ? 1 : 0))); };
const dayRange = (c, date, tz) => {
  const ex = dayExtremes(c, date, tz), hs = ex.filter(e => e.type === 'high'), ls = ex.filter(e => e.type === 'low');
  return hs.length && ls.length ? Math.max(...hs.map(e => e.height)) - Math.min(...ls.map(e => e.height)) : 0;
};
function ratingsFrom(c, start, count, tz) {
  const max = new Map();
  const monthMax = (y, m) => {
    const k = `${y}-${m}`;
    if (!max.has(k)) max.set(k, Math.max(1, ...Array.from({ length: new Date(Date.UTC(y, m + 1, 0)).getUTCDate() }, (_, i) => dayRange(c, new Date(Date.UTC(y, m, i + 1, 12)), tz))));
    return max.get(k);
  };
  return Array.from({ length: count }, (_, i) => {
    const date = new Date(start.getTime() + i * 86400000);
    return { date, rating: calcFish(dayRange(c, date, tz), moonPhase(date).age, monthMax(date.getUTCFullYear(), date.getUTCMonth())) };
  });
}

const here = dirname(fileURLToPath(import.meta.url));
const places = resolve(here, '../../../src/data/places');
const hours = s => Number(s.slice(0, 2)) + Number(s.slice(3, 5)) / 60;
const hhmm = (t, tz) => new Date(t.getTime() + tz * 60000).toISOString().slice(11, 16);
const inP = (h, p, pad = 0) => { const a = hours(p.start) - pad, b = hours(p.end) + pad; return a <= b ? h >= a && h <= b : h >= a || h <= b; };

export function weekPlan(id, startISO) {
  const port = JSON.parse(readFileSync(resolve(places, `${id}.json`), 'utf8'));
  const [y, m, d] = startISO.split('-').map(Number);
  const start = new Date(Date.UTC(y, m - 1, d, 12));
  const tz = getTimezoneOffset(port.timezone, start);
  const ratings = ratingsFrom(port.constituents, start, 7, tz);
  const days = ratings.map(({ date, rating }) => {
    const moon = moonPhase(date);
    const ex = dayExtremes(port.constituents, date, tz).map(e => ({ type: e.type, t: hhmm(e.time, tz), h: Math.round(e.height) }));
    const sun = sunTimes(date, port.lat, port.lon, tz), mt = moonTimes(date, port.lat, port.lon, tz);
    const sol = solunarPeriods(mt.moonrise, mt.moonset, mt.lunarTransit, moon.phase, date);
    const highs = ex.filter(e => e.type === 'high'), twi = [sun.sunrise, sun.sunset].filter(Boolean).map(hours);
    // same window score as forecast-data.mjs: high tide inside, sunrise/sunset inside, sociable hours, major period
    const score = p => (highs.some(h => inP(hours(h.t), p)) ? 3 : highs.some(h => inP(hours(h.t), p, 0.75)) ? 1.5 : 0)
      + (twi.some(h => inP(h, p, 0.5)) ? 2 : 0) + (hours(p.start) >= 5 && hours(p.start) <= 21 ? 1 : 0) + (p.type === 'major' ? 1 : 0);
    const best = [...sol.periods].sort((a, b) => score(b) - score(a))[0];
    const high = best && highs.find(h => inP(hours(h.t), best, 0.75));
    return {
      date: date.toISOString().slice(0, 10), weekday: date.getUTCDay(), rating, moonAge: +moon.age.toFixed(1),
      sunrise: sun.sunrise, sunset: sun.sunset, extremes: ex,
      best: best && { type: best.type, start: best.start, end: best.end, score: score(best), high: high || null,
        sunrise: !!sun.sunrise && inP(hours(sun.sunrise), best, 0.5), sunset: !!sun.sunset && inP(hours(sun.sunset), best, 0.5) },
    };
  });
  // the week's pick: highest rating, then the best window score, then the earlier day
  const pick = days.reduce((a, b) => (b.rating * 10 + (b.best?.score || 0)) > (a.rating * 10 + (a.best?.score || 0)) ? b : a);
  return { id, name: port.name_ar, nameEn: port.name_en || port.name, country: port.country, tz, start: startISO, days, pick };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) console.log(JSON.stringify(weekPlan(process.argv[2] || 'casablanca', process.argv[3] || '2026-11-23'), null, 1));
