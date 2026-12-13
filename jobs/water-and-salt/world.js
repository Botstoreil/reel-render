// water-and-salt (DoFast 11 = plan topic 9: never forget water and salt).
// STYLE: BLUEPRINT - deep blue drafting paper with a fine grid, everything drawn in white technical line work that
// draws itself on, callout boxes with leader lines, dimension marks. Red = wrong, green = right, orange = rule.
// Same voice (af_heart 1.2) and brand card text as reels 2-8. Time only from hf-seek.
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

const BLUE = "#1b4a8c", BLUE2 = "#163d75", LINE = "#f4f8ff", FAINT = "rgba(220,235,255,0.16)", FAINT2 = "rgba(220,235,255,0.07)";
const RED = "#ff5a4a", GRN = "#3fd68a", ORG = "#ffa53a", WATER = "#5cc8ff", YEL = "#ffd84a";
const CX = 480, TAU = Math.PI * 2;
const FONT = (px, w = 900) => `${w} ${px}px Inter, "Helvetica Neue", Arial, sans-serif`;
const MONO = (px) => `700 ${px}px "JetBrains Mono", Menlo, Consolas, monospace`;

function paper() {
  const g = x.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, BLUE); g.addColorStop(1, BLUE2);
  x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
  x.lineWidth = 1.5; x.strokeStyle = FAINT2;
  for (let i = 0; i <= 1080; i += 30) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 1920); x.stroke(); }
  for (let j = 0; j <= 1920; j += 30) { x.beginPath(); x.moveTo(0, j); x.lineTo(1080, j); x.stroke(); }
  x.lineWidth = 2; x.strokeStyle = FAINT;
  for (let i = 0; i <= 1080; i += 150) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 1920); x.stroke(); }
  for (let j = 0; j <= 1920; j += 150) { x.beginPath(); x.moveTo(0, j); x.lineTo(1080, j); x.stroke(); }
  const v = x.createRadialGradient(540, 820, 500, 540, 820, 1300); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(5,15,40,0.45)");
  x.fillStyle = v; x.fillRect(0, 0, 1080, 1920);
}

// a path that draws itself on: k = 0..1
function ink(path, k, color = LINE, w = 7) {
  if (k <= 0.001) return;
  x.save(); x.beginPath(); path(); x.strokeStyle = color; x.lineWidth = w; x.lineCap = "round"; x.lineJoin = "round";
  x.setLineDash([3000 * k, 3000]); x.stroke(); x.restore();
}
const draw = (T, u, len = 0.45) => sm(T - 0.05, T + len, u);
const pop = (T, u) => back(T - 0.05, T + 0.25, u);

// callout box: solid colour box with text, optional leader line to a point
function callout(txt, X, Y, px, bg, fg, T, u, lead = null, maxW = 860) {
  const k = pop(T, u); if (k <= 0.01) return;
  if (lead) ink(() => { x.moveTo(X, Y); x.lineTo(lead[0], lead[1]); }, sm(T, T + 0.3, u), bg, 4);
  if (lead && u > T + 0.25) { x.fillStyle = bg; x.beginPath(); x.arc(lead[0], lead[1], 9, 0, TAU); x.fill(); }
  x.save(); x.font = FONT(px); const w = x.measureText(txt).width; let s = 1; if (w + 56 > maxW) s = maxW / (w + 56);
  x.translate(X, Y); x.scale(s * k, s * k); x.globalAlpha *= cl(k * 3);
  const W2 = w / 2 + 28, H2 = px * 0.64;
  x.fillStyle = bg; x.fillRect(-W2, -H2, W2 * 2, H2 * 2);
  x.strokeStyle = LINE; x.lineWidth = 3; x.strokeRect(-W2 - 8, -H2 - 8, W2 * 2 + 16, H2 * 2 + 16);
  x.fillStyle = fg; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(txt, 0, px * 0.04);
  x.restore();
}
// small mono annotation, like a drawing note
function note(txt, X, Y, T, u, color = LINE, px = 34) {
  const k = sm(T, T + 0.25, u); if (k <= 0.01) return;
  x.save(); x.globalAlpha = k; x.font = MONO(px); x.textAlign = "center"; x.textBaseline = "middle";
  const w = x.measureText(txt).width; if (w > 880) { x.translate(X, Y); x.scale(880 / w, 880 / w); x.translate(-X, -Y); }
  x.fillStyle = "rgba(15,40,85,0.85)"; x.fillRect(X - Math.min(w, 880) / 2 - 16, Y - px * 0.75, Math.min(w, 880) + 32, px * 1.5);
  x.fillStyle = color; x.fillText(txt, X, Y); x.restore();
}
function flashScale(u, T) { return 1 + 0.14 * Math.exp(-Math.pow((u - T - 0.12) / 0.12, 2)); }

