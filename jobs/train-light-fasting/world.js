// train-light-fasting (DoFast 12 = plan topic 10: never train hard at the peak of a fast before you know your body).
// STYLE: ISOMETRIC - flat-shaded iso blocks on a dark navy iso floor, a little block person, extruded labels with a
// hard drop shadow. Red = wrong, green/violet = right, orange = rule. Same voice (af_heart 1.2) and brand card text as
// reels 2-9. Time only from hf-seek.
const { S, W, LEAD, BRAND = {} } = window.__EV;
const IDS = Object.keys(S);
const at = (id, word, n = 1) => {
  const k = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
  const hits = W[id].words.filter((w) => k(w.text).startsWith(k(word)));
  if (!hits[n - 1]) throw new Error(`no word ${id}/${word}#${n}`);
  return hits[n - 1].start;
};
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const sm = (a, b, v) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const back = (a, b, v) => { const t = cl((v - a) / (b - a)); const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const sceneOf = (t) => { let id = IDS[0]; for (const k of IDS) if (t >= S[k][0]) id = k; return { id, u: t - S[id][0] - LEAD, d: S[id][1] }; };

const cv = document.getElementById("world");
const x = cv.getContext("2d");

const BG1 = "#252a55", BG2 = "#151833", INK = "#0f1228", LINE = "#f4f6ff";
const RED = "#ff4d5e", GRN = "#34d399", VIO = "#8b6cff", ORG = "#ffa53a", YEL = "#ffd84a", SKIN = "#f2c29b", SLATE = "#4b5578";
const CX = 480, TAU = Math.PI * 2;
const FONT = (px, w = 900) => `${w} ${px}px Inter, "Helvetica Neue", Arial, sans-serif`;

// ---- colour helpers ----
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  if (f >= 0) { r += (255 - r) * f; g += (255 - g) * f; b += (255 - b) * f; } else { r *= 1 + f; g *= 1 + f; b *= 1 + f; }
  return `rgb(${r | 0},${g | 0},${b | 0})`;
}

// ---- isometric projection: O = origin on screen + scale ----
const O = { x: CX, y: 700, s: 1 };
const P = (px, py, pz) => [O.x + (px - py) * 0.866 * O.s, O.y + (px + py) * 0.5 * O.s - pz * O.s];
function poly(pts, fill) { x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); x.fillStyle = fill; x.fill(); }
function isoBox(px, py, pz, w, d, h, col) {
  if (h <= 0.5) return;
  const t = pz + h;
  poly([P(px, py + d, pz), P(px + w, py + d, pz), P(px + w, py + d, t), P(px, py + d, t)], shade(col, -0.18)); // left face
  poly([P(px + w, py, pz), P(px + w, py + d, pz), P(px + w, py + d, t), P(px + w, py, t)], shade(col, -0.42)); // right face
  poly([P(px, py, t), P(px + w, py, t), P(px + w, py + d, t), P(px, py + d, t)], shade(col, 0.18)); // top
}
function floor(R, k, glow = null) {
  x.save(); x.globalAlpha = 0.9 * k;
  isoBox(-R, -R, -26, 2 * R, 2 * R, 26, "#2f3670");
  x.strokeStyle = "rgba(200,210,255,0.13)"; x.lineWidth = 2;
  for (let i = -R; i <= R; i += 40) {
    let a = P(i, -R, 0), b = P(i, R, 0); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke();
    a = P(-R, i, 0); b = P(R, i, 0); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke();
  }
  if (glow) { x.globalAlpha = 0.25 * k; poly([P(-R, -R, 0), P(R, -R, 0), P(R, R, 0), P(-R, R, 0)], glow); }
  x.restore();
}

