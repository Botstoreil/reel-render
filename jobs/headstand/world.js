// headstand (YogaFlow 42) - CHALKBOARD style (kit from lotus, YogaFlow 41).
// NEVER CUE HEADSTAND FOR EVERYONE: new students kick up and land their whole weight on the head, the neck takes the
// load. Right way: offer dolphin pose (forearms down, hips high, head off the floor); neck feels it? child's pose.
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
  prep:  { head: [0, -42], sh: [12, -115], hip: [175, -205], k1: [215, -22], f1: [335, -14], k2: [200, -22], f2: [320, -14], e1: [-95, -12], h1: [-22, -30], e2: [95, -12], h2: [22, -30] },
  kick:  { head: [0, -42], sh: [5, -115], hip: [45, -300], k1: [25, -420], f1: [-30, -520], k2: [150, -250], f2: [250, -130], e1: [-95, -12], h1: [-22, -30], e2: [95, -12], h2: [22, -30] },
  hs:    { head: [0, -42], sh: [0, -125], hip: [0, -345], k1: [28, -465], f1: [55, -580], k2: [-22, -465], f2: [-45, -580], e1: [-120, -12], h1: [-38, -72], e2: [120, -12], h2: [38, -72] },
  dol:   { head: [-45, -135], sh: [0, -190], hip: [200, -400], k1: [290, -205], f1: [380, -14], k2: [280, -205], f2: [365, -14], e1: [10, -14], h1: [-160, -14], e2: [-5, -14], h2: [-175, -14] },
  child: { head: [-20, -45], sh: [50, -90], hip: [250, -100], k1: [140, -22], f1: [300, -12], k2: [130, -22], f2: [290, -12], e1: [-60, -14], h1: [-180, -12], e2: [-70, -14], h2: [-190, -12] },
};
const LP = (A, B, k) => { const o = {}; for (const j in A) o[j] = [lerp(A[j][0], B[j][0], k), lerp(A[j][1], B[j][1], k)]; return o; };
// rotate a pose around its head (wobble)
const ROT = (P, a) => { if (!a) return P; const [cx, cy] = P.head, c = Math.cos(a), s = Math.sin(a), o = {}; for (const j in P) { const dx = P[j][0] - cx, dy = P[j][1] - cy; o[j] = [cx + dx * c - dy * s, cy + dx * s + dy * c]; } return o; };
function fig(X, Y, s, color, P, a = 1) {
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
// prep -> kick -> headstand along k (0..1)
const upPose = (k) => (k < 0.5 ? LP(POSE.prep, POSE.kick, sm(0, 0.5, k)) : LP(POSE.kick, POSE.hs, sm(0.5, 1, k)));

function drawInk(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.clearRect(0, 0, 1080, 1920);
  const cut = 1 - sm(-LEAD, 0.22 - LEAD, u);
  const z = 1 + 0.035 * cl(u / Math.max(1, d)) + 0.05 * cut * cut;
  x.save(); x.translate(CX, 900); x.scale(z, z); x.translate(-CX, -900);

  const FY = 1170, SC = 1.1, DS = 1.3; // floor above the caption pill (~1265-1320)
  if (id === "s1") {
    // a mixed class in prep; on "headstand" all three kick up, the main one turns red
    const Up = on("s1", "headstand", u, 0.05, 0.7);
    const Ev = on("s1", "everyone", u, 0.0, 0.3);
    mat(CX, FY, 860, 1);
    x.save(); x.globalAlpha = 0.45;
    fig(150, FY, 0.5, Up > 0.3 ? RED : VIOLET, upPose(cl(Up * 1.2 - 0.1)));
    fig(830, FY, 0.5, Up > 0.3 ? RED : VIOLET, upPose(cl(Up * 1.1 - 0.05)));
    x.restore();
    fig(CX - 60, FY, SC, Up > 0.3 ? RED : VIOLET, ROT(upPose(Up), 0.05 * Math.sin(u * 9) * Up));
    tag("MIXED CLASS", 260, 720, VIOLET, on("s1", "mixed", u) * (1 - Up), 46);
    tag("EVERYONE UP?", 790, 640, RED, Ev, 44);
  }
  if (id === "s2") {
    // new student kicks up, wobbles, lands everything on the head
    const Ki = on("s2", "kick", u, 0.05, 0.7);
    const Wh = on("s2", "whole", u, 0.05, 0.4);
    mat(CX, FY, 760, 1);
    const B = fig(CX - 40, FY, SC, RED, ROT(upPose(Ki), 0.09 * Math.sin(u * 8) * Ki));
    tag("NEW STUDENT", 250, 640, RED, on("s2", "new", u, 0.05, 0.2) * (1 - Wh), 44);
    arrow(B.head[0] + 170, B.feet[1] + 40, B.head[0] + 170, B.head[1] - 10, RED, Wh, 14);
    tag("ALL ON THE HEAD", 790, 640, RED, on("s2", "head", u, 0.05, 0.25), 42);
  }
  if (id === "s3") {
    // the neck takes the load: a heavy block lands on the body, strain at the neck
    const Ne = on("s3", "neck", u, 0.05, 0.3);
    const Lo = on("s3", "load", u, 0.05, 0.4);
    mat(CX, FY, 760, 1);
    const B = fig(CX - 40, FY, SC, RED, ROT(POSE.hs, 0.03 * Math.sin(u * 7)));
    ring(B.neck[0], B.neck[1], 70, RED, Ne, 9);
    strain(B.neck[0], B.neck[1], 85, Lo, u);
    arrow(B.hip[0] - 150, B.hip[1] - 60, B.neck[0] - 90, B.neck[1] - 50, RED, Lo, 12);
    arrow(B.hip[0] + 150, B.hip[1] - 60, B.neck[0] + 90, B.neck[1] - 50, RED, Lo, 12);
    tag("WHOLE BODY", 790, B.hip[1] - 130, RED, Lo, 42);
    tag("NECK", 230, B.neck[1] - 10, RED, Ne, 46);
    tag("A LOT TO ASK", 250, 640, RED, on("s3", "lot", u, 0.05, 0.3), 42);
  }
  if (id === "s4") {
    // come down from headstand into dolphin, green
    const Dn = on("s4", "offer", u, 0.05, 0.7);
    mat(CX, FY, 860, 1, GREEN);
    fig(CX - 140 * Dn, FY, lerp(SC, DS, Dn), Dn > 0.4 ? GREEN : RED, LP(POSE.hs, POSE.dol, Dn));
    tag("DOLPHIN POSE", 760, 620, GREEN, on("s4", "dolphin", u, 0.05, 0.25), 46);
    check(260, 660, 0.55, sm(at("s4", "dolphin") + 0.3, at("s4", "dolphin") + 0.7, u));
  }
  if (id === "s5") {
    // forearms down (arrow), hips high (arrow up), head stays off the floor (gap marker)
    const Fa = on("s5", "forearms", u, 0.05, 0.3);
    const Hi = on("s5", "hips", u, 0.05, 0.3);
    const Hd = on("s5", "head", u, 0.05, 0.3);
    mat(CX, FY, 860, 1, GREEN);
    const B = fig(CX - 140, FY, DS, GREEN, POSE.dol);
    arrow(B.fore[0] + 30, FY - 170, B.fore[0] + 30, FY - 40, GREEN, Fa, 12);
    tag("FOREARMS DOWN", 230, FY - 240, GREEN, Fa, 40);
    arrow(B.hip[0] + 90, B.hip[1] + 90, B.hip[0] + 90, B.hip[1] - 60, GREEN, Hi, 12);
    tag("HIPS HIGH", 800, B.hip[1] - 110, GREEN, Hi, 42);
    gap(B.head[0], B.head[1] + 46, FY - 4, VIOLET, Hd);
    tag("HEAD OFF THE FLOOR", 300, FY - 400, VIOLET, on("s5", "floor", u, 0.05, 0.25), 38);
  }
  if (id === "s6") {
    // neck feels it (ring)? come down into child's pose
    const Ne = on("s6", "neck", u, 0.05, 0.3);
    const Cd = on("s6", "come", u, 0.1, 0.7);
    mat(CX, FY, 860, 1, GREEN);
    const B = fig(CX - 140 + 40 * Cd, FY, DS, GREEN, LP(POSE.dol, POSE.child, Cd));
    ring(B.neck[0], B.neck[1], 60, VIOLET, Ne * (1 - Cd), 8);
    tag("FEEL IT?", 260, 760, VIOLET, Ne * (1 - Cd), 44);
    tag("CHILD'S POSE", 760, 760, GREEN, on("s6", "child", u, 0.05, 0.25), 44);
    check(760, 920, 0.5, sm(at("s6", "rest") + 0.1, at("s6", "rest") + 0.4, u));
  }
  if (id === "s7") {
    mat(CX, 1210, 560, 0.7, GREEN);
    x.save(); x.globalAlpha = 0.85; fig(CX - 50, 1210, 0.6, GREEN, POSE.dol); x.restore();
  }
  x.restore();

  if (id === "s1") { words(["NEVER CUE", "HEADSTAND"], RED, 330, 0.0, 1, 150, Math.max(flash(u, 0.05), flash(u, at("s1", "headstand")))); underline(500, 640, sm(0.4, 0.9, u), RED); }
  if (id === "s2") words(["ALL WEIGHT", "ON THE HEAD"], RED, 330, 0.0, 1, 150, flash(u, at("s2", "whole")) * 0.6);
  if (id === "s3") words(["THE NECK", "TAKES IT"], RED, 330, 0.0, 1, 150, flash(u, at("s3", "neck")) * 0.6);
  if (id === "s4") words(["OFFER", "DOLPHIN"], GREEN, 330, 0.0, 1, 150, flash(u, at("s4", "dolphin")) * 0.6);
  if (id === "s5") words(["HEAD OFF", "THE FLOOR"], GREEN, 330, 0.0, 1, 150, flash(u, at("s5", "head")) * 0.6);
  if (id === "s6") words(["NECK FEELS IT?", "COME DOWN"], GREEN, 330, 0.0, 1, 150, flash(u, at("s6", "come")) * 0.6);
  if (id === "s7") {
    words(["BUILD UP SLOWLY"], ORANGE, 640, 0.0, 1, 150, flash(u, 0.05));
    words(["PROTECT EVERY NECK"], ORANGE, 840, at("s7", "protect") - 0.05, 1, 150, flash(u, at("s7", "protect")));
    underline(950, 700, sm(at("s7", "protect"), at("s7", "protect") + 0.4, u), ORANGE);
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
