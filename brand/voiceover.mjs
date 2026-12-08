// Builds the soundtrack for a Reel: one ElevenLabs voice line per scene + one instrumental bed.
// Writes brand/video/<name>/ (line-N.mp3, music.mp3, timeline.json, soundtrack.m4a).
// Already-generated files are reused, so re-running costs no credits; a voice line whose text changed is re-recorded.
// Pronunciation: lines pass through brand/voice-lexicon.json and must end up fully voweled (tools/tashkeel.mjs).
//
// Usage: node brand/voiceover.mjs video-01-full-moon
// Key: ELEVENLABS_API_KEY env var, or hermes-dashboard/.env (gitignored), or the .env of the arabtides-video project.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { applyLexicon, lint } from './tools/tashkeel.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const name = process.argv[2] || 'video-01-full-moon';
const outDir = resolve(here, 'video', name);
mkdirSync(outDir, { recursive: true });

const VOICE_ID = process.env.VOICE_ID || 'nPczCjzI2devNBz1zQrb'; // Brian — same as arabtides-video/scripts/voice.mjs
const ENV_FILE = 'C:/Users/ULTRAPC/Documents/arabtides-videos/arabtides-video/.env';
// Scene starts and end as designed in src/<name>.html (its `var DESIGN = [...]` line, or "design":[...] in a series page's data; seconds)
const html = readFileSync(resolve(here, 'src', `${name}.html`), 'utf8');
const DESIGN = JSON.parse((html.match(/var DESIGN = (\[[^\]]*\])/) || html.match(/"design":(\[[^\]]*\])/))[1]);
// Voice starts this long after each scene starts: first scene 0.5 s, end card 0.45 s, the rest 0.35 s
const FIRST_LEAD = process.env.FIRST_LEAD ? +process.env.FIRST_LEAD : 0.5; // a fast hook can start sooner, e.g. FIRST_LEAD=0.15
const LEAD = Array.from({ length: DESIGN.length - 1 }, (_, i) => i === 0 ? FIRST_LEAD : i === DESIGN.length - 2 ? 0.45 : 0.35);
const TAIL = 0.45;                          // silence after a line before the next scene

// Key lookup: env var, then hermes-dashboard/.env (gitignored), then the old arabtides-video .env
function apiKey() {
  if (process.env.ELEVENLABS_API_KEY) return process.env.ELEVENLABS_API_KEY;
  for (const file of [resolve(here, '..', '.env'), ENV_FILE]) {
    if (!existsSync(file)) continue;
    const line = readFileSync(file, 'utf8').split(/\r?\n/).find(l => l.startsWith('ELEVENLABS_API_KEY='));
    const v = line?.slice('ELEVENLABS_API_KEY='.length).trim().replace(/^["']|["']$/g, '');
    if (v) return v;
  }
  throw new Error('ELEVENLABS_API_KEY missing (put it in hermes-dashboard/.env)');
}

async function eleven(url, body, out, { optional = false } = {}) {
  if (existsSync(out)) { console.log('reuse', out); return true; }
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'xi-api-key': apiKey(), 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
    body: JSON.stringify(body),
  });
  if (!res.ok) { console.log('HTTP', res.status, await res.text()); if (optional) return false; process.exit(1); }
  writeFileSync(out, Buffer.from(await res.arrayBuffer()));
  console.log('saved', out);
  return true;
}

// Growth-Reel rules from brand/PLAYBOOK.md (warnings only; REEL_LONG=1 for long-form/YouTube videos).
// With lines: checks the script. With a total: checks the final length.
function reelCheck(lineAlts, design, total) {
  const w = [], bareOf = s => s.replace(/[ً-ْٰ]/g, '');
  if (lineAlts) {
    lineAlts[0].forEach((h, k) => {
      const words = bareOf(h).split(/\s+/).filter(x => /[ء-ي]/.test(x)).length, tag = lineAlts[0].length > 1 ? ` (hook ${k + 1})` : '';
      if (words > 9) w.push(`hook${tag} has ${words} words; winners average 8. Cut to the promise.`);
      if (/\d|يناير|فبراير|مارس|أبريل|مايو|يونيو|يوليو|أغسطس|سبتمبر|أكتوبر|نوفمبر|ديسمبر|الأحد|الاثنين|الثلاثاء|الأربعاء|الخميس|الجمعة|السبت|غدا|اليوم/.test(bareOf(h)))
        w.push(`hook${tag} names a date or day: dated hooks flop (0.1x-0.5x). Put the date in the payoff, not the hook.`);
      if (/عرب تايدز|تقويم|الدليل|موقع|تطبيق/.test(bareOf(h))) w.push(`hook${tag} is about the product: lead with the viewer's catch, mention ArabTides at the end.`);
      if (/احفظ|شارك|تابع/.test(bareOf(h))) w.push(`hook${tag} opens with an ask ("save/share/follow"): that hook got 0.7x. Ask at the end.`);
    });
    const last = bareOf(lineAlts[lineAlts.length - 1][0]);
    if (!/أرسل|شارك|اكتب|احفظ|تابع/.test(last)) w.push('last line has no single ask (share / comment / save).');
    if (lineAlts.length > 7 && process.env.REEL_LONG !== '1') w.push(`${lineAlts.length} voice lines: growth Reels that worked had 5.`);
  }
  if (total && total > 35 && process.env.REEL_LONG !== '1') w.push(`${total.toFixed(1)} s long: our hits were 29-39 s and niche winners ~28 s. Trim, or set REEL_LONG=1 if this is meant to be long.`);
  return w;
}

