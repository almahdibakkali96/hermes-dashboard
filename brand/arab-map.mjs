// Rebuild the flat map paths (window.MAP.arab / .other) in a Reel's map.js, keeping its ports and projection.
// Input: Natural Earth 1:50m countries (public domain) as TopoJSON, world-atlas@2.0.2 countries-50m.json.
// Morocco is drawn with its Sahara (Dakhla) and Somalia with Somaliland, each as one shape with no inner border.
// Usage:  node brand/arab-map.mjs path/to/countries-50m.json brand/video/<reel>/map.js
import { readFileSync, writeFileSync } from 'node:fs';

const [topoFile, mapFile] = process.argv.slice(2);
const topo = JSON.parse(readFileSync(topoFile, 'utf8'));
const src = readFileSync(mapFile, 'utf8');
const head = src.slice(0, src.indexOf('window.MAP'));
const M = JSON.parse(src.slice(src.indexOf('{'), src.lastIndexOf('}') + 1));

// ISO 3166 numeric → our country codes; 732 (Sahara) joins Morocco, Somaliland (no id) joins Somalia
const ARAB = { '504': 'MA', '732': 'MA', '478': 'MR', '012': 'DZ', '788': 'TN', '434': 'LY', '818': 'EG', '729': 'SD',
  '262': 'DJ', '706': 'SO', '887': 'YE', '512': 'OM', '784': 'AE', '634': 'QA', '048': 'BH', '414': 'KW', '682': 'SA',
  '400': 'JO', '368': 'IQ', '760': 'SY', '422': 'LB', '275': 'PS', '174': 'KM' };

const { scale: [sx, sy], translate: [tx, ty] } = topo.transform;
const arcs = topo.arcs.map(a => { let x = 0, y = 0; return a.map(([dx, dy]) => [(x += dx) * sx + tx, (y += dy) * sy + ty]); });
const arcPts = i => i < 0 ? [...arcs[~i]].reverse() : arcs[i];
const polysOf = g => g.type === 'Polygon' ? [g.arcs] : g.type === 'MultiPolygon' ? g.arcs : [];

// Group geometries; Morocco+Sahara and Somalia+Somaliland become one group each
const groups = new Map();
for (const g of topo.objects.countries.geometries) {
  const code = g.properties.name === 'Somaliland' ? 'SO' : ARAB[g.id];
  const key = code || 'x' + (g.id || g.properties.name);
  if (!groups.has(key)) groups.set(key, { arab: !!code, rings: [] });
  for (const p of polysOf(g)) for (const r of p) groups.get(key).rings.push(r);
}

// Merge a group's rings: arcs used twice inside the group are inner borders; stitch the rest into closed rings
function merge(rings) {
  const use = new Map();
  for (const r of rings) for (const i of r) { const k = i < 0 ? ~i : i; use.set(k, (use.get(k) || 0) + 1); }
  const outer = rings.flatMap(r => r.filter(i => use.get(i < 0 ? ~i : i) === 1));
  const key = p => p[0].toFixed(6) + ',' + p[1].toFixed(6);
  const byStart = new Map(outer.map(i => [key(arcPts(i)[0]), i]));
  const done = new Set(), out = [];
  for (const i of outer) {
    if (done.has(i)) continue;
    let pts = [], j = i;
    while (j !== undefined && !done.has(j)) { done.add(j); const a = arcPts(j); pts = pts.concat(pts.length ? a.slice(1) : a); j = byStart.get(key(a[a.length - 1])); }
    out.push(pts);
  }
  return out;
}

const px = lon => (lon - M.L0) * M.K * M.C, py = lat => (M.B1 - lat) * M.K;
const vis = pts => pts.some(([x, y]) => x > M.L0 - 15 && x < M.L0 + M.w / (M.K * M.C) + 15 && y < M.B1 + 15 && y > M.B1 - M.h / M.K - 15);
const path = rings => rings.filter(vis).map(r => {
  let d = '', last = '';
  for (const [x, y] of r) { const s = px(x).toFixed(1) + ' ' + py(y).toFixed(1); if (s !== last) d += (d ? 'L' : 'M') + s; last = s; }
  return d + 'Z';
}).join('');

let arab = '', other = '';
for (const g of groups.values()) {
  const rings = g.arab && g.rings.length > 1 ? merge(g.rings) : g.rings.map(r => r.flatMap((i, k) => k ? arcPts(i).slice(1) : arcPts(i)));
  if (g.arab) arab += path(rings); else other += path(rings);
}
M.arab = arab; M.other = other;
writeFileSync(mapFile, head + 'window.MAP = ' + JSON.stringify(M) + ';\n');
console.log('arab', arab.length, 'other', other.length);
