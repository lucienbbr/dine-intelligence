// App scenes for the videos. Each event is [seconds, JavaScript run in the page].
// window.DI is the film-mode API in index.html (setupFilm); S, seat, occupy, newParty are the app's own globals.
// Scene ids match the storyboard in SCRIPT.md.

// Common staging
const at = (hm, auto = false, speed = 1) => `DI.at('${hm}'); DI.auto(${auto}); DI.play(${speed});`;
const trimQueue = n => `S.waitlist.splice(${n}); DI.render();`;
// T12: a party of 3 seated 34 min ago, on course. T4: a party staying past its forecast (red ring).
const seatedTables = `
  DI.freeTable('T12'); { const tb = S.tables.find(t => t.id === 'T12'); occupy(tb, newParty({ name: 'Rao', size: 3, room: '1118', source: 'Host desk' })); tb.seatedAt = S.t - 34; tb.est0 = 59; tb.firstPred = tb.seatedAt + 59; tb.trueDur = 62; }
  DI.freeTable('T4'); { const tb = S.tables.find(t => t.id === 'T4'); occupy(tb, newParty({ name: 'Mehta', size: 4, room: '714', source: 'Host desk' })); tb.seatedAt = S.t - 72; tb.est0 = 64; tb.firstPred = tb.seatedAt + 64; tb.trueDur = 90; }
  DI.render();`;
const longWait = `DI.addParty('Kapoor', 5, '905'); S.waitlist[S.waitlist.length - 1].joinedAt = S.t - 19; DI.render();`;
const allergy = n => `{ const k = S.tickets.filter(k => !k.servedAt && S.t < k.readyAt).sort((a, b) => a.placedAt - b.placedAt)[${n}]; if (k) k.note = 'Nut allergy'; DI.render(); }`;