const duration = f => parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());

// 1. Voice lines. Each line goes through brand/voice-lexicon.json (word-based shakl, see tools/tashkeel.mjs);
// then every word must carry shakl, or we stop before spending credits (VOICE_LINT=off skips this for old videos).
// Hook variants: a line may hold alternatives "A || B || C"; HOOK=2 voices the 2nd one. Files that depend on it get a
// ".h2" suffix (line-1.h2.mp3, timeline.h2.json, soundtrack.h2.m4a), and render-video.mjs with HOOK=2 writes <name>.h2.mp4.
const rawLines = readFileSync(resolve(here, 'src', `${name}.voice.txt`), 'utf8').replace(/\r/g, '').split('\n').map(s => s.trim()).filter(Boolean)
  .map(t => t.split(/\s*\|\|\s*/));
const HOOK = Math.max(1, +(process.env.HOOK || 1));
const hasVariants = rawLines.some(alts => alts.length > 1);
const SFX = hasVariants ? `.h${HOOK}` : '';
const lineBase = i => `line-${i + 1}${rawLines[i].length > 1 ? `.h${HOOK}` : ''}`;
if (rawLines.some(alts => alts.length > 1 && HOOK > alts.length)) throw new Error(`HOOK=${HOOK} but a line has fewer variants`);
const lines = rawLines.map(alts => applyLexicon(alts[Math.min(HOOK, alts.length) - 1]));
if (lines.length !== DESIGN.length - 1) throw new Error(`need ${DESIGN.length - 1} lines, got ${lines.length}`);
writeFileSync(join(outDir, `voice-spoken${SFX}.txt`), lines.join('\n') + '\n'); // exactly what ElevenLabs reads
reelCheck(rawLines.map(alts => alts.map(a => applyLexicon(a))), DESIGN).forEach(w => console.log('REEL CHECK: ' + w));
const bareWords = lines.flatMap((t, i) => lint(t).map(w => `line ${i + 1}: ${w}`));
if (bareWords.length && process.env.VOICE_LINT !== 'off') {
  console.log('Words without shakl (add them to brand/voice-lexicon.json or vowel them in the .voice.txt):\n  ' + bareWords.join('\n  '));
  process.exit(1);
}
const bodies = []; // the TTS request per line, kept for re-recording after the listening check
for (const [i, text] of lines.entries()) {
  // VOICE_MODEL / VOICE_LANG override the model and force a language (e.g. eleven_v3 + ar) for better Arabic names
  const body = { text, model_id: process.env.VOICE_MODEL || 'eleven_multilingual_v2', voice_settings: { stability: 0.6, similarity_boost: 0.75, style: 0 } };
  if (body.model_id === 'eleven_v3') body.voice_settings.stability = 0.5; // v3 takes 0, 0.5 or 1
  if (process.env.VOICE_LANG) body.language_code = process.env.VOICE_LANG;
  // line-N.json records what line-N.mp3 says; a changed text, model or setting re-records the line automatically
  const base = lineBase(i), mp3 = join(outDir, `${base}.mp3`), meta = join(outDir, `${base}.json`), want = JSON.stringify(body);
  if (existsSync(mp3)) {
    if (!existsSync(meta)) console.log(`note: line ${i + 1} has no record of its text; keeping it (delete ${base}.mp3 to re-record)`);
    else if (readFileSync(meta, 'utf8') !== want) {
      console.log(`line ${i + 1} changed: re-recording`);
      for (const f of readdirSync(outDir)) if (f === `${base}.mp3` || f.startsWith(`${base}.x`)) unlinkSync(join(outDir, f));
    }
  }
  await eleven(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}?output_format=mp3_44100_128`, body, mp3);
  writeFileSync(meta, want);
  bodies[i] = body;
}

// 1b. Listen: a local Whisper model (tools/voice-check.py, offline, no credits) transcribes every line that has not been
// checked with its current text. A garbled or missing word re-records that line once (VOICE_RETRIES, default 1);
// what is still wrong after that is printed as VOICE CHECK so a person listens to it. VOICE_CHECK=off skips this.
const PY = resolve(here, 'Lemo', 'lemo-opuscar', '.venv', 'Scripts', 'python.exe');
function listen(idx) {
  const jf = join(outDir, '.voice-check-jobs.json');
  writeFileSync(jf, JSON.stringify(idx.map(i => ({ file: join(outDir, `${lineBase(i)}.mp3`), text: lines[i] }))));
  const out = execFileSync(PY, [resolve(here, 'tools', 'voice-check.py'), jf],
    { env: { ...process.env, HF_HUB_OFFLINE: '1', PYTHONIOENCODING: 'utf-8' }, stdio: ['ignore', 'pipe', 'ignore'] }).toString();
  unlinkSync(jf);
  return JSON.parse(out).map((r, k) => ({ ...r, i: idx[k] }));
}
if (process.env.VOICE_CHECK !== 'off' && existsSync(PY)) {
  const checkFile = i => join(outDir, `${lineBase(i)}.check.json`);
  const stale = i => !existsSync(checkFile(i)) || JSON.parse(readFileSync(checkFile(i), 'utf8')).text !== lines[i];
  let todo = lines.map((_, i) => i).filter(stale), retries = +(process.env.VOICE_RETRIES ?? 1);
  while (todo.length) {
    console.log(`listening to line(s) ${todo.map(i => i + 1).join(', ')} …`);
    const res = listen(todo);
    for (const r of res) writeFileSync(checkFile(r.i), JSON.stringify({ text: lines[r.i], heard: r.heard, issues: r.issues }, null, 1));
    const bad = res.filter(r => r.issues.some(x => x.kind !== 'extra'));
    if (!bad.length || retries-- <= 0) {
      for (const r of res) for (const x of r.issues)
        console.log(`VOICE CHECK: line ${r.i + 1}: expected «${x.expected}», heard «${x.heard}» (${x.kind}). Listen; if it is wrong, add the word to voice-lexicon.json or rephrase.`);
      break;
    }
    for (const r of bad) {
      console.log(`line ${r.i + 1}: heard «${r.heard}» → re-recording`);
      const base = lineBase(r.i);
      for (const f of readdirSync(outDir)) if (f === `${base}.mp3` || f.startsWith(`${base}.x`)) unlinkSync(join(outDir, f));
      await eleven(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}?output_format=mp3_44100_128`, bodies[r.i], join(outDir, `${base}.mp3`));
    }
    todo = bad.map(r => r.i);
  }
} else if (process.env.VOICE_CHECK !== 'off') console.log('note: no local Whisper (brand/Lemo/lemo-opuscar/.venv), voice lines not checked');

