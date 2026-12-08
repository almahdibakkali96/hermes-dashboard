// Typical (2026 mean) and largest daily tide range for Arab cities, for the Facebook range posts. Iran left out.
// Usage (repo root): npx -y -p node@22 node brand/facebook/src/tide-range-data.mjs
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { dayExtremes, getTimezoneOffset } from '../../../src/lib/tides.ts';
const here = dirname(fileURLToPath(import.meta.url));
const places = resolve(here, '../../../src/data/places');
const index = JSON.parse(readFileSync(resolve(places, 'places_index.json'), 'utf8')).filter(p => p.country !== 'IR' && p.region !== 'world');
const days = Array.from({ length: 365 }, (_, i) => new Date(Date.UTC(2026, 0, 1 + i, 12)));
const ids = process.argv.slice(2).length ? process.argv.slice(2) : index.map(p => p.id);
const rows = ids.map(id => {
  const ix = index.find(p => p.id === id), p = JSON.parse(readFileSync(resolve(places, `${id}.json`), 'utf8'));
  let sum = 0, max = 0;
  for (const d of days) {
    const tz = getTimezoneOffset(p.timezone, d), ex = dayExtremes(p.constituents, d, tz);
    const hs = ex.filter(e => e.type === 'high'), ls = ex.filter(e => e.type === 'low');
    const r = hs.length && ls.length ? Math.max(...hs.map(e => e.height)) - Math.min(...ls.map(e => e.height)) : 0;
    sum += r; if (r > max) max = r;
  }
  return { id, ar: ix.name_ar, c: ix.country, avg: Math.round(sum / days.length), max: Math.round(max) };
}).sort((a, b) => b.avg - a.avg);
for (const r of rows) console.log(`${r.id.padEnd(18)} ${r.c} avg ${String(r.avg).padStart(4)} cm  max ${String(r.max).padStart(4)} cm  ${r.ar}`);
