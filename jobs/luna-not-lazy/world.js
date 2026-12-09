// luna-not-lazy (Luna 02) - NIGHT SKY storybook style (helpers shared with luna-four-seasons).
// NEVER CALL YOURSELF LAZY: energy often dips before a period; log the dip day, move hard tasks earlier, keep an easy day.
// s1 week strip + draining battery, LAZY? crossed out. s2 to-do page piles up. s3 empty battery + guilty face.
// s4 energy curve over the four seasons with a dip before the period. s5 log the dip day, next month see it coming.
// s6 HARD TASK slides to an earlier day, EASY DAY on the dip. s7 end card, s8 brand. Time only from hf-seek.
const { S, W, LEAD, BRAND = {} } = window.__EV;
const IDS = Object.keys(S);
const at = (id, word, n = 1) => {
  const k = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
  const hits = W[id].words.filter((w) => k(w.text).startsWith(k(word)));
  if (!hits[n - 1]) throw new Error(`no word ${id}/${word}#${n}`);
  return hits[n - 1].start;
};
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const back = (a, b, x) => { const t = cl((x - a) / (b - a)); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const flash = (u, T) => Math.max(0, 1 - Math.abs(u - T) / 0.25);
const lerp = (a, b, k) => a + (b - a) * k;
const sceneOf = (t) => { let id = IDS[0]; for (const k of IDS) if (t >= S[k][0]) id = k; return { id, u: t - S[id][0] - LEAD, d: S[id][1] }; };
const on = (id, w, u, a = 0.1, b = 0.15, n = 1) => sm(at(id, w, n) - a, at(id, w, n) + b, u);

const RED = "#ff6f8a", GREEN = "#7ef0b0", VIOLET = "#c8a8ff", ORANGE = "#ffb86b", WHITE = "#ffffff", GOLD = "#ffe08a", DIM = "#6b5a99";
// season colours: period (winter), follicular (spring), ovulation (summer), luteal (autumn)
const SEA = ["#8fb8ff", "#7ef0b0", "#ffe08a", "#ffa27a"];
const CX = 510;
const cv = document.getElementById("world");
const x = cv.getContext("2d");
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const STARS = (() => { const r = rng(7), a = []; for (let i = 0; i < 140; i++) a.push([r() * 1080, r() * 1920, 0.8 + r() * 2.4, r() * 6.28]); return a; })();
function sky(t) {
  const g = x.createLinearGradient(0, 0, 0, 1920);
  g.addColorStop(0, "#120a2a"); g.addColorStop(0.55, "#22124a"); g.addColorStop(1, "#3a1a4f");
  x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
  for (const [sx, sy, r, p] of STARS) { x.globalAlpha = 0.35 + 0.35 * Math.sin(t * 1.7 + p); x.fillStyle = WHITE; x.beginPath(); x.arc(sx, sy, r, 0, 6.28); x.fill(); }
  x.globalAlpha = 1;
  // soft hills at the bottom (behind the captions)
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
  X = Math.min(X, 930 - w / 2); X = Math.max(X, 60 + w / 2);
  x.translate(X, Y); x.scale(s, s);
  x.fillStyle = "rgba(18,10,42,0.9)"; rr(-w / 2, -px * 0.75, w, px * 1.5, px * 0.75); x.fill();
  x.lineWidth = 5; x.strokeStyle = color; x.stroke();
  x.fillStyle = color; x.fillText(txt, 0, 3); x.restore();
}
function ring(X, Y, r, c, a, w = 9) { if (a <= 0) return; x.save(); x.globalAlpha = cl(a); x.strokeStyle = c; x.lineWidth = w; glow(c, 16); x.beginPath(); x.arc(X, Y, r, -1.57, -1.57 + Math.PI * 2 * cl(a * 1.2)); x.stroke(); x.restore(); }
function arrow(x0, y0, x1, y1, c, k, w = 14) {
  if (k <= 0) return;
  const ex = lerp(x0, x1, cl(k)), ey = lerp(y0, y1, cl(k)), A = Math.atan2(y1 - y0, x1 - x0), h = w * 2.6;
  x.save(); x.strokeStyle = c; x.lineWidth = w; x.lineCap = "round"; x.lineJoin = "round"; glow(c, 12);
  x.beginPath(); x.moveTo(x0, y0); x.lineTo(ex, ey); x.stroke();
  x.beginPath(); x.moveTo(ex - h * Math.cos(A - 0.5), ey - h * Math.sin(A - 0.5)); x.lineTo(ex, ey); x.lineTo(ex - h * Math.cos(A + 0.5), ey - h * Math.sin(A + 0.5)); x.stroke();
  x.restore();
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

// ---------- season icons ----------
function icon(i, X, Y, s, c, a = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s); x.strokeStyle = c; x.fillStyle = c; x.lineWidth = 9; x.lineCap = "round"; glow(c, 14);
  if (i === 0) { // snowflake
    for (let k = 0; k < 6; k++) { x.save(); x.rotate(k * Math.PI / 3); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -46); x.moveTo(0, -28); x.lineTo(-14, -40); x.moveTo(0, -28); x.lineTo(14, -40); x.stroke(); x.restore(); }
  } else if (i === 1) { // sprout
    x.beginPath(); x.moveTo(0, 44); x.quadraticCurveTo(-4, 6, 0, -14); x.stroke();
    x.beginPath(); x.ellipse(-22, -18, 24, 12, -0.6, 0, 6.28); x.fill();
    x.beginPath(); x.ellipse(22, -26, 24, 12, 0.6, 0, 6.28); x.fill();
  } else if (i === 2) { // sun
    x.beginPath(); x.arc(0, 0, 22, 0, 6.28); x.fill();
    for (let k = 0; k < 8; k++) { const A = k * Math.PI / 4; x.beginPath(); x.moveTo(Math.cos(A) * 32, Math.sin(A) * 32); x.lineTo(Math.cos(A) * 48, Math.sin(A) * 48); x.stroke(); }
  } else { // autumn leaf
    x.beginPath(); x.moveTo(0, -46); x.quadraticCurveTo(40, -10, 0, 40); x.quadraticCurveTo(-40, -10, 0, -46); x.fill();
    x.strokeStyle = "#120a2a"; x.lineWidth = 5; x.shadowBlur = 0; x.beginPath(); x.moveTo(0, -36); x.lineTo(0, 52); x.stroke();
  }
  x.restore();
}
// the cycle wheel: 4 quadrants, lit[i] 0..1, grey when lit is 0
function wheel(X, Y, r, lit, a = 1, draw = 1, grey = 0) {
  if (a <= 0) return;
  const rot = 0.12 * Math.sin(curU * 0.8);
  for (let i = 0; i < 4; i++) {
    const a0 = -Math.PI / 2 + i * Math.PI / 2 + 0.05 + rot, a1 = a0 + (Math.PI / 2 - 0.1) * cl(draw * 4 - i);
    if (a1 <= a0) continue;
    const c = grey > 0 ? mix(SEA[i], "#7a6a99", grey) : SEA[i];
    const L = cl(lit[i]);
    x.save(); x.translate(X, Y);
    x.fillStyle = c; x.globalAlpha = a * (0.18 + 0.55 * L);
    x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, r, a0, a1); x.closePath(); x.fill();
    x.globalAlpha = a; x.strokeStyle = c; x.lineWidth = 10; glow(c, 10 + 20 * L);
    x.beginPath(); x.arc(0, 0, r, a0, a1); x.stroke();
    x.restore();
    const m = a0 + (Math.PI / 2 - 0.1) / 2;
    icon(i, X + Math.cos(m) * r * 0.6, Y + Math.sin(m) * r * 0.6, 0.9 + 0.25 * L, c, a * cl(draw * 4 - i) * (0.45 + 0.55 * L));
  }
  x.save(); x.globalAlpha = a; x.translate(X, Y);
  // moon in the middle
  x.fillStyle = "#f4ecff"; glow("#f4ecff", 20); x.beginPath(); x.arc(0, 0, r * 0.2, 0, 6.28); x.fill();
  x.shadowBlur = 0; x.fillStyle = "#22124a"; x.beginPath(); x.arc(r * 0.08, -r * 0.05, r * 0.17, 0, 6.28); x.fill();
  x.restore();
}
// a calendar page with task bars
function page(X, Y, label, n, c, a = 1, shake = 0) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(X + shake, Y);
  x.fillStyle = "rgba(18,10,42,0.95)"; rr(-150, -190, 300, 380, 26); x.fill(); x.strokeStyle = VIOLET; x.lineWidth = 7; x.stroke();
  x.fillStyle = VIOLET; rr(-150, -190, 300, 70, 26); x.fill();
  x.fillStyle = "#120a2a"; x.font = FONT(44); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(label, 0, -152);
  for (let i = 0; i < 5; i++) { const k = cl(n - i); if (k <= 0) continue; x.globalAlpha = a * k; x.fillStyle = c; glow(c, 10); rr(-120, -95 + i * 54, 240 * (0.6 + 0.4 * k), 36, 12); x.fill(); x.shadowBlur = 0; }
  x.restore();
}
function battery(X, Y, lvl, c, a = 1, s = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(X, Y); x.scale(s, s);
  x.strokeStyle = c; x.lineWidth = 10; glow(c, 14); rr(-80, -150, 160, 300, 24); x.stroke(); x.fillStyle = c; rr(-34, -178, 68, 28, 8); x.fill();
  const h = 270 * cl(lvl); x.fillStyle = c; rr(-66, 136 - h, 132, h, 14); x.fill();
  x.restore();
}
function face(X, Y, r, mood, c, a = 1) { // mood 1 = smile, -1 = sad
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.strokeStyle = c; x.lineWidth = 9; x.lineCap = "round"; glow(c, 12);
  x.beginPath(); x.arc(X, Y, r, 0, 6.28); x.stroke();
  x.fillStyle = c; x.beginPath(); x.arc(X - r * 0.35, Y - r * 0.2, 7, 0, 6.28); x.arc(X + r * 0.35, Y - r * 0.2, 7, 0, 6.28); x.fill();
  x.beginPath(); if (mood > 0) x.arc(X, Y + r * 0.1, r * 0.45, 0.3, Math.PI - 0.3); else x.arc(X, Y + r * 0.6, r * 0.4, Math.PI + 0.4, -0.4); x.stroke();
  x.restore();
}

