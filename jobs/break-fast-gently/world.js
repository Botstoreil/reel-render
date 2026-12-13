// break-fast-gently (DoFast 10 = plan topic 8: never break a long fast with a huge meal).
// STYLE: PAPER CUT-OUT COLLAGE - kraft paper board, food and props cut from coloured paper with a white rim and a
// drop shadow, labels on torn paper strips, a light stop-motion wobble (8 steps a second).
// Same voice (af_heart 1.2) and brand card text as reels 2-7. Time only from hf-seek.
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

const KRAFT = "#d6bd93", PAPER = "#fbf6ea", INK = "#1f1b18", RED = "#e2412f", GRN = "#2f9a57", VIO = "#6c4bd1";
const ORG = "#f08a24", YEL = "#f6c443", PINK = "#f19c9a", BROWN = "#9a5b2c", BUN = "#e0a24a", GREY = "#bfb8ad";
const CX = 480, TAU = Math.PI * 2;
const FONT = (px, w = 900) => `${w} ${px}px Inter, "Helvetica Neue", Arial, sans-serif`;
let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const FIB = Array.from({ length: 260 }, () => [rnd() * 1080, rnd() * 1920, 6 + rnd() * 22, rnd() * TAU, rnd()]);
const SPOT = Array.from({ length: 12 }, () => [rnd() * 1080, rnd() * 1800, 160 + rnd() * 260]);
const step = (t) => Math.floor(t * 8) / 8;               // stop-motion clock
const wob = (t, i) => Math.sin(step(t) * 9.7 + i * 4.3) * 0.018; // small rotation per prop

function kraft() {
  x.fillStyle = KRAFT; x.fillRect(0, 0, 1080, 1920);
  SPOT.forEach(([X, Y, r]) => { const g = x.createRadialGradient(X, Y, 10, X, Y, r); g.addColorStop(0, "rgba(255,240,210,0.18)"); g.addColorStop(1, "rgba(255,240,210,0)"); x.fillStyle = g; x.fillRect(X - r, Y - r, r * 2, r * 2); });
  x.lineWidth = 2; FIB.forEach(([X, Y, L, a, p]) => { x.strokeStyle = p > 0.5 ? "rgba(120,85,40,0.16)" : "rgba(255,250,235,0.22)"; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.cos(a) * L, Y + Math.sin(a) * L); x.stroke(); });
  const v = x.createRadialGradient(540, 860, 500, 540, 860, 1250); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(60,35,10,0.35)"); x.fillStyle = v; x.fillRect(0, 0, 1080, 1920);
}

// one cut-out piece: white paper rim + colour fill, with the drop shadow of a paper layer
function shadowOn() { x.shadowColor = "rgba(40,20,0,0.32)"; x.shadowOffsetX = 7; x.shadowOffsetY = 11; x.shadowBlur = 5; }
function shadowOff() { x.shadowColor = "rgba(0,0,0,0)"; x.shadowOffsetX = 0; x.shadowOffsetY = 0; x.shadowBlur = 0; }
function piece(path, color, rim = 8) { x.beginPath(); path(); x.lineJoin = "round"; x.lineWidth = rim * 2; x.strokeStyle = PAPER; shadowOn(); x.stroke(); shadowOff(); x.fillStyle = color; x.fill(); }
function flat(path, color) { x.beginPath(); path(); x.fillStyle = color; x.fill(); }
// place a prop at X,Y popping in with k (0..1+), wobbling with i
function cut(X, Y, k, i, t, fn, s = 1, rot = 0) {
  if (k <= 0.01) return;
  x.save(); x.translate(X, Y); x.rotate(rot + wob(t, i)); x.scale(k * s, k * s); x.globalAlpha *= cl(k * 3); fn(t); x.restore();
}
const pop = (T, u) => back(T - 0.05, T + 0.25, u);

