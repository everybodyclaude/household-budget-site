// Drives headless Chrome over the DevTools protocol (Node 22, no packages) to test and screenshot the site.
// Usage: node tools/browse.mjs <url> [--out shot.jpg] [--size 1280x800] [--full] [--eval "js"] [--quality 80]
// Prints console errors, page exceptions and any request that leaves localhost.
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(name);
  return i === -1 ? fallback : args[i + 1];
};
const url = args[0];
const [width, height] = opt('--size', '1280x800').split('x').map(Number);
const out = opt('--out', null);
const script = opt('--eval', null);
const quality = Number(opt('--quality', 82));
const full = args.includes('--full');
const mobile = width < 600;

const port = 9300 + Math.floor(Math.random() * 500);
const chrome = spawn(CHROME, [
  '--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'kitty-chrome-'))}`,
  '--no-first-run', '--hide-scrollbars', '--force-color-profile=srgb', 'about:blank',
], { stdio: 'ignore' });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let target;
for (let i = 0; i < 50 && !target; i++) {
  await sleep(150);
  try {
    const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    target = list.find((t) => t.type === 'page');
  } catch {}
}
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r));
let seq = 0;
const pending = new Map();
const problems = [];
ws.addEventListener('message', (e) => {
  const msg = JSON.parse(e.data);
  if (msg.id && pending.has(msg.id)) {
    pending.get(msg.id)(msg);
    pending.delete(msg.id);
  } else if (msg.method === 'Runtime.exceptionThrown') {
    problems.push(`EXCEPTION ${msg.params.exceptionDetails.exception?.description ?? msg.params.exceptionDetails.text}`);
  } else if (msg.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(msg.params.type)) {
    problems.push(`CONSOLE ${msg.params.type}: ${msg.params.args.map((a) => a.value ?? a.description).join(' ')}`);
  } else if (msg.method === 'Network.requestWillBeSent') {
    const u = msg.params.request.url;
    if (!/^(http:\/\/(localhost|127\.0\.0\.1)|data:|blob:|about:)/.test(u)) problems.push(`EXTERNAL REQUEST ${u}`);
  } else if (msg.method === 'Network.loadingFailed') {
    problems.push(`LOAD FAILED ${msg.params.errorText}`);
  }
});
const send = (method, params = {}) =>
  new Promise((resolve) => {
    const id = ++seq;
    pending.set(id, resolve);
    ws.send(JSON.stringify({ id, method, params }));
  });

await send('Runtime.enable');
await send('Network.enable');
await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
if (mobile) await send('Emulation.setTouchEmulationEnabled', { enabled: true });
await send('Page.navigate', { url });
await sleep(1200);
if (script) {
  const res = await send('Runtime.evaluate', { expression: `(async () => { ${script} })()`, awaitPromise: true, returnByValue: true });
  if (res.result?.exceptionDetails) problems.push(`EVAL ERROR ${res.result.exceptionDetails.exception?.description}`);
  else if (res.result?.result?.value !== undefined) console.log('eval →', JSON.stringify(res.result.result.value, null, 1));
  await sleep(500);
}
if (out) {
  let clip;
  if (full) {
    const m = await send('Page.getLayoutMetrics');
    const h = Math.min(Math.ceil(m.result.cssContentSize.height), 4000);
    await send('Emulation.setDeviceMetricsOverride', { width, height: h, deviceScaleFactor: 1, mobile });
    await sleep(300);
    clip = { x: 0, y: 0, width, height: h, scale: 1 };
  }
  const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality, clip, captureBeyondViewport: full });
  writeFileSync(out, Buffer.from(shot.result.data, 'base64'));
  console.log(`saved ${out}`);
}
console.log(problems.length ? problems.join('\n') : 'no console errors, no external requests');
ws.close();
chrome.kill();
process.exit(0);
