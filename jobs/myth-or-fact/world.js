// myth-or-fact (DoFast 20): interaction reel - three fasting myths as a quiz, then "how many did you get right?".
// STYLE: NIGHT KITCHEN NEON (same room as 17-19). Each claim: white quote, a red MYTH stamp on the word "myth",
// the truth in green under a small visual (12 h dial, a balanced plate, hunger waves). No app screens.
// Voice af_heart 1.2, same brand card as reels 2-19. Time only from hf-seek.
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
function badge(txt) {
  x.save(); x.fillStyle = YEL; rr(60, 90, 220, 74, 37); x.fill();
  x.fillStyle = INK; x.font = FONT(44); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(txt, 170, 129); x.restore();
}
// the red rubber stamp: drops in big and slams to size on the word "myth"
function stamp(txt, X, Y, T, u, col = RED) {
  const k = sm(T - 0.05, T + 0.18, u); if (k <= 0.01) return;
  const s = 0.72 * (1 + 0.8 * (1 - k));
  x.save(); x.globalAlpha *= k; x.translate(X, Y); x.rotate(-0.16); x.scale(s, s);
  x.shadowColor = col; x.shadowBlur = 36; x.strokeStyle = col; x.lineWidth = 14; rr(-250, -95, 500, 190, 26); x.stroke();
  x.shadowBlur = 0; x.fillStyle = col; x.font = FONT(150); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(txt, 0, 8);
  x.restore();
}

// s2 visual: a 12 h dial that fills to done
function dial(X, Y, R, fill, a) {
  if (a <= 0.01) return;
  const done = fill >= 0.999;
  x.save(); x.globalAlpha *= a; x.translate(X, Y);
  x.fillStyle = "#0e0d16"; x.beginPath(); x.arc(0, 0, R, 0, TAU); x.fill();
  const col = done ? GRN : VIO;
  x.shadowColor = col; x.shadowBlur = 26; x.strokeStyle = "#2c2a3c"; x.lineWidth = 30; x.beginPath(); x.arc(0, 0, R - 28, 0, TAU); x.stroke();
  x.strokeStyle = col; x.lineCap = "round"; x.beginPath(); x.arc(0, 0, R - 28, -Math.PI / 2, -Math.PI / 2 + TAU * Math.max(0.001, fill)); x.stroke(); x.shadowBlur = 0;
  x.fillStyle = LINE; x.font = FONT(R * 0.46); x.textAlign = "center"; x.textBaseline = "middle";
  x.fillText(`${Math.round(fill * 12)}h`, 0, 0);
  x.restore();
}
// s3 visual: a plate - first fries and a donut, then on "what" it turns into a balanced plate
function plate(X, Y, good, a) {
  if (a <= 0.01) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y);
  x.fillStyle = "#e9ecf2"; x.beginPath(); x.ellipse(0, 0, 230, 150, 0, 0, TAU); x.fill();
  x.fillStyle = "#cfd4de"; x.beginPath(); x.ellipse(0, 0, 170, 108, 0, 0, TAU); x.fill();
  const bad = 1 - good;
  if (bad > 0.01) {
    x.save(); x.globalAlpha *= bad;
    x.fillStyle = "#f2c14e"; for (let i = 0; i < 7; i++) { x.save(); x.translate(-90 + i * 18, -10); x.rotate(-0.5 + i * 0.15); x.fillRect(-8, -60, 16, 110); x.restore(); }
    x.fillStyle = "#e86fa5"; x.beginPath(); x.arc(80, 10, 62, 0, TAU); x.fill();
    x.fillStyle = "#cfd4de"; x.beginPath(); x.arc(80, 10, 20, 0, TAU); x.fill();
    x.restore();
  }
  if (good > 0.01) {
    x.save(); x.globalAlpha *= good;
    x.fillStyle = "#4fbf5f"; x.beginPath(); x.ellipse(-60, -6, 95, 70, 0, 0, TAU); x.fill();       // greens
    x.fillStyle = "#e07a4a"; x.beginPath(); x.ellipse(90, -30, 62, 40, 0.2, 0, TAU); x.fill();      // protein
    x.fillStyle = "#e9c46a"; x.beginPath(); x.ellipse(80, 50, 60, 34, -0.2, 0, TAU); x.fill();      // grain
    x.restore();
  }
  x.restore();
}
// s4 visual: hunger over a day - the myth line keeps rising (red), the truth comes in waves (green)
function waves(rise, wave, a) {
  if (a <= 0.01) return;
  const X0 = 170, X1 = 790, Y0 = 1080, H = 250;
  x.save(); x.globalAlpha *= a;
  x.fillStyle = "rgba(10,8,14,0.85)"; rr(X0 - 40, Y0 - H - 40, X1 - X0 + 80, H + 90, 22); x.fill();
  x.strokeStyle = "#5a5f72"; x.lineWidth = 5; x.beginPath(); x.moveTo(X0, Y0 - H); x.lineTo(X0, Y0); x.lineTo(X1, Y0); x.stroke();
  x.fillStyle = "#a9aec0"; x.font = FONT(30, 800); x.textAlign = "left"; x.textBaseline = "middle"; x.fillText("HUNGER", X0 + 14, Y0 - H + 10);
  x.lineCap = "round"; x.lineJoin = "round";
  if (rise > 0.01) {
    x.save(); x.globalAlpha *= wave > 0.01 ? 1 - 0.65 * wave : 1;
    x.setLineDash([22, 16]); x.strokeStyle = RED; x.shadowColor = RED; x.shadowBlur = 18; x.lineWidth = 9;
    x.beginPath(); const n = 60;
    for (let i = 0; i <= n * rise; i++) { const p = i / n, X = X0 + p * (X1 - X0), Y = Y0 - 20 - p * (H - 40); i ? x.lineTo(X, Y) : x.moveTo(X, Y); }
    x.stroke(); x.restore();
  }
  if (wave > 0.01) {
    x.save(); x.strokeStyle = GRN; x.shadowColor = GRN; x.shadowBlur = 22; x.lineWidth = 11;
    x.beginPath(); const n = 120;
    for (let i = 0; i <= n * wave; i++) { const p = i / n, X = X0 + p * (X1 - X0), Y = Y0 - 40 - (H - 90) * Math.pow(Math.max(0, Math.sin(p * Math.PI * 3)), 1.6); i ? x.lineTo(X, Y) : x.moveTo(X, Y); }
    x.stroke(); x.restore();
  }
  x.restore();
}

