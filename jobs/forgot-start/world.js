// forgot-start (DoFast 15): app explainer - forgot to press start? Tap "I started earlier" and the fast still counts.
// STYLE: NIGHT KITCHEN NEON (same room as 17-20) + the REAL DoFast store screens (assets/img, untouched pixels):
// 03-timer-empty (green "I started earlier" link), 04-timer-active ("Started 08:49 PM Yesterday" pill), 06-history.
// Content stays above the caption band (~y 1240-1340); one helper line may sit under it. Time only from hf-seek.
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
const ready = Promise.all(["03-timer-empty", "04-timer-active", "06-history"].map(loadImg));
const SW = 1290, SH = 2796; // store screenshot size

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
  x.globalAlpha = cl(k * 1.2);
  x.fillStyle = solid ? col : "rgba(10,8,14,0.88)"; rr(-W2, -H2, W2 * 2, H2 * 2, 22); x.fill();
  x.shadowColor = col; x.shadowBlur = 30 * k; x.strokeStyle = col; x.lineWidth = 6; rr(-W2, -H2, W2 * 2, H2 * 2, 22); x.stroke();
  x.fillStyle = solid ? INK : col; x.textAlign = "center"; x.textBaseline = "middle"; x.shadowBlur = solid ? 0 : 26 * k;
  x.fillText(txt, 0, px * 0.05);
  if (!solid) { x.shadowBlur = 0; x.globalAlpha *= 0.55; x.fillStyle = "#ffffff"; x.fillText(txt, 0, px * 0.05); }
  x.restore();
}

// A phone showing a real screenshot. view = {fx, fy, z}: image point (fx, fy) moves to the screen centre as z grows.
// Returns a mapper from image coords to canvas coords (inside the phone's transform) for highlights.
function phone(img, X, Y, H, view, a, tilt = 0) {
  if (a <= 0.01 || !IMG[img]) return null;
  const Wd = H * SW / SH, bez = 16;
  const sw = Wd, sh = H, s0 = sw / SW, sc = s0 * view.z;
  const k = cl((view.z - 1) / 0.6);
  let dx = (sw / 2 - view.fx * sc) * k, dy = (sh / 2 - view.fy * sc) * k;
  dx = Math.min(0, Math.max(sw - SW * sc, dx)); dy = Math.min(0, Math.max(sh - SH * sc, dy));
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.rotate(tilt * Math.PI / 180);
  x.shadowColor = "rgba(0,0,0,0.7)"; x.shadowBlur = 50; x.fillStyle = "#07070a"; rr(-sw / 2 - bez, -sh / 2 - bez, sw + bez * 2, sh + bez * 2, 58); x.fill();
  x.shadowBlur = 0; x.strokeStyle = "#3a3a46"; x.lineWidth = 4; rr(-sw / 2 - bez, -sh / 2 - bez, sw + bez * 2, sh + bez * 2, 58); x.stroke();
  x.save(); rr(-sw / 2, -sh / 2, sw, sh, 44); x.clip();
  x.drawImage(IMG[img], -sw / 2 + dx, -sh / 2 + dy, SW * sc, SH * sc);
  x.restore();
  const map = (px, py) => [-sw / 2 + dx + px * sc, -sh / 2 + dy + py * sc];
  return { map, sc, done: () => x.restore() };
}
// a pulsing neon box around an image-space rect, drawn inside the phone transform
function ring(P, r, col, a, u) {
  if (!P || a <= 0.01) return;
  const [x0, y0] = P.map(r[0], r[1]), [x1, y1] = P.map(r[2], r[3]);
  const p = 1 + 0.05 * Math.sin(u * 9);
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, w = (x1 - x0) * p, h = (y1 - y0) * p;
  x.save(); x.globalAlpha *= a; x.shadowColor = col; x.shadowBlur = 30; x.strokeStyle = col; x.lineWidth = 7;
  rr(cx - w / 2, cy - h / 2, w, h, Math.min(h / 2, 40)); x.stroke(); x.restore();
}
// a finger-tap ripple at an image-space point
function tap(P, px, py, T, u) {
  if (!P) return; const k = (u - T) / 0.6; if (k < 0 || k > 1.4) return;
  const [cx, cy] = P.map(px, py);
  x.save();
  x.globalAlpha *= cl(1 - k * 0.7); x.fillStyle = "rgba(255,255,255,0.35)"; x.beginPath(); x.arc(cx, cy, 22, 0, TAU); x.fill();
  x.globalAlpha = cl(1 - k); x.strokeStyle = "#ffffff"; x.lineWidth = 4; x.beginPath(); x.arc(cx, cy, 22 + 50 * cl(k), 0, TAU); x.stroke();
  x.restore();
}

// image-space rects on the real screenshots (1290x2796)
const R_EARLIER = [455, 1500, 835, 1605];   // 03: "I started earlier"
const R_STARTBTN = [105, 1300, 1185, 1463]; // 03: "Start Fast"
const R_PILL = [120, 1100, 770, 1210];      // 04: "Started 08:49 PM Yesterday"
const R_RINGSTAGE = [480, 680, 810, 760];   // 04: "The switch" in the ring
const R_BARSTAGE = [540, 1220, 760, 1300];  // 04: "The switch" on the stage bar
const R_ROWS = [55, 1220, 1235, 2210];      // 06: history rows