export const SHOTS = [
  /* ---------------- launch film ---------------- */
  { id: "film-tv-join", view: "tv", dur: 11, events: [
    [0, at("09:10", true) + "DI.frame('#tv');"],
    [1.2, "DI.tap('[data-act=size][data-d=\"1\"]')"],
    [2.4, "DI.tap('[data-act=size][data-d=\"-1\"]')"],
    [4.2, "DI.tap('[data-act=join]')"],
    [5.5, "DI.frame('#tv', 5000, 1.06)"]
  ]},
  { id: "film-host-call", view: "host", dur: 15, events: [
    [0, at("09:10") + trimQueue(3) + "DI.addParty('Fernandes', 2, '1204', true, true); DI.freeTable('T13');"],
    [0.2, "DI.camera('#floor', 1.15, 4200)"],
    [5, "DI.camera(null, 1, 1000)"],
    [6.5, "DI.tap('.qmain[aria-label^=\"Fernandes\"]')"],
    [9.2, "DI.tap('g[data-id=T13]')"]
  ]},
  { id: "film-tv-ready", view: "tv", dur: 7, events: [
    [0, at("09:12") + "DI.addParty('Fernandes', 2, '1204', true, true); DI.freeTable('T13'); seat(S.waitlist.find(p => p.mine), S.tables.find(t => t.id === 'T13')); DI.render();"],
    [0.05, "DI.frame('#tv')"],
    [0.3, "DI.frame('#tv', 6000, 1.08)"]
  ]},
  { id: "film-kitchen", view: "kitchen", dur: 12, events: [
    [0, at("09:14", true, 4) + allergy(1)],
    [1.5, "DI.camera('#tCook .ticket:nth-child(2)', 1.6, 1300)"],
    [5, "DI.camera(null, 1, 1000)"],
    [6.5, "DI.tap('#tCook .ticket:first-child')"],
    [8.5, "DI.camera('.allday', 1.4, 1300)"]
  ]},
  { id: "film-ops", view: "ops", dur: 12, events: [
    [0, at("09:20", true) + longWait],
    [1, "DI.camera('#alerts', 1.3, 1300, 'left')"],
    [5.5, "DI.camera(null, 1, 900)"],
    [6.6, "DI.scrollTo('#measures', 120)"]
  ]},
  { id: "film-plan", view: "plan", dur: 10, events: [
    [0, at("09:20")],
    [0.8, "DI.camera('#outlook', 1.25, 1800)"],
    [4.6, "DI.camera(null, 1, 900)"],
    [5.6, "DI.scrollTo('#heat', 160, 1400)"]
  ]},

  /* ---------------- training: host stand ---------------- */
  { id: "tr-host-overview", view: "host", dur: 9, events: [
    [0, at("09:08") + trimQueue(4)],
    [1, "DI.camera('.hostbar .chips', 1.9, 1300)"],
    [5, "DI.camera('.hostbar .next', 1.9, 1300)"],
    [7.8, "DI.camera(null, 1, 1000)"]
  ]},
  { id: "tr-host-ring", view: "host", dur: 15, events: [
    [0, at("09:08") + trimQueue(4) + seatedTables],
    [1, "DI.camera('g[data-id=T12]', 2.6, 1400)"],
    [8, "DI.camera('g[data-id=T4]', 2.6, 1400)"],
    [13.4, "DI.camera(null, 1, 1100)"]
  ]},
  { id: "tr-host-sheet", view: "host", dur: 12, events: [
    [0, at("09:08") + trimQueue(4) + seatedTables],
    [1, "DI.tap('g[data-id=T12]')"],
    [2.6, "DI.frame('#sheet .sheet', 1300, 0.97)"],
    [10.6, "DI.camera(null, 1, 1000)"]
  ]},
  { id: "tr-host-queue", view: "host", dur: 11, events: [
    [0, at("09:08") + trimQueue(3) + "DI.addParty('Nair', 2, '1517', true);"],
    [1, "DI.camera('.queue', 1.5, 1300)"],
    [9.6, "DI.camera(null, 1, 1000)"]
  ]},
  { id: "tr-host-seat", view: "host", dur: 11, events: [
    [0, at("09:08") + trimQueue(3) + "DI.addParty('Iyer', 4, '812'); DI.freeTable('T10');"],
    [1.2, "DI.tap('.qmain[aria-label^=\"Iyer\"]')"],
    [4.6, "DI.tap('g[data-id=T10]')"]
  ]},
  { id: "tr-host-undo", view: "host", dur: 6, events: [
    [0, at("09:08") + trimQueue(3) + "DI.addParty('Iyer', 4, '812'); DI.freeTable('T10');"],
    [0.3, "DI.tap('.qmain[aria-label^=\"Iyer\"]')"],
    [1.1, "DI.tap('g[data-id=T10]')"],
    [2.8, "DI.tap('.toast [data-act=undo]')"]
  ]},
  { id: "tr-host-reset", view: "host", dur: 14, events: [
    [0, at("09:08") + trimQueue(3) + seatedTables],
    [1, "DI.tap('g[data-id=T12]')"],
    [3.2, "DI.tap('[data-act=leave]')"],
    [5, "DI.camera('g[data-id=T12]', 2.2, 1200)"],
    [8.4, "DI.camera(null, 1, 1000)"],
    [10, "DI.tap('[data-act=ready]')"]
  ]},
  { id: "tr-host-walkin", view: "host", dur: 8, events: [
    [0, at("09:08") + trimQueue(3) + "DI.freeTable('T5');"],
    [1, "DI.tap('g[data-id=T5]')"],
    [2.8, "DI.tap('[data-act=walkin]')"],
    [4.6, "DI.tap('[data-act=walkinSize][data-n=\"2\"]')"]
  ]},
  { id: "tr-host-call", view: "host", dur: 17, events: [
    [0, at("09:08") + trimQueue(2) + "DI.addParty('Nair', 2, '1517', true); DI.freeTable('T13');"],
    [1.2, "DI.tap('.qcard:has(.qmain[aria-label^=\"Nair\"]) [data-act=seat]')"],
    [4.4, "DI.tap('[data-act=tab][data-tab=arriving]')"],
    [5.6, "DI.camera('.queue', 1.4, 1300)"],
    [11, "DI.camera(null, 1, 1000)"],
    [12.5, "DI.tap('[data-act=arrived][data-id=T13]')"]
  ]},
  { id: "tr-host-request", view: "host", dur: 10, events: [
    [0, at("09:08") + "S.reservations.push({ id: S.nid++, name: 'Sato', size: 2, time: Math.ceil((S.t + 30) / 15) * 15, source: 'Room TV', status: 'requested', requestedAt: S.t, room: '1402' }); UI.tab = 'arriving'; DI.render();"],
    [1, "DI.camera('.queue', 1.4, 1300)"],
    [4.6, "DI.tap('[data-act=confirm]')"],
    [8.6, "DI.camera(null, 1, 1000)"]
  ]},

  /* ---------------- training: kitchen ---------------- */
  { id: "tr-kit-overview", view: "kitchen", dur: 8, events: [
    [0, at("09:14", true)],
    [1, "DI.camera('#kbar', 1.6, 1300)"],
    [6.6, "DI.camera(null, 1, 1000)"]
  ]},
  { id: "tr-kit-ticket", view: "kitchen", dur: 12, events: [
    [0, at("09:14", true, 3)],
    [1, "DI.camera('#tCook .ticket:first-child', 1.9, 1300)"],
    [10.6, "DI.camera(null, 1, 1000)"]
  ]},
  { id: "tr-kit-allergy", view: "kitchen", dur: 7, events: [
    [0, at("09:14", true) + allergy(1)],
    [0.8, "DI.camera('#tCook .ticket:nth-child(2) .note', 2.2, 1300)"]
  ]},
  { id: "tr-kit-bump", view: "kitchen", dur: 10, events: [
    [0, at("09:14", true)],
    [1.2, "DI.tap('#tCook .ticket:first-child')"],
    [4.8, "DI.tap('#tReady .ticket:first-child')"]
  ]},
  { id: "tr-kit-allday", view: "kitchen", dur: 10, events: [
    [0, at("09:14", true)],
    [1, "DI.camera('.allday', 1.6, 1300)"],
    [8.6, "DI.camera(null, 1, 1000)"]
  ]},

  /* ---------------- training: operations ---------------- */
  { id: "tr-ops-alerts", view: "ops", dur: 10, events: [
    [0, at("09:20", true) + longWait],
    [1, "DI.camera('#alerts', 1.35, 1300, 'left')"],
    [8.6, "DI.camera(null, 1, 1000)"]
  ]},
  { id: "tr-ops-measures", view: "ops", dur: 12, events: [
    [0, at("09:20", true) + longWait],
    [0.6, "DI.scrollTo('#measures', 140, 1000)"],
    [2, "DI.camera('#measures', 1.3, 1300, 'left')"],
    [10.6, "DI.camera(null, 1, 1000)"]
  ]},
  { id: "tr-ops-chart", view: "ops", dur: 9, events: [
    [0, at("09:20", true) + longWait],
    [0.6, "DI.scrollTo('.ops2', 110, 1000)"],
    [2, "DI.camera('#occChart', 1.35, 1300)"]
  ]},
  { id: "tr-ops-check", view: "ops", dur: 9, events: [
    [0, at("09:20", true) + longWait],
    [0.6, "DI.scrollTo('.ops2', 110, 1000)"],
    [2, "DI.camera('#predLog', 1.45, 1300)"]
  ]},
  { id: "tr-ops-tables", view: "ops", dur: 10, events: [
    [0, at("09:20", true) + longWait],
    [0.6, "DI.scrollTo('#liveTables', 150, 1600)"]
  ]},
  { id: "tr-ops-role", view: "ops", dur: 9, events: [
    [0, at("09:20", true) + longWait],
    [1.2, "DI.tap('[data-role=chef]')"],
    [2.6, "DI.camera('#measures', 1.2, 1300, 'left')"]
  ]}
];
