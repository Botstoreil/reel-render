// family-meal (DoFast 32): your family eats at different hours - never let your fast make you eat alone every night;
// choose one shared meal and build the eating window around it. Helpers from reels 27-31 (same look). Voice am_echo 1.1.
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
const RED = "#ff3b47", GRN = "#2ee88a", VIO = "#8f6bff", ORG = "#ff9f1c", YEL = "#ffd84a", BLU = "#5cc8ff", PNK = "#ff7ac8";
const CX = 480, TAU = Math.PI * 2;
const FONT = (px, w = 900) => `${w} ${px}px Inter, "Helvetica Neue", Arial, sans-serif`;

function rr(X, Y, w, h, r) {
  x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r);
  x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath();
}
const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));

function room(day) {
  const wall = mix([12, 14, 30], [60, 42, 44], day);
  x.fillStyle = `rgb(${wall})`; x.fillRect(0, 0, 1080, 1920);
  x.fillStyle = `rgb(${mix([8, 9, 18], [40, 26, 24], day)})`; x.fillRect(0, 1250, 1080, 670);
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
function pill(txt, col) {
  x.save(); x.fillStyle = col; x.shadowColor = col; x.shadowBlur = 18; rr(CX - 220, 262, 440, 74, 37); x.fill(); x.shadowBlur = 0;
  x.fillStyle = INK; x.font = FONT(44); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(txt, CX, 301); x.restore();
}
function person(X, Y, k, col = ORG, slump = 0, sc = 1) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= cl(k * 2); x.translate(X, Y); x.scale(sc, sc);
  x.shadowColor = col; x.shadowBlur = 22; x.strokeStyle = col; x.lineWidth = 9; x.lineCap = "round";
  x.beginPath(); x.arc(30 * slump, -90 + 26 * slump, 52, 0, TAU); x.stroke();
  x.beginPath(); x.moveTo(-110, 60); x.quadraticCurveTo(-100, -20 + 14 * slump, 0, -24 + 20 * slump); x.quadraticCurveTo(100, -20 + 14 * slump, 110, 60); x.stroke();
  x.restore();
}
function stamp(txt, X, Y, T, u, col = RED) {
  const k = sm(T, T + 0.2, u); if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; x.translate(X, Y); x.rotate(-0.14); const s = 1.6 - 0.6 * k; x.scale(s, s);
  x.font = FONT(72); const w = x.measureText(txt).width / 2 + 40;
  x.strokeStyle = col; x.lineWidth = 10; x.shadowColor = col; x.shadowBlur = 20; rr(-w, -58, 2 * w, 116, 14); x.stroke();
  x.fillStyle = col; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(txt, 0, 6); x.restore();
}
// 24h day bar: sleep zone (moon), meal dots, a bar from a to b (0..1 of the day)
function dayBar(Y, a, b, col, k = 1, label = "", meals = [0.55, 0.8], sleep = true, mid = false) {
  if (k <= 0.01) return;
  const X0 = 120, BW = 720;
  x.save(); x.globalAlpha *= k;
  x.fillStyle = "#14131c"; rr(X0, Y, BW, 80, 40); x.fill();
  if (sleep) { x.fillStyle = "rgba(92,200,255,0.25)"; rr(X0, Y, BW * 0.3, 80, 40); x.fill();
    x.fillStyle = BLU; x.beginPath(); x.arc(X0 + 60, Y + 40, 22, 0, TAU); x.fill(); x.fillStyle = "#14131c"; x.beginPath(); x.arc(X0 + 70, Y + 32, 20, 0, TAU); x.fill(); }
  if (b > a) { x.shadowColor = col; x.shadowBlur = 20; x.fillStyle = col; x.globalAlpha *= 0.85; rr(X0 + BW * a, Y + 12, Math.max(30, BW * (b - a)), 56, 28); x.fill(); x.globalAlpha /= 0.85; x.shadowBlur = 0; }
  x.fillStyle = YEL; for (const m of meals) { x.beginPath(); x.arc(X0 + BW * m, Y + 40, 16, 0, TAU); x.fill(); }
  if (label) { x.fillStyle = col; x.font = FONT(34); x.textAlign = mid ? "center" : "left"; x.textBaseline = "middle"; x.fillText(label, mid ? X0 + BW / 2 : X0, Y - 34); }
  x.restore();
}
function clock(X, Y, R, col, hr, k = 1) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; x.translate(X, Y);
  x.fillStyle = "#0d0e16"; x.beginPath(); x.arc(0, 0, R, 0, TAU); x.fill();
  x.strokeStyle = col; x.lineWidth = 10; x.shadowColor = col; x.shadowBlur = 24; x.beginPath(); x.arc(0, 0, R, 0, TAU); x.stroke(); x.shadowBlur = 0;
  x.lineCap = "round";
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; x.lineWidth = i % 3 ? 4 : 8; x.beginPath();
    x.moveTo(Math.sin(a) * R * 0.78, -Math.cos(a) * R * 0.78); x.lineTo(Math.sin(a) * R * 0.9, -Math.cos(a) * R * 0.9); x.stroke(); }
  const ha = (hr % 12) / 12 * TAU, ma = (hr % 1) * TAU;
  x.strokeStyle = LINE; x.lineWidth = 12; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.sin(ha) * R * 0.48, -Math.cos(ha) * R * 0.48); x.stroke();
  x.lineWidth = 7; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.sin(ma) * R * 0.72, -Math.cos(ma) * R * 0.72); x.stroke();
  x.fillStyle = col; x.beginPath(); x.arc(0, 0, 12, 0, TAU); x.fill();
  x.restore();
}
function moon(X, Y, k, R = 60) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; x.fillStyle = BLU; x.shadowColor = BLU; x.shadowBlur = 40;
  x.beginPath(); x.arc(X, Y, R, 0, TAU); x.fill(); x.shadowBlur = 0;
  x.globalCompositeOperation = "destination-out"; x.beginPath(); x.arc(X + R * 0.45, Y - R * 0.3, R * 0.85, 0, TAU); x.fill();
  x.restore();
}
// a small kitchen counter with one plate (the lone late meal)
function counter(X, Y, k, col = RED) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; x.translate(X, Y);
  x.strokeStyle = col; x.lineWidth = 10; x.shadowColor = col; x.shadowBlur = 18; x.lineCap = "round";
  x.beginPath(); x.moveTo(-200, 0); x.lineTo(200, 0); x.moveTo(-160, 0); x.lineTo(-160, 150); x.moveTo(160, 0); x.lineTo(160, 150); x.stroke();
  x.shadowBlur = 0; x.fillStyle = LINE; x.beginPath(); x.ellipse(0, -18, 90, 22, 0, 0, TAU); x.fill();
  x.fillStyle = "#c98a4a"; x.beginPath(); x.ellipse(0, -28, 50, 16, 0, 0, TAU); x.fill();
  x.restore();
}