function bg() {
  const g = x.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, BG1); g.addColorStop(1, BG2);
  x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
  // faint iso lattice across the whole frame
  x.strokeStyle = "rgba(180,190,255,0.05)"; x.lineWidth = 2;
  for (let i = -1920; i < 2200; i += 70) {
    x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 1920 * 1.732, 1920); x.stroke();
    x.beginPath(); x.moveTo(i, 1920); x.lineTo(i + 1920 * 1.732, 0); x.stroke();
  }
}

const pop = (T, u) => back(T - 0.05, T + 0.25, u);
const rise = (T, u, len = 0.35) => sm(T - 0.05, T + len, u);
function flashScale(u, T) { return 1 + 0.14 * Math.exp(-Math.pow((u - T - 0.12) / 0.12, 2)); }

// extruded iso label: hard shadow block below-right, then the face
function callout(txt, X, Y, px, bg, fg, T, u, maxW = 860) {
  const k = pop(T, u); if (k <= 0.01) return;
  x.save(); x.font = FONT(px); const w = x.measureText(txt).width; let s = 1; if (w + 60 > maxW) s = maxW / (w + 60);
  x.translate(X, Y); x.scale(s * k, s * k); x.globalAlpha *= cl(k * 3);
  const W2 = w / 2 + 30, H2 = px * 0.66, D = 14;
  x.fillStyle = shade(bg, -0.5);
  x.beginPath(); x.moveTo(-W2, H2); x.lineTo(-W2 + D, H2 + D); x.lineTo(W2 + D, H2 + D); x.lineTo(W2 + D, -H2 + D); x.lineTo(W2, -H2); x.lineTo(W2, H2); x.closePath(); x.fill();
  x.fillStyle = bg; x.fillRect(-W2, -H2, W2 * 2, H2 * 2);
  x.fillStyle = fg; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(txt, 0, px * 0.04);
  x.restore();
}
function note(txt, X, Y, T, u, color = LINE, px = 36) {
  const k = sm(T, T + 0.25, u); if (k <= 0.01) return;
  x.save(); x.globalAlpha = k; x.font = FONT(px, 800); x.textAlign = "center"; x.textBaseline = "middle";
  const w = Math.min(x.measureText(txt).width, 860);
  x.fillStyle = "rgba(10,12,30,0.8)"; x.fillRect(X - w / 2 - 18, Y - px * 0.78, w + 36, px * 1.56);
  x.fillStyle = color; x.fillText(txt, X, Y, 860); x.restore();
}

