// warrior-rails (YogaFlow 49) - CHALKBOARD style (kit from boat-pose, YogaFlow 48). Teacher cue, not the NEVER format.
// WARRIOR ONE seen from above: feet on one line (tightrope) -> wobble, back knee twists to square the hips.
// Cue: feet hip width apart (two rails), back foot turned out a little, heel down -> hips face forward, knee not forced.
// Top view: the front of the mat is UP. Time only from hf-seek.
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
const on = (id, w, u, a = 0.1, b = 0.15, n = 1) => sm(at(id, w, n) - a, at(id, w, n) + b, u);

const RED = "#ff8f8f", GREEN = "#a6f2b4", VIOLET = "#f4f1e6", ORANGE = "#ffc078", WHITE = "#ffffff", BG = "#24432f";
const CX = 510;
const cv = document.getElementById("world");
const out = cv.getContext("2d");
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const mk = () => { const c = document.createElement("canvas"); c.width = 1080; c.height = 1920; return c; };
const boardC = mk(); {
  const b = boardC.getContext("2d"), r = rng(7);
  b.fillStyle = BG; b.fillRect(0, 0, 1080, 1920);
  for (let i = 0; i < 46; i++) { b.fillStyle = `rgba(255,255,255,${0.012 + r() * 0.022})`; b.beginPath(); b.ellipse(r() * 1080, r() * 1920, 80 + r() * 220, 30 + r() * 90, r() * 3, 0, Math.PI * 2); b.fill(); }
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

let curU = 0, TAGK = 1;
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
  // clamp in SCREEN space: the diagram is drawn scaled by TAGK around CX, so the local bounds shrink by 1/TAGK
  const lo = CX + (60 - CX) / TAGK, hi = CX + (930 - CX) / TAGK, wl = w / TAGK;
  X = Math.min(X, hi - wl / 2); X = Math.max(X, lo + wl / 2);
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
function strain(X, Y, k, u, r = 44) {
  if (k <= 0) return;
  x.save(); x.globalAlpha = cl(k); x.strokeStyle = RED; x.lineWidth = 8; x.lineCap = "round";
  for (let i = 0; i < 6; i++) {
    const A = i * Math.PI / 3 + 0.3, r0 = r + 6 * Math.sin(u * 18 + i), r1 = r0 + 40 * k;
    x.beginPath(); x.moveTo(X + Math.cos(A) * r0, Y + Math.sin(A) * r0);
    x.lineTo(X + Math.cos(A + 0.12) * (r0 + r1) / 2, Y + Math.sin(A + 0.12) * (r0 + r1) / 2);
    x.lineTo(X + Math.cos(A) * r1, Y + Math.sin(A) * r1); x.stroke();
  }
  x.restore();
}
// a curved "twist" arrow around a point (the back knee turning)
function twist(X, Y, r, c, k, dir = 1) {
  if (k <= 0) return;
  const a0 = -Math.PI * 0.9, a1 = a0 + dir * Math.PI * 1.5 * cl(k);
  x.save(); x.strokeStyle = c; x.lineWidth = 11; x.lineCap = "round";
  x.beginPath(); x.arc(X, Y, r, Math.min(a0, a1), Math.max(a0, a1)); x.stroke();
  const ex = X + Math.cos(a1) * r, ey = Y + Math.sin(a1) * r, tA = a1 + dir * Math.PI / 2, h = 28;
  x.beginPath(); x.moveTo(ex - h * Math.cos(tA - 0.55), ey - h * Math.sin(tA - 0.55)); x.lineTo(ex, ey); x.lineTo(ex - h * Math.cos(tA + 0.55), ey - h * Math.sin(tA + 0.55)); x.stroke();
  x.restore();
}
function dashed(x0, y0, x1, y1, c, k, w = 10, dash = [26, 22]) {
  if (k <= 0) return;
  x.save(); x.strokeStyle = c; x.lineWidth = w; x.lineCap = "round"; x.setLineDash(dash);
  x.beginPath(); x.moveTo(x0, y0); x.lineTo(lerp(x0, x1, cl(k)), lerp(y0, y1, cl(k))); x.stroke(); x.restore();
}

// ---------- WARRIOR ONE FROM ABOVE ----------
// The mat (front = up). Front foot near the top, back foot near the bottom, hips in between.
const MAT = { x0: 340, x1: 680, y0: 560, y1: 1170 };
const FFY = 680, BFY = 1050, HIPY = 870, HALF = 100;
function mat(a = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a * 0.9; x.strokeStyle = VIOLET; x.lineWidth = 8;
  rr(MAT.x0, MAT.y0, MAT.x1 - MAT.x0, MAT.y1 - MAT.y0, 26); x.stroke();
  x.globalAlpha = a * 0.35; x.lineWidth = 5;
  rr(MAT.x0 + 16, MAT.y0 + 16, MAT.x1 - MAT.x0 - 32, MAT.y1 - MAT.y0 - 32, 18); x.stroke();
  x.restore();
}
// a footprint seen from above: sole + 5 toes. ang = turn out (rad, + = toes to the right). heel = 1 down, 0 lifted
function foot(X, Y, ang, c, a = 1, heel = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(X, Y); x.rotate(ang); x.strokeStyle = c; x.lineWidth = 9; x.lineCap = "round";
  // forefoot
  x.beginPath(); x.ellipse(0, -18, 38, 50, 0, 0, Math.PI * 2); x.stroke();
  // heel (faded when lifted)
  x.globalAlpha = a * (0.25 + 0.75 * heel);
  x.beginPath(); x.ellipse(2, 50, 27, 30, 0, 0, Math.PI * 2); x.stroke();
  x.globalAlpha = a;
  const toes = [[-24, -86, 13], [-6, -92, 11], [10, -90, 10], [24, -84, 9], [35, -74, 8]];
  for (const [tx, ty, r] of toes) { x.beginPath(); x.arc(tx, ty, r, 0, Math.PI * 2); x.stroke(); }
  x.restore();
}
// st: fx/bx = front/back foot x, bAng = back foot turn out, heel, hA = hip angle, hX = hip centre x, kIn = back knee pulled in
function warrior(st, c, o = {}) {
  const a = o.a ?? 1;
  const ca = Math.cos(st.hA), sa = Math.sin(st.hA);
  const L = [st.hX - HALF * ca, HIPY - HALF * sa], R = [st.hX + HALF * ca, HIPY + HALF * sa];
  const F = [st.fx, FFY], B = [st.bx, BFY];
  const kF = [lerp(L[0], F[0], 0.5), lerp(L[1], F[1] + 40, 0.5)];
  const kB = [lerp(R[0], B[0], 0.5) - (st.kIn || 0), lerp(R[1], B[1] - 40, 0.5)];
  if (a <= 0) return { L, R, F, B, kF, kB };
  const lc = o.legs || c, hc = o.hips || c, kc = o.knee || lc;
  x.save(); x.globalAlpha = a; x.lineCap = "round"; x.lineJoin = "round";
  // legs (thigh + shin)
  for (const [P, K, E] of [[L, kF, [F[0], F[1] + 40]], [R, kB, [B[0], B[1] - 30]]]) {
    x.strokeStyle = lc; x.lineWidth = 24; x.beginPath(); x.moveTo(P[0], P[1]); x.lineTo(K[0], K[1]); x.lineTo(E[0], E[1]); x.stroke();
  }
  foot(F[0], F[1], 0, lc, a, 1);
  foot(B[0], B[1], st.bAng, o.backFoot || lc, a, st.heel ?? 1);
  // knees
  x.fillStyle = BG; x.strokeStyle = lc; x.lineWidth = 9;
  x.beginPath(); x.arc(kF[0], kF[1], 20, 0, Math.PI * 2); x.fill(); x.stroke();
  x.strokeStyle = kc; x.beginPath(); x.arc(kB[0], kB[1], 20, 0, Math.PI * 2); x.fill(); x.stroke();
  // hips: thick bar with two hip points
  x.strokeStyle = hc; x.lineWidth = 34; x.beginPath(); x.moveTo(L[0], L[1]); x.lineTo(R[0], R[1]); x.stroke();
  x.fillStyle = BG; x.lineWidth = 9;
  for (const P of [L, R]) { x.beginPath(); x.arc(P[0], P[1], 22, 0, Math.PI * 2); x.fill(); x.stroke(); }
  x.restore();
  return { L, R, F, B, kF, kB };
}
const NEUT = { fx: 470, bx: 560, bAng: 0.25, heel: 1, hA: 0.1, hX: 515, kIn: 0 };
const ROPE = { fx: 510, bx: 510, bAng: 0, heel: 0.3, hA: 0.32, hX: 525, kIn: 0 };
const WIDE = { fx: 440, bx: 580, bAng: 0, heel: 0.3, hA: 0.18, hX: 510, kIn: 0 };
const GOOD = { fx: 440, bx: 580, bAng: 0.7, heel: 1, hA: 0, hX: 510, kIn: 0 };
const mixSt = (a, b, k) => { const o = {}; for (const j in a) o[j] = lerp(a[j], b[j] ?? a[j], k); return o; };
function hipArrow(J, c, k) {
  const mx = (J.L[0] + J.R[0]) / 2, my = (J.L[1] + J.R[1]) / 2;
  const nx = J.R[1] - J.L[1], ny = -(J.R[0] - J.L[0]), n = Math.hypot(nx, ny) || 1;
  arrow(mx, my - 20, mx + (nx / n) * 150, my - 20 + (ny / n) * 150, c, k, 12);
}

const P = { sit: { head: [0, -285], sh: [0, -215], hip: [0, -70], kL: [-100, -38], fL: [30, -18], kR: [100, -38], fR: [-30, -18], eL: [-66, -130], hL: [-88, -50], eR: [66, -130], hR: [88, -50] } };
function person(X, Y, p, s, color, o = {}) {
  const W2 = (j) => [X + p[j][0] * s, Y + p[j][1] * s];
  const a = o.a ?? 1;
  if (a <= 0) return W2;
  x.save(); x.globalAlpha = a; x.lineCap = "round"; x.lineJoin = "round";
  const limb = (c, w, off, ...js) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); js.forEach((j, i) => { const [px, py] = W2(j); i ? x.lineTo(px + off, py - off) : x.moveTo(px + off, py - off); }); x.stroke(); };
  const far = mix(color, "#24432f", 0.4);
  for (const off of [0, 5 * s]) {
    x.globalAlpha = a * (off ? 0.55 : 1);
    limb(far, 22 * s, off, "sh", "eR", "hR");
    limb(color, 28 * s, off, "sh", "hip");
    limb(color, 22 * s, off, "hip", "kL", "fL"); limb(color, 22 * s, off, "sh", "eL", "hL");
    limb(color, 22 * s, off, "hip", "kR", "fR");
  }
  x.globalAlpha = a;
  const [hx, hy] = W2("head");
  x.strokeStyle = color; x.lineWidth = 14 * s; x.beginPath(); x.arc(hx, hy, 42 * s, 0, Math.PI * 2); x.stroke();
  x.restore();
  return W2;
}

