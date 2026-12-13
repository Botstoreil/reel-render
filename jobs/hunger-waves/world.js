// hunger-waves (DoFast 06, plan topic 4: hunger comes in waves).
// STYLE: KINETIC TYPE - dark page, huge heavy words slamming in on their spoken word, one live "hunger wave" line,
// no props. Same voice (af_heart) and same brand card text. Time only from hf-seek.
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

// ===================== STYLE KIT: KINETIC TYPE =====================
const BG = "#0c0e14", INK = "#f4f1ea", DIM = "#6f7686";
const GREEN = "#2fe08f", AMBER = "#ffb020", RED = "#ff4b5c", BLUE = "#4ea8ff", ORANGE = "#ff7a00", VIOLET = "#8a72ff";
const CX = 500, TAU = Math.PI * 2;
const FONT = (px, w = 900) => `${w} ${px}px Inter, "Helvetica Neue", Arial, sans-serif`;

function rr(X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
function text(txt, X, Y, px, color = INK, w = 900, align = "center") {
  x.save(); x.font = FONT(px, w); x.textAlign = align; x.textBaseline = "middle"; x.fillStyle = color; x.fillText(txt, X, Y); x.restore();
}
// background: dark page with three faint drifting sine waves (the motif)
function page(t) {
  x.fillStyle = BG; x.fillRect(0, 0, 1080, 1920);
  const gr = x.createRadialGradient(CX, 820, 60, CX, 820, 1100);
  gr.addColorStop(0, "rgba(138,114,255,0.10)"); gr.addColorStop(1, "rgba(0,0,0,0)");
  x.fillStyle = gr; x.fillRect(0, 0, 1080, 1920);
  x.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    x.strokeStyle = `rgba(244,241,234,${0.05 - i * 0.012})`;
    x.beginPath();
    for (let X = -20; X <= 1100; X += 20) {
      const Y = 1560 + i * 70 + Math.sin(X / 170 + t * (1.2 + i * 0.3) + i) * (40 - i * 8);
      X === -20 ? x.moveTo(X, Y) : x.lineTo(X, Y);
    }
    x.stroke();
  }
}
// one word that slams in at time T: overshoot scale, slight drop, optional color flash
function slam(txt, X, Y, px, color, T, u, align = "left") {
  const k = back(T - 0.04, T + 0.22, u);
  if (k <= 0.005) return;
  const o = cl(sm(T - 0.04, T + 0.08, u));
  x.save(); x.globalAlpha *= o;
  x.font = FONT(px); x.textAlign = align; x.textBaseline = "middle";
  const w = x.measureText(txt).width, ox = align === "left" ? X + w / 2 : X;
  const s = lerp(1.6, 1, k);
  x.translate(ox, Y + (1 - k) * -30); x.scale(s, s);
  const fk = flash(u, T + 0.08);
  x.fillStyle = fk > 0.4 ? "#ffffff" : color;
  x.textAlign = "center"; x.fillText(txt, 0, 0);
  x.restore();
}
// a row of [word, T, color] parts, centered, auto-fit to maxW; returns row height
function row(parts, cy, u, maxPx = 150, maxW = 800, marker = null) {
  x.save(); x.font = FONT(100);
  const sp = x.measureText(" ").width;
  const w100 = parts.reduce((s, [p]) => s + x.measureText(p).width, 0) + sp * (parts.length - 1);
  const px = Math.min(maxPx, (maxW / w100) * 100);
  x.font = FONT(px);
  const spx = x.measureText(" ").width;
  const full = parts.reduce((s, [p]) => s + x.measureText(p).width, 0) + spx * (parts.length - 1);
  x.restore();
  if (marker) { // color block behind the row, wipes in at marker.T
    const k = sm(marker.T, marker.T + 0.25, u);
    if (k > 0.01) { x.save(); rr(CX - full / 2 - 22, cy - px * 0.6, (full + 44) * k, px * 1.2, 16); x.fillStyle = marker.color; x.fill(); x.restore(); }
  }
  let X = CX - full / 2;
  for (const [p, T, color] of parts) {
    x.save(); x.font = FONT(px); const w = x.measureText(p).width; x.restore();
    slam(p, X, cy, px, color, T, u, "left");
    X += w + spx;
  }
  return px;
}
function chip(txt, X, Y, color, a, px = 46, fg = BG) {
  if (a <= 0.01) return;
  x.save(); x.font = FONT(px); const w = x.measureText(txt).width + px * 1.3, h = px * 1.6;
  const s = back(0, 1, a);
  x.translate(X, Y); x.scale(s, s); x.globalAlpha = cl(a * 2);
  rr(-w / 2, -h / 2, w, h, h / 2); x.fillStyle = color; x.fill();
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = fg; x.fillText(txt, 0, 3);
  x.restore();
}
// hunger wave graph: drawn left->right up to progress p (0..1); returns the head point
function waveGraph(X0, Y0, w, h, p, color, u) {
  const f = (k) => Y0 - h * Math.exp(-Math.pow((k - 0.45) / 0.17, 2)) - 6 * Math.sin(k * 18 + u * 2);
  x.save(); x.lineWidth = 12; x.lineCap = "round"; x.lineJoin = "round"; x.strokeStyle = color;
  x.shadowColor = color; x.shadowBlur = 24;
  x.beginPath();
  const n = 80; let hx = X0, hy = f(0);
  for (let i = 0; i <= n; i++) { const k = (i / n) * p; hx = X0 + w * k; hy = f(k); i ? x.lineTo(hx, hy) : x.moveTo(hx, hy); }
  x.stroke(); x.restore();
  // baseline
  x.save(); x.strokeStyle = "rgba(244,241,234,0.18)"; x.lineWidth = 3; x.setLineDash([14, 14]);
  x.beginPath(); x.moveTo(X0, Y0); x.lineTo(X0 + w, Y0); x.stroke(); x.restore();
  if (p > 0.01) { x.save(); x.beginPath(); x.arc(hx, hy, 18, 0, TAU); x.fillStyle = "#fff"; x.fill(); x.restore(); }
  return { peak: [X0 + w * 0.45, f(0.45)], end: [X0 + w, f(1)] };
}
function crossOut(X1, Y1, X2, Y2, k, color = RED) {
  if (k <= 0.01) return;
  x.save(); x.strokeStyle = color; x.lineWidth = 16; x.lineCap = "round";
  x.beginPath(); x.moveTo(X1, Y1); x.lineTo(lerp(X1, X2, k), lerp(Y1, Y2, k)); x.stroke(); x.restore();
}

