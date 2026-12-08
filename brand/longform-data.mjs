// Data for the long-form (16:9) videos: real tide curves, ranges, tide types, solunar days and per-sea stats,
// computed with the site's own src/lib modules. Iran's ports are left out (brand rule).
// Usage:  npx -y -p node@22 node brand/longform-data.mjs   → brand/video/longform-data.js
// Run with npx node@22: older local Node has stale tz data (Morocco on UTC+1).
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateTideCurve, dayExtremes, getTimezoneOffset, formatTime, classifyTide } from '../src/lib/tides.ts';
import { moonPhase, sunTimes, moonTimes, solunarPeriods, nextPrincipalPhases } from '../src/lib/astronomy.ts';
import { portSea, seas } from '../src/lib/seaNames.ts';

const here = dirname(fileURLToPath(import.meta.url));
// fish.ts uses extensionless imports Node can't resolve, so read the fields it needs straight from the source
const fishSrc = readFileSync(resolve(here, '../src/lib/fish.ts'), 'utf8');
const field = (blk, k) => (blk.match(new RegExp(k + ": '([^']*)'")) || [])[1];
const fishList = fishSrc.split(/\r?\n  \{\r?\n/).slice(1).map(blk => ({
  id: field(blk, 'id'), ar: field(blk, 'ar'), kind: field(blk, 'kind'), tide: field(blk, 'tide'), bait: field(blk, 'bait'),
  seas: [...(blk.match(/seas: \[([^\]]*)\]/) || ['', ''])[1].matchAll(/'(\w+)'/g)].map(m => m[1]),
  methods: [...(blk.match(/methods: \[([^\]]*)\]/) || ['', ''])[1].matchAll(/'(\w+)'/g)].map(m => m[1]),
})).filter(f => f.id);
const places = resolve(here, '../src/data/places');
const index = JSON.parse(readFileSync(resolve(places, 'places_index.json'), 'utf8')).filter(p => p.country !== 'IR');
const port = id => ({ ...index.find(p => p.id === id), ...JSON.parse(readFileSync(resolve(places, `${id}.json`), 'utf8')) });
const day = s => { const [y, m, d] = s.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d, 12)); };
const r1 = x => Math.round(x * 10) / 10;

function curve(id, date) {
  const p = port(id), dd = day(date), tz = getTimezoneOffset(p.timezone, dd);
  const pts = generateTideCurve(p.constituents, dd, tz).filter((_, i) => i % 2 === 0).map(x => Math.round(x.height)); // every 10 min
  const ex = dayExtremes(p.constituents, dd, tz).map(e => ({ t: formatTime(e.time, tz), h: Math.round(e.height), type: e.type }));
  const s = sunTimes(dd, p.lat, p.lon, tz);
  return { id, ar: p.name_ar, date, pts, ex, sunrise: s.sunrise, sunset: s.sunset };
}
function dayRange(p, dd) {
  const tz = getTimezoneOffset(p.timezone, dd), ex = dayExtremes(p.constituents, dd, tz);
  const hs = ex.filter(e => e.type === 'high'), ls = ex.filter(e => e.type === 'low');
  return hs.length && ls.length ? Math.max(...hs.map(e => e.height)) - Math.min(...ls.map(e => e.height)) : 0;
}

// Largest daily range in November 2026 for every port
const nov = Array.from({ length: 30 }, (_, i) => day(`2026-11-${String(i + 1).padStart(2, '0')}`));
const ports = index.map(ix => {
  const p = port(ix.id);
  const ranges = nov.map(d => dayRange(p, d));
  const c = classifyTide(p.constituents);
  return { id: ix.id, ar: ix.name_ar, c: ix.country, lat: ix.lat, lon: ix.lon, sea: portSea[ix.id], max: Math.round(Math.max(...ranges)), type: c.type, f: c.formFactor };
}).sort((a, b) => b.max - a.max);

// Daily range in Casablanca and Kuwait City over a lunar month, with the moon phase of each day
const month = Array.from({ length: 30 }, (_, i) => { const d = new Date(Date.UTC(2026, 9, 20 + i, 12)); return d; });
const rhythm = ['casablanca', 'kuwait-city'].map(id => { const p = port(id); return { id, ar: p.name_ar, r: month.map(d => Math.round(dayRange(p, d))) }; });
const rhythmDays = month.map(d => ({ d: d.toISOString().slice(0, 10), age: r1(moonPhase(d).age), ill: Math.round(moonPhase(d).illumination * 100) / 100 }));
const phases = nextPrincipalPhases(new Date(Date.UTC(2026, 9, 19)), 6).map(p => ({ d: p.date.toISOString().slice(0, 10), name: p.nameAr, t: p.target }));

