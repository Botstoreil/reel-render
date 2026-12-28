// move-window (DoFast 28): dinner plans? never cancel them, move the eating window later that day. Built on reel 27's
// helpers (frameOld_27 kept, never runs). Voice am_michael 1.1 (rotation).
// Times come only from assets/words.json via at(); time only from hf-seek.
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
const RED = "#ff3b47", GRN = "#2ee88a", VIO = "#8f6bff", ORG = "#ff9f1c", YEL = "#ffd84a", BLU = "#5cc8ff";
const CX = 480, TAU = Math.PI * 2;
const FONT = (px, w = 900) => `${w} ${px}px Inter, "Helvetica Neue", Arial, sans-serif`;

function rr(X, Y, w, h, r) {
  x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r);
  x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath();
}
const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));

// room with a window: day 0 = night (moon), 1 = warm evening
function room(day) {
  const wall = mix([18, 20, 38], [70, 44, 40], day);
  x.fillStyle = `rgb(${wall})`; x.fillRect(0, 0, 1080, 1920);
  const WX = 640, WY = 150, WW = 330, WH = 380;
  const sky = x.createLinearGradient(0, WY, 0, WY + WH);
  sky.addColorStop(0, `rgb(${mix([8, 12, 40], [255, 150, 90], day)})`); sky.addColorStop(1, `rgb(${mix([30, 30, 80], [255, 210, 140], day)})`);
  x.fillStyle = sky; rr(WX, WY, WW, WH, 18); x.fill();
  x.save(); rr(WX, WY, WW, WH, 18); x.clip();
  if (day < 0.99) { x.globalAlpha = 1 - day; x.fillStyle = "#f3f0d8"; x.shadowColor = "#fff6c8"; x.shadowBlur = 40; x.beginPath(); x.arc(WX + 220, WY + 110, 46, 0, TAU); x.fill();
    x.shadowBlur = 0; x.fillStyle = `rgb(${mix([8, 12, 40], [255, 150, 90], day)})`; x.beginPath(); x.arc(WX + 240, WY + 96, 40, 0, TAU); x.fill(); x.globalAlpha = 1; }
  if (day > 0.01) { x.globalAlpha = day; x.fillStyle = "#ffd27a"; x.shadowColor = "#ffb347"; x.shadowBlur = 60; x.beginPath(); x.arc(WX + 120, WY + WH - 60 * day, 60, 0, TAU); x.fill(); x.shadowBlur = 0; x.globalAlpha = 1; }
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
// THE WRONG WAY / THE RIGHT WAY tag, inside the safe zone (y 262-336), above the line title (now at y 440)
function pill(txt, col) {
  x.save(); x.fillStyle = col; x.shadowColor = col; x.shadowBlur = 18; rr(CX - 220, 262, 440, 74, 37); x.fill(); x.shadowBlur = 0;
  x.fillStyle = INK; x.font = FONT(44); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(txt, CX, 301); x.restore();
}
function person(X, Y, k, col = ORG, slump = 0) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= cl(k * 2); x.translate(X, Y);
  x.shadowColor = col; x.shadowBlur = 22; x.strokeStyle = col; x.lineWidth = 9; x.lineCap = "round";
  x.beginPath(); x.arc(30 * slump, -90 + 26 * slump, 52, 0, TAU); x.stroke();
  x.beginPath(); x.moveTo(-110, 60); x.quadraticCurveTo(-100, -20 + 14 * slump, 0, -24 + 20 * slump); x.quadraticCurveTo(100, -20 + 14 * slump, 110, 60); x.stroke();
  x.restore();
}
function clock(X, Y, R, hr, mn, col, k = 1) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; x.translate(X, Y);
  x.fillStyle = "#0e0d16"; x.beginPath(); x.arc(0, 0, R, 0, TAU); x.fill();
  x.shadowColor = col; x.shadowBlur = 24; x.strokeStyle = col; x.lineWidth = 10; x.beginPath(); x.arc(0, 0, R, 0, TAU); x.stroke(); x.shadowBlur = 0;
  x.strokeStyle = LINE; x.lineCap = "round";
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; x.lineWidth = 5; x.beginPath(); x.moveTo(Math.sin(a) * R * 0.78, -Math.cos(a) * R * 0.78); x.lineTo(Math.sin(a) * R * 0.9, -Math.cos(a) * R * 0.9); x.stroke(); }
  const ha = ((hr % 12) + mn / 60) / 12 * TAU, ma = mn / 60 * TAU;
  x.lineWidth = 12; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.sin(ha) * R * 0.5, -Math.cos(ha) * R * 0.5); x.stroke();
  x.lineWidth = 8; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.sin(ma) * R * 0.75, -Math.cos(ma) * R * 0.75); x.stroke();
  x.restore();
}
// empty plate (rim + well)
function dish(X, Y, k, sc = 1) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; x.translate(X, Y); x.scale(sc, sc);
  x.fillStyle = "#e9ecf2"; x.beginPath(); x.ellipse(0, 0, 230, 120, 0, 0, TAU); x.fill();
  x.fillStyle = "#c9ced8"; x.beginPath(); x.ellipse(0, 0, 170, 86, 0, 0, TAU); x.fill();
  x.restore();
}
// three small crackers on a big empty plate
function crackers(X, Y, k, n = 3) {
  if (k <= 0.01) return;
  dish(X, Y, k);
  x.save(); x.globalAlpha *= k; x.translate(X, Y);
  for (let i = 0; i < n; i++) {
    const dx = -60 + i * 60, dy = -6 + (i % 2) * 14;
    x.save(); x.translate(dx, dy); x.rotate(-0.25 + i * 0.22);
    x.fillStyle = "#e8b665"; rr(-34, -24, 68, 48, 6); x.fill();
    x.fillStyle = "#b9853a"; for (let j = 0; j < 4; j++) { x.beginPath(); x.arc(-18 + (j % 2) * 36, -10 + Math.floor(j / 2) * 20, 4, 0, TAU); x.fill(); }
    x.restore();
  }
  x.restore();
}
// full dinner plate; parts appear one by one: p = protein, v = vegetables, c = carbs (0..1 each)
function dinner(X, Y, k, p = 1, v = 1, c = 1, sc = 1) {
  if (k <= 0.01) return;
  dish(X, Y, k, sc);
  x.save(); x.globalAlpha *= k; x.translate(X, Y); x.scale(sc, sc);
  if (p > 0.01) { x.save(); x.globalAlpha *= p; x.fillStyle = "#b5703f"; rr(-130, -40, 120, 70, 22); x.fill(); x.fillStyle = "#8a4f2a"; rr(-118, -28, 96, 10, 5); x.fill(); rr(-118, -6, 96, 10, 5); x.fill(); x.restore(); }
  if (v > 0.01) { x.save(); x.globalAlpha *= v; x.fillStyle = "#6bbf5a"; for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(30 + (i % 3) * 34, -34 + Math.floor(i / 3) * 34, 22, 0, TAU); x.fill(); }
    x.fillStyle = "#e26a4a"; x.beginPath(); x.arc(120, 20, 18, 0, TAU); x.fill(); x.restore(); }
  if (c > 0.01) { x.save(); x.globalAlpha *= c; x.fillStyle = "#f3e2b3"; for (let i = 0; i < 5; i++) { x.beginPath(); x.ellipse(-60 + i * 26, 50, 22, 14, 0.3, 0, TAU); x.fill(); } x.restore(); }
  x.restore();
}
// overflowing "feast": a tall pile on the plate
function feast(X, Y, k) {
  if (k <= 0.01) return;
  dish(X, Y, k);
  x.save(); x.globalAlpha *= k; x.translate(X, Y);
  const cols = ["#b5703f", "#f2c94c", "#e26a4a", "#6bbf5a", "#f3e2b3", "#b07cff"];
  for (let r = 0; r < 4; r++) for (let i = 0; i < 5 - r; i++) {
    x.fillStyle = cols[(r * 3 + i) % 6]; x.beginPath(); x.arc(-110 + r * 28 + i * 56, -20 - r * 46, 34, 0, TAU); x.fill();
  }
  x.restore();
}
function cross(X, Y, w, k, col = RED) {
  if (k <= 0.01) return;
  x.save(); x.strokeStyle = col; x.lineWidth = 14; x.lineCap = "round"; x.shadowColor = col; x.shadowBlur = 18;
  x.beginPath(); x.moveTo(X - w, Y - w * 0.6); x.lineTo(X - w + 2 * w * sm(0, 0.5, k), Y - w * 0.6 + 1.2 * w * sm(0, 0.5, k)); x.stroke();
  if (k > 0.5) { x.beginPath(); x.moveTo(X + w, Y - w * 0.6); x.lineTo(X + w - 2 * w * sm(0.5, 1, k), Y - w * 0.6 + 1.2 * w * sm(0.5, 1, k)); x.stroke(); }
  x.restore();
}
// hunger meter: a bar that fills (red = hungry)
function meter(label, Y, lvl, col) {
  x.save();
  x.fillStyle = "#14131c"; rr(120, Y, 720, 70, 35); x.fill();
  x.shadowColor = col; x.shadowBlur = 22; x.fillStyle = col; rr(120, Y, Math.max(250, 720 * lvl), 70, 35); x.fill(); x.shadowBlur = 0;
  x.fillStyle = INK; x.font = FONT(36); x.textAlign = "left"; x.textBaseline = "middle"; x.fillText(label, 150, Y + 37);
  x.restore();
}

