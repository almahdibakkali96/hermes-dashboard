// Phone-size screenshots of the live site (or any URL), for Reels that show the site itself.
// Usage: node brand/tools/site-shots.mjs <shots.json> <outDir>
//   shots.json: [{ "name": "home", "url": "https://www.arabtides.com/", "js": "optional code run after load", "wait": 1500,
//                  "full": false, "selector": "optional CSS selector to scroll to before the shot" }]
// Viewport 430x932 CSS px at DPR 2.5 (1075 px wide); "full": true captures the whole page height.
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const [spec, out] = process.argv.slice(2);
const shots = JSON.parse(readFileSync(spec, 'utf8'));
mkdirSync(out, { recursive: true });
const PORT = 9336, W = 430, H = 932, DPR = 2.5;
const chrome = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const profile = mkdtempSync(join(tmpdir(), 'arabtides-site-'));
const proc = spawn(chrome, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, '--hide-scrollbars', `--window-size=${W},${H}`, 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let target; for (let i = 0; i < 50 && !target; i++) { try { target = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find(t => t.type === 'page'); } catch { await sleep(200); } }
const ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise(r => ws.addEventListener('open', r, { once: true }));
let id = 0; const pending = new Map();
ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } });
const send = (method, params = {}) => new Promise(r => { const n = ++id; pending.set(n, r); ws.send(JSON.stringify({ id: n, method, params })); });
const evaluate = async expr => (await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result?.result?.value;
await send('Page.enable'); await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: DPR, mobile: true });
await send('Emulation.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36' });
for (const s of shots) {
  await send('Page.navigate', { url: s.url });
  for (let i = 0; i < 100 && (await evaluate('document.readyState')) !== 'complete'; i++) await sleep(150);
  await evaluate('document.fonts.ready.then(() => true)');
  // hide cookie bars or install prompts if any
  await evaluate(`document.querySelectorAll('[data-cookie], .cookie-banner').forEach(e => e.remove()); true`);
  if (s.selector) await evaluate(`(() => { const e = document.querySelector(${JSON.stringify(s.selector)}); if (e) window.scrollTo(0, e.getBoundingClientRect().top + scrollY - ${s.offset || 70}); return true; })()`);
  if (s.js) await evaluate(`(async () => { ${s.js} })().then(() => true)`);
  await sleep(s.wait || 1500);
  let params = { format: 'png' };
  if (s.full) {
    const h = await evaluate('Math.ceil(document.documentElement.scrollHeight)');
    await evaluate('window.scrollTo(0, 0); true'); await sleep(300);
    params = { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: W, height: Math.min(h, s.maxH || 9000), scale: 1 } };
  }
  const shot = await send('Page.captureScreenshot', params);
  writeFileSync(join(out, `${s.name}.png`), Buffer.from(shot.result.data, 'base64'));
  console.log('shot', s.name);
}
ws.close(); proc.kill(); try { rmSync(profile, { recursive: true, force: true }); } catch {}
