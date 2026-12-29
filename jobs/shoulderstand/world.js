// shoulderstand (YogaFlow 47) - CHALKBOARD style (kit from headstand, YogaFlow 42).
// NEVER TURN YOUR HEAD IN SHOULDERSTAND: weight sits on the shoulders and neck, turning the head twists the neck under
// that load. Right way: folded blanket under the shoulders, gaze toward the chest, head still; to look around come
// down first; neck feels it? legs up the wall. Side view, lying with the head on the left. Time only from hf-seek.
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
  // lying on the back, head on the left, legs along the floor to the right
  flat: { head: [-90, -42], sh: [0, -30], hip: [230, -30], k1: [330, -95], f1: [425, -20], k2: [322, -90], f2: [415, -16], e1: [70, -16], h1: [170, -16], e2: [60, -14], h2: [160, -14] },
  // shoulderstand: shoulders on the floor, torso + legs straight up, hands on the back, elbows down
  ss:   { head: [-90, -42], sh: [0, -30], hip: [10, -260], k1: [15, -380], f1: [20, -495], k2: [5, -380], f2: [0, -495], e1: [75, -18], h1: [32, -145], e2: [85, -18], h2: [42, -135] },
  // same on a folded blanket (shoulders 40 up, head stays on the floor)
  bl:   { head: [-95, -42], sh: [0, -70], hip: [10, -300], k1: [15, -420], f1: [20, -535], k2: [5, -420], f2: [0, -535], e1: [75, -58], h1: [32, -185], e2: [85, -58], h2: [42, -175] },
  // legs up the wall: lying, hips by the wall, legs straight up it
  wall: { head: [-180, -42], sh: [-90, -30], hip: [140, -35], k1: [148, -155], f1: [152, -270], k2: [143, -155], f2: [147, -270], e1: [-30, -16], h1: [50, -16], e2: [-40, -14], h2: [40, -14] },
};
const UP = -Math.PI / 2; // nose straight up
const CHEST = UP + 0.55, TURNED = UP - 1.25;
const LP = (A, B, k) => { const o = {}; for (const j in A) o[j] = [lerp(A[j][0], B[j][0], k), lerp(A[j][1], B[j][1], k)]; return o; };
// rotate a pose around its head (wobble)
const ROT = (P, a) => { if (!a) return P; const [cx, cy] = P.head, c = Math.cos(a), s = Math.sin(a), o = {}; for (const j in P) { const dx = P[j][0] - cx, dy = P[j][1] - cy; o[j] = [cx + dx * c - dy * s, cy + dx * s + dy * c]; } return o; };
function fig(X, Y, s, color, P, a = 1, nose = UP) {
  const W2 = (j) => [X + P[j][0] * s, Y + P[j][1] * s];
  const dim = mix(color, BG, 0.3);
  x.save(); x.globalAlpha = a; x.lineCap = "round"; x.lineJoin = "round";
  const limb = (c, w, ...js) => { x.strokeStyle = c; x.lineWidth = w * s; x.beginPath(); js.forEach((j, i) => { const [px, py] = W2(j); i ? x.lineTo(px, py) : x.moveTo(px, py); }); x.stroke(); };
  limb(dim, 22, "hip", "k2", "f2"); limb(dim, 20, "sh", "e2", "h2");
  limb(color, 30, "sh", "hip");
  // neck: from the shoulders to the edge of the head circle
  const [sx, sy] = W2("sh"), [hx, hy] = W2("head"), R = 42 * s, dx = hx - sx, dy = hy - sy, L = Math.hypot(dx, dy) || 1;
  x.strokeStyle = color; x.lineWidth = 22 * s; x.beginPath(); x.moveTo(sx, sy); x.lineTo(hx - (dx / L) * R, hy - (dy / L) * R); x.stroke();
  limb(color, 24, "hip", "k1", "f1"); limb(color, 22, "sh", "e1", "h1");
  x.lineWidth = 14 * s; x.beginPath(); x.arc(hx, hy, R, 0, Math.PI * 2); x.stroke();
  // face: a nose out of the head circle + an eye, so the viewer sees where the head points
  x.lineWidth = 14 * s; x.beginPath(); x.moveTo(hx + Math.cos(nose) * R, hy + Math.sin(nose) * R); x.lineTo(hx + Math.cos(nose) * R * 1.55, hy + Math.sin(nose) * R * 1.55); x.stroke();
  x.fillStyle = color; x.beginPath(); x.arc(hx + Math.cos(nose - 0.75) * R * 0.5, hy + Math.sin(nose - 0.75) * R * 0.5, 9 * s, 0, Math.PI * 2); x.fill();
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
// a curved arrow around a point (head turning)
function curl(X, Y, r, a0, a1, c, k, w = 10) {
  if (k <= 0) return;
  const e = lerp(a0, a1, cl(k)), dir = Math.sign(a1 - a0) || 1;
  x.save(); x.strokeStyle = c; x.lineWidth = w; x.lineCap = "round"; x.lineJoin = "round";
  x.beginPath(); x.arc(X, Y, r, a0, e, dir < 0); x.stroke();
  const ex = X + Math.cos(e) * r, ey = Y + Math.sin(e) * r, T = e + dir * Math.PI / 2, h = w * 2.4;
  x.beginPath(); x.moveTo(ex - h * Math.cos(T - 0.5), ey - h * Math.sin(T - 0.5)); x.lineTo(ex, ey); x.lineTo(ex - h * Math.cos(T + 0.5), ey - h * Math.sin(T + 0.5)); x.stroke();
  x.restore();
}
// dashed eye line from the head along the nose direction (where the person looks)
function gazeLine(head, ang, len, c, k, s = 1) {
  if (k <= 0) return;
  const r0 = 70 * s, x0 = head[0] + Math.cos(ang) * r0, y0 = head[1] + Math.sin(ang) * r0;
  const L = len * cl(k * 1.3), x1 = x0 + Math.cos(ang) * L, y1 = y0 + Math.sin(ang) * L;
  x.save(); x.globalAlpha = cl(k * 1.5); x.strokeStyle = c; x.lineWidth = 9; x.lineCap = "round"; x.setLineDash([18, 14]);
  x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke(); x.setLineDash([]);
  x.lineWidth = 7; x.beginPath(); x.arc(x1, y1, 16, 0, Math.PI * 2); x.stroke();
  x.restore();
}
// a folded blanket under the shoulders (units, origin on the floor), drops in along a
function blanket(X, Y, s, a, c = VIOLET) {
  if (a <= 0) return;
  const k = back(0, 1, a);
  x.save(); x.globalAlpha = cl(a * 1.5); x.translate(0, -(1 - k) * 160);
  x.strokeStyle = c; x.lineWidth = 8; x.lineJoin = "round";
  rr(X - 45 * s, Y - 40 * s, 215 * s, 40 * s, 10 * s); x.stroke();
  x.lineWidth = 5; x.beginPath(); x.moveTo(X - 35 * s, Y - 27 * s); x.lineTo(X + 160 * s, Y - 27 * s); x.moveTo(X - 35 * s, Y - 14 * s); x.lineTo(X + 160 * s, Y - 14 * s); x.stroke();
  x.restore();
}
// a wall line on the right
function wallLine(X, Y, h, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.strokeStyle = VIOLET; x.lineWidth = 12; x.lineCap = "round";
  x.beginPath(); x.moveTo(X, Y); x.lineTo(X, Y - h * cl(a * 1.3)); x.stroke();
  x.lineWidth = 5; for (let i = 0; i < 6; i++) { const yy = Y - 40 - i * (h / 6); if (yy < Y - h * cl(a * 1.3)) break; x.beginPath(); x.moveTo(X, yy); x.lineTo(X + 34, yy - 30); x.stroke(); }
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

  const FY = 1170, SC = 1.2, FX = 400; // floor above the caption pill (~1265-1320); shoulders at FX
  if (id === "s1") {
    // lying flat, rolls up into shoulderstand on "shoulderstand"; on "turn" the head swings to the side, red
    const Up = on("s1", "shoulderstand", u, 0.05, 0.75);
    const Tu = on("s1", "turn", u, 0.05, 0.45);
    const Lk = on("s1", "look", u, 0.05, 0.25);
    mat(CX, FY, 860, 1);
    const B = fig(FX, FY, SC, Tu > 0.3 ? RED : VIOLET, LP(POSE.flat, POSE.ss, Up), 1, lerp(UP, TURNED, Tu) + 0.12 * Math.sin(u * 6) * Lk);
    tag("SHOULDERSTAND", 760, 700, VIOLET, on("s1", "shoulderstand", u, 0.05, 0.2) * (1 - Tu), 44);
    curl(B.head[0], B.head[1], 112, UP, TURNED, RED, Tu, 12);
    gazeLine(B.head, lerp(UP, TURNED, Tu), 110, RED, Lk, SC);
    tag("LOOK AROUND?", 230, 860, RED, Lk, 44);
  }
  if (id === "s2") {
    // the whole body stacks on the shoulders + neck: arrows down the legs, rings on shoulders and neck
    const We = on("s2", "weight", u, 0.05, 0.5);
    const Sh = on("s2", "shoulders", u, 0.05, 0.3);
    const Ne = on("s2", "neck", u, 0.05, 0.3);
    mat(CX, FY, 860, 1);
    const B = fig(FX, FY, SC, RED, ROT(POSE.ss, 0.015 * Math.sin(u * 5)));
    arrow(B.feet[0] + 120, B.feet[1] + 10, B.feet[0] + 120, FY - 120, RED, We, 14);
    tag("BODY WEIGHT", 790, 700, RED, We, 42);
    ring(FX + 10, FY - 30, 62, RED, Sh, 9);
    tag("SHOULDERS", 790, 1000, RED, Sh, 42);
    ring(B.neck[0], B.neck[1], 52, RED, Ne, 9);
    tag("NECK", 210, 980, RED, Ne, 46);
  }
  if (id === "s3") {
    // turn the head: nose swings, curl arrow, strain star on the neck under the load
    const Tu = on("s3", "turn", u, 0.05, 0.4);
    const Tw = on("s3", "twists", u, 0.05, 0.3);
    const Lo = on("s3", "load", u, 0.05, 0.3);
    mat(CX, FY, 860, 1);
    const sway = 0.1 * Math.sin(u * 7) * Tw;
    const B = fig(FX, FY, SC, RED, POSE.ss, 1, lerp(UP, TURNED, Tu) + sway);
    curl(B.head[0], B.head[1], 112, UP, TURNED, RED, Tu, 12);
    gazeLine(B.head, lerp(UP, TURNED, Tu) + sway, 110, RED, Tu, SC);
    strain(B.neck[0], B.neck[1], 80, Tw, u);
    tag("TWIST", 200, 960, RED, Tw, 48);
    arrow(B.feet[0] + 120, B.feet[1] + 10, B.feet[0] + 120, FY - 120, RED, Lo, 14);
    tag("UNDER LOAD", 790, 700, RED, Lo, 42);
  }
  if (id === "s4") {
    // green: a folded blanket drops under the shoulders, the shoulders lift onto it, the head stays on the mat
    const Bl = on("s4", "blanket", u, 0.1, 0.5);
    const Sh = on("s4", "shoulders", u, 0.05, 0.5);
    mat(CX, FY, 860, 1, GREEN);
    blanket(FX, FY, SC, Bl);
    fig(FX, FY, SC, Bl > 0.3 ? GREEN : RED, LP(POSE.ss, POSE.bl, Sh));
    tag("FOLDED BLANKET", 760, 1040, VIOLET, Bl, 40);
    tag("HEAD ON THE MAT", 250, 960, GREEN, sm(at("s4", "shoulders") + 0.4, at("s4", "shoulders") + 0.6, u), 40);
    check(780, 720, 0.5, sm(at("s4", "shoulders") + 0.3, at("s4", "shoulders") + 0.7, u));
  }
  if (id === "s5") {
    // gaze toward the chest (nose turns to the chest, gaze arrow), head still (ring + check)
    const Ga = on("s5", "gaze", u, 0.05, 0.4);
    const Ch = on("s5", "chest", u, 0.05, 0.3);
    const St = on("s5", "still", u, 0.05, 0.3);
    mat(CX, FY, 860, 1, GREEN);
    blanket(FX, FY, SC, 1);
    const B = fig(FX, FY, SC, GREEN, POSE.bl, 1, lerp(UP, CHEST, Ga));
    gazeLine(B.head, CHEST, 120, GREEN, Ch, SC);
    tag("TO YOUR CHEST", 760, 720, GREEN, Ch, 42);
    ring(B.head[0], B.head[1], 72, VIOLET, St, 8);
    tag("HEAD STILL", 230, 930, VIOLET, St, 44);
    check(780, 880, 0.5, sm(at("s5", "still") + 0.2, at("s5", "still") + 0.6, u));
  }
  if (id === "s6") {
    // come down first (roll down flat), neck feels it? (ring), legs up the wall (scoot, wall, legs up)
    const Cd = on("s6", "come", u, 0.1, 0.8);
    const Ne = on("s6", "neck", u, 0.05, 0.3);
    const Lg = on("s6", "legs", u, 0.05, 0.8);
    const Wl = on("s6", "legs", u, 0.3, 0.2);
    mat(CX, FY, 860, 1, GREEN);
    blanket(FX, FY, SC, 1 - Cd);
    const P = Lg > 0 ? LP(POSE.flat, POSE.wall, Lg) : LP(POSE.bl, POSE.flat, Cd);
    const B = fig(FX, FY, SC, GREEN, P);
    tag("LOOK AROUND?", 250, 760, VIOLET, on("s6", "around", u, 0.05, 0.2) * (1 - Cd), 42);
    tag("THEN LOOK", 760, 860, GREEN, sm(at("s6", "first") - 0.1, at("s6", "first") + 0.1, u) * (1 - Ne), 42);
    ring(B.neck[0], B.neck[1], 52, VIOLET, Ne * (1 - Lg), 8);
    tag("FEEL IT?", 250, 960, VIOLET, Ne * (1 - Lg), 44);
    wallLine(FX + 185 * SC, FY, 560, Wl);
    check(830, 720, 0.5, sm(at("s6", "wall") + 0.1, at("s6", "wall") + 0.45, u));
  }
  if (id === "s7") {
    mat(CX, 1210, 560, 0.7, GREEN);
    x.save(); x.globalAlpha = 0.85; blanket(CX - 20, 1210, 0.42, 1); fig(CX - 20, 1210, 0.42, GREEN, POSE.bl, 1, CHEST); x.restore();
  }
  x.restore();

  if (id === "s1") { words(["NEVER TURN", "YOUR HEAD"], RED, 330, 0.0, 1, 150, Math.max(flash(u, 0.05), flash(u, at("s1", "turn")))); underline(500, 640, sm(0.4, 0.9, u), RED); }
  if (id === "s2") words(["WEIGHT ON", "YOUR NECK"], RED, 330, 0.0, 1, 150, flash(u, at("s2", "neck")) * 0.6);
  if (id === "s3") words(["NECK TWISTS", "UNDER LOAD"], RED, 330, 0.0, 1, 150, flash(u, at("s3", "twists")) * 0.6);
  if (id === "s4") words(["FOLD A", "BLANKET"], GREEN, 330, 0.0, 1, 150, flash(u, at("s4", "blanket")) * 0.6);
  if (id === "s5") words(["GAZE UP", "HEAD STILL"], GREEN, 330, 0.0, 1, 150, flash(u, at("s5", "still")) * 0.6);
  if (id === "s6") {
    const sw = sm(at("s6", "legs") - 0.2, at("s6", "legs") - 0.02, u);
    words(["COME DOWN", "FIRST"], GREEN, 330, 0.0, 1 - sw, 150, flash(u, at("s6", "come")) * 0.6);
    words(["LEGS UP", "THE WALL"], GREEN, 330, at("s6", "legs") - 0.05, sw, 150, flash(u, at("s6", "wall")) * 0.6);
  }
  if (id === "s7") {
    words(["EYES UP."], ORANGE, 640, 0.0, 1, 150, flash(u, 0.05));
    words(["HEAD STILL."], ORANGE, 840, at("s7", "head") - 0.05, 1, 150, flash(u, at("s7", "head")));
    underline(950, 700, sm(at("s7", "head"), at("s7", "head") + 0.4, u), ORANGE);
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
window.__hf.buildReady["headstand-chalk"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
