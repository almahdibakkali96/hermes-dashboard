// YouTube text for a long-form video: title, description with chapter timestamps (from the voiced timeline).
// Usage: node brand/longform-meta.mjs video-38-tides-explained "<description intro>"  → brand/video/<name>-youtube.txt
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const name = process.argv[2], intro = process.argv[3] || '';
const { meta, scenes } = await import(pathToFileURL(resolve(here, 'src', `${name}.scenes.mjs`)).href);
const { real } = JSON.parse(readFileSync(resolve(here, 'video', name, 'timeline.json'), 'utf8'));
const ts = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const chapters = ['0:00 المقدمة', ...scenes.map((s, i) => s.type === 'chapter' ? `${ts(real[i])} ${s.title}` : null).filter(Boolean)];
const photos = [...new Set(scenes.flatMap(s => (s.items || []).filter(it => it && it.fish).map(it => it.fish)))];
const data = JSON.parse(readFileSync(resolve(here, '../src/data/fish-photos.json'), 'utf8'));
const credits = [...new Set(photos.map(f => `${data[f].artist.replace(/^\(c\) /, '').replace(/, some rights reserved \(CC BY\)/, '')} (${data[f].license})`))].join('، ');
const text = `${meta.title}

${intro}

الفصول:
${chapters.join('\n')}

مواعيد المد والجزر والفترات لكل ميناء عربي: https://www.arabtides.com
الأرقام محسوبة من نموذج EOT20 للمد والجزر وحسابات فلكية للشمس والقمر؛ الطقس قد يغيّر مستوى الماء.
${credits ? `\nصور الأسماك من ويكيميديا كومنز: ${credits}\n` : ''}
#صيد_السمك #المد_والجزر #عرب_تايدز
`;
writeFileSync(resolve(here, 'video', `${name}-youtube.txt`), text);
console.log(text);
