// hero-block (YogaFlow 48) - CHALKBOARD style (kit from camel, YogaFlow 45).
// NEVER FORCE YOUR SEAT DOWN in hero pose: hips can't reach the floor, pushing them down puts the strain on the knees.
// Right way: a block under the seat, knees together, sit tall; ankles feel it? towel under them; knees hurt? come out.
// Side view, one chalk person kneeling, facing left. s1-s3 red, s4-s6 green, s7 orange end card, s8 brand. Time only from hf-seek.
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
  const b = boardC.getContext("2d"), r = rng(45);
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
  X = Math.min(X, 930 - w / 2); X = Math.max(X, 70 + w / 2);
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
// vertical dashed line between two heights (hips over knees)
function plumb(X, y0, y1, c, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.strokeStyle = c; x.lineWidth = 7; x.setLineDash([14, 12]); x.lineCap = "round";
  x.beginPath(); x.moveTo(X, y0); x.lineTo(X, lerp(y0, y1, cl(a * 1.3))); x.stroke();
  x.restore();
}
// breathing rings in front of the chest
function breath(X, Y, k, u) {
  if (k <= 0) return;
  x.save(); x.strokeStyle = GREEN; x.lineWidth = 7;
  for (let i = 0; i < 3; i++) { const p = (u * 0.7 + i / 3) % 1; x.globalAlpha = cl(k) * (1 - p); x.beginPath(); x.arc(X, Y, 30 + p * 110, Math.PI - 0.9, Math.PI + 0.9); x.stroke(); }
  x.restore();
}