function frameOld_27(t) { // reel 27 scenes, kept for reference, never runs
  const { id, u } = sceneOf(t);
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, 1080, 1920);
  const day = { s1: 0.6, s2: 0.5, s3: 0, s4: 0.7, s5: 0.7, s6: 0.15, s7: 0.4, s8: 0.6 }[id];
  room(day);
  if (id === "s8") return cta(u);
  if (id === "s2" || id === "s3") pill("THE WRONG WAY", RED);
  if (id === "s4" || id === "s5" || id === "s6") pill("THE RIGHT WAY", GRN);
  const z = 1 + 0.014 * Math.max(0, u); x.save(); x.translate(CX, 800); x.scale(z, z); x.translate(-CX, -800);

  if (id === "s1") {
    const LA = at("s1", "last"), NE = at("s1", "never"), SN = at("s1", "snack");
    neon("NEVER START A FAST", CX, 330, 84, RED, -LEAD, u, 880, true);
    neon("ON A SNACK", CX, 470, 84, RED, Math.min(0.25, LA), u, 820, true);
    // the last meal: a real plate first, then it shrinks to three crackers on "snack"
    const swap = sm(SN - 0.15, SN + 0.15, u);
    dinner(CX, 800, 1 - swap, 1, 1, 1);
    crackers(CX, 800, swap);
    note("YOUR LAST MEAL", CX, 1000, LA - 0.05, u, YEL, 52);
    cross(CX, 800, 170, sm(SN + 0.1, SN + 0.5, u));
    note("NOT A SNACK", CX, 1150, NE + 0.2, u, RED, 56);
  }
  if (id === "s2") {
    const CR = at("s2", "crackers"), EI = at("s2", "eight"), CO = at("s2", "coming");
    clock(230, 640, 120, 8, 0, RED, sm(EI - 0.2, EI + 0.1, u));
    note("8 PM", 230, 810, EI, u, RED, 56);
    crackers(CX + 120, 980, sm(CR - 0.2, CR + 0.1, u));
    neon("A FEW CRACKERS", CX, 440,80, RED, CR - 0.1, u, 860, true);
    person(720, 700, 1, RED);
    note("THE FAST IS COMING", CX, 1180, CO - 0.2, u, LINE, 48);
  }
  if (id === "s3") {
    const TE = at("s3", "ten"), HU = at("s3", "hungry"), NI = at("s3", "night"), LO = at("s3", "long");
    const mn = 60 * sm(0, 2.4, u);
    clock(230, 640, 120, 10, mn % 60, RED, 1);
    note("10 PM", 230, 810, TE, u, RED, 56);
    neon("HUNGRY AGAIN", CX, 440,90, RED, HU - 0.1, u, 860, true);
    person(720, 720, 1, RED, sm(HU, HU + 0.6, u));
    meter("HUNGER", 960, 0.25 + 0.7 * sm(HU - 0.2, HU + 0.8, u), RED);
    neon("THE NIGHT FEELS LONG", CX, 1140, 64, RED, NI - 0.2, u, 860);
    void LO;
  }
  if (id === "s4") {
    const NO = at("s4", "normal"), FI = at("s4", "filling"), PR = at("s4", "protein"), VE = at("s4", "vegetables"), CA = at("s4", "carbs");
    neon("A FILLING DINNER", CX, 440,84, GRN, NO - 0.1, u, 880, true);
    dinner(CX, 760, sm(FI - 0.3, FI + 0.1, u), sm(PR - 0.1, PR + 0.15, u), sm(VE - 0.1, VE + 0.15, u), sm(CA - 0.1, CA + 0.15, u), 1.15);
    note("PROTEIN", 220, 1010, PR - 0.05, u, GRN, 50);
    note("VEGETABLES", CX + 20, 1100, VE - 0.05, u, GRN, 50);
    note("SOME CARBS", 720, 1010, CA - 0.05, u, GRN, 50);
  }
  if (id === "s5") {
    const FE = at("s5", "feast"), RE = at("s5", "real"), SL = at("s5", "slowly");
    const swap = sm(RE - 0.25, RE + 0.05, u);
    feast(CX, 800, 1 - swap);
    cross(CX, 740, 190, sm(FE + 0.05, FE + 0.45, u) * (1 - swap));
    if (u < RE - 0.1) neon("NOT A FEAST", CX, 440,96, RED, -LEAD, u, 860, true);
    neon("A REAL PLATE", CX, 440,96, GRN, RE - 0.1, u, 860, true);
    dinner(CX, 800, swap, 1, 1, 1, 1.1);
    note("EATEN SLOWLY", CX, 1080, SL - 0.1, u, GRN, 56);
  }
  if (id === "s6") {
    const FU = at("s6", "full"), FI = at("s6", "first"), EA = at("s6", "easier");
    neon("FULL AND CALM", CX, 440,90, GRN, FU - 0.1, u, 860, true);
    person(260, 720, 1, GRN);
    clock(700, 640, 120, 9 + 2 * sm(FI, EA + 0.3, u), (120 * sm(FI, EA + 0.3, u)) % 60, GRN, 1);
    note("FIRST HOURS OF THE FAST", CX, 900, FI - 0.05, u, LINE, 46);
    meter("HUNGER", 990, 0.18, GRN);
    neon("USUALLY EASIER", CX, 1150, 68, GRN, EA - 0.3, u, 860, true);
  }
  if (id === "s7") {
    neon("A REAL LAST MEAL", CX, 560, 92, ORG, -LEAD, u, 880, true);
    neon("AN EASIER FAST", CX, 740, 92, ORG, at("s7", "easier") - 0.15, u, 880, true);
    dinner(CX, 1030, 1, 1, 1, 1, 0.8);
  }
  x.restore();
}