function frame(t) {
  const { id, u } = sceneOf(t);
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, 1080, 1920);
  page(t);
  if (id === "s8") return cta(u);
  // whole scene drifts in slightly (push-in) and enters from below
  const enter = 1 - sm(-LEAD, 0.22 - LEAD, u);
  const z = 1 + 0.02 * u;
  x.save(); x.translate(CX, 800); x.scale(z, z); x.translate(-CX, -800 + enter * 90); x.globalAlpha = 1 - enter * 0.8;

  if (id === "s1") {
    // title on screen from the first frame
    const tk = sm(-0.1, 0.25, u);
    x.save(); x.globalAlpha *= tk;
    row([["HUNGER", 0, INK], ["COMES", 0, INK]], 420, 1, 150);
    row([["IN", 0, BG], ["WAVES", 0, BG]], 590, 1, 160, 700, { T: -0.2, color: ORANGE });
    x.restore();
    const fk = flash(u, at("s1", "waves"));
    if (fk > 0) { x.save(); x.globalAlpha = fk * 0.35; x.fillStyle = ORANGE; x.fillRect(0, 500, 1080, 180); x.restore(); }
    row([["STARVING", at("s1", "starving"), RED]], 860, u, 170);
    row([["AT", at("s1", "at"), INK], ["NOON?", at("s1", "noon"), AMBER]], 1040, u, 140, 620);
  }
  if (id === "s2") {
    const KE = at("s2", "keep"), RI = at("s2", "rising"), DA = at("s2", "day"), PE = at("s2", "peaks"), PA = at("s2", "passes");
    row([["IT", 0, DIM], ["DOESN'T", at("s2", "doesn't"), DIM], ["KEEP", KE, DIM]], 360, u, 90, 640);
    row([["RISING", RI, RED], ["ALL", at("s2", "all"), INK], ["DAY", DA, INK]], 490, u, 120);
    // the wrong idea: a straight ramp, crossed out
    const rk = sm(RI - 0.1, DA + 0.1, u), ra = 1 - sm(PE - 0.3, PE, u);
    if (ra > 0.01) {
      x.save(); x.globalAlpha = ra; x.strokeStyle = RED; x.lineWidth = 12; x.lineCap = "round"; x.setLineDash([24, 18]);
      x.beginPath(); x.moveTo(150, 1120); x.lineTo(lerp(150, 850, rk), lerp(1120, 640, rk)); x.stroke(); x.restore();
      x.save(); x.globalAlpha = ra; crossOut(380, 720, 620, 1040, sm(DA, DA + 0.2, u)); crossOut(620, 720, 380, 1040, sm(DA + 0.08, DA + 0.28, u)); x.restore();
    }
    // the truth: a wave that peaks and passes
    const wp = sm(PE - 0.45, PA + 0.35, u), wa = sm(PE - 0.45, PE - 0.2, u);
    if (wa > 0.01) {
      x.save(); x.globalAlpha = wa;
      const g = waveGraph(130, 1120, 760, 420, wp, GREEN, u);
      chip("PEAKS", g.peak[0], g.peak[1] - 80, AMBER, sm(PE, PE + 0.25, u), 50);
      chip("PASSES", 760, 1010, GREEN, sm(PA, PA + 0.25, u), 50);
      x.restore();
    }
  }
  if (id === "s3") {
    const HA = at("s3", "habit"), LU = at("s3", "lunch"), NO = at("s3", "noon");
    row([["A", at("s3", "a"), DIM], ["LOT", at("s3", "lot"), DIM], ["OF", at("s3", "of"), DIM], ["IT", at("s3", "it"), DIM], ["IS", at("s3", "is"), DIM]], 360, u, 80, 600);
    row([["HABIT", HA, AMBER]], 520, u, 230);
    row([["YOUR", at("s3", "your"), INK], ["BODY", at("s3", "body"), INK], ["EXPECTS", at("s3", "expects"), INK]], 730, u, 100);
    // a big clock face that ticks to 12:00 on "noon"
    const ck = back(LU - 0.15, LU + 0.15, u);
    if (ck > 0.01) {
      x.save(); x.translate(CX, 980); x.scale(ck, ck);
      x.strokeStyle = INK; x.lineWidth = 12; x.beginPath(); x.arc(0, 0, 150, 0, TAU); x.stroke();
      for (let i = 0; i < 12; i++) { const an = (i / 12) * TAU; x.beginPath(); x.moveTo(Math.sin(an) * 122, -Math.cos(an) * 122); x.lineTo(Math.sin(an) * 138, -Math.cos(an) * 138); x.stroke(); }
      const hk = sm(LU, NO + 0.1, u);
      x.lineCap = "round";
      x.strokeStyle = AMBER; x.lineWidth = 14; x.beginPath(); x.moveTo(0, 0); const ha = lerp(-1.2, 0, hk); x.lineTo(Math.sin(ha) * 80, -Math.cos(ha) * 80); x.stroke();
      x.strokeStyle = INK; x.lineWidth = 10; x.beginPath(); x.moveTo(0, 0); const ma = lerp(-2.6, 0, hk); x.lineTo(Math.sin(ma) * 118, -Math.cos(ma) * 118); x.stroke();
      x.restore();
      chip("LUNCH?", CX + 240, 880, AMBER, sm(NO - 0.05, NO + 0.2, u), 48);
    }
  }
  if (id === "s4") {
    const WV = at("s4", "wave");
    row([["RIDE", at("s4", "ride"), INK], ["OUT", at("s4", "out"), INK]], 380, u, 130);
    row([["THE", WV - 0.15, BG], ["WAVE", WV, BG]], 540, u, 140, 600, { T: WV - 0.1, color: GREEN });
    const items = [["WATER", at("s4", "water"), BLUE], ["BLACK COFFEE", at("s4", "black"), INK], ["PLAIN TEA", at("s4", "plain"), AMBER]];
    items.forEach(([w, T, c], i) => {
      const Y = 760 + i * 150, k = sm(T - 0.1, T + 0.15, u);
      if (k > 0.01) { x.save(); x.globalAlpha = k; x.fillStyle = GREEN; x.beginPath(); x.arc(180 - (1 - k) * 60, Y, 20, 0, TAU); x.fill(); x.restore(); }
      slam(w, 230, Y, 80, c, T, u, "left");
    });
  }
  if (id === "s5") {
    const WA = at("s5", "walk"), BU = at("s5", "busy");
    row([["TAKE", at("s5", "take"), DIM], ["A", at("s5", "a"), DIM]], 380, u, 90, 400);
    // SHORT WALK strides across: the row steps forward in beats
    const step = Math.floor(cl(u - WA, 0, 0.9) / 0.15) * 13;
    x.save(); x.translate(-40 + step, 0);
    row([["SHORT", at("s5", "short"), INK], ["WALK", WA, GREEN]], 560, u, 170, 760);
    x.restore();
    // footprints walking under it
    for (let i = 0; i < 6; i++) {
      const T = WA + i * 0.1, k = sm(T, T + 0.08, u) * (1 - sm(T + 0.7, T + 0.9, u));
      if (k > 0.01) { x.save(); x.globalAlpha = k; x.fillStyle = GREEN; x.beginPath(); x.ellipse(220 + i * 120, 700 + (i % 2) * 40, 22, 34, 0.2, 0, TAU); x.fill(); x.restore(); }
    }
    row([["KEEP", at("s5", "keep"), INK], ["YOUR", at("s5", "your"), INK], ["HANDS", at("s5", "hands"), INK]], 880, u, 110);
    // BUSY shakes
    const sh = u > BU ? Math.sin(u * 60) * 9 * (1 - sm(BU + 0.6, BU + 1.2, u) * 0.6) : 0;
    x.save(); x.translate(sh, Math.cos(u * 47) * sh * 0.5); x.rotate(sh * 0.004);
    row([["BUSY", BU, AMBER]], 1060, u, 200);
    x.restore();
  }
  if (id === "s6") {
    const FI = at("s6", "first"), HD = at("s6", "hardest");
    row([["FOR", at("s6", "for"), DIM], ["MANY", at("s6", "many"), DIM], ["PEOPLE", at("s6", "people"), DIM]], 400, u, 90, 700);
    row([["THE", at("s6", "the"), INK], ["FIRST", FI, INK], ["DAYS", at("s6", "days"), INK]], 600, u, 150);
    row([["ARE", at("s6", "are"), INK], ["THE", at("s6", "the", 2), INK]], 790, u, 110, 500);
    row([["HARDEST", HD, RED]], 990, u, 200);
  }
  if (id === "s7") {
    const WV = at("s7", "wave"), WL = at("s7", "wall"), PS = at("s7", "pass");
    row([["HUNGER", 0, INK], ["IS", at("s7", "is"), INK]], 320, u, 100, 600);
    row([["A", WV - 0.08, ORANGE], ["WAVE,", WV, ORANGE]], 490, u, 200, 760);
    row([["NOT", at("s7", "not"), ORANGE], ["A", WL - 0.08, ORANGE], ["WALL.", WL, ORANGE]], 700, u, 180);
    const wa = sm(WV - 0.1, WV + 0.3, u);
    if (wa > 0.01) { x.save(); x.globalAlpha = wa; waveGraph(160, 990, 680, 140, sm(WV, PS + 0.3, u), ORANGE, u); x.restore(); }
    chip("LET IT PASS", CX, 1130, GREEN, sm(at("s7", "let") - 0.05, at("s7", "let") + 0.25, u), 60);
  }
  x.restore();
}

