// your-week (DoFast 16): app explainer - "how long did you fast last Tuesday?" -> History + Stats show it.
// STYLE: NIGHT KITCHEN NEON (same room as 15, 17-20) + the REAL DoFast store screens (assets/img, untouched pixels):
// 06-history (rows, "Tue, Dec 8 - 19h 5m"), 07-stats (Weekly Chart, Tue bar 19.1). The weight card on 07 is never
// highlighted (no body claims). Content stays above the caption band (~y 1240-1340). Time only from hf-seek.
const { S, W, LEAD, BRAND = {} } = window.__EV;
const IDS = Object.keys(S);
const at = (id, word, n = 1, fb = 0.3) => {
  const k = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
  const hits = W[id].words.filter((w) => k(w.text).startsWith(k(word)));
  return hits[n - 1] ? hits[n - 1].start : S[id][1] * fb;
};
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const sm = (a, b, v) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const sceneOf = (t) => { let id = IDS[0]; for (const k of IDS) if (t >= S[k][0]) id = k; return { id, u: t - S[id][0] - LEAD, d: S[id][1] }; };

const cv = document.getElementById("world");
const x = cv.getContext("2d");
const LINE = "#f4f6ff", INK = "#141821";
const RED = "#ff3b47", GRN = "#2ee88a", VIO = "#8f6bff", ORG = "#ff9f1c", YEL = "#ffd84a";
const CX = 480, TAU = Math.PI * 2;
const FONT = (px, w = 900) => `${w} ${px}px Inter, "Helvetica Neue", Arial, sans-serif`;

const IMG = {};
const loadImg = (k) => new Promise((ok) => { const i = new Image(); i.onload = () => { IMG[k] = i; ok(); }; i.onerror = () => ok(); i.src = `assets/img/${k}.png`; });
const NAMES = ["06-history", "07-stats"];
const ready = Promise.all(NAMES.map(loadImg));
const SW = 1290, SH = 2796;

function rr(X, Y, w, h, r) {
  x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r);
  x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath();
}
const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));

function room(day) {
  const wall = mix([18, 20, 38], [70, 44, 40], day);
  x.fillStyle = `rgb(${wall})`; x.fillRect(0, 0, 1080, 1920);
  const WX = 700, WY = 120, WW = 300, WH = 340;
  const sky = x.createLinearGradient(0, WY, 0, WY + WH);
  sky.addColorStop(0, `rgb(${mix([8, 12, 40], [255, 150, 90], day)})`); sky.addColorStop(1, `rgb(${mix([30, 30, 80], [255, 210, 140], day)})`);
  x.fillStyle = sky; rr(WX, WY, WW, WH, 18); x.fill();
  x.save(); rr(WX, WY, WW, WH, 18); x.clip();
  if (day < 0.99) { x.globalAlpha = 1 - day; x.fillStyle = "#f3f0d8"; x.shadowColor = "#fff6c8"; x.shadowBlur = 40; x.beginPath(); x.arc(WX + 200, WY + 100, 42, 0, TAU); x.fill();
    x.shadowBlur = 0; x.fillStyle = `rgb(${mix([8, 12, 40], [255, 150, 90], day)})`; x.beginPath(); x.arc(WX + 218, WY + 86, 37, 0, TAU); x.fill(); x.globalAlpha = 1; }
  x.restore();
  x.strokeStyle = "#0c0d16"; x.lineWidth = 14; rr(WX, WY, WW, WH, 18); x.stroke();
  x.beginPath(); x.moveTo(WX + WW / 2, WY); x.lineTo(WX + WW / 2, WY + WH); x.moveTo(WX, WY + WH / 2); x.lineTo(WX + WW, WY + WH / 2); x.stroke();
  x.fillStyle = `rgb(${mix([10, 11, 20], [40, 26, 24], day)})`; x.fillRect(0, 1250, 1080, 670);
  x.fillStyle = `rgb(${mix([40, 42, 64], [120, 80, 64], day)})`; x.fillRect(0, 1240, 1080, 22);
  const v = x.createLinearGradient(0, 0, 0, 1920);
  v.addColorStop(0, "rgba(0,0,0,0.5)"); v.addColorStop(0.3, "rgba(0,0,0,0)"); v.addColorStop(0.8, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,0.6)");
  x.fillStyle = v; x.fillRect(0, 0, 1080, 1920);
}

