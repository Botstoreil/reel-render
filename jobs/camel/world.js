// camel (YogaFlow 45) - CHALKBOARD style (kit from seated-fold, YogaFlow 44).
// NEVER DROP BACK IN CAMEL: dropping back to the heels slides the hips back, crunches the lower back, the head hangs.
// Right way: hands on the lower back, hips over the knees, lift the chest first; pinch? come up slowly and rest.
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
  // dropping back to the heels: hips slid back behind the knees, the bend is all in the low back, head hanging back
  drop:  { head: [236, -206], sh: [150, -270], bk: [60, -246], hip: [62, -134], k1: [-10, -22], f1: [122, -14], k2: [2, -22], f2: [134, -14], e1: [150, -160], h1: [124, -40], e2: [162, -160], h2: [136, -40], fc: [0.55, -0.85] },
  // hands on the lower back, still upright (fingers down, elbows back)
  hands: { head: [-22, -438], sh: [-16, -346], bk: [-14, -252], hip: [-10, -158], k1: [-10, -22], f1: [122, -14], k2: [2, -22], f2: [134, -14], e1: [64, -262], h1: [30, -182], e2: [76, -262], h2: [42, -182], fc: [-1, 0] },
  // lifted: hips stay over the knees, chest lifts up and opens forward, upper back bends a little, gaze slightly up
  lift:  { head: [58, -420], sh: [36, -330], bk: [-34, -258], hip: [-10, -158], k1: [-10, -22], f1: [122, -14], k2: [2, -22], f2: [134, -14], e1: [116, -248], h1: [44, -188], e2: [128, -248], h2: [56, -188], fc: [-0.75, -0.66] },
  // resting: sitting back on the heels, torso tall, hands on the thighs
  heels: { head: [96, -360], sh: [100, -268], bk: [104, -178], hip: [110, -88], k1: [-10, -22], f1: [122, -14], k2: [2, -22], f2: [134, -14], e1: [80, -176], h1: [6, -112], e2: [92, -176], h2: [18, -112], fc: [-1, 0] },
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
  // curved dashed line along the back: red = crunched low back
  const spine = (B, c, k) => {
    if (k <= 0) return;
    const [ax, ay] = B.W2("hip"), [bx, by] = B.W2("bk"), [sx, sy] = B.W2("sh");
    const qx = 2 * bx - (ax + sx) / 2, qy = 2 * by - (ay + sy) / 2;
    x.save(); x.globalAlpha = cl(k); x.strokeStyle = c; x.lineWidth = 8; x.setLineDash([16, 14]); x.lineCap = "round";
    x.beginPath(); x.moveTo(ax + 44, ay + 10); x.quadraticCurveTo(qx + 50, qy + 40, sx + 40, sy + 40); x.stroke(); x.restore();
  };
  if (id === "s1") {
    // kneeling tall, then on "drop" falls back to grab the heels (turns red)
    const Dk = sm(at("s1", "drop") - 0.05, at("s1", "grab") + 0.2, u);
    mat(CX, FY, 820, 1);
    const B = fig(PX, FY, SC, Dk > 0.3 ? RED : VIOLET, LP(POSE.kneel, POSE.drop, Dk));
    tag("CAMEL POSE", 760, 760, VIOLET, on("s1", "camel", u, 0.0, 0.2) * (1 - Dk), 46);
    tag("DROP!", 250, 760, RED, on("s1", "drop", u, 0.05, 0.25), 56);
    ring(PX + 124 * SC, FY - 40 * SC, 50, RED, on("s1", "heels", u, 0.05, 0.3), 8);
  }
  if (id === "s2") {
    // hips slide back behind the knees; the low back crunches (strain on it)
    mat(CX, FY, 820, 1);
    const Sl = on("s2", "slide", u, 0.2, 0.3);
    const B = fig(400, FY, 1.45, RED, ROTH(LP(LP(POSE.kneel, POSE.drop, 0.75), POSE.drop, Sl), 0.015 * Math.sin(u * 9)));
    const [kx, ky] = B.knee;
    plumb(kx, ky - 10, ky - 300, VIOLET, on("s2", "hips", u, 0.1, 0.2) * 0.8);
    const [hx, hy] = B.hip;
    arrow(hx - 30, hy + 40, hx + 70, hy + 40, RED, on("s2", "slide", u, 0.05, 0.3), 11);
    tag("HIPS BACK", 250, 820, RED, on("s2", "hips", u, 0.05, 0.25), 50);
    const Cr = on("s2", "crunches", u, 0.1, 0.3);
    spine(B, RED, on("s2", "lower", u, 0.05, 0.3));
    const [bx, by] = B.W2("bk");
    strain(lerp(hx, bx, 0.5) + 40, lerp(hy, by, 0.5) + 10, 64, Cr, u);
    tag("LOW BACK CRUNCH", 560, 640, RED, Cr, 44);
  }
  if (id === "s3") {
    // head hangs back; strain on the neck
    mat(CX, FY, 820, 1);
    const B = fig(400, FY, 1.45, RED, ROTH(POSE.drop, 0.02 * Math.sin(u * 11)));
    const [nx, ny] = B.neck, [hx, hy] = B.head;
    const Hg = on("s3", "hangs", u, 0.05, 0.3);
    arrow(hx + 10, hy - 110, hx + 30, hy - 30, RED, Hg, 11);
    tag("HEAD HANGS", 300, 640, RED, Hg * (1 - on("s3", "neck", u, 0.05, 0.2)), 48);
    const Nk = on("s3", "neck", u, 0.05, 0.3);
    ring(nx, ny, 56, RED, Nk, 8);
    strain(nx, ny - 4, 90, on("s3", "strain", u, 0.05, 0.3), u);
    tag("NECK STRAIN", 300, 640, RED, Nk, 48);
  }
  if (id === "s4") {
    // green: come back up to kneeling, hands move to the lower back
    const Up = sm(at("s4", "instead") - 0.05, at("s4", "put") + 0.15, u);
    const Hd = sm(at("s4", "hands") - 0.15, at("s4", "lower") + 0.1, u);
    mat(CX, FY, 820, 1, GREEN);
    const P = LP(LP(POSE.drop, POSE.kneel, Up), POSE.hands, Hd);
    const B = fig(PX, FY, SC, Up > 0.3 ? GREEN : RED, P);
    const [hx, hy] = B.W2("h1");
    ring(hx + 6, hy, 52, GREEN, on("s4", "hands", u, 0.05, 0.3), 8);
    tag("HANDS HERE", 790, 900, GREEN, on("s4", "hands", u, 0.05, 0.25), 44);
  }
  if (id === "s5") {
    // hips stay over the knees (green plumb line), then the chest lifts first
    const Lf = sm(at("s5", "lift") - 0.05, at("s5", "chest") + 0.35, u);
    mat(CX, FY, 820, 1, GREEN);
    const B = fig(PX, FY, SC, GREEN, LP(POSE.hands, POSE.lift, Lf));
    const [kx, ky] = B.knee;
    plumb(kx - 40, ky - 10, ky - 210, VIOLET, on("s5", "hips", u, 0.05, 0.3));
    tag("HIPS OVER KNEES", 210, 900, GREEN, on("s5", "knees", u, 0.1, 0.25), 36);
    const [sx, sy] = B.sh;
    arrow(sx - 80, sy + 70, sx - 80, sy - 120, GREEN, on("s5", "chest", u, 0.05, 0.3), 14);
    tag("CHEST UP", 790, 720, GREEN, on("s5", "chest", u, 0.05, 0.25), 50);
  }
  if (id === "s6") {
    // pinch? come up slowly to kneeling, then sit back on the heels and breathe
    const Cu = sm(at("s6", "come") - 0.05, at("s6", "slowly") + 0.3, u);
    const Rs = sm(at("s6", "rest") - 0.15, at("s6", "rest") + 0.35, u);
    mat(CX, FY, 820, 1, GREEN);
    const B = fig(PX, FY, SC, GREEN, LP(LP(POSE.lift, POSE.kneel, Cu), POSE.heels, Rs));
    tag("FEEL A PINCH?", 790, 720, GREEN, on("s6", "pinch", u, 0.15, 0.2) * (1 - Cu), 40);
    tag("COME UP SLOWLY", 790, 720, GREEN, Cu * (1 - Rs), 40);
    tag("REST", 790, 720, GREEN, Rs, 54);
    const [sx, sy] = B.sh;
    breath(sx - 70, sy + 30, Rs, u);
  }
  if (id === "s7") {
    mat(CX, 1200, 560, 0.7, GREEN);
    x.save(); x.globalAlpha = 0.85; fig(CX - 20, 1200, 0.7, GREEN, POSE.lift); x.restore();
  }
  x.restore();

  if (id === "s1") { words(["NEVER DROP", "BACK IN CAMEL"], RED, 330, 0.0, 1, 150, Math.max(flash(u, 0.05), flash(u, at("s1", "drop")))); underline(490, 640, sm(0.4, 0.9, u), RED); }
  if (id === "s2") words(["LOW BACK", "CRUNCHES"], RED, 330, 0.0, 1, 150, flash(u, at("s2", "crunches")) * 0.6);
  if (id === "s3") words(["NECK", "TAKES IT"], RED, 330, 0.0, 1, 150, flash(u, at("s3", "neck")) * 0.6);
  if (id === "s4") words(["HANDS ON", "LOW BACK"], GREEN, 330, 0.0, 1, 150, flash(u, at("s4", "hands")) * 0.6);
  if (id === "s5") words(["HIPS STAY", "CHEST LIFTS"], GREEN, 330, 0.0, 1, 150, flash(u, at("s5", "chest")) * 0.6);
  if (id === "s6") words(["PINCH?", "COME UP"], GREEN, 330, 0.0, 1, 150, flash(u, at("s6", "come")) * 0.6);
  if (id === "s7") {
    words(["LIFT, DON'T DROP"], ORANGE, 590, 0.0, 1, 150, flash(u, 0.05));
    words(["CHEST LEADS"], ORANGE, 760, at("s7", "chest") - 0.05, 1, 150, flash(u, at("s7", "chest")));
    underline(830, 640, sm(at("s7", "chest"), at("s7", "chest") + 0.4, u), ORANGE);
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
window.__hf.buildReady["camel-chalk"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
