// Builds a finished video: timeline -> frames (compose.html in headless Chrome) -> H.264, then voice + music mix.
// Usage: node video/edit/make.mjs <launch|host|kit|ops> [--from sec --to sec] (range renders a preview slice, no audio)
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, existsSync, readdirSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { tmpdir } from "node:os";

const HERE = dirname(fileURLToPath(import.meta.url));
const VIDEO = join(HERE, "..");
const SCR = join(VIDEO, "..", "..");                 // scratchpad
const FF = join(SCR, "tools/node_modules/ffmpeg-static/ffmpeg");
const STOCK = join(SCR, "stock"), AUDIO = join(SCR, "audio"), WORK = join(SCR, "work");
const APPOUT = join(VIDEO, "out");
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const FPS = 30, W = 1920, H = 1080;
const args = process.argv.slice(2);
const which = args[0];
const opt = k => { const i = args.indexOf("--" + k); return i < 0 ? null : +args[i + 1]; };
const sleep = ms => new Promise(r => setTimeout(r, ms));

const rows = Object.fromEntries(JSON.parse(readFileSync(join(VIDEO, "vo.json"), "utf8")));
const segFile = { launch: "seg-launch.json", host: "seg-host.json", kit: "seg-kit.json", ops: "seg-ops.json" }[which];
if (!segFile) { console.error("Pick launch, host, kit or ops"); process.exit(1); }
const SEG = Object.fromEntries(JSON.parse(readFileSync(join(AUDIO, segFile), "utf8")).map(r => [r[0], [r[1], r[2]]]));

/* ---------- shot helpers ---------- */
const stock = (clip, offset, dur, extra = {}) => ({ kind: "stock", clip, offset, dur, ...extra });
const app = (scene, dur, extra = {}) => ({ kind: "app", scene, dur, ...extra });
const device = (scene, device, bg, label, dur, extra = {}) => ({ kind: "device", scene, device, bgClip: bg, label, dur, ...extra });

