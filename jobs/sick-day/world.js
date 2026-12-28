// sick-day (DoFast 33): woke up with a fever or the flu - never push through your fast;
// pause it, drink, eat simple food, rest, come back when well; very unwell -> talk to a doctor. Helpers from reel 32. Voice am_puck 1.1.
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
function moon(X, Y, k, R = 60) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; x.fillStyle = BLU; x.shadowColor = BLU; x.shadowBlur = 40;
  x.beginPath(); x.arc(X, Y, R, 0, TAU); x.fill(); x.shadowBlur = 0;
  x.globalCompositeOperation = "destination-out"; x.beginPath(); x.arc(X + R * 0.45, Y - R * 0.3, R * 0.85, 0, TAU); x.fill();
  x.restore();
}

// ---------------- reel 33 props ----------------
const glowLine = (col, w = 9) => { x.strokeStyle = col; x.lineWidth = w; x.lineCap = "round"; x.lineJoin = "round"; x.shadowColor = col; x.shadowBlur = 20; };
// thermometer: tube + bulb, mercury fills 0..1
function thermo(X, Y, k, lev, col = RED) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; x.translate(X, Y);
  x.fillStyle = "#0d0e16"; rr(-24, -200, 48, 210, 24); x.fill(); x.beginPath(); x.arc(0, 30, 40, 0, TAU); x.fill();
  x.fillStyle = col; x.shadowColor = col; x.shadowBlur = 22;
  x.beginPath(); x.arc(0, 30, 30, 0, TAU); x.fill();
  const h = 20 + 170 * cl(lev); rr(-12, 10 - h, 24, h + 10, 12); x.fill();
  x.shadowBlur = 0; glowLine(LINE, 7);
  rr(-24, -200, 48, 210, 24); x.stroke(); x.beginPath(); x.arc(0, 30, 40, -1.2, Math.PI + 1.2); x.stroke();
  x.shadowBlur = 0; x.lineWidth = 4; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(24, -170 + i * 36); x.lineTo(40, -170 + i * 36); x.stroke(); }
  x.restore();
}
// fasting timer ring: progress p (0..1) from the top, label inside
function timerRing(X, Y, R, p, col, k = 1, label = "FASTING") {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; x.translate(X, Y);
  x.fillStyle = "#0d0e16"; x.beginPath(); x.arc(0, 0, R + 14, 0, TAU); x.fill();
  x.strokeStyle = "#262536"; x.lineWidth = 26; x.beginPath(); x.arc(0, 0, R, 0, TAU); x.stroke();
  glowLine(col, 26); x.beginPath(); x.arc(0, 0, R, -Math.PI / 2, -Math.PI / 2 + TAU * cl(p)); x.stroke();
  x.shadowBlur = 0; x.fillStyle = col; x.font = FONT(34); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(label, 0, 4);
  x.restore();
}
function glass(X, Y, k, col = BLU, fill = 0.6) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; x.translate(X, Y);
  x.fillStyle = "rgba(92,200,255,0.35)"; const top = 80 - 160 * fill;
  x.beginPath(); x.moveTo(-60 + 10 * (1 - fill), top); x.lineTo(60 - 10 * (1 - fill), top); x.lineTo(45, 80); x.lineTo(-45, 80); x.closePath(); x.fill();
  glowLine(col, 9); x.beginPath(); x.moveTo(-70, -80); x.lineTo(-45, 80); x.lineTo(45, 80); x.lineTo(70, -80); x.stroke();
  x.restore();
}
function plate(X, Y, k, col = LINE, food = true) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; x.translate(X, Y);
  glowLine(col, 8); x.beginPath(); x.ellipse(0, 0, 110, 30, 0, 0, TAU); x.stroke();
  if (food) { x.shadowBlur = 0; x.fillStyle = "#c98a4a"; x.beginPath(); x.ellipse(0, -8, 60, 16, 0, 0, TAU); x.fill(); }
  x.restore();
}
// soup bowl with steam that rises with time u
function bowl(X, Y, k, u, col = GRN) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; x.translate(X, Y);
  x.fillStyle = "rgba(255,159,28,0.5)"; x.beginPath(); x.ellipse(0, -20, 82, 16, 0, 0, TAU); x.fill();
  glowLine(col, 9); x.beginPath(); x.moveTo(-95, -20); x.quadraticCurveTo(-90, 70, 0, 72); x.quadraticCurveTo(90, 70, 95, -20); x.closePath(); x.stroke();
  x.lineWidth = 6; x.strokeStyle = LINE; x.shadowColor = LINE;
  for (let i = -1; i <= 1; i++) { const o = 8 * Math.sin(u * 4 + i); x.beginPath(); x.moveTo(i * 34, -50); x.quadraticCurveTo(i * 34 + 16 + o, -80, i * 34, -110); x.quadraticCurveTo(i * 34 - 16 - o, -130, i * 34, -150); x.stroke(); }
  x.restore();
}
// a side-on bed with pillow and blanket
function bed(X, Y, k, col = GRN) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; x.translate(X, Y);
  glowLine(col, 9);
  x.beginPath(); x.moveTo(-120, -90); x.lineTo(-120, 60); x.moveTo(-120, 20); x.lineTo(120, 20); x.lineTo(120, 60); x.stroke();
  x.beginPath(); x.ellipse(-80, -10, 34, 18, 0, 0, TAU); x.stroke();
  x.beginPath(); x.moveTo(-40, 20); x.quadraticCurveTo(-30, -40, 40, -30); x.quadraticCurveTo(110, -24, 115, 20); x.stroke();
  x.restore();
}
function pauseIcon(X, Y, R, k, col = GRN) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; x.translate(X, Y); const s = 0.7 + 0.3 * k; x.scale(s, s);
  glowLine(col, 12); x.beginPath(); x.arc(0, 0, R, 0, TAU); x.stroke();
  x.fillStyle = col; rr(-R * 0.38, -R * 0.42, R * 0.24, R * 0.84, 8); x.fill(); rr(R * 0.14, -R * 0.42, R * 0.24, R * 0.84, 8); x.fill();
  x.restore();
}
function crossIcon(X, Y, R, k, col = GRN) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; x.translate(X, Y); const s = 0.7 + 0.3 * k; x.scale(s, s);
  glowLine(col, 12); x.beginPath(); x.arc(0, 0, R, 0, TAU); x.stroke();
  x.fillStyle = col; x.shadowColor = col; x.shadowBlur = 20; rr(-R * 0.16, -R * 0.55, R * 0.32, R * 1.1, 8); x.fill(); rr(-R * 0.55, -R * 0.16, R * 1.1, R * 0.32, 8); x.fill();
  x.restore();
}
function xMark(X, Y, s, k, col = RED) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; x.translate(X, Y); glowLine(col, 14);
  const r = s * (0.6 + 0.4 * k); x.beginPath(); x.moveTo(-r, -r); x.lineTo(r, r); x.moveTo(r, -r); x.lineTo(-r, r); x.stroke();
  x.restore();
}

