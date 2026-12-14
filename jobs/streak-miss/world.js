// streak-miss (DoFast 14 = plan topic 11: the streak that didn't break).
// STYLE: NEON SIGN ON A BRICK WALL - a dark brick wall at night, a neon "THIS WEEK" sign with 7 glass day tiles
// that light up one by one, neon-tube labels that buzz on. Red = the all-or-nothing mistake, green/violet = what
// to do, orange = rule. No app screens are drawn (Ofir 14.12): this is a generic week board, not DoFast UI.
// Same voice (af_heart 1.2) and brand card text as reels 2-12. Time only from hf-seek.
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
const sceneOf = (t) => { let id = IDS[0]; for (const k of IDS) if (t >= S[k][0]) id = k; return { id, u: t - S[id][0] - LEAD, d: S[id][1] }; };

const cv = document.getElementById("world");
const x = cv.getContext("2d");

const LINE = "#f4f6ff", INK = "#141821";
const RED = "#ff3b47", GRN = "#2ee88a", VIO = "#8f6bff", ORG = "#ff9f1c", YEL = "#ffd84a", GREY = "#59606e";
const CX = 480, TAU = Math.PI * 2;
const FONT = (px, w = 900) => `${w} ${px}px Inter, "Helvetica Neue", Arial, sans-serif`;

function rr(X, Y, w, h, r) {
  x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r);
  x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath();
}

// ---- brick wall ----
function bg(glow) {
  x.fillStyle = "#16121a"; x.fillRect(0, 0, 1080, 1920);
  const BW = 150, BH = 62;
  for (let r = 0; r < 32; r++) {
    const off = (r % 2) * BW / 2;
    for (let c = -1; c < 9; c++) {
      const X = c * BW + off, Y = r * BH;
      const n = Math.sin(r * 12.9898 + c * 78.233) * 43758.5453; const v = n - Math.floor(n);
      x.fillStyle = `rgb(${38 + v * 14},${26 + v * 8},${30 + v * 8})`;
      x.fillRect(X + 4, Y + 4, BW - 8, BH - 8);
    }
  }
  // the sign lights the wall around it
  const g = x.createRadialGradient(CX, 820, 60, CX, 820, 760);
  g.addColorStop(0, `rgba(${glow},0.30)`); g.addColorStop(1, "rgba(0,0,0,0)");
  x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
  const v = x.createLinearGradient(0, 0, 0, 1920);
  v.addColorStop(0, "rgba(0,0,0,0.55)"); v.addColorStop(0.35, "rgba(0,0,0,0)"); v.addColorStop(0.75, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,0.6)");
  x.fillStyle = v; x.fillRect(0, 0, 1080, 1920);
}

const flashScale = (u, T) => 1 + 0.14 * Math.exp(-Math.pow((u - T - 0.12) / 0.12, 2));
// neon tubes flicker on: 0 -> a few blinks -> 1
const buzz = (u, T) => { const p = (u - T) / 0.28; if (p <= 0) return 0; if (p >= 1) return 1; return [0.9, 0.2, 1, 0.4, 1][Math.floor(p * 5)]; };