const flash = (u, T) => 1 + 0.14 * Math.exp(-Math.pow((u - T - 0.12) / 0.12, 2));
const buzz = (u, T) => { const p = (u - T) / 0.28; if (p <= 0) return 0; if (p >= 1) return 1; return [0.9, 0.2, 1, 0.4, 1][Math.floor(p * 5)]; };
function neon(txt, X, Y, px, col, T, u, maxW = 780, solid = false) {
  const k = buzz(u, T); if (k <= 0.01) return;
  x.save(); x.font = FONT(px); const w = x.measureText(txt).width; const s = w + 80 > maxW ? maxW / (w + 80) : 1;
  x.translate(X, Y); const f = flash(u, T); x.scale(s * f, s * f);
  const W2 = w / 2 + 40, H2 = px * 0.72;
  x.globalAlpha *= cl(k * 1.2);
  x.fillStyle = solid ? col : "rgba(10,8,14,0.88)"; rr(-W2, -H2, W2 * 2, H2 * 2, 22); x.fill();
  x.shadowColor = col; x.shadowBlur = 30 * k; x.strokeStyle = col; x.lineWidth = 6; rr(-W2, -H2, W2 * 2, H2 * 2, 22); x.stroke();
  x.fillStyle = solid ? INK : col; x.textAlign = "center"; x.textBaseline = "middle"; x.shadowBlur = solid ? 0 : 26 * k;
  x.fillText(txt, 0, px * 0.05);
  if (!solid) { x.shadowBlur = 0; x.globalAlpha *= 0.55; x.fillStyle = "#ffffff"; x.fillText(txt, 0, px * 0.05); }
  x.restore();
}

// phone with a real screenshot; view {fx, fy, z}: image point moves to the screen centre as z grows
function phone(img, X, Y, H, view, a, tilt = 0) {
  if (a <= 0.01 || !IMG[img]) return null;
  const bez = 16, sw = H * SW / SH, sh = H, sc = (sw / SW) * view.z;
  const k = cl((view.z - 1) / 0.6);
  let dx = (sw / 2 - view.fx * sc) * k, dy = (sh / 2 - view.fy * sc) * k;
  dx = Math.min(0, Math.max(sw - SW * sc, dx)); dy = Math.min(0, Math.max(sh - SH * sc, dy));
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.rotate(tilt * Math.PI / 180);
  x.shadowColor = "rgba(0,0,0,0.7)"; x.shadowBlur = 50; x.fillStyle = "#07070a"; rr(-sw / 2 - bez, -sh / 2 - bez, sw + bez * 2, sh + bez * 2, 58); x.fill();
  x.shadowBlur = 0; x.strokeStyle = "#3a3a46"; x.lineWidth = 4; rr(-sw / 2 - bez, -sh / 2 - bez, sw + bez * 2, sh + bez * 2, 58); x.stroke();
  x.save(); rr(-sw / 2, -sh / 2, sw, sh, 44); x.clip();
  x.drawImage(IMG[img], -sw / 2 + dx, -sh / 2 + dy, SW * sc, SH * sc);
  x.restore();
  return { map: (px, py) => [-sw / 2 + dx + px * sc, -sh / 2 + dy + py * sc], done: () => x.restore() };
}
function ring(P, r, col, a, u) {
  if (!P || a <= 0.01) return;
  const [x0, y0] = P.map(r[0], r[1]), [x1, y1] = P.map(r[2], r[3]);
  const p = 1 + 0.04 * Math.sin(u * 9);
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, w = (x1 - x0) * p, h = (y1 - y0) * p;
  x.save(); x.globalAlpha *= a; x.shadowColor = col; x.shadowBlur = 30; x.strokeStyle = col; x.lineWidth = 7;
  rr(cx - w / 2, cy - h / 2, w, h, Math.min(h / 2, 30)); x.stroke(); x.restore();
}

// the "memory" card: a day with no number, only question marks
function dayCard(X, Y, a, u, wob) {
  if (a <= 0.01) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.rotate((-3 + Math.sin(u * 14) * 2.5 * wob) * Math.PI / 180);
  x.fillStyle = "#14131c"; x.shadowColor = VIO; x.shadowBlur = 34; rr(-230, -260, 460, 520, 36); x.fill(); x.shadowBlur = 0;
  x.strokeStyle = VIO; x.lineWidth = 7; rr(-230, -260, 460, 520, 36); x.stroke();
  x.fillStyle = RED; x.save(); x.beginPath(); x.rect(-230, -260, 460, 120); x.clip(); rr(-230, -260, 460, 240, 36); x.fill(); x.restore();
  x.fillStyle = "#fff"; x.font = FONT(78); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("TUESDAY", 0, -198);
  const fl = 0.6 + 0.4 * Math.abs(Math.sin(u * 5));
  x.globalAlpha *= fl; x.fillStyle = LINE; x.font = FONT(210); x.fillText("??h", 0, 50);
  x.restore();
}

// image-space rects on the real screenshots (1290x2796)
const R_ROWS = [55, 1220, 1235, 2210];      // 06: history rows
const R_TUE_ROW = [61, 1982, 1228, 2199];   // 06: "Tue, Dec 8  19h 5m"
const R_CAL = [61, 489, 1228, 1059];        // 06: calendar view
const R_CHART = [61, 2007, 1228, 2630];     // 07: weekly chart
const R_TUE_BAR = [320, 2180, 425, 2600];   // 07: Tue bar 19.1
const R_AVG = [61, 1784, 1228, 1942];       // 07: avg duration row

