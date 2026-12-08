// Build the dotted-globe land mask used by the forecast Reels (brand/src/globe-dots.js).
// Input: Natural Earth 1:50m countries (public domain) as TopoJSON, world-atlas@2.0.2 countries-50m.json.
// Usage:  node brand/globe-dots.mjs path/to/countries-50m.json
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const topo = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const STEP = 0.7; // degrees between dots

// ISO 3166 numeric → our country codes; Somaliland has no id in Natural Earth and W. Sahara is shown with Morocco, as on the site (Dakhla)
const ARAB = { '504': 'MA', '732': 'MA', '478': 'MR', '012': 'DZ', '788': 'TN', '434': 'LY', '818': 'EG', '729': 'SD',
  '262': 'DJ', '706': 'SO', '887': 'YE', '512': 'OM', '784': 'AE', '634': 'QA', '048': 'BH', '414': 'KW', '682': 'SA',
  '400': 'JO', '368': 'IQ', '760': 'SY', '422': 'LB', '275': 'PS', '174': 'KM' };
const CODES = [...new Set(Object.values(ARAB))].sort();

// Decode delta-encoded, quantized arcs
const { scale: [sx, sy], translate: [tx, ty] } = topo.transform;
const arcs = topo.arcs.map(a => { let x = 0, y = 0; return a.map(([dx, dy]) => [(x += dx) * sx + tx, (y += dy) * sy + ty]); });
const ring = r => r.flatMap((i, k) => { const a = i < 0 ? [...arcs[~i]].reverse() : arcs[i]; return k ? a.slice(1) : a; });

const shapes = topo.objects.countries.geometries.map(g => {
  const polys = g.type === 'Polygon' ? [g.arcs] : g.type === 'MultiPolygon' ? g.arcs : [];
  const rings = polys.flatMap(p => p.map(ring));
  const xs = rings.flat().map(p => p[0]), ys = rings.flat().map(p => p[1]);
  const code = g.properties.name === 'Somaliland' ? 'SO' : ARAB[g.id] || '';
  return { code, rings, bb: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] };
}).filter(s => s.rings.length);

// Even-odd over all rings of a country handles holes
const inside = (s, x, y) => {
  if (x < s.bb[0] || x > s.bb[2] || y < s.bb[1] || y > s.bb[3]) return false;
  let c = false;
  for (const r of s.rings) for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [xi, yi] = r[i], [xj, yj] = r[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
  }
  return c;
};

const lat = [], lon = [], cc = [];
for (let la = -58; la <= 84; la += STEP) {
  const n = Math.max(1, Math.round(360 * Math.cos(la * Math.PI / 180) / STEP));
  for (let k = 0; k < n; k++) {
    const lo = -180 + (k + 0.5) * 360 / n;
    const s = shapes.find(s => inside(s, lo, la));
    if (!s) continue;
    lat.push(+la.toFixed(2)); lon.push(+lo.toFixed(2)); cc.push(s.code ? CODES.indexOf(s.code) + 1 : 0);
  }
}
const out = resolve(here, 'src/globe-dots.js');
writeFileSync(out, '// Land dots for the dotted globe: Natural Earth 1:50m countries (public domain, via world-atlas@2.0.2), made by brand/globe-dots.mjs\n'
  + `window.GLOBE = ${JSON.stringify({ step: STEP, codes: CODES, lat, lon, cc })};\n`);
console.log(`${lat.length} dots (${cc.filter(Boolean).length} in Arab countries) → ${out}`);
