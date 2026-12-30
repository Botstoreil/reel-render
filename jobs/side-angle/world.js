// side-angle (YogaFlow 54) - CHALKBOARD style (kit from half-moon, YogaFlow 50).
// NEVER SINK INTO YOUR FRONT THIGH: heavy elbow, chest caves toward the floor, front knee caves in.
// Right way: forearm light on the thigh, knee stacked over the ankle, chest open; top arm tired? hand on the hip.
// Front view (chest to camera): front foot at x=0 (right), back foot far left, torso leans right over the front thigh.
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

const RED = "#ff8f8f", GREEN = "#a6f2b4", VIOLET = "#f4f1e6", ORANGE = "#ffc078", WHITE = "#ffffff", BG = "#24432f", WOOD = "#e0b07a";
const CX = 510;
const cv = document.getElementById("world");
const out = cv.getContext("2d");
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const mk = () => { const c = document.createElement("canvas"); c.width = 1080; c.height = 1920; return c; };
const boardC = mk(); {
  const b = boardC.getContext("2d"), r = rng(50);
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
function plumb(X, y0, y1, c, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.strokeStyle = c; x.lineWidth = 7; x.setLineDash([14, 12]); x.lineCap = "round";
  x.beginPath(); x.moveTo(X, y0); x.lineTo(X, lerp(y0, y1, cl(a * 1.3))); x.stroke();
  x.restore();
}
function dline(x0, y0, x1, y1, c, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.strokeStyle = c; x.lineWidth = 7; x.setLineDash([16, 12]); x.lineCap = "round";
  x.beginPath(); x.moveTo(x0, y0); x.lineTo(lerp(x0, x1, cl(a * 1.3)), lerp(y0, y1, cl(a * 1.3))); x.stroke();
  x.restore();
}
// a yoga block standing on the floor: X centre, floor Y, s scale, a alpha
function block(X, Y, s, a, c = WOOD) {
  if (a <= 0) return;
  const w = 96 * s, h = 70 * s, d = 18 * s;
  x.save(); x.globalAlpha = cl(a); x.strokeStyle = c; x.lineWidth = 9; x.lineJoin = "round";
  x.fillStyle = "rgba(224,176,122,0.18)"; x.beginPath(); x.rect(X - w / 2, Y - h, w, h); x.fill(); x.stroke();
  x.beginPath(); x.moveTo(X - w / 2, Y - h); x.lineTo(X - w / 2 + d, Y - h - d); x.lineTo(X + w / 2 + d, Y - h - d); x.lineTo(X + w / 2, Y - h); x.moveTo(X + w / 2 + d, Y - h - d); x.lineTo(X + w / 2 + d, Y - d); x.lineTo(X + w / 2, Y); x.stroke();
  x.restore();
}
// a chalk feather: X,Y centre, s scale, a alpha, gently rocking
function feather(X, Y, s, a, c, u) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.rotate(-0.45 + 0.12 * Math.sin(u * 2.4)); x.scale(s, s);
  x.strokeStyle = c; x.lineCap = "round"; x.lineWidth = 6;
  x.beginPath(); x.moveTo(-80, 0); x.quadraticCurveTo(0, -8, 78, -2); x.stroke();
  x.lineWidth = 4;
  for (let i = -6; i <= 6; i++) {
    const px = i * 11, L = 26 * (1 - Math.abs(i) / 8);
    x.beginPath(); x.moveTo(px, -3); x.lineTo(px + 14, -3 - L); x.moveTo(px, 1); x.lineTo(px + 14, 1 + L); x.stroke();
  }
  x.restore();
}

