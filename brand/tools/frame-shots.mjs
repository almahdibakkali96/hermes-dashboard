// Render a few moments of brand/src/<name>.html to PNGs (for checking a video before the full render).
// Usage: node brand/tools/frame-shots.mjs <name> <outDir> t1 t2 ...   (uses the voiceover timeline if present)
//   QUERY=?zone   page query (a Story's ?zone shows the sticker area; ?cover hides subtitles)
//   SHEET=1       also writes <outDir>/sheet.jpg, all shots side by side (one image to look at)
//   FULL=1        full-size PNGs instead of half-size JPEGs
//   COVER=1       the Reel cover: ?cover, full size, one time (default 1.0) → brand/video/<video-NN>-cover.png
import { spawn, execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const here = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const COVER = !!process.env.COVER;
let [name, out, ...times] = process.argv.slice(2);
if (COVER) { process.env.QUERY = '?cover'; process.env.FULL = '1'; times = times.length ? times : ['1.0']; }
mkdirSync(out, { recursive: true });
const PORT = 9334; let W = 1080, H = 1920; // a page with window.SIZE (e.g. [1920, 1080]) is shot at that size
const chrome = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const profile = mkdtempSync(join(tmpdir(), 'arabtides-shot-'));
const proc = spawn(chrome, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, '--hide-scrollbars', `--window-size=${W},${H}`, 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let target; for (let i = 0; i < 50 && !target; i++) { try { target = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find(t => t.type === 'page'); } catch { await sleep(200); } }
const ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise(r => ws.addEventListener('open', r, { once: true }));
let id = 0; const pending = new Map();
ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } else if (m.method === 'Runtime.exceptionThrown') console.log('PAGE ERROR', JSON.stringify(m.params.exceptionDetails).slice(0, 600)); else if (m.method === 'Runtime.consoleAPICalled') console.log('console', m.params.args.map(a => a.value).join(' ')); });
const send = (method, params = {}) => new Promise(r => { const n = ++id; pending.set(n, r); ws.send(JSON.stringify({ id: n, method, params })); });
const evaluate = async expr => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) console.log('EVAL ERROR', JSON.stringify(r.result.exceptionDetails).slice(0, 600)); return r.result?.result?.value; };
await send('Page.enable'); await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: pathToFileURL(resolve(here, 'src', `${name}.html`)).href + (process.env.QUERY || '') });
for (let i = 0; i < 150 && !(await evaluate('typeof window.renderAt === "function" && document.readyState === "complete"')); i++) await sleep(100);
const size = await evaluate("window.SIZE || null");
if (size) { [W, H] = size; await send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 1, mobile: false }); }
await evaluate('document.fonts.ready.then(() => true)'); await sleep(600);
const tl = join(here, 'video', name, 'timeline.json');
// same call as render-video.mjs: the scene starts plus the whole timeline, so subtitles line up with the voice
if (existsSync(tl)) { const T = JSON.parse(readFileSync(tl, 'utf8')); await evaluate(`window.setTimeline && window.setTimeline(${JSON.stringify(T.real)}, ${JSON.stringify(T)})`); }
const files = [];
for (const t of times) {
  await evaluate(`Promise.resolve(window.renderAt(${t})).then(() => new Promise(r => requestAnimationFrame(() => r(true))))`);
  const FULL = !!process.env.FULL; const shot = await send('Page.captureScreenshot', FULL ? { format: 'png', clip: { x: 0, y: 0, width: W, height: H, scale: 1 } } : { format: 'jpeg', quality: 80, clip: { x: 0, y: 0, width: W, height: H, scale: 0.5 } });
  const f = join(out, `t${String(t).padStart(6, '0')}.${process.env.FULL ? 'png' : 'jpg'}`);
  writeFileSync(f, Buffer.from(shot.result.data, 'base64')); files.push(f);
}
ws.close(); proc.kill(); try { rmSync(profile, { recursive: true, force: true }); } catch {}
if (COVER) {
  const cover = resolve(here, 'video', name.split('-').slice(0, 2).join('-') + '-cover.png');
  writeFileSync(cover, readFileSync(files[0])); console.log('cover', cover);
}
if (process.env.SHEET && files.length > 1) {
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...files.flatMap(f => ['-i', f]), '-filter_complex', `hstack=${files.length}`, join(out, 'sheet.jpg')]);
  console.log('sheet', join(out, 'sheet.jpg'));
}
console.log('done', times.length);