// ---------- side-view chalk person KNEELING (faces left). Joints in units, origin on the floor, y up = negative. ----------
// Proportions from the standing chalk figure: thigh ~137, shin ~133, torso ~186, neck+head ~92, arm 2 x ~95.
const POSE = {
  // kneeling tall: hips over the knees, shins flat behind, hands resting on the thighs
  // fc = the way the face points (nose), so a head thrown back reads as a back bend, not a bow
  kneel: { head: [-22, -438], sh: [-16, -346], bk: [-14, -252], hip: [-10, -158], k1: [-10, -22], f1: [122, -14], k2: [2, -22], f2: [134, -14], e1: [-56, -262], h1: [-70, -170], e2: [-44, -262], h2: [-58, -170], fc: [-1, 0] },
  // hips hovering above the floor between the heels (can't reach), torso tall
  hover: { head: [84, -392], sh: [88, -300], bk: [92, -208], hip: [96, -118], k1: [-10, -22], f1: [122, -14], k2: [2, -22], f2: [134, -14], e1: [66, -206], h1: [4, -134], e2: [78, -206], h2: [16, -134], fc: [-1, 0] },
  // forced: seat pushed all the way down to the floor, torso hunches a little forward
  forced: { head: [50, -320], sh: [70, -232], bk: [92, -146], hip: [104, -58], k1: [-10, -22], f1: [122, -14], k2: [2, -22], f2: [134, -14], e1: [44, -150], h1: [-6, -78], e2: [56, -150], h2: [6, -78], fc: [-0.95, 0.3] },
  // on the block: seat on the block top (~-110), torso tall, hands on the thighs
  block: { head: [92, -394], sh: [96, -302], bk: [100, -210], hip: [104, -118], k1: [-10, -22], f1: [122, -14], k2: [2, -22], f2: [134, -14], e1: [70, -206], h1: [8, -132], e2: [82, -206], h2: [20, -132], fc: [-1, 0] },
  // block, sitting extra tall (chest a touch lifted)
  tall:  { head: [86, -412], sh: [92, -318], bk: [98, -220], hip: [104, -118], k1: [-10, -22], f1: [122, -14], k2: [2, -22], f2: [134, -14], e1: [68, -218], h1: [8, -134], e2: [80, -218], h2: [20, -134], fc: [-1, -0.15] },
};
const LP = (A, B, k) => { const o = {}; for (const j in A) o[j] = [lerp(A[j][0], B[j][0], k), lerp(A[j][1], B[j][1], k)]; return o; };
// wobble: rotate the upper body around the hips
const ROTH = (P, a) => { if (!a) return P; const [cx, cy] = P.hip, c = Math.cos(a), s = Math.sin(a), o = {}; for (const j in P) { if (/^(k|f)/.test(j)) { o[j] = P[j]; continue; } const dx = P[j][0] - cx, dy = P[j][1] - cy; o[j] = [cx + dx * c - dy * s, cy + dx * s + dy * c]; } return o; };
function fig(X, Y, s, color, P, a = 1) {
  const W2 = (j) => [X + P[j][0] * s, Y + P[j][1] * s];
  const dim = mix(color, BG, 0.3);
  x.save(); x.globalAlpha = a; x.lineCap = "round"; x.lineJoin = "round";
  const limb = (c, w, ...js) => { x.strokeStyle = c; x.lineWidth = w * s; x.beginPath(); js.forEach((j, i) => { const [px, py] = W2(j); i ? x.lineTo(px, py) : x.moveTo(px, py); }); x.stroke(); };
  limb(dim, 22, "hip", "k2", "f2"); limb(dim, 20, "sh", "e2", "h2");
  { // torso: hip -> sh, bent through bk (a quadratic, so a crunch reads as a curve)
    const [ax, ay] = W2("hip"), [bx, by] = W2("bk"), [cx2, cy2] = W2("sh");
    const qx = 2 * bx - (ax + cx2) / 2, qy = 2 * by - (ay + cy2) / 2;
    x.strokeStyle = color; x.lineWidth = 30 * s; x.beginPath(); x.moveTo(ax, ay); x.quadraticCurveTo(qx, qy, cx2, cy2); x.stroke();
  }
  // feet: tops of the feet flat on the mat, pointing back
  for (const f of ["f2", "f1"]) { const [fx, fy] = W2(f); x.strokeStyle = f === "f1" ? color : dim; x.lineWidth = 18 * s; x.beginPath(); x.moveTo(fx, fy); x.lineTo(fx + 40 * s, fy + 2 * s); x.stroke(); }
  // neck: from the shoulders to the edge of the head circle
  const [sx, sy] = W2("sh"), [hx, hy] = W2("head"), R = 42 * s, dx = hx - sx, dy = hy - sy, L = Math.hypot(dx, dy) || 1;
  x.strokeStyle = color; x.lineWidth = 22 * s; x.beginPath(); x.moveTo(sx, sy); x.lineTo(hx - (dx / L) * R, hy - (dy / L) * R); x.stroke();
  limb(color, 24, "hip", "k1", "f1"); limb(color, 22, "sh", "e1", "h1");
  x.lineWidth = 14 * s; x.beginPath(); x.arc(hx, hy, R, 0, Math.PI * 2); x.stroke();
  if (P.fc) { // nose + eye: which way the face points
    const fl = Math.hypot(P.fc[0], P.fc[1]) || 1, ux = P.fc[0] / fl, uy = P.fc[1] / fl, px = -uy, py = ux; // p = toward the forehead
    const bx = hx + ux * R, by = hy + uy * R;
    x.lineWidth = 11 * s; x.beginPath();
    x.moveTo(bx + px * 14 * s, by + py * 14 * s); x.lineTo(bx + ux * 22 * s - px * 4 * s, by + uy * 22 * s - py * 4 * s); x.lineTo(bx - px * 6 * s, by - py * 6 * s); x.stroke();
    x.fillStyle = color; x.beginPath(); x.arc(hx + ux * R * 0.45 + px * R * 0.32, hy + uy * R * 0.45 + py * R * 0.32, 7 * s, 0, Math.PI * 2); x.fill();
  }
  x.restore();
  return { W2, neck: [lerp(sx, hx, 0.45), lerp(sy, hy, 0.45)], head: [hx, hy], hip: W2("hip"), knee: W2("k1"), sh: [sx, sy] };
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

  const FY = 1150, SC = 1.2, PX = 470; // floor above the caption pill (~1265-1320)
  // yoga block under the seat (units: x 40..170, top at -88); slide = 0 off to the right, 1 in place
  const blockAt = (X, Y, s, k, c = GREEN) => {
    if (k <= 0) return;
    const off = (1 - sm(0, 1, k)) * 520;
    x.save(); x.globalAlpha = cl(k * 3); x.strokeStyle = c; x.lineWidth = 9; x.lineJoin = "round";
    x.fillStyle = "rgba(166,242,180,0.16)";
    const bx = X + 30 * s + off, by = Y - 88 * s, bw = 112 * s, bh = 88 * s;
    rr(bx, by, bw, bh, 10); x.fill(); x.stroke();
    x.globalAlpha = cl(k * 3) * 0.5; x.lineWidth = 5; x.beginPath(); x.moveTo(bx + 14, by + 16); x.lineTo(bx + bw - 14, by + 16); x.stroke();
    x.restore();
  };
  // rolled towel under the ankles (a spiral); k = 0 off, 1 rolled in place
  const towel = (X, Y, s, k) => {
    if (k <= 0) return;
    const R = 30 * s, cx = X + (176 + (1 - sm(0, 1, k)) * 260) * s, cy = Y - R;
    x.save(); x.globalAlpha = cl(k * 3); x.strokeStyle = GREEN; x.lineWidth = 9; x.lineCap = "round";
    x.beginPath(); for (let i = 0; i <= 40; i++) { const A = i / 40 * Math.PI * 4 + k * 6, r = R * (0.25 + 0.75 * i / 40); const px = cx + Math.cos(A) * r, py = cy + Math.sin(A) * r; i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke();
    x.restore();
  };
  if (id === "s1") {
    // kneeling tall, then on "force" the seat is pushed down toward the floor (turns red)
    const Dn = sm(at("s1", "force") - 0.05, at("s1", "floor") + 0.2, u);
    mat(CX, FY, 820, 1);
    const P = Dn < 0.5 ? LP(POSE.kneel, POSE.hover, Dn * 2) : LP(POSE.hover, POSE.forced, (Dn - 0.5) * 2);
    const B = fig(PX, FY, SC, Dn > 0.3 ? RED : VIOLET, P);
    tag("HERO POSE", 760, 760, VIOLET, on("s1", "hero", u, 0.0, 0.2) * (1 - Dn), 46);
    tag("FORCE!", 250, 760, RED, on("s1", "force", u, 0.05, 0.25), 56);
    const [hx, hy] = B.hip;
    arrow(hx + 90, hy - 160, hx + 90, hy - 30, RED, on("s1", "seat", u, 0.05, 0.3) * (1 - on("s1", "floor", u, 0.1, 0.4)), 13);
    ring(hx + 10, FY - 10, 54, RED, on("s1", "floor", u, 0.05, 0.3), 8);
  }
  if (id === "s2") {
    // hips hover: dashed gap to the floor, then pushing anyway -> something gives
    mat(CX, FY, 820, 1);
    const Pu = on("s2", "give", u, 0.15, 0.3);
    const B = fig(PX - 30, FY, 1.35, RED, ROTH(LP(POSE.hover, POSE.forced, Pu * 0.6), 0.012 * Math.sin(u * 9)));
    const [hx, hy] = B.hip;
    plumb(hx + 30, hy + 40, FY - 6, VIOLET, on("s2", "hips", u, 0.1, 0.3) * (1 - Pu));
    tag("CAN'T REACH", 800, 1010, RED, on("s2", "reach", u, 0.05, 0.25) * (1 - Pu), 46);
    arrow(hx + 120, hy - 200, hx + 120, hy - 60, RED, Pu, 13);
    const [kx, ky] = B.knee;
    strain(kx, ky - 10, 70, on("s2", "give", u, 0.0, 0.3), u);
    tag("SOMETHING GIVES", 260, 860, RED, on("s2", "give", u, 0.05, 0.3), 40);
  }
  if (id === "s3") {
    // seat forced down; the strain lands on the knees
    mat(CX, FY, 820, 1);
    const B = fig(PX - 30, FY, 1.35, RED, ROTH(POSE.forced, 0.015 * Math.sin(u * 11)));
    const [kx, ky] = B.knee;
    ring(kx, ky - 10, 70, RED, on("s3", "knees", u, 0.05, 0.3), 9);
    strain(kx, ky - 10, 100, on("s3", "strain", u, 0.05, 0.3), u);
  }
  if (id === "s4") {
    // green: rise a little, the block slides in under the seat, sit down onto it
    const Up = sm(at("s4", "instead") - 0.05, at("s4", "slide") + 0.1, u);
    const Bl = sm(at("s4", "slide") - 0.05, at("s4", "block") + 0.3, u);
    const Si = sm(at("s4", "seat") - 0.1, at("s4", "seat") + 0.3, u);
    mat(CX, FY, 820, 1, GREEN);
    blockAt(PX, FY, SC, Bl);
    const P = LP(LP(POSE.forced, POSE.kneel, Up), POSE.block, Si);
    fig(PX, FY, SC, Up > 0.3 ? GREEN : RED, P);
    tag("BLOCK", 790, 1060, GREEN, on("s4", "block", u, 0.05, 0.3), 50);
  }
  if (id === "s5") {
    // on the block: knees together, sit tall, the block holds you
    const Tl = sm(at("s5", "tall") - 0.1, at("s5", "tall") + 0.35, u);
    mat(CX, FY, 820, 1, GREEN);
    blockAt(PX, FY, SC, 1);
    const B = fig(PX, FY, SC, GREEN, LP(POSE.block, POSE.tall, Tl));
    const [kx, ky] = B.knee;
    ring(kx, ky - 10, 60, GREEN, on("s5", "knees", u, 0.05, 0.3), 8);
    tag("KNEES TOGETHER", 260, 770, GREEN, on("s5", "knees", u, 0.05, 0.25) * (1 - Tl), 40);
    const [sx, sy] = B.sh;
    arrow(sx - 170, sy + 90, sx - 170, sy - 110, GREEN, Tl, 14);
    tag("SIT TALL", 790, 720, GREEN, Tl, 50);
    check(780, 940, 0.8, on("s5", "hold", u, 0.05, 0.4));
  }
  if (id === "s6") {
    // ankles feel it? towel rolls in under them. knees hurt? come out (back up to kneeling)
    const Tw = sm(at("s6", "towel") - 0.1, at("s6", "under") + 0.3, u);
    const Ou = sm(at("s6", "come") - 0.05, at("s6", "out") + 0.35, u);
    mat(CX, FY, 820, 1, GREEN);
    blockAt(PX, FY, SC, 1 - Ou);
    towel(PX, FY, SC, Tw);
    const B = fig(PX, FY, SC, GREEN, LP(POSE.tall, POSE.kneel, Ou));
    const [ax, ay] = B.W2("f1");
    ring(ax + 10, ay - 4, 50, GREEN, on("s6", "ankles", u, 0.05, 0.3) * (1 - Tw), 8);
    tag("TOWEL", 820, 970, GREEN, Tw * (1 - on("s6", "knees", u, 0.05, 0.2)), 50);
    const [kx, ky] = B.knee;
    ring(kx, ky - 10, 60, GREEN, on("s6", "knees", u, 0.05, 0.3) * (1 - Ou), 8);
    tag("COME OUT", 790, 720, GREEN, Ou, 50);
  }
  if (id === "s7") {
    mat(CX, 1200, 560, 0.7, GREEN);
    blockAt(CX - 20, 1200, 0.7, 1);
    x.save(); x.globalAlpha = 0.85; fig(CX - 20, 1200, 0.7, GREEN, POSE.tall); x.restore();
  }
  x.restore();

  if (id === "s1") { words(["NEVER FORCE", "YOUR SEAT DOWN"], RED, 330, 0.0, 1, 150, Math.max(flash(u, 0.05), flash(u, at("s1", "force")))); underline(490, 640, sm(0.4, 0.9, u), RED); }
  if (id === "s2") words(["HIPS", "CAN'T REACH"], RED, 330, 0.0, 1, 150, flash(u, at("s2", "give")) * 0.6);
  if (id === "s3") words(["KNEES", "TAKE IT"], RED, 330, 0.0, 1, 150, flash(u, at("s3", "knees")) * 0.6);
  if (id === "s4") words(["BLOCK UNDER", "YOUR SEAT"], GREEN, 330, 0.0, 1, 150, flash(u, at("s4", "block")) * 0.6);
  if (id === "s5") words(["KNEES IN", "SIT TALL"], GREEN, 330, 0.0, 1, 150, flash(u, at("s5", "tall")) * 0.6);
  if (id === "s6") {
    const Kn = at("s6", "knees") - 0.1;
    if (u < Kn) words(["ANKLES?", "ADD A TOWEL"], GREEN, 330, 0.0, 1, 150, flash(u, at("s6", "towel")) * 0.6);
    else words(["KNEES HURT?", "COME OUT"], GREEN, 330, Kn, 1, 150, flash(u, at("s6", "come")) * 0.6);
  }
  if (id === "s7") {
    words(["LIFT THE FLOOR"], ORANGE, 590, 0.0, 1, 150, flash(u, 0.05));
    words(["SPARE YOUR KNEES"], ORANGE, 760, at("s7", "spare") - 0.05, 1, 150, flash(u, at("s7", "spare")));
    underline(830, 640, sm(at("s7", "spare"), at("s7", "spare") + 0.4, u), ORANGE);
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
window.__hf.buildReady["hero-chalk"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
