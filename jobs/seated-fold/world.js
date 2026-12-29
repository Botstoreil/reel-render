// seated-fold (YogaFlow 44) - CHALKBOARD style (kit from fold-up, YogaFlow 43).
// NEVER YANK YOUR TOES: grabbing the feet rounds the back, the lower back does the pulling.
// Right way: sit on a folded blanket, bend the knees, strap around the feet, lead with the chest, stop where easy.
// Side view, one chalk person facing left. s1-s3 red, s4-s6 green, s7 orange end card, s8 brand. Time only from hf-seek.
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
const on = (id, w, u, a = 0.1, b = 0.15) => sm(at(id, w) - a, at(id, w) + b, u);

const RED = "#ff8f8f", GREEN = "#a6f2b4", VIOLET = "#f4f1e6", ORANGE = "#ffc078", WHITE = "#ffffff", BG = "#24432f";
const CX = 510;
const cv = document.getElementById("world");
const out = cv.getContext("2d");
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const mk = () => { const c = document.createElement("canvas"); c.width = 1080; c.height = 1920; return c; };
const boardC = mk(); {
  const b = boardC.getContext("2d"), r = rng(42);
  b.fillStyle = BG; b.fillRect(0, 0, 1080, 1920);
  for (let i = 0; i < 46; i++) { b.fillStyle = `rgba(255,255,255,${0.012 + r() * 0.022})`; b.beginPath(); b.ellipse(r() * 1080, r() * 1920, 80 + r() * 220, 30 + r() * 90, r() * 3, 0, Math.PI * 2); b.fill(); }
  b.strokeStyle = "rgba(244,241,230,0.10)"; b.lineWidth = 8; b.beginPath(); b.moveTo(60, 1470); b.lineTo(1020, 1462); b.stroke();
  b.fillStyle = "#7a5230"; b.fillRect(0, 0, 1080, 26); b.fillRect(0, 0, 26, 1920); b.fillRect(1054, 0, 26, 1920); b.fillRect(0, 1860, 1080, 60);
  b.fillStyle = "#5c3d22"; b.fillRect(0, 1860, 1080, 10);
  b.fillStyle = "#f4f1e6"; b.fillRect(300, 1872, 70, 14); b.fillStyle = "#ffc078"; b.fillRect(420, 1874, 50, 12);
}
const grainC = mk(); {
  const g = grainC.getContext("2d"), r = rng(11);
  for (let i = 0; i < 90000; i++) { g.fillStyle = `rgba(0,0,0,${0.35 + r() * 0.55})`; g.fillRect(Math.floor(r() * 1080), Math.floor(r() * 1920), 1 + Math.floor(r() * 3), 1 + Math.floor(r() * 2)); }
}
const inkC = mk(), ink = inkC.getContext("2d");
const BR = [0x24, 0x43, 0x2f];
function boardOf(v) {
  if (typeof v !== "string") return v;
  let r, g, b, a = 1;
  if (/^#[0-9a-f]{6}$/i.test(v)) { r = parseInt(v.slice(1, 3), 16); g = parseInt(v.slice(3, 5), 16); b = parseInt(v.slice(5, 7), 16); }
  else { const m = v.match(/rgba?\(([^)]+)\)/); if (!m) return v; [r, g, b, a = 1] = m[1].split(",").map(Number); }
  if (0.3 * r + 0.59 * g + 0.11 * b >= 70) return v;
  return `rgba(${BR[0]},${BR[1]},${BR[2]},${a})`;
}
const x = new Proxy(ink, {
  get(t, k) { const v = t[k]; return typeof v === "function" ? v.bind(t) : v; },
  set(t, k, v) { if (k === "fillStyle" || k === "strokeStyle") v = boardOf(v); t[k] = v; return true; },
});
const FONT = (px) => `900 ${px}px Inter, Arial, sans-serif`;
function rr(X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
function mix(a, b, k) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], k))).join(",")})`;
}

let curU = 0;
function words(lines, color, cy, t0, a = 1, maxPx = 150, flashK = 0) {
  if (a <= 0) return;
  x.save(); x.textAlign = "center"; x.textBaseline = "middle";
  const sizes = lines.map((L) => { x.font = FONT(100); return Math.min(maxPx, (820 / x.measureText(L).width) * 100); });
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
      x.save(); x.translate(X + ws[i] / 2, Y + (1 - k) * 40); x.rotate((((wi + li * 3) * 7919) % 13 - 6) * 0.007); x.scale(s, s); x.globalAlpha = a * o;
      x.fillStyle = flashK > 0.05 ? mix(color, WHITE, flashK * 0.8) : color;
      x.fillText(p, 0, 0);
      x.restore();
      X += ws[i] + sp; wi++;
    });
    y += px * 1.05;
  });
  x.restore();
}
function underline(cy, w, k, c) {
  if (k <= 0) return;
  x.save(); x.strokeStyle = c; x.lineWidth = 12; x.lineCap = "round";
  x.beginPath(); x.moveTo(CX - w / 2, cy); x.quadraticCurveTo(CX, cy + 14, lerp(CX - w / 2, CX + w / 2, k), cy - 4); x.stroke(); x.restore();
}
function tag(txt, X, Y, color, a, px = 44) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.font = FONT(px); x.textAlign = "center"; x.textBaseline = "middle";
  const w = x.measureText(txt).width + 44, s = 0.6 + 0.4 * cl(a);
  X = Math.min(X, 1000 - w / 2); X = Math.max(X, 70 + w / 2);
  x.translate(X, Y); x.rotate(((txt.length * 37) % 7 - 3) * 0.008); x.scale(s, s);
  x.fillStyle = "rgba(8,6,34,0.85)"; rr(-w / 2, -px * 0.75, w, px * 1.5, px * 0.3); x.fill();
  x.lineWidth = 6; x.strokeStyle = color; x.stroke();
  x.fillStyle = color; x.fillText(txt, 0, 3); x.restore();
}
function ring(X, Y, r, c, a, w = 9) { if (a <= 0) return; x.save(); x.globalAlpha = cl(a); x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.arc(X, Y, r, 0, Math.PI * 2 * cl(a * 1.2)); x.stroke(); x.restore(); }
function arrow(x0, y0, x1, y1, c, k, w = 14) {
  if (k <= 0) return;
  const ex = lerp(x0, x1, cl(k)), ey = lerp(y0, y1, cl(k)), A = Math.atan2(y1 - y0, x1 - x0), h = w * 2.6;
  x.save(); x.strokeStyle = c; x.lineWidth = w; x.lineCap = "round"; x.lineJoin = "round";
  x.beginPath(); x.moveTo(x0, y0); x.lineTo(ex, ey); x.stroke();
  x.beginPath(); x.moveTo(ex - h * Math.cos(A - 0.5), ey - h * Math.sin(A - 0.5)); x.lineTo(ex, ey); x.lineTo(ex - h * Math.cos(A + 0.5), ey - h * Math.sin(A + 0.5)); x.stroke();
  x.restore();
}
function cross(X, Y, r, k, c = RED) {
  if (k <= 0) return;
  x.save(); x.strokeStyle = c; x.lineWidth = 20; x.lineCap = "round";
  const a = cl(k * 2), b = cl(k * 2 - 1);
  x.beginPath(); x.moveTo(X - r, Y - r); x.lineTo(lerp(X - r, X + r, a), lerp(Y - r, Y + r, a)); x.stroke();
  if (b > 0) { x.beginPath(); x.moveTo(X + r, Y - r); x.lineTo(lerp(X + r, X - r, b), lerp(Y - r, Y + r, b)); x.stroke(); }
  x.restore();
}
function check(X, Y, s, a, c = GREEN) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s); x.lineCap = "round"; x.strokeStyle = c; x.lineWidth = 20;
  x.beginPath(); x.arc(0, 0, 70, 0, Math.PI * 2 * cl(a * 1.3)); x.stroke(); x.beginPath(); x.moveTo(-36, 4); x.lineTo(-10, 30); x.lineTo(38, -26); x.stroke(); x.restore();
}
function strain(X, Y, r, k, u) {
  if (k <= 0) return;
  x.save(); x.globalAlpha = cl(k); x.strokeStyle = RED; x.lineWidth = 9; x.lineJoin = "round";
  x.beginPath();
  for (let i = 0; i <= 24; i++) {
    const A = (i / 24) * Math.PI * 2, R = r * (i % 2 ? 0.62 : 1) * (1 + 0.06 * Math.sin(u * 18 + i));
    const px = X + Math.cos(A) * R * (0.6 + 0.4 * k), py = Y + Math.sin(A) * R * 0.75 * (0.6 + 0.4 * k);
    i ? x.lineTo(px, py) : x.moveTo(px, py);
  }
  x.stroke(); x.restore();
}
function mat(X, Y, w, a = 1, c = VIOLET) {
  x.save(); x.globalAlpha = a; x.strokeStyle = c; x.lineWidth = 8; x.lineCap = "round";
  x.beginPath(); x.moveTo(X - w / 2, Y + 4); x.lineTo(X + w / 2, Y); x.stroke();
  x.globalAlpha = a * 0.5; x.beginPath(); x.moveTo(X - w / 2 + 10, Y + 20); x.lineTo(X + w / 2 - 6, Y + 17); x.stroke(); x.restore();
}
// vertical dashed gap marker between two heights
function gap(X, y0, y1, c, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.strokeStyle = c; x.lineWidth = 7; x.setLineDash([14, 12]); x.lineCap = "round";
  x.beginPath(); x.moveTo(X, y0); x.lineTo(X, lerp(y0, y1, cl(a * 1.3))); x.stroke();
  x.setLineDash([]); x.lineWidth = 8;
  x.beginPath(); x.moveTo(X - 22, y0); x.lineTo(X + 22, y0); x.moveTo(X - 22, y1); x.lineTo(X + 22, y1); x.stroke();
  x.restore();
}
// a weight block with a label, dropping onto a point
function weight(X, Y, label, c, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y - (1 - back(0, 1, a)) * 120);
  x.strokeStyle = c; x.lineWidth = 9; x.lineJoin = "round";
  x.beginPath(); x.moveTo(-95, 0); x.lineTo(95, 0); x.lineTo(70, -110); x.lineTo(-70, -110); x.closePath(); x.stroke();
  x.beginPath(); x.arc(0, -128, 22, Math.PI, 0); x.stroke();
  x.fillStyle = c; x.font = FONT(40); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(label, 0, -54);
  x.restore();
}

// ---------- side-view chalk person (faces left). Joints in units, origin on the floor, y up = negative. ----------
const POSE = {
  // seated tall on the floor, legs long to the left, hands by the hips
  sit:   { head: [76, -318], sh: [80, -226], bk: [84, -130], hip: [86, -34], k1: [-56, -30], f1: [-192, -24], k2: [-46, -30], f2: [-182, -24], e1: [62, -136], h1: [40, -44], e2: [74, -136], h2: [52, -44] },
  // yanking the toes: back rounded into a hunch, head down by the knees, hands hooked on the feet
  yank:  { head: [-92, -150], sh: [-24, -212], bk: [96, -190], hip: [86, -34], k1: [-56, -30], f1: [-192, -24], k2: [-46, -30], f2: [-182, -24], e1: [-110, -150], h1: [-196, -78], e2: [-98, -150], h2: [-186, -78] },
  // seated tall on a folded blanket (hips higher)
  sitB:  { head: [72, -376], sh: [78, -284], bk: [82, -188], hip: [86, -92], k1: [-54, -58], f1: [-192, -24], k2: [-44, -58], f2: [-182, -24], e1: [60, -196], h1: [40, -110], e2: [72, -196], h2: [52, -110] },
  // knees bent, back tall, hands on a strap around the feet
  strap: { head: [68, -376], sh: [74, -284], bk: [80, -188], hip: [86, -92], k1: [-46, -156], f1: [-150, -24], k2: [-36, -156], f2: [-140, -24], e1: [10, -230], h1: [-50, -190], e2: [22, -230], h2: [-38, -190] },
  // hinged from the hips with a long straight spine, chest leading, hands on the strap
  lead:  { head: [-118, -302], sh: [-52, -238], bk: [17, -165], hip: [86, -92], k1: [-46, -156], f1: [-150, -24], k2: [-36, -156], f2: [-140, -24], e1: [-110, -190], h1: [-120, -110], e2: [-98, -190], h2: [-108, -110] },
};
const POSE_OLD = {
  stand: { head: [-6, -560], sh: [0, -468], hip: [8, -282], k1: [2, -145], f1: [-38, -12], k2: [12, -145], f2: [-22, -12], e1: [-8, -370], h1: [-14, -270], e2: [12, -370], h2: [14, -270] },
  // straight-leg forward fold: hips on top, head hanging by the shins, hands on the floor
  fold:  { head: [-112, -74], sh: [-66, -150], hip: [44, -292], k1: [14, -150], f1: [-16, -12], k2: [26, -150], f2: [-2, -12], e1: [-62, -86], h1: [-50, -14], e2: [-50, -86], h2: [-38, -14] },
  // knees bent, still folded, chest on the thighs, head in front of the knees
  bent:  { head: [-152, -82], sh: [-104, -166], hip: [72, -236], k1: [-62, -150], f1: [-26, -12], k2: [-50, -150], f2: [-12, -12], e1: [-100, -92], h1: [-86, -14], e2: [-90, -92], h2: [-74, -14] },
  // halfway up: back rounded, knees soft, head still hanging (comes up last)
  half:  { head: [-150, -268], sh: [-96, -360], hip: [44, -258], k1: [-30, -148], f1: [-30, -12], k2: [-18, -148], f2: [-14, -12], e1: [-112, -268], h1: [-92, -190], e2: [-98, -268], h2: [-78, -190] },
  // almost up, head still a little down
  high:  { head: [-58, -500], sh: [-26, -420], hip: [18, -268], k1: [-12, -142], f1: [-34, -12], k2: [0, -142], f2: [-20, -12], e1: [-34, -330], h1: [-30, -238], e2: [-20, -330], h2: [-16, -238] },
  // pause: hands on the thighs, back flat, head level
  pause: { head: [-182, -392], sh: [-98, -360], hip: [44, -262], k1: [-34, -148], f1: [-30, -12], k2: [-22, -148], f2: [-14, -12], e1: [-96, -262], h1: [-40, -196], e2: [-82, -262], h2: [-28, -196] },
};
// wobble: rotate a pose around its feet
const ROTF = (P, a) => { if (!a) return P; const cx = 0, cy = -12, c = Math.cos(a), s = Math.sin(a), o = {}; for (const j in P) { const dx = P[j][0] - cx, dy = P[j][1] - cy; o[j] = [cx + dx * c - dy * s, cy + dx * s + dy * c]; } return o; };
// chain of poses along k 0..1
const chain = (list, k) => { const n = list.length - 1, f = cl(k) * n, i = Math.min(n - 1, Math.floor(f)); return LP(POSE[list[i]], POSE[list[i + 1]], sm(0, 1, f - i)); };
// spots / little stars circling the head
function spots(X, Y, r, k, u, c = RED) {
  if (k <= 0) return;
  x.save(); x.globalAlpha = cl(k); x.strokeStyle = c; x.lineWidth = 7; x.lineCap = "round";
  for (let i = 0; i < 5; i++) {
    const A = u * 2.6 + (i / 5) * Math.PI * 2, px = X + Math.cos(A) * r, py = Y + Math.sin(A) * r * 0.42 - 20, s = 16 * (0.6 + 0.4 * k);
    x.beginPath(); x.moveTo(px - s, py); x.lineTo(px + s, py); x.moveTo(px, py - s); x.lineTo(px, py + s); x.moveTo(px - s * 0.6, py - s * 0.6); x.lineTo(px + s * 0.6, py + s * 0.6); x.moveTo(px + s * 0.6, py - s * 0.6); x.lineTo(px - s * 0.6, py + s * 0.6); x.stroke();
  }
  x.restore();
}
// breathing rings in front of the chest
function breath(X, Y, k, u) {
  if (k <= 0) return;
  x.save(); x.strokeStyle = GREEN; x.lineWidth = 7;
  for (let i = 0; i < 3; i++) { const p = (u * 0.7 + i / 3) % 1; x.globalAlpha = cl(k) * (1 - p); x.beginPath(); x.arc(X, Y, 30 + p * 110, -0.9, 0.9); x.stroke(); }
  x.restore();
}
// curved arrow along an arc (head swing)
function arcArrow(X, Y, r, a0, a1, c, k, w = 14) {
  if (k <= 0) return;
  const a = lerp(a0, a1, cl(k));
  x.save(); x.strokeStyle = c; x.lineWidth = w; x.lineCap = "round";
  x.beginPath(); x.arc(X, Y, r, a0, a, a1 < a0); x.stroke();
  const ex = X + Math.cos(a) * r, ey = Y + Math.sin(a) * r, T = a + (a1 < a0 ? -Math.PI / 2 : Math.PI / 2), h = w * 2.6;
  x.beginPath(); x.moveTo(ex - h * Math.cos(T - 0.5), ey - h * Math.sin(T - 0.5)); x.lineTo(ex, ey); x.lineTo(ex - h * Math.cos(T + 0.5), ey - h * Math.sin(T + 0.5)); x.stroke();
  x.restore();
}
const LP = (A, B, k) => { const o = {}; for (const j in A) o[j] = [lerp(A[j][0], B[j][0], k), lerp(A[j][1], B[j][1], k)]; return o; };
// rotate a pose around its head (wobble)
const ROT = (P, a) => { if (!a) return P; const [cx, cy] = P.head, c = Math.cos(a), s = Math.sin(a), o = {}; for (const j in P) { const dx = P[j][0] - cx, dy = P[j][1] - cy; o[j] = [cx + dx * c - dy * s, cy + dx * s + dy * c]; } return o; };
function fig(X, Y, s, color, P, a = 1) {
  const W2 = (j) => [X + P[j][0] * s, Y + P[j][1] * s];
  const dim = mix(color, BG, 0.3);
  x.save(); x.globalAlpha = a; x.lineCap = "round"; x.lineJoin = "round";
  const limb = (c, w, ...js) => { x.strokeStyle = c; x.lineWidth = w * s; x.beginPath(); js.forEach((j, i) => { const [px, py] = W2(j); i ? x.lineTo(px, py) : x.moveTo(px, py); }); x.stroke(); };
  limb(dim, 22, "hip", "k2", "f2"); limb(dim, 20, "sh", "e2", "h2");
  { // torso: hip -> sh, bent through bk (a quadratic, so a hunch reads as a curve)
    const [ax, ay] = W2("hip"), [bx, by] = W2("bk"), [cx2, cy2] = W2("sh");
    const qx = 2 * bx - (ax + cx2) / 2, qy = 2 * by - (ay + cy2) / 2;
    x.strokeStyle = color; x.lineWidth = 30 * s; x.beginPath(); x.moveTo(ax, ay); x.quadraticCurveTo(qx, qy, cx2, cy2); x.stroke();
  }
  // feet: toes point up
  for (const f of ["f2", "f1"]) { const [fx, fy] = W2(f); x.strokeStyle = f === "f1" ? color : dim; x.lineWidth = 18 * s; x.beginPath(); x.moveTo(fx, fy); x.lineTo(fx - 10 * s, fy - 46 * s); x.stroke(); }
  // neck: from the shoulders to the edge of the head circle
  const [sx, sy] = W2("sh"), [hx, hy] = W2("head"), R = 42 * s, dx = hx - sx, dy = hy - sy, L = Math.hypot(dx, dy) || 1;
  x.strokeStyle = color; x.lineWidth = 22 * s; x.beginPath(); x.moveTo(sx, sy); x.lineTo(hx - (dx / L) * R, hy - (dy / L) * R); x.stroke();
  limb(color, 24, "hip", "k1", "f1"); limb(color, 22, "sh", "e1", "h1");
  x.lineWidth = 14 * s; x.beginPath(); x.arc(hx, hy, R, 0, Math.PI * 2); x.stroke();
  x.restore();
  return { W2, neck: [lerp(sx, hx, 0.45), lerp(sy, hy, 0.45)], head: [hx, hy], hip: W2("hip"), feet: W2("f1"), fore: W2("h1"), elbow: W2("e1") };
}
// front-view seated person for the brand card
const PB = { sit: { head: [0, -285], sh: [0, -215], hip: [0, -70], kL: [-100, -38], fL: [30, -18], kR: [100, -38], fR: [-30, -18], eL: [-66, -130], hL: [-88, -50], eR: [66, -130], hR: [88, -50] } };
function person(X, Y, p, s, color) {
  const W2 = (j) => [X + p[j][0] * s, Y + p[j][1] * s];
  x.save(); x.lineCap = "round"; x.lineJoin = "round"; x.strokeStyle = color;
  const limb = (w, ...js) => { x.lineWidth = w; x.beginPath(); js.forEach((j, i) => { const [px, py] = W2(j); i ? x.lineTo(px, py) : x.moveTo(px, py); }); x.stroke(); };
  limb(28 * s, "sh", "hip"); limb(22 * s, "hip", "kL", "fL"); limb(22 * s, "hip", "kR", "fR"); limb(22 * s, "sh", "eL", "hL"); limb(22 * s, "sh", "eR", "hR");
  const [hx, hy] = W2("head"); x.lineWidth = 14 * s; x.beginPath(); x.arc(hx, hy, 42 * s, 0, Math.PI * 2); x.stroke();
  x.restore();
}
function drawInk(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.clearRect(0, 0, 1080, 1920);
  const cut = 1 - sm(-LEAD, 0.22 - LEAD, u);
  const z = 1 + 0.035 * cl(u / Math.max(1, d)) + 0.05 * cut * cut;
  x.save(); x.translate(CX, 900); x.scale(z, z); x.translate(-CX, -900);

  const FY = 1150, SC = 1.5, PX = CX + 40; // floor above the caption pill (~1265-1320)
  const blanket = (k, c = GREEN) => { // folded blanket under the hips, drops in with k
    if (k <= 0) return;
    const X0 = PX + 0 * SC, X1 = PX + 170 * SC, Y0 = FY - 2, H = 56 * SC, dy = (1 - back(0, 1, k)) * -160;
    x.save(); x.globalAlpha = cl(k * 1.5); x.strokeStyle = c; x.lineWidth = 9; x.lineJoin = "round";
    rr(X0, Y0 - H + dy, X1 - X0, H, 16); x.stroke();
    x.lineWidth = 6; x.globalAlpha *= 0.7;
    for (let i = 1; i <= 2; i++) { x.beginPath(); x.moveTo(X0 + 14, Y0 - H + dy + (H * i) / 3); x.lineTo(X1 - 14, Y0 - H + dy + (H * i) / 3); x.stroke(); }
    x.restore();
  };
  const strap = (B, k) => { // strap from the hands around the soles
    if (k <= 0) return;
    const [hx, hy] = B.W2("h1"), [fx, fy] = B.W2("f1");
    const tx = fx - 26, ty1 = fy - 62, ty2 = fy + 2;
    x.save(); x.globalAlpha = cl(k * 1.4); x.strokeStyle = ORANGE; x.lineWidth = 9; x.lineCap = "round"; x.lineJoin = "round";
    const e = cl(k);
    x.beginPath(); x.moveTo(hx, hy); x.lineTo(lerp(hx, tx, e), lerp(hy, ty1, e));
    if (e >= 1) { x.lineTo(tx, ty2); x.lineTo(hx + 6, hy + 10); }
    x.stroke(); x.restore();
  };
  // a curved line hugging the back: red = rounded, green = long and straight
  const spine = (B, c, k) => {
    if (k <= 0) return;
    const [ax, ay] = B.W2("hip"), [bx, by] = B.W2("bk"), [sx, sy] = B.W2("sh");
    const qx = 2 * bx - (ax + sx) / 2 + 40, qy = 2 * by - (ay + sy) / 2 - 40;
    x.save(); x.globalAlpha = cl(k); x.strokeStyle = c; x.lineWidth = 8; x.setLineDash([16, 14]); x.lineCap = "round";
    x.beginPath(); x.moveTo(ax + 40, ay - 30); x.quadraticCurveTo(qx, qy, sx + 30, sy - 40); x.stroke(); x.restore();
  };
  if (id === "s1") {
    // sitting tall, then on "yank" grabs the toes: back rounds, turns red
    const Yk = sm(at("s1", "yank") - 0.05, at("s1", "yank") + 0.3, u);
    mat(CX, FY, 820, 1);
    const B = fig(PX, FY, SC, Yk > 0.3 ? RED : VIOLET, LP(POSE.sit, POSE.yank, Yk));
    tag("SEATED FORWARD FOLD", CX, 700, VIOLET, on("s1", "seated", u) * (1 - Yk), 44);
    tag("YANK!", 220, 760, RED, Yk, 56);
    const [hx, hy] = B.W2("h1");
    if (Yk > 0.5) { const p = 0.5 + 0.5 * Math.sin(u * 14); arrow(hx + 40, hy - 70, hx + 130 + 20 * p, hy - 120, RED, Yk, 11); }
  }
  if (id === "s2") {
    // hands hooked on the feet, the back rounds into a hunch (dashed red curve)
    mat(CX, FY, 820, 1);
    const B = fig(PX, FY, SC, RED, ROTF(POSE.yank, 0.012 * Math.sin(u * 9)));
    const [hx, hy] = B.W2("h1");
    ring(hx, hy, 58, RED, on("s2", "grabbing", u, 0.05, 0.25), 8);
    tag("GRAB", 200, 860, RED, on("s2", "grabbing", u, 0.05, 0.25), 50);
    const Rd = on("s2", "rounds", u, 0.05, 0.3);
    spine(B, RED, Rd);
    tag("ROUNDED", 830, 700, RED, Rd, 52);
  }
  if (id === "s3") {
    // strain on the lower back, pull arrows from the hands
    mat(CX, FY, 820, 1);
    const B = fig(PX, FY, SC, RED, ROTF(POSE.yank, 0.02 * Math.sin(u * 11)));
    const [lx, ly] = B.W2("hip"), [bx, by] = B.W2("bk");
    const Lw = on("s3", "lower", u, 0.05, 0.3);
    strain(lerp(lx, bx, 0.45) + 44, lerp(ly, by, 0.45), 70, Lw, u);
    tag("LOWER BACK", 830, 700, RED, Lw, 50);
    const Pl = on("s3", "pulling", u, 0.05, 0.3);
    const [hx, hy] = B.W2("h1"), p = 0.5 + 0.5 * Math.sin(u * 16);
    arrow(lerp(lx, bx, 0.45) + 130, lerp(ly, by, 0.45) - 10, hx + 60 + 14 * p, hy - 10, RED, Pl, 11);
    tag("DOING THE PULLING", 340, 640, RED, Pl, 42);
  }
  if (id === "s4") {
    // green: a folded blanket drops under the hips, sitting up tall on it
    const Bl = sm(at("s4", "folded") - 0.15, at("s4", "blanket") + 0.2, u);
    const Up = sm(at("s4", "sit") - 0.05, at("s4", "sit") + 0.45, u);
    mat(CX, FY, 820, 1, GREEN);
    blanket(Bl);
    const P = LP(POSE.yank, POSE.sit, Up);
    const B = fig(PX, FY, SC, Up > 0.3 ? GREEN : RED, LP(P, POSE.sitB, Bl));
    tag("SIT UP", 230, 700, GREEN, Up * (1 - on("s4", "blanket", u, 0.05, 0.25)), 50);
    tag("FOLDED BLANKET", 800, 1040, GREEN, on("s4", "blanket", u, 0.05, 0.25), 40);
    check(240, 760, 0.55, sm(at("s4", "blanket") + 0.25, at("s4", "blanket") + 0.6, u));
  }
  if (id === "s5") {
    // knees bend, then a strap loops around the feet
    const Bd = sm(at("s5", "bend") - 0.05, at("s5", "bend") + 0.45, u);
    const St = sm(at("s5", "strap") - 0.15, at("s5", "strap") + 0.4, u);
    mat(CX, FY, 820, 1, GREEN);
    blanket(1);
    const B = fig(PX, FY, SC, GREEN, LP(POSE.sitB, POSE.strap, Bd));
    const [kx, ky] = B.W2("k1");
    ring(kx, ky, 42, ORANGE, on("s5", "knees", u, 0.05, 0.3), 7);
    tag("BEND YOUR KNEES", 330, 700, GREEN, on("s5", "knees", u, 0.05, 0.25) * (1 - St), 42);
    strap(B, St);
    tag("STRAP", 230, 760, ORANGE, St, 52);
  }
  if (id === "s6") {
    // hinge from the hips, back long, chest first; stop where it's easy
    const Ld = sm(at("s6", "lead") - 0.05, at("s6", "chest") + 0.5, u);
    mat(CX, FY, 820, 1, GREEN);
    blanket(1);
    const B = fig(PX, FY, SC, GREEN, LP(POSE.strap, POSE.lead, Ld));
    strap(B, 1);
    const [sx, sy] = B.W2("sh");
    arrow(sx - 30, sy + 60, sx - 190, sy - 20, GREEN, on("s6", "chest", u, 0.05, 0.3), 12);
    tag("CHEST FIRST", 280, 640, GREEN, on("s6", "chest", u, 0.05, 0.25) * (1 - on("s6", "stop", u, 0.05, 0.2)), 46);
    spine(B, GREEN, on("s6", "chest", u, 0.1, 0.4));
    tag("STOP WHERE IT'S EASY", CX, 640, GREEN, on("s6", "stop", u, 0.05, 0.25), 42);
    check(860, 820, 0.5, sm(at("s6", "easy") + 0.1, at("s6", "easy") + 0.45, u));
  }
  if (id === "s7") {
    mat(CX, 1180, 560, 0.7, GREEN);
    x.save(); x.globalAlpha = 0.85; fig(CX - 30, 1180, 0.6, GREEN, POSE.lead); x.restore();
  }
  x.restore();

  if (id === "s1") { words(["NEVER YANK", "YOUR TOES"], RED, 330, 0.0, 1, 150, Math.max(flash(u, 0.05), flash(u, at("s1", "yank")))); underline(500, 640, sm(0.4, 0.9, u), RED); }
  if (id === "s2") words(["BACK", "ROUNDS"], RED, 330, 0.0, 1, 150, flash(u, at("s2", "rounds")) * 0.6);
  if (id === "s3") words(["LOW BACK", "PULLS"], RED, 330, 0.0, 1, 150, flash(u, at("s3", "pulling")) * 0.6);
  if (id === "s4") words(["SIT ON A", "BLANKET"], GREEN, 330, 0.0, 1, 150, flash(u, at("s4", "blanket")) * 0.6);
  if (id === "s5") words(["BEND KNEES", "USE A STRAP"], GREEN, 330, 0.0, 1, 150, flash(u, at("s5", "strap")) * 0.6);
  if (id === "s6") words(["CHEST", "LEADS"], GREEN, 330, 0.0, 1, 150, flash(u, at("s6", "chest")) * 0.6);
  if (id === "s7") {
    words(["LONG SPINE FIRST"], ORANGE, 590, 0.0, 1, 150, flash(u, 0.05));
    words(["TOES CAN WAIT"], ORANGE, 760, at("s7", "toes") - 0.05, 1, 150, flash(u, at("s7", "toes")));
    underline(860, 640, sm(at("s7", "toes"), at("s7", "toes") + 0.4, u), ORANGE);
  }
  if (id === "s8") {
    const [c1 = "DOWNLOAD", c2 = "YOGAFLOW"] = BRAND.cta || [];
    const k = back(0.0, 0.35, u);
    x.save(); x.translate(CX, 560); x.scale(k, k);
    x.strokeStyle = VIOLET; x.lineWidth = 12; x.lineCap = "round"; x.beginPath(); x.arc(0, 0, 120, 0, Math.PI * 2); x.stroke();
    x.strokeStyle = GREEN; x.lineWidth = 10; x.beginPath(); x.arc(0, 0, 155, u * 2, u * 2 + 1.4); x.stroke();
    x.restore();
    person(CX, 560 + 95 * k, PB.sit, 0.62 * Math.max(0.01, k), VIOLET);
    words([c1], WHITE, 800, 0.15, 1, 130);
    words([c2], VIOLET, 950, 0.3, 1, 150);
    if (BRAND.sub) tag(BRAND.sub, CX, 1110, GREEN, sm(0.5, 0.75, u), 50);
  }
}
function frame(t) {
  drawInk(t);
  ink.setTransform(1, 0, 0, 1, 0, 0);
  ink.save(); ink.globalCompositeOperation = "destination-out"; ink.drawImage(grainC, 0, 0); ink.restore();
  out.setTransform(1, 0, 0, 1, 0, 0);
  out.drawImage(boardC, 0, 0);
  out.drawImage(inkC, 0, 0);
  const { u } = sceneOf(t);
  const e = sm(-LEAD, 0.3 - LEAD, u);
  if (e > 0 && e < 1) {
    const ex = lerp(-260, 1340, e), ey = lerp(1250, 600, e);
    out.save();
    const sg = out.createLinearGradient(ex - 700, 0, ex, 0); sg.addColorStop(0, "rgba(255,255,255,0)"); sg.addColorStop(1, "rgba(255,255,255,0.10)");
    out.fillStyle = sg; out.translate(ex, ey); out.rotate(-0.42); out.fillRect(-700, -110, 700, 220);
    out.fillStyle = "#3b3b46"; out.fillRect(-10, -120, 120, 240); out.fillStyle = "#b07a45"; out.fillRect(60, -120, 70, 240);
    out.restore();
  }
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["seatedfold-chalk"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
