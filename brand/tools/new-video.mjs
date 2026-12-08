// Start a new video from an earlier one: copies src/<from>.html and .voice.txt to src/<to>.*, points every
// video/<from>/ path at video/<to>/, and makes video/<to>/{img,footage/raw} plus a footage/extract.sh to fill in.
// Usage: node brand/tools/new-video.mjs <from> <to>      e.g. video-71-fish-sleep video-73-shark-teeth
// Good starting points: video-73-octopus-vanish (Reel on the Reel kit v2 in src/kit: the default look),
// video-72-app-out-story (video Story with an empty link-sticker zone, ?zone shows it).
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const [from, to] = process.argv.slice(2);
if (!from || !to) { console.log('usage: node brand/tools/new-video.mjs <from> <to>'); process.exit(1); }
const src = n => join(here, 'src', n);
if (!existsSync(src(`${from}.html`))) throw new Error(`no src/${from}.html`);
if (existsSync(src(`${to}.html`))) throw new Error(`src/${to}.html already exists`);

const html = readFileSync(src(`${from}.html`), 'utf8').split(`video/${from}/`).join(`video/${to}/`);
writeFileSync(src(`${to}.html`), html);
if (existsSync(src(`${from}.voice.txt`))) copyFileSync(src(`${from}.voice.txt`), src(`${to}.voice.txt`));

const dir = join(here, 'video', to);
for (const d of ['img', 'footage/raw']) mkdirSync(join(dir, d), { recursive: true });
const ex = join(dir, 'footage', 'extract.sh');
if (!existsSync(ex)) writeFileSync(ex, `#!/usr/bin/env bash
# Card-size frames (940x560) for src/${to}.html from the Commons clips in raw/ (credits in raw/credits.json).
# Clips: NAMES=a,b node brand/tools/commons-get.mjs brand/video/${to}/footage/raw "File:A.webm" "File:B.webm"
# extc <name> <clip file> <start> <dur> <N frames> <crop w:h:x:y>   (30 frames per second of screen time is smooth)
cd "$(dirname "$0")"
extc() { mkdir -p frames/$1; rm -f frames/$1/*.jpg; ffmpeg -y -loglevel error -ss $3 -t $4 -i raw/$2 -vf "fps=$5/$4,crop=$6,scale=940:560:flags=lanczos,unsharp=5:5:0.3" -q:v 3 -frames:v $5 frames/$1/f%03d.jpg; echo "$1 $(ls frames/$1 | wc -l)"; }
# extc day clip.webm 28 5 150 1813:1080:53:0
# Reel kit v2 panel frames (1032x880, native resolution): crop 1266:1080:<x>:0 from 1920x1080, 844:720:<x>:0 from 1280x720,
# with x putting the subject in the middle (x = subject_x - crop_w/2)
extp() { mkdir -p frames/$1; rm -f frames/$1/*.jpg; ffmpeg -y -loglevel error -ss $3 -t $4 -i raw/$2 -vf "fps=$5/$4,crop=$6,scale=1032:880:flags=lanczos,unsharp=5:5:0.4" -q:v 2 -frames:v $5 frames/$1/f%03d.jpg; echo "$1 $(ls frames/$1 | wc -l)"; }
# extp phide clip.webm 0 5 150 1266:1080:439:0
`);
console.log(`src/${to}.html and .voice.txt copied from ${from}; video/${to}/{img,footage/raw} ready.
Next: rewrite the comment block, texts, SUBS, FT (frame counts), credits and the voice lines; then
  FIT=1 VOICE_MODEL=eleven_v3 VOICE_LANG=ar VOICE_SPEED=1.15 FIRST_LEAD=0.15 node voiceover.mjs ${to}
  SHEET=1 node tools/frame-shots.mjs ${to} <tmpDir> 0.1 3 8 ...      (QUERY=?zone for a Story)
  node render-video.mjs ${to}  ·  COVER=1 node tools/frame-shots.mjs ${to} <tmpDir>`);
