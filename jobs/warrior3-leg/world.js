// warrior3-leg (YogaFlow 53) - CHALKBOARD style (kit from dancer-kick, YogaFlow 52).
// NEVER KICK YOUR LEG TOO HIGH in warrior three: leg too high -> chest drops toward the floor -> locked knee, wobble, tip.
// Right way: leg only to hip height, soft bend in the standing knee; wobbly? hands on two blocks.
// Side view, figure faces right, standing on one leg. s1-s3 red, s4-s6 green, s7 orange, s8 brand.
const { S, W, LEAD, BRAND = {} } = window.__EV;
const IDS = Object.keys(S);
const at = (id, word, n = 1, fb = 0.5) => {
  const k = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
  const hits = W[id].words.filter((w) => k(w.text).startsWith(k(word)));
  if (!hits[n - 1]) return W[id].dur * fb;
  return hits[n - 1].start;
};
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const back = (a, b, x) => { const t = cl((x - a) / (b - a)); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const flash = (u, T) => Math.max(0, 1 - Math.abs(u - T) / 0.25);
const lerp = (a, b, k) => a + (b - a) * k;
const sceneOf = (t) => { let id = IDS[0]; for (const k of IDS) if (t >= S[k][0]) id = k; return { id, u: t - S[id][0] - LEAD, d: S[id][1] }; };
const on = (id, w, u, a = 0.1, b = 0.15) => sm(at(id, w) - a, at(id, w) + b, u);

const RED = "#ff8f8f", GREEN = "#a6f2b4", VIOLET = "#f4f1e6", ORANGE = "#ffc078", WHITE = "#ffffff", BG = "#24432f", WOOD = "#e0b07a", BLUE = "#9fd3ff";
const CX = 510;
const cv = document.getElementById("world");
const out = cv.getContext("2d");
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const mk = () => { const c = document.createElement("canvas"); c.width = 1080; c.height = 1920; return c; };
const boardC = mk(); {
  const b = boardC.getContext("2d"), r = rng(53);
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
  const wid = (L, px) => { x.font = FONT(px); const ps = L.split(" "); return ps.reduce((s, p) => s + x.measureText(p).width, 0) + Math.max(x.measureText(" ").width, px * 0.32) * (ps.length - 1); };
  const sizes = lines.map((L) => Math.min(maxPx, (820 / wid(L, 100)) * 100));
  const tot = sizes.reduce((s, p) => s + p * 1.05, 0);
  let y = cy - tot / 2, wi = 0;
  lines.forEach((L, li) => {
    const px = sizes[li]; x.font = FONT(px);
    const parts = L.split(" "), sp = Math.max(x.measureText(" ").width, px * 0.32);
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
function carrow(cx, cy, r, a0, a1, c, k, w = 13) {
  if (k <= 0) return;
  const ae = lerp(a0, a1, cl(k)), dir = Math.sign(a1 - a0) || 1, h = w * 2.6;
  x.save(); x.strokeStyle = c; x.lineWidth = w; x.lineCap = "round"; x.lineJoin = "round";
  x.beginPath(); x.arc(cx, cy, r, a0, ae, dir < 0); x.stroke();
  const ex = cx + Math.cos(ae) * r, ey = cy + Math.sin(ae) * r, T = ae + dir * Math.PI / 2;
  x.beginPath(); x.moveTo(ex - h * Math.cos(T - 0.5), ey - h * Math.sin(T - 0.5)); x.lineTo(ex, ey); x.lineTo(ex - h * Math.cos(T + 0.5), ey - h * Math.sin(T + 0.5)); x.stroke();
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
function impact(X, Y, k) {
  if (k <= 0) return;
  x.save(); x.globalAlpha = cl(k * 1.5) * (1 - cl((k - 0.6) / 0.4) * 0.5); x.strokeStyle = RED; x.lineWidth = 10; x.lineCap = "round";
  for (let i = 0; i < 7; i++) { const A = -Math.PI + (i / 6) * Math.PI, r0 = 40 + 20 * k, r1 = 70 + 60 * k; x.beginPath(); x.moveTo(X + Math.cos(A) * r0, Y + Math.sin(A) * r0); x.lineTo(X + Math.cos(A) * r1, Y + Math.sin(A) * r1); x.stroke(); }
  x.restore();
}
// dashed chalk line (k = how much is drawn)
function dash(x0, y0, x1, y1, c, k, w = 7) {
  if (k <= 0) return;
  x.save(); x.strokeStyle = c; x.lineWidth = w; x.lineCap = "round"; x.setLineDash([22, 18]);
  x.beginPath(); x.moveTo(x0, y0); x.lineTo(lerp(x0, x1, cl(k)), lerp(y0, y1, cl(k))); x.stroke(); x.restore();
}
// a yoga block standing on the floor: front face w x h px, with a short depth edge on top
function block(X, Y, w, h, a, c = BLUE) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.strokeStyle = c; x.lineWidth = 8; x.lineJoin = "round";
  x.fillStyle = "rgba(159,211,255,0.16)"; x.beginPath(); x.rect(X - w / 2, Y - h, w, h); x.fill(); x.stroke();
  x.beginPath(); x.moveTo(X - w / 2, Y - h); x.lineTo(X - w / 2 + 16, Y - h - 14); x.lineTo(X + w / 2 + 16, Y - h - 14); x.lineTo(X + w / 2 + 16, Y - 14); x.lineTo(X + w / 2, Y); x.moveTo(X + w / 2, Y - h); x.lineTo(X + w / 2 + 16, Y - h - 14); x.stroke();
  x.restore();
}

// ---------- chalk person standing on one leg, SIDE view, facing right. Units, y up = negative.
// Root = toe of the standing foot. an ankle, heel, k knee, hip, mid (middle of the spine), sh, head,
// e/h near arm, e2/h2 far arm (dimmer), k2/an2/f2 the lifted back leg (knee, ankle, toes).
const POSE = {
  // warrior three done right: torso and back leg level with the hips, soft-ish standing knee, arms reaching forward-down
  good:  { toe: [40, 0], an: [0, -16], heel: [-22, -4], k: [6, -130], hip: [0, -250], mid: [80, -258], sh: [160, -264], head: [242, -276], e: [230, -210], h: [310, -176], e2: [220, -216], h2: [300, -184], k2: [-120, -258], an2: [-236, -266], f2: [-252, -228] },
  // leg kicked up, chest starting to dip
  high1: { toe: [40, 0], an: [0, -16], heel: [-22, -4], k: [2, -130], hip: [0, -250], mid: [76, -232], sh: [146, -200], head: [214, -160], e: [200, -130], h: [240, -55], e2: [190, -136], h2: [230, -62], k2: [-108, -310], an2: [-200, -380], f2: [-224, -348] },
  // leg way up, chest dropped toward the floor, hands dangling
  high2: { toe: [40, 0], an: [0, -16], heel: [-22, -4], k: [2, -130], hip: [0, -250], mid: [70, -212], sh: [128, -160], head: [180, -100], e: [160, -80], h: [172, -8], e2: [150, -86], h2: [162, -14], k2: [-90, -345], an2: [-170, -440], f2: [-199, -416] },
  // same, standing knee pushed back and locked
  lock:  { toe: [40, 0], an: [0, -16], heel: [-22, -4], k: [-22, -126], hip: [0, -250], mid: [70, -212], sh: [128, -160], head: [180, -100], e: [160, -80], h: [172, -8], e2: [150, -86], h2: [162, -14], k2: [-90, -345], an2: [-170, -440], f2: [-199, -416] },
  // right: soft bend in the standing knee
  soft:  { toe: [40, 0], an: [0, -16], heel: [-22, -4], k: [52, -116], hip: [4, -234], mid: [82, -250], sh: [162, -256], head: [244, -268], e: [232, -202], h: [312, -168], e2: [222, -208], h2: [302, -176], k2: [-118, -250], an2: [-234, -258], f2: [-250, -220] },
  // hands straight down onto two blocks
  blocks:{ toe: [40, 0], an: [0, -16], heel: [-22, -4], k: [52, -116], hip: [4, -234], mid: [82, -250], sh: [162, -256], head: [244, -268], e: [172, -170], h: [180, -84], e2: [164, -172], h2: [172, -86], k2: [-118, -250], an2: [-234, -258], f2: [-250, -220] },
};
const PAR = { an: "toe", heel: "an", k: "an", hip: "k", mid: "hip", sh: "hip", head: "sh", e: "sh", h: "e", e2: "sh", h2: "e2", k2: "hip", an2: "k2", f2: "an2" };
const ORDER = ["toe", "an", "heel", "k", "hip", "mid", "sh", "head", "e", "h", "e2", "h2", "k2", "an2", "f2"];
function LP(A, B, k) {
  const o = { toe: [lerp(A.toe[0], B.toe[0], k), lerp(A.toe[1], B.toe[1], k)] };
  for (const j of ORDER.slice(1)) {
    const p = PAR[j];
    const va = [A[j][0] - A[p][0], A[j][1] - A[p][1]], vb = [B[j][0] - B[p][0], B[j][1] - B[p][1]];
    const aa = Math.atan2(va[1], va[0]); let ab = Math.atan2(vb[1], vb[0]);
    while (ab - aa > Math.PI) ab -= 2 * Math.PI; while (ab - aa < -Math.PI) ab += 2 * Math.PI;
    const ang = lerp(aa, ab, k), len = lerp(Math.hypot(...va), Math.hypot(...vb), k);
    o[j] = [o[p][0] + Math.cos(ang) * len, o[p][1] + Math.sin(ang) * len];
  }
  return o;
}
// rot: tip around the toe (positive = forward, to the right). land 0..1: drop the body onto the floor.
function fig(X, Y, s, color, P, a = 1, rot = 0, land = 0) {
  const pv = [P.toe[0] * s, P.toe[1] * s], c = Math.cos(rot), n = Math.sin(rot);
  const raw = {};
  for (const j of ORDER) { const px = P[j][0] * s - pv[0], py = P[j][1] * s - pv[1]; raw[j] = [X + pv[0] + px * c - py * n, Y + pv[1] + px * n + py * c]; }
  if (land > 0) { let my = -1e9; for (const j of ORDER) my = Math.max(my, raw[j][1]); const dy = (Y - 14 * s - my) * land; for (const j of ORDER) raw[j][1] += dy; }
  const W2 = (j) => raw[j];
  const dim = mix(color, BG, 0.3);
  x.save(); x.globalAlpha = a; x.lineCap = "round"; x.lineJoin = "round";
  const line = (cc, w, pts) => { x.strokeStyle = cc; x.lineWidth = w * s; x.beginPath(); pts.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py))); x.stroke(); };
  // far arm behind, dimmer
  line(dim, 18, [W2("sh"), W2("e2"), W2("h2")]);
  // lifted back leg
  line(color, 24, [W2("hip"), W2("k2"), W2("an2")]);
  line(color, 15, [W2("an2"), W2("f2")]);
  // spine: one smooth curve through mid
  { const [hx, hy] = W2("hip"), [mx, my] = W2("mid"), [sx, sy] = W2("sh"); x.strokeStyle = color; x.lineWidth = 30 * s; x.beginPath(); x.moveTo(hx, hy); x.quadraticCurveTo(2 * mx - (hx + sx) / 2, 2 * my - (hy + sy) / 2, sx, sy); x.stroke(); }
  line(color, 24, [W2("hip"), W2("k"), W2("an")]);
  line(color, 16, [W2("heel"), W2("an"), W2("toe")]);
  line(color, 15, [W2("heel"), W2("toe")]);
  line(color, 20, [W2("sh"), W2("e"), W2("h")]);
  const [sx, sy] = W2("sh"), [hx, hy] = W2("head"), R = 40 * s, dx = hx - sx, dy = hy - sy, L = Math.hypot(dx, dy) || 1;
  x.strokeStyle = color; x.lineWidth = 22 * s; x.beginPath(); x.moveTo(sx, sy); x.lineTo(hx - (dx / L) * R, hy - (dy / L) * R); x.stroke();
  x.lineWidth = 14 * s; x.beginPath(); x.arc(hx, hy, R, 0, Math.PI * 2); x.stroke();
  { const fx = -dy / L, fy = dx / L; x.lineWidth = 11 * s; x.beginPath(); x.moveTo(hx + fx * R * 0.95, hy + fy * R * 0.95 + 4 * s); x.lineTo(hx + fx * R * 1.35, hy + fy * R * 1.35 + 10 * s); x.stroke(); }
  x.restore();
  return { W2, head: [hx, hy], hip: W2("hip"), mid: W2("mid"), sh: [sx, sy], hand: W2("h"), foot: W2("an2"), knee: W2("k"), knee2: W2("k2"), ankle: W2("an"), toe: W2("toe") };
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

  const FY = 1170, SC = 1.05, PX = 500; // floor above the caption pill (~1240-1340); PX = standing toe-root x
  const RT = [790, 620], LT = [230, 1060]; // label spots: upper right, low left
  if (id === "s1") {
    // warrior three done level, then on "kick" the back leg flies up and the chest starts to dip (red)
    const F = sm(at("s1", "kick") - 0.1, at("s1", "high") + 0.3, u);
    mat(CX, FY, 860, 1);
    const B = fig(PX, FY, SC, F > 0.2 ? RED : VIOLET, LP(POSE.good, POSE.high1, F));
    tag("WARRIOR 3", RT[0], RT[1], VIOLET, sm(-0.6, -0.3, u) * (1 - F), 46);
    const [fx, fy] = B.foot;
    arrow(fx + 30, fy + 150, fx + 10, fy + 20, RED, on("s1", "kick", u, 0.05, 0.3), 14);
    tag("TOO HIGH", LT[0] + 20, 600, RED, on("s1", "high", u, 0.1, 0.3), 46);
  }
  if (id === "s2") {
    // kicked higher, the chest drops below the hip line toward the floor; dashed hip level line + down arrow on the chest
    const Dr = sm(at("s2", "chest") - 0.3, at("s2", "floor") + 0.2, u);
    mat(CX, FY, 860, 1);
    const B = fig(PX, FY, SC, RED, LP(POSE.high1, POSE.high2, sm(at("s2", "high") - 0.2, at("s2", "floor") + 0.2, u)));
    const [hx, hy] = B.hip;
    dash(hx - 40, hy, hx + 360, hy, VIOLET, on("s2", "kick", u, 0.0, 0.6), 7);
    tag("HIP LINE", RT[0] + 40, hy - 70, VIOLET, on("s2", "kick", u, 0.0, 0.3) * (1 - sm(at("s2", "chest") - 0.3, at("s2", "chest") - 0.1, u)), 40);
    const [sx, sy] = B.sh;
    arrow(sx + 40, sy - 150, sx + 40, sy - 30, RED, on("s2", "drops", u, 0.15, 0.3), 14);
    tag("CHEST DROPS", RT[0], RT[1], RED, on("s2", "chest", u, 0.05, 0.3), 46);
    impact(B.head[0] + 10, FY - 10, Dr * 0.5 * on("s2", "floor", u, 0.0, 0.3));
  }
  if (id === "s3") {
    // the standing knee snaps back and locks (ring), wobble, then the body tips forward and lands on the floor
    const Lk = sm(at("s3", "lock") - 0.1, at("s3", "knee") + 0.2, u);
    const Wb = on("s3", "wobble", u, 0.2, 0.2);
    const Tp = sm(at("s3", "and", 1) + 0.35, at("s3", "tip") + 0.15, u);
    const wob = Wb * (1 - Tp) * 0.06 * Math.sin(u * 15);
    mat(CX, FY, 860, 1);
    const B = fig(PX - 60, FY, SC, RED, LP(POSE.high2, POSE.lock, Lk), 1, wob + 0.7 * Tp, Tp);
    const [kx, ky] = B.knee;
    ring(kx, ky, 54, RED, on("s3", "knee", u, 0.2, 0.3) * (1 - Tp), 9);
    tag("LOCKED KNEE", LT[0], LT[1], RED, on("s3", "knee", u, 0.05, 0.3) * (1 - Tp), 46);
    tag("WOBBLE...", RT[0], RT[1], ORANGE, Wb * (1 - Tp), 48);
    impact(B.head[0], FY - 50, sm(at("s3", "tip") - 0.1, at("s3", "tip") + 0.4, u));
    tag("TIPPED OVER", RT[0], RT[1], RED, sm(at("s3", "tip") - 0.05, at("s3", "tip") + 0.2, u), 46);
  }
  if (id === "s4") {
    // green: the leg comes down to hip height, the chest rises level with it; dashed level line + check
    const Lw = sm(at("s4", "lift") - 0.2, at("s4", "hip") + 0.3, u);
    mat(CX, FY, 860, 1, GREEN);
    const B = fig(PX, FY, SC, GREEN, LP(POSE.high1, POSE.good, Lw));
    const [fx, fy] = B.foot;
    arrow(fx - 10, fy - 150, fx - 10, fy - 30, GREEN, on("s4", "lift", u, 0.05, 0.4) * (1 - Lw * 0.6), 13);
    const [hx, hy] = B.hip, [ax, ay] = B.head;
    dash(fx - 30, hy, ax + 60, hy, GREEN, on("s4", "hip", u, 0.0, 0.5), 7);
    tag("HIP HEIGHT", RT[0], RT[1], GREEN, on("s4", "hip", u, 0.05, 0.3), 46);
    check(840, 860, 0.55, on("s4", "height", u, 0.0, 0.4));
  }
  if (id === "s5") {
    // soft bend in the standing knee: knee eases forward, ring on the knee, a red ghost of the locked knee fades out
    const Bd = sm(at("s5", "soft") - 0.1, at("s5", "bend") + 0.3, u);
    mat(CX, FY, 860, 1, GREEN);
    const B = fig(PX, FY, SC, GREEN, LP(POSE.good, POSE.soft, Bd));
    const [kx, ky] = B.knee;
    ring(kx, ky, 54, GREEN, on("s5", "knee", u, 0.3, 0.3), 9);
    tag("SOFT KNEE", LT[0], LT[1], GREEN, on("s5", "bend", u, 0.05, 0.3), 46);
    tag("NOT LOCKED", RT[0], RT[1], GREEN, on("s5", "knee", u, 0.05, 0.3), 44);
    check(840, 860, 0.55, on("s5", "knee", u, 0.0, 0.5));
  }
  if (id === "s6") {
    // wobbly: the figure sways (orange); two blocks slide up under the hands; hands come down onto them, sway stops
    const Bl = sm(at("s6", "rest") - 0.2, at("s6", "two") + 0.1, u);
    const Hd = sm(at("s6", "hands") - 0.15, at("s6", "blocks") + 0.2, u);
    const sway = (1 - Hd) * 0.045 * Math.sin(u * 13);
    mat(CX, FY, 860, 1, GREEN);
    const bx = PX + 176 * SC, bh = 84 * SC;
    // blocks grow up out of the floor line (never drawn below the floor, where the captions sit)
    block(bx + 14, FY, 54, bh * Bl, Bl * 0.6, mix(BLUE, BG, 0.3));
    block(bx, FY, 54, bh * Bl, Bl > 0.02 ? 1 : 0);
    const B = fig(PX, FY, SC, Hd > 0.5 ? GREEN : ORANGE, LP(POSE.soft, POSE.blocks, Hd), 1, sway);
    tag("WOBBLY?", LT[0], LT[1], ORANGE, sm(-0.3, 0.0, u) * (1 - Hd), 50);
    tag("TWO BLOCKS", RT[0], RT[1], BLUE, on("s6", "blocks", u, 0.05, 0.3), 46);
    check(840, 860, 0.5, on("s6", "blocks", u, 0.0, 0.4));
  }
  if (id === "s7") {
    mat(CX + 10, 1200, 560, 0.7, GREEN);
    x.save(); x.globalAlpha = 0.85; fig(CX - 60, 1200, 0.6, GREEN, POSE.soft); x.restore();
  }
  x.restore();
  // cover the caption band edge: nothing below the floor
  if (id === "s1") { words(["NEVER KICK YOUR", "LEG TOO HIGH"], RED, 330, -0.9, 1, 150, Math.max(flash(u, -0.4), flash(u, at("s1", "kick")))); underline(490, 700, sm(0.2, 0.7, u), RED); }
  if (id === "s2") words(["LEG TOO HIGH?", "CHEST DROPS"], RED, 330, 0.0, 1, 150, flash(u, at("s2", "drops")) * 0.6);
  if (id === "s3") words(["LOCKED KNEE?", "YOU TIP"], RED, 330, 0.0, 1, 150, flash(u, at("s3", "tip")) * 0.6);
  if (id === "s4") words(["LEG TO", "HIP HEIGHT"], GREEN, 330, 0.0, 1, 150, flash(u, at("s4", "hip")) * 0.6);
  if (id === "s5") words(["SOFT BEND", "IN THE KNEE"], GREEN, 330, 0.0, 1, 150, flash(u, at("s5", "soft")) * 0.6);
  if (id === "s6") words(["WOBBLY?", "USE BLOCKS"], GREEN, 330, 0.0, 1, 150, flash(u, at("s6", "blocks")) * 0.6);
  if (id === "s7") {
    words(["HIPS LEVEL."], ORANGE, 590, 0.0, 1, 150, flash(u, 0.05));
    words(["KNEE SOFT."], ORANGE, 760, at("s7", "knee") - 0.05, 1, 150, flash(u, at("s7", "knee")));
    underline(850, 600, sm(at("s7", "knee"), at("s7", "knee") + 0.4, u), ORANGE);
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
window.__hf.buildReady["warrior3-leg-chalk"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
