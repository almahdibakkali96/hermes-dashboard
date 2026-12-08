import { readFileSync } from 'node:fs';
import { dayExtremes, getTimezoneOffset } from '../../src/lib/tides.ts';
import { moonPhase } from '../../src/lib/astronomy.ts';
const [id, ym] = process.argv.slice(2); const [y, m] = ym.split('-').map(Number);
const j = JSON.parse(readFileSync(new URL('../../src/data/places/' + id + '.json', import.meta.url)));
const out = [];
for (let d = 1; d <= new Date(Date.UTC(y, m, 0)).getUTCDate(); d++) {
  const date = new Date(Date.UTC(y, m - 1, d, 12)), tz = getTimezoneOffset(j.timezone, date);
  const ex = dayExtremes(j.constituents, date, tz), h = ex.filter(e => e.type === 'high'), l = ex.filter(e => e.type === 'low');
  out.push({ d, r: Math.round(Math.max(...h.map(e => e.height)) - Math.min(...l.map(e => e.height))), age: +moonPhase(date).age.toFixed(1) });
}
console.log(JSON.stringify(out));