// one claim scene: number badge, quoted claim, MYTH stamp, visual, the truth
function claim(id, u, num, l1, l2, truth, vis) {
  const M = at(id, "myth"), T = vis.truthAt;
  badge(`${num}/3`);
  const dim = 1 - 0.35 * sm(M, M + 0.3, u);
  x.save(); x.globalAlpha *= dim;
  neon(l1, CX, 360, 84, LINE, -LEAD, u, 880);
  if (l2) neon(l2, CX, 480, 84, LINE, -LEAD + 0.12, u, 880);
  x.restore();
  stamp("MYTH", CX, 650, M, u);
  vis.draw(u);
  neon(truth, CX, 1190, 62, GRN, T - 0.08, u, 900, true);
}

function frame(t) {
  const { id, u } = sceneOf(t);
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, 1080, 1920);
  room(id === "s6" ? 1 : 0.35);
  if (id === "s6") return cta(u);
  const z = 1 + 0.014 * Math.max(0, u); x.save(); x.translate(CX, 800); x.scale(z, z); x.translate(-CX, -800);

  if (id === "s1") {
    neon("MYTH", CX, 300, 130, RED, -LEAD, u, 700, true);
    neon("OR", CX, 430, 64, LINE, -LEAD + 0.08, u, 300);
    neon("FACT?", CX, 560, 130, GRN, Math.min(at("s1", "fact") - 0.05, 0.3), u, 700, true);
    neon("3 THINGS PEOPLE BELIEVE", CX, 720, 62, YEL, at("s1", "three") - 0.05, u, 900);
    for (let i = 0; i < 3; i++) {
      const T = at("s1", "believe") - 0.1 + i * 0.18, k = sm(T, T + 0.25, u);
      if (k <= 0.01) continue;
      const X = 230 + i * 250, Y = 960;
      x.save(); x.globalAlpha *= k; x.translate(X, Y + 30 * (1 - k));
      x.fillStyle = "#14131c"; x.shadowColor = VIO; x.shadowBlur = 26; rr(-100, -130, 200, 260, 24); x.fill(); x.shadowBlur = 0;
      x.strokeStyle = VIO; x.lineWidth = 6; rr(-100, -130, 200, 260, 24); x.stroke();
      x.fillStyle = LINE; x.font = FONT(130); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(`${i + 1}`, 0, 4);
      x.restore();
    }
    note("KEEP SCORE", CX, 1190, at("s1", "fasting") - 0.1, u, ORG, 46);
  }
  if (id === "s2") {
    const TW = at("s2", "twelve");
    claim("s2", u, 1, "\u201cONLY 16 HOURS", "COUNTS\u201d", "12 HOURS IS A REAL START", { truthAt: TW,
      draw: (u) => dial(CX, 920, 170, sm(TW, TW + 0.9, u), sm(TW - 0.2, TW + 0.1, u)) });
  }
  if (id === "s3") {
    const WH = at("s3", "what");
    claim("s3", u, 2, "\u201cEAT ANYTHING", "IN YOUR WINDOW\u201d", "WHAT YOU EAT STILL MATTERS", { truthAt: WH,
      draw: (u) => plate(CX, 920, sm(WH, WH + 0.5, u), sm(-LEAD, 0.2, u)) });
  }
  if (id === "s4") {
    const WV = at("s4", "waves");
    claim("s4", u, 3, "\u201cHUNGER KEEPS", "RISING ALL DAY\u201d", "IT COMES IN WAVES AND PASSES", { truthAt: WV,
      draw: (u) => waves(sm(-LEAD, at("s4", "myth"), u), sm(WV - 0.1, WV + 1.2, u), sm(-LEAD, 0.2, u)) });
  }
  if (id === "s5") {
    neon("HOW MANY DID YOU", CX, 360, 88, YEL, -LEAD, u, 900, true);
    neon("GET RIGHT?", CX, 490, 88, YEL, Math.min(at("s5", "right") - 0.05, 0.4), u, 900, true);
    const cols = [RED, ORG, BLU, GRN];
    for (let i = 0; i < 4; i++) {
      const T = -LEAD + 0.15 + i * 0.12, k = sm(T, T + 0.25, u);
      const X = 165 + i * 210, Y = 800;
      x.save(); x.globalAlpha *= k; x.translate(X, Y);
      x.fillStyle = "#14131c"; rr(-90, -110, 180, 220, 24); x.fill();
      x.strokeStyle = cols[i]; x.shadowColor = cols[i]; x.shadowBlur = 22; x.lineWidth = 6; rr(-90, -110, 180, 220, 24); x.stroke(); x.shadowBlur = 0;
      x.fillStyle = cols[i]; x.font = FONT(120); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(`${i}`, 0, 4);
      x.restore();
    }
    const C = at("s5", "comments");
    neon("TELL US IN THE COMMENTS", CX, 1190, 60, GRN, at("s5", "tell") - 0.1, u, 900, true);
    const k = sm(C - 0.05, C + 0.25, u);
    if (k > 0.01) { x.save(); x.globalAlpha *= k; x.fillStyle = LINE; rr(610, 1000, 280, 84, 42); x.fill(); x.beginPath(); x.moveTo(700, 1000); x.lineTo(730, 960); x.lineTo(750, 1000); x.fill();
      x.fillStyle = INK; x.font = FONT(48); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("3/3!", 750, 1043); x.restore(); }
  }
  x.restore();
}

// brand card (same text as reels 2-19): DOWNLOAD / DOFAST, LINK IN BIO, disclaimer
function cta(u) {
  const [c1 = "DOWNLOAD", c2 = "DOFAST"] = BRAND.cta || [];
  const T0 = at("s6", "do") - 0.1;
  const br = 1 + 0.015 * Math.sin(u * 3); x.save(); x.translate(CX, 800); x.scale(br, br); x.translate(-CX, -800);
  const G = at("s6", "general");
  neon("YOUR SCORE? COMMENT", CX, 420, 64, YEL, T0, u, 820);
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