function frame(t) {
  const { id, u } = sceneOf(t);
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, 1080, 1920);
  room(id === "s6" ? 1 : 0.2);
  if (id === "s6") return cta(u);

  if (id === "s1") {
    const ST = at("s1", "start"), DI = at("s1", "dinner");
    neon("FORGOT TO", CX, 190, 88, LINE, -LEAD, u, 860);
    neon("PRESS START?", CX, 310, 100, RED, Math.min(ST - 0.05, 0.35), u, 880, true);
    const P = phone("03-timer-empty", CX, 820, 780, { fx: 645, fy: 1100, z: 1 }, sm(-LEAD, 0.25, u), -4);
    if (P) { ring(P, R_STARTBTN, RED, sm(ST, ST + 0.2, u), u); P.done(); }
    neon("DINNER DONE: 8:49 PM", CX, 1440, 54, YEL, DI - 0.1, u, 900);
  }
  if (id === "s2") {
    const FA = at("s2", "fast");
    neon("MOST PEOPLE DO", CX, 190, 88, YEL, -LEAD, u, 860);
    const P = phone("03-timer-empty", CX, 740, 820, { fx: 645, fy: 1500, z: 1 + 0.5 * sm(0.2, 1.8, u) }, 1, -4 + 4 * sm(0, 1.5, u));
    if (P) P.done();
    neon("THE FAST STILL COUNTS", CX, 1170, 64, GRN, FA - 0.08, u, 880, true);
  }
  if (id === "s3") {
    const TP = at("s3", "tap"), EA = at("s3", "earlier"), SE = at("s3", "set"), ST = at("s3", "stopped");
    neon("TAP \u201cI STARTED EARLIER\u201d", CX, 190, 60, GRN, -LEAD, u, 880);
    const z = 1 + 1.5 * sm(TP - 0.2, EA + 0.1, u);
    const swap = sm(SE + 0.1, SE + 0.35, u);
    const P = phone("03-timer-empty", CX, 760, 900, { fx: 645, fy: 1500, z }, 1 - swap);
    if (P) { ring(P, R_EARLIER, GRN, sm(TP, TP + 0.2, u), u); tap(P, 790, 1552, EA - 0.05, u); P.done(); }
    const Q = phone("04-timer-active", CX, 760, 900, { fx: 560, fy: 1000, z: 1.6 }, swap);
    if (Q) { ring(Q, R_PILL, YEL, sm(SE + 0.3, SE + 0.5, u), u); Q.done(); }
    neon("LAST BITE: 8:49 PM", CX, 1440, 58, YEL, ST - 0.1, u, 900);
  }
  if (id === "s4") {
    const CO = at("s4", "counts"), SG = at("s4", "stage");
    neon("COUNTS FROM 8:49 PM", CX, 190, 66, YEL, -LEAD, u, 880);
    const z = 1.6 - 0.3 * sm(0, CO + 0.3, u);
    const P = phone("04-timer-active", CX, 760, 900, { fx: 600, fy: 900, z }, 1);
    if (P) { ring(P, R_PILL, YEL, 1 - sm(SG - 0.3, SG, u), u); ring(P, R_RINGSTAGE, ORG, sm(SG - 0.05, SG + 0.15, u), u); ring(P, R_BARSTAGE, ORG, sm(SG + 0.1, SG + 0.3, u), u); P.done(); }
    neon("STAGE: THE SWITCH", CX, 1440, 58, ORG, SG - 0.08, u, 900, true);
  }
  if (id === "s5") {
    const HO = at("s5", "honest"), NI = at("s5", "nights");
    neon("HISTORY STAYS HONEST", CX, 190, 66, GRN, Math.min(HO - 0.1, 0.4), u, 880, true);
    const P = phone("06-history", CX, 760, 900, { fx: 645, fy: 1500, z: 1 + 0.25 * sm(0, 2.5, u) }, sm(-LEAD, 0.2, u));
    if (P) { ring(P, R_ROWS, GRN, sm(HO - 0.1, HO + 0.2, u), u); P.done(); }
    neon("EVEN WHEN YOU FORGET", CX, 1440, 54, YEL, NI - 0.1, u, 900);
  }
}

// brand card (same text as reels 2-20): DOWNLOAD / DOFAST, LINK IN BIO. No body claim here, so no disclaimer line.
function cta(u) {
  const [c1 = "DOWNLOAD", c2 = "DOFAST"] = BRAND.cta || [];
  const T0 = -LEAD;
  const br = 1 + 0.015 * Math.sin(u * 3); x.save(); x.translate(CX, 800); x.scale(br, br); x.translate(-CX, -800);
  neon("HAPPENS TO YOU? COMMENT \u201cME\u201d", CX, 420, 58, YEL, T0, u, 860);
  neon(c1, CX, 640, 104, LINE, T0, u);
  neon(c2, CX, 830, 160, GRN, T0 + 0.12, u, 820, true);
  if (BRAND.sub) neon(BRAND.sub, CX, 1010, 62, YEL, T0 + 0.25, u);
  x.restore();
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["clipboard"] = ready.then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => { if (Object.keys(IMG).length === 3) frame(e.detail.time); else ready.then(() => frame(e.detail.time)); });