// a week strip: 7 day cells, cells listed in `pd` are period days (violet), returns cell centre
function week(Y, a, pd = [], hi = -1, hc = GREEN) {
  const cx = (i) => 200 + i * 104;
  if (a <= 0) return cx;
  x.save(); x.globalAlpha = a;
  const L = ["S", "M", "T", "W", "T", "F", "S"];
  for (let i = 0; i < 7; i++) {
    const p = pd.includes(i);
    x.fillStyle = p ? "rgba(200,168,255,0.28)" : "rgba(18,10,42,0.92)"; rr(cx(i) - 46, Y - 60, 92, 120, 18); x.fill();
    x.strokeStyle = i === hi ? hc : p ? VIOLET : DIM; x.lineWidth = i === hi ? 9 : 5; if (i === hi) glow(hc, 16); rr(cx(i) - 46, Y - 60, 92, 120, 18); x.stroke(); x.shadowBlur = 0;
    x.fillStyle = p ? VIOLET : "#a99bd0"; x.font = FONT(36); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(L[i], cx(i), Y - 24);
    if (p) { x.fillStyle = RED; x.beginPath(); x.moveTo(cx(i), Y + 4); x.quadraticCurveTo(cx(i) + 16, Y + 26, cx(i), Y + 38); x.quadraticCurveTo(cx(i) - 16, Y + 26, cx(i), Y + 4); x.fill(); }
  }
  x.restore();
  return cx;
}
// energy across one cycle: high in the middle, a dip at the end (before the period)
const EN = (s) => 0.55 + 0.32 * Math.sin(Math.PI * cl(s / 0.75)) - 0.28 * sm(0.72, 0.95, s);
function curve(X0, X1, Y, H, k, a = 1) {
  if (a <= 0 || k <= 0) return;
  x.save(); x.globalAlpha = a;
  for (let i = 0; i < 4; i++) { x.fillStyle = SEA[i]; x.globalAlpha = a * 0.22; x.fillRect(lerp(X0, X1, i / 4), Y + 10, (X1 - X0) / 4 - 6, 26); }
  x.globalAlpha = a; x.strokeStyle = WHITE; x.lineWidth = 10; x.lineCap = "round"; glow(VIOLET, 16);
  x.beginPath();
  const N = 80;
  for (let i = 0; i <= N * cl(k); i++) { const s = i / N, px = lerp(X0, X1, s), py = Y - H * EN(s); i ? x.lineTo(px, py) : x.moveTo(px, py); }
  x.stroke(); x.restore();
}