// neon label: dark glass plate, glowing coloured text and rim
function neon(txt, X, Y, px, col, T, u, maxW = 780, solid = false) {
  const k = buzz(u, T); if (k <= 0.01) return;
  x.save(); x.font = FONT(px); const w = x.measureText(txt).width; const s = w + 80 > maxW ? maxW / (w + 80) : 1;
  x.translate(X, Y); x.scale(s, s);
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

// ---- the week board ----
const DAYS = ["M", "T", "W", "T", "F", "S", "S"];
const TW = 82, TG = 12, TH = 150, TY = 790;
const tileX = (i) => CX - (7 * TW + 6 * TG) / 2 + i * (TW + TG);
function frameBoard(a) {
  x.save(); x.globalAlpha *= a;
  x.fillStyle = "rgba(0,0,0,0.5)"; rr(tileX(0) - 40 + 10, TY - 150 + 14, 7 * TW + 6 * TG + 80, TH + 220, 28); x.fill();
  x.fillStyle = "#1c1a22"; rr(tileX(0) - 40, TY - 150, 7 * TW + 6 * TG + 80, TH + 220, 28); x.fill();
  x.strokeStyle = "#3a3644"; x.lineWidth = 6; rr(tileX(0) - 40, TY - 150, 7 * TW + 6 * TG + 80, TH + 220, 28); x.stroke();
  // wires to the wall
  x.strokeStyle = "#0b0a0e"; x.lineWidth = 5; x.beginPath(); x.moveTo(tileX(0), TY - 150); x.lineTo(tileX(0) - 30, TY - 400); x.moveTo(tileX(6) + TW, TY - 150); x.lineTo(tileX(6) + TW + 30, TY - 400); x.stroke();
  x.restore();
}
function header(a, col = VIO) {
  x.save(); x.globalAlpha *= a; x.font = FONT(52); x.textAlign = "center"; x.textBaseline = "middle";
  x.shadowColor = col; x.shadowBlur = 24; x.fillStyle = col; x.fillText("THIS WEEK", CX, TY - 82);
  x.shadowBlur = 0; x.globalAlpha *= 0.5; x.fillStyle = "#fff"; x.fillText("THIS WEEK", CX, TY - 82); x.restore();
}
// st: {col, lit 0..1, mark 'check'|'x'|null, mk 0..1, pop}
function tile(i, st) {
  const X = tileX(i), Y = TY;
  x.save(); const ga = x.globalAlpha;
  const p = st.pop || 1; x.translate(X + TW / 2, Y + TH / 2); x.scale(p, p); x.translate(-X - TW / 2, -Y - TH / 2);
  x.fillStyle = "#0e0d12"; rr(X, Y, TW, TH, 16); x.fill();
  if (st.lit > 0.01) {
    x.globalAlpha = ga * st.lit; x.shadowColor = st.col; x.shadowBlur = 40;
    x.fillStyle = st.col; rr(X + 6, Y + 6, TW - 12, TH - 12, 12); x.fill(); x.shadowBlur = 0;
    const g = x.createLinearGradient(0, Y, 0, Y + TH); g.addColorStop(0, "rgba(255,255,255,0.35)"); g.addColorStop(0.5, "rgba(255,255,255,0)");
    x.fillStyle = g; rr(X + 6, Y + 6, TW - 12, TH - 12, 12); x.fill(); x.globalAlpha = ga;
  }
  x.strokeStyle = st.lit > 0.5 ? st.col : "#3a3644"; x.lineWidth = 4; rr(X, Y, TW, TH, 16); x.stroke();
  x.fillStyle = st.lit > 0.5 ? INK : "#8a8f9c"; x.font = FONT(46); x.textAlign = "center"; x.textBaseline = "middle";
  x.fillText(DAYS[i], X + TW / 2, Y + 42);
  if (st.mark && st.mk > 0.01) {
    const cx0 = X + TW / 2, cy0 = Y + 105; x.lineCap = "round"; x.lineJoin = "round";
    if (st.mark === "check") {
      x.strokeStyle = INK; x.lineWidth = 9; const a = cl(st.mk * 2), b = cl(st.mk * 2 - 1);
      x.beginPath(); x.moveTo(cx0 - 20, cy0); x.lineTo(cx0 - 20 + 14 * a, cy0 + 14 * a);
      if (b > 0) x.lineTo(cx0 - 6 + 28 * b, cy0 + 14 - 34 * b); x.stroke();
    } else if (st.mark === "x") {
      x.strokeStyle = INK; x.lineWidth = 9; const a = cl(st.mk * 2), b = cl(st.mk * 2 - 1);
      x.beginPath(); x.moveTo(cx0 - 18, cy0 - 18); x.lineTo(cx0 - 18 + 36 * a, cy0 - 18 + 36 * a); x.stroke();
      if (b > 0) { x.beginPath(); x.moveTo(cx0 + 18, cy0 - 18); x.lineTo(cx0 + 18 - 36 * b, cy0 - 18 + 36 * b); x.stroke(); }
    } else if (st.mark === "dot") {
      x.globalAlpha = ga * st.mk; x.fillStyle = "#8a8f9c"; x.beginPath(); x.arc(cx0, cy0, 10, 0, TAU); x.fill(); x.globalAlpha = ga;
    }
  }
  x.restore();
}
const popAt = (u, T) => 1 + 0.18 * Math.exp(-Math.pow((u - T - 0.1) / 0.1, 2));

// per scene: what each of the 7 tiles shows
function tiles(id, u) {
  const out = [];
  for (let i = 0; i < 7; i++) out.push({ col: GRN, lit: 0, mark: null, mk: 0, pop: 1 });
  if (id === "s1" || id === "s2" || id === "s3") {
    for (let i = 0; i < 3; i++) { const T = -LEAD + 0.12 + i * 0.14; out[i].lit = id === "s1" ? sm(T, T + 0.1, u) : 1; out[i].pop = id === "s1" ? popAt(u, T) : 1; }
    const D = id === "s1" ? at("s1", "day") : -9;
    out[3] = { col: RED, lit: id === "s1" ? sm(D, D + 0.1, u) : 1, mark: "x", mk: id === "s1" ? sm(D + 0.05, D + 0.35, u) : 1, pop: id === "s1" ? popAt(u, D) : 1 };
    if (id === "s2") {
      // the whole week turns red: "ruined"
      const R = at("s2", "ruined");
      for (let i = 0; i < 7; i++) if (i !== 3) { const T = R - 0.35 + Math.abs(i - 3) * 0.06; const k = sm(T, T + 0.1, u); if (k > 0) { out[i] = { col: RED, lit: Math.max(out[i].lit, k), mark: "x", mk: sm(T + 0.05, T + 0.3, u), pop: popAt(u, T) }; } }
    }
    if (id === "s3") {
      for (let i = 0; i < 7; i++) out[i] = { col: RED, lit: 1, mark: "x", mk: 1, pop: 1 };
      const Q = at("s3", "quit");
      for (let i = 0; i < 7; i++) { const T = Q + i * 0.07; const f = u < T ? 1 : (u < T + 0.12 ? (Math.floor((u - T) * 40) % 2 ? 0.3 : 1) : 0); out[i].lit = f; out[i].mk = f; }
    }
  } else if (id === "s4" || id === "s5" || id === "s6" || id === "s7") {
    const E = id === "s4" ? at("s4", "easy") : -9;
    for (let i = 0; i < 3; i++) { const T = E + 0.25 + i * 0.16; out[i].lit = sm(T, T + 0.1, u); out[i].pop = popAt(u, T); out[i].col = i % 2 ? VIO : GRN; }
    if (id !== "s4") {
      out[3] = { col: GREY, lit: 0, mark: "dot", mk: id === "s5" ? sm(0, 0.25, u) : 1, pop: 1 };
      const N = id === "s5" ? at("s5", "next") : -9;
      out[4] = { col: GRN, lit: sm(N, N + 0.1, u), mark: null, mk: 0, pop: popAt(u, N) };
    }
    if (id === "s6" || id === "s7") {
      const TK = id === "s6" ? at("s6", "tick") : -9, F = id === "s6" ? at("s6", "fill") : -9;
      [0, 1, 2, 4].forEach((i, j) => { out[i].mark = "check"; out[i].mk = sm(TK + j * 0.14, TK + j * 0.14 + 0.25, u); });
      [5, 6].forEach((i, j) => { const T = F - 0.1 + j * 0.2; out[i] = { col: j ? VIO : GRN, lit: sm(T, T + 0.1, u), mark: "check", mk: sm(T + 0.1, T + 0.35, u), pop: popAt(u, T) }; });
    }
  }
  return out;
}

// ---- props ----
function snack(X, Y, k, rot) {
  if (k <= 0.01) return;
  x.save(); x.translate(X, Y); x.rotate(rot); x.globalAlpha *= cl(k * 3);
  x.shadowColor = "rgba(0,0,0,0.6)"; x.shadowBlur = 20;
  x.fillStyle = "#c98a4b"; x.beginPath(); x.arc(0, 0, 56, 0, TAU); x.fill(); x.shadowBlur = 0;
  x.strokeStyle = "#8d5a2b"; x.lineWidth = 5; x.stroke();
  x.fillStyle = "#3b2416"; [[-22, -18], [18, -26], [26, 14], [-14, 22], [0, 0], [-34, 6]].forEach(([a, b]) => { x.beginPath(); x.arc(a, b, 8, 0, TAU); x.fill(); });
  x.fillStyle = "#16121a"; x.beginPath(); x.arc(46, -30, 22, 0, TAU); x.fill(); // bite
  x.restore();
}
// "easy window": a clock face with a soft violet slice that settles small and steady (no hours shown)
function dial(X, Y, R, k, sweep) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= cl(k * 2); x.translate(X, Y); x.scale(k, k);
  x.fillStyle = "#0e0d12"; x.beginPath(); x.arc(0, 0, R, 0, TAU); x.fill();
  x.shadowColor = VIO; x.shadowBlur = 24; x.strokeStyle = VIO; x.lineWidth = 8; x.stroke(); x.shadowBlur = 0;
  x.fillStyle = "rgba(143,107,255,0.55)"; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, R - 14, -Math.PI / 2, -Math.PI / 2 + TAU * sweep); x.closePath(); x.fill();
  x.strokeStyle = LINE; x.lineWidth = 6; x.lineCap = "round";
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12; x.beginPath(); x.moveTo(Math.cos(a) * (R - 10), Math.sin(a) * (R - 10)); x.lineTo(Math.cos(a) * (R - 24), Math.sin(a) * (R - 24)); x.stroke(); }
  x.restore();
}
// a glowing chain line under the lit tiles: it carries on past the grey day
function chain(k, upto) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; x.shadowColor = GRN; x.shadowBlur = 20; x.strokeStyle = GRN; x.lineWidth = 8; x.lineCap = "round";
  x.setLineDash([24, 16]);
  x.beginPath(); x.moveTo(tileX(0) + TW / 2, TY + TH + 34); x.lineTo(tileX(0) + TW / 2 + (tileX(upto) - tileX(0)) * k, TY + TH + 34); x.stroke();
  x.restore();
}