function frame(t) {
  const { id, u } = sceneOf(t);
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, 1080, 1920);
  const day = { s1: 0.15, s2: 0.15, s3: 0.1, s4: 0.5, s5: 0.6, s6: 0.4, s7: 0.45, s8: 0.5 }[id];
  room(day);
  if (id === "s8") return cta(u);
  if (id === "s2" || id === "s3") pill("THE WRONG WAY", RED);
  if (id === "s4" || id === "s5" || id === "s6") pill("THE RIGHT WAY", GRN);
  const z = 1 + 0.014 * Math.max(0, u); x.save(); x.translate(CX, 800); x.scale(z, z); x.translate(-CX, -800);

  if (id === "s1") {
    const FE = at("s1", "fever"), FL = at("s1", "flu"), NE = at("s1", "never"), PU = at("s1", "push");
    neon("NEVER FAST", CX, 330, 110, RED, -LEAD, u, 880, true);
    neon("WHEN YOU'RE SICK", CX, 470, 80, YEL, NE - 0.1, u, 880, true);
    const shiver = 4 * Math.sin(u * 40) * sm(FE, FE + 0.3, u);
    person(390 + shiver, 860, sm(-LEAD, 0.3, u), RED, 0.3 + 0.4 * sm(FE, PU, u), 1);
    thermo(700, 880, sm(FE - 0.3, FE, u), 0.25 + 0.7 * sm(FE, FE + 0.8, u), RED);
    note("FEVER OR FLU", 390, 1060, FL - 0.1, u, RED, 44);
  }
  if (id === "s2") {
    const AW = at("s2", "awful"), KE = at("s2", "keep"), RU = at("s2", "running");
    neon("TIMER STILL ON", CX, 440, 90, RED, -LEAD, u, 860, true);
    person(300, 860, 1, RED, 0.7, 0.95);
    note("FEELING AWFUL", 300, 1060, AW - 0.1, u, RED, 40);
    const p = 0.45 + 0.35 * sm(KE, RU + 0.8, u);
    const beat = 1 + 0.04 * Math.sin(u * 8) * sm(RU - 0.2, RU, u);
    x.save(); x.translate(680, 830); x.scale(beat, beat); x.translate(-680, -830);
    timerRing(680, 830, 120, p, RED, sm(KE - 0.4, KE, u), "FASTING"); x.restore();
  }
  if (id === "s3") {
    const FO = at("s3", "food"), DR = at("s3", "drinks"), WE = at("s3", "weaker");
    neon("NO FOOD, NO DRINKS", CX, 440, 84, RED, -LEAD, u, 860, true);
    plate(300, 760, 1, LINE, true); xMark(300, 745, 80, sm(FO - 0.1, FO + 0.1, u));
    glass(660, 720, 1, BLU, 0.6); xMark(660, 720, 80, sm(DR - 0.1, DR + 0.1, u));
    person(CX, 1000, sm(-LEAD, 0.2, u), RED, 0.6 + 0.4 * sm(WE - 0.3, WE + 0.3, u), 0.7);
    stamp("WEAKER", CX, 1150, WE - 0.05, u, RED);
  }
  if (id === "s4") {
    const PA = at("s4", "pause"), DR = at("s4", "drink"), SI = at("s4", "simple"), RE = at("s4", "rest");
    neon("PAUSE THE FAST", CX, 440, 90, GRN, PA - 0.2, u, 860, true);
    pauseIcon(CX, 640, 80, sm(PA - 0.1, PA + 0.2, u), GRN);
    glass(190, 880, sm(DR - 0.2, DR + 0.1, u), BLU, 0.7);
    note("WATER", 190, 1040, DR, u, BLU, 36);
    bowl(450, 900, sm(SI - 0.2, SI + 0.1, u), u, GRN);
    note("SIMPLE FOOD", 450, 1040, SI, u, GRN, 36);
    bed(770, 900, sm(RE - 0.2, RE + 0.1, u), VIO);
    note("REST", 770, 1040, RE, u, VIO, 36);
  }
  if (id === "s5") {
    const WI = at("s5", "window"), WE = at("s5", "well"), NO = at("s5", "nothing");
    neon("BACK WHEN WELL", CX, 440, 90, VIO, -LEAD, u, 860, true);
    const up = sm(WE - 0.3, WE + 0.3, u);
    person(360, 720, 1, up > 0.5 ? GRN : RED, 0.6 * (1 - up), 0.85);
    thermo(620, 730, 1, 0.85 - 0.55 * up, up > 0.5 ? GRN : RED);
    dayBar(900, 0.55, 0.55 + 0.3 * sm(WI - 0.1, WI + 0.5, u), GRN, sm(WI - 0.4, WI, u), "YOUR WINDOW", [0.55, 0.8], true, true);
    note("NOTHING IS LOST", CX, 1110, NO - 0.05, u, GRN, 52);
  }
  if (id === "s6") {
    const VE = at("s6", "very"), PA = at("s6", "pass"), TA = at("s6", "talk"), DO = at("s6", "doctor");
    neon("STILL UNWELL?", CX, 440, 90, VIO, -LEAD, u, 860, true);
    person(320, 800, 1, RED, 0.5 + 0.3 * sm(VE, PA, u), 0.85);
    thermo(560, 790, sm(-LEAD, 0.3, u), 0.85, RED);
    crossIcon(760, 760, 90, sm(TA - 0.2, TA + 0.2, u), GRN);
    note("TALK TO A DOCTOR", CX, 1060, DO - 0.2, u, GRN, 52);
  }
  if (id === "s7") {
    neon("SICK DAY? PAUSE.", CX, 560, 100, ORG, -LEAD, u, 880, true);
    neon("REST. RESTART LATER.", CX, 740, 100, ORG, at("s7", "rest") - 0.2, u, 880, true);
    pauseIcon(CX, 1000, 90, sm(-LEAD, 0.3, u), ORG);
  }
  x.restore();
}

// brand card (same text as reels 2-32): DOWNLOAD / DOFAST, LINK IN BIO, disclaimer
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
