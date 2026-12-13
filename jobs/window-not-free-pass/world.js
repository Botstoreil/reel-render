// window-not-free-pass (DoFast 09, replaces plan topic 7: what you eat in the window still matters).
// STYLE: CHALKBOARD SKETCH - green school board, wooden frame, chalk text that writes on left to right,
// hand-drawn plates and meters. Same voice (af_heart 1.2) and brand card text as reels 2-6. Time only from hf-seek.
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

const BOARD = "#1f3a2e", BOARD2 = "#244436", WOOD = "#8a5a35", WOOD2 = "#6b4226";
const CH = "#f3f1e7", PINK = "#ff8f8f", YEL = "#ffe27a", GRN = "#a6ec9c", ORG = "#ffab5e", BLUE = "#9fd3ff", DIM = "#a9b8ad";
const CX = 500, TAU = Math.PI * 2;
const FONT = (px, w = 800) => `${w} ${px}px "Chalkboard SE", "Marker Felt", "Comic Sans MS", Inter, sans-serif`;
// seeded random (dust, grains)
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const DUST = Array.from({ length: 140 }, () => [rnd() * 1080, rnd() * 1920, 1 + rnd() * 3, rnd()]);
const SMUDGE = Array.from({ length: 18 }, () => [rnd() * 1080, rnd() * 1700, 120 + rnd() * 220]);
const GRAIN = Array.from({ length: 40 }, () => [rnd() * 2 - 1, rnd() * 2 - 1, rnd() * TAU]);