// ---------------- reel 32 props ----------------
// a family table seen from the front: seated people behind it, one plate each (full or empty)
const GAP = 150;
const seatX = (X, n, i) => X - (n - 1) * GAP / 2 + i * GAP;
function famTable(X, Y, seats, k = 1, tcol = LINE, sc = 0.62) {
  if (k <= 0.01) return;
  const n = seats.length, half = (n - 1) * GAP / 2;
  x.save(); x.globalAlpha *= k;
  seats.forEach((p, i) => person(seatX(X, n, i), Y - 62 + (p.bob || 0), p.k ?? 1, p.c, p.s || 0, sc));
  x.strokeStyle = tcol; x.lineWidth = 12; x.lineCap = "round"; x.shadowColor = tcol; x.shadowBlur = 18;
  x.beginPath(); x.moveTo(X - half - 110, Y); x.lineTo(X + half + 110, Y);
  x.moveTo(X - half - 70, Y); x.lineTo(X - half - 70, Y + 150); x.moveTo(X + half + 70, Y); x.lineTo(X + half + 70, Y + 150); x.stroke();
  x.shadowBlur = 0;
  seats.forEach((p, i) => {
    const pk = p.pk ?? 1; if (pk <= 0.01) return;
    const px = seatX(X, n, i);
    x.save(); x.globalAlpha *= pk;
    if (p.empty) { x.strokeStyle = RED; x.lineWidth = 5; x.beginPath(); x.ellipse(px, Y - 16, 52, 14, 0, 0, TAU); x.stroke(); }
    else { x.fillStyle = LINE; x.beginPath(); x.ellipse(px, Y - 16, 52, 14, 0, 0, TAU); x.fill();
      x.fillStyle = "#c98a4a"; x.beginPath(); x.ellipse(px, Y - 24, 30, 10, 0, 0, TAU); x.fill(); }
    x.restore();
  });
  x.restore();
}
const FAM = [VIO, BLU, PNK];

