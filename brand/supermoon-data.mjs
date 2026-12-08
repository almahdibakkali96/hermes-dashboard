// Data for video 54 (supermoon / perigean spring tide, Tue 24 Nov 2026), from the site's own engine.
// Usage: npx -y -p node@22 node brand/supermoon-data.mjs [out.js]
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { dayExtremes, getTimezoneOffset, predictHeight } from '../src/lib/tides.ts';
import { moonPhase } from '../src/lib/astronomy.ts';

const here = dirname(fileURLToPath(import.meta.url));
const places = resolve(here, '../src/data/places');
const index = JSON.parse(readFileSync(resolve(places, 'places_index.json'), 'utf8')).filter(p => p.country !== 'IR');

// Moon distance (Meeus ch. 47, main terms), km
const rad = Math.PI / 180;
function moonDist(date) {
  const T = (date.getTime() / 86400000 + 2440587.5 - 2451545) / 36525;
  const D = (297.8501921 + 445267.1114034 * T) * rad, M = (357.5291092 + 35999.0502909 * T) * rad;
  const Mp = (134.9633964 + 477198.8675055 * T) * rad, F = (93.272095 + 483202.0175233 * T) * rad;
  const terms = [[0,0,1,0,-20905355],[2,0,-1,0,-3699111],[2,0,0,0,-2955968],[0,0,2,0,-569925],[0,1,0,0,48888],[0,0,0,2,-3149],
    [2,0,-2,0,246158],[2,-1,-1,0,-152138],[2,0,1,0,-170733],[2,-1,0,0,-204586],[0,1,-1,0,-129620],[1,0,0,0,108743],[0,1,1,0,104755],
    [2,0,0,-2,10321],[0,0,1,2,0],[0,0,1,-2,79661],[4,0,-1,0,-34782],[0,0,3,0,-23210],[4,0,-2,0,-21636],[2,1,-1,0,24208],[2,1,0,0,30824],
    [1,0,-1,0,-8379],[1,1,0,0,-16675],[2,-1,1,0,-12831],[2,0,2,0,-10445],[4,0,0,0,-11650],[2,0,-3,0,14403],[0,1,-2,0,-7003],[2,-1,-2,0,10056],[1,0,1,0,6322],[2,-2,0,0,-9884]];
  let r = 0; for (const [d, m, mp, f, c] of terms) r += c * Math.cos(d * D + m * M + mp * Mp + f * F);
  return 385000.56 + r / 1000;
}
// Scan 2026 for full moons, perigees, and distances at full moon
const out = { fulls: [], perigees: [] };
let prev = null;
for (let t = Date.UTC(2026, 0, 1); t < Date.UTC(2027, 0, 1); t += 3600000) {
  const d = new Date(t), r = moonDist(d);
  const r0 = moonDist(new Date(t - 3600000)), r1 = moonDist(new Date(t + 3600000));
  if (r < r0 && r <= r1) out.perigees.push({ t: d.toISOString().slice(0, 16), km: Math.round(r) });
}
for (let t = Date.UTC(2026, 0, 1); t < Date.UTC(2027, 0, 1); t += 3600000) {
  const ph = moonPhase(new Date(t)).phase, ph1 = moonPhase(new Date(t + 3600000)).phase;
  if (ph < 0.5 && ph1 >= 0.5) out.fulls.push({ t: new Date(t).toISOString().slice(0, 16), km: Math.round(moonDist(new Date(t))) });
}
console.log('fulls', out.fulls.map(f => f.t + ' ' + f.km).join('\n'));
console.log('perigees', out.perigees.map(f => f.t + ' ' + f.km).join(' | '));

// Daily ranges: around this full moon vs the May "micromoon" full moon, and the year's ranking
const dayRange = (c, date, tz) => {
  const ex = dayExtremes(c, date, tz);
  const hs = ex.filter(e => e.type === 'high'), ls = ex.filter(e => e.type === 'low');
  return hs.length && ls.length ? Math.max(...hs.map(e => e.height)) - Math.min(...ls.map(e => e.height)) : 0;
};
const D = (m, d) => new Date(Date.UTC(2026, m - 1, d, 12));
const ports = [];
for (const p of index) {
  const port = JSON.parse(readFileSync(resolve(places, `${p.id}.json`), 'utf8'));
  const c = port.constituents;
  const yr = [];
  for (let t = Date.UTC(2026, 0, 1, 12); t < Date.UTC(2027, 0, 1); t += 86400000) {
    const d = new Date(t), tz = getTimezoneOffset(port.timezone, d);
    yr.push({ d: d.toISOString().slice(0, 10), r: Math.round(dayRange(c, d, tz)) });
  }
  const win = (a, b) => yr.filter(x => x.d >= a && x.d <= b).sort((x, y) => y.r - x.r)[0];
  const nov = win('2026-11-22', '2026-11-28'), may = win('2026-05-29', '2026-06-04'), oct = win('2026-10-23', '2026-10-29');
  const rankAll = [...yr].sort((a, b) => b.r - a.r);
  const rankNov = rankAll.findIndex(x => x.d === nov.d) + 1;
  const toNov = rankAll.filter(x => x.d < '2026-11-29');
  ports.push({ id: p.id, name: port.name_ar, en: p.name_en || p.id, country: port.country, lat: port.lat, lon: port.lon, tz: port.timezone,
    nov, may, oct, rankNov, top: rankAll.slice(0, 3), bestSoFar: toNov.sort((a, b) => b.r - a.r)[0] });
}
ports.sort((a, b) => b.nov.r - a.nov.r);
if (!process.argv[2]) for (const p of ports) console.log(p.id.padEnd(16), p.country, 'nov', p.nov.d.slice(5), p.nov.r, '| may', p.may.r, '| oct', p.oct.r, '| +%', Math.round((p.nov.r / p.may.r - 1) * 100), '| rank', p.rankNov, '| top', p.top.map(x => x.d.slice(5) + ':' + x.r).join(' '));