// ---- props ----
// block person standing at the origin. lift 0..1 = bar height, bar = bar colour or null
function person(o, { col = VIO, tilt = 0, lift = 0, bar = null, plate = 1, walk = -1, jit = 0, k = 1 } = {}) {
  if (k <= 0.01) return;
  Object.assign(O, o);
  const foot = P(0, 0, 0);
  x.save(); x.globalAlpha *= cl(k * 2);
  // shadow
  x.fillStyle = "rgba(0,0,0,0.35)"; x.beginPath(); x.ellipse(foot[0], foot[1], 70 * O.s, 36 * O.s, 0, 0, TAU); x.fill();
  x.translate(foot[0] + jit, foot[1]); x.rotate(tilt); x.translate(-foot[0], -foot[1]);
  const drop = (1 - k) * 120;
  const bob = walk >= 0 ? Math.abs(Math.sin(walk * 9)) * 8 : 0;
  // legs (two, alternate when walking)
  const st = walk >= 0 ? Math.sin(walk * 9) * 14 : 0;
  isoBox(-22 + st, -14, drop, 18, 28, 88 + bob, "#2b2f45");
  isoBox(4 - st, -14, drop, 18, 28, 88 + bob, "#2b2f45");
  isoBox(-28, -20, 88 + bob + drop, 56, 40, 88, col);
  const hd = P(0, 0, 214 + bob + drop);
  x.fillStyle = SKIN; x.beginPath(); x.arc(hd[0], hd[1], 33 * O.s, 0, TAU); x.fill();
  x.fillStyle = "#3a2a22"; x.beginPath(); x.arc(hd[0], hd[1] - 6 * O.s, 33 * O.s, Math.PI * 1.05, Math.PI * 1.95); x.fill();
  if (bar) {
    const zb = 175 + lift * 95 + drop;
    x.strokeStyle = SKIN; x.lineWidth = 13 * O.s; x.lineCap = "round";
    [[-28, -62], [28, 62]].forEach(([sx, ex]) => { const a = P(sx, 0, 168 + drop), b = P(ex, 0, zb); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); });
    const pw = 22, ph = 60 * plate;
    isoBox(-112, -ph / 2, zb - ph / 2, pw, ph, ph, bar);
    const a = P(-125, 0, zb), b = P(125, 0, zb); x.strokeStyle = "#cfd3e6"; x.lineWidth = 9 * O.s;
    x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke();
    isoBox(90, -ph / 2, zb - ph / 2, pw, ph, ph, bar);
  }
  x.restore();
  return hd;
}
function barbellOnFloor(px, py, col, plate, k) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= cl(k * 2); const z = (1 - k) * 160, ph = 60 * plate;
  isoBox(px - 112, py - ph / 2, z, 22, ph, ph, col);
  const a = P(px - 125, py, z + ph / 2), b = P(px + 125, py, z + ph / 2); x.strokeStyle = "#cfd3e6"; x.lineWidth = 9 * O.s;
  x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke();
  isoBox(px + 90, py - ph / 2, z, 22, ph, ph, col);
  x.restore();
}
function spiral(X, Y, r, t, k, color) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; x.strokeStyle = color; x.lineWidth = 7; x.lineCap = "round"; x.beginPath();
  for (let i = 0; i <= 60; i++) { const a = i * 0.32 + t * 6; const rr = (i / 60) * r; const px = X + Math.cos(a) * rr, py = Y + Math.sin(a) * rr * 0.55; i ? x.lineTo(px, py) : x.moveTo(px, py); }
  x.stroke(); x.restore();
}
// fuel gauge: v 1 = full .. 0 = empty
function gauge(X, Y, R, v, k) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= cl(k * 2); x.translate(X, Y); x.scale(k, k);
  x.fillStyle = "#1c2045"; x.beginPath(); x.arc(0, 0, R + 22, Math.PI, 0); x.closePath(); x.fill();
  x.lineWidth = 22; x.lineCap = "butt";
  x.strokeStyle = RED; x.beginPath(); x.arc(0, 0, R, Math.PI, Math.PI * 1.3); x.stroke();
  x.strokeStyle = "#6b7194"; x.beginPath(); x.arc(0, 0, R, Math.PI * 1.32, Math.PI * 2); x.stroke();
  x.font = FONT(44); x.textAlign = "center"; x.textBaseline = "middle";
  x.fillStyle = RED; x.fillText("E", -R + 4, 36); x.fillStyle = LINE; x.fillText("F", R - 4, 36);
  const a = Math.PI + (1 - v) * 0 + v * Math.PI; // v=1 -> angle 2PI (F), v=0 -> PI (E)
  x.strokeStyle = LINE; x.lineWidth = 9; x.lineCap = "round"; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a) * (R - 18), Math.sin(a) * (R - 18)); x.stroke();
  x.fillStyle = LINE; x.beginPath(); x.arc(0, 0, 14, 0, TAU); x.fill();
  x.restore();
}
// fasting curve with a peak marker
function peakCurve(X, Y, k, hot) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= cl(k * 2);
  x.fillStyle = "#1c2045"; x.fillRect(X - 170, Y - 150, 340, 190);
  x.strokeStyle = "rgba(255,255,255,0.25)"; x.lineWidth = 3; x.beginPath(); x.moveTo(X - 150, Y + 20); x.lineTo(X + 150, Y + 20); x.stroke();
  x.strokeStyle = LINE; x.lineWidth = 8; x.lineCap = "round"; x.setLineDash([700 * k, 700]); x.beginPath();
  for (let i = 0; i <= 40; i++) { const f = i / 40; const px = X - 150 + f * 300; const py = Y + 20 - 140 * Math.sin(f * Math.PI) * (0.4 + 0.6 * f) * (f < 0.85 ? 1 : 1 - (f - 0.85) * 4); i ? x.lineTo(px, py) : x.moveTo(px, py); }
  x.stroke(); x.setLineDash([]);
  if (hot > 0.01) {
    const px = X - 150 + 0.75 * 300, py = Y + 20 - 140 * Math.sin(0.75 * Math.PI) * (0.4 + 0.6 * 0.75);
    x.fillStyle = RED; x.globalAlpha = cl(hot * 2); x.beginPath(); x.arc(px, py, 18 + 10 * hot, 0, TAU); x.fill();
    x.strokeStyle = RED; x.lineWidth = 4; x.beginPath(); x.arc(px, py, 34 + 18 * hot, 0, TAU); x.stroke();
  }
  x.restore();
}
function warn(X, Y, s, k, col = YEL) {
  if (k <= 0.01) return;
  x.save(); x.translate(X, Y); x.scale(s * k, s * k);
  x.fillStyle = shade(col, -0.5); x.beginPath(); x.moveTo(12, -118); x.lineTo(162, 132); x.lineTo(-138, 132); x.closePath(); x.fill();
  x.fillStyle = col; x.beginPath(); x.moveTo(0, -130); x.lineTo(150, 120); x.lineTo(-150, 120); x.closePath(); x.fill();
  x.fillStyle = INK; x.fillRect(-11, -50, 22, 100); x.beginPath(); x.arc(0, 85, 14, 0, TAU); x.fill();
  x.restore();
}
function isoPlate(o, k) {
  if (k <= 0.01) return;
  Object.assign(O, o); x.save(); x.globalAlpha *= cl(k * 2);
  const c = P(0, 0, (1 - k) * 100);
  x.fillStyle = shade(GRN, -0.45); x.beginPath(); x.ellipse(c[0], c[1] + 10, 150 * O.s, 76 * O.s, 0, 0, TAU); x.fill();
  x.fillStyle = "#eef2ff"; x.beginPath(); x.ellipse(c[0], c[1], 150 * O.s, 76 * O.s, 0, 0, TAU); x.fill();
  x.strokeStyle = GRN; x.lineWidth = 6; x.beginPath(); x.ellipse(c[0], c[1], 112 * O.s, 56 * O.s, 0, 0, TAU); x.stroke();
  const z = (1 - k) * 100;
  isoBox(-60, -30, z, 50, 40, 26, "#e07a5f");
  isoBox(10, -40, z, 36, 36, 34, GRN);
  isoBox(0, 10, z, 44, 30, 20, YEL);
  x.restore();
}

