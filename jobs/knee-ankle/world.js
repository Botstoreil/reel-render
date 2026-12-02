// knee-ankle (YogaFlow 50) - CHALKBOARD style (kit from warrior-rails, YogaFlow 49). NEVER format.
// WARRIOR TWO seen from the front: front leg bent to the right of the screen, back leg straight to the left.
// Wrong: sink deep, knee slides past the ankle/toes -> load on the knee. Right: knee stacked over the ankle, shin a pillar;
// deeper = wider stance, not a pushed knee. Time only from hf-seek.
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
function dashed(x0, y0, x1, y1, c, k, w = 10, dash = [26, 22]) {
  if (k <= 0) return;
  x.save(); x.strokeStyle = c; x.lineWidth = w; x.lineCap = "round"; x.setLineDash(dash);
  x.beginPath(); x.moveTo(x0, y0); x.lineTo(lerp(x0, x1, cl(k)), lerp(y0, y1, cl(k))); x.stroke(); x.restore();
}

// ---------- WARRIOR TWO FROM THE FRONT ----------
const FLOOR = 1180, AY = FLOOR - 22;   // floor line, ankle height
function floor(a = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a * 0.8; x.strokeStyle = VIOLET; x.lineWidth = 8; x.lineCap = "round";
  x.beginPath(); x.moveTo(130, FLOOR + 6); x.lineTo(lerp(130, 900, cl(a)), FLOOR + 6); x.stroke();
  x.globalAlpha = a * 0.35; x.lineWidth = 5;
  x.beginPath(); x.moveTo(170, FLOOR + 26); x.lineTo(lerp(170, 860, cl(a)), FLOOR + 26); x.stroke();
  x.restore();
}
// st: fx/bx = front/back ankle x, kx/ky = front knee, hx/hy = hip centre, lean = shoulders shift right
function warrior2(st, c, o = {}) {
  const a = o.a ?? 1;
  const Hf = [st.hx + 22, st.hy], Hb = [st.hx - 22, st.hy], Hc = [st.hx, st.hy];
  const Sh = [st.hx + st.lean, st.hy - 250], Hd = [Sh[0] + st.lean * 0.3, Sh[1] - 84];
  const K = [st.kx, st.ky], A = [st.fx, AY], B = [st.bx, AY];
  const J = { Hf, Hb, Hc, Sh, Hd, K, A, B };
  if (a <= 0) return J;
  const lc = o.legs || c, sc = o.shin || lc, kc = o.knee || lc;
  x.save(); x.globalAlpha = a; x.lineCap = "round"; x.lineJoin = "round";
  // arms out, level with the shoulders
  x.strokeStyle = c; x.lineWidth = 20;
  x.beginPath(); x.moveTo(Sh[0] - 280, Sh[1]); x.lineTo(Sh[0] + 280, Sh[1]); x.stroke();
  // torso + head (head turned over the front hand: small nose mark to the right)
  x.lineWidth = 28; x.beginPath(); x.moveTo(Hc[0], Hc[1]); x.lineTo(Sh[0], Sh[1]); x.stroke();
  x.lineWidth = 13; x.beginPath(); x.arc(Hd[0], Hd[1], 44, 0, Math.PI * 2); x.stroke();
  x.lineWidth = 9; x.beginPath(); x.moveTo(Hd[0] + 40, Hd[1] - 4); x.lineTo(Hd[0] + 58, Hd[1] + 8); x.lineTo(Hd[0] + 40, Hd[1] + 12); x.stroke();
  // back leg: straight
  x.strokeStyle = lc; x.lineWidth = 24; x.beginPath(); x.moveTo(Hb[0], Hb[1]); x.lineTo(B[0], B[1]); x.stroke();
  x.lineWidth = 18; x.beginPath(); x.moveTo(B[0] - 46, FLOOR - 4); x.lineTo(B[0] + 30, FLOOR - 4); x.stroke();
  // front thigh, then the shin (own colour), then the foot pointing right
  x.lineWidth = 24; x.beginPath(); x.moveTo(Hf[0], Hf[1]); x.lineTo(K[0], K[1]); x.stroke();
  x.strokeStyle = sc; x.lineWidth = o.shinW || 24; x.beginPath(); x.moveTo(K[0], K[1]); x.lineTo(A[0], A[1]); x.stroke();
  x.strokeStyle = lc; x.lineWidth = 18; x.beginPath(); x.moveTo(A[0] - 28, FLOOR - 4); x.lineTo(A[0] + 88, FLOOR - 4); x.stroke();
  // joints
  x.fillStyle = BG; x.lineWidth = 9;
  x.strokeStyle = kc; x.beginPath(); x.arc(K[0], K[1], 22, 0, Math.PI * 2); x.fill(); x.stroke();
  x.strokeStyle = sc; x.beginPath(); x.arc(A[0], A[1], 15, 0, Math.PI * 2); x.fill(); x.stroke();
  x.strokeStyle = c; x.lineWidth = 30; x.beginPath(); x.moveTo(Hb[0], Hb[1]); x.lineTo(Hf[0], Hf[1]); x.stroke();
  x.restore();
  return J;
}
const GOOD = { fx: 720, bx: 260, kx: 720, ky: 980, hx: 520, hy: 965, lean: 0 };
const BAD = { fx: 720, bx: 260, kx: 800, ky: 1005, hx: 600, hy: 1000, lean: 26 };
const WIDE = { fx: 770, bx: 195, kx: 770, ky: 985, hx: 570, hy: 990, lean: 0 };
const mixSt = (a, b, k) => { const o = {}; for (const j in a) o[j] = lerp(a[j], b[j] ?? a[j], k); return o; };
function plumb(X, c, k) { dashed(X, AY, X, 870, c, k, 9, [22, 16]); }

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
  const D = id === "s7" || id === "s8" ? 1 : 1.12;
  TAGK = z * D;
  x.save(); x.translate(CX, 900); x.scale(z * D, z * D); x.translate(-CX, -900);

  if (id === "s1") {
    // the floor draws, the student steps into warrior two; knee and ankle get circled
    const Fl = sm(0, 0.3, u), Wr = on("s1", "warrior", u, 0.05, 0.4), Kn = on("s1", "knee", u, 0.05, 0.3), An = on("s1", "ankle", u, 0.05, 0.3);
    floor(Fl);
    const J = warrior2(GOOD, VIOLET, { a: Wr });
    tag("WARRIOR TWO", 220, 870, VIOLET, Wr, 42);
    ring(J.K[0], J.K[1], 50 + 3 * Math.sin(u * 8), ORANGE, Kn, 9);
    ring(J.A[0], J.A[1], 42 + 3 * Math.sin(u * 8), ORANGE, An, 9);
    tag("KNEE", 870, 880, ORANGE, Kn, 44);
    tag("ANKLE", 870, 1100, ORANGE, An, 44);
  }
  if (id === "s2") {
    // she sinks deeper and the front knee slides out past the ankle and toes
    const Sk = sm(at("s2", "sink") - 0.05, at("s2", "past") + 0.2, u), Pl = on("s2", "knee", u, 0.05, 0.5), Ps = on("s2", "past", u, 0.05, 0.3);
    floor(1);
    plumb(GOOD.fx, RED, Pl);
    const J = warrior2(mixSt(GOOD, BAD, Sk), VIOLET, { legs: Sk > 0.6 ? RED : VIOLET });
    arrow(J.K[0] + 30, J.K[1] - 60, J.K[0] + 110, J.K[1] - 60, RED, on("s2", "slides", u, 0.05, 0.4), 11);
    tag("SINK DEEP", 220, 870, RED, on("s2", "sink", u, 0.05, 0.3), 44);
    tag("PAST THE TOES", 760, 860, RED, Ps, 40);
  }
  if (id === "s3") {
    // the load presses down on the front of the knee
    const Ld = on("s3", "load", u, 0.05, 0.4), Fk = on("s3", "front", u, 0.05, 0.4);
    floor(1);
    plumb(GOOD.fx, RED, 1);
    const J = warrior2(BAD, VIOLET, { legs: RED, knee: RED });
    for (let i = 0; i < 3; i++) {
      const dy = 14 * Math.sin(u * 9 + i);
      arrow(J.K[0] - 50 + i * 50, J.K[1] - 190 + dy, J.K[0] - 50 + i * 50, J.K[1] - 70 + dy, RED, sm(at("s3", "load") - 0.05 + i * 0.08, at("s3", "load") + 0.3 + i * 0.08, u), 11);
    }
    strain(J.K[0], J.K[1], Fk, u, 34);
    tag("EXTRA LOAD", 220, 870, RED, Ld, 44);
    cross(880, 1095, 36, sm(at("s3", "knee") - 0.05, at("s3", "knee") + 0.35, u));
  }
  if (id === "s4") {
    // the knee comes back and stacks over the ankle; a green plumb line joins them
    const St = sm(at("s4", "stack") - 0.05, at("s4", "over") + 0.15, u), Ov = on("s4", "over", u, 0.05, 0.4);
    floor(1);
    plumb(GOOD.fx, RED, 1 - St);
    const J = warrior2(mixSt(BAD, GOOD, St), VIOLET, { legs: St > 0.6 ? GREEN : RED });
    plumb(J.A[0], GREEN, Ov);
    arrow(J.A[0] + 70, J.K[1] - 70, J.A[0] + 70, J.A[1] - 30, GREEN, Ov, 9);
    tag("KNEE OVER ANKLE", 760, 850, GREEN, on("s4", "ankle", u, 0.05, 0.3), 42);
  }
  if (id === "s5") {
    // the shin lights up as a straight pillar
    const Sh = on("s5", "shin", u, 0.05, 0.3), Pi = on("s5", "pillar", u, 0.05, 0.35);
    floor(1);
    plumb(GOOD.fx, GREEN, 1);
    const J = warrior2(GOOD, VIOLET, { legs: GREEN, shin: GREEN, shinW: 24 + 14 * Sh });
    if (Pi > 0) { x.save(); x.globalAlpha = cl(Pi); x.strokeStyle = GREEN; x.lineWidth = 8; rr(J.A[0] - 48, J.K[1] - 34, 96, J.A[1] - J.K[1] + 58, 14); x.stroke(); x.restore(); }
    tag("SHIN STRAIGHT UP", 760, 850, GREEN, Sh, 42);
    check(870, 1050, 0.45, sm(at("s5", "pillar") + 0.1, at("s5", "pillar") + 0.4, u));
  }
  if (id === "s6") {
    // deeper comes from a wider stance (feet move apart, hips drop), not from pushing the knee forward
    const Wd = sm(at("s6", "widen") - 0.05, at("s6", "stance") + 0.25, u), Ps = on("s6", "push", u, 0.05, 0.3);
    floor(1);
    const J = warrior2(mixSt(GOOD, WIDE, Wd), GREEN);
    plumb(J.A[0], GREEN, 1);
    const Ar = on("s6", "widen", u, 0.05, 0.4);
    arrow(J.B[0] - 56, FLOOR - 40, J.B[0] - 140, FLOOR - 40, GREEN, Ar, 10);
    arrow(J.A[0] + 100, FLOOR - 40, J.A[0] + 170, FLOOR - 40, GREEN, Ar, 10);
    tag("WIDER STANCE", 220, 870, GREEN, on("s6", "stance", u, 0.05, 0.3), 42);
    // the knee-forward push, crossed out
    arrow(J.K[0] + 34, J.K[1] - 70, J.K[0] + 120, J.K[1] - 70, RED, Ps, 10);
    cross(J.K[0] + 80, J.K[1] - 70, 30, sm(at("s6", "knee") - 0.05, at("s6", "knee") + 0.3, u));
  }
  if (id === "s7") {
    // small diagram under the end card
    x.save(); x.translate(CX, 1120); x.scale(0.42, 0.42); x.translate(-CX, -900);
    floor(0.85);
    plumb(GOOD.fx, GREEN, 0.85);
    warrior2(GOOD, GREEN, { a: 0.85 });
    x.restore();
  }
  x.restore();
  TAGK = 1;

  if (id === "s1") { words(["NEVER LET THE KNEE", "PASS THE ANKLE"], RED, 330, 0.0, 1, 150, Math.max(flash(u, at("s1", "never")), flash(u, at("s1", "pass")))); underline(470, 720, sm(0.4, 0.9, u), RED); }
  if (id === "s2") words(["SINK DEEP,", "KNEE SLIDES PAST"], RED, 330, 0.0, 1, 150, flash(u, at("s2", "past")) * 0.6);
  if (id === "s3") words(["EXTRA LOAD", "ON THE KNEE"], RED, 330, 0.0, 1, 150, flash(u, at("s3", "load")) * 0.6);
  if (id === "s4") words(["STACK IT.", "KNEE OVER ANKLE."], GREEN, 330, 0.0, 1, 150, flash(u, at("s4", "over")) * 0.6);
  if (id === "s5") words(["SHIN STRAIGHT UP.", "LIKE A PILLAR."], GREEN, 330, 0.0, 1, 150, flash(u, at("s5", "pillar")) * 0.6);
  if (id === "s6") words(["GO DEEPER?", "WIDEN THE STANCE."], GREEN, 330, 0.0, 1, 150, flash(u, at("s6", "widen")) * 0.6);
  if (id === "s7") {
    words(["KNEE OVER ANKLE."], ORANGE, 470, 0.0, 1, 150, flash(u, 0.05));
    words(["EVERY TIME."], ORANGE, 660, at("s7", "every") - 0.05, 1, 150, flash(u, at("s7", "every")));
    underline(760, 640, sm(at("s7", "time"), at("s7", "time") + 0.4, u), ORANGE);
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
window.__hf.buildReady["knee-ankle-chalk"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