// Same rating as src/lib/fishing.ts (it imports without extensions, so it can't be loaded here)
const moonScoreFromAge = age => { const a = ((age % 29.53) + 29.53) % 29.53;
  if (a <= 2 || a >= 28.0) return 3; if (a <= 3.5 || a >= 27.0) return 2; if (a <= 5 || a >= 25.5) return 1;
  if (a >= 13.5 && a <= 16.0) return 3; if (a >= 12.5 && a <= 17.0) return 2; if (a >= 11.5 && a <= 18.0) return 1; return 0; };
const ratingsFrom = (c, start, count, tz) => { const max = {}; return Array.from({ length: count }, (_, i) => {
  const d = new Date(start.getTime() + i * 86400000), y = d.getUTCFullYear(), m = d.getUTCMonth();
  max[m] ??= Math.max(1, ...Array.from({ length: new Date(Date.UTC(y, m + 1, 0)).getUTCDate() }, (_, k) => dayRange(c, new Date(Date.UTC(y, m, k + 1, 12)), tz)));
  const pct = dayRange(c, d, tz) / max[m]; return { date: d, rating: Math.max(1, Math.min(5, 1 + moonScoreFromAge(moonPhase(d).age) + (pct >= 0.8 ? 2 : pct >= 0.5 ? 1 : 0))) }; }); };
// Week detail (Mon 23 – Sat 28 Nov) for a few ports: range, highest high, lowest low, rating
const WEEK = ['2026-11-22','2026-11-23','2026-11-24','2026-11-25','2026-11-26','2026-11-27','2026-11-28'];
const detail = {};
for (const id of ['kuwait-city','dammam','dubai','muscat','aden','djibouti','casablanca','agadir','jeddah','alexandria','doha','sohar']) {
  const port = JSON.parse(readFileSync(resolve(places, id + '.json'), 'utf8')), c = port.constituents;
  const tz = getTimezoneOffset(port.timezone, D(11, 24));
  const rat = ratingsFrom(c, new Date(Date.UTC(2026, 10, 22, 12)), 7, tz);
  detail[id] = WEEK.map((d, i) => { const dt = new Date(d + 'T12:00:00Z'); const ex = dayExtremes(c, dt, tz);
    const hs = ex.filter(e => e.type === 'high'), ls = ex.filter(e => e.type === 'low');
    return { d, r: Math.round(dayRange(c, dt, tz)), hi: Math.round(Math.max(...hs.map(e => e.height))), lo: Math.round(Math.min(...ls.map(e => e.height))), rating: rat[i].rating,
      ex: ex.map(e => ({ type: e.type, t: new Date(e.time.getTime() + tz * 60000).toISOString().slice(11, 16), h: Math.round(e.height) })) }; });
  console.log(id.padEnd(12), detail[id].map(x => x.d.slice(8) + ':' + x.r + '/' + x.rating + ' (' + x.lo + '..' + x.hi + ')').join('  '));
}
// May full-moon day detail for Kuwait (largest range in the May window)
const kw = JSON.parse(readFileSync(resolve(places, 'kuwait-city.json'), 'utf8'));
const mayK = ports.find(p => p.id === 'kuwait-city').may;
const mdt = new Date(mayK.d + 'T12:00:00Z'), mtz = getTimezoneOffset(kw.timezone, mdt), mex = dayExtremes(kw.constituents, mdt, mtz);
console.log('kuwait may', mayK, 'hi', Math.round(Math.max(...mex.filter(e=>e.type==='high').map(e=>e.height))), 'lo', Math.round(Math.min(...mex.filter(e=>e.type==='low').map(e=>e.height))));
// Casablanca, Sun 22 – Sat 28 Nov, local time, every 20 min (cm above LAT)
const casa = JSON.parse(readFileSync(resolve(places, 'casablanca.json'), 'utf8'));
const ctz = getTimezoneOffset(casa.timezone, D(11, 24));
const c0 = Date.UTC(2026, 10, 22) - ctz * 60000;
const curve = { port: 'casablanca', tz: ctz, step: 20, h: Array.from({ length: 7 * 72 + 1 }, (_, i) => Math.round(predictHeight(casa.constituents, new Date(c0 + i * 1200000)))) };
const data = { curve, moon: { nov: out.fulls.find(f => f.t.startsWith('2026-11')), may: out.fulls.find(f => f.t.startsWith('2026-05-31')), dec: out.fulls.find(f => f.t.startsWith('2026-12')), jan: out.fulls[0] },
  ports: ports.map(p => ({ id: p.id, name: p.name, country: p.country, lat: p.lat, lon: p.lon, nov: p.nov, may: p.may, rankNov: p.rankNov })), detail,
  kuwaitMay: { ...mayK, hi: Math.round(Math.max(...mex.filter(e=>e.type==='high').map(e=>e.height))), lo: Math.round(Math.min(...mex.filter(e=>e.type==='low').map(e=>e.height))) } };
if (process.argv[2]) writeFileSync(process.argv[2], 'window.DATA = ' + JSON.stringify(data) + ';\n');

