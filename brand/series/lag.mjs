import { readFileSync } from 'node:fs';
import { dayExtremes, getTimezoneOffset } from '../../src/lib/tides.ts';
import { moonPhase } from '../../src/lib/astronomy.ts';
const P = '../../src/data/places/';
const range = (c, d, tz) => { const ex = dayExtremes(c, d, tz), h = ex.filter(e => e.type === 'high'), l = ex.filter(e => e.type === 'low'); return h.length && l.length ? Math.max(...h.map(e => e.height)) - Math.min(...l.map(e => e.height)) : 0; };
for (const id of process.argv.slice(2)) {
  const j = JSON.parse(readFileSync(new URL(P + id + '.json', import.meta.url)));
  const c = j.constituents, tz = getTimezoneOffset(j.timezone, new Date(Date.UTC(2027,5,1)));
  const days = []; for (let i = 0; i < 365; i++) { const d = new Date(Date.UTC(2027, 0, 1 + i, 12)); days.push({ d, r: range(c, d, tz), age: moonPhase(d).age }); }
  // syzygies: days where age crosses 0 or 14.77
  const lags = [];
  for (let i = 1; i < days.length; i++) {
    const a0 = days[i - 1].age, a1 = days[i].age;
    const isNew = a1 < a0, isFull = a0 < 14.765 && a1 >= 14.765;
    if (!isNew && !isFull) continue;
    let best = i; for (let k = i - 3; k <= i + 4; k++) if (days[k] && days[k].r > days[best].r) best = k;
    lags.push(best - i);
  }
  const avg = lags.reduce((a, b) => a + b, 0) / lags.length;
  const hist = {}; lags.forEach(x => hist[x] = (hist[x] || 0) + 1);
  const rs = days.map(x => x.r); console.log(id, 'avg lag', avg.toFixed(2), JSON.stringify(hist), 'range min/max', Math.min(...rs).toFixed(0), Math.max(...rs).toFixed(0));
}
