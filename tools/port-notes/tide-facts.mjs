// Tide facts for writing a port's «البحر في …» notes (src/data/port-notes.ts), from the site engine, year 2027,
// port local time (getTimezoneOffset gives minutes): largest and smallest daily range, and when the lowest water falls on the strongest days in winter
// (Dec–Feb) and summer (Jun–Aug), plus how unequal the two lows are on those days. Round the numbers in the text.
// Usage: npx -y -p node@22 node tools/port-notes/tide-facts.mjs <id> [<id> ...]
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { dayExtremes, getTimezoneOffset } from '../../src/lib/tides.ts';

const places = resolve(dirname(fileURLToPath(import.meta.url)), '../../src/data/places');
const index = JSON.parse(readFileSync(resolve(places, 'places_index.json'), 'utf8'));
const species = JSON.parse(readFileSync(resolve(places, '../port-species.json'), 'utf8'));
const days = Array.from({ length: 365 }, (_, i) => new Date(Date.UTC(2027, 0, 1 + i, 12)));
const pct = (a, q) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(q * s.length))]; };
const hh = h => String(Math.floor(h)).padStart(2, '0') + ':' + String(Math.round((h % 1) * 60)).padStart(2, '0');

for (const id of process.argv.slice(2)) {
  const ix = index.find(p => p.id === id);
  if (!ix) { console.log(`${id}: not in places_index.json`); continue; }
  const p = JSON.parse(readFileSync(resolve(places, `${id}.json`), 'utf8'));
  const rows = days.map(d => {
    const tz = getTimezoneOffset(p.timezone, d), ex = dayExtremes(p.constituents, d, tz);
    const hs = ex.filter(e => e.type === 'high'), ls = ex.filter(e => e.type === 'low');
    if (!hs.length || !ls.length) return null;
    const low = ls.reduce((a, b) => (b.height < a.height ? b : a));
    const local = new Date(low.time.getTime() + tz * 60000);
    return { m: d.getUTCMonth() + 1, range: Math.max(...hs.map(e => e.height)) - low.height, lowAt: local.getUTCHours() + local.getUTCMinutes() / 60,
      lowGap: ls.length > 1 ? Math.max(...ls.map(e => e.height)) - low.height : 0, lows: ls.length };
  }).filter(Boolean);
  const ranges = rows.map(r => r.range), strong = rows.filter(r => r.range >= pct(ranges, 0.9));
  const win = rs => rs.length ? `${hh(pct(rs.map(r => r.lowAt), 0.1))}–${hh(pct(rs.map(r => r.lowAt), 0.9))} (${rs.length} days)` : 'n/a';
  const winter = strong.filter(r => r.m === 12 || r.m <= 2), summer = strong.filter(r => r.m >= 6 && r.m <= 8);
  console.log(`\n${id} · ${ix.name_ar} · ${p.timezone}`);
  console.log(`  daily range 2027: max ${(Math.max(...ranges) / 100).toFixed(2)} m, 5th pct ${(pct(ranges, 0.05) / 100).toFixed(2)} m, median ${(pct(ranges, 0.5) / 100).toFixed(2)} m`);
  console.log(`  lowest water on the strongest 10% days: winter ${win(winter)} · summer ${win(summer)}`);
  console.log(`  on those days the other low is higher by ~${(pct(strong.map(r => r.lowGap), 0.5) / 100).toFixed(2)} m (median); days with one low: ${rows.filter(r => r.lows === 1).length}`);
  console.log(`  iNaturalist within 50 km: ${(species[id] || []).slice(0, 12).map(([n, c]) => `${n} ${c}`).join(', ') || 'none'}`);
}