// A solunar day: periods, moon and sun, tide, for one port
function solunarDay(id, date) {
  const p = port(id), dd = day(date), tz = getTimezoneOffset(p.timezone, dd);
  const m = moonTimes(dd, p.lat, p.lon, tz), s = sunTimes(dd, p.lat, p.lon, tz), ph = moonPhase(dd);
  const sol = solunarPeriods(m.moonrise, m.moonset, m.lunarTransit, ph.phase, dd);
  return { ...curve(id, date), moon: m, phase: { name: ph.phaseNameAr, ill: Math.round(ph.illumination * 100), age: r1(ph.age) }, periods: sol.periods, rating: sol.ratingAr };
}

// Per-sea summary
const seaStats = Object.keys(seas).map(sid => {
  const ps = ports.filter(p => p.sea === sid);
  const sorted = [...ps].sort((a, b) => a.max - b.max);
  const types = {}; ps.forEach(p => { types[p.type] = (types[p.type] || 0) + 1; });
  return { id: sid, name: seas[sid].name, color: seas[sid].color, n: ps.length, ports: ps.map(p => p.id),
    top: sorted[sorted.length - 1], low: sorted[0], median: sorted[Math.floor(sorted.length / 2)].max, types,
    fish: fishList.filter(f => f.seas.includes(sid) && f.methods.length).map(f => ({ id: f.id, ar: f.ar, kind: f.kind, tide: f.tide, bait: f.bait })) };
});

const photos = JSON.parse(readFileSync(resolve(here, '../src/data/fish-photos.json'), 'utf8'));
const credits = Object.fromEntries(Object.entries(photos).map(([k, v]) => [k, `${v.artist.replace(/^\(c\) /, '').replace(/, some rights reserved \(CC BY\)/, '')} · ${v.license}`]));
const out = {
  credits, ports, rhythm, rhythmDays, phases, seaStats,
  curves: {
    kuwait: curve('kuwait-city', '2026-11-09'), tobruk: curve('tobruk', '2026-11-09'),
    casaSpring: curve('casablanca', '2026-10-26'), casaNeap: curve('casablanca', '2026-11-02'),
    dubai: curve('dubai', '2026-11-09'), algiers: curve('algiers', '2026-11-09'), aden: curve('aden', '2026-11-09'),
    moroni: curve('moroni', '2026-11-09'), portSudan: curve('port-sudan', '2026-11-09'), doha: curve('doha', '2026-11-09'), gabes: curve('gabes', '2026-11-09'), jeddah: curve('jeddah', '2026-11-09'), alexandria: curve('alexandria', '2026-11-09'),
  },
  solunar: { full: solunarDay('jeddah', '2026-10-26'), quarter: solunarDay('jeddah', '2026-11-02'), newm: solunarDay('dubai', '2026-11-09') },
};
writeFileSync(resolve(here, 'video/longform-data.js'), '// Generated by brand/longform-data.mjs\nwindow.LF = ' + JSON.stringify(out) + ';\n');
console.log('ports', ports.length, 'top', ports.slice(0, 4).map(p => p.id + ' ' + p.max).join(', '), '| bottom', ports.slice(-4).map(p => p.id + ' ' + p.max).join(', '));
console.log(seaStats.map(s => `${s.id}: n${s.n} top ${s.top.id} ${s.top.max} low ${s.low.id} ${s.low.max} median ${s.median} types ${JSON.stringify(s.types)} fish ${s.fish.length}`).join('\n'));
console.log('phases', JSON.stringify(phases));
console.log('rhythm casa', rhythm[0].r.join(' '));
console.log('rhythm kw', rhythm[1].r.join(' '));
for (const k of ['full', 'quarter', 'newm']) { const s = out.solunar[k]; console.log(k, s.id, s.date, JSON.stringify(s.moon), s.phase.name, s.phase.ill, s.rating, s.periods.map(p => p.type + ' ' + p.start + '-' + p.end).join(', '), '| sun', s.sunrise, s.sunset, '| ex', s.ex.map(e => e.type[0] + e.t + ' ' + e.h).join(' ')); }
for (const k of Object.keys(out.curves)) { const c = out.curves[k]; console.log(k, c.date, c.ex.map(e => e.type[0] + e.t + ' ' + e.h).join(' ')); }