// ---------- chalk person in side angle, front view. Units, origin on the floor under the front foot, y up = negative.
// mid = middle of the spine (below the hip-shoulder line = chest caving).
// 1 = front leg (k1/f1, bent) and bottom arm (e1/h1). 2 = back leg (k2/f2, straight) and top arm (e2/h2), drawn a touch dimmer.
const LEGS = { hip: [-200, -200], k1: [0, -190], f1: [0, 0], k2: [-368, -100], f2: [-535, 0] };
const POSE = {
  // warrior two, upright, arms out
  w2:   { ...LEGS, hip: [-200, -205], mid: [-205, -305], sh: [-210, -405], head: [-210, -500], e1: [-110, -405], h1: [-10, -405], e2: [-310, -405], h2: [-410, -405] },
  // sunk: weight dumped into the elbow on the thigh, chest caved toward the floor, top arm sagging forward
  sink: { ...LEGS, hip: [-200, -188], k1: [0, -182], k2: [-370, -95], mid: [-110, -204], sh: [-14, -238], head: [78, -246], e1: [-62, -196], h1: [-152, -200], e2: [12, -330], h2: [46, -420] },
  // and the front knee caves in toward the middle (left of the ankle)
  cave: { ...LEGS, hip: [-206, -188], k1: [-72, -178], k2: [-372, -95], mid: [-116, -204], sh: [-20, -238], head: [72, -246], e1: [-98, -190], h1: [-182, -196], e2: [6, -330], h2: [40, -420] },
  // forearm light: elbow lifts off, chest half up, knee still in
  lite: { ...LEGS, hip: [-204, -196], k1: [-72, -180], mid: [-114, -238], sh: [-24, -282], head: [62, -320], e1: [-30, -210], h1: [-126, -214], e2: [18, -372], h2: [72, -456] },
  // good: knee over the ankle, forearm light, chest open, top arm long over the ear
  good: { ...LEGS, mid: [-112, -254], sh: [-28, -303], head: [52, -352], e1: [-22, -212], h1: [-118, -216], e2: [28, -415], h2: [118, -470] },
  // top arm tired: hand on the top hip
  hand: { ...LEGS, mid: [-112, -254], sh: [-28, -303], head: [52, -352], e1: [-22, -212], h1: [-118, -216], e2: [-132, -326], h2: [-198, -238] },
};
// legs: plain lerp (both feet stay planted); upper body: lerp by bone angle and length so arms never shrink mid-move
const PAR = { mid: "hip", sh: "hip", head: "sh", e1: "sh", h1: "e1", e2: "sh", h2: "e2" };
const ORDER = ["hip", "mid", "sh", "head", "e1", "h1", "e2", "h2"];
function LP(A, B, k) {
  const o = {};
  for (const j of ["hip", "k1", "f1", "k2", "f2"]) o[j] = [lerp(A[j][0], B[j][0], k), lerp(A[j][1], B[j][1], k)];
  for (const j of ORDER.slice(1)) {
    const p = PAR[j];
    const va = [A[j][0] - A[p][0], A[j][1] - A[p][1]], vb = [B[j][0] - B[p][0], B[j][1] - B[p][1]];
    const aa = Math.atan2(va[1], va[0]); let ab = Math.atan2(vb[1], vb[0]);
    while (ab - aa > Math.PI) ab -= 2 * Math.PI; while (ab - aa < -Math.PI) ab += 2 * Math.PI;
    const ang = lerp(aa, ab, k), len = lerp(Math.hypot(...va), Math.hypot(...vb), k);
    o[j] = [o[p][0] + Math.cos(ang) * len, o[p][1] + Math.sin(ang) * len];
  }
  // standing foot stays planted
  const dx = A.f1[0] - o.f1[0], dy = A.f1[1] - o.f1[1];
  for (const j in o) o[j] = [o[j][0] + dx, o[j][1] + dy];
  return o;
}
// rot: sway around the standing foot (radians)
function fig(X, Y, s, color, P, a = 1, rot = 0) {
  const W2 = (j) => { const px = P[j][0] * s, py = P[j][1] * s, c = Math.cos(rot), n = Math.sin(rot); return [X + px * c - py * n, Y + px * n + py * c]; };
  const dim = mix(color, BG, 0.3);
  x.save(); x.globalAlpha = a; x.lineCap = "round"; x.lineJoin = "round";
  const limb = (c, w, ...js) => { x.strokeStyle = c; x.lineWidth = w * s; x.beginPath(); js.forEach((j, i) => { const [px, py] = W2(j); i ? x.lineTo(px, py) : x.moveTo(px, py); }); x.stroke(); };
  limb(dim, 22, "hip", "k2", "f2");
  { const [fx, fy] = W2("f2"); x.strokeStyle = dim; x.lineWidth = 16 * s; x.beginPath(); x.moveTo(fx - 22 * s, fy); x.lineTo(fx + 30 * s, fy); x.stroke(); }
  limb(dim, 20, "sh", "e2", "h2");
  // spine: one smooth curve through mid
  { const [hx, hy] = W2("hip"), [mx, my] = W2("mid"), [sx, sy] = W2("sh"); x.strokeStyle = color; x.lineWidth = 30 * s; x.beginPath(); x.moveTo(hx, hy); x.quadraticCurveTo(2 * mx - (hx + sx) / 2, 2 * my - (hy + sy) / 2, sx, sy); x.stroke(); }
  limb(color, 24, "hip", "k1", "f1");
  { const [fx, fy] = W2("f1"); x.strokeStyle = color; x.lineWidth = 16 * s; x.beginPath(); x.moveTo(fx - 26 * s, fy); x.lineTo(fx + 20 * s, fy); x.stroke(); }
  limb(color, 22, "sh", "e1", "h1");
  { const [hx, hy] = W2("h1"); x.strokeStyle = color; x.lineWidth = 14 * s; x.beginPath(); x.moveTo(hx - 18 * s, hy); x.lineTo(hx + 18 * s, hy); x.stroke(); }
  const [sx, sy] = W2("sh"), [hx, hy] = W2("head"), R = 42 * s, dx = hx - sx, dy = hy - sy, L = Math.hypot(dx, dy) || 1;
  x.strokeStyle = color; x.lineWidth = 22 * s; x.beginPath(); x.moveTo(sx, sy); x.lineTo(hx - (dx / L) * R, hy - (dy / L) * R); x.stroke();
  x.lineWidth = 14 * s; x.beginPath(); x.arc(hx, hy, R, 0, Math.PI * 2); x.stroke();
  x.restore();
  return { W2, head: [hx, hy], hip: W2("hip"), mid: W2("mid"), sh: [sx, sy], hand: W2("h1"), elbow: W2("e1"), knee: W2("k1"), ankle: W2("f1"), back: W2("f2"), top: W2("h2"), topEl: W2("e2") };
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

  const FY = 1150, SC = 1.2, PX = 760; // floor above the caption pill (~1265-1320); back foot ~x 118
  if (id === "s1") {
    // warrior two, then on "sink" folds over and sinks into the front thigh (red)
    const St = sm(at("s1", "sink") - 0.15, at("s1", "sink") + 0.5, u);
    mat(CX, FY, 860, 1);
    const B = fig(PX, FY, SC, St > 0.3 ? RED : VIOLET, LP(POSE.w2, POSE.sink, St));
    tag("SIDE ANGLE", 800, 610, VIOLET, (1 - St) * sm(0.0, 0.2, u), 48);
    const [ex, ey] = B.elbow;
    const R = on("s1", "thigh", u, 0.05, 0.3);
    arrow(ex, ey - 150, ex, ey - 30, RED, R, 13);
    strain(ex, ey + 6, 56, R * (0.8 + 0.2 * Math.sin(u * 9)), u);
    tag("SINKING...", 300, 720, RED, R, 46);
  }
  if (id === "s2") {
    // heavy elbow pressing into the thigh, chest caves toward the floor
    mat(CX, FY, 860, 1);
    const Ch = on("s2", "caves", u, 0.1, 0.4);
    const B = fig(PX, FY, SC, RED, LP(POSE.sink, POSE.sink, 0), 1);
    const [ex, ey] = B.elbow;
    const E = on("s2", "elbow", u, 0.05, 0.3);
    const push = 6 * Math.sin(u * 10) * E;
    arrow(ex, ey - 160 + push, ex, ey - 40 + push, RED, E, 14);
    strain(ex, ey + 8, 58, E * (1 - Ch * 0.5), u);
    tag("HEAVY ELBOW", 300, 680, RED, E, 46);
    const [sx, sy] = B.sh;
    arrow(sx + 95, sy - 40, sx + 95, FY - 50, RED, Ch, 13);
    tag("CHEST CAVES", 300, 780, RED, Ch, 46);
  }
  if (id === "s3") {
    // the front knee caves in toward the middle (left of the ankle)
    const Kn = sm(at("s3", "caves") - 0.1, at("s3", "middle") + 0.2, u);
    mat(CX, FY, 860, 1);
    const B = fig(PX, FY, SC, RED, LP(POSE.sink, POSE.cave, Kn));
    const [ax, ay] = B.ankle, [kx, ky] = B.knee;
    plumb(ax, ay - 8, ky - 70, VIOLET, on("s3", "knee", u, 0.05, 0.4));
    ring(kx, ky, 46, RED, on("s3", "caves", u, 0.0, 0.3), 8);
    arrow(kx + 120, ky - 90, kx + 30, ky - 90, RED, on("s3", "caves", u, 0.05, 0.35), 13);
    tag("KNEE CAVES IN", 300, 700, RED, on("s3", "caves", u, 0.05, 0.3), 46);
  }
  if (id === "s4") {
    // green: the elbow lifts off, forearm rests light on the thigh, a feather floats under it
    const Up = sm(at("s4", "forearm") - 0.1, at("s4", "light") + 0.3, u);
    mat(CX, FY, 860, 1, GREEN);
    const B = fig(PX, FY, SC, Up > 0.3 ? GREEN : RED, LP(POSE.cave, POSE.lite, Up));
    const [ex, ey] = B.elbow, [hx, hy] = B.hand;
    arrow(lerp(ex, hx, 0.5), ey + 70, lerp(ex, hx, 0.5), ey + 5, GREEN, on("s4", "light", u, 0.0, 0.35), 12);
    const F = on("s4", "feather", u, 0.15, 0.3);
    feather(310, 830 - 20 * Math.sin(u * 3), 2.0, F, GREEN, u);
    tag("LIGHT", 300, 680, GREEN, on("s4", "light", u, 0.0, 0.3), 50);
    check(560, 600, 0.55, F);
  }
  if (id === "s5") {
    // knee slides over the ankle (plumb), then the chest turns open
    const Kn = sm(at("s5", "knee") - 0.1, at("s5", "ankle") + 0.25, u);
    const Op = sm(at("s5", "turn") - 0.1, at("s5", "open") + 0.3, u);
    mat(CX, FY, 860, 1, GREEN);
    const P = LP(LP(POSE.lite, { ...POSE.lite, k1: POSE.good.k1, hip: POSE.good.hip }, Kn), POSE.good, Op);
    const B = fig(PX, FY, SC, GREEN, P);
    const [ax, ay] = B.ankle, [kx, ky] = B.knee;
    plumb(ax, ay - 8, ky - 70, GREEN, on("s5", "knee", u, 0.05, 0.4));
    ring(kx, ky, 46, GREEN, on("s5", "ankle", u, 0.0, 0.3) * (1 - Op * 0.6), 8);
    tag("KNEE OVER ANKLE", 300, 680, GREEN, Kn * (1 - Op * 0.8), 44);
    const [sx, sy] = B.sh;
    const Oa = on("s5", "open", u, 0.05, 0.3);
    if (Oa > 0) {
      x.save(); x.globalAlpha = Oa; x.strokeStyle = GREEN; x.lineWidth = 12; x.lineCap = "round";
      const a0 = Math.PI * 0.95, a1 = Math.PI * 1.45, R = 150;
      x.beginPath(); x.arc(sx, sy, R, a0, a1); x.stroke();
      const tx = sx + Math.cos(a1) * R, ty = sy + Math.sin(a1) * R;
      x.beginPath(); x.moveTo(tx - 30, ty - 18); x.lineTo(tx, ty); x.lineTo(tx - 26, ty + 26); x.stroke();
      x.restore();
    }
    tag("CHEST OPEN", 300, 780, GREEN, Op, 46);
    check(560, 600, 0.55, on("s5", "open", u, -0.1, 0.5));
  }
  if (id === "s6") {
    // top arm tired: the hand comes down to rest on the top hip
    const Hd = sm(at("s6", "rest") - 0.1, at("s6", "hip") + 0.3, u);
    const droop = on("s6", "tired", u, 0.1, 0.3) * (1 - Hd);
    mat(CX, FY, 860, 1, GREEN);
    const P = LP(LP(POSE.good, { ...POSE.good, e2: [20, -395], h2: [96, -440] }, droop), POSE.hand, Hd);
    const B = fig(PX, FY, SC, Hd > 0.2 ? GREEN : ORANGE, P);
    tag("TIRED?", 300, 700, ORANGE, on("s6", "tired", u, 0.05, 0.3) * (1 - Hd), 50);
    const [px, py] = B.hip;
    ring(px, py, 50, GREEN, on("s6", "hip", u, 0.0, 0.3), 9);
    tag("HAND ON HIP", 300, 790, GREEN, Hd, 46);
    check(560, 600, 0.55, on("s6", "hip", u, 0.0, 0.5));
  }
  if (id === "s7") {
    mat(CX + 20, 1140, 700, 0.7, GREEN);
    x.save(); x.globalAlpha = 0.85; fig(CX + 190, 1140, 0.8, GREEN, POSE.good); x.restore();
  }
  x.restore();

  if (id === "s1") { words(["NEVER SINK INTO", "YOUR THIGH"], RED, 330, 0.0, 1, 150, Math.max(flash(u, 0.05), flash(u, at("s1", "sink")))); underline(490, 700, sm(0.4, 0.9, u), RED); }
  if (id === "s2") words(["HEAVY ELBOW,", "CHEST CAVES"], RED, 330, 0.0, 1, 150, flash(u, at("s2", "caves")) * 0.6);
  if (id === "s3") words(["FRONT KNEE", "CAVES IN"], RED, 330, 0.0, 1, 150, flash(u, at("s3", "caves")) * 0.6);
  if (id === "s4") words(["LIGHT AS", "A FEATHER"], GREEN, 330, 0.0, 1, 150, flash(u, at("s4", "light")) * 0.6);
  if (id === "s5") words(["KNEE OVER ANKLE,", "CHEST OPEN"], GREEN, 330, 0.0, 1, 150, flash(u, at("s5", "open")) * 0.6);
  if (id === "s6") words(["TIRED?", "HAND ON HIP"], GREEN, 330, 0.0, 1, 150, flash(u, at("s6", "hip")) * 0.6);
  if (id === "s7") {
    words(["LIGHT ARM."], ORANGE, 440, 0.0, 1, 150, flash(u, 0.05));
    words(["OPEN CHEST."], ORANGE, 600, at("s7", "open") - 0.05, 1, 150, flash(u, at("s7", "open")));
    underline(690, 640, sm(at("s7", "open"), at("s7", "open") + 0.4, u), ORANGE);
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
window.__hf.buildReady["side-angle-chalk"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