// VOICE_SPEED (e.g. 1.15) speeds every line up with ffmpeg atempo (pitch kept) into line-N.x<speed>.mp3, no new credits;
// the ElevenLabs originals stay cached, so another speed or none (unset) is free too
const SPEED = process.env.VOICE_SPEED ? +process.env.VOICE_SPEED : 1;
const lineFile = (i) => {
  const src = join(outDir, `${lineBase(i)}.mp3`);
  if (SPEED === 1) return src;
  const fast = join(outDir, `${lineBase(i)}.x${SPEED}.mp3`);
  if (!existsSync(fast)) execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', src, '-af', `atempo=${SPEED}`, '-c:a', 'libmp3lame', '-b:a', '128k', fast]);
  return fast;
};

// 2. Timeline: each scene lasts as long as its design length or its voice line, whichever is longer.
// FIT=1 sizes every scene to its voice line alone (no dead air when a line got shorter) and writes the result back
// into the page's `var DESIGN = [...]`, so previews without a timeline and the next run match the voice.
const FIT = !!process.env.FIT;
const voiceLen = lines.map((_, i) => duration(lineFile(i)));
const real = [0];
for (let i = 0; i < voiceLen.length; i++) {
  const need = LEAD[i] + voiceLen[i] + TAIL;
  real.push(+(real[i] + (FIT ? need : Math.max(DESIGN[i + 1] - DESIGN[i], need))).toFixed(3));
}
real[real.length - 1] = +(real[real.length - 1] + 0.8).toFixed(3); // hold the end card
if (FIT && !hasVariants && /var DESIGN = \[[^\]]*\]/.test(html)) {
  const fitted = real.map(x => +x.toFixed(2));
  writeFileSync(resolve(here, 'src', `${name}.html`), html.replace(/var DESIGN = \[[^\]]*\]/, `var DESIGN = [${fitted.join(', ')}]`));
  console.log('FIT: wrote DESIGN =', JSON.stringify(fitted), 'into src/' + name + '.html');
}
// lead = voice offset inside each scene, so a page can time its subtitles to the voice (setTimeline's 2nd argument)
writeFileSync(join(outDir, `timeline${SFX}.json`), JSON.stringify({ design: DESIGN, real, voiceLen, lead: LEAD }, null, 2));
console.log('scene starts (s):', real.join(' · '));
reelCheck(null, null, real[real.length - 1]).forEach(w => console.log('REEL CHECK: ' + w));