// ---------------- reel 28: dinner plans? move your window ----------------
// 24 h day bar: x 100..860 = 6 AM .. 6 AM next day; green block = eating window [a, b] in clock hours (6..30)
const HX = (h) => 100 + (h - 6) / 24 * 760;
function dayBar(Y, a, b, col, k = 1, tag = "EAT") {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k;
  x.fillStyle = "#14131c"; rr(100, Y, 760, 90, 20); x.fill();
  x.strokeStyle = "#3a3d52"; x.lineWidth = 4; rr(100, Y, 760, 90, 20); x.stroke();
  x.shadowColor = col; x.shadowBlur = 24; x.fillStyle = col; rr(HX(a), Y, HX(b) - HX(a), 90, 20); x.fill(); x.shadowBlur = 0;
  x.fillStyle = INK; x.font = FONT(40); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(tag, (HX(a) + HX(b)) / 2, Y + 47);
  x.fillStyle = "#c9cde0"; x.font = FONT(30, 800);
  [["6AM", 6], ["NOON", 12], ["6PM", 18], ["MIDNIGHT", 24]].forEach(([s, h]) => { x.fillText(s, Math.min(800, Math.max(150, HX(h))), Y + 130); });
  x.restore();
}
function glass(X, Y, k) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k;
  x.fillStyle = "rgba(92,200,255,0.6)"; x.fillRect(X - 34, Y - 10, 68, 70);
  x.strokeStyle = LINE; x.lineWidth = 6; x.beginPath(); x.moveTo(X - 42, Y - 60); x.lineTo(X - 34, Y + 60); x.lineTo(X + 34, Y + 60); x.lineTo(X + 42, Y - 60); x.stroke();
  x.restore();
}
function table(Y) {
  x.save(); x.fillStyle = "#5a3b2c"; rr(60, Y, 840, 40, 12); x.fill(); x.fillStyle = "#3e281e"; x.fillRect(120, Y + 40, 26, 150); x.fillRect(814, Y + 40, 26, 150); x.restore();
}
// three diners behind a table; me = index of the viewer's person (centre); meCol its colour; others eat
function diners(Y, meCol, mePlate, u) {
  person(200, Y, 1, VIO); person(CX, Y, 1, meCol, meCol === RED ? 0.6 : 0); person(760, Y, 1, BLU);
  table(Y + 70);
  dinner(200, Y + 60, 1, 1, 1, 1, 0.55); dinner(760, Y + 60, 1, 1, 1, 1, 0.55);
  if (mePlate) dinner(CX, Y + 60, 1, 1, 1, 1, 0.55); else glass(CX, Y + 20, 1);
  void u;
}