/* ---------- the four edits ---------- */
const EDITS = {
  launch: { music: "music-launch.mp3", musicVol: 0.42, caps: false, shots: [
    stock(40710974, 0.5, 7, { vo: "L01", lead: 1.2, xin: 0, push: [1.0, 1.08] }),
    stock(27967697, 0.2, 5, { vo: "L02", lead: 0.3 }),
    stock(8061373, 11, 6.5, { vo: "L03", lead: 0.3 }),
    { kind: "title", h: "Dine Intelligence", p: "Breakfast capacity and guest experience", dur: 8.2, vo: "T01", lead: 1.0 },
    stock(6235530, 4, 4.2, { vo: "L04", lead: 0.8 }),
    device("film-tv-join", "tv", [6235530, 8], { kick: "In-room TV", h: "Join the queue without leaving the room" }, 11, { vo: "A01", lead: 1.0, zoom: 1.035 }),
    stock(8811078, 2, 3.4),
    device("film-host-call", "tablet", [8811078, 5], { kick: "Host stand", h: "Every table's next free time, at a glance" }, 15, { vo: "A02", lead: 0.8 }),
    device("film-tv-ready", "tv", [6235530, 12], { kick: "In-room TV", h: "Called down at the right moment" }, 7, { vo: "A03", lead: 0.8, zoom: 1.035 }),
    stock(36747875, 0.4, 5),
    device("film-kitchen", "wall", [36747875, 3], { kick: "Kitchen screen", h: "Oldest first, every allergy flagged" }, 12, { vo: "A04", lead: 0.6 }),
    stock(8814722, 0.5, 4),
    device("film-ops", "laptop", [8814722, 2], { kick: "Operations", h: "Only what needs a manager" }, 12, { vo: "A05", lead: 0.6 }),
    device("film-plan", "laptop", [8814722, 5], { kick: "Planning", h: "Next Sunday, staffed in advance" }, 10, { vo: "A06", lead: 0.6 }),
    stock(6466351, 9, 4.5, { vo: "L08", lead: 1.4 }),
    stock(8939117, 1, 5.5, { push: [1.02, 1.08] }),
    { kind: "end", h: "Dine Intelligence", p: "Starting with breakfast, at a first group of pilot hotels.", fine: "Concept prototype · simulated data · not an IHCL product", dur: 9, vo: "T02", lead: 1.0 }
  ]},
  host: { music: "music-training.mp3", musicVol: 0.2, caps: true, shots: [
    stock(8811078, 6, 5, { vo: "H00", lead: 0.8, xin: 0, title: { kick: "Dine Intelligence · Training 1 of 3", h: "Host stand", p: "Run the door with the live floor and the forecast" } }),
    app("tr-host-overview", 9, { vo: "H01", step: { n: "01", label: "The top bar" } }),
    app("tr-host-ring", 15, { vo: "H02", step: { n: "02", label: "Read a table" } }),
    app("tr-host-sheet", 12, { vo: "H03", step: { n: "03", label: "Table details" } }),
    app("tr-host-queue", 11, { vo: "H04", step: { n: "04", label: "The queue" } }),
    app("tr-host-seat", 11, { vo: "H05", step: { n: "05", label: "Seat a party" } }),
    app("tr-host-undo", 6, { vo: "H06", step: { n: "06", label: "Undo" } }),
    app("tr-host-reset", 14, { vo: "H07", step: { n: "07", label: "Reset a table" } }),
    app("tr-host-walkin", 8, { vo: "H08", step: { n: "08", label: "Walk-ins" } }),
    app("tr-host-call", 17, { vo: "H09", step: { n: "09", label: "Guests in their room" } }),
    app("tr-host-request", 10, { vo: "H10", step: { n: "10", label: "Room requests" } }),
    { kind: "card", kick: "Remember", h: "Tap a party. Tap a table.<br>Undo if needed.", dur: 6.5, vo: "H11", lead: 0.8 }
  ]},
  kit: { music: "music-training.mp3", musicVol: 0.2, caps: true, shots: [
    stock(35161739, 1, 6.5, { vo: "K00", lead: 0.8, xin: 0, title: { kick: "Dine Intelligence · Training 2 of 3", h: "Kitchen screen", p: "What to cook next, read from across the pass" } }),
    app("tr-kit-overview", 8, { vo: "K01", step: { n: "01", label: "The top figures" } }),
    app("tr-kit-ticket", 12, { vo: "K02", step: { n: "02", label: "Read a ticket" } }),
    app("tr-kit-allergy", 7, { vo: "K03", step: { n: "03", label: "Allergies" } }),
    app("tr-kit-bump", 10, { vo: "K04", step: { n: "04", label: "Bump a ticket" } }),
    app("tr-kit-allday", 10, { vo: "K05", step: { n: "05", label: "All day" } }),
    { kind: "card", kick: "Remember", h: "Oldest first.<br>Tap when ready. Tap when gone.", dur: 6.5, vo: "K06", lead: 0.8 }
  ]},
  ops: { music: "music-training.mp3", musicVol: 0.2, caps: true, shots: [
    stock(8814722, 1, 6.5, { vo: "O00", lead: 0.8, xin: 0, title: { kick: "Dine Intelligence · Training 3 of 3", h: "Operations", p: "For managers, every fifteen minutes during service" } }),
    app("tr-ops-alerts", 10, { vo: "O01", step: { n: "01", label: "Alerts" } }),
    app("tr-ops-measures", 12, { vo: "O02", step: { n: "02", label: "Measures vs target" } }),
    app("tr-ops-chart", 9, { vo: "O03", step: { n: "03", label: "Occupancy vs forecast" } }),
    app("tr-ops-check", 9, { vo: "O04", step: { n: "04", label: "Forecast check" } }),
    app("tr-ops-tables", 10, { vo: "O05", step: { n: "05", label: "Tables in service" } }),
    app("tr-ops-role", 9, { vo: "O06", step: { n: "06", label: "Views by role" } }),
    { kind: "card", kick: "Remember", h: "If it says nothing needs you,<br>nothing does.", dur: 6, vo: "O07", lead: 0.6 }
  ]}
};

/* ---------- build timeline ---------- */
const E = EDITS[which];
const XF = 0.5, TAIL = 0.9;
mkdirSync(WORK, { recursive: true });
const voPlaced = [];
let t = 0;
E.shots.forEach((s, i) => {
  const xin = s.xin ?? (i === 0 ? 0 : XF);
  s.start = i === 0 ? 0 : t - xin; s.xin = xin;
  if (s.vo) {
    const [a, b] = SEG[s.vo]; s.lead ??= 0.7;
    s.dur = Math.max(s.dur, s.lead + (b - a) + TAIL + (E.shots[i + 1]?.xin ?? XF));
    voPlaced.push({ code: s.vo, a, b, at: s.start + s.lead });
  }
  t = s.start + s.dur;
});
const total = +t.toFixed(3);

