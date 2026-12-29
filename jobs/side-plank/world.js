// side-plank (YogaFlow 49) - CHALKBOARD style (kit from hero-block, YogaFlow 48).
// NEVER THROW YOURSELF INTO SIDE PLANK: hand lands ahead of the shoulder (wrist takes the load), hips sag.
// Right way: bottom knee down first, stack shoulder over wrist, then lift the hips; wrist sore? forearm down.
// Front view of side plank (chest to camera), head on the left, feet on the right. s1-s3 red, s4-s6 green, s7 orange, s8 brand.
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
  const b = boardC.getContext("2d"), r = rng(49);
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
function plumb(X, y0, y1, c, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.strokeStyle = c; x.lineWidth = 7; x.setLineDash([14, 12]); x.lineCap = "round";
  x.beginPath(); x.moveTo(X, y0); x.lineTo(X, lerp(y0, y1, cl(a * 1.3))); x.stroke();
  x.restore();
}
// dashed straight line between two points (the ideal body line)
function dline(x0, y0, x1, y1, c, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.strokeStyle = c; x.lineWidth = 7; x.setLineDash([16, 12]); x.lineCap = "round";
  x.beginPath(); x.moveTo(x0, y0); x.lineTo(lerp(x0, x1, cl(a * 1.3)), lerp(y0, y1, cl(a * 1.3))); x.stroke();
  x.restore();
}

