// fish-head (YogaFlow 55) - CHALKBOARD style (kit from side-angle, YogaFlow 54).
// NEVER HANG ON YOUR HEAD in fish pose: hard arch, crown takes the load, neck bent way back.
// Right way: forearms press down, chest lifts, the head stays light (gap under it); neck still feels it? lower down, rest flat.
// Side view, lying on the back: hip at the origin on the floor, feet to the right, head to the left.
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
  const b = boardC.getContext("2d"), r = rng(55);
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
  X = Math.min(X, 930 - w / 2); X = Math.max(X, 90 + w / 2);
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
function dline(x0, y0, x1, y1, c, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.strokeStyle = c; x.lineWidth = 7; x.setLineDash([16, 12]); x.lineCap = "round";
  x.beginPath(); x.moveTo(x0, y0); x.lineTo(lerp(x0, x1, cl(a * 1.3)), lerp(y0, y1, cl(a * 1.3))); x.stroke();
  x.restore();
}

// ---------- chalk person lying on the back, side view. Units, origin on the floor under the hip, y up = negative.
// f/k = leg (feet to the right), mid = middle of the spine, e/h = near arm, n = face direction in degrees (canvas, -90 = up).
const LEGS = { hip: [0, -26], k: [160, -20], f: [320, -16] };
const POSE = {
  // lying flat, arms by the sides, face up
  flat: { ...LEGS, mid: [-128, -28], sh: [-255, -30], head: [-352, -46], e: [-102, -18], h: [18, -16], n: -90 },
  // hanging on the head: hard arch, crown on the floor, neck bent way back, arms loose off the floor
  hang: { ...LEGS, mid: [-116, -128], sh: [-212, -178], head: [-282, -50], e: [-118, -62], h: [-6, -48], n: 185 },
  // right way: forearms flat on the floor (elbow under the shoulder), chest lifted, head light with a gap under it
  good: { ...LEGS, mid: [-112, -132], sh: [-208, -182], head: [-300, -168], e: [-200, -18], h: [-74, -16], n: -150 },
};
const PAR = { mid: "hip", sh: "hip", head: "sh", e: "sh", h: "e" };
const ORDER = ["hip", "mid", "sh", "head", "e", "h"];
function LP(A, B, k) {
  const o = {};
  for (const j of ["hip", "k", "f"]) o[j] = [lerp(A[j][0], B[j][0], k), lerp(A[j][1], B[j][1], k)];
  for (const j of ORDER.slice(1)) {
    const p = PAR[j];
    const va = [A[j][0] - A[p][0], A[j][1] - A[p][1]], vb = [B[j][0] - B[p][0], B[j][1] - B[p][1]];
    const aa = Math.atan2(va[1], va[0]); let ab = Math.atan2(vb[1], vb[0]);
    while (ab - aa > Math.PI) ab -= 2 * Math.PI; while (ab - aa < -Math.PI) ab += 2 * Math.PI;
    const ang = lerp(aa, ab, k), len = lerp(Math.hypot(...va), Math.hypot(...vb), k);
    o[j] = [o[p][0] + Math.cos(ang) * len, o[p][1] + Math.sin(ang) * len];
  }
  let na = A.n, nb = B.n; while (nb - na > 180) nb -= 360; while (nb - na < -180) nb += 360;
  o.n = lerp(na, nb, k);
  return o;
}
function fig(X, Y, s, color, P, a = 1) {
  const W2 = (j) => [X + P[j][0] * s, Y + P[j][1] * s];
  x.save(); x.globalAlpha = a; x.lineCap = "round"; x.lineJoin = "round";
  const limb = (c, w, ...js) => { x.strokeStyle = c; x.lineWidth = w * s; x.beginPath(); js.forEach((j, i) => { const [px, py] = W2(j); i ? x.lineTo(px, py) : x.moveTo(px, py); }); x.stroke(); };
  // leg + foot pointing up
  limb(color, 24, "hip", "k", "f");
  { const [fx, fy] = W2("f"); x.strokeStyle = color; x.lineWidth = 16 * s; x.beginPath(); x.moveTo(fx, fy + 6 * s); x.lineTo(fx + 8 * s, fy - 40 * s); x.stroke(); }
  // spine: one smooth curve through mid
  { const [hx, hy] = W2("hip"), [mx, my] = W2("mid"), [sx, sy] = W2("sh"); x.strokeStyle = color; x.lineWidth = 30 * s; x.beginPath(); x.moveTo(hx, hy); x.quadraticCurveTo(2 * mx - (hx + sx) / 2, 2 * my - (hy + sy) / 2, sx, sy); x.stroke(); }
  limb(color, 22, "sh", "e", "h");
  { const [hx, hy] = W2("h"); x.strokeStyle = color; x.lineWidth = 14 * s; x.beginPath(); x.moveTo(hx - 4 * s, hy); x.lineTo(hx + 26 * s, hy); x.stroke(); }
  const [sx, sy] = W2("sh"), [hx, hy] = W2("head"), R = 42 * s, dx = hx - sx, dy = hy - sy, L = Math.hypot(dx, dy) || 1;
  x.strokeStyle = color; x.lineWidth = 22 * s; x.beginPath(); x.moveTo(sx, sy); x.lineTo(hx - (dx / L) * R, hy - (dy / L) * R); x.stroke();
  x.lineWidth = 14 * s; x.beginPath(); x.arc(hx, hy, R, 0, Math.PI * 2); x.stroke();
  // nose shows which way the face points
  const na = (P.n * Math.PI) / 180, cx_ = Math.cos(na), cy_ = Math.sin(na);
  x.lineWidth = 12 * s; x.beginPath(); x.moveTo(hx + cx_ * R, hy + cy_ * R); x.lineTo(hx + cx_ * (R + 22 * s), hy + cy_ * (R + 22 * s)); x.stroke();
  x.restore();
  const neck = [lerp(sx, hx - (dx / L) * R, 0.5), lerp(sy, hy - (dy / L) * R, 0.5)];
  return { W2, R, head: [hx, hy], hip: W2("hip"), mid: W2("mid"), sh: [sx, sy], hand: W2("h"), elbow: W2("e"), neck };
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

  const FY = 1150, SC = 1.15, PX = 570; // floor above the caption pill (~1265-1320); head ~x 160, feet ~x 940
  if (id === "s1") {
    // lying flat, then on "hang" arches up and drops onto the crown of the head (red)
    const St = sm(at("s1", "hang") - 0.15, at("s1", "hang") + 0.55, u);
    mat(CX, FY, 900, 1);
    const B = fig(PX, FY, SC, St > 0.3 ? RED : VIOLET, LP(POSE.flat, POSE.hang, St));
    tag("FISH POSE", 700, 700, VIOLET, (1 - St) * sm(0.0, 0.2, u), 50);
    const [hx, hy] = B.head;
    const H = on("s1", "head", u, 0.05, 0.3);
    arrow(hx, hy - 230, hx, hy - B.R - 20, RED, H, 13);
    strain(hx, FY - 10, 50, H * (0.8 + 0.2 * Math.sin(u * 9)), u);
    tag("HANGING...", 640, 760, RED, on("s1", "hang", u, 0.0, 0.4), 46);
  }
  if (id === "s2") {
    // hard arch, the crown takes the load
    mat(CX, FY, 900, 1);
    const B = fig(PX, FY, SC, RED, POSE.hang);
    const [mx, my] = B.mid, [hx, hy] = B.head;
    const Ar = on("s2", "arch", u, 0.05, 0.35);
    arrow(mx + 10, my - 40, mx + 10, my - 200, RED, Ar, 13);
    tag("ARCH HARD", 700, 700, RED, Ar, 46);
    const Cr = on("s2", "crown", u, 0.05, 0.3);
    ring(hx, FY - 12, 40, RED, Cr, 8);
    const Ld = on("s2", "load", u, 0.05, 0.3);
    const push = 6 * Math.sin(u * 10) * Ld;
    arrow(hx, hy - 240 + push, hx, hy - B.R - 25 + push, RED, Ld, 15);
    strain(hx, FY - 10, 58, Ld, u);
    tag("HEAD TAKES IT", 300, 790, RED, Cr, 46);
  }
  if (id === "s3") {
    // the neck is bent way back and strains
    mat(CX, FY, 900, 1);
    const B = fig(PX, FY, SC, RED, POSE.hang);
    const [nx, ny] = B.neck, [sx, sy] = B.sh, [hx, hy] = B.head;
    const Nk = on("s3", "neck", u, 0.05, 0.3);
    dline(sx + 60, sy - 60, hx - 30, hy - 120, VIOLET, on("s3", "bends", u, 0.05, 0.4));
    ring(nx, ny, 50, RED, Nk, 8);
    tag("NECK BENT BACK", 360, 720, RED, Nk, 46);
    const Sn = on("s3", "strain", u, 0.05, 0.3);
    strain(nx, ny, 66, Sn * (0.8 + 0.2 * Math.sin(u * 9)), u);
    tag("STRAIN", 720, 820, RED, Sn, 50);
  }
  if (id === "s4") {
    // green: forearms press down, the chest lifts, the head comes off the floor
    const Up = sm(at("s4", "press") - 0.1, at("s4", "chest") + 0.3, u);
    mat(CX, FY, 900, 1, GREEN);
    const B = fig(PX, FY, SC, Up > 0.3 ? GREEN : RED, LP(POSE.hang, POSE.good, Up));
    const [ex, ey] = B.elbow, [hx_, hy_] = B.hand, [mx, my] = B.mid;
    const Fa = on("s4", "forearms", u, 0.05, 0.35);
    const fxm = lerp(ex, hx_, 0.5);
    arrow(fxm, FY - 230, fxm, FY - 50, GREEN, Fa * Up, 13);
    tag("FOREARMS DOWN", 330, 700, GREEN, Fa * Up, 44);
    const Li = on("s4", "lift", u, 0.05, 0.35);
    arrow(mx + 20, my - 40, mx + 20, my - 190, GREEN, Li, 13);
    tag("CHEST UP", 760, 790, GREEN, Li, 48);
    check(830, 600, 0.55, on("s4", "chest", u, 0.0, 0.5));
  }
  if (id === "s5") {
    // the weight is in the arms (rings + arrows on the forearm), the head stays light: dashed gap to the floor
    mat(CX, FY, 900, 1, GREEN);
    const B = fig(PX, FY, SC, GREEN, POSE.good);
    const [ex, ey] = B.elbow, [hx_, hy_] = B.hand, [hx, hy] = B.head;
    const Wa = on("s5", "arms", u, 0.15, 0.3);
    const fxm = lerp(ex, hx_, 0.5), push = 5 * Math.sin(u * 9) * Wa;
    arrow(fxm, FY - 230 + push, fxm, FY - 50 + push, GREEN, Wa, 13);
    ring(ex, ey - 4, 44, GREEN, Wa, 8);
    tag("WEIGHT IN ARMS", 560, 700, GREEN, Wa, 44);
    const Hl = on("s5", "light", u, 0.2, 0.3);
    dline(hx, hy + B.R + 12, hx, FY - 8, GREEN, Hl);
    tag("HEAD LIGHT", 300, 830, GREEN, Hl, 46);
    check(830, 600, 0.55, on("s5", "light", u, 0.0, 0.5));
  }
  if (id === "s6") {
    // neck still feels it? (orange) lower down and rest flat, slow breathing rings on the chest
    const Dn = sm(at("s6", "lower") - 0.1, at("s6", "flat") + 0.35, u);
    const Nq = on("s6", "neck", u, 0.05, 0.3) * (1 - Dn);
    mat(CX, FY, 900, 1, GREEN);
    const B = fig(PX, FY, SC, Dn > 0.25 ? GREEN : ORANGE, LP(POSE.good, POSE.flat, Dn));
    const [nx, ny] = B.neck, [mx, my] = B.mid;
    ring(nx, ny, 50, ORANGE, Nq, 8);
    tag("NECK?", 300, 760, ORANGE, Nq, 52);
    const Rf = on("s6", "flat", u, 0.05, 0.35);
    for (let i = 0; i < 2; i++) { const ph = ((u * 0.7 + i * 0.5) % 1); ring(mx, my - 30, 50 + 90 * ph, GREEN, Rf * (1 - ph) * 0.8, 6); }
    tag("REST FLAT", 640, 780, GREEN, Rf, 48);
    check(830, 600, 0.55, on("s6", "flat", u, 0.0, 0.5));
  }
  if (id === "s7") {
    mat(CX + 20, 1140, 760, 0.7, GREEN);
    x.save(); x.globalAlpha = 0.85; fig(CX + 70, 1140, 0.8, GREEN, POSE.good); x.restore();
  }
  x.restore();

  if (id === "s1") { words(["NEVER HANG ON", "YOUR HEAD"], RED, 330, 0.0, 1, 150, Math.max(flash(u, 0.05), flash(u, at("s1", "hang")))); underline(490, 700, sm(0.4, 0.9, u), RED); }
  if (id === "s2") words(["ARCH HARD,", "HEAD TAKES IT"], RED, 330, 0.0, 1, 150, flash(u, at("s2", "load")) * 0.6);
  if (id === "s3") words(["NECK BENT", "WAY BACK"], RED, 330, 0.0, 1, 150, flash(u, at("s3", "strain")) * 0.6);
  if (id === "s4") words(["FOREARMS DOWN,", "CHEST UP"], GREEN, 330, 0.0, 1, 150, flash(u, at("s4", "chest")) * 0.6);
  if (id === "s5") words(["ARMS HOLD,", "HEAD LIGHT"], GREEN, 330, 0.0, 1, 150, flash(u, at("s5", "light")) * 0.6);
  if (id === "s6") words(["NECK FEELS IT?", "REST FLAT"], GREEN, 330, 0.0, 1, 150, flash(u, at("s6", "flat")) * 0.6);
  if (id === "s7") {
    words(["ARMS PRESS."], ORANGE, 440, 0.0, 1, 150, flash(u, 0.05));
    words(["HEAD LIGHT."], ORANGE, 600, at("s7", "head") - 0.05, 1, 150, flash(u, at("s7", "head")));
    underline(690, 640, sm(at("s7", "head"), at("s7", "head") + 0.4, u), ORANGE);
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
window.__hf.buildReady["fish-head-chalk"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