// frames for each shot
function extractStock(clip, offset, dur){
  const dir = join(STOCK, "frames", `${clip}_${offset}_${dur}`);
  if (existsSync(dir) && readdirSync(dir).length > 10) return dir;
  mkdirSync(dir, { recursive: true });
  spawnSync(FF, ["-hide_banner", "-loglevel", "error", "-ss", String(offset), "-t", String(dur + 0.3), "-i", join(STOCK, clip + ".mp4"),
    "-vf", `scale=${W}:${H}:force_original_aspect_ratio=increase:flags=lanczos,crop=${W}:${H},fps=${FPS}`, "-q:v", "2", "-start_number", "0", join(dir, "%05d.jpg")], { stdio: "inherit" });
  return dir;
}
function still(clip, sec){
  const f = join(STOCK, "frames", `still_${clip}_${sec}.jpg`);
  if (!existsSync(f)) { mkdirSync(dirname(f), { recursive: true }); spawnSync(FF, ["-hide_banner", "-loglevel", "error", "-ss", String(sec), "-i", join(STOCK, clip + ".mp4"), "-frames:v", "1", "-vf", "scale=1280:-2", "-q:v", "3", f]); }
  return f;
}
for (const s of E.shots) {
  if (s.kind === "stock") { s.frames = extractStock(s.clip, s.offset, s.dur); s.offset = 0; }
  if (s.kind === "app" || s.kind === "device") { s.frames = join(APPOUT, s.scene); if (!existsSync(s.frames)) throw new Error("Missing scene " + s.scene); }
  if (s.frames) s.n = readdirSync(s.frames).filter(f => f.endsWith(".jpg")).length;
  if (s.kind === "device") s.bg = still(...s.bgClip);
}