function frame(t) {
  const { id, u } = sceneOf(t);
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, 1080, 1920);
  room(id === "s6" ? 1 : 0.2);
  if (id === "s6") return cta(u);

  if (id === "s1") {
    const LA = at("s1", "last"), HL = at("s1", "how");
    neon("HOW LONG DID YOU FAST", CX, 190, 66, LINE, -LEAD, u, 880);
    neon("LAST TUESDAY?", CX, 320, 104, YEL, Math.min(LA - 0.05, 0.5), u, 880, true);
    dayCard(CX, 790, sm(HL - 0.3, HL, u), u, 0);
  }
  if (id === "s2") {
    const NE = at("s2", "neither"), SE = at("s2", "see");
    neon("NEITHER CAN MOST OF US", CX, 190, 62, LINE, -LEAD, u, 880);
    dayCard(CX, 790, 1 - sm(SE - 0.15, SE + 0.1, u), u, 1 - sm(0, 1.2, u) * 0.6);
    const P = phone("06-history", CX, 760 + 300 * (1 - sm(SE - 0.2, SE + 0.25, u)), 900, { fx: 645, fy: 1400, z: 1 }, sm(SE - 0.2, SE + 0.1, u));
    if (P) P.done();
    neon("SEE IT", CX, 1160, 70, GRN, SE - 0.05, u, 880, true);
  }
  if (id === "s3") {
    const EV = at("s3", "every"), DA = at("s3", "day");
    neon("HISTORY: EVERY FAST", CX, 190, 66, GRN, -LEAD, u, 880);
    const z = 1 + 0.15 * sm(0, DA, u);
    const P = phone("06-history", CX, 760, 900, { fx: 645, fy: 1650, z }, 1);
    if (P) { ring(P, R_ROWS, GRN, sm(EV - 0.1, EV + 0.15, u) * (1 - sm(DA - 0.15, DA, u)), u); ring(P, R_TUE_ROW, YEL, sm(DA - 0.1, DA + 0.15, u), u); P.done(); }
    neon("TUESDAY: 19H 5M", CX, 1440, 58, YEL, DA - 0.05, u, 900);
  }
  if (id === "s4") {
    const ST = at("s4", "stats"), WK = at("s4", "week"), WO = at("s4", "working");
    neon("STATS: YOUR WEEK", CX, 190, 66, ORG, -LEAD, u, 880, true);
    const z = 1.15 + 0.1 * sm(0, 3, u);
    const P = phone("07-stats", CX, 760, 900, { fx: 645, fy: 2250, z }, sm(-LEAD, 0.15, u));
    // focus dim over the top of the Stats screen (the weight card is not part of this reel: no body claims)
    if (P) { const [a0, b0] = P.map(0, 0), [a1, b1] = P.map(SW, 1070); x.save(); rr(a0, b0, a1 - a0, b1 - b0, 0); x.fillStyle = "rgba(6,6,10,0.9)"; x.fill(); x.restore(); }
    if (P) { ring(P, R_CHART, ORG, sm(WK - 0.2, WK + 0.1, u) * (1 - sm(WO - 0.2, WO, u)), u); ring(P, R_TUE_BAR, YEL, sm(WO - 0.15, WO + 0.1, u), u); ring(P, R_AVG, GRN, sm(WO, WO + 0.2, u), u); P.done(); }
    neon("SEE WHAT WORKS", CX, 1440, 58, GRN, at("s4", "see") - 0.05, u, 900);
  }
  if (id === "s5") {
    const GU = at("s5", "guessing"), RE = at("s5", "record");
    neon("NO GUESSING", CX, 190, 84, RED, Math.min(GU - 0.1, 0.1), u, 880, true);
    const P = phone("06-history", CX, 760, 900, { fx: 645, fy: 800, z: 1.15 + 0.1 * sm(0, 1.6, u) }, 1);
    if (P) { ring(P, R_CAL, GRN, sm(RE - 0.2, RE + 0.1, u), u); P.done(); }
    neon("JUST YOUR OWN RECORD", CX, 1440, 58, GRN, at("s5", "just") - 0.05, u, 900, true);
  }
}

// brand card (same text as reels 2-20): DOWNLOAD / DOFAST, LINK IN BIO. No body claim, so no disclaimer line.
function cta(u) {
  const [c1 = "DOWNLOAD", c2 = "DOFAST"] = BRAND.cta || [];
  const T0 = -LEAD;
  const br = 1 + 0.015 * Math.sin(u * 3); x.save(); x.translate(CX, 800); x.scale(br, br); x.translate(-CX, -800);
  neon("TRACK OR GUESS? TELL US", CX, 420, 58, YEL, T0, u, 860);
  neon(c1, CX, 640, 104, LINE, T0, u);
  neon(c2, CX, 830, 160, GRN, T0 + 0.12, u, 820, true);
  if (BRAND.sub) neon(BRAND.sub, CX, 1010, 62, YEL, T0 + 0.25, u);
  x.restore();
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["clipboard"] = ready.then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => { if (Object.keys(IMG).length === NAMES.length) frame(e.detail.time); else ready.then(() => frame(e.detail.time)); });
