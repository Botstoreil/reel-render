// own-window (DoFast 22): app explainer - not ready for 16 h? "My own window" lets you set any length from 12 h.
// STYLE: NIGHT KITCHEN NEON (same room as 15-21) + the REAL DoFast store screens (assets/img, untouched pixels):
// 02-onboarding-protocol (plan list, 16:8 selected), 02b-onboarding-custom ("My own window" card, - / + buttons, slider).
// The screenshot shows 16h; the 13/14/15 values are neon chips OUTSIDE the phone, never drawn onto the app.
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
const NAMES = ["02-onboarding-protocol", "02b-onboarding-custom"];
const loadImg = (k) => new Promise((ok) => { const i = new Image(); i.onload = () => { IMG[k] = i; ok(); }; i.onerror = () => ok(); i.src = `assets/img/${k}.png`; });
const ready = Promise.all(NAMES.map(loadImg));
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
function note(txt, X, Y, T, u, color = LINE, px = 36) {
  const k = sm(T, T + 0.25, u); if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; x.font = FONT(px, 800); x.textAlign = "center"; x.textBaseline = "middle";
  const w = Math.min(x.measureText(txt).width, 820);
  x.fillStyle = "rgba(8,8,12,0.85)"; rr(X - w / 2 - 20, Y - px * 0.8, w + 40, px * 1.6, 12); x.fill();
  x.fillStyle = color; x.fillText(txt, X, Y, 820); x.restore();
}

// A phone showing a real screenshot. view = {fx, fy, z}: image point (fx, fy) moves to the screen centre as z grows.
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
function ring(P, r, col, a, u) {
  if (!P || a <= 0.01) return;
  const [x0, y0] = P.map(r[0], r[1]), [x1, y1] = P.map(r[2], r[3]);
  const p = 1 + 0.04 * Math.sin(u * 9);
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, w = (x1 - x0) * p, h = (y1 - y0) * p;
  x.save(); x.globalAlpha *= a; x.shadowColor = col; x.shadowBlur = 30; x.strokeStyle = col; x.lineWidth = 7;
  rr(cx - w / 2, cy - h / 2, w, h, Math.min(h / 2, 40)); x.stroke(); x.restore();
}
function tap(P, px, py, T, u) {
  if (!P) return; const k = (u - T) / 0.6; if (k < 0 || k > 1.4) return;
  const [cx, cy] = P.map(px, py);
  x.save();
  x.globalAlpha *= cl(1 - k * 0.7); x.fillStyle = "rgba(255,255,255,0.35)"; x.beginPath(); x.arc(cx, cy, 22, 0, TAU); x.fill();
  x.globalAlpha = cl(1 - k); x.strokeStyle = "#ffffff"; x.lineWidth = 4; x.beginPath(); x.arc(cx, cy, 22 + 50 * cl(k), 0, TAU); x.stroke();
  x.restore();
}
// a row of hour chips under the caption band, chip i lights at T[i]
function chips(vals, T, u, Y = 1440) {
  const n = vals.length, w = 190, g = 30, X0 = CX - (n * w + (n - 1) * g) / 2;
  vals.forEach((v, i) => {
    const k = sm(T[i] - 0.05, T[i] + 0.15, u); if (k <= 0.01) return;
    const X = X0 + i * (w + g);
    x.save(); x.globalAlpha = k; x.shadowColor = GRN; x.shadowBlur = 26; x.fillStyle = i === n - 1 ? GRN : "rgba(10,8,14,0.9)";
    rr(X, Y - 55, w, 110, 22); x.fill(); x.strokeStyle = GRN; x.lineWidth = 6; rr(X, Y - 55, w, 110, 22); x.stroke();
    x.shadowBlur = 0; x.fillStyle = i === n - 1 ? INK : GRN; x.font = FONT(64); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(v, X + w / 2, Y + 4);
    x.restore();
  });
}

// image-space rects on the real screenshots (1290x2796)
const R_168 = [74, 905, 1216, 1249];      // 02: 16:8 card (selected, "Recommended for beginners")
const R_OTHERS = [74, 1290, 1216, 2420];  // 02: 18:6, 20:4, OMAD cards
const R_OWN = [74, 2213, 1216, 2790];     // 02b: "My own window" card
const R_MINUS = [217, 2463, 345, 2591];   // 02b: - button
const R_PLUS = [943, 2463, 1073, 2591];   // 02b: + button
const R_SLIDER = [110, 2630, 1180, 2745]; // 02b: 12h..72h slider and labels

