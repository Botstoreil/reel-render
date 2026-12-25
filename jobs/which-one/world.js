// which-one (DoFast 23): interaction reel "Which fasting type are you? 1, 2 or 3" - comment your number.
// Built on the first-week world (night kitchen neon) so the account reads as one show. No app screens.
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
const TYPE_COL = [RED, ORG, VIO];

function rr(X, Y, w, h, r) {
  x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r);
  x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath();
}
const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));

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
// big round number token
function token(n, X, Y, R, T, u, col) {
  const k = sm(T, T + 0.2, u); if (k <= 0.01) return;
  const s = (0.6 + 0.4 * k) * flash(u, T);
  x.save(); x.globalAlpha *= k; x.translate(X, Y); x.scale(s, s);
  x.shadowColor = col; x.shadowBlur = 34; x.fillStyle = col; x.beginPath(); x.arc(0, 0, R, 0, TAU); x.fill(); x.shadowBlur = 0;
  x.strokeStyle = LINE; x.lineWidth = 8; x.beginPath(); x.arc(0, 0, R, 0, TAU); x.stroke();
  x.fillStyle = INK; x.font = FONT(R * 1.2); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(String(n), 0, R * 0.08);
  x.restore();
}
// type badge top-left (which of the three we are on)
function badge(n) {
  x.save(); x.fillStyle = TYPE_COL[n - 1]; rr(60, 90, 300, 74, 37); x.fill();
  x.fillStyle = INK; x.font = FONT(40); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(`TYPE ${n} OF 3`, 210, 129); x.restore();
}
function person(X, Y, k, col = ORG) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= cl(k * 2); x.translate(X, Y);
  x.shadowColor = col; x.shadowBlur = 22; x.strokeStyle = col; x.lineWidth = 9; x.lineCap = "round";
  x.beginPath(); x.arc(0, -90, 52, 0, TAU); x.stroke();
  x.beginPath(); x.moveTo(-110, 60); x.quadraticCurveTo(-100, -20, 0, -24); x.quadraticCurveTo(100, -20, 110, 60); x.stroke();
  x.restore();
}
function fridge(X, Y, open, glow) {
  x.save();
  x.fillStyle = "#cfd3dc"; rr(X, Y, 260, 520, 18); x.fill();
  x.strokeStyle = "#8d93a2"; x.lineWidth = 6; x.beginPath(); x.moveTo(X, Y + 180); x.lineTo(X + 260, Y + 180); x.stroke();
  if (open > 0.01) {
    const g = x.createRadialGradient(X + 130, Y + 340, 20, X + 130, Y + 340, 420);
    g.addColorStop(0, `rgba(255,244,200,${0.55 * glow})`); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(X - 300, Y - 100, 860, 900);
    x.fillStyle = `rgb(${mix([60, 60, 70], [255, 248, 220], glow)})`; rr(X + 14, Y + 194, 232, 312, 10); x.fill();
    x.fillStyle = "#e26a4a"; rr(X + 40, Y + 250, 70, 50, 8); x.fill(); x.fillStyle = "#6bbf5a"; rr(X + 130, Y + 330, 90, 44, 8); x.fill(); x.fillStyle = "#f2c94c"; rr(X + 50, Y + 410, 60, 60, 30); x.fill();
    x.fillStyle = "#b8bdc8"; x.beginPath(); x.moveTo(X + 260, Y + 190); x.lineTo(X + 260 - 200 * open, Y + 170); x.lineTo(X + 260 - 200 * open, Y + 530); x.lineTo(X + 260, Y + 510); x.closePath(); x.fill();
  } else { x.fillStyle = "#8d93a2"; rr(X + 20, Y + 230, 14, 90, 7); x.fill(); }
  x.fillStyle = "#8d93a2"; rr(X + 20, Y + 60, 14, 80, 7); x.fill();
  x.restore();
}
// wall clock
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
function toothbrush(X, Y, k, ang) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; x.translate(X, Y); x.rotate(ang);
  x.shadowColor = BLU; x.shadowBlur = 20; x.fillStyle = BLU; rr(-24, -10, 300, 34, 17); x.fill(); x.shadowBlur = 0;
  x.fillStyle = LINE; rr(196, -44, 80, 36, 6); x.fill();
  x.strokeStyle = BLU; x.lineWidth = 4; for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(204 + i * 13, -44); x.lineTo(204 + i * 13, -10); x.stroke(); }
  x.restore();
}
function plate(X, Y, k) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; x.translate(X, Y);
  x.fillStyle = "#e9ecf2"; x.beginPath(); x.ellipse(0, 0, 230, 120, 0, 0, TAU); x.fill();
  x.fillStyle = "#c9ced8"; x.beginPath(); x.ellipse(0, 0, 170, 86, 0, 0, TAU); x.fill();
  x.fillStyle = "#fff8e0"; x.beginPath(); x.ellipse(-60, -12, 70, 44, 0, 0, TAU); x.fill();
  x.fillStyle = "#f2c94c"; x.beginPath(); x.ellipse(-60, -12, 30, 22, 0, 0, TAU); x.fill();
  x.fillStyle = "#6bbf5a"; for (let i = 0; i < 5; i++) { x.beginPath(); x.arc(40 + (i % 3) * 30, -30 + Math.floor(i / 3) * 34, 22, 0, TAU); x.fill(); }
  x.fillStyle = "#b5703f"; rr(-90, 20, 110, 40, 14); x.fill();
  x.restore();
}
function snackBar(X, Y, k) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; x.translate(X, Y); x.rotate(-0.12);
  x.fillStyle = "#b07cff"; rr(-130, -40, 260, 80, 14); x.fill();
  x.fillStyle = INK; x.font = FONT(36); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("SNACK BAR", 0, 2);
  x.restore();
}
function cross(X, Y, w, k, col = RED) {
  if (k <= 0.01) return;
  x.save(); x.strokeStyle = col; x.lineWidth = 14; x.lineCap = "round"; x.shadowColor = col; x.shadowBlur = 18;
  x.beginPath(); x.moveTo(X - w, Y - w * 0.6); x.lineTo(X - w + 2 * w * sm(0, 0.5, k), Y - w * 0.6 + 1.2 * w * sm(0, 0.5, k)); x.stroke();
  if (k > 0.5) { x.beginPath(); x.moveTo(X + w, Y - w * 0.6); x.lineTo(X + w - 2 * w * sm(0.5, 1, k), Y - w * 0.6 + 1.2 * w * sm(0.5, 1, k)); x.stroke(); }
  x.restore();
}
// week row: 7 day tiles; state per day: 0 grey, 1 green check, 2 red X, 3 violet short window
function week(Y, states, u) {
  const L = ["M", "T", "W", "T", "F", "S", "S"];
  for (let i = 0; i < 7; i++) {
    const [st, k] = states[i];
    const X = 67 + i * 118;
    x.save(); x.fillStyle = "#14131c"; rr(X, Y, 108, 150, 16); x.fill();
    const col = st === 1 ? GRN : st === 2 ? RED : VIO;
    if (st && k > 0.01) { x.globalAlpha = k; x.shadowColor = col; x.shadowBlur = 24; x.fillStyle = col; rr(X, Y, 108, 150, 16); x.fill(); x.shadowBlur = 0;
      x.strokeStyle = INK; x.lineWidth = 9; x.lineJoin = "round"; x.lineCap = "round"; x.beginPath();
      if (st === 1) { x.moveTo(X + 30, Y + 98); x.lineTo(X + 48, Y + 118); x.lineTo(X + 80, Y + 78); }
      if (st === 2) { x.moveTo(X + 32, Y + 76); x.lineTo(X + 76, Y + 124); x.moveTo(X + 76, Y + 76); x.lineTo(X + 32, Y + 124); }
      x.stroke();
      if (st === 3) { x.fillStyle = INK; x.font = FONT(40); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("12h", X + 54, Y + 102); } }
    x.globalAlpha = 1; x.fillStyle = st && k > 0.5 ? INK : "#8a8f9c"; x.font = FONT(44); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(L[i], X + 54, Y + 40);
    x.restore();
  }
}

