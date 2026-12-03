// Records app scenes frame by frame for the presentation videos.
// Chrome runs headless on virtual time, so each take is identical and perfectly smooth.
// Usage: node video/record.mjs <shot-id|all> [--fps 30] [--preview]
import { spawn } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { homedir, tmpdir } from "node:os";
import { SHOTS } from "./shots.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const APP = pathToFileURL(join(HERE, "..", "index.html")).href;
const OUT = join(HERE, "out");
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const FFMPEG = join(homedir(), "Library/Caches/ms-playwright/ffmpeg-1013/ffmpeg-mac");
const args = process.argv.slice(2);
const fps = +(args[args.indexOf("--fps") + 1] || 0) || 30;
const which = args.find(a => !a.startsWith("--") && isNaN(+a)) || "all";
const W = 1920, H = 1080;
const sleep = ms => new Promise(r => setTimeout(r, ms));

// Replaces the page's timers with a clock the recorder advances one frame at a time.
const FAKE_CLOCK = `(() => {
  let now = 0, seq = 0, rafs = [];
  const timers = new Map();
  window.__clock = {
    tick(ms){
      const end = now + ms;
      for (;;) {
        let next = null;
        for (const [id, t] of timers) if (t.at <= end && (!next || t.at < next.t.at || (t.at === next.t.at && t.seq < next.t.seq))) next = { id, t };
        if (!next) break;
        now = next.t.at;
        if (next.t.every) { next.t.at += next.t.every; next.t.seq = ++seq; } else timers.delete(next.id);
        try { next.t.fn(); } catch (e) { console.error(e); }
      }
      now = end;
      const r = rafs; rafs = [];
      for (const f of r) { try { f(now); } catch (e) { console.error(e); } }
    }
  };
  window.setTimeout = (fn, ms = 0, ...a) => { const id = ++seq; timers.set(id, { fn: () => fn(...a), at: now + Math.max(0, ms), seq: id }); return id; };
  window.setInterval = (fn, ms = 0, ...a) => { const id = ++seq; ms = Math.max(1, ms); timers.set(id, { fn: () => fn(...a), at: now + ms, every: ms, seq: id }); return id; };
  window.clearTimeout = window.clearInterval = id => { timers.delete(id); };
  window.requestAnimationFrame = f => { rafs.push(f); return ++seq; };
  window.cancelAnimationFrame = () => {};
  performance.now = () => now;
})();`;

async function cdp(port){
  let list;
  for (let i = 0; i < 50; i++) { try { list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); if (list.some(t => t.type === "page")) break; } catch {} await sleep(200); }
  const ws = new WebSocket(list.find(t => t.type === "page").webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0; const pending = new Map(), waiters = [];
  ws.onmessage = m => {
    const d = JSON.parse(m.data);
    if (d.id && pending.has(d.id)) { const p = pending.get(d.id); pending.delete(d.id); d.error ? p.rej(new Error(d.error.message)) : p.res(d.result); }
    else if (d.method) for (const w of [...waiters]) if (w.method === d.method) { waiters.splice(waiters.indexOf(w), 1); w.res(d.params); }
  };
  return {
    send: (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); }),
    once: method => new Promise(res => waiters.push({ method, res })),
    close: () => ws.close()
  };
}

async function recordShot(shot){
  const port = 9300 + Math.floor(Math.random() * 500);
  const prof = join(tmpdir(), "di-chrome-" + port);
  const chrome = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, `--window-size=${W},${H}`, "--hide-scrollbars", "--no-first-run", "--no-default-browser-check", "--force-color-profile=srgb", "--font-render-hinting=none", "about:blank"], { stdio: "ignore" });
  const c = await cdp(port);
  try {
    await c.send("Page.enable");
    await c.send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: shot.scale || 1, mobile: false });
    await c.send("Page.addScriptToEvaluateOnNewDocument", { source: FAKE_CLOCK });
    const loaded = c.once("Page.loadEventFired");
    await c.send("Page.navigate", { url: `${APP}?film#${shot.view}` });
    await loaded;
    await c.send("Runtime.evaluate", { expression: "document.fonts.ready.then(() => true)", awaitPromise: true });
    await sleep(400);
    const dir = join(OUT, shot.id); rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
    const events = [...shot.events].sort((a, b) => a[0] - b[0]);
    const total = Math.round(shot.dur * fps);
    let ei = 0;
    for (let f = 0; f < total; f++) {
      const t = f / fps;
      while (ei < events.length && events[ei][0] <= t + 1e-6) {
        const r = await c.send("Runtime.evaluate", { expression: events[ei][1], returnByValue: true });
        if (r.exceptionDetails) console.warn(`  ${shot.id} @${events[ei][0]}s: ${r.exceptionDetails.exception?.description || r.exceptionDetails.text}`);
        ei++;
      }
      await c.send("Runtime.evaluate", { expression: `__clock.tick(${1000 / fps})` });
      const { data } = await c.send("Page.captureScreenshot", { format: "jpeg", quality: 95 });
      writeFileSync(join(dir, String(f).padStart(5, "0") + ".jpg"), Buffer.from(data, "base64"));
      if (f % fps === 0) process.stdout.write(`\r  ${shot.id}: ${Math.round(t)}s / ${shot.dur}s   `);
    }
    process.stdout.write(`\r  ${shot.id}: ${total} frames                \n`);
    const webm = join(OUT, shot.id + ".webm");
    // Preview encode with the ffmpeg bundled with Playwright (MJPEG in, VP9 out).
    // The final edit, with voice and music, needs a full ffmpeg.
    await new Promise((res, rej) => {
      const ff = spawn(FFMPEG, ["-y", "-loglevel", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", String(fps), "-i", "pipe:0", "-vf", `scale=${W}:${H}:flags=lanczos,format=yuv420p`, "-c:v", "libvpx-vp9", "-b:v", "8M", "-deadline", "good", "-cpu-used", "4", webm], { stdio: ["pipe", "inherit", "inherit"] });
      ff.on("exit", code => code === 0 ? res() : rej(new Error("ffmpeg exit " + code)));
      (async () => { for (let f = 0; f < total; f++) { const buf = readFileSync(join(dir, String(f).padStart(5, "0") + ".jpg")); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once("drain", r)); } ff.stdin.end(); })();
    });
    console.log("  -> " + webm);
  } finally {
    c.close(); chrome.kill();
    await sleep(300); rmSync(prof, { recursive: true, force: true });
  }
}

const list = which === "all" ? SHOTS : SHOTS.filter(s => s.id === which || s.id.startsWith(which));
if (!list.length) { console.error("No shot matches " + which + ". Shots: " + SHOTS.map(s => s.id).join(", ")); process.exit(1); }
if (!existsSync(OUT)) mkdirSync(OUT, { recursive: true });
for (const s of list) await recordShot(s);

process.exit(0);