function frame(t) {
  const { id, u } = sceneOf(t);
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, 1080, 1920);
  room(id === "s6" ? 1 : 0.2);
  if (id === "s6") return cta(u);

  if (id === "s1") {
    const SX = at("s1", "sixteen"), DO = at("s1", "don't");
    neon("NOT READY FOR", CX, 190, 84, LINE, -LEAD, u, 860);
    neon("16 HOURS?", CX, 310, 110, RED, Math.min(SX - 0.05, 0.35), u, 880, true);
    const P = phone("02-onboarding-protocol", CX, 820, 780, { fx: 645, fy: 1100, z: 1 }, sm(-LEAD, 0.25, u), -4);
    if (P) { ring(P, R_168, RED, sm(SX, SX + 0.2, u), u); P.done(); }
    neon("YOU DON'T HAVE TO BE", CX, 1430, 62, GRN, DO - 0.08, u, 900, true);
  }
  if (id === "s2") {
    const CL = at("s2", "classic"), ON = at("s2", "only");
    neon("16:8 = THE CLASSIC", CX, 190, 78, YEL, Math.min(CL - 0.1, 0.3), u, 880);
    const P = phone("02-onboarding-protocol", CX, 760, 900, { fx: 645, fy: 1500, z: 1 + 0.25 * sm(0, 2.5, u) }, 1, -4 + 4 * sm(0, 1.2, u));
    if (P) { ring(P, R_168, YEL, 1 - sm(ON - 0.2, ON, u), u); ring(P, R_OTHERS, VIO, sm(ON - 0.1, ON + 0.15, u), u); P.done(); }
    neon("NOT THE ONLY ONE", CX, 1430, 66, VIO, ON - 0.1, u, 900, true);
  }
  if (id === "s3") {
    const PK = at("s3", "pick"), OW = at("s3", "own"), TW = at("s3", "twelve");
    neon("PICK \u201cMY OWN WINDOW\u201d", CX, 190, 66, GRN, Math.min(PK - 0.1, 0.3), u, 880);
    const swap = sm(PK - 0.2, PK + 0.1, u);
    const A = phone("02-onboarding-protocol", CX, 760, 900, { fx: 645, fy: 1500, z: 1.25 }, 1 - swap);
    if (A) A.done();
    const z = 1 + 0.15 * sm(PK, OW + 0.4, u);
    const P = phone("02b-onboarding-custom", CX, 740, 960, { fx: 645, fy: 2500, z }, swap);
    if (P) { ring(P, R_OWN, GRN, sm(OW, OW + 0.2, u) * (1 - sm(TW - 0.2, TW, u)), u); ring(P, R_SLIDER, YEL, sm(TW - 0.1, TW + 0.15, u), u); P.done(); }
    neon("FROM 12 HOURS", CX, 1430, 66, YEL, TW - 0.1, u, 900, true);
  }
  if (id === "s4") {
    const PL = at("s4", "plus"), MI = at("s4", "minus"), ON = at("s4", "one");
    const T13 = at("s4", "thirteen"), T14 = at("s4", "fourteen"), T15 = at("s4", "fifteen");
    neon("+ / \u2212  ONE HOUR AT A TIME", CX, 190, 62, GRN, Math.min(ON - 0.1, 0.3), u, 880);
    const P = phone("02b-onboarding-custom", CX, 740, 960, { fx: 645, fy: 2500, z: 1.15 }, 1);
    if (P) {
      ring(P, R_PLUS, GRN, sm(PL - 0.05, PL + 0.15, u), u); tap(P, 1008, 2527, PL, u);
      ring(P, R_MINUS, ORG, sm(MI - 0.05, MI + 0.15, u), u); tap(P, 281, 2527, MI, u);
      tap(P, 1008, 2527, T13 - 0.05, u); tap(P, 1008, 2527, T14 - 0.05, u); tap(P, 1008, 2527, T15 - 0.05, u);
      P.done();
    }
    chips(["13h", "14h", "15h"], [T13, T14, T15], u);
  }
  if (id === "s5") {
    const EA = at("s5", "easy"), MO = at("s5", "move");
    neon("START WHERE IT FEELS EASY", CX, 190, 62, GRN, Math.min(EA - 0.2, 0.3), u, 880, true);
    const P = phone("02b-onboarding-custom", CX, 740, 960, { fx: 645, fy: 2500, z: 1.15 + 0.05 * sm(0, 2.2, u) }, 1);
    if (P) { ring(P, R_PLUS, GRN, sm(MO - 0.05, MO + 0.15, u), u); P.done(); }
    neon("MOVE UP WHEN READY", CX, 1430, 64, YEL, MO - 0.1, u, 900);
  }
}

// brand card (same text as reels 2-21): DOWNLOAD / DOFAST, LINK IN BIO + disclaimer (body-related advice)
function cta(u) {
  const [c1 = "DOWNLOAD", c2 = "DOFAST"] = BRAND.cta || [];
  const T0 = -LEAD;
  const br = 1 + 0.015 * Math.sin(u * 3); x.save(); x.translate(CX, 800); x.scale(br, br); x.translate(-CX, -800);
  neon("YOUR WINDOW, YOUR PACE", CX, 420, 60, YEL, T0, u, 860);
  neon(c1, CX, 640, 104, LINE, T0, u);
  neon(c2, CX, 830, 160, GRN, T0 + 0.12, u, 820, true);
  if (BRAND.sub) neon(BRAND.sub, CX, 1010, 62, YEL, T0 + 0.25, u);
  note("GENERAL INFO, NOT MEDICAL ADVICE.", CX, 1140, at("s6", "general") - 0.1, u, LINE, 32);
  x.restore();
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["clipboard"] = ready.then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => { if (Object.keys(IMG).length === NAMES.length) frame(e.detail.time); else ready.then(() => frame(e.detail.time)); });
