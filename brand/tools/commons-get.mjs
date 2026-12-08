// Download Commons files (original) into a folder and record author/license in credits.json there.
// Usage: node brand/tools/commons-get.mjs <outDir> "File:A.webm" "File:B.webm" ...
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const [out, ...titles] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const UA = { 'User-Agent': 'ArabTides/1.0 (https://www.arabtides.com)' };
const credFile = join(out, 'credits.json');
const credits = existsSync(credFile) ? JSON.parse(readFileSync(credFile, 'utf8')) : {};
const strip = s => (s || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
for (const [n, title] of titles.entries()) {
  const p = new URLSearchParams({ action: 'query', format: 'json', titles: title, prop: 'imageinfo', iiprop: 'url|size|extmetadata', iiextmetadatafilter: 'LicenseShortName|Artist|LicenseUrl' });
  const j = await (await fetch('https://commons.wikimedia.org/w/api.php?' + p, { headers: UA })).json();
  const ii = Object.values(j.query.pages)[0].imageinfo[0], m = ii.extmetadata;
  const ext = new URL(ii.url).pathname.split('.').pop();
  const file = (process.env.NAMES ? process.env.NAMES.split(',')[n] + '.' + ext : null) || title.replace(/^File:/, '').replace(/[^\w.-]+/g, '_').slice(0, 60).replace(/\.[^.]*$/, '') + '.' + ext;
  if (!existsSync(join(out, file))) {
    const r = await fetch(ii.url, { headers: UA });
    writeFileSync(join(out, file), Buffer.from(await r.arrayBuffer()));
  }
  credits[file] = { title, page: ii.descriptionurl, author: strip(m.Artist?.value), license: strip(m.LicenseShortName?.value), licenseUrl: m.LicenseUrl?.value || '' };
  console.log('ok', file, credits[file].license, '|', credits[file].author);
}
writeFileSync(credFile, JSON.stringify(credits, null, 2));