function frame(t) {
  const { id, u } = sceneOf(t);
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, 1080, 1920);
  bg();
  if (id === "s8") return cta(u, t);
  x.save(); const z = 1 + 0.02 * Math.max(0, u); x.translate(CX, 760); x.scale(z, z); x.translate(-CX, -760);

  if (id === "s1") {
    const NV = at("s1", "never"), PK = at("s1", "peak"), FA = at("s1", "fast", 2);
    note("NEW TO FASTING?", 700, 330, -LEAD, u, YEL, 44);
    Object.assign(O, { x: 300, y: 650, s: 0.9 }); floor(150, rise(-LEAD, u));
    person({ x: 300, y: 650, s: 0.9 }, { col: RED, bar: RED, plate: 1.2, lift: 0.5 + 0.5 * Math.sin(u * 7), k: rise(-LEAD, u, 0.4) });
    peakCurve(700, 560, rise(0.2, u, 0.8), sm(PK - 0.05, PK + 0.25, u));
    callout("NEVER TRAIN HARD", CX, 810, 96, RED, LINE, Math.min(NV, 0.15), u);
    x.save(); const f1 = flashScale(u, PK); x.translate(CX, 955); x.scale(f1, f1); x.translate(-CX, -955);
    callout("AT THE PEAK", CX, 955, 112, LINE, RED, Math.min(PK, 0.35), u); x.restore();
    callout("OF A FAST", CX, 1100, 96, RED, LINE, Math.min(FA, 0.55), u);
  }
  if (id === "s2") {
    const HV = at("s2", "heavy"), DP = at("s2", "deep"), EM = at("s2", "empty");
    Object.assign(O, { x: 290, y: 700, s: 1 }); floor(160, rise(-LEAD, u));
    const strain = 0.35 + 0.3 * Math.sin(u * 5) + 0.05 * Math.sin(u * 37);
    person({ x: 290, y: 700, s: 1 }, { col: RED, bar: RED, plate: 1.45, lift: strain, k: rise(-LEAD, u, 0.4) });
    gauge(745, 560, 110, 1 - sm(DP, EM + 0.2, u), rise(-LEAD + 0.1, u));
    callout("HEAVY WORKOUT", CX, 920, 92, RED, LINE, Math.min(HV, 0.1), u);
    note("DEEP INTO A LONG FAST", CX, 1035, DP, u, LINE, 40);
    callout("EMPTY TANK", 730, 380, 70, RED, LINE, EM, u, 380);
  }
  if (id === "s3") {
    const DZ = at("s3", "dizzy"), SH = at("s3", "shaky"), WK = at("s3", "weak"), YO = at("s3", "your"), NT = at("s3", "not");
    Object.assign(O, { x: CX - 120, y: 720, s: 1 }); floor(170, 1);
    const tilt = -0.32 * sm(WK - 0.2, WK + 0.4, u);
    const jit = u > SH ? Math.sin(t * 70) * 5 : 0;
    const hd = person({ x: CX - 120, y: 720, s: 1 }, { col: RED, tilt, jit });
    Object.assign(O, { x: CX - 120, y: 720, s: 1 }); barbellOnFloor(60, 150, RED, 1.45, rise(-LEAD, u, 0.3));
    if (hd) spiral(hd[0] - 40 * sm(WK - 0.2, WK + 0.4, u), hd[1] - 70, 60, t, sm(DZ, DZ + 0.3, u), YEL);
    callout("DIZZY", 770, 330, 66, RED, LINE, DZ, u, 300);
    callout("SHAKY", 770, 450, 66, RED, LINE, SH, u, 300);
    callout("WEAK", 770, 570, 66, RED, LINE, WK, u, 300);
    note("YOUR BODY WAS", CX, 960, YO, u, LINE, 42);
    callout("NOT READY YET", CX, 1080, 100, RED, LINE, NT, u);
  }
  if (id === "s4") {
    const ST = at("s4", "start"), LI = at("s4", "light"), WA = at("s4", "walk");
    Object.assign(O, { x: CX, y: 700, s: 1 }); floor(230, rise(-LEAD, u), GRN);
    for (let i = -5; i <= 4; i++) { const kk = rise(-LEAD + 0.04 * (i + 5), u, 0.3); Object.assign(O, { x: CX, y: 700, s: 1 }); if (kk > 0.01) { x.save(); x.globalAlpha = kk; isoBox(i * 44, -30, 0, 40, 60, 8, GRN); x.restore(); } }
    const px = -170 + 330 * sm(-LEAD, 2.5, u);
    person({ x: CX + px * 0.866, y: 700 + px * 0.5, s: 1 }, { col: GRN, walk: u, k: rise(-LEAD, u, 0.3) });
    note("IN A FAST:", CX, 265, -LEAD, u, LINE, 42);
    callout("START LIGHT", CX, 960, 104, GRN, INK, Math.min(ST, LI), u);
    callout("LIKE A WALK", CX, 1100, 92, VIO, LINE, WA - 0.15, u);
  }
  if (id === "s5") {
    const HD = at("s5", "hard"), CL = at("s5", "close"), WI = at("s5", "window");
    Object.assign(O, { x: CX, y: 600, s: 1 });
    const kk = rise(-LEAD, u, 0.4);
    x.save(); x.globalAlpha = kk;
    isoBox(-280, -50, 0, 370, 100, 34, SLATE);
    const glow = 0.5 + 0.5 * Math.sin(u * 8) * sm(CL, CL + 0.2, u);
    isoBox(90, -50, 0, 190, 100, 34 + 10 * glow, GRN);
    x.restore();
    const fp = P(-95, 0, 60), ep = P(185, 0, 70);
    note("FASTING", fp[0], fp[1] - 40, -LEAD + 0.1, u, LINE, 34);
    note("EATING WINDOW", Math.min(ep[0] + 40, 760), ep[1] + 150, CL, u, GRN, 34);
    Object.assign(O, { x: CX, y: 600, s: 1 });
    person({ x: P(150, 0, 0)[0], y: P(150, 0, 0)[1] - 34, s: 0.75 }, { col: VIO, bar: VIO, plate: 1.1, lift: 0.5 + 0.5 * Math.sin(u * 7), k: rise(HD, u, 0.35) });
    callout("HARD SESSIONS", CX, 900, 96, VIO, LINE, Math.min(HD, 0.15), u);
    callout("NEAR THE WINDOW", CX, 1045, 92, GRN, INK, Math.min(CL, WI), u);
  }
  if (id === "s6") {
    const DZ = at("s6", "dizzy"), SP = at("s6", "stop"), RS = at("s6", "rest"), EA = at("s6", "eat");
    warn(CX, 390, 0.85, rise(-LEAD, u, 0.3));
    callout("FEEL DIZZY?", CX, 620, 92, VIO, LINE, Math.min(DZ, 0.1), u);
    callout("STOP.", CX - 170, 770, 96, GRN, INK, SP, u, 360);
    callout("REST.", CX + 170, 770, 96, GRN, INK, RS, u, 360);
    isoPlate({ x: CX, y: 960, s: 0.9 }, rise(EA - 0.1, u, 0.3));
    callout("AND EAT", CX, 1115, 92, GRN, INK, EA - 0.1, u);
  }
  if (id === "s7") {
    const IN = at("s7", "in"), TR = at("s7", "train"), NR = at("s7", "near");
    callout("GO LIGHT", CX, 430, 118, ORG, INK, -LEAD, u);
    callout("IN THE FAST.", CX, 575, 104, ORG, INK, Math.min(IN, 0.3), u);
    callout("TRAIN HARD", CX, 790, 118, ORG, INK, TR - 0.1, u);
    callout("NEAR THE WINDOW.", CX, 935, 96, ORG, INK, NR - 0.1, u);
    note("GENERAL INFO, NOT MEDICAL ADVICE.", CX, 1120, 0.2, u, LINE, 32);
  }
  x.restore();
}

// s8 brand card (same text as reels 2-9): DOWNLOAD / DOFAST, LINK IN BIO, disclaimer
function cta(u, t) {
  const [c1 = "DOWNLOAD", c2 = "DOFAST"] = BRAND.cta || [];
  const br = 1 + 0.015 * Math.sin(u * 3); x.save(); x.translate(CX, 800); x.scale(br, br); x.translate(-CX, -800);
  const G = at("s8", "general");
  note("HAVE A CONDITION? ASK A DOCTOR.", CX, 420, Math.min(G, 0.6), u, LINE, 34);
  callout(c1, CX, 690, 110, LINE, INK, 0.05, u);
  callout(c2, CX, 880, 170, GRN, INK, 0.3, u);
  if (BRAND.sub) callout(BRAND.sub, CX, 1060, 64, YEL, INK, 0.5, u);
  note("GENERAL INFO, NOT MEDICAL ADVICE.", CX, 1170, G, u, LINE, 32);
  x.restore();
  void t;
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["isometric"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