function frame(t) {
  const { id, u } = sceneOf(t);
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, 1080, 1920);
  const wrong = id === "s1" || id === "s2" || id === "s3";
  bg(wrong ? "255,59,71" : id === "s7" || id === "s8" ? "255,159,28" : "46,232,138");
  if (id === "s8") return cta(u);
  x.save(); const z = 1 + 0.016 * Math.max(0, u); x.translate(CX, 820); x.scale(z, z); x.translate(-CX, -820);

  const enter = id === "s1" ? sm(-LEAD - 0.1, 0.25, u) : 1;
  let dim = id === "s7" ? 0.25 * (1 - sm(-LEAD, 0.35, u)) : 1;
  if (id === "s3") dim = 1 - 0.65 * sm(at("s3", "gone") - 0.2, at("s3", "gone") + 0.2, u);
  x.save(); x.globalAlpha = enter * dim; x.translate(0, (1 - enter) * 300);
  frameBoard(1); header(id === "s3" ? 1 - sm(at("s3", "quit"), at("s3", "quit") + 0.4, u) : 1, wrong ? RED : VIO);
  tiles(id, u).forEach((st, i) => tile(i, st));
  x.restore();

  if (id === "s1") {
    const NV = at("s1", "never"), ZR = at("s1", "zero");
    note("MISSED A FASTING DAY?", CX, 290, -LEAD, u, YEL, 44);
    x.save(); const f1 = flashScale(u, NV); x.translate(CX, 430); x.scale(f1, f1); x.translate(-CX, -430);
    neon("NEVER START OVER", CX, 430, 84, RED, Math.min(NV, 0.6), u, 820, true); x.restore();
    x.save(); const f2 = flashScale(u, ZR); x.translate(CX, 1110); x.scale(f2, f2); x.translate(-CX, -1110);
    neon("FROM ZERO", CX, 1110, 96, RED, Math.min(ZR, 1.0), u); x.restore();
  }
  if (id === "s2") {
    const SN = at("s2", "snack"), R = at("s2", "ruined");
    const fall = sm(SN - 0.35, SN + 0.05, u);
    snack(tileX(3) + TW / 2 + 40, 300 + fall * 530, fall, fall * 2.2);
    neon("ONE LATE SNACK", CX, 1110, 84, YEL, Math.min(SN, 0.3), u);
    x.save(); const f = flashScale(u, R); x.translate(CX, 450); x.scale(f, f); x.translate(-CX, -450);
    neon("WHOLE WEEK RUINED?", CX, 450, 76, RED, R - 0.05, u, 820, true); x.restore();
  }
  if (id === "s3") {
    const Q = at("s3", "quit"), G = at("s3", "gone");
    neon("YOU QUIT", CX, 450, 110, RED, Q - 0.05, u, 820, true);
    x.save(); const f = flashScale(u, G); x.translate(CX, 1110); x.scale(f, f); x.translate(-CX, -1110);
    neon("HABIT GONE", CX, 1110, 90, LINE, G - 0.05, u); x.restore();
  }
  if (id === "s4") {
    const E = at("s4", "easy"), K = at("s4", "keep");
    note("THE RIGHT WAY", CX, 285, -LEAD, u, GRN, 40);
    dial(CX, 1110, 95, sm(-LEAD, 0.3, u), 0.18 + 0.17 * sm(0, E + 0.3, u));
    neon("EASY WINDOW", CX, 405, 88, VIO, E - 0.05, u, 820, true);
    neon("YOU CAN KEEP", CX, 545, 68, GRN, K - 0.1, u);
  }
  if (id === "s5") {
    const P = at("s5", "pick"), N = at("s5", "next");
    note("MISSED A DAY?", CX, 300, -LEAD, u, "#c3c8d4", 48);
    neon("PICK IT UP", CX, 450, 100, GRN, P - 0.05, u, 820, true);
    x.save(); const f = flashScale(u, N); x.translate(CX, 1110); x.scale(f, f); x.translate(-CX, -1110);
    neon("THE NEXT DAY", CX, 1110, 84, GRN, N - 0.05, u); x.restore();
  }
  if (id === "s6") {
    const TK = at("s6", "tick"), F = at("s6", "fill");
    chain(sm(F, F + 0.6, u), 6);
    neon("TICK EVERY DAY", CX, 450, 92, GRN, TK - 0.05, u, 820, true);
    x.save(); const f = flashScale(u, F); x.translate(CX, 1110); x.scale(f, f); x.translate(-CX, -1110);
    neon("WATCH IT FILL UP", CX, 1110, 80, VIO, F - 0.1, u); x.restore();
  }
  if (id === "s7") {
    const RS = at("s7", "reset"), KG = at("s7", "keep");
    neon("ONE MISS IS", CX, 440, 104, ORG, -LEAD, u, 820, true);
    neon("NOT A RESET.", CX, 590, 104, ORG, Math.min(RS - 0.1, 0.6), u, 820, true);
    neon("JUST KEEP", CX, 830, 104, ORG, KG - 0.25, u, 820, true);
    neon("GOING.", CX, 980, 104, ORG, KG - 0.05, u, 820, true);
  }
  x.restore();
}

// s8 brand card (same text as reels 2-12): DOWNLOAD / DOFAST, LINK IN BIO, disclaimer
function cta(u) {
  const [c1 = "DOWNLOAD", c2 = "DOFAST"] = BRAND.cta || [];
  const br = 1 + 0.015 * Math.sin(u * 3); x.save(); x.translate(CX, 800); x.scale(br, br); x.translate(-CX, -800);
  const G = at("s8", "general");
  note("HAVE A CONDITION? ASK A DOCTOR.", CX, 420, Math.min(G, 0.6), u, LINE, 34);
  neon(c1, CX, 690, 104, LINE, 0.0, u);
  neon(c2, CX, 880, 160, GRN, 0.2, u, 820, true);
  if (BRAND.sub) neon(BRAND.sub, CX, 1060, 62, YEL, 0.45, u);
  note("GENERAL INFO, NOT MEDICAL ADVICE.", CX, 1170, G, u, LINE, 32);
  x.restore();
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["clipboard"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