function frame(t) {
  const { id, u } = sceneOf(t);
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, 1080, 1920);
  const day = { s1: 0.3, s2: 0.1, s3: 0.05, s4: 0.8, s5: 0.9, s6: 0.2, s7: 0.3, s8: 0.5 }[id];
  room(day);
  if (id === "s8") return cta(u);
  if (id === "s2" || id === "s3") pill("THE WRONG WAY", RED);
  if (id === "s4" || id === "s5" || id === "s6") pill("THE RIGHT WAY", GRN);
  const z = 1 + 0.014 * Math.max(0, u); x.save(); x.translate(CX, 800); x.scale(z, z); x.translate(-CX, -800);

  if (id === "s1") {
    const FR = at("s1", "friends"), NE = at("s1", "never"), CA = at("s1", "cancel");
    neon("DINNER PLANS?", CX, 330, 92, YEL, -LEAD, u, 880, true);
    neon("NEVER CANCEL THEM", CX, 470, 80, RED, NE - 0.1, u, 860, true);
    const k = sm(FR - 0.2, FR + 0.1, u);
    x.save(); x.globalAlpha = k; diners(760, ORG, true, u); x.restore();
    note("8 PM, WITH FRIENDS", CX, 1060, at("s1", "tonight") - 0.05, u, YEL, 48);
    void CA;
  }
  if (id === "s2") {
    const WA = at("s2", "water"), WT = at("s2", "watching");
    neon("JUST WATER", CX, 440, 90, RED, WA - 0.15, u, 860, true);
    diners(760, RED, false, u);
    note("EVERYONE ELSE EATS", CX, 1110, WT - 0.05, u, LINE, 48);
  }
  if (id === "s3") {
    const LE = at("s3", "left"), PU = at("s3", "punishment");
    neon("LEFT OUT", CX, 440, 96, RED, LE - 0.15, u, 860, true);
    diners(760, RED, false, u);
    neon("FAST = PUNISHMENT", CX, 1110, 70, RED, PU - 0.2, u, 860);
  }
  if (id === "s4") {
    const MO = at("s4", "move"), LA = at("s4", "later");
    neon("MOVE YOUR WINDOW", CX, 440, 84, GRN, MO - 0.1, u, 880, true);
    const sh = 3 * sm(LA - 0.3, LA + 0.6, u);
    note("USUAL DAY", CX, 640, -LEAD, u, LINE, 42);
    dayBar(700, 10, 18, VIO, 1);
    note("TODAY", CX, 930, LA - 0.3, u, GRN, 42);
    dayBar(990, 10 + sh, 18 + sh, GRN, sm(MO, MO + 0.3, u));
    note("START LATER", CX, 1190, LA - 0.05, u, GRN, 52);
  }
  if (id === "s5") {
    const BR = at("s5", "breakfast"), LU = at("s5", "lunch"), DI = at("s5", "dinner");
    neon("SKIP BREAKFAST", CX, 440, 84, GRN, BR - 0.2, u, 880, true);
    dayBar(620, 13, 21, GRN, 1);
    note("LUNCH", HX(13.6) + 30, 830, LU - 0.05, u, GRN, 46);
    note("DINNER", HX(20) - 20, 830, DI - 0.05, u, GRN, 46);
    dinner(300, 1010, sm(LU - 0.1, LU + 0.15, u), 1, 1, 1, 0.6);
    dinner(660, 1010, sm(DI - 0.1, DI + 0.15, u), 1, 1, 1, 0.6);
  }
  if (id === "s6") {
    const SA = at("s6", "same"), NI = at("s6", "night");
    neon("SAME FASTING HOURS", CX, 440, 76, GRN, SA - 0.1, u, 880, true);
    dayBar(560, 13, 21, GRN, 1);
    diners(900, GRN, true, u);
    neon("+ THE NIGHT OUT", CX, 1160, 66, GRN, NI - 0.2, u, 860, true);
  }
  if (id === "s7") {
    neon("MOVE THE WINDOW", CX, 560, 92, ORG, -LEAD, u, 880, true);
    neon("KEEP THE FRIENDS", CX, 740, 92, ORG, at("s7", "keep") - 0.15, u, 880, true);
    x.save(); x.globalAlpha = 0.9; diners(960, GRN, true, u); x.restore();
  }
  x.restore();
}

// brand card (same text as reels 2-26): DOWNLOAD / DOFAST, LINK IN BIO, disclaimer
function cta(u) {
  const [c1 = "DOWNLOAD", c2 = "DOFAST"] = BRAND.cta || [];
  const T0 = -LEAD;
  const br = 1 + 0.015 * Math.sin(u * 3); x.save(); x.translate(CX, 800); x.scale(br, br); x.translate(-CX, -800);
  const G = at("s8", "general");
  neon("FIT IT TO YOUR LIFE", CX, 420, 64, YEL, T0, u, 820);
  neon(c1, CX, 640, 104, LINE, T0, u);
  neon(c2, CX, 830, 160, GRN, T0 + 0.15, u, 820, true);
  if (BRAND.sub) neon(BRAND.sub, CX, 1010, 62, YEL, T0 + 0.35, u);
  note("GENERAL INFO, NOT MEDICAL ADVICE.", CX, 1140, G, u, LINE, 32);
  x.restore();
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["clipboard"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
