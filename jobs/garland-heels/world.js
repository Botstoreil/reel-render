// garland-heels (YogaFlow 51) - CHALKBOARD style (kit from half-moon, YogaFlow 50).
// NEVER FORCE YOUR HEELS DOWN in a deep squat: heels won't reach, weight tips back, back rounds, roll onto the floor.
// Right way: a rolled blanket under the heels, knees over toes, chest up; still too deep? sit on a block.
// Side view, figure faces right, toes planted. s1-s3 red, s4-s6 green, s7 orange, s8 brand.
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

const RED = "#ff8f8f", GREEN = "#a6f2b4", VIOLET = "#f4f1e6", ORANGE = "#ffc078", WHITE = "#ffffff", BG = "#24432f", WOOD = "#e0b07a", BLUE = "#9fd3ff";
const CX = 510;
const cv = document.getElementById("world");
const out = cv.getContext("2d");
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const mk = () => { const c = document.createElement("canvas"); c.width = 1080; c.height = 1920; return c; };
const boardC = mk(); {
  const b = boardC.getContext("2d"), r = rng(51);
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
// curved arrow (arc around a centre, from angle a0 to a1)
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
function dline(x0, y0, x1, y1, c, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.strokeStyle = c; x.lineWidth = 7; x.setLineDash([16, 12]); x.lineCap = "round";
  x.beginPath(); x.moveTo(x0, y0); x.lineTo(lerp(x0, x1, cl(a * 1.3)), lerp(y0, y1, cl(a * 1.3))); x.stroke();
  x.restore();
}
// a yoga block on the floor: X centre, floor Y, w x h px
function block(X, Y, w, h, a, c = WOOD) {
  if (a <= 0) return;
  const d = 18;
  x.save(); x.globalAlpha = cl(a); x.strokeStyle = c; x.lineWidth = 9; x.lineJoin = "round";
  x.fillStyle = "rgba(224,176,122,0.18)"; x.beginPath(); x.rect(X - w / 2, Y - h, w, h); x.fill(); x.stroke();
  x.beginPath(); x.moveTo(X - w / 2, Y - h); x.lineTo(X - w / 2 + d, Y - h - d); x.lineTo(X + w / 2 + d, Y - h - d); x.lineTo(X + w / 2, Y - h); x.moveTo(X + w / 2 + d, Y - h - d); x.lineTo(X + w / 2 + d, Y - d); x.lineTo(X + w / 2, Y); x.stroke();
  x.restore();
}
// a rolled blanket lying on the floor (seen end-on): a spiral roll. X centre, floor Y, r radius px, spin radians
function blanket(X, Y, r, a, spin = 0, c = BLUE) {
  if (a <= 0) return;
  const cy = Y - r;
  x.save(); x.globalAlpha = cl(a); x.strokeStyle = c; x.lineCap = "round"; x.lineJoin = "round";
  x.fillStyle = "rgba(159,211,255,0.16)"; x.beginPath(); x.arc(X, cy, r, 0, Math.PI * 2); x.fill();
  x.lineWidth = 9; x.beginPath(); x.arc(X, cy, r, 0, Math.PI * 2); x.stroke();
  x.lineWidth = 6; x.beginPath();
  for (let i = 0; i <= 60; i++) { const A = spin + (i / 60) * Math.PI * 5, R = r * 0.86 * (i / 60); const px = X + Math.cos(A) * R, py = cy + Math.sin(A) * R; i ? x.lineTo(px, py) : x.moveTo(px, py); }
  x.stroke();
  // the loose flap lying on the floor behind the roll
  x.lineWidth = 8; x.beginPath(); x.moveTo(X - r * 0.2, Y); x.lineTo(X - r * 2.2, Y + 2); x.stroke();
  x.restore();
}
function impact(X, Y, k) {
  if (k <= 0) return;
  x.save(); x.globalAlpha = cl(k * 1.5) * (1 - cl((k - 0.6) / 0.4) * 0.5); x.strokeStyle = RED; x.lineWidth = 10; x.lineCap = "round";
  for (let i = 0; i < 7; i++) { const A = -Math.PI + (i / 6) * Math.PI, r0 = 40 + 20 * k, r1 = 70 + 60 * k; x.beginPath(); x.moveTo(X + Math.cos(A) * r0, Y + Math.sin(A) * r0); x.lineTo(X + Math.cos(A) * r1, Y + Math.sin(A) * r1); x.stroke(); }
  x.restore();
}

// ---------- chalk person in a deep squat, SIDE view, facing right. Units, y up = negative.
// Root = toe (planted). an ankle, heel, k knee, hip, mid (middle of the spine), sh, head, e elbow, h hands (prayer).
const POSE = {
  tiptoe: { toe: [64, 0], an: [30, -56], heel: [6, -34], k: [118, -160], hip: [0, -130], mid: [6, -230], sh: [18, -326], head: [34, -410], e: [78, -246], h: [60, -292] },
  half:   { toe: [64, 0], an: [16, -40], heel: [-10, -20], k: [104, -146], hip: [-16, -108], mid: [-30, -204], sh: [-38, -300], head: [-36, -386], e: [24, -246], h: [70, -262] },
  forced: { toe: [64, 0], an: [0, -18], heel: [-30, 0], k: [86, -122], hip: [-34, -80], mid: [-76, -170], sh: [-100, -266], head: [-110, -350], e: [-30, -240], h: [50, -226] },
  round:  { toe: [64, 0], an: [0, -18], heel: [-30, 0], k: [86, -122], hip: [-34, -80], mid: [-112, -150], sh: [-110, -250], head: [-66, -312], e: [-20, -196], h: [44, -158] },
  squat:  { toe: [64, 0], an: [0, -18], heel: [-30, 0], k: [84, -136], hip: [-36, -92], mid: [-20, -190], sh: [6, -284], head: [30, -368], e: [70, -200], h: [48, -246] },
  blanket:{ toe: [64, 0], an: [20, -50], heel: [-6, -40], k: [104, -158], hip: [-18, -108], mid: [-6, -206], sh: [14, -300], head: [36, -384], e: [76, -214], h: [56, -262] },
  tall:   { toe: [64, 0], an: [20, -50], heel: [-6, -40], k: [104, -158], hip: [-18, -108], mid: [-24, -208], sh: [-20, -306], head: [-12, -392], e: [36, -232], h: [30, -276] },
  seat:   { toe: [64, 0], an: [0, -18], heel: [-30, 0], k: [90, -140], hip: [-46, -118], mid: [-44, -218], sh: [-38, -316], head: [-28, -402], e: [26, -236], h: [22, -282] },
};
const PAR = { an: "toe", heel: "an", k: "an", hip: "k", mid: "hip", sh: "hip", head: "sh", e: "sh", h: "e" };
const ORDER = ["toe", "an", "heel", "k", "hip", "mid", "sh", "head", "e", "h"];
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
// rot: tip around the heel (negative = backward). land 0..1: drop the body so it rests on the floor.
function fig(X, Y, s, color, P, a = 1, rot = 0, land = 0) {
  const pv = [P.heel[0] * s, P.heel[1] * s], c = Math.cos(rot), n = Math.sin(rot);
  const raw = {};
  for (const j of ORDER) { const px = P[j][0] * s - pv[0], py = P[j][1] * s - pv[1]; raw[j] = [X + pv[0] + px * c - py * n, Y + pv[1] + px * n + py * c]; }
  if (land > 0) { let my = -1e9; for (const j of ORDER) my = Math.max(my, raw[j][1]); const dy = (Y - 14 * s - my) * land; for (const j of ORDER) raw[j][1] += dy; }
  const W2 = (j) => raw[j];
  const dim = mix(color, BG, 0.3);
  x.save(); x.globalAlpha = a; x.lineCap = "round"; x.lineJoin = "round";
  const limb = (cc, w, ...js) => { x.strokeStyle = cc; x.lineWidth = w * s; x.beginPath(); js.forEach((j, i) => { const [px, py] = W2(j); i ? x.lineTo(px, py) : x.moveTo(px, py); }); x.stroke(); };
  // far leg, a touch behind and dimmer
  { const off = (j) => [W2(j)[0] - 12 * s, W2(j)[1]]; x.strokeStyle = dim; x.lineWidth = 20 * s; x.beginPath(); ["hip", "k", "an", "heel", "toe"].forEach((j, i) => { const [px, py] = off(j); i ? x.lineTo(px, py) : x.moveTo(px, py); }); x.stroke(); }
  // spine: one smooth curve through mid
  { const [hx, hy] = W2("hip"), [mx, my] = W2("mid"), [sx, sy] = W2("sh"); x.strokeStyle = color; x.lineWidth = 30 * s; x.beginPath(); x.moveTo(hx, hy); x.quadraticCurveTo(2 * mx - (hx + sx) / 2, 2 * my - (hy + sy) / 2, sx, sy); x.stroke(); }
  limb(color, 24, "hip", "k", "an");
  limb(color, 16, "heel", "an", "toe");
  { const [hx, hy] = W2("heel"), [tx, ty] = W2("toe"); x.strokeStyle = color; x.lineWidth = 15 * s; x.beginPath(); x.moveTo(hx, hy); x.lineTo(tx, ty); x.stroke(); }
  limb(color, 20, "sh", "e", "h");
  const [sx, sy] = W2("sh"), [hx, hy] = W2("head"), R = 40 * s, dx = hx - sx, dy = hy - sy, L = Math.hypot(dx, dy) || 1;
  x.strokeStyle = color; x.lineWidth = 22 * s; x.beginPath(); x.moveTo(sx, sy); x.lineTo(hx - (dx / L) * R, hy - (dy / L) * R); x.stroke();
  x.lineWidth = 14 * s; x.beginPath(); x.arc(hx, hy, R, 0, Math.PI * 2); x.stroke();
  // nose: shows which way the face looks (perpendicular to the neck, to the right)
  { const fx = -dy / L, fy = dx / L; x.lineWidth = 11 * s; x.beginPath(); x.moveTo(hx + fx * R * 0.95, hy + fy * R * 0.95 + 4 * s); x.lineTo(hx + fx * R * 1.35, hy + fy * R * 1.35 + 10 * s); x.stroke(); }
  x.restore();
  return { W2, head: [hx, hy], hip: W2("hip"), mid: W2("mid"), sh: [sx, sy], hand: W2("h"), knee: W2("k"), heel: W2("heel"), toe: W2("toe"), ankle: W2("an") };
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

  const FY = 1150, SC = 1.6, PX = 560; // floor above the caption pill (~1265-1320); PX = toe-root x (toe tip at PX + 64*SC)
  const BLR = 24 * SC, BLX = PX - 10 * SC; // blanket radius, blanket centre x (under the heel)
  if (id === "s1") {
    // up on the toes in a deep squat; on "force" the heels are pushed down and the body starts to tip back (red)
    const F = sm(at("s1", "force") - 0.1, at("s1", "down") + 0.3, u);
    mat(CX, FY, 860, 1);
    const B = fig(PX, FY, SC, F > 0.2 ? RED : VIOLET, LP(POSE.tiptoe, POSE.half, F));
    tag("DEEP SQUAT", 820, 640, VIOLET, sm(0.0, 0.2, u) * (1 - F), 48);
    const [hx, hy] = B.heel;
    arrow(hx - 40, hy - 190, hx - 6, hy - 40, RED, on("s1", "force", u, 0.05, 0.3), 14);
    tag("FORCING IT", 230, 820, RED, on("s1", "force", u, 0.05, 0.3), 46);
    strain(B.ankle[0], B.ankle[1] - 10, 44, on("s1", "floor", u, 0.05, 0.3), u);
  }
  if (id === "s2") {
    // heels won't reach (dashed gap + ring), then the weight tips back: body leans and wobbles backward
    const Tp = sm(at("s2", "weight") - 0.1, at("s2", "back") + 0.3, u);
    const wob = Tp * (-0.06 - 0.05 * Math.sin(u * 8));
    mat(CX, FY, 860, 1);
    const B = fig(PX, FY, SC, RED, LP(POSE.half, POSE.forced, Tp), 1, wob);
    const [hx, hy] = B.heel;
    const Rc = on("s2", "reach", u, 0.05, 0.3) * (1 - Tp);
    dline(hx, hy + 8, hx, FY - 4, RED, Rc);
    ring(hx, lerp(hy, FY, 0.5), 48, RED, Rc, 8);
    tag("WON'T REACH", 230, 820, RED, Rc, 46);
    const [sx, sy] = B.sh;
    carrow(hx, hy - 40, Math.hypot(sx - hx, sy - hy) * 0.9, -1.75, -2.35, RED, on("s2", "tips", u, 0.05, 0.4), 13);
    tag("TIPPING BACK", 820, 640, RED, on("s2", "tips", u, 0.05, 0.3), 46);
  }
  if (id === "s3") {
    // back rounds (strain on the spine), then rolls back onto the floor (impact)
    const Rd = sm(at("s3", "back") - 0.1, at("s3", "rounds") + 0.3, u);
    const Rl = sm(at("s3", "roll") - 0.05, at("s3", "floor") + 0.1, u);
    const X3 = PX + 150;
    mat(CX, FY, 860, 1);
    const B = fig(X3, FY, SC, RED, LP(POSE.forced, POSE.round, Rd), 1, -0.08 - 1.2 * Rl, Rl);
    strain(B.mid[0] - 20, B.mid[1], 50, Rd * (1 - Rl), u);
    tag("ROUNDED BACK", 820, 640, RED, Rd * (1 - Rl), 46);
    impact(B.mid[0], FY - 40, on("s3", "floor", u, 0.1, 0.35));
    tag("ON THE FLOOR", 820, 640, RED, on("s3", "floor", u, 0.05, 0.3), 46);
  }
  if (id === "s4") {
    // green: a rolled blanket rolls in under the heels; the heels settle onto it, balanced
    const Sl = sm(at("s4", "roll") - 0.1, at("s4", "under") + 0.1, u);
    const Dn = sm(at("s4", "under") - 0.1, at("s4", "heels") + 0.3, u);
    mat(CX, FY, 860, 1, GREEN);
    const bx = lerp(-120, BLX, Sl);
    blanket(bx, FY, BLR, Sl > 0 ? 1 : 0, -(bx - BLX) / BLR);
    const B = fig(PX, FY, SC, Dn > 0.3 ? GREEN : RED, LP(POSE.tiptoe, POSE.blanket, Dn));
    tag("ROLLED BLANKET", 250, 850, BLUE, on("s4", "blanket", u, 0.0, 0.3), 46);
    check(820, 640, 0.6, on("s4", "heels", u, 0.0, 0.4));
  }
  if (id === "s5") {
    // feet wide (double arrow at the feet), knees over toes (dashed knee->toe, ring), then the chest lifts
    const Ch = sm(at("s5", "lift") - 0.1, at("s5", "chest") + 0.3, u);
    mat(CX, FY, 860, 1, GREEN);
    blanket(BLX, FY, BLR, 1, 0);
    const B = fig(PX, FY, SC, GREEN, LP(POSE.blanket, POSE.tall, Ch));
    const Fw = on("s5", "wide", u, 0.1, 0.3) * (1 - on("s5", "knees", u, -0.3, 0.1) * 0.7);
    const [tx] = B.toe;
    arrow(tx - 30, FY + 40, tx + 110, FY + 40, GREEN, Fw, 12);
    arrow(tx - 30, FY + 40, tx - 170, FY + 40, GREEN, Fw, 12);
    tag("FEET WIDE", 820, 640, GREEN, Fw, 46);
    const [kx, ky] = B.knee, [tox, toy] = B.toe;
    const Kn = on("s5", "knees", u, 0.05, 0.3) * (1 - Ch * 0.8);
    ring(kx, ky, 44, GREEN, Kn, 8);
    dline(kx, ky + 40, tox, toy - 10, GREEN, Kn);
    tag("KNEES OVER TOES", 820, 640, GREEN, Kn, 44);
    const [sx, sy] = B.sh;
    arrow(sx - 90, sy + 120, sx - 90, sy - 20, GREEN, Ch, 14);
    tag("CHEST UP", 230, 820, GREEN, Ch, 50);
    check(820, 640, 0.55, on("s5", "chest", u, 0.0, 0.5));
  }
  if (id === "s6") {
    // still too deep: a block slides in under the seat and the figure sits on it (heels down, blanket rolls away)
    const Sl = sm(at("s6", "sit") - 0.2, at("s6", "block") + 0.1, u);
    const Up = sm(at("s6", "block") - 0.1, at("s6", "instead") + 0.3, u);
    mat(CX, FY, 860, 1, GREEN);
    blanket(lerp(BLX, -160, Up), FY, BLR, 1 - Up, Up * 6);
    const P = LP(POSE.tall, POSE.seat, Up);
    const hipX = PX + POSE.seat.hip[0] * SC, bh = -POSE.seat.hip[1] * SC - 26 * SC;
    block(lerp(-140, hipX - 10, Sl), FY, 150, bh, Sl > 0 ? 1 : 0);
    const B = fig(PX, FY, SC, GREEN, P);
    tag("TOO DEEP?", 820, 640, GREEN, sm(0.0, 0.2, u) * (1 - Sl), 50);
    tag("BLOCK", 230, 860, WOOD, on("s6", "block", u, 0.0, 0.3), 50);
    check(820, 640, 0.6, on("s6", "instead", u, 0.0, 0.4));
  }
  if (id === "s7") {
    mat(CX + 20, 1200, 600, 0.7, GREEN);
    blanket(CX - 10 * 0.8, 1200, 24 * 0.8, 0.9, 0);
    x.save(); x.globalAlpha = 0.85; fig(CX, 1200, 0.8, GREEN, POSE.tall); x.restore();
  }
  x.restore();

  if (id === "s1") { words(["NEVER FORCE", "YOUR HEELS DOWN"], RED, 330, 0.0, 1, 150, Math.max(flash(u, 0.05), flash(u, at("s1", "force")))); underline(490, 700, sm(0.4, 0.9, u), RED); }
  if (id === "s2") words(["HEELS WON'T REACH?", "YOU TIP BACK"], RED, 330, 0.0, 1, 150, flash(u, at("s2", "tips")) * 0.6);
  if (id === "s3") words(["BACK ROUNDS,", "YOU ROLL OVER"], RED, 330, 0.0, 1, 150, flash(u, at("s3", "roll")) * 0.6);
  if (id === "s4") words(["BLANKET UNDER", "YOUR HEELS"], GREEN, 330, 0.0, 1, 150, flash(u, at("s4", "blanket")) * 0.6);
  if (id === "s5") words(["KNEES OVER TOES,", "CHEST UP"], GREEN, 330, 0.0, 1, 150, flash(u, at("s5", "chest")) * 0.6);
  if (id === "s6") words(["STILL TOO DEEP?", "SIT ON A BLOCK"], GREEN, 330, 0.0, 1, 150, flash(u, at("s6", "block")) * 0.6);
  if (id === "s7") {
    words(["LIFT YOUR HEELS."], ORANGE, 590, 0.0, 1, 150, flash(u, 0.05));
    words(["KEEP THE SQUAT."], ORANGE, 760, at("s7", "keep") - 0.05, 1, 150, flash(u, at("s7", "keep")));
    underline(850, 640, sm(at("s7", "keep"), at("s7", "keep") + 0.4, u), ORANGE);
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
window.__hf.buildReady["garland-heels-chalk"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