function frame(t) {
  const { id, u } = sceneOf(t);
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, 1080, 1920);
  const day = { s1: 0.2, s2: 0, s3: 0, s4: 0.6, s5: 0.7, s6: 0.5, s7: 0.5, s8: 0.8 }[id];
  room(day);
  if (id === "s8" && u >= at("s8", "dofast") - 0.1) return cta(u);
  const z = 1 + 0.014 * Math.max(0, u); x.save(); x.translate(CX, 800); x.scale(z, z); x.translate(-CX, -800);

  if (id === "s1") {
    neon("WHICH ONE ARE YOU?", CX, 400, 88, YEL, -LEAD, u, 880, true);
    neon("FASTING TYPES", CX, 560, 64, LINE, Math.min(at("s1", "fasting"), 0.3), u);
    token(1, CX - 280, 860, 120, at("s1", "one") - 0.05, u, RED);
    token(2, CX, 860, 120, at("s1", "two") - 0.05, u, ORG);
    token(3, CX + 280, 860, 120, at("s1", "three") - 0.05, u, VIO);
    note("COMMENT YOUR NUMBER", CX, 1130, at("s1", "three") + 0.2, u, YEL, 48);
  }
  if (id === "s2") {
    badge(1);
    const NI = at("s2", "night"), TE = at("s2", "ten"), FR = at("s2", "fridge");
    neon("THE NIGHT SNACKER", CX, 330, 84, RED, NI - 0.1, u, 880, true);
    clock(220, 640, 120, 10, 0, RED, sm(TE - 0.1, TE + 0.15, u));
    note("10 PM", 220, 820, TE, u, RED, 56);
    const op = sm(FR - 0.3, FR + 0.2, u);
    fridge(560, 640, op, op);
    person(300, 1120, sm(-LEAD, 0.2, u), RED);
    neon("FAST BROKEN", CX, 1190, 70, RED, FR + 0.1, u, 820);
  }
  if (id === "s3") {
    badge(1);
    const BR = at("s3", "brush"), DI = at("s3", "dinner"), KI = at("s3", "kitchen");
    neon("TIP", CX, 320, 96, GRN, -LEAD, u, 820, true);
    neon("BRUSH AFTER DINNER", CX, 470, 70, GRN, BR - 0.05, u, 880);
    toothbrush(140, 760, sm(BR, BR + 0.25, u), -0.15 + 0.08 * Math.sin(u * 18) * sm(BR, BR + 0.3, u));
    fridge(560, 640, 0, 0);
    // "kitchen closed" sign on the fridge door
    const kc = sm(KI - 0.05, KI + 0.2, u);
    if (kc > 0.01) { x.save(); x.globalAlpha = kc; x.translate(690, 900); x.rotate(-0.05 * (1 - kc));
      x.shadowColor = GRN; x.shadowBlur = 26; x.fillStyle = GRN; rr(-170, -80, 340, 160, 18); x.fill(); x.shadowBlur = 0;
      x.fillStyle = INK; x.font = FONT(50); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("KITCHEN", 0, -26); x.fillText("CLOSED", 0, 34); x.restore(); }
    note("A SIGNAL FOR YOUR BRAIN", CX, 1190, at("s3", "tells") - 0.05, u, YEL, 48);
  }
  if (id === "s4") {
    badge(2);
    const BS = at("s4", "breakfast"), EA = at("s4", "easy"), ST = at("s4", "starving"), NO = at("s4", "noon");
    neon("THE BREAKFAST SKIPPER", CX, 330, 80, ORG, BS - 0.1, u, 880, true);
    const hr = u < ST ? 8 : 8 + 4 * sm(ST, NO + 0.1, u);
    clock(CX, 720, 170, hr, 0, u < ST ? GRN : RED, 1);
    note("EASY MORNINGS", CX, 980, EA - 0.05, u, GRN, 56);
    neon("STARVING BY NOON", CX, 1160, 74, RED, ST - 0.05, u, 860, true);
  }
  if (id === "s5") {
    badge(2);
    const RE = at("s5", "real"), PR = at("s5", "protein"), SN = at("s5", "snack");
    neon("TIP", CX, 320, 96, GRN, -LEAD, u, 820, true);
    neon("FIRST MEAL = REAL FOOD", CX, 470, 66, GRN, RE - 0.3, u, 880);
    plate(CX, 760, sm(RE - 0.2, RE + 0.2, u));
    note("+ PROTEIN", CX, 930, PR - 0.05, u, GRN, 56);
    snackBar(CX, 1120, sm(SN - 0.3, SN, u));
    cross(CX, 1130, 140, sm(SN + 0.05, SN + 0.5, u));
  }
  if (id === "s6") {
    badge(3);
    const WB = at("s6", "weekend"), PE = at("s6", "perfect"), GO = at("s6", "gone");
    neon("THE WEEKEND BREAKER", CX, 330, 80, VIO, WB - 0.15, u, 880, true);
    const st = [];
    for (let i = 0; i < 5; i++) st.push([1, sm(PE + i * 0.2, PE + i * 0.2 + 0.15, u)]);
    for (let i = 5; i < 7; i++) st.push([2, sm(GO + (i - 5) * 0.25, GO + (i - 5) * 0.25 + 0.15, u)]);
    week(620, st, u);
    note("MON-FRI: PERFECT", CX, 880, PE, u, GRN, 52);
    neon("GONE BY SATURDAY", CX, 1100, 74, RED, GO - 0.05, u, 860, true);
  }
  if (id === "s7") {
    badge(3);
    const SH = at("s7", "shorter"), NO = at("s7", "none");
    neon("TIP", CX, 320, 96, GRN, -LEAD, u, 820, true);
    neon("A SHORTER WEEKEND WINDOW", CX, 470, 62, GRN, SH - 0.1, u, 880);
    const st = [];
    for (let i = 0; i < 5; i++) st.push([1, 1]);
    for (let i = 5; i < 7; i++) st.push([3, sm(SH + 0.3 + (i - 5) * 0.25, SH + 0.45 + (i - 5) * 0.25, u)]);
    week(620, st, u);
    note("PLANNED, NOT SKIPPED", CX, 880, SH + 0.8, u, YEL, 52);
    neon("NOT NONE", CX, 1100, 84, GRN, NO - 0.1, u, 820, true);
  }
  if (id === "s8") {
    neon("COMMENT YOUR NUMBER", CX, 380, 80, YEL, -LEAD, u, 880, true);
    token(1, CX - 280, 720, 110, 0.05, u, RED);
    token(2, CX, 720, 110, 0.15, u, ORG);
    token(3, CX + 280, 720, 110, 0.25, u, VIO);
    note("BE HONEST", CX, 960, 0.4, u, LINE, 52);
  }
  x.restore();
}

// brand card (same text as reels 2-22): DOWNLOAD / DOFAST, LINK IN BIO, disclaimer
function cta(u) {
  const [c1 = "DOWNLOAD", c2 = "DOFAST"] = BRAND.cta || [];
  const T0 = at("s8", "dofast") - 0.1;
  const br = 1 + 0.015 * Math.sin(u * 3); x.save(); x.translate(CX, 800); x.scale(br, br); x.translate(-CX, -800);
  const G = at("s8", "general");
  neon("1, 2 OR 3? TELL US", CX, 420, 64, YEL, T0, u, 820);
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
