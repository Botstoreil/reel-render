// trip-window (DoFast 31): flying somewhere new - never keep your fast on home time; a break on travel day is fine,
// then restart from local meal times. Helpers from reels 27-30 (same look). Voice bm_fable 1.1 (rotation).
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
// 24h day bar: sleep zone (moon), meal dots, a fasting bar from a to b (0..1 of the day)
function dayBar(Y, a, b, col, k = 1, label = "", meals = [0.55, 0.8], sleep = true) {
  if (k <= 0.01) return;
  const X0 = 120, BW = 720;
  x.save(); x.globalAlpha *= k;
  x.fillStyle = "#14131c"; rr(X0, Y, BW, 80, 40); x.fill();
  if (sleep) { x.fillStyle = "rgba(92,200,255,0.25)"; rr(X0, Y, BW * 0.3, 80, 40); x.fill();
    x.fillStyle = BLU; x.beginPath(); x.arc(X0 + 60, Y + 40, 22, 0, TAU); x.fill(); x.fillStyle = "#14131c"; x.beginPath(); x.arc(X0 + 70, Y + 32, 20, 0, TAU); x.fill(); }
  if (b > a) { x.shadowColor = col; x.shadowBlur = 20; x.fillStyle = col; x.globalAlpha *= 0.85; rr(X0 + BW * a, Y + 12, Math.max(30, BW * (b - a)), 56, 28); x.fill(); x.globalAlpha /= 0.85; x.shadowBlur = 0; }
  x.fillStyle = YEL; for (const m of meals) { x.beginPath(); x.arc(X0 + BW * m, Y + 40, 16, 0, TAU); x.fill(); }
  if (label) { x.fillStyle = col; x.font = FONT(34); x.textAlign = "left"; x.textBaseline = "middle"; x.fillText(label, X0, Y - 34); }
  x.restore();
}