// torn paper strip with a word on it
function label(txt, X, Y, px, bg, fg, T, u, t, rot = 0, maxW = 820) {
  const k = pop(T, u); if (k <= 0.01) return;
  x.save(); x.font = FONT(px); let w = x.measureText(txt).width; let s = 1; if (w + 60 > maxW) s = maxW / (w + 60);
  x.translate(X, Y); x.rotate(rot + wob(t, txt.length)); x.scale(s * k, s * k); x.globalAlpha *= cl(k * 3);
  const W2 = w / 2 + 30, H2 = px * 0.62;
  const n = Math.max(4, Math.round(W2 / 30)), j = (i, o) => Math.sin(i * 2.3 + txt.length * 1.7 + o) * 5;
  x.beginPath(); x.moveTo(-W2, -H2);
  for (let i = 1; i <= n; i++) x.lineTo(-W2 + (2 * W2 * i) / n, -H2 + j(i, 0));
  x.lineTo(W2 + j(1, 2), H2);
  for (let i = n - 1; i >= 0; i--) x.lineTo(-W2 + (2 * W2 * i) / n, H2 + j(i, 4));
  x.closePath(); shadowOn(); x.fillStyle = bg; x.fill(); shadowOff();
  x.fillStyle = fg; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(txt, 0, px * 0.04);
  x.restore();
}
const small = (txt, X, Y, T, u, t) => label(txt, X, Y, 34, PAPER, INK, T, u, t, 0, 860);

// props (centred on 0,0)
const plate = (R) => () => { piece(() => x.arc(0, 0, R, 0, TAU), "#ffffff", 6); flat(() => x.arc(0, 0, R * 0.74, 0, TAU), "#efe9df"); };
const burger = () => {
  piece(() => { x.ellipse(0, 40, 95, 26, 0, 0, TAU); }, BUN);
  piece(() => { x.rect(-98, 0, 196, 34); }, BROWN, 5);
  piece(() => { for (let i = 0; i < 7; i++) x.arc(-84 + i * 28, -4, 16, Math.PI, 0); }, "#6fbf4a", 4);
  piece(() => { x.rect(-90, -16, 180, 14); }, YEL, 4);
  piece(() => { x.ellipse(0, -30, 98, 60, 0, Math.PI, 0); x.closePath(); }, BUN);
  x.fillStyle = PAPER; [[-40, -60], [10, -70], [45, -52], [-10, -48]].forEach(([a, b]) => { x.beginPath(); x.ellipse(a, b, 6, 3, 0.3, 0, TAU); x.fill(); });
};
const pizza = () => { piece(() => { x.moveTo(-80, -70); x.lineTo(80, -70); x.lineTo(0, 90); x.closePath(); }, YEL); flat(() => x.rect(-84, -80, 168, 20), BUN); x.fillStyle = RED; [[-30, -30], [25, -35], [0, 20]].forEach(([a, b]) => { x.beginPath(); x.arc(a, b, 15, 0, TAU); x.fill(); }); };
const fries = () => { for (let i = 0; i < 6; i++) piece(() => x.rect(-58 + i * 20, -95 + (i % 2) * 18, 14, 90), YEL, 4); piece(() => { x.moveTo(-70, -20); x.lineTo(70, -20); x.lineTo(55, 80); x.lineTo(-55, 80); x.closePath(); }, RED); };
const chicken = () => { piece(() => x.ellipse(0, 0, 80, 52, -0.2, 0, TAU), "#c98a4b"); x.strokeStyle = "#7a4a22"; x.lineWidth = 7; for (let i = -1; i <= 1; i++) { x.beginPath(); x.moveTo(-45 + i * 30, -28); x.lineTo(-15 + i * 30, 30); x.stroke(); } };
const leaves = () => { [[-40, 0, 0.6], [0, -25, -0.3], [40, 5, 1.1], [5, 25, 0.2]].forEach(([a, b, r], i) => piece(() => x.ellipse(a, b, 44, 24, r, 0, TAU), i % 2 ? "#4fae4a" : "#7fcc55", 5)); };
const egg = () => { piece(() => x.ellipse(0, 0, 50, 38, 0.2, 0, TAU), "#ffffff", 4); flat(() => x.arc(4, 2, 18, 0, TAU), YEL); };
const tomato = () => { piece(() => x.arc(0, 0, 34, 0, TAU), RED, 5); flat(() => { for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; x.moveTo(0, -30); x.lineTo(Math.cos(a) * 16, -30 + Math.sin(a) * 10); } }, "#3f8f3a"); x.strokeStyle = "#3f8f3a"; x.lineWidth = 6; x.beginPath(); x.moveTo(0, -32); x.lineTo(0, -44); x.stroke(); };
const fork = () => { piece(() => { x.rect(-9, -10, 18, 170); for (let i = 0; i < 4; i++) x.rect(-24 + i * 13, -80, 8, 75); x.rect(-26, -14, 52, 14); }, GREY, 5); };
const stomach = () => { piece(() => { x.moveTo(-40, -150); x.bezierCurveTo(-10, -150, 10, -110, 40, -100); x.bezierCurveTo(170, -100, 190, 60, 120, 120); x.bezierCurveTo(60, 180, -60, 160, -80, 100); x.bezierCurveTo(-110, 40, -60, 0, -55, -50); x.bezierCurveTo(-52, -90, -70, -110, -40, -150); }, PINK); x.strokeStyle = "rgba(160,60,60,0.5)"; x.lineWidth = 6; x.beginPath(); x.arc(40, 30, 70, 2.3, 3.6); x.stroke(); };
const clock = (h) => () => { piece(() => x.arc(0, 0, 150, 0, TAU), "#ffffff", 7); x.fillStyle = INK; for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; x.beginPath(); x.arc(Math.cos(a) * 122, Math.sin(a) * 122, i % 3 ? 5 : 9, 0, TAU); x.fill(); }
  x.strokeStyle = INK; x.lineCap = "round"; x.lineWidth = 12; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -70); x.stroke();
  x.strokeStyle = VIO; x.lineWidth = 9; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.sin(h) * 108, -Math.cos(h) * 108); x.stroke(); x.fillStyle = INK; x.beginPath(); x.arc(0, 0, 12, 0, TAU); x.fill(); };