// ---------- chalk person in side plank, front view (chest to camera), head left, feet right. Units, origin on the floor, y up = negative.
// 1 = bottom (support) side: arm e1/h1, leg k1/f1.  2 = top side: arm e2/h2, leg k2/f2 (drawn a touch dimmer).
const POSE = {
  // plank (start): both hands under the shoulders, body one straight line
  plank: { head: [-286, -232], sh: [-200, -198], hip: [-26, -128], k1: [102, -78], f1: [226, -18], k2: [106, -74], f2: [232, -16], e1: [-204, -102], h1: [-206, -10], e2: [-190, -102], h2: [-188, -10] },
  // thrown into side plank: hand landed far ahead of the shoulder, hips sagging, top arm flung up
  thrown: { head: [-284, -214], sh: [-196, -186], hip: [-30, -72], k1: [100, -42], f1: [226, -16], k2: [104, -40], f2: [232, -14], e1: [-250, -100], h1: [-312, -10], e2: [-178, -276], h2: [-150, -362] },
  // thrown, hips sagged even lower (s3)
  sag:    { head: [-284, -210], sh: [-196, -182], hip: [-36, -44], k1: [98, -28], f1: [226, -14], k2: [102, -26], f2: [232, -12], e1: [-250, -98], h1: [-312, -10], e2: [-178, -272], h2: [-150, -358] },
  // bottom knee down, shoulder stacked over the wrist, hips still low; top hand on the hip
  kneeLow: { head: [-262, -232], sh: [-180, -196], hip: [-26, -62], k1: [90, -14], f1: [150, -44], k2: [103, -38], f2: [232, -14], e1: [-182, -102], h1: [-184, -10], e2: [-174, -290], h2: [-168, -384] },
  // bottom knee down, hips lifted onto the shoulder-knee line, top arm up
  kneeUp:  { head: [-262, -238], sh: [-180, -202], hip: [-20, -100], k1: [90, -14], f1: [150, -44], k2: [106, -57], f2: [232, -14], e1: [-182, -104], h1: [-184, -10], e2: [-174, -296], h2: [-168, -390] },
  // forearm side plank, knee down: elbow under the shoulder, forearm on the mat pointing forward
  forearm: { head: [-262, -168], sh: [-180, -132], hip: [-20, -70], k1: [90, -14], f1: [150, -44], k2: [106, -42], f2: [232, -14], e1: [-182, -12], h1: [-300, -12], e2: [-174, -226], h2: [-168, -320] },
};
const LP = (A, B, k) => { const o = {}; for (const j in A) o[j] = [lerp(A[j][0], B[j][0], k), lerp(A[j][1], B[j][1], k)]; return o; };
function fig(X, Y, s, color, P, a = 1) {
  const W2 = (j) => [X + P[j][0] * s, Y + P[j][1] * s];
  const dim = mix(color, BG, 0.3);
  x.save(); x.globalAlpha = a; x.lineCap = "round"; x.lineJoin = "round";
  const limb = (c, w, ...js) => { x.strokeStyle = c; x.lineWidth = w * s; x.beginPath(); js.forEach((j, i) => { const [px, py] = W2(j); i ? x.lineTo(px, py) : x.moveTo(px, py); }); x.stroke(); };
  limb(dim, 22, "hip", "k2", "f2");
  limb(color, 30, "sh", "hip");
  limb(color, 24, "hip", "k1", "f1");
  // feet: short stroke
  for (const f of ["f1", "f2"]) { const [fx, fy] = W2(f); x.strokeStyle = f === "f1" ? color : dim; x.lineWidth = 16 * s; x.beginPath(); x.moveTo(fx, fy); x.lineTo(fx + 30 * s, fy - 6 * s); x.stroke(); }
  limb(dim, 20, "sh", "e2", "h2");
  limb(color, 22, "sh", "e1", "h1");
  { const [hx, hy] = W2("h1"); x.strokeStyle = color; x.lineWidth = 14 * s; x.beginPath(); x.moveTo(hx - 26 * s, hy); x.lineTo(hx + 14 * s, hy); x.stroke(); }
  const [sx, sy] = W2("sh"), [hx, hy] = W2("head"), R = 42 * s, dx = hx - sx, dy = hy - sy, L = Math.hypot(dx, dy) || 1;
  x.strokeStyle = color; x.lineWidth = 22 * s; x.beginPath(); x.moveTo(sx, sy); x.lineTo(hx - (dx / L) * R, hy - (dy / L) * R); x.stroke();
  x.lineWidth = 14 * s; x.beginPath(); x.arc(hx, hy, R, 0, Math.PI * 2); x.stroke();
  x.restore();
  return { W2, head: [hx, hy], hip: W2("hip"), knee: W2("k1"), sh: [sx, sy], hand: W2("h1"), elbow: W2("e1"), foot: W2("f1") };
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

  const FY = 1150, SC = 1.3, PX = 590; // floor above the caption pill (~1265-1320)
  const shake = (k) => k * 6 * Math.sin(u * 40);
  if (id === "s1") {
    // plank, then on "throw" the body flips up into a thrown side plank (red), with a little impact shake
    const Th = sm(at("s1", "throw") - 0.05, at("s1", "throw") + 0.3, u);
    mat(CX, FY, 860, 1);
    const B = fig(PX + shake(flash(u, at("s1", "throw") + 0.3)), FY, SC, Th > 0.3 ? RED : VIOLET, LP(POSE.plank, POSE.thrown, Th));
    tag("PLANK", 780, 760, VIOLET, (1 - Th) * sm(0.0, 0.2, u), 48);
    tag("THROW!", 300, 700, RED, on("s1", "throw", u, 0.05, 0.25), 56);
    const [hx, hy] = B.hand;
    strain(hx, hy - 6, 46, flash(u, at("s1", "throw") + 0.35) * 1.5, u);
  }
  if (id === "s2") {
    // hand lands ahead of the shoulder: dashed plumb from the shoulder, ring on the hand, wrist strain
    mat(CX, FY, 860, 1);
    const B = fig(PX, FY, SC, RED, POSE.thrown);
    const [sx, sy] = B.sh, [hx, hy] = B.hand;
    plumb(sx, sy + 30, FY - 6, VIOLET, on("s2", "shoulder", u, 0.1, 0.3));
    ring(hx, hy - 10, 56, RED, on("s2", "hand", u, 0.05, 0.3), 8);
    arrow(sx - 10, FY + 50, hx - 30, FY + 50, RED, on("s2", "ahead", u, 0.05, 0.35), 12);
    tag("AHEAD", 260, 1030, RED, on("s2", "ahead", u, 0.05, 0.3) * (1 - on("s2", "wrist", u, 0.05, 0.2)), 46);
    strain(hx, hy - 20, 80, on("s2", "wrist", u, 0.0, 0.3), u);
    tag("WRIST TAKES IT", 720, 760, RED, on("s2", "wrist", u, 0.05, 0.3), 46);
  }
  if (id === "s3") {
    // hips sag toward the mat; the straight body line stays as a dashed ghost
    mat(CX, FY, 860, 1);
    const Sg = sm(at("s3", "sag") - 0.1, at("s3", "mat") + 0.2, u);
    const B = fig(PX, FY, SC, RED, LP(POSE.thrown, POSE.sag, Sg));
    const [sx, sy] = B.sh, [fx, fy] = B.foot, [hx, hy] = B.hip;
    dline(sx, sy, fx, fy, VIOLET, on("s3", "hips", u, 0.1, 0.3));
    arrow(hx, hy - 170, hx, hy - 40, RED, on("s3", "sag", u, 0.05, 0.35), 13);
    tag("SAGGING", 720, 760, RED, on("s3", "sag", u, 0.05, 0.3), 50);
    ring(hx, FY - 10, 50, RED, on("s3", "mat", u, 0.05, 0.3), 8);
  }
  if (id === "s4") {
    // green: come back to the mat, bottom knee down first, shoulder over the wrist
    const Kn = sm(at("s4", "instead") - 0.05, at("s4", "knee") + 0.25, u);
    mat(CX, FY, 860, 1, GREEN);
    const B = fig(PX, FY, SC, Kn > 0.3 ? GREEN : RED, LP(POSE.sag, POSE.kneeLow, Kn));
    const [kx, ky] = B.knee;
    ring(kx, ky - 4, 56, GREEN, on("s4", "knee", u, 0.05, 0.3), 8);
    tag("KNEE DOWN", 780, 760, GREEN, on("s4", "knee", u, 0.05, 0.3), 50);
    check(800, 600, 0.6, on("s4", "first", u, 0.05, 0.4));
  }
  if (id === "s5") {
    // stack: plumb shoulder -> wrist, then lift the hips onto the line, top arm up
    const Li = sm(at("s5", "lift") - 0.1, at("s5", "hips") + 0.35, u);
    mat(CX, FY, 860, 1, GREEN);
    const B = fig(PX, FY, SC, GREEN, LP(POSE.kneeLow, POSE.kneeUp, Li));
    const [sx, sy] = B.sh, [hx, hy] = B.hand;
    plumb(sx, sy + 30, FY - 6, GREEN, on("s5", "stack", u, 0.05, 0.3) * (1 - Li * 0.6));
    ring(hx, hy - 10, 50, GREEN, on("s5", "wrist", u, 0.05, 0.3) * (1 - Li), 8);
    tag("STACKED", 780, 760, GREEN, on("s5", "wrist", u, 0.05, 0.3) * (1 - Li), 50);
    const [px, py] = B.hip;
    arrow(px + 60, py + 120, px + 60, py - 50, GREEN, on("s5", "lift", u, 0.05, 0.4), 14);
    tag("HIPS UP", 780, 760, GREEN, Li, 50);
    check(800, 600, 0.6, on("s5", "hips", u, -0.1, 0.5));
  }
  if (id === "s6") {
    // wrist? ring on the wrist, then come down to the forearm
    const Fo = sm(at("s6", "come") - 0.05, at("s6", "forearm") + 0.3, u);
    mat(CX, FY, 860, 1, GREEN);
    const B = fig(PX, FY, SC, GREEN, LP(POSE.kneeUp, POSE.forearm, Fo));
    const [hx, hy] = B.hand;
    ring(hx, hy - 10, 56, GREEN, on("s6", "wrist", u, 0.05, 0.3) * (1 - Fo), 8);
    const [ex, ey] = B.elbow;
    ring(lerp(hx, ex, Fo) - 40 * Fo, FY - 14, 80 * Fo + 10, GREEN, on("s6", "forearm", u, 0.05, 0.35) * 0.9, 8);
    tag("FOREARM", 780, 760, GREEN, on("s6", "forearm", u, 0.05, 0.3), 50);
  }
  if (id === "s7") {
    mat(CX + 20, 1200, 600, 0.7, GREEN);
    x.save(); x.globalAlpha = 0.85; fig(CX + 40, 1200, 0.75, GREEN, POSE.kneeUp); x.restore();
  }
  x.restore();

  if (id === "s1") { words(["NEVER THROW", "INTO SIDE PLANK"], RED, 330, 0.0, 1, 150, Math.max(flash(u, 0.05), flash(u, at("s1", "throw")))); underline(490, 700, sm(0.4, 0.9, u), RED); }
  if (id === "s2") words(["HAND", "TOO FAR AHEAD"], RED, 330, 0.0, 1, 150, flash(u, at("s2", "wrist")) * 0.6);
  if (id === "s3") words(["HIPS", "SAG"], RED, 330, 0.0, 1, 150, flash(u, at("s3", "sag")) * 0.6);
  if (id === "s4") words(["BOTTOM KNEE", "DOWN FIRST"], GREEN, 330, 0.0, 1, 150, flash(u, at("s4", "knee")) * 0.6);
  if (id === "s5") words(["STACK,", "THEN LIFT"], GREEN, 330, 0.0, 1, 150, flash(u, at("s5", "lift")) * 0.6);
  if (id === "s6") words(["WRIST SORE?", "FOREARM DOWN"], GREEN, 330, 0.0, 1, 150, flash(u, at("s6", "forearm")) * 0.6);
  if (id === "s7") {
    words(["KNEE DOWN."], ORANGE, 590, 0.0, 1, 150, flash(u, 0.05));
    words(["HIPS UP."], ORANGE, 760, at("s7", "hips") - 0.05, 1, 150, flash(u, at("s7", "hips")));
    underline(840, 560, sm(at("s7", "hips"), at("s7", "hips") + 0.4, u), ORANGE);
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
window.__hf.buildReady["side-plank-chalk"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