function frame(t) {
  const { id, u } = sceneOf(t);
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, 1080, 1920);
  const day = { s1: 0.3, s2: 0.35, s3: 0.05, s4: 0.55, s5: 0.5, s6: 0.6, s7: 0.45, s8: 0.5 }[id];
  room(day);
  if (id === "s8") return cta(u);
  if (id === "s2" || id === "s3") pill("THE WRONG WAY", RED);
  if (id === "s4" || id === "s5" || id === "s6") pill("THE RIGHT WAY", GRN);
  const z = 1 + 0.014 * Math.max(0, u); x.save(); x.translate(CX, 800); x.scale(z, z); x.translate(-CX, -800);

  if (id === "s1") {
    const FA = at("s1", "family"), NE = at("s1", "never"), AL = at("s1", "alone"), NI = at("s1", "night");
    neon("NEVER EAT ALONE", CX, 330, 100, RED, -LEAD, u, 880, true);
    neon("EVERY NIGHT", CX, 470, 84, YEL, NE - 0.1, u, 880, true);
    const fk = sm(FA - 0.3, FA + 0.2, u);
    famTable(380, 820, FAM.map((c) => ({ c })), fk, LINE);
    moon(790, 920, sm(NI - 0.3, NI + 0.2, u), 46);
    person(780, 1080, sm(AL - 0.4, AL, u), RED, 0.6, 0.6);
    note("YOU", 780, 1170, AL - 0.05, u, RED, 40);
  }
  if (id === "s2") {
    const EV = at("s2", "everyone"), SE = at("s2", "seven"), WA = at("s2", "wait"), WI = at("s2", "window");
    neon("DINNER AT 7", CX, 440, 90, RED, EV - 0.2, u, 860, true);
    clock(230, 620, 78, YEL, 7, sm(SE - 0.3, SE + 0.1, u));
    const seats = FAM.map((c) => ({ c, pk: sm(EV, EV + 0.4, u) })).concat([{ c: RED, empty: true, s: sm(WA, WA + 0.6, u) * 0.5 }]);
    famTable(CX, 900, seats, 1, LINE);
    note("YOU", seatX(CX, 4, 3), 695, WA - 0.05, u, RED, 36);
    dayBar(1110, 0.3, 0.3 + 0.55 * sm(WA, WI + 0.4, u), RED, sm(WA - 0.3, WA, u), u < WI ? "STILL FASTING" : "STILL FASTING, WINDOW CLOSED", [0.92], false, true);
  }
  if (id === "s3") {
    const NO = at("s3", "nothing"), LA = at("s3", "later"), AL = at("s3", "alone"), KI = at("s3", "kitchen");
    const k2 = sm(LA - 0.15, LA + 0.25, u), k1 = 1 - k2;
    if (u < LA) neon("EMPTY PLATE", CX, 440, 90, RED, -LEAD, u, 860, true);
    else neon("ALONE, LATER", CX, 440, 90, RED, LA, u, 860, true);
    famTable(CX, 880, FAM.map((c) => ({ c })).concat([{ c: RED, empty: true, s: 0.6 }]), k1, LINE);
    x.save(); x.globalAlpha *= k1; stamp("NOTHING", seatX(CX, 4, 3) - 60, 1090, NO - 0.05, u, RED); x.restore();
    moon(760, 620, k2, 56);
    person(CX, 820, k2, RED, 0.3 + 0.5 * sm(AL - 0.2, AL + 0.4, u), 0.9);
    counter(CX, 930, k2, RED);
    x.save(); x.globalAlpha *= k2; stamp("KITCHEN", CX, 1150, KI - 0.05, u, RED); x.restore();
  }
  if (id === "s4") {
    const CH = at("s4", "choose"), SH = at("s4", "share"), EV = at("s4", "every");
    neon("ONE SHARED MEAL", CX, 440, 90, GRN, CH - 0.2, u, 860, true);
    const pk = sm(SH - 0.1, SH + 0.3, u);
    famTable(CX, 880, FAM.map((c) => ({ c, pk })).concat([{ c: GRN, pk }]), 1, GRN);
    note("YOU", seatX(CX, 4, 3), 675, CH, u, GRN, 36);
    note("EVERY DAY", CX, 1150, EV - 0.05, u, GRN, 60);
  }
  if (id === "s5") {
    const EA = at("s5", "eating"), ME = at("s5", "meal"), NO = at("s5", "not"), CL = at("s5", "clock");
    neon("BUILD AROUND IT", CX, 440, 90, VIO, -LEAD, u, 860, true);
    const g = sm(EA - 0.1, ME + 0.3, u);
    dayBar(660, 0.8 - 0.18 * g, 0.8 + 0.08 * g, GRN, 1, "YOUR EATING WINDOW", [0.8], true);
    note("SHARED DINNER", 120 + 720 * 0.8 - 60, 800, ME - 0.1, u, YEL, 38);
    clock(CX, 1000, 96, RED, 3.5 + 2 * sm(0, NO, u), sm(NO - 0.3, NO, u));
    const xk = sm(CL - 0.1, CL + 0.15, u);
    if (xk > 0.01) { x.save(); x.globalAlpha *= xk; x.strokeStyle = RED; x.lineWidth = 14; x.lineCap = "round"; x.shadowColor = RED; x.shadowBlur = 20;
      x.beginPath(); x.moveTo(CX - 120, 880); x.lineTo(CX + 120, 1120); x.stroke(); x.restore(); }
    note("NOT THE CLOCK", CX, 1180, NO - 0.05, u, RED, 44);
  }
  if (id === "s6") {
    const FA = at("s6", "fast"), SI = at("s6", "sit"), TO = at("s6", "together");
    neon("STILL FASTING", CX, 420, 84, VIO, -LEAD, u, 860, true);
    neon("STILL TOGETHER", CX, 560, 84, GRN, SI - 0.1, u, 860, true);
    dayBar(1090, 0.0, 0.7 * sm(0, FA + 0.4, u), VIO, sm(-LEAD, 0.3, u), "", [0.8], true);
    const bob = (i) => -6 * Math.sin(u * 5 + i * 1.3) * sm(TO - 0.2, TO + 0.3, u);
    famTable(CX, 900, FAM.map((c, i) => ({ c, bob: bob(i), k: 1 })).concat([{ c: GRN, bob: bob(3), k: sm(SI - 0.4, SI, u) }]), 1, GRN);
  }
  if (id === "s7") {
    neon("ONE SHARED MEAL.", CX, 560, 100, ORG, -LEAD, u, 880, true);
    neon("EVERY DAY.", CX, 740, 110, ORG, at("s7", "every") - 0.2, u, 880, true);
    famTable(CX, 1050, FAM.map((c) => ({ c })).concat([{ c: GRN }]), 1, ORG, 0.55);
  }
  x.restore();
}

// brand card (same text as reels 2-31): DOWNLOAD / DOFAST, LINK IN BIO, disclaimer
function cta(u) {
  const [c1 = "DOWNLOAD", c2 = "DOFAST"] = BRAND.cta || [];
  const T0 = -LEAD;
  const br = 1 + 0.015 * Math.sin(u * 3); x.save(); x.translate(CX, 800); x.scale(br, br); x.translate(-CX, -800);
  const G = at("s8", "general");
  neon("SET YOUR OWN WINDOW", CX, 420, 60, YEL, T0, u, 820);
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
