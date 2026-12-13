// fast-extras (DoFast 05, plan topic 3: what breaks a fast - the parts coffee-fast did not cover).
// STYLE: CLEAN INFOGRAPHIC - light grid page, flat white cards with soft shadows, upright heavy sans type,
// qualitative "calories" meters (no numbers), verdict chips. Same voice (af_heart) and same brand card text.
// Time only from hf-seek.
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
const flash = (u, T) => Math.max(0, 1 - Math.abs(u - T) / 0.3);
const lerp = (a, b, k) => a + (b - a) * k;
const sceneOf = (t) => { let id = IDS[0]; for (const k of IDS) if (t >= S[k][0]) id = k; return { id, u: t - S[id][0] - LEAD, d: S[id][1] }; };

const cv = document.getElementById("world");
const x = cv.getContext("2d");

// ===================== STYLE KIT: CLEAN INFOGRAPHIC =====================
const NAVY = "#15203d", MUTED = "#7b86a3", BG = "#eef2f9", GRID = "#dde4f0", CARD = "#ffffff";
const GREEN = "#14b87a", AMBER = "#f5a524", RED = "#ef4357", BLUE = "#3b82f6", VIOLET = "#6c55ff", ORANGE = "#ff7a00";
const CX = 500, TAU = Math.PI * 2;
const FONT = (px, w = 900) => `${w} ${px}px Inter, "Helvetica Neue", Arial, sans-serif`;

