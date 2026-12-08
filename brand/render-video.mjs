// Render brand/src/<name>.html into an MP4 (1080×1920 or the page's window.SIZE, 30 fps) using installed Chrome + ffmpeg.
// The page must expose window.renderAt(seconds) and window.DURATION.
// Usage:  node brand/render-video.mjs video-01-full-moon   → brand/video/video-01-full-moon.mp4
// If brand/video/<name>/timeline.json and soundtrack.m4a exist (from voiceover.mjs), scenes are
// stretched to the voiceover and the soundtrack is muxed in; otherwise the audio track is silent.
import { spawn, execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const name = process.argv[2] || 'video-01-full-moon';
const FPS = 30, PORT = 9333;
let W = 1080, H = 1920; // a page can set window.SIZE = [w, h], e.g. [1920, 1080] for 16:9 long-form videos
const chrome = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
// HOOK=2 renders hook variant 2 (see voiceover.mjs): the page gets ?hook=2, and timeline/soundtrack/output use the .h2 suffix
const HOOK = process.env.HOOK ? Math.max(1, +process.env.HOOK) : 0, SFX = HOOK ? `.h${HOOK}` : '';
const page = pathToFileURL(resolve(here, 'src', `${name}.html`)).href + (HOOK ? `?hook=${HOOK}` : '');
const frames = mkdtempSync(join(tmpdir(), 'arabtides-frames-'));
const profile = mkdtempSync(join(tmpdir(), 'arabtides-chrome-'));
const outDir = resolve(here, 'video');
mkdirSync(outDir, { recursive: true });

const proc = spawn(chrome, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`,
  '--hide-scrollbars', `--window-size=${W},${H}`, '--force-device-scale-factor=1', 'about:blank'], { stdio: 'ignore' });

const sleep = ms => new Promise(r => setTimeout(r, ms));
let target;
for (let i = 0; i < 50 && !target; i++) {
  try { target = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find(t => t.type === 'page'); } catch { await sleep(200); }
}
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise(r => ws.addEventListener('open', r, { once: true }));
let id = 0; const pending = new Map();
ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } });
// a call Chrome doesn't answer within 90 s stops the render with the frame number instead of hanging for hours
let atFrame = -1;
const send = (method, params = {}) => new Promise((r, rej) => {
  const n = ++id;
  const timer = setTimeout(() => { pending.delete(n); rej(new Error(`Chrome did not answer ${method} within 90 s (frame ${atFrame}, t=${(atFrame / FPS).toFixed(2)} s)`)); }, 90000);
  pending.set(n, m => { clearTimeout(timer); r(m); }); ws.send(JSON.stringify({ id: n, method, params }));
});
const evaluate = async expr => (await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result?.result?.value;

await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
const timelineFile = join(outDir, name, `timeline${SFX}.json`), soundtrack = join(outDir, name, `soundtrack${SFX}.m4a`);
const voiced = existsSync(timelineFile) && existsSync(soundtrack);
// (re)load the page: navigate, wait for it, fonts, size, timeline. Also used every RECYCLE frames (default 240):
// a long footage Reel loads hundreds of big frames and Chrome's memory fills until a screenshot never returns
// (video 73 froze at frames 659 and 747); a fresh page starts empty.
async function openPage() {
  await send('Page.navigate', { url: page });
  for (let i = 0; i < 100 && !(await evaluate('typeof window.renderAt === "function" && document.readyState === "complete"')); i++) await sleep(100);
  await evaluate('document.fonts.ready.then(() => true)');
  const size = await evaluate('window.SIZE || null');
  if (size) { [W, H] = size; await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false }); }
  await sleep(800); // let images and fonts settle
  // 2nd argument: the whole timeline (voice lengths and offsets) for pages that time subtitles to the voice; older pages ignore it
  if (voiced) { const tl = JSON.parse(readFileSync(timelineFile, 'utf8')); await evaluate(`window.setTimeline(${JSON.stringify(tl.real)}, ${JSON.stringify(tl)})`); }
}
await openPage();
const RECYCLE = +(process.env.RECYCLE || 240);
const duration = await evaluate('window.DURATION');
const total = Math.round(duration * FPS);
// FRAME_FORMAT=jpeg (quality 95) captures about 5x faster than PNG; worth it for heavy pages (WebGL, footage)
const FMT = process.env.FRAME_FORMAT === 'jpeg' ? 'jpeg' : 'png', EXT = FMT === 'jpeg' ? 'jpg' : 'png';
const t0 = Date.now();
for (let f = 0; f < total; f++) {
  atFrame = f;
  if (f && RECYCLE && f % RECYCLE === 0) await openPage();
  // renderAt may return a promise (e.g. a page that loads footage frames on demand); wait for it (at most 10 s), then one paint
  await evaluate(`Promise.race([Promise.resolve(window.renderAt(${(f / FPS).toFixed(4)})), new Promise(r => setTimeout(r, 10000))]).then(() => new Promise(r => requestAnimationFrame(() => r(true))))`);
  const shot = await send('Page.captureScreenshot', { format: FMT, ...(FMT === 'jpeg' ? { quality: 95 } : {}), clip: { x: 0, y: 0, width: W, height: H, scale: 1 } });
  writeFileSync(join(frames, `f${String(f).padStart(4, '0')}.${EXT}`), Buffer.from(shot.result.data, 'base64'));
  if (f % 60 === 0) process.stdout.write(`frame ${f}/${total}${f ? ` · ${((Date.now() - t0) / f / 1000).toFixed(2)} s/frame` : ''}\n`);
}
ws.close(); proc.kill();

const out = join(outDir, `${name}${SFX}.mp4`);
// Silent AAC track so every app treats it as a normal video; add music in Instagram.
const audio = voiced ? ['-i', soundtrack] : ['-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=44100'];
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', join(frames, `f%04d.${EXT}`),
  ...audio, '-shortest',
  '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-crf', '18', '-preset', 'slow', '-movflags', '+faststart',
  '-c:a', 'aac', '-b:a', '128k', out], { stdio: 'inherit' });
rmSync(frames, { recursive: true, force: true });
try { rmSync(profile, { recursive: true, force: true }); } catch {}
console.log('wrote', out);