// s8 brand card in the same kinetic style: DOWNLOAD / DOFAST block, LINK IN BIO, disclaimer
function cta(u) {
  const [c1 = "DOWNLOAD", c2 = "DOFAST"] = BRAND.cta || [];
  slam(c1, CX, 720, 130, INK, 0.05, u, "center");
  const k2 = sm(0.25, 0.5, u);
  if (k2 > 0.01) {
    x.save(); x.globalAlpha = k2; x.font = FONT(170); const w = x.measureText(c2).width + 70;
    rr(CX - w / 2 * k2, 880 - 105, w * k2, 210, 36); x.fillStyle = GREEN; x.fill(); x.restore();
  }
  slam(c2, CX, 886, 170, BG, 0.3, u, "center");
  if (BRAND.sub) chip(BRAND.sub, CX, 1060, VIOLET, sm(0.5, 0.8, u), 50, "#fff");
  const dk = sm(at("s8", "general") - 0.1, at("s8", "general") + 0.15, u);
  if (dk > 0) {
    x.save(); x.globalAlpha = dk;
    text("GENERAL INFO, NOT MEDICAL ADVICE.", CX, 1170, 34, DIM, 800);
    text("HAVE A CONDITION? ASK A DOCTOR.", CX, 420, 34, DIM, 800);
    x.restore();
  }
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["hunger-waves-kinetic"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