function drawInk(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.clearRect(0, 0, 1080, 1920);
  const cut = 1 - sm(-LEAD, 0.22 - LEAD, u);
  const z = 1 + 0.035 * cl(u / Math.max(1, d)) + 0.05 * cut * cut;
  const D = id === "s7" || id === "s8" ? 1 : 1.15;   // the mat diagram reads small on a phone: 15% bigger in s1-s6
  TAGK = z * D;
  x.save(); x.translate(CX, 880); x.scale(z * D, z * D); x.translate(-CX, -880);

  if (id === "s1") {
    // the mat draws, the student steps into warrior one; the feet get circled
    const Mt = sm(0, 0.35, u), Wr = on("s1", "warrior", u, 0.05, 0.4), Ft = on("s1", "feet", u, 0.05, 0.3);
    mat(Mt);
    const J = warrior(NEUT, VIOLET, { a: Wr });
    tag("WARRIOR ONE", 190, 640, VIOLET, Wr, 42);
    ring(J.F[0], J.F[1] - 10, 95 + 4 * Math.sin(u * 8), ORANGE, Ft, 9);
    ring(J.B[0], J.B[1] - 10, 95 + 4 * Math.sin(u * 8), ORANGE, sm(at("s1", "feet") + 0.1, at("s1", "feet") + 0.45, u), 9);
    tag("FEET", 840, 1050, ORANGE, Ft, 46);
  }
  if (id === "s2") {
    // the feet slide onto one line; a red rope draws through them
    const Ln = on("s2", "line", u, 0.05, 0.7), Tr = on("s2", "tightrope", u, 0.05, 0.5);
    mat(1);
    dashed(510, MAT.y0 + 20, 510, MAT.y1 - 20, RED, Tr, 10, [30, 18]);
    const J = warrior(mixSt(NEUT, ROPE, Ln), VIOLET, { legs: Ln > 0.6 ? RED : VIOLET });
    tag("ONE LINE", 190, 700, RED, Ln, 44);
    tag("TIGHTROPE", 830, 860, RED, Tr, 44);
    cross(860, 1050, 40, sm(at("s2", "tightrope") + 0.25, at("s2", "tightrope") + 0.65, u));
  }
  if (id === "s3") {
    // wobble: the hips sway on the narrow base; then the back knee twists in to force the hips square
    const Wb = on("s3", "wobble", u, 0.05, 0.3), Tw = on("s3", "twists", u, 0.05, 0.5), Sq = on("s3", "square", u, 0.05, 0.5);
    const wob = Wb * (1 - 0.6 * Sq);
    mat(1);
    dashed(510, MAT.y0 + 20, 510, MAT.y1 - 20, RED, 1, 10, [30, 18]);
    const st = { ...ROPE, hA: lerp(ROPE.hA, 0, Sq) + 0.16 * wob * Math.sin(u * 9), hX: ROPE.hX + 24 * wob * Math.sin(u * 7), kIn: 55 * Tw };
    const J = warrior(st, VIOLET, { legs: RED, hips: Wb > 0.5 ? RED : VIOLET, knee: RED });
    tag("WOBBLE", 190, 760, RED, Wb, 44);
    twist(J.kB[0], J.kB[1], 52, RED, Tw, -1);
    strain(J.kB[0], J.kB[1], sm(at("s3", "twists") + 0.2, at("s3", "twists") + 0.5, u), u, 38);
    tag("KNEE TWISTS", 830, 990, RED, Tw, 40);
    hipArrow(J, RED, Sq);
    tag("FORCED SQUARE", 830, 760, RED, Sq, 38);
  }
  if (id === "s4") {
    // the feet slide apart onto two green rails, hip width
    const Ap = on("s4", "apart", u, 0.15, 0.6), Rl = on("s4", "rails", u, 0.05, 0.5), Hw = on("s4", "hip", u, 0.05, 0.3);
    mat(1);
    dashed(510, MAT.y0 + 20, 510, MAT.y1 - 20, RED, 1 - Ap, 10, [30, 18]);
    const J = warrior(mixSt({ ...ROPE, hA: 0.2 }, WIDE, Ap), VIOLET, { legs: Ap > 0.6 ? GREEN : RED, knee: Ap > 0.6 ? GREEN : RED });
    for (const rx of [440, 580]) dashed(rx, MAT.y0 + 20, rx, MAT.y1 - 20, GREEN, Rl, 10, [44, 16]);
    // hip-width marker between the feet
    const mk = sm(at("s4", "hip") + 0.05, at("s4", "hip") + 0.45, u);
    if (mk > 0) { arrow(510, 1150, 440, 1150, GREEN, mk, 9); arrow(510, 1150, 580, 1150, GREEN, mk, 9); }
    tag("HIP WIDTH", 190, 860, GREEN, Hw, 44);
    tag("TWO RAILS", 830, 700, GREEN, Rl, 44);
  }
  if (id === "s5") {
    // the back foot turns out a little and the heel comes down
    const Tn = on("s5", "turn", u, 0.05, 0.7), Hl = on("s5", "heel", u, 0.05, 0.4);
    mat(1);
    for (const rx of [440, 580]) dashed(rx, MAT.y0 + 20, rx, MAT.y1 - 20, GREEN, 1, 10, [44, 16]);
    const st = { ...WIDE, bAng: lerp(0, GOOD.bAng, Tn), heel: lerp(0.3, 1, Hl) };
    const J = warrior(st, VIOLET, { legs: GREEN, backFoot: Tn > 0.5 ? GREEN : VIOLET, hips: VIOLET });
    twist(J.B[0], J.B[1] - 20, 115, GREEN, Tn, 1);
    tag("FOOT OUT", 830, 880, GREEN, on("s5", "out", u, 0.05, 0.2), 44);
    ring(J.B[0] + Math.sin(GOOD.bAng) * -50, J.B[1] + Math.cos(GOOD.bAng) * 50, 46, GREEN, Hl, 9);
    tag("HEEL DOWN", 830, 1090, GREEN, Hl, 42);
  }
  if (id === "s6") {
    // the hips face forward on their own; the back knee stays easy
    const Fw = on("s6", "forward", u, 0.1, 0.6), Kn = on("s6", "knee", u, 0.05, 0.3);
    mat(1);
    for (const rx of [440, 580]) dashed(rx, MAT.y0 + 20, rx, MAT.y1 - 20, GREEN, 1, 10, [44, 16]);
    const st = { ...GOOD, hA: lerp(WIDE.hA, 0, on("s6", "hips", u, 0.05, 0.9)) };
    const J = warrior(st, GREEN, { hips: Fw > 0.3 ? GREEN : VIOLET });
    hipArrow(J, GREEN, Fw);
    tag("HIPS FORWARD", 830, 720, GREEN, Fw, 40);
    ring(J.kB[0], J.kB[1], 46, GREEN, Kn, 9);
    tag("KNEE EASY", 190, 1000, GREEN, Kn, 44);
    check(850, 1060, 0.5, sm(at("s6", "knee") + 0.1, at("s6", "knee") + 0.4, u));
  }
  if (id === "s7") {
    // small diagram under the end card: two rails, feet on them
    x.save(); x.translate(CX, 1080); x.scale(0.42, 0.42); x.translate(-CX, -880);
    mat(0.85);
    for (const rx of [440, 580]) dashed(rx, MAT.y0 + 20, rx, MAT.y1 - 20, GREEN, 0.85, 12, [44, 16]);
    warrior(GOOD, GREEN, { a: 0.85 });
    x.restore();
  }
  x.restore();
  TAGK = 1;

  if (id === "s1") { words(["WARRIOR ONE?", "CHECK THE FEET"], RED, 335, 0.0, 1, 150, Math.max(flash(u, 0.05), flash(u, at("s1", "feet")))); underline(495, 760, sm(0.4, 0.9, u), RED); }
  if (id === "s2") words(["FEET ON", "A TIGHTROPE"], RED, 340, 0.0, 1, 150, flash(u, at("s2", "tightrope")) * 0.6);
  if (id === "s3") words(["WOBBLE.", "TWISTED KNEE."], RED, 340, 0.0, 1, 150, flash(u, at("s3", "twists")) * 0.6);
  if (id === "s4") words(["HIP WIDTH APART.", "TWO RAILS."], GREEN, 340, 0.0, 1, 150, flash(u, at("s4", "rails")) * 0.6);
  if (id === "s5") words(["BACK FOOT OUT.", "HEEL DOWN."], GREEN, 340, 0.0, 1, 150, flash(u, at("s5", "heel")) * 0.6);
  if (id === "s6") words(["HIPS FORWARD.", "NO FORCING."], GREEN, 340, 0.0, 1, 150, flash(u, at("s6", "forcing")) * 0.6);
  if (id === "s7") {
    words(["RAILS,"], ORANGE, 470, 0.0, 1, 150, flash(u, 0.05));
    words(["NOT A TIGHTROPE."], ORANGE, 660, at("s7", "not") - 0.05, 1, 150, flash(u, at("s7", "tightrope")));
    underline(770, 700, sm(at("s7", "tightrope"), at("s7", "tightrope") + 0.4, u), ORANGE);
  }
  if (id === "s8") {
    const [c1 = "DOWNLOAD", c2 = "YOGAFLOW"] = BRAND.cta || [];
    const k = back(0.0, 0.35, u);
    x.save(); x.translate(CX, 560); x.scale(k, k);
    x.strokeStyle = VIOLET; x.lineWidth = 12; x.lineCap = "round"; x.beginPath(); x.arc(0, 0, 120, 0, Math.PI * 2); x.stroke();
    x.strokeStyle = GREEN; x.lineWidth = 10; x.beginPath(); x.arc(0, 0, 155, u * 2, u * 2 + 1.4); x.stroke();
    x.restore();
    person(CX, 560 + 95 * k, P.sit, 0.62 * Math.max(0.01, k), VIOLET);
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
window.__hf.buildReady["warrior-rails-chalk"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