// 3. Music bed (by default the same prompt as arabtides-video/scripts/music.mjs), as long as the video.
// If the API refuses (e.g. a key without music permission), the house bed brand/music/calm-bed.mp3 is looped instead.
const musicFile = join(outDir, 'music.mp3');
// After the API refused once, brand/music/.no-music-api skips the call (and its 401 noise) on later videos;
// delete that file when the key gets music permission.
const noMusicApi = resolve(here, 'music', '.no-music-api');
const gotMusic = !existsSync(musicFile) && existsSync(noMusicApi) ? false : await eleven('https://api.elevenlabs.io/v1/music?output_format=mp3_44100_128', {
  model_id: 'music_v1',
  // MUSIC_PROMPT overrides the house bed for Reels that need another mood
  prompt: process.env.MUSIC_PROMPT || 'Instrumental only, no vocals. Calm ambient track with soft warm pads and gentle sparse piano, light ocean mood, slow tempo around 70 BPM, peaceful and steady, suitable under a spoken voiceover.',
  music_length_ms: Math.max(30000, Math.ceil(real[real.length - 1] + 1) * 1000),
  force_instrumental: true,
}, musicFile, { optional: true });
if (!gotMusic) {
  if (!existsSync(noMusicApi)) writeFileSync(noMusicApi, 'ElevenLabs refused music generation (key without music_generation permission). Delete this file to try again.\n');
  const bed = resolve(here, 'music', 'calm-bed.mp3');
  console.log('music: using the house bed', bed);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-stream_loop', '-1', '-i', bed, '-t', String(Math.ceil(real[real.length - 1] + 2)),
    '-c:a', 'libmp3lame', '-b:a', '128k', musicFile]);
}

// 4. Mix: voice lines at their scene starts, music underneath at low volume with fades
const total = real[real.length - 1];
const inputs = [], filters = [];
lines.forEach((_, i) => {
  inputs.push('-i', lineFile(i));
  const ms = Math.round((real[i] + LEAD[i]) * 1000);
  filters.push(`[${i}:a]adelay=${ms}|${ms},aresample=44100[v${i}]`);
});
const m = lines.length;
inputs.push('-i', join(outDir, 'music.mp3'));
// Fade out before the music runs out if a re-voiced video grew longer than its cached music bed
const musicEnd = Math.min(total, duration(join(outDir, 'music.mp3')));
filters.push(`[${m}:a]atrim=0:${musicEnd},asetpts=N/SR/TB,volume=0.18,afade=t=in:d=1,afade=t=out:st=${(musicEnd - 1.5).toFixed(2)}:d=1.5,aresample=44100[mus]`);
filters.push(`${lines.map((_, i) => `[v${i}]`).join('')}[mus]amix=inputs=${m + 1}:duration=longest:normalize=0,atrim=0:${total},loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100[out]`); // Instagram-level loudness
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...inputs, '-filter_complex', filters.join(';'), '-map', '[out]',
  '-c:a', 'aac', '-b:a', '192k', join(outDir, `soundtrack${SFX}.m4a`)], { stdio: 'inherit' });
console.log('wrote', join(outDir, `soundtrack${SFX}.m4a`), `(${total.toFixed(2)} s)`);