function board(t) {
  x.fillStyle = BOARD; x.fillRect(0, 0, 1080, 1920);
  SMUDGE.forEach(([X, Y, r]) => { const g = x.createRadialGradient(X, Y, 10, X, Y, r); g.addColorStop(0, "rgba(255,255,255,0.045)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(X - r, Y - r, r * 2, r * 2); });
  DUST.forEach(([X, Y, r, p]) => { x.fillStyle = `rgba(255,255,255,${0.05 + 0.08 * p})`; x.fillRect(X + Math.sin(t * 0.3 + p * 9) * 6, (Y + t * 8 * p) % 1920, r, r); });
  // wooden frame (top + bottom rails; sides off the safe zone are fine)
  x.fillStyle = WOOD; x.fillRect(0, 150, 1080, 40); x.fillStyle = WOOD2; x.fillRect(0, 186, 1080, 8);
  x.fillStyle = WOOD; x.fillRect(0, 1420, 1080, 46); x.fillStyle = WOOD2; x.fillRect(0, 1420, 1080, 8);
  // chalk pieces on the ledge
  x.fillStyle = CH; x.fillRect(640, 1398, 90, 22); x.fillStyle = PINK; x.fillRect(760, 1400, 70, 20);
}
// chalk text that writes on left to right from T (dur d); rough look = two passes with small offsets
function chalk(txt, X, Y, px, color, T, u, d = 0.35, align = "center", maxW = 860) {
  const k = sm(T - 0.05, T - 0.05 + d, u);
  if (k <= 0.01) return;
  x.save(); x.font = FONT(px); let w = x.measureText(txt).width; let s = 1; if (w > maxW) { s = maxW / w; w = maxW; }
  const X0 = align === "center" ? X - w / 2 : X;
  x.beginPath(); x.rect(X0 - 20, Y - px, (w + 40) * k, px * 2); x.clip();
  x.translate(X0, Y); x.scale(s, s); x.textAlign = "left"; x.textBaseline = "middle";
  x.fillStyle = color; x.globalAlpha = 0.55; x.fillText(txt, 2, 2); x.globalAlpha = 0.95; x.fillText(txt, 0, 0);
  x.restore();
}
function stroke(color, lw = 9) { x.strokeStyle = color; x.lineWidth = lw; x.lineCap = "round"; x.lineJoin = "round"; }
function arcDraw(X, Y, r, k, color, lw = 9) { if (k <= 0.01) return; x.save(); stroke(color, lw); x.globalAlpha = 0.9; x.beginPath(); x.arc(X, Y, r, -Math.PI / 2, -Math.PI / 2 + TAU * k); x.stroke(); x.restore(); }
function line(X1, Y1, X2, Y2, k, color, lw = 10) { if (k <= 0.01) return; x.save(); stroke(color, lw); x.beginPath(); x.moveTo(X1, Y1); x.lineTo(X1 + (X2 - X1) * k, Y1 + (Y2 - Y1) * k); x.stroke(); x.restore(); }
function xmark(X, Y, s, k, color = PINK) { line(X - s, Y - s, X + s, Y + s, sm(0, 0.5, k), color, 14); line(X + s, Y - s, X - s, Y + s, sm(0.5, 1, k), color, 14); }
function check(X, Y, s, k, color = GRN) { if (k <= 0.01) return; x.save(); stroke(color, 14); x.beginPath(); x.moveTo(X - s, Y); const k1 = sm(0, 0.4, k), k2 = sm(0.4, 1, k); x.lineTo(X - s + s * 0.7 * k1, Y + s * 0.7 * k1); if (k2 > 0) x.lineTo(X - s * 0.3 + s * 1.3 * k2, Y + s * 0.7 - s * 1.4 * k2); x.stroke(); x.restore(); }
function appear(T, u) { return back(T - 0.05, T + 0.25, u); }
function withPop(X, Y, k, fn) { if (k <= 0.01) return; x.save(); x.translate(X, Y); x.scale(k * 1.5, k * 1.5); x.globalAlpha *= cl(k * 3); fn(); x.restore(); }

// food sketches (centered at 0,0)
const pizza = () => { stroke(ORG); x.beginPath(); x.moveTo(-70, -60); x.lineTo(70, -60); x.lineTo(0, 80); x.closePath(); x.stroke(); stroke(PINK, 7); [[-25, -25], [20, -30], [0, 20]].forEach(([a, b]) => { x.beginPath(); x.arc(a, b, 12, 0, TAU); x.stroke(); }); };
const chips = () => { stroke(YEL, 7); [[-40, 0, 0.3], [0, -25, -0.4], [35, 10, 0.6], [-5, 30, 0.1]].forEach(([a, b, r]) => { x.save(); x.translate(a, b); x.rotate(r); x.beginPath(); x.ellipse(0, 0, 34, 22, 0, 0, TAU); x.stroke(); x.restore(); }); };
const soda = () => { stroke(PINK); x.strokeRect(-38, -75, 76, 150); line(-38, -45, 38, -45, 1, PINK, 6); line(-38, 45, 38, 45, 1, PINK, 6); line(10, -75, 25, -110, 1, CH, 6); };
const steak = () => { stroke(PINK); x.beginPath(); x.ellipse(0, 0, 70, 48, 0.2, 0, TAU); x.stroke(); stroke(CH, 6); x.beginPath(); x.ellipse(-15, -5, 18, 12, 0, 0, TAU); x.stroke(); };
const broccoli = () => { stroke(GRN); [[-25, -20], [0, -35], [25, -20], [0, -10]].forEach(([a, b]) => { x.beginPath(); x.arc(a, b, 22, 0, TAU); x.stroke(); }); line(0, 5, 0, 55, 1, GRN, 12); };
const beans = () => { stroke("#e7a77a", 7); for (let i = 0; i < 6; i++) { x.save(); x.translate((i % 3) * 34 - 34, Math.floor(i / 3) * 30 - 15); x.rotate(i); x.beginPath(); x.ellipse(0, 0, 16, 10, 0, 0, TAU); x.stroke(); x.restore(); } };
const rice = () => { x.fillStyle = CH; GRAIN.forEach(([a, b, r]) => { x.save(); x.translate(a * 50, b * 32); x.rotate(r); x.fillRect(-7, -3, 14, 6); x.restore(); }); };
const apple = () => { stroke(PINK); x.beginPath(); x.arc(-14, 5, 34, 0, TAU); x.stroke(); x.beginPath(); x.arc(14, 5, 34, 0, TAU); x.stroke(); line(0, -28, 6, -55, 1, WOOD, 8); stroke(GRN, 7); x.beginPath(); x.ellipse(22, -48, 16, 8, -0.5, 0, TAU); x.stroke(); };
function plate(X, Y, R, k) { arcDraw(X, Y, R, k, CH, 8); arcDraw(X, Y, R * 0.78, sm(0.3, 1, k), DIM, 5); }
function meter(X, Y, H, level, color, lab, a) {
  if (a <= 0.01) return;
  x.save(); x.globalAlpha *= a; stroke(CH, 7); x.strokeRect(X - 40, Y - H, 80, H);
  x.fillStyle = color; x.globalAlpha *= 0.85; x.fillRect(X - 30, Y - 10 - (H - 20) * level, 60, (H - 20) * level);
  x.restore(); chalk(lab, X, Y + 50, 40, color, 0, 1, 0.01);
}

function frame(t) {
  const { id, u } = sceneOf(t);
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, 1080, 1920);
  board(t);
  if (id === "s8") return cta(u);
  x.save(); const z = 1 + 0.045 * Math.max(0, u); x.translate(CX + Math.sin(t * 0.8) * 14, 760 + Math.cos(t * 0.6) * 10); x.scale(z, z); x.translate(-CX, -760);

  if (id === "s1") {
    const SX = at("s1", "sixteen"), N = at("s1", "not"), F = at("s1", "free");
    arcDraw(CX, 430, 110, sm(SX - 0.1, SX + 0.8, u), YEL, 14);
    chalk("16H", CX, 432, 80, YEL, SX, u);
    chalk("FAST", CX, 590, 50, DIM, SX + 0.2, u);
    chalk("THE EATING WINDOW", CX, 780, 82, CH, -LEAD, u, 0.5);
    chalk("IS NOT A", CX, 900, 100, CH, N - 0.15, u);
    chalk("FREE PASS", CX, 1040, 140, PINK, F, u, 0.3);
    line(180, 1120, 820, 1110, sm(F + 0.3, F + 0.6, u), PINK, 10);
  }
  if (id === "s2") {
    const P = at("s2", "pizza"), C = at("s2", "chips"), SO = at("s2", "soda"), TI = at("s2", "timer"), E = at("s2", "ends");
    arcDraw(250, 400, 80, 1, YEL, 12); chalk("16:00", 250, 402, 42, YEL, -1, u, 0.01);
    chalk("TIMER ENDS", 620, 400, 60, CH, TI - 0.2, u);
    check(840, 400, 30, sm(E - 0.1, E + 0.3, u), YEL);
    plate(CX, 800, 260, sm(-LEAD, 0.4, u));
    withPop(390, 710, appear(P, u), pizza);
    withPop(615, 720, appear(C, u), chips);
    withPop(CX, 935, appear(SO, u) * 0.8, soda);
    chalk("PIZZA + CHIPS + SODA", CX, 1140, 60, PINK, P, u, 0.9);
  }
  if (id === "s3") {
    const H = at("s3", "hungry"), NX = at("s3", "next"), HA = at("s3", "harder");
    plate(300, 560, 170, 1); xmark(300, 560, 90, sm(-0.1, 0.4, u));
    chalk("EMPTY FAST", 300, 790, 46, DIM, -0.1, u);
    meter(720, 800, 420, 0.15 + 0.8 * sm(H - 0.2, H + 0.6, u), PINK, "HUNGER", 1);
    chalk("HUNGRY AGAIN", CX, 1000, 92, PINK, H, u);
    chalk("NEXT FAST: HARDER", CX, 1130, 66, CH, NX, u);
    line(560, 1170, 860, 1165, sm(HA, HA + 0.3, u), PINK, 8);
  }
  if (id === "s4") {
    const B = at("s4", "build"), PR = at("s4", "protein"), V = at("s4", "vegetables");
    chalk("FIRST MEAL:", CX, 360, 90, GRN, B, u);
    plate(CX, 720, 260, sm(B, B + 0.5, u));
    withPop(400, 690, appear(PR, u), steak);
    withPop(610, 700, appear(V, u), broccoli);
    chalk("PROTEIN", 330, 1040, 64, PINK, PR, u);
    chalk("+ VEG", 680, 1040, 64, GRN, V, u);
    check(840, 360, 34, sm(V + 0.3, V + 0.7, u));
  }
  if (id === "s5") {
    const A = at("s5", "add"), F = at("s5", "fiber"), BE = at("s5", "beans"), R = at("s5", "rice"), FR = at("s5", "fruit");
    chalk("+ FIBER", 320, 360, 80, YEL, F, u);
    chalk("+ REAL CARBS", 650, 460, 70, YEL, at("s5", "real"), u);
    plate(CX, 780, 260, 1);
    withPop(390, 720, 0.8, steak); withPop(600, 720, 0.8, broccoli);
    withPop(355, 900, appear(BE, u), beans);
    withPop(CX, 925, appear(R, u), rice);
    withPop(655, 890, appear(FR, u), apple);
    chalk("BEANS  RICE  FRUIT", CX, 1120, 58, CH, BE, u, FR - BE + 0.3);
  }
  if (id === "s6") {
    const FU = at("s6", "full"), EA = at("s6", "easier");
    meter(260, 860, 420, 0.85 - 0.08 * sm(0, 2.5, u), GRN, "FULL", sm(-LEAD, 0.3, u));
    chalk("FULL LONGER", 620, 520, 80, GRN, FU, u, 0.35, "center", 560);
    chalk("NEXT FAST:", 620, 700, 70, CH, at("s6", "next"), u);
    chalk("EASIER", 620, 830, 100, GRN, EA, u);
    check(620, 980, 50, sm(EA + 0.2, EA + 0.6, u));
    chalk("CAN FEEL - EVERYONE IS DIFFERENT", CX, 1160, 34, DIM, EA, u, 0.5);
  }
  if (id === "s7") {
    const T1 = at("s7", "then");
    chalk("FAST WELL.", CX, 640, 130, ORG, -LEAD, u, 0.35);
    chalk("THEN EAT WELL.", CX, 830, 120, ORG, T1, u, 0.35);
    line(160, 920, 840, 912, sm(T1 + 0.3, T1 + 0.7, u), ORG, 10);
    chalk("GENERAL INFO, NOT MEDICAL ADVICE.", CX, 1110, 34, DIM, 0.2, u, 0.4);
  }
  x.restore();
}

// s8 brand card (same text as reels 2-6): DOWNLOAD / DOFAST, LINK IN BIO, disclaimer
function cta(u) {
  const [c1 = "DOWNLOAD", c2 = "DOFAST"] = BRAND.cta || [];
  const br = 1 + 0.015 * Math.sin(u * 3); x.translate(CX, 800); x.scale(br, br); x.translate(-CX, -800);
  chalk(c1, CX, 700, 120, CH, 0.05, u);
  const k2 = sm(0.25, 0.5, u);
  if (k2 > 0.01) { x.save(); x.font = FONT(170); const w = x.measureText(c2).width + 80; x.fillStyle = GRN; x.globalAlpha = 0.9; x.fillRect(CX - w / 2, 780, w * k2, 200); x.restore(); }
  chalk(c2, CX, 885, 170, BOARD, 0.3, u);
  if (BRAND.sub) chalk(BRAND.sub, CX, 1060, 60, YEL, 0.5, u);
  const G = at("s8", "general");
  chalk("GENERAL INFO, NOT MEDICAL ADVICE.", CX, 1170, 34, DIM, G, u, 0.4);
  chalk("HAVE A CONDITION? ASK A DOCTOR.", CX, 420, 34, DIM, G, u, 0.4);
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["window-chalk"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