// ---------------- reel 31 props ----------------
// a wall clock: face, 12 ticks, hour + minute hands (hr in hours, 0..12)
function clock(X, Y, R, col, hr, k = 1, label = "") {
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
  if (label) { x.font = FONT(40); x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = col; x.fillText(label, 0, R + 50); }
  x.restore();
}
// a side-view plane flying right
function plane(X, Y, k, col = LINE, sc = 1) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; x.translate(X, Y); x.scale(sc, sc); x.rotate(-0.12);
  x.fillStyle = col; x.shadowColor = col; x.shadowBlur = 24;
  x.beginPath(); x.moveTo(-150, -14); x.quadraticCurveTo(100, -26, 160, 0); x.quadraticCurveTo(100, 24, -150, 14); x.closePath(); x.fill();
  x.beginPath(); x.moveTo(-10, 0); x.lineTo(-70, 90); x.lineTo(-30, 90); x.lineTo(50, 4); x.closePath(); x.fill();
  x.beginPath(); x.moveTo(-10, 0); x.lineTo(-60, -80); x.lineTo(-25, -80); x.lineTo(40, -4); x.closePath(); x.fill();
  x.beginPath(); x.moveTo(-150, -10); x.lineTo(-175, -60); x.lineTo(-140, -60); x.lineTo(-110, -12); x.closePath(); x.fill();
  x.shadowBlur = 0; x.fillStyle = "#0d0e16"; for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(-80 + i * 34, -4, 5, 0, TAU); x.fill(); }
  x.restore();
}
function moon(X, Y, k, R = 60) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; x.fillStyle = BLU; x.shadowColor = BLU; x.shadowBlur = 40;
  x.beginPath(); x.arc(X, Y, R, 0, TAU); x.fill(); x.shadowBlur = 0;
  x.globalCompositeOperation = "destination-out"; x.beginPath(); x.arc(X + R * 0.45, Y - R * 0.3, R * 0.85, 0, TAU); x.fill();
  x.restore();
}
function sun(X, Y, k) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; x.fillStyle = ORG; x.shadowColor = ORG; x.shadowBlur = 40;
  x.beginPath(); x.arc(X, Y, 60, 0, TAU); x.fill(); x.restore();
}
// a small table with a plate (a lone late meal)
function table(X, Y, k, col = RED) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; x.translate(X, Y);
  x.strokeStyle = col; x.lineWidth = 10; x.shadowColor = col; x.shadowBlur = 18; x.lineCap = "round";
  x.beginPath(); x.moveTo(-200, 0); x.lineTo(200, 0); x.moveTo(-160, 0); x.lineTo(-160, 150); x.moveTo(160, 0); x.lineTo(160, 150); x.stroke();
  x.shadowBlur = 0; x.fillStyle = LINE; x.beginPath(); x.ellipse(0, -18, 90, 22, 0, 0, TAU); x.fill();
  x.fillStyle = "#c98a4a"; x.beginPath(); x.ellipse(0, -28, 50, 16, 0, 0, TAU); x.fill();
  x.restore();
}
// a meal icon in a round chip (coffee cup / bowl / plate) for local meal times
function meal(kind, X, Y, T, u, col = GRN) {
  const k = sm(T, T + 0.25, u); if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; x.translate(X, Y); const s = 0.7 + 0.3 * k; x.scale(s, s);
  x.fillStyle = "#0d0e16"; x.strokeStyle = col; x.lineWidth = 8; x.shadowColor = col; x.shadowBlur = 20;
  x.beginPath(); x.arc(0, 0, 90, 0, TAU); x.fill(); x.stroke(); x.shadowBlur = 0;
  x.fillStyle = LINE; x.strokeStyle = LINE; x.lineWidth = 8;
  if (kind === 0) { rr(-34, -30, 56, 64, 10); x.fill(); x.beginPath(); x.arc(26, 2, 16, -1.2, 1.2); x.stroke(); }
  if (kind === 1) { x.beginPath(); x.arc(0, -6, 44, 0, Math.PI); x.fill(); x.fillRect(-50, -10, 100, 8); }
  if (kind === 2) { x.beginPath(); x.ellipse(0, 6, 54, 20, 0, 0, TAU); x.fill(); x.fillStyle = "#c98a4a"; x.beginPath(); x.ellipse(0, -2, 30, 12, 0, 0, TAU); x.fill(); }
  x.font = FONT(30); x.fillStyle = col; x.textAlign = "center"; x.textBaseline = "middle";
  x.fillText(["BREAKFAST", "LUNCH", "DINNER"][kind], 0, 130);
  x.restore();
}

