// Data for video 57 (3 mistakes in the full-moon week), Casablanca, from the site's engine.
// Usage: npx -y -p node@22 node brand/moon-mistakes-data.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { dayExtremes, getTimezoneOffset } from '../src/lib/tides.ts';
const here = dirname(fileURLToPath(import.meta.url));
const port = JSON.parse(readFileSync(resolve(here, '../src/data/places/casablanca.json'), 'utf8'));
const out = {};
for (const ds of ['2026-11-16','2026-11-17','2026-11-23','2026-11-24','2026-11-25','2026-11-26','2026-11-27','2026-12-01','2026-12-02']) {
  const d = new Date(ds + 'T12:00:00Z'), tz = getTimezoneOffset(port.timezone, d);
  out[ds] = dayExtremes(port.constituents, d, tz).map(e => {
    const t = new Date(e.time.getTime() + tz * 3600000);
    return { type: e.type, t: t.toISOString().slice(11, 16), h: Math.round(e.height) };
  });
}
console.log(JSON.stringify(out, null, 1));
writeFileSync(resolve(here, 'video/video-57-moon-mistakes/data.js'), 'window.DATA = ' + JSON.stringify(out) + ';\n');