// captions: each voice line split into readable chunks, timed by characters
const caps = [];
if (E.caps) for (const v of voPlaced) {
  const text = rows[v.code]; const parts = [];
  for (const sent of text.match(/[^.?!]+[.?!]+/g) || [text]) {
    let s = sent.trim();
    while (s.length > 86) { const cut = s.lastIndexOf(",", 80) > 30 ? s.lastIndexOf(",", 80) + 1 : s.lastIndexOf(" ", 80); parts.push(s.slice(0, cut).trim()); s = s.slice(cut).trim(); }
    parts.push(s);
  }
  // merge very short parts with the next
  const merged = []; for (const p of parts) { if (merged.length && (merged[merged.length - 1].length + p.length < 70)) merged[merged.length - 1] += " " + p; else merged.push(p); }
  const len = v.b - v.a, chars = merged.reduce((n, p) => n + p.length, 0); let c = 0;
  merged.forEach((p, k) => { const a = v.at + len * c / chars; c += p.length; const b = k === merged.length - 1 ? v.at + len + 0.4 : v.at + len * c / chars; caps.push({ a: +a.toFixed(3), b: +b.toFixed(3), text: p }); });
}
// SRT for every edit
const srtT = s => { const ms = Math.round(s * 1000); const h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, ss = Math.floor(ms / 1000) % 60; return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(ss).padStart(2, "0")},${String(ms % 1000).padStart(3, "0")}`; };
const srt = voPlaced.map((v, i) => `${i + 1}\n${srtT(v.at)} --> ${srtT(v.at + v.b - v.a + 0.3)}\n${rows[v.code]}\n`).join("\n");

const TL = { total, xf: XF, fadeIn: 0.8, fadeOut: 1.8, capStyle: "band", caps,
  shots: E.shots.map(s => ({ kind: s.kind, start: +s.start.toFixed(3), dur: +s.dur.toFixed(3), xin: s.xin, frames: s.frames, n: s.n, offset: 0, push: s.push, title: s.title, step: s.step, device: s.device, zoom: s.zoom, bg: s.bg, label: s.label, h: s.h, p: s.p, kick: s.kick, fine: s.fine })) };
const OUTDIR = join(VIDEO, "final"); mkdirSync(OUTDIR, { recursive: true });
writeFileSync(join(WORK, which + ".timeline.json"), JSON.stringify({ ...TL, vo: voPlaced }, null, 1));
writeFileSync(join(OUTDIR, which + ".srt"), srt);
console.log(`${which}: ${E.shots.length} shots, ${total.toFixed(1)} s`);
for (const s of E.shots) console.log(`  ${s.start.toFixed(2).padStart(7)}  ${s.dur.toFixed(2).padStart(6)}  ${s.kind.padEnd(6)} ${s.scene || s.clip || s.h || ""}${s.vo ? "  [" + s.vo + "]" : ""}`);

/* ---------- render frames ---------- */
async function cdp(port){
  let list;
  for (let i = 0; i < 60; i++) { try { list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); if (list.some(t => t.type === "page")) break; } catch {} await sleep(200); }
  const ws = new WebSocket(list.find(t => t.type === "page").webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0; const pending = new Map(), waiters = [];
  ws.onmessage = m => { const d = JSON.parse(m.data);
    if (d.id && pending.has(d.id)) { const p = pending.get(d.id); pending.delete(d.id); d.error ? p.rej(new Error(d.error.message)) : p.res(d.result); }
    else if (d.method) for (const w of [...waiters]) if (w.method === d.method) { waiters.splice(waiters.indexOf(w), 1); w.res(d.params); } };
  return { send: (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); }),
    once: method => new Promise(res => waiters.push({ method, res })), close: () => ws.close() };
}

const from = opt("from") ?? 0, to = Math.min(opt("to") ?? total, total);
const preview = opt("from") != null || opt("to") != null;
const silent = join(WORK, which + (preview ? `.preview` : "") + ".video.mp4");
const port = 9800 + Math.floor(Math.random() * 150);
const prof = join(tmpdir(), "di-compose-" + port);
const chrome = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, `--window-size=${W},${H}`, "--hide-scrollbars", "--no-first-run", "--force-color-profile=srgb", "--allow-file-access-from-files", "about:blank"], { stdio: "ignore" });
const c = await cdp(port);
try {
  await c.send("Page.enable");
  await c.send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 1, mobile: false });
  const loaded = c.once("Page.loadEventFired");
  await c.send("Page.navigate", { url: pathToFileURL(join(HERE, "compose.html")).href });
  await loaded;
  const r = await c.send("Runtime.evaluate", { expression: `SETUP(${JSON.stringify(TL)})`, awaitPromise: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description);
  await sleep(300);
  const ff = spawn(FF, ["-y", "-loglevel", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", String(FPS), "-i", "pipe:0",
    "-c:v", "libx264", "-preset", preview ? "veryfast" : "medium", "-crf", preview ? "24" : "17", "-pix_fmt", "yuv420p", "-movflags", "+faststart", silent], { stdio: ["pipe", "inherit", "inherit"] });
  const done = new Promise((res, rej) => ff.on("exit", code => code === 0 ? res() : rej(new Error("ffmpeg " + code))));
  const f0 = Math.round(from * FPS), f1 = Math.round(to * FPS);
  for (let f = f0; f < f1; f++) {
    const e = await c.send("Runtime.evaluate", { expression: `FRAME(${(f / FPS).toFixed(4)})`, awaitPromise: true });
    if (e.exceptionDetails) throw new Error(e.exceptionDetails.exception?.description);
    const { data } = await c.send("Page.captureScreenshot", { format: "jpeg", quality: 94 });
    const buf = Buffer.from(data, "base64");
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once("drain", r));
    if (f % FPS === 0) process.stdout.write(`\r  frames ${f - f0}/${f1 - f0}   `);
  }
  ff.stdin.end(); await done; process.stdout.write("\n");
} finally { c.close(); chrome.kill(); await sleep(300); rmSync(prof, { recursive: true, force: true }); }
if (preview) { console.log("preview -> " + silent); process.exit(0); }

/* ---------- audio: voice lines placed on the timeline, music ducked under the voice ---------- */
const vo = join(AUDIO, "vo-" + which + ".mp3"), music = join(AUDIO, E.music);
const parts = voPlaced.map((v, i) => { const a = Math.max(0, v.a - 0.06), b = v.b + 0.14, ms = Math.round((v.at - 0.06) * 1000);
  return `[0:a]atrim=${a}:${b},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,afade=t=in:d=0.03,afade=t=out:st=${(b - a - 0.06).toFixed(3)}:d=0.06,adelay=${ms}|${ms}[v${i}]`; });
const fc = [...parts,
  `${voPlaced.map((_, i) => `[v${i}]`).join("")}amix=inputs=${voPlaced.length}:normalize=0,apad=whole_dur=${total},atrim=0:${total},volume=1.0[vo]`,
  `[vo]asplit[vo1][vo2]`,
  `[1:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:${total},asetpts=PTS-STARTPTS,volume=${E.musicVol},afade=t=in:d=1.5,afade=t=out:st=${(total - 4).toFixed(2)}:d=4[mu]`,
  `[mu][vo2]sidechaincompress=threshold=0.025:ratio=5:attack=40:release=700:makeup=1[md]`,
  `[vo1][md]amix=inputs=2:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000[out]`].join(";");
const final = join(OUTDIR, { launch: "Dine-Intelligence_Launch-Film.mp4", host: "Dine-Intelligence_Training-1_Host-Stand.mp4", kit: "Dine-Intelligence_Training-2_Kitchen.mp4", ops: "Dine-Intelligence_Training-3_Operations.mp4" }[which]);
const a = spawnSync(FF, ["-y", "-hide_banner", "-loglevel", "error", "-i", vo, "-stream_loop", "-1", "-i", music, "-i", silent, "-filter_complex", fc,
  "-map", "2:v", "-map", "[out]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-t", String(total), "-movflags", "+faststart", final], { stdio: "inherit" });
if (a.status !== 0) process.exit(1);
console.log("-> " + final);
process.exit(0);
