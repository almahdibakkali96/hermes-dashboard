// Fishing forecast for every port on one day, rated exactly like the port pages (src/pages/ports/[id].astro).
// Usage:  npx -y -p node@22 node brand/forecast-data.mjs 2026-10-28 [out.json|out.js]
// Run with npx node@22: older local Node has stale tz data (Morocco on UTC+1).
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { dayExtremes, getTimezoneOffset } from '../src/lib/tides.ts';
import { moonPhase, sunTimes, moonTimes, solunarPeriods } from '../src/lib/astronomy.ts';

const here = dirname(fileURLToPath(import.meta.url));
const places = resolve(here, '../src/data/places');
const [y, m, d] = (process.argv[2] || new Date().toISOString().slice(0, 10)).split('-').map(Number);
const day = new Date(Date.UTC(y, m - 1, d, 12));
const index = JSON.parse(readFileSync(resolve(places, 'places_index.json'), 'utf8'));

// Same rating as the port pages
const moonScoreFromAge = age => {
  const a = ((age % 29.53) + 29.53) % 29.53;
  if (a <= 2 || a >= 28.0) return 3;
  if (a <= 3.5 || a >= 27.0) return 2;
  if (a <= 5 || a >= 25.5) return 1;
  if (a >= 13.5 && a <= 16.0) return 3;
  if (a >= 12.5 && a <= 17.0) return 2;
  if (a >= 11.5 && a <= 18.0) return 1;
  return 0;
};
const dayRange = (c, date, tz) => {
  const ex = dayExtremes(c, date, tz);
  const hs = ex.filter(e => e.type === 'high'), ls = ex.filter(e => e.type === 'low');
  return hs.length && ls.length ? Math.max(...hs.map(e => e.height)) - Math.min(...ls.map(e => e.height)) : 0;
};
const hhmm = (t, tz) => new Date(t.getTime() + tz * 60000).toISOString().slice(11, 16);
const hours = s => Number(s.slice(0, 2)) + Number(s.slice(3, 5)) / 60;

const moon = moonPhase(day);
const ports = index.map(p => {
  const port = JSON.parse(readFileSync(resolve(places, `${p.id}.json`), 'utf8'));
  const c = port.constituents, tz = getTimezoneOffset(port.timezone, day);
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const maxRange = Math.max(1, ...Array.from({ length: days }, (_, i) => dayRange(c, new Date(Date.UTC(y, m - 1, i + 1, 12)), tz)));
  const range = dayRange(c, day, tz), pct = range / maxRange;
  const rating = Math.max(1, Math.min(5, 1 + moonScoreFromAge(moon.age) + (pct >= 0.8 ? 2 : pct >= 0.5 ? 1 : 0)));
  const ex = dayExtremes(c, day, tz).map(e => ({ type: e.type, t: hhmm(e.time, tz), h: Math.round(e.height) }));
  const sun = sunTimes(day, port.lat, port.lon, tz);
  const mt = moonTimes(day, port.lat, port.lon, tz);
  const sol = solunarPeriods(mt.moonrise, mt.moonset, mt.lunarTransit, moon.phase, day);
  // Best window: score each solunar period: high tide inside, sunrise/sunset inside, daylight-to-evening hours, major
  const inP = (h, p, pad = 0) => { const a = hours(p.start) - pad, b = hours(p.end) + pad; return a <= b ? h >= a && h <= b : h >= a || h <= b; };
  const highs = ex.filter(e => e.type === 'high').map(e => hours(e.t));
  const twi = [sun.sunrise, sun.sunset].filter(Boolean).map(hours);
  const score = p => (highs.some(h => inP(h, p)) ? 3 : highs.some(h => inP(h, p, 0.75)) ? 1.5 : 0)
    + (twi.some(h => inP(h, p, 0.5)) ? 2 : 0) + (hours(p.start) >= 5 && hours(p.start) <= 21 ? 1 : 0) + (p.type === 'major' ? 1 : 0);
  const best = [...sol.periods].sort((a, b) => score(b) - score(a))[0];
  return {
    id: p.id, name: port.name_ar, country: port.country, lat: port.lat, lon: port.lon, tz,
    rating, range: Math.round(range), pct: Math.round(pct * 100), extremes: ex,
    sunrise: sun.sunrise, sunset: sun.sunset,
    periods: sol.periods.map(p => ({ type: p.type, start: p.start, end: p.end })),
    best: best && { type: best.type, start: best.start, end: best.end,
      high: highs.some(h => inP(h, best, 0.75)), sunrise: !!sun.sunrise && inP(hours(sun.sunrise), best, 0.5),
      sunset: !!sun.sunset && inP(hours(sun.sunset), best, 0.5) },
  };
});
const out = { date: process.argv[2], moon: { age: +moon.age.toFixed(1), illumination: +moon.illumination.toFixed(2) }, ports };
// A .js output sets window.FORECAST, so a Reel page opened from disk can load it with a script tag
if (process.argv[3]) writeFileSync(process.argv[3], process.argv[3].endsWith('.js') ? `window.FORECAST = ${JSON.stringify(out)};\n` : JSON.stringify(out));
else console.log(JSON.stringify(out, null, 1));