function rr(X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
function circ(X, Y, r) { x.beginPath(); x.arc(X, Y, r, 0, TAU); }
function fill(path, color) { path(); x.fillStyle = color; x.fill(); }
function shadowed(path, color, blur = 40, oy = 16, a = 0.14) {
  x.save(); x.shadowColor = `rgba(21,32,61,${a})`; x.shadowBlur = blur; x.shadowOffsetY = oy; fill(path, color); x.restore();
}
function page(u) {
  x.fillStyle = BG; x.fillRect(0, 0, 1080, 1920);
  x.strokeStyle = GRID; x.lineWidth = 2;
  const off = (u * 12) % 60;
  for (let X = -60 + off; X < 1140; X += 60) { x.beginPath(); x.moveTo(X, 0); x.lineTo(X, 1920); x.stroke(); }
  for (let Y = -60 + off; Y < 1980; Y += 60) { x.beginPath(); x.moveTo(0, Y); x.lineTo(1080, Y); x.stroke(); }
}
function text(txt, X, Y, px, color = NAVY, w = 900, align = "center") {
  x.save(); x.font = FONT(px, w); x.textAlign = align; x.textBaseline = "middle"; x.fillStyle = color; x.fillText(txt, X, Y); x.restore();
}
// headline: words slide up one by one; line 2 gets a marker bar behind it in `color`
function headline(lines, color, cy, u, t0 = 0, flashK = 0, maxPx = 120) {
  x.save(); x.textAlign = "left"; x.textBaseline = "middle";
  const sizes = lines.map((L) => { x.font = FONT(100); return Math.min(maxPx, (840 / x.measureText(L).width) * 100); });
  const tot = sizes.reduce((s, p) => s + p * 1.18, 0);
  let y = cy - tot / 2, wi = 0;
  lines.forEach((L, li) => {
    const px = sizes[li]; x.font = FONT(px);
    const Y = y + px * 0.59, full = x.measureText(L).width, X0 = CX - full / 2;
    const accent = li === lines.length - 1 && lines.length > 1;
    if (accent) {
      const k = sm(t0 + 0.15, t0 + 0.45, u);
      x.save(); x.globalAlpha = 0.9; rr(X0 - 18, Y - px * 0.55, (full + 36) * k, px * 1.1, 18); x.fillStyle = flashK > 0.05 ? lerpCol(color, "#ffffff", flashK * 0.35) : color; x.fill(); x.restore();
    }
    const parts = L.split(" "), sp = x.measureText(" ").width;
    let X = X0;
    parts.forEach((p) => {
      const tt = t0 + wi * 0.06, o = sm(tt, tt + 0.16, u), dy = (1 - back(tt, tt + 0.3, u)) * 40;
      x.save(); x.globalAlpha = o; x.font = FONT(px); x.fillStyle = accent ? "#ffffff" : NAVY; x.fillText(p, X, Y + dy); x.restore();
      X += x.measureText(p).width + sp; wi++;
    });
    y += px * 1.18;
  });
  x.restore();
}
function lerpCol(a, b, k) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], k))).join(",")})`;
}
function chip(txt, X, Y, color, a, px = 46) {
  if (a <= 0.01) return;
  x.save(); x.font = FONT(px); const w = x.measureText(txt).width + px * 1.3, h = px * 1.6;
  const s = back(0, 1, a);
  x.translate(X, Y); x.scale(s, s); x.globalAlpha = cl(a * 2);
  shadowed(() => rr(-w / 2, -h / 2, w, h, h / 2), color, 24, 10, 0.2);
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#fff"; x.fillText(txt, 0, 3);
  x.restore();
}
function badge(kind, X, Y, r, a, color) { // round check / cross / tilde badge
  if (a <= 0.01) return;
  x.save(); x.translate(X, Y); const s = back(0, 1, a); x.scale(s, s); x.globalAlpha = cl(a * 2);
  shadowed(() => circ(0, 0, r), color, 20, 8, 0.2);
  x.strokeStyle = "#fff"; x.lineWidth = r * 0.22; x.lineCap = "round"; x.lineJoin = "round"; x.beginPath();
  if (kind === "x") { const q = r * 0.38; x.moveTo(-q, -q); x.lineTo(q, q); x.moveTo(q, -q); x.lineTo(-q, q); }
  else if (kind === "~") { x.moveTo(-r * 0.45, r * 0.05); x.bezierCurveTo(-r * 0.2, -r * 0.35, r * 0.05, r * 0.4, r * 0.45, -r * 0.05); }
  else { x.moveTo(-r * 0.42, 0); x.lineTo(-r * 0.12, r * 0.3); x.lineTo(r * 0.45, -r * 0.32); }
  x.stroke(); x.restore();
}
// qualitative calories meter (no numbers): track + fill k 0..1
function meter(X, Y, w, k, color, a = 1, lab = "CALORIES") {
  if (a <= 0.01) return;
  x.save(); x.globalAlpha *= a;
  text(lab, X, Y - 46, 30, MUTED, 800, "left");
  fill(() => rr(X, Y - 18, w, 36, 18), "#e3e8f2");
  if (k > 0.003) fill(() => rr(X, Y - 18, Math.max(36, w * k), 36, 18), color);
  x.restore();
}
function card(X, Y, w, h, a = 1, dx = 0) {
  if (a <= 0.01) return;
  x.save(); x.globalAlpha *= a; x.translate(dx, 0); shadowed(() => rr(X, Y, w, h, 40), CARD, 50, 20, 0.12); x.restore();
}
// ===================== props (flat icons) =====================
function gum(X, Y, s, a = 1, rot = -0.12) {
  if (a <= 0.01) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.rotate(rot); x.scale(s, s);
  shadowed(() => rr(-150, -50, 300, 100, 18), "#bff0dc", 24, 10, 0.15);
  fill(() => rr(-150, -50, 140, 100, 18), "#2f9e75");
  fill(() => rr(-28, -50, 18, 100, 0), "#e9eef6");
  x.strokeStyle = "rgba(255,255,255,0.6)"; x.lineWidth = 8; x.lineCap = "round"; x.beginPath(); x.moveTo(20, -26); x.lineTo(120, -26); x.stroke();
  x.restore();
}
function packet(X, Y, s, a = 1, rot = 0.1) {
  if (a <= 0.01) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.rotate(rot); x.scale(s, s);
  const p = () => { x.beginPath(); x.moveTo(-110, -80); for (let i = 0; i <= 11; i++) x.lineTo(-110 + i * 20, -80 + (i % 2 ? -10 : 0)); x.lineTo(110, 80); for (let i = 11; i >= 0; i--) x.lineTo(-110 + i * 20, 80 + (i % 2 ? 10 : 0)); x.closePath(); };
  shadowed(p, "#ff8fbf", 24, 10, 0.15);
  fill(() => rr(-70, -36, 140, 72, 14), "#ffffff");
  fill(() => circ(-30, 0, 12), "#ff8fbf"); fill(() => circ(0, 0, 12), "#ff8fbf"); fill(() => circ(30, 0, 12), "#ff8fbf");
  x.restore();
}
function glass(X, Y, s, a = 1, level = 0.72, tint = "#bfe3ff", lemon = true, u = 0) {
  if (a <= 0.01) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.scale(s, s);
  const g = () => { x.beginPath(); x.moveTo(-95, -150); x.lineTo(95, -150); x.lineTo(75, 150); x.lineTo(-75, 150); x.closePath(); };
  shadowed(g, "rgba(255,255,255,0.95)", 30, 12, 0.14);
  x.save(); g(); x.clip();
  const top = 150 - 300 * level + Math.sin(u * 3) * 3;
  x.fillStyle = tint; x.fillRect(-100, top, 200, 320);
  x.restore();
  x.strokeStyle = "#a9b8d4"; x.lineWidth = 6; g(); x.stroke();
  if (lemon) {
    x.save(); x.translate(80, -150); x.rotate(0.35);
    fill(() => circ(0, 0, 58), "#f6c400"); fill(() => circ(0, 0, 48), "#fff1a6");
    x.strokeStyle = "#f6c400"; x.lineWidth = 5; for (let i = 0; i < 8; i++) { const an = (i / 8) * TAU; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(an) * 46, Math.sin(an) * 46); x.stroke(); }
    x.restore();
  }
  x.restore();
}
function jug(X, Y, s, a = 1, pour = 0) {
  if (a <= 0.01) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.rotate(-0.5 * pour); x.scale(s, s);
  const b = () => { x.beginPath(); x.moveTo(-70, -90); x.lineTo(60, -90); x.lineTo(95, -120); x.lineTo(80, -70); x.lineTo(80, 100); x.quadraticCurveTo(80, 120, 60, 120); x.lineTo(-60, 120); x.quadraticCurveTo(-80, 120, -80, 100); x.lineTo(-80, -80); x.closePath(); };
  shadowed(b, "#ffffff", 24, 10, 0.16);
  x.strokeStyle = "#a9b8d4"; x.lineWidth = 6; b(); x.stroke();
  fill(() => rr(-80, -10, 160, 36, 0), BLUE);
  x.strokeStyle = "#a9b8d4"; x.lineWidth = 14; x.beginPath(); x.arc(-80, 20, 46, Math.PI * 0.55, Math.PI * 1.45); x.stroke();
  x.restore();
  if (pour > 0.05) { x.save(); x.globalAlpha *= a * pour; fill(() => { x.beginPath(); x.ellipse(X + 110 * s, Y + 40 * s, 14 * s, 22 * s, 0, 0, TAU); }, "#ffffff"); x.strokeStyle = "#a9b8d4"; x.lineWidth = 4; x.stroke(); x.restore(); }
}
function latte(X, Y, s, a = 1) {
  if (a <= 0.01) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.scale(s, s);
  const g = () => { x.beginPath(); x.moveTo(-100, -160); x.lineTo(100, -160); x.lineTo(85, 160); x.lineTo(-85, 160); x.closePath(); };
  shadowed(g, "#ffffff", 30, 12, 0.14);
  x.save(); g(); x.clip();
  x.fillStyle = "#8a5a3b"; x.fillRect(-110, 60, 220, 110);
  x.fillStyle = "#d9b48f"; x.fillRect(-110, -70, 220, 130);
  x.fillStyle = "#fbf4ea"; x.fillRect(-110, -140, 220, 70);
  x.restore();
  x.strokeStyle = "#a9b8d4"; x.lineWidth = 6; g(); x.stroke();
  fill(() => rr(30, -230, 16, 160, 8), BLUE);
  x.restore();
}
function ring(X, Y, r, k, color, a = 1, lw = 34) {
  if (a <= 0.01) return;
  x.save(); x.globalAlpha *= a; x.lineCap = "round";
  shadowed(() => circ(X, Y, r + lw), CARD, 40, 16, 0.12);
  x.strokeStyle = "#e3e8f2"; x.lineWidth = lw; circ(X, Y, r); x.stroke();
  if (k > 0) { x.strokeStyle = color; x.beginPath(); x.arc(X, Y, r, -Math.PI / 2, -Math.PI / 2 + TAU * cl(k)); x.stroke(); }
  x.restore();
}
function scales(X, Y, s, tilt, a = 1) { // balance: research mixed
  if (a <= 0.01) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.scale(s, s);
  fill(() => rr(-12, -120, 24, 220, 12), "#c3cde0"); fill(() => rr(-80, 96, 160, 24, 12), "#c3cde0");
  x.save(); x.translate(0, -120); x.rotate(tilt);
  fill(() => rr(-170, -9, 340, 18, 9), NAVY);
  for (const sg of [-1, 1]) {
    const px = sg * 160;
    x.strokeStyle = "#c3cde0"; x.lineWidth = 4; x.beginPath(); x.moveTo(px, 0); x.lineTo(px - 50, 90); x.moveTo(px, 0); x.lineTo(px + 50, 90); x.stroke();
    x.save(); x.translate(px, 90); x.rotate(-tilt); fill(() => { x.beginPath(); x.ellipse(0, 0, 70, 18, 0, 0, Math.PI); x.closePath(); }, sg < 0 ? AMBER : BLUE); x.restore();
  }
  x.restore();
  fill(() => circ(0, -120, 16), NAVY);
  x.restore();
}
// ===================== scenes =====================
const CARD_X = 70, CARD_Y = 560, CARD_W = 860, CARD_H = 640;
function slideIn(u) { return (1 - sm(-LEAD, 0.28 - LEAD, u)) * 140; }

function frame(t) {
  const { id, u, d } = sceneOf(t);
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, 1080, 1920);
  if (id === "s8") return cta(u);
  page(t);
  const dx = slideIn(u), ca = sm(-LEAD, 0.2 - LEAD, u);
  if (id !== "s1" && id !== "s7") card(CARD_X, CARD_Y, CARD_W, CARD_H, ca, dx);
  x.save(); x.translate(dx, 0);

  if (id === "s1") {
    const G = at("s1", "gum"), SW = at("s1", "sweetener"), L = at("s1", "lemon"), B = at("s1", "break");
    const cols = [205, 500, 795];
    [[G, 0], [SW, 1], [L, 2]].forEach(([T, i]) => {
      const k = back(T - 0.05, T + 0.3, u), bob = Math.sin(u * 3 + i) * 6;
      x.save(); x.globalAlpha = cl(k * 2); x.translate(cols[i], 830 + bob); x.scale(k, k);
      shadowed(() => rr(-130, -170, 260, 340, 36), CARD, 40, 16, 0.12);
      if (i === 0) gum(0, -20, 0.72);
      if (i === 1) packet(0, -20, 0.85);
      if (i === 2) glass(0, -10, 0.6, 1, 0.72, "#fff6bf", true, u);
      text(["GUM", "SWEETENER", "LEMON WATER"][i], 0, 128, i ? 30 : 36, MUTED, 800);
      x.restore();
    });
    const q = back(B - 0.05, B + 0.3, u);
    if (q > 0.01) { x.save(); x.translate(CX, 1110); x.scale(q, q); shadowed(() => circ(0, 0, 70), VIOLET, 30, 12, 0.25); text("?", 0, 6, 100, "#fff"); x.restore(); }
  }
  if (id === "s2") {
    const C = at("s2", "calories"), BR = at("s2", "breaks");
    const broke = sm(BR, BR + 0.25, u);
    ring(CX - 170, 880, 150, 0.62, lerpCol(GREEN, RED, broke));
    text(broke > 0.5 ? "BROKEN" : "FASTING", CX - 170, 880, 44, broke > 0.5 ? RED : GREEN, 900);
    const ck = back(C - 0.1, C + 0.25, u), cxp = lerp(CX + 330, CX + 170, sm(C, BR, u));
    chip("+ CALORIES", cxp, 880, AMBER, ck, 42);
    badge("x", CX - 50, 740, 44, back(BR, BR + 0.3, u), RED);
    text("STRICTLY SPEAKING", CX, 1130, 38, MUTED, 800);
  }
  if (id === "s3") {
    const F = at("s3", "few"), TI = at("s3", "tiny");
    gum(CX - 150, 760, 1.35, sm(-0.2, 0.2, u), -0.12 + Math.sin(u * 2) * 0.03);
    text("SUGAR-FREE GUM", CX, 925, 60, NAVY, 900);
    meter(CX - 300, 1040, 600, 0.06 * sm(F - 0.3, F + 0.2, u), AMBER, sm(0.2, 0.5, u));
    chip("1 PIECE = TINY", CX, 1135, GREEN, sm(TI - 0.15, TI + 0.15, u), 48);
    void TI;
  }
  if (id === "s4") {
    const MX = at("s4", "mixed"), ST = at("s4", "settled");
    packet(CX - 230, 770, 1.25, sm(-0.2, 0.2, u));
    text("0-CALORIE", CX + 10, 730, 56, NAVY, 900, "left"); text("SWEETENERS", CX + 10, 800, 56, NAVY, 900, "left");
    const tilt = 0.18 * Math.sin((u - MX) * 4.5) * sm(MX - 0.3, MX, u);
    scales(CX + 210, 1060, 0.8, tilt, sm(at("s4", "research") - 0.3, at("s4", "research"), u));
    chip("RESEARCH: MIXED", CX - 150, 1120, AMBER, sm(MX - 0.15, MX + 0.15, u), 40);
    badge("~", CX - 150, 990, 50, sm(ST - 0.15, ST + 0.15, u), AMBER);
  }
  if (id === "s5") {
    const C = at("s5", "calories"), FI = at("s5", "fine");
    glass(CX - 250, 850, 1.2, sm(-0.2, 0.2, u), 0.72, "#fff3b0", true, u);
    text("LEMON", CX - 50, 740, 60, NAVY, 900, "left"); text("IN WATER", CX - 50, 810, 60, NAVY, 900, "left");
    meter(CX - 50, 940, 400, 0.07 * sm(at("s5", "few") - 0.3, C + 0.2, u), AMBER, sm(0.2, 0.5, u));
    chip("FINE FOR MOST", CX + 150, 1110, GREEN, sm(FI - 0.15, FI + 0.15, u), 46);
    badge("v", CX - 170, 1110, 48, sm(FI - 0.05, FI + 0.25, u), GREEN);
  }
  if (id === "s6") {
    const SP = at("s6", "splash"), LA = at("s6", "latte"), NO = at("s6", "not");
    jug(CX - 210, 790, 1.1, sm(-0.2, 0.2, u), sm(SP - 0.1, SP + 0.4, u));
    latte(CX + 200, 790, 1.05, sm(LA - 0.35, LA, u));
    text("SPLASH", CX - 210, 990, 46, NAVY, 900); text("LATTE", CX + 200, 1000, 46, NAVY, 900);
    meter(CX - 340, 1120, 260, 0.08 * sm(SP, SP + 0.5, u), AMBER, sm(0.1, 0.4, u));
    meter(CX + 75, 1120, 260, 0.95 * sm(LA, LA + 0.6, u), RED, sm(LA - 0.3, LA, u));
    badge("x", CX + 330, 640, 44, sm(NO - 0.05, NO + 0.25, u), RED);
    badge("v", CX - 90, 640, 44, sm(at("s6", "small") - 0.05, at("s6", "small") + 0.25, u), GREEN);
  }
  if (id === "s7") {
    const rows = [["WATER", at("s7", "water")], ["BLACK COFFEE", at("s7", "black")], ["PLAIN TEA", at("s7", "plain")]];
    const KE = at("s7", "keep");
    rows.forEach(([lab, T], i) => {
      const k = sm(T - 0.15, T + 0.15, u), Y = 640 + i * 150;
      x.save(); x.globalAlpha = k; x.translate((1 - k) * 80, 0);
      shadowed(() => rr(110, Y - 58, 780, 116, 58), CARD, 30, 12, 0.12);
      x.restore();
      badge("v", 180 + (1 - k) * 80, Y, 40, k, GREEN);
      if (k > 0.01) { x.save(); x.globalAlpha = k; text(lab, 250 + (1 - k) * 80, Y + 2, 50, NAVY, 900, "left"); x.restore(); }
    });
    const k4 = sm(KE - 0.15, KE + 0.15, u), Y4 = 640 + 3 * 150 + 10;
    if (k4 > 0.01) {
      x.save(); x.globalAlpha = k4; x.translate((1 - k4) * 80, 0);
      shadowed(() => rr(110, Y4 - 58, 780, 116, 58), AMBER, 30, 12, 0.2);
      text("THE REST: KEEP IT TINY", 180, Y4 + 2, 46, "#fff", 900, "left");
      x.restore();
    }
  }
  x.restore();

  // ---------- headlines (top) ----------
  const H = 380;
  if (id === "s1") headline(["DOES THIS", "BREAK YOUR FAST?"], RED, H, u, 0, flash(u, at("s1", "break")));
  if (id === "s2") headline(["STRICTLY:", "CALORIES BREAK IT"], RED, H, u, 0, flash(u, at("s2", "breaks")));
  if (id === "s3") headline(["SUGAR-FREE GUM", "VERY FEW CALORIES"], GREEN, H, u, 0, flash(u, at("s3", "tiny")));
  if (id === "s4") headline(["SWEETENERS", "NOT SETTLED YET"], AMBER, H, u, 0, flash(u, at("s4", "mixed")));
  if (id === "s5") headline(["LEMON WATER", "FINE FOR MOST"], GREEN, H, u, 0, flash(u, at("s5", "fine")));
  if (id === "s6") headline(["A SPLASH", "IS NOT A LATTE"], RED, H, u, 0, flash(u, at("s6", "latte")));
  if (id === "s7") headline(["SAFE: WATER,", "COFFEE, TEA"], ORANGE, H, u, 0, flash(u, 0.05), 130);
}

// s8 brand card, infographic style: DoFast ring, DOWNLOAD / DOFAST, LINK IN BIO, disclaimer
function cta(u) {
  page(u);
  const [c1 = "DOWNLOAD", c2 = "DOFAST"] = BRAND.cta || [];
  const k = back(0, 0.4, u);
  x.save(); x.translate(CX, 580); x.scale(k, k);
  ring(0, 0, 120, 0.7 * sm(0.2, 1.3, u), GREEN, 1, 36);
  text("16:8", 0, 4, 64, NAVY);
  x.restore();
  const k1 = sm(0.15, 0.4, u), k2 = sm(0.3, 0.55, u);
  x.save(); x.globalAlpha = k1; text(c1, CX, 810 + (1 - k1) * 30, 120, NAVY); x.restore();
  x.save(); x.globalAlpha = k2; x.font = FONT(150); const w = x.measureText(c2).width + 60; rr(CX - w / 2, 950 - 90 + (1 - k2) * 30, w, 180, 40); x.fillStyle = GREEN; x.fill(); text(c2, CX, 954 + (1 - k2) * 30, 150, "#fff"); x.restore();
  if (BRAND.sub) chip(BRAND.sub, CX, 1100, VIOLET, sm(0.45, 0.75, u), 46);
  const dk = sm(at("s8", "general") - 0.1, at("s8", "general") + 0.15, u);
  if (dk > 0) {
    x.save(); x.globalAlpha = dk;
    text("GENERAL INFO, NOT MEDICAL ADVICE.", CX, 1200, 34, MUTED, 800);
    text("HAVE A CONDITION? ASK A DOCTOR.", CX, 360, 34, MUTED, 800);
    x.restore();
  }
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["fast-extras-infographic"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