function frame(t) {
  const { id, u } = sceneOf(t);
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, 1080, 1920);
  const day = { s1: 0.3, s2: 0.2, s3: 0, s4: 0.5, s5: 0.6, s6: 0.6, s7: 0.4, s8: 0.5 }[id];
  room(day);
  if (id === "s8") return cta(u);
  if (id === "s2" || id === "s3") pill("THE WRONG WAY", RED);
  if (id === "s4" || id === "s5" || id === "s6") pill("THE RIGHT WAY", GRN);
  const z = 1 + 0.014 * Math.max(0, u); x.save(); x.translate(CX, 800); x.scale(z, z); x.translate(-CX, -800);

  if (id === "s1") {
    const NE = at("s1", "never"), HO = at("s1", "home");
    neon("NEVER FAST", CX, 330, 104, RED, -LEAD, u, 880, true);
    neon("ON HOME TIME", CX, 470, 84, YEL, NE - 0.1, u, 880, true);
    plane(120 + 700 * sm(-LEAD, NE + 0.4, u), 700 - 60 * sm(-LEAD, NE + 0.4, u), 1, LINE, 0.95);
    clock(300, 980, 120, RED, 2.2 + 0.4 * sm(HO - 0.3, HO + 0.6, u), sm(NE - 0.1, NE + 0.3, u), "HOME");
    clock(680, 980, 120, GRN, 9.0, sm(NE + 0.1, NE + 0.5, u), "HERE");
  }
  if (id === "s2") {
    const CO = at("s2", "count"), HR = at("s2", "hours"), BA = at("s2", "back");
    neon("HOME CLOCK", CX, 440, 84, RED, CO - 0.2, u, 860, true);
    clock(CX, 760, 190, RED, 1 + 6 * sm(CO, CO + 2.4, u), 1);
    note("COUNTING HOURS", CX, 1030, HR - 0.05, u, RED, 48);
    dayBar(1110, 0.12, 0.12 + 0.5 * sm(HR, HR + 1.6, u), RED, sm(BA - 0.3, BA, u), "", [], false);
  }
  if (id === "s3") {
    const AL = at("s3", "alone"), NI = at("s3", "night"), TI = at("s3", "tired"), CF = at("s3", "confused");
    neon("EATING AT NIGHT", CX, 440, 80, RED, -LEAD, u, 860, true);
    moon(780, 600, sm(NI - 0.3, NI + 0.2, u));
    person(CX, 760, 1, RED, sm(TI - 0.2, TI + 0.4, u));
    table(CX, 900, 1, RED);
    note("ALONE", 260, 640, AL - 0.05, u, RED, 44);
    stamp("TIRED", 300, 1150, TI - 0.05, u, RED);
    stamp("CONFUSED", 680, 1150, CF - 0.05, u, RED);
  }
  if (id === "s4") {
    const TR = at("s4", "travel"), FI = at("s4", "fine"), BR = at("s4", "break");
    neon("TRAVEL DAY", CX, 440, 90, GRN, TR - 0.2, u, 860, true);
    plane(160 + 560 * sm(TR - 0.3, TR + 2.4, u), 700, 1, GRN, 0.9);
    person(CX, 960, sm(FI - 0.4, FI, u), GRN, 0, 0.9);
    note("A BREAK IS FINE", CX, 1150, BR - 0.1, u, GRN, 54);
  }
  if (id === "s5") {
    const LO = at("s5", "local"), BF = at("s5", "breakfast"), LU = at("s5", "lunch"), DI = at("s5", "dinner");
    neon("LOCAL MEAL TIMES", CX, 440, 80, GRN, LO - 0.2, u, 880, true);
    clock(CX, 680, 130, GRN, 8 + 10 * sm(BF - 0.2, DI + 0.3, u), 1);
    meal(0, 210, 980, BF - 0.05, u, GRN);
    meal(1, CX, 980, LU - 0.05, u, GRN);
    meal(2, 750, 980, DI - 0.05, u, GRN);
  }
  if (id === "s6") {
    const WI = at("s6", "window"), NW = at("s6", "new"), BO = at("s6", "body"), CA = at("s6", "catch");
    neon("FIT THE NEW DAY", CX, 440, 80, VIO, WI - 0.2, u, 880, true);
    sun(780, 600, sm(NW - 0.3, NW + 0.3, u));
    dayBar(720, 0.08, 0.42 * sm(WI - 0.1, NW + 0.4, u) + 0.08, VIO, 1, "YOUR NEW WINDOW", [0.55, 0.8], true);
    person(CX, 1000, sm(BO - 0.4, BO, u), GRN, 0, 0.9);
    note("LET YOUR BODY CATCH UP", CX, 1170, CA - 0.4, u, GRN, 42);
  }
  if (id === "s7") {
    neon("NEW PLACE.", CX, 560, 110, ORG, -LEAD, u, 880, true);
    neon("NEW CLOCK.", CX, 740, 110, ORG, at("s7", "clock") - 0.2, u, 880, true);
    clock(CX, 1010, 120, ORG, 9.0, 1);
  }
  x.restore();
}

// brand card (same text as reels 2-30): DOWNLOAD / DOFAST, LINK IN BIO, disclaimer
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