// ---- props (line drawings, centred on X,Y) ----
// glass: level 0..1 of water, k draw-on progress
function glass(X, Y, s, k, level, color = LINE) {
  const h = 300 * s, top = 120 * s, bot = 92 * s;
  if (level > 0.01) {
    const lh = h * level; const tw = bot + (top - bot) * level;
    x.save(); x.globalAlpha = 0.85 * cl(k * 2); x.fillStyle = WATER;
    x.beginPath(); x.moveTo(X - bot, Y + h / 2); x.lineTo(X + bot, Y + h / 2); x.lineTo(X + tw, Y + h / 2 - lh); x.lineTo(X - tw, Y + h / 2 - lh); x.closePath(); x.fill();
    x.restore();
    ink(() => { x.moveTo(X - tw + 6, Y + h / 2 - lh); x.lineTo(X + tw - 6, Y + h / 2 - lh); }, k, LINE, 4);
  }
  ink(() => { x.moveTo(X - top, Y - h / 2); x.lineTo(X - bot, Y + h / 2); x.lineTo(X + bot, Y + h / 2); x.lineTo(X + top, Y - h / 2); }, k, color, 8);
  ink(() => { x.ellipse(X, Y - h / 2, top, 14 * s, 0, 0, TAU); }, k, color, 5);
  // dimension mark on the right
  ink(() => { x.moveTo(X + top + 40, Y - h / 2); x.lineTo(X + top + 40, Y + h / 2); x.moveTo(X + top + 26, Y - h / 2); x.lineTo(X + top + 54, Y - h / 2); x.moveTo(X + top + 26, Y + h / 2); x.lineTo(X + top + 54, Y + h / 2); }, k, FAINT.replace("0.16", "0.6"), 3);
}
// salt shaker, tilt in radians
function shaker(X, Y, s, k, tilt) {
  x.save(); x.translate(X, Y); x.rotate(tilt); x.scale(s, s);
  ink(() => { x.moveTo(-60, 110); x.lineTo(-70, -40); x.lineTo(70, -40); x.lineTo(60, 110); x.closePath(); }, k);
  ink(() => { x.moveTo(-70, -40); x.quadraticCurveTo(-70, -120, 0, -120); x.quadraticCurveTo(70, -120, 70, -40); }, k);
  if (k > 0.6) { x.fillStyle = LINE; [[-22, -88], [0, -98], [22, -88], [-11, -72], [11, -72]].forEach(([a, b]) => { x.beginPath(); x.arc(a, b, 6, 0, TAU); x.fill(); }); }
  x.font = FONT(56); x.textAlign = "center"; x.textBaseline = "middle"; x.globalAlpha = cl(k * 2 - 1); x.fillStyle = LINE; x.fillText("S", 0, 40);
  x.restore();
}
// head in profile (facing right)
function head(X, Y, s, k, color = LINE) {
  x.save(); x.translate(X, Y); x.scale(s, s);
  ink(() => {
    x.moveTo(-40, 190); x.lineTo(-40, 120); x.bezierCurveTo(-150, 90, -160, -60, -110, -130);
    x.bezierCurveTo(-60, -200, 80, -200, 120, -110); x.lineTo(130, -40); x.lineTo(165, 10); x.lineTo(130, 25);
    x.lineTo(135, 70); x.bezierCurveTo(120, 80, 120, 110, 60, 110); x.lineTo(60, 190);
  }, k, color, 8);
  x.restore();
}
function spiral(X, Y, r, t, k, color) {
  ink(() => { for (let i = 0; i <= 60; i++) { const a = i * 0.32 + t * 5; const rr = (i / 60) * r; i ? x.lineTo(X + Math.cos(a) * rr, Y + Math.sin(a) * rr) : x.moveTo(X, Y); } }, k, color, 6);
}
function bolts(X, Y, t, k) {
  if (k <= 0.01) return; const j = Math.floor(t * 8) % 2 ? 6 : 0;
  [[-1, -0.5], [0, -1], [1, -0.5]].forEach(([dx, dy], i) => ink(() => { const a = X + dx * 110, b = Y + dy * 90 - j; x.moveTo(a, b); x.lineTo(a + 20 * dx + 14, b - 38); x.lineTo(a + 20 * dx - 10, b - 50); x.lineTo(a + 40 * dx + 4, b - 92); }, k, RED, 7));
}
// sun arc across the day: p 0..1 position
function sunArc(X, Y, R, k, p, color = YEL) {
  ink(() => { x.arc(X, Y, R, Math.PI, 0); }, k, FAINT.replace("0.16", "0.55"), 3);
  ink(() => { x.moveTo(X - R - 40, Y); x.lineTo(X + R + 40, Y); }, k, LINE, 4);
  if (k > 0.5) { const a = Math.PI + p * Math.PI; const sx = X + Math.cos(a) * R, sy = Y + Math.sin(a) * R;
    x.fillStyle = color; x.beginPath(); x.arc(sx, sy, 30, 0, TAU); x.fill();
    x.strokeStyle = color; x.lineWidth = 5; for (let i = 0; i < 8; i++) { const b = (i / 8) * TAU; x.beginPath(); x.moveTo(sx + Math.cos(b) * 42, sy + Math.sin(b) * 42); x.lineTo(sx + Math.cos(b) * 58, sy + Math.sin(b) * 58); x.stroke(); } }
}
function warn(X, Y, s, k) {
  ink(() => { x.moveTo(X, Y - 130 * s); x.lineTo(X + 150 * s, Y + 120 * s); x.lineTo(X - 150 * s, Y + 120 * s); x.closePath(); }, k, ORG, 10);
  if (k > 0.7) { x.fillStyle = ORG; x.fillRect(X - 11 * s, Y - 55 * s, 22 * s, 105 * s); x.beginPath(); x.arc(X, Y + 82 * s, 13 * s, 0, TAU); x.fill(); }
}
function plate(X, Y, s, k) {
  ink(() => x.ellipse(X, Y, 170 * s, 60 * s, 0, 0, TAU), k, GRN, 7);
  ink(() => x.ellipse(X, Y, 115 * s, 38 * s, 0, 0, TAU), k, GRN, 4);
  ink(() => { x.moveTo(X - 230 * s, Y - 50 * s); x.lineTo(X - 230 * s, Y + 70 * s); x.moveTo(X + 230 * s, Y - 50 * s); x.lineTo(X + 230 * s, Y + 70 * s); }, k, LINE, 6);
}

