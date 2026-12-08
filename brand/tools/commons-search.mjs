// Search Wikimedia Commons for media and print size, duration, license and author.
// Usage: node brand/tools/commons-search.mjs "<query>" [video|image] [limit]
const [q, kind = 'video', limit = 25] = process.argv.slice(2);
const UA = { 'User-Agent': 'ArabTides/1.0 (https://www.arabtides.com)' };
const api = 'https://commons.wikimedia.org/w/api.php?';
const ft = kind === 'video' ? 'filetype:video ' : 'filetype:bitmap ';
const p = new URLSearchParams({ action: 'query', format: 'json', generator: 'search', gsrsearch: ft + q, gsrnamespace: '6', gsrlimit: String(limit),
  prop: 'imageinfo', iiprop: 'url|size|extmetadata|mediatype', iiextmetadatafilter: 'LicenseShortName|Artist|ImageDescription' });
const j = await (await fetch(api + p, { headers: UA })).json();
const strip = s => (s || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
for (const pg of Object.values(j.query?.pages || {})) {
  const ii = pg.imageinfo?.[0]; if (!ii) continue;
  const m = ii.extmetadata || {};
  console.log(`${pg.title}\n   ${ii.width}x${ii.height} ${ii.duration ? ii.duration.toFixed(0) + 's' : ''} ${strip(m.LicenseShortName?.value)} | ${strip(m.Artist?.value).slice(0, 60)}\n   ${strip(m.ImageDescription?.value).slice(0, 140)}`);
}