const calendar = (k) => () => {
  piece(() => x.rect(-170, -150, 340, 300), "#ffffff", 7); flat(() => x.rect(-170, -150, 340, 64), RED);
  x.fillStyle = PAPER; [-100, 100].forEach((a) => { x.beginPath(); x.arc(a, -150, 12, 0, TAU); x.fill(); });
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) { const X0 = -140 + c * 100, Y0 = -66 + r * 100; x.strokeStyle = "#d8d0c4"; x.lineWidth = 4; x.strokeRect(X0, Y0, 80, 80);
    const kk = sm(r * 3 + c, r * 3 + c + 1, k * 6); if (kk > 0) { x.strokeStyle = VIO; x.lineWidth = 9; x.lineCap = "round"; x.beginPath(); x.moveTo(X0 + 14, Y0 + 14); x.lineTo(X0 + 14 + 52 * kk, Y0 + 14 + 52 * kk); x.stroke(); } }
};
const clipboard = (k) => () => {
  piece(() => x.rect(-120, -170, 240, 340), BROWN, 6); flat(() => x.rect(-96, -130, 192, 280), "#ffffff"); flat(() => x.rect(-45, -186, 90, 40), GREY);
  const g = sm(0, 1, k); x.fillStyle = GRN; x.fillRect(-18 * g, -70, 36 * g, 110); x.fillRect(-55 * g, -33, 110 * g, 36);
  x.fillStyle = "#d8d0c4"; [70, 100, 125].forEach((y, i) => x.fillRect(-70, y, 140 - i * 30, 10));
};
const zz = (u) => () => { x.fillStyle = VIO; x.font = FONT(70); x.textAlign = "center"; x.textBaseline = "middle"; ["Z", "Z", "Z"].forEach((z, i) => { const a = cl(u * 2 - i * 0.5); x.globalAlpha = a; x.font = FONT(50 + i * 22); x.fillText(z, i * 60, -i * 70 - Math.sin(u * 3 + i) * 8); }); x.globalAlpha = 1; };