function frame(t) {
  const { id, u } = sceneOf(t);
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, 1080, 1920);
  paper();
  if (id === "s8") return cta(u, t);
  x.save(); const z = 1 + 0.02 * Math.max(0, u); x.translate(CX, 760); x.scale(z, z); x.translate(-CX, -760);

  if (id === "s1") {
    const D = at("s1", "dizzy"), N = at("s1", "never"), WA = at("s1", "water"), SA = at("s1", "salt");
    head(330, 470, 0.85, draw(-LEAD, u, 0.5));
    spiral(330, 380, 70, t, draw(D, u, 0.5), RED);
    callout("DIZZY?", 700, 360, 80, RED, LINE, D, u, [420, 380], 420);
    callout("NEVER FORGET", CX, 745, 110, RED, LINE, Math.min(N, 0.15), u);
    x.save(); const f1 = flashScale(u, WA); x.translate(CX, 935); x.scale(f1, f1); x.translate(-CX, -935);
    callout("WATER", CX, 935, 112, WATER, BLUE2, WA, u); x.restore();
    x.save(); const f2 = flashScale(u, SA); x.translate(CX, 1110); x.scale(f2, f2); x.translate(-CX, -1110);
    callout("+ SALT", CX, 1110, 112, LINE, BLUE2, SA, u); x.restore();
  }
  if (id === "s2") {
    const NO = at("s2", "no"), M = at("s2", "morning"), WI = at("s2", "waiting"), WN = at("s2", "window");
    const p = sm(M - 0.2, WN + 0.3, u) * 0.5;
    sunArc(CX, 520, 230, draw(-LEAD, u, 0.5), p);
    note("06:00 ......... 12:00", CX, 570, M, u);
    glass(CX, 830, 0.8, draw(NO, u, 0.4), 0, RED);
    ink(() => { x.moveTo(CX - 140, 700); x.lineTo(CX + 140, 960); x.moveTo(CX + 140, 700); x.lineTo(CX - 140, 960); }, draw(NO + 0.3, u, 0.3), RED, 10);
    callout("NO WATER ALL MORNING", CX, 1040, 72, RED, LINE, NO, u);
    note("JUST WAITING FOR THE WINDOW", CX, 1140, WI, u, RED);
  }
  if (id === "s3") {
    const HE = at("s3", "headache"), DZ = at("s3", "dizziness"), FL = at("s3", "fluids"), SO = at("s3", "sodium");
    head(CX - 60, 520, 0.95, draw(-LEAD, u, 0.4));
    bolts(CX - 80, 340, t, draw(HE, u, 0.3));
    spiral(CX - 90, 470, 60, t, draw(DZ, u, 0.4), RED);
    callout("HEADACHE", 740, 300, 60, RED, LINE, HE, u, [CX - 10, 300], 360);
    callout("DIZZY", 740, 470, 60, RED, LINE, DZ, u, [CX - 20, 470], 360);
    note("OFTEN:", CX, 860, at("s3", "often"), u);
    callout("LOW FLUIDS", CX, 960, 88, WATER, BLUE2, FL, u);
    callout("LOW SODIUM", CX, 1100, 88, LINE, BLUE2, SO, u);
  }
  if (id === "s4") {
    const SI = at("s4", "sip"), WH = at("s4", "whole"), DY = at("s4", "day");
    const p = sm(-LEAD, 1.6, u);
    sunArc(CX, 470, 260, draw(-LEAD, u, 0.4), p, YEL);
    [[CX - 280, 0.15], [CX, 0.45], [CX + 280, 0.8]].forEach(([gx, when], i) => {
      const full = sm(when * 1.6 - 0.1, when * 1.6 + 0.4, u);
      glass(gx, 780, 0.55, draw(-LEAD + i * 0.15, u, 0.4), 0.25 + 0.55 * full, GRN);
    });
    note("MORNING     NOON     EVENING", CX, 940, SI + 0.2, u, GRN);
    callout("SIP WATER", CX, 1040, 96, GRN, BLUE2, SI, u);
    callout("ALL DAY", CX, 1170, 80, LINE, BLUE2, WH, u);
    void DY;
  }
  if (id === "s5") {
    const SM = at("s5", "small"), PI = at("s5", "pinch"), SA = at("s5", "salt"), HP = at("s5", "help");
    const tilt = 1.9 * sm(PI - 0.1, PI + 0.3, u);
    shaker(CX - 60, 380, 0.85, draw(-LEAD, u, 0.4), tilt);
    const g0 = PI + 0.25; for (let i = 0; i < 9; i++) { const d = u - g0 - i * 0.07; if (d > 0 && d < 0.7) { x.fillStyle = LINE; x.fillRect(CX + 40 + (i % 3) * 14 - 14, 430 + d * 520, 9, 9); } }
    glass(CX + 40, 800, 0.7, draw(-LEAD + 0.1, u, 0.4), 0.7, GRN);
    callout("A SMALL", 780, 560, 66, LINE, BLUE2, SM, u, null, 300);
    callout("PINCH", 780, 665, 66, YEL, BLUE2, PI, u, null, 300);
    note("HIGH BLOOD PRESSURE? ASK A DOCTOR FIRST.", CX, 265, SA, u, ORG, 30);
    callout("SALT IN WATER", CX, 1050, 96, GRN, BLUE2, SA, u);
    callout("CAN HELP", CX, 1175, 76, LINE, BLUE2, HP, u);
  }
  if (id === "s6") {
    const ST = at("s6", "strong"), SP = at("s6", "stop"), EA = at("s6", "eat");
    warn(CX, 430, 1, draw(-LEAD, u, 0.4));
    callout("STRONG SYMPTOMS?", CX, 680, 84, ORG, BLUE2, Math.min(ST, 0.1), u);
    callout("STOP THE FAST", CX, 840, 96, RED, LINE, SP, u);
    plate(CX, 1000, 0.8, draw(EA, u, 0.4));
    callout("AND EAT", CX, 1130, 80, GRN, BLUE2, EA, u);
  }
  if (id === "s7") {
    const SA = at("s7", "salt");
    glass(CX, 430, 0.6, draw(-LEAD, u, 0.4), 0.65, GRN);
    callout("SIP ALL DAY.", CX, 700, 120, ORG, BLUE2, -LEAD, u);
    callout("SALT IN WATER", CX, 870, 104, ORG, BLUE2, SA, u);
    callout("CAN HELP.", CX, 1010, 104, ORG, BLUE2, SA + 0.25, u);
    note("GENERAL INFO, NOT MEDICAL ADVICE.", CX, 1150, 0.2, u);
  }
  x.restore();
}

// s8 brand card (same text as reels 2-8): DOWNLOAD / DOFAST, LINK IN BIO, disclaimer
function cta(u, t) {
  const [c1 = "DOWNLOAD", c2 = "DOFAST"] = BRAND.cta || [];
  const br = 1 + 0.015 * Math.sin(u * 3); x.save(); x.translate(CX, 800); x.scale(br, br); x.translate(-CX, -800);
  const G = at("s8", "general");
  note("HAVE A CONDITION? ASK A DOCTOR.", CX, 420, Math.min(G, 0.6), u);
  callout(c1, CX, 690, 110, LINE, BLUE2, 0.05, u);
  callout(c2, CX, 880, 170, GRN, BLUE2, 0.3, u);
  if (BRAND.sub) callout(BRAND.sub, CX, 1060, 64, YEL, BLUE2, 0.5, u);
  note("GENERAL INFO, NOT MEDICAL ADVICE.", CX, 1170, G, u);
  x.restore();
  void t;
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["blueprint"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