function draw(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  sky(t);
  const cut = 1 - sm(-LEAD, 0.22 - LEAD, u);
  const z = 1 + 0.035 * cl(u / Math.max(1, d)) + 0.05 * cut * cut;
  x.save(); x.translate(CX, 900); x.scale(z, z); x.translate(-CX, -900);
  const shk = (k) => k * 6 * Math.sin(u * 47) + k * 3 * Math.sin(u * 71);

  if (id === "s1") {
    // the week before the period: low battery on the last days, then the word LAZY gets crossed out
    const cx = week(1080, sm(0, 0.3, u), [5, 6]);
    const Ti = on("s1", "tired", u, 0.05, 0.3), Pe = on("s1", "period", u, 0.05, 0.3);
    battery(CX, 800, lerp(0.8, 0.2, sm(0.1, 1.2, u)), lerp(0, 1, Ti) > 0.5 ? ORANGE : GREEN, sm(0, 0.25, u), 0.85);
    tag("PERIOD", cx(5) + 52, 960, VIOLET, Pe, 38);
    tag("TIRED", 260, 700, ORANGE, Ti, 44);
    const La = on("s1", "lazy", u, 0.05, 0.25);
    tag("LAZY?", 780, 700, RED, on("s1", "call", u, 0.05, 0.25), 48);
    cross(780, 700, 70, La);
  }
  if (id === "s2") {
    // same pace: the to-do page keeps getting more tasks than fit
    const Pi = on("s2", "pile", u, 0.05, 1.0);
    page(CX, 880, "TO DO", 2 + Pi * 3, RED, sm(0, 0.25, u), shk(on("s2", "tasks", u, 0.0, 0.3) * 0.7));
    for (let i = 0; i < 3; i++) tag("+1", 760, 1000 - i * 120, RED, cl(Pi * 3 - i) * (1 - cl(Pi * 3 - i - 1) * 0.6), 44);
    tag("SAME PACE", 290, 640, RED, on("s2", "same", u, 0.05, 0.25), 42);
  }
  if (id === "s3") {
    const Ru = on("s3", "runs", u, 0.05, 0.6), Gu = on("s3", "guilty", u, 0.05, 0.3);
    battery(380, 900 + shk(Ru * 0.4), lerp(0.55, 0.05, Ru), Ru > 0.3 ? RED : ORANGE, sm(0, 0.25, u), 1);
    tag("EMPTY", 380, 1150, RED, on("s3", "out", u, 0.05, 0.25), 42);
    face(700, 860, 95, -1, RED, sm(0, 0.3, u) * (0.4 + 0.6 * Gu));
    tag("GUILT", 700, 1020, RED, Gu, 44);
    tag("+1 MORE", 700, 640, RED, on("s3", "top", u, 0.05, 0.25), 38);
  }
  if (id === "s4") {
    // energy over one cycle: draws along the four seasons, a dip right before the period
    const Dr = on("s4", "shift", u, 0.1, 1.2);
    curve(170, 850, 1080, 380, Dr, sm(0, 0.3, u));
    tag("HORMONES SHIFT", CX, 600, GREEN, on("s4", "hormones", u, 0.05, 0.3), 40);
    const Be = on("s4", "before", u, 0.05, 0.3);
    const dx = lerp(170, 850, 0.92), dy = 1080 - 380 * EN(0.92);
    ring(dx, dy, 56, ORANGE, Be, 9);
    tag("DIP", dx - 60, dy - 110, ORANGE, Be, 44);
    tag("MANY FEEL IT", 330, 1180, VIOLET, on("s4", "many", u, 0.05, 0.3), 36);
  }
  if (id === "s5") {
    // this month: log the dip day; next month: the same spot glows before it comes
    const Nx = on("s5", "next", u, 0.1, 0.5);
    const off = lerp(0, -760, Nx);
    x.save(); x.translate(off, 0);
    const cx = week(900, 1, [5, 6], on("s5", "day", u, 0.05, 0.3) > 0.5 ? 3 : -1, ORANGE);
    battery(cx(3), 1100, 0.15, ORANGE, on("s5", "dips", u, 0.05, 0.3), 0.4);
    tag("LOGGED", cx(3), 760, ORANGE, on("s5", "log", u, 0.0, 0.25), 40);
    x.restore();
    x.save(); x.translate(off + 760, 0);
    const cy = week(900, Nx, [5, 6], 3, GREEN);
    x.restore();
    tag("SEE IT COMING", CX, 760, GREEN, on("s5", "coming", u, 0.05, 0.3) * Nx, 42);
    check(cy(3) + off + 760, 1110, 0.5, on("s5", "month", u, 0.05, 0.3));
  }
  if (id === "s6") {
    // the hard task moves from the dip day to an earlier, stronger day; an easy day waits on the dip
    const cx = week(1000, 1, [5, 6]);
    const Mv = on("s6", "earlier", u, 0.15, 0.6);
    const tx = lerp(cx(4), cx(1), Mv);
    x.save(); x.globalAlpha = sm(0, 0.25, u); x.fillStyle = Mv > 0.9 ? GREEN : ORANGE; glow(x.fillStyle, 16); rr(tx - 95, 790, 190, 76, 18); x.fill();
    x.shadowBlur = 0; x.fillStyle = "#120a2a"; x.font = FONT(34); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("HARD TASK", tx, 830); x.restore();
    arrow(cx(4), 900, cx(1) + 30, 900, GREEN, on("s6", "move", u, 0.05, 0.6), 10);
    const Ea = on("s6", "easy", u, 0.05, 0.3);
    x.save(); x.globalAlpha = Ea; x.fillStyle = VIOLET; glow(VIOLET, 16); rr(cx(4) - 60, 1090, 120, 64, 28); x.fill(); x.restore();
    tag("EASY DAY", cx(4), 1190, VIOLET, Ea, 36);
    check(cx(1), 640, 0.45, on("s6", "ready", u, 0.05, 0.3));
  }
  if (id === "s7") {
    wheel(CX, 1010, 165, [0.6, 0.6, 0.6, 0.6], 0.7, 1);
  }
  x.restore();

  if (id === "s1") words(["NEVER CALL", "YOURSELF LAZY"], RED, 345, 0.0, 1, 140, Math.max(flash(u, 0.05), flash(u, at("s1", "lazy"))));
  if (id === "s2") words(["SAME PACE,", "MORE TASKS"], RED, 340, 0.0, 1, 140, flash(u, at("s2", "more")) * 0.6);
  if (id === "s3") words(["EMPTY", "AND GUILTY"], RED, 340, 0.0, 1, 140, flash(u, at("s3", "guilty")) * 0.6);
  if (id === "s4") words(["YOUR ENERGY", "HAS A CYCLE"], GREEN, 340, 0.0, 1, 140, flash(u, at("s4", "cycle")) * 0.6);
  if (id === "s5") words(["LOG THE", "DIP DAY"], GREEN, 340, 0.0, 1, 140, flash(u, at("s5", "dips")) * 0.6);
  if (id === "s6") words(["HARD TASKS", "EARLIER"], GREEN, 340, 0.0, 1, 140, flash(u, at("s6", "earlier")) * 0.6);
  if (id === "s7") {
    words(["IT'S NOT LAZY."], ORANGE, 560, 0.0, 1, 130, flash(u, 0.05));
    words(["IT'S YOUR CYCLE."], ORANGE, 740, at("s7", "it's", 2) - 0.05, 1, 130, flash(u, at("s7", "cycle")));
  }
  if (id === "s8") {
    const [c1 = "GET LUNA", c2 = "PERIOD RPG"] = BRAND.cta || [];
    const k = back(0.0, 0.35, u);
    x.save(); x.translate(CX, 590); x.scale(k, k);
    x.fillStyle = "#f4ecff"; glow("#f4ecff", 40); x.beginPath(); x.arc(0, 0, 130, 0, 6.28); x.fill();
    x.shadowBlur = 0; x.fillStyle = "#22124a"; x.beginPath(); x.arc(55, -35, 112, 0, 6.28); x.fill();
    x.strokeStyle = VIOLET; x.lineWidth = 10; x.beginPath(); x.arc(0, 0, 170, u * 2, u * 2 + 1.4); x.stroke();
    x.restore();
    words([c1], WHITE, 840, 0.15, 1, 130);
    words([c2], VIOLET, 990, 0.3, 1, 140);
    if (BRAND.sub) tag(BRAND.sub, CX, 1150, GREEN, sm(0.5, 0.75, u), 40);
  }
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["luna-not-lazy"] = Promise.resolve().then(() => draw(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => draw(e.detail.time));