function frame(t) {
  const { id, u } = sceneOf(t);
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, 1080, 1920);
  kraft();
  if (id === "s8") return cta(u, t);
  x.save(); const z = 1 + 0.025 * Math.max(0, u); x.translate(CX + Math.sin(t * 0.8) * 12, 760 + Math.cos(t * 0.6) * 10); x.scale(z, z); x.translate(-CX, -760);

  if (id === "s1") {
    const E = at("s1", "ended"), B = at("s1", "break"), H = at("s1", "huge");
    cut(CX, 440, pop(-LEAD, u), 1, t, clock(TAU * sm(-LEAD, E + 0.3, u)), 0.9);
    label("FAST OVER", CX, 640, 64, INK, PAPER, E, u, t, -0.03);
    label("NEVER BREAK IT", CX, 790, 110, RED, PAPER, -LEAD, u, t, 0.02);
    label("WITH A", CX, 920, 70, PAPER, INK, B, u, t, -0.02);
    const fl = 1 + 0.12 * Math.exp(-Math.pow((u - H - 0.15) / 0.12, 2));
    label("HUGE MEAL", CX, 1070 , 150 * fl, RED, PAPER, H, u, t, -0.03, 860);
  }
  if (id === "s2") {
    const G = at("s2", "giant"), P = at("s2", "plate"), E = at("s2", "eaten"), TI = at("s2", "timer");
    label("GIANT PLATE", 420, 360, 90, RED, PAPER, G, u, t, -0.03, 640);
    const gs = 0.75 + 0.35 * sm(G, P + 0.4, u);
    cut(CX, 800, pop(-LEAD, u), 2, t, plate(300), gs);
    cut(CX - 110 * gs, 760, pop(G, u), 3, t, burger, gs * 0.95, -0.1);
    cut(CX + 120 * gs, 760, pop(G + 0.15, u), 4, t, pizza, gs, 0.3);
    cut(CX, 880, pop(P, u), 5, t, fries, gs * 0.9, 0.05);
    cut(CX + 10, 640, pop(P + 0.15, u), 6, t, burger, gs * 0.85, 0.12);
    const fu = u > E ? Math.abs(Math.sin((u - E) * 16)) : 0;
    cut(800, 900 - 140 * fu, pop(E, u), 7, t, fork, 1, 0.35);
    label("EATEN FAST", CX, 1110, 90, RED, PAPER, E, u, t, 0.02);
    cut(820, 380, pop(TI, u), 8, t, clock(0), 0.42);
  }
  if (id === "s3") {
    const HE = at("s3", "heavy"), BL = at("s3", "bloated"), SL = at("s3", "sleepy");
    const inf = 1 + 0.22 * sm(BL - 0.1, BL + 0.5, u) + 0.03 * Math.sin(step(t) * 12);
    cut(CX - 20, 580, pop(-LEAD, u), 1, t, stomach, inf);
    cut(760, 400, sm(SL - 0.1, SL + 0.1, u), 2, t, zz(u - SL));
    label("HEAVY", 330, 890, 90, RED, PAPER, HE, u, t, -0.04, 500);
    label("BLOATED", 600, 990, 90, RED, PAPER, BL, u, t, 0.03, 600);
    label("SLEEPY", 380, 1090, 90, RED, PAPER, SL, u, t, -0.02, 500);
  }
  if (id === "s4") {
    const M = at("s4", "moderate"), PR = at("s4", "protein"), V = at("s4", "vegetables"), F = at("s4", "first");
    label("MODERATE MEAL", CX, 360, 90, GRN, PAPER, M, u, t, -0.02);
    cut(CX, 690, pop(-LEAD, u), 1, t, plate(230));
    cut(CX - 70, 670, pop(PR, u), 2, t, chicken, 1, 0.1);
    cut(CX + 90, 630, pop(V, u), 3, t, leaves);
    cut(CX + 60, 770, pop(V + 0.15, u), 4, t, tomato);
    cut(CX - 80, 785, pop(PR + 0.2, u), 5, t, egg);
    label("PROTEIN + VEG", CX, 990, 96, GRN, PAPER, PR, u, t, 0.02);
    label("FIRST", CX, 1095, 70, VIO, PAPER, F, u, t, -0.03);
  }
  if (id === "s5") {
    const SL = at("s5", "slowly"), TI = at("s5", "time"), C = at("s5", "catch");
    label("EAT SLOWLY", CX, 360, 110, VIO, PAPER, SL, u, t, -0.02);
    cut(CX, 620, pop(-LEAD, u), 1, t, clock(0.6 + 0.9 * sm(-LEAD, 2.6, u)), 0.95);
    cut(CX - 20, 920, 1, 2, t, plate(120));
    cut(CX - 40, 910, 1, 3, t, leaves, 0.6);
    const lift = Math.sin(cl(u / 2.4) * Math.PI);
    cut(CX + 150, 940 - 70 * lift, pop(-LEAD, u), 4, t, fork, 0.8, 0.5);
    label("GIVE IT TIME", CX, 1100, 84, GRN, PAPER, TI, u, t, 0.02);
    void C;
  }
  if (id === "s6") {
    const MD = at("s6", "multi"), A = at("s6", "ask"), D = at("s6", "doctor");
    label("MULTI-DAY FAST?", CX, 360, 92, VIO, PAPER, -LEAD, u, t, -0.02);
    cut(300, 660, pop(0, u), 1, t, calendar(sm(MD - 0.3, MD + 0.7, u)), 0.85, -0.05);
    cut(700, 700, pop(A, u), 2, t, clipboard(sm(D - 0.1, D + 0.4, u)), 0.8, 0.06);
    label("ASK A DOCTOR", CX, 975, 100, GRN, PAPER, D - 0.1, u, t, 0.02);
    label("ESPECIALLY AFTER LONG FASTS", CX, 1080, 44, PAPER, INK, D + 0.3, u, t);
  }
  if (id === "s7") {
    const E = at("s7", "eat");
    label("BREAK IT GENTLY", CX, 640, 120, ORG, PAPER, -LEAD, u, t, -0.02);
    label("EAT SLOWLY", CX, 820, 120, ORG, PAPER, E, u, t, 0.02);
    small("GENERAL INFO, NOT MEDICAL ADVICE.", CX, 1110, 0.2, u, t);
  }
  x.restore();
}

// s8 brand card (same text as reels 2-7): DOWNLOAD / DOFAST, LINK IN BIO, disclaimer
function cta(u, t) {
  const [c1 = "DOWNLOAD", c2 = "DOFAST"] = BRAND.cta || [];
  const br = 1 + 0.015 * Math.sin(u * 3); x.save(); x.translate(CX, 800); x.scale(br, br); x.translate(-CX, -800);
  const G = at("s8", "general");
  small("HAVE A CONDITION? ASK A DOCTOR.", CX, 420, G, u, t);
  label(c1, CX, 690, 110, INK, PAPER, 0.05, u, t, -0.02);
  label(c2, CX, 880, 170, GRN, PAPER, 0.3, u, t, 0.02);
  if (BRAND.sub) label(BRAND.sub, CX, 1060, 64, YEL, INK, 0.5, u, t, -0.02);
  small("GENERAL INFO, NOT MEDICAL ADVICE.", CX, 1170, G, u, t);
  x.restore();
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["paper-cutout"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
