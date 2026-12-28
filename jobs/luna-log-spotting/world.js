// luna-log-spotting (Luna 15) - NIGHT SKY storybook style, helpers copied from luna-pack-trip.
// Story: spotting between periods -> NEVER skip logging it -> just a few drops, not written down -> months later:
// when? how often? -> log it in one tap: day + amount -> after a few cycles the same column lights up: a pattern
// -> keeps happening? show the log to a doctor -> small spots are part of the picture, log them.
const { S, W, LEAD, BRAND = {} } = window.__EV;
const IDS = Object.keys(S);
const at = (id, word, n = 1, frac = 0.5) => {
  const k = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
  const hits = (W[id] ? W[id].words : []).filter((w) => k(w.text).startsWith(k(word)));
  if (!hits[n - 1]) return (S[id] ? S[id][1] : 2) * frac; // safe fallback, never break the render
  return hits[n - 1].start;
};
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const back = (a, b, x) => { const t = cl((x - a) / (b - a)); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const flash = (u, T) => Math.max(0, 1 - Math.abs(u - T) / 0.25);
const lerp = (a, b, k) => a + (b - a) * k;
const sceneOf = (t) => { let id = IDS[0]; for (const k of IDS) if (t >= S[k][0]) id = k; return { id, u: t - S[id][0] - LEAD, d: S[id][1] }; };
const on = (id, w, u, a = 0.1, b = 0.15, n = 1, frac = 0.5) => sm(at(id, w, n, frac) - a, at(id, w, n, frac) + b, u);

const RED = "#ff6f8a", GREEN = "#7ef0b0", VIOLET = "#c8a8ff", ORANGE = "#ffb86b", WHITE = "#ffffff", GOLD = "#ffe08a", DIM = "#6b5a99", BLUE = "#8fb8ff";
const CX = 510;
const cv = document.getElementById("world");
const x = cv.getContext("2d");
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const STARS = (() => { const r = rng(15), a = []; for (let i = 0; i < 140; i++) a.push([r() * 1080, r() * 1920, 0.8 + r() * 2.4, r() * 6.28]); return a; })();
function sky(t) {
  const g = x.createLinearGradient(0, 0, 0, 1920);
  g.addColorStop(0, "#120a2a"); g.addColorStop(0.55, "#22124a"); g.addColorStop(1, "#3a1a4f");
  x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
  for (const [sx, sy, r, p] of STARS) { x.globalAlpha = 0.35 + 0.35 * Math.sin(t * 1.7 + p); x.fillStyle = WHITE; x.beginPath(); x.arc(sx, sy, r, 0, 6.28); x.fill(); }
  x.globalAlpha = 1;
  x.fillStyle = "#2a1546"; x.beginPath(); x.moveTo(0, 1560); x.quadraticCurveTo(300, 1470, 620, 1540); x.quadraticCurveTo(880, 1600, 1080, 1520); x.lineTo(1080, 1920); x.lineTo(0, 1920); x.fill();
}
const FONT = (px) => `900 ${px}px Inter, Arial, sans-serif`;
function rr(X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
function mix(a, b, k) { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], k))).join(",")})`; }
function glow(c, b) { x.shadowColor = c; x.shadowBlur = b; }

let curU = 0;
function words(lines, color, cy, t0, a = 1, maxPx = 140, flashK = 0) {
  if (a <= 0) return;
  x.save(); x.textAlign = "center"; x.textBaseline = "middle";
  const sizes = lines.map((L) => { x.font = FONT(100); return Math.min(maxPx, (800 / x.measureText(L).width) * 100); });
  const tot = sizes.reduce((s, p) => s + p * 1.05, 0);
  let y = cy - tot / 2, wi = 0;
  lines.forEach((L, li) => {
    const px = sizes[li]; x.font = FONT(px);
    const parts = L.split(" "), sp = x.measureText(" ").width;
    const ws = parts.map((p) => x.measureText(p).width), full = ws.reduce((s, w) => s + w, 0) + sp * (parts.length - 1);
    let X = CX - full / 2; const Y = y + px * 0.52;
    parts.forEach((p, i) => {
      const k = back(t0 + wi * 0.07, t0 + wi * 0.07 + 0.32, curU), o = sm(t0 + wi * 0.07, t0 + wi * 0.07 + 0.12, curU);
      const s = 0.4 + 0.6 * k;
      x.save(); x.translate(X + ws[i] / 2, Y + (1 - k) * 40); x.scale(s, s); x.globalAlpha = a * o;
      x.lineWidth = px * 0.16; x.strokeStyle = "#120a2a"; x.lineJoin = "round"; x.strokeText(p, 0, 0);
      x.fillStyle = flashK > 0.05 ? mix(color, WHITE, flashK * 0.8) : color;
      glow(color, 18); x.fillText(p, 0, 0);
      x.restore();
      X += ws[i] + sp; wi++;
    });
    y += px * 1.05;
  });
  x.restore();
}
function tag(txt, X, Y, color, a, px = 42) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.font = FONT(px); x.textAlign = "center"; x.textBaseline = "middle";
  const w = x.measureText(txt).width + 44, s = 0.6 + 0.4 * cl(a);
  X = Math.min(X, 920 - w / 2); X = Math.max(X, 60 + w / 2);
  x.translate(X, Y); x.scale(s, s);
  x.fillStyle = "rgba(18,10,42,0.9)"; rr(-w / 2, -px * 0.75, w, px * 1.5, px * 0.75); x.fill();
  x.lineWidth = 5; x.strokeStyle = color; x.stroke();
  x.fillStyle = color; x.fillText(txt, 0, 3); x.restore();
}
function cross(X, Y, r, k, c = RED) {
  if (k <= 0) return;
  x.save(); x.strokeStyle = c; x.lineWidth = 22; x.lineCap = "round"; glow(c, 16);
  const a = cl(k * 2), b = cl(k * 2 - 1);
  x.beginPath(); x.moveTo(X - r, Y - r); x.lineTo(lerp(X - r, X + r, a), lerp(Y - r, Y + r, a)); x.stroke();
  if (b > 0) { x.beginPath(); x.moveTo(X + r, Y - r); x.lineTo(lerp(X + r, X - r, b), lerp(Y - r, Y + r, b)); x.stroke(); }
  x.restore();
}
function check(X, Y, s, a, c = GREEN) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s); x.lineCap = "round"; x.strokeStyle = c; x.lineWidth = 20; glow(c, 16);
  x.beginPath(); x.arc(0, 0, 70, 0, Math.PI * 2 * cl(a * 1.3)); x.stroke(); x.beginPath(); x.moveTo(-36, 4); x.lineTo(-10, 30); x.lineTo(38, -26); x.stroke(); x.restore();
}
function drop(X, Y, s, c, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s); x.fillStyle = c; glow(c, 14);
  x.beginPath(); x.moveTo(0, -26); x.quadraticCurveTo(24, 6, 0, 24); x.quadraticCurveTo(-24, 6, 0, -26); x.fill(); x.restore();
}
function moon(X, Y, r, a = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(X, Y);
  x.fillStyle = "#f4ecff"; glow("#f4ecff", 30); x.beginPath(); x.arc(0, 0, r, 0, 6.28); x.fill();
  x.shadowBlur = 0; x.fillStyle = "#22124a"; x.beginPath(); x.arc(r * 0.42, -r * 0.27, r * 0.86, 0, 6.28); x.fill();
  x.restore();
}

// ---- props for this reel ----
const STEP = 122, CW = 104;
const DX = (i, n = 7) => CX - ((n - 1) / 2) * STEP + i * STEP;
function cell(i, Y, c, a, hi = 0, n = 7) {
  if (a <= 0) return;
  const X = DX(i, n);
  x.save(); x.globalAlpha = cl(a);
  x.fillStyle = hi > 0 ? mix("#1a0f36", c, 0.3 * cl(hi)) : "rgba(18,10,42,0.88)"; rr(X - CW / 2, Y - CW / 2, CW, CW, 18); x.fill();
  x.lineWidth = 4 + 4 * cl(hi); x.strokeStyle = hi > 0 ? c : DIM; glow(c, 6 + 18 * cl(hi)); x.stroke();
  x.restore();
}
// a row of 7 cells that fades in left to right
function row(Y, c, a, hiCol = -1, hi = 0) { for (let i = 0; i < 7; i++) cell(i, Y, c, cl(a * 7 - i * 0.6), i === hiCol ? hi : 0); }
// a log card (panel) with lines of text
function card(X, Y, w, h, c, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.fillStyle = "rgba(18,10,42,0.95)"; rr(X - w / 2, Y - h / 2, w, h, 32); x.fill();
  x.lineWidth = 7; x.strokeStyle = c; glow(c, 14); x.stroke(); x.restore();
}
function line(txt, X, Y, c, a, px = 50, align = "left") {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.font = FONT(px); x.textAlign = align; x.textBaseline = "middle"; x.fillStyle = c; glow(c, 8);
  x.fillText(txt, X + (1 - cl(a)) * 30, Y); x.restore();
}
// a doctor badge: a plus in a circle
function doc(X, Y, c, a, s = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s);
  x.fillStyle = "rgba(18,10,42,0.95)"; x.beginPath(); x.arc(0, 0, 110, 0, 6.28); x.fill(); x.lineWidth = 8; x.strokeStyle = c; glow(c, 16); x.stroke();
  x.fillStyle = c; rr(-20, -64, 40, 128, 10); x.fill(); rr(-64, -20, 128, 40, 10); x.fill();
  x.restore();
}
function arrow(X0, X1, Y, c, k) {
  if (k <= 0) return;
  const Xe = lerp(X0, X1, cl(k));
  x.save(); x.strokeStyle = c; x.lineWidth = 12; x.lineCap = "round"; glow(c, 12);
  x.beginPath(); x.moveTo(X0, Y); x.lineTo(Xe, Y); x.stroke();
  if (k > 0.6) { x.beginPath(); x.moveTo(Xe - 30, Y - 26); x.lineTo(Xe, Y); x.lineTo(Xe - 30, Y + 26); x.stroke(); }
  x.restore();
}

function draw(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  sky(t);
  const cut = 1 - sm(-LEAD, 0.22 - LEAD, u);
  const z = 1 + 0.035 * cl(u / Math.max(1, d)) + 0.05 * cut * cut;
  x.save(); x.translate(CX, 900); x.scale(z, z); x.translate(-CX, -900);

  if (id === "s1") {
    // a week between periods; a tiny drop lands on day 4 at "spotting"; NEVER crosses out the empty log line
    const Sp = on("s1", "spotting", u, 0.1, 0.3, 1, 0.5), Lo = on("s1", "logging", u, 0.05, 0.4, 1, 0.5);
    row(900, VIOLET, sm(0, 0.4, u), 3, Sp);
    drop(DX(3), 900, 0.8, RED, Sp);
    tag("SPOTTING", DX(3), 770, RED, Sp, 42);
    tag("NOT LOGGED", CX, 1050, RED, Lo, 44);
  }
  if (id === "s2") {
    // a few tiny drops; the log card stays blank and gets crossed
    const Dr = on("s2", "drops", u, 0.1, 0.3, 1, 0.5), Wr = on("s2", "write", u, 0.05, 0.4, 1, 0.5);
    for (let i = 0; i < 3; i++) drop(CX - 70 + i * 70, 720 + (i % 2) * 20, 0.7, RED, cl(Dr * 3 - i));
    card(CX, 980, 560, 260, DIM, sm(0, 0.3, u));
    line("LOG:", CX - 230, 920, DIM, sm(0, 0.3, u), 50);
    line("______", CX - 230, 1020, DIM, sm(0, 0.3, u), 50);
    cross(CX, 980, 100, Wr);
  }
  if (id === "s3") {
    // three months of cells, faded; question marks pop up on the days she can't place
    const Mo = sm(0, 0.4, u), Re = on("s3", "remember", u, 0.1, 0.4, 1, 0.5), Wh = on("s3", "when", u, 0.1, 0.3, 1, 0.5), Of = on("s3", "often", u, 0.1, 0.3, 1, 0.5);
    for (let r = 0; r < 3; r++) row(780 + r * 140, DIM, Mo * 0.8);
    const qs = [[1, 0], [4, 1], [2, 2], [5, 0], [3, 1]];
    qs.forEach(([i, r], j) => {
      const k = cl(Re * 5 - j);
      if (k <= 0) return;
      x.save(); x.globalAlpha = k; x.font = FONT(80); x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = GOLD; glow(GOLD, 14);
      x.fillText("?", DX(i), 785 + r * 140); x.restore();
    });
    tag("WHEN?", CX - 170, 640, GOLD, Wh, 46);
    tag("HOW OFTEN?", CX + 150, 1180, GOLD, Of, 46);
  }
  if (id === "s4") {
    // one tap: a LOG SPOTTING button presses, the card fills with DAY and AMOUNT
    const Ta = on("s4", "tap", u, 0.1, 0.2, 1, 0.5), Da = on("s4", "day", u, 0.1, 0.3, 1, 0.5), Mu = on("s4", "much", u, 0.1, 0.3, 1, 0.5);
    card(CX, 960, 620, 400, GREEN, sm(0, 0.3, u));
    const press = 1 - 0.12 * flash(u, at("s4", "tap"));
    x.save(); x.translate(CX, 840); x.scale(press, press);
    x.globalAlpha = sm(0, 0.3, u); x.fillStyle = Ta > 0.5 ? mix("#1a0f36", GREEN, 0.45) : "rgba(18,10,42,0.95)"; rr(-230, -50, 460, 100, 50); x.fill();
    x.lineWidth = 6; x.strokeStyle = GREEN; glow(GREEN, 14); x.stroke();
    x.font = FONT(44); x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = GREEN; x.fillText("LOG SPOTTING", 0, 3); x.restore();
    drop(CX - 270, 840, 0.6, RED, sm(0, 0.3, u));
    line("DAY  14", CX - 230, 970, WHITE, Da, 52);
    line("AMOUNT  LIGHT", CX - 230, 1070, WHITE, Mu, 52);
    check(CX + 210, 1020, 0.35, Mu, GREEN);
  }
  if (id === "s5") {
    // three cycles stacked; a drop lands in the same column each time; a gold band reveals the pattern
    const Cy = on("s5", "cycles", u, 0.1, 0.4, 1, 0.5), Pa = on("s5", "pattern", u, 0.1, 0.4, 1, 0.5);
    for (let r = 0; r < 3; r++) { row(780 + r * 140, VIOLET, sm(0, 0.4, u), 4, cl(Cy * 3 - r)); drop(DX(4), 780 + r * 140, 0.7, RED, cl(Cy * 3 - r)); }
    if (Pa > 0) {
      const L = DX(4) - CW / 2 - 18, T = 780 - CW / 2 - 18, H = 280 + CW + 36;
      x.save(); x.globalAlpha = 0.18 * Pa; x.fillStyle = GOLD; glow(GOLD, 24); rr(L, T, CW + 36, H, 26); x.fill();
      x.globalAlpha = Pa; x.strokeStyle = GOLD; x.lineWidth = 7; x.stroke(); x.restore();
    }
    tag("SAME TIME EACH CYCLE", CX, 1160, GOLD, Pa, 40);
  }
  if (id === "s6") {
    // the log card slides toward a doctor badge
    const Ke = on("s6", "keeps", u, 0.1, 0.3, 1, 0.5), Sh = on("s6", "show", u, 0.1, 0.5, 1, 0.5), Do = on("s6", "doctor", u, 0.1, 0.3, 1, 0.5);
    card(CX - 200, 960, 340, 300, VIOLET, sm(0, 0.3, u));
    line("YOUR LOG", CX - 200, 870, VIOLET, sm(0, 0.3, u), 40, "center");
    for (let r = 0; r < 3; r++) drop(CX - 280 + r * 80, 990, 0.6, RED, cl(sm(0, 0.4, u) * 3 - r));
    tag("x3", CX - 200, 1065, RED, Ke, 36);
    arrow(CX - 10, CX + 130, 960, GREEN, Sh);
    doc(CX + 260, 960, GREEN, Sh, 0.9);
    tag("SHOW A DOCTOR", CX + 120, 1160, GREEN, Do, 42);
  }
  if (id === "s7") {
    const Lo = on("s7", "log", u, 0.05, 0.3, 1, 0.5);
    drop(CX - 120, 1100, 1.4, RED, sm(0, 0.3, u));
    check(CX + 120, 1100, 0.5, Lo, GREEN);
  }
  x.restore();

  if (id === "s1") words(["NEVER SKIP", "LOGGING IT"], RED, 380, 0.0, 1, 140, Math.max(flash(u, 0.05), flash(u, at("s1", "never", 1, 0.5))));
  if (id === "s2") words(["JUST A", "FEW DROPS?"], RED, 380, 0.0, 1, 140, flash(u, at("s2", "drops")) * 0.6);
  if (id === "s3") words(["MONTHS", "LATER..."], RED, 380, 0.0, 1, 150, flash(u, at("s3", "remember")) * 0.6);
  if (id === "s4") words(["LOG IT IN", "ONE TAP"], GREEN, 380, 0.0, 1, 140, flash(u, at("s4", "tap")) * 0.6);
  if (id === "s5") words(["SEE THE", "PATTERN"], GREEN, 380, 0.0, 1, 150, flash(u, at("s5", "pattern")) * 0.6);
  if (id === "s6") words(["KEEPS", "HAPPENING?"], GREEN, 380, 0.0, 1, 140, flash(u, at("s6", "doctor")) * 0.6);
  if (id === "s7") {
    words(["SMALL SPOTS COUNT."], ORANGE, 560, 0.0, 1, 110, flash(u, 0.05));
    words(["LOG THEM."], ORANGE, 790, at("s7", "log") - 0.05, 1, 140, flash(u, at("s7", "them")));
  }
  if (id === "s8") {
    const [c1 = "GET LUNA", c2 = "PERIOD RPG"] = BRAND.cta || [];
    const k = back(0.0, 0.35, u);
    x.save(); x.translate(CX, 590); x.scale(k, k);
    moon(0, 0, 130);
    x.strokeStyle = VIOLET; x.lineWidth = 10; x.beginPath(); x.arc(0, 0, 170, u * 2, u * 2 + 1.4); x.stroke();
    x.restore();
    words([c1], WHITE, 840, 0.15, 1, 130);
    words([c2], VIOLET, 990, 0.3, 1, 140);
    if (BRAND.sub) tag(BRAND.sub, CX, 1150, GREEN, sm(0.5, 0.75, u), 40);
  }
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["luna-log-spotting"] = Promise.resolve().then(() => draw(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => draw(e.detail.time));
