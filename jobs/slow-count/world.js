// slow-count (YogaFlow 54), built on injury-check (YogaFlow 52) - CHALKBOARD style (kit from dog-knees, YogaFlow 51). Teacher audience.
// A class from the front: teacher standing at the right, three students sitting on mats.
// Wrong: teacher skips the question, class goes straight into the flow, a student with a sore back/knee keeps up.
// Right: ask at the start, answers quietly (hand up, eyes closed), easier option for that student. Time only from hf-seek.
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
// speech bubble: text box at (X,Y) with a tail to (tx,ty)
function bubble(lines, X, Y, tx, ty, color, a, px = 44) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.font = FONT(px); x.textAlign = "center"; x.textBaseline = "middle";
  const w = Math.max(...lines.map((L) => x.measureText(L).width)) + 64, h = lines.length * px * 1.15 + 40;
  X = Math.min(Math.max(X, 60 + w / 2), 930 - w / 2);
  const s = 0.6 + 0.4 * back(0, 1, cl(a));
  x.translate(X, Y); x.scale(s, s);
  x.fillStyle = "rgba(8,6,34,0.88)"; x.strokeStyle = color; x.lineWidth = 7; x.lineJoin = "round";
  rr(-w / 2, -h / 2, w, h, 30); x.fill(); x.stroke();
  const bx = cl(tx - X, -w / 2 + 50, w / 2 - 50), tipX = lerp(bx, tx - X, 0.7), tipY = Math.max(h / 2 + 30, lerp(h / 2, ty - Y, 0.7));
  x.beginPath(); x.moveTo(bx - 26, h / 2 - 4); x.lineTo(tipX, tipY); x.lineTo(bx + 26, h / 2 - 4); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = "rgba(8,6,34,0.88)"; x.fillRect(bx - 22, h / 2 - 12, 44, 12);
  x.fillStyle = color; lines.forEach((L, i) => x.fillText(L, 0, -h / 2 + 20 + px * 0.6 + i * px * 1.15));
  x.restore();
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

// breath wave over a head: cycles across the width; fast + small = rushed, slow + big = calm
function wave(X, Y, w, cyc, amp, ph, color, a, lw = 9) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.strokeStyle = color; x.lineWidth = lw; x.lineCap = "round"; x.lineJoin = "round";
  x.beginPath();
  for (let i = 0; i <= 60; i++) { const f = i / 60, px = X - w / 2 + f * w, py = Y - amp * Math.sin(Math.PI * 2 * cyc * f - ph); i ? x.lineTo(px, py) : x.moveTo(px, py); }
  x.stroke(); x.restore();
}
// chest ring that grows and shrinks with the breath (rate in breaths per second)
function chest(W2, rate, u, color, a, big = 1) {
  if (a <= 0) return;
  const [sx, sy] = W2("sh"), [hx, hy] = W2("hip");
  const r = 26 + 22 * big * (0.5 + 0.5 * Math.sin(u * rate * Math.PI * 2));
  ring(sx, lerp(sy, hy, 0.35), r, color, a, 7);
}

// ---------- THE CLASS FROM THE FRONT ----------
const FLOOR = 1180;
function floor(a = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a * 0.8; x.strokeStyle = VIOLET; x.lineWidth = 8; x.lineCap = "round";
  x.beginPath(); x.moveTo(110, FLOOR + 6); x.lineTo(lerp(110, 920, cl(a)), FLOOR + 6); x.stroke();
  x.globalAlpha = a * 0.35; x.lineWidth = 5;
  x.beginPath(); x.moveTo(150, FLOOR + 26); x.lineTo(lerp(150, 880, cl(a)), FLOOR + 26); x.stroke();
  x.restore();
}
function mat(X, a = 1, c = ORANGE) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a * 0.75; x.strokeStyle = c; x.lineWidth = 12; x.lineCap = "round";
  x.beginPath(); x.moveTo(X - 85, FLOOR - 4); x.lineTo(X + 85, FLOOR - 4); x.stroke(); x.restore();
}
// poses: joint offsets from the feet / seat point, front view, s = 1 is a ~520 px tall standing person
const P = {
  sit: { head: [0, -285], sh: [0, -215], hip: [0, -70], kL: [-100, -38], fL: [30, -18], kR: [100, -38], fR: [-30, -18], eL: [-66, -130], hL: [-88, -50], eR: [66, -130], hR: [88, -50] },
  hand: { head: [0, -285], sh: [0, -215], hip: [0, -70], kL: [-100, -38], fL: [30, -18], kR: [100, -38], fR: [-30, -18], eL: [-66, -130], hL: [-88, -50], eR: [70, -300], hR: [78, -400] },
  stand: { head: [0, -520], sh: [0, -440], hip: [0, -250], kL: [-22, -125], fL: [-34, 0], kR: [22, -125], fR: [34, 0], eL: [-58, -340], hL: [-66, -240], eR: [58, -340], hR: [66, -240] },
  talk: { head: [0, -520], sh: [0, -440], hip: [0, -250], kL: [-22, -125], fL: [-34, 0], kR: [22, -125], fR: [34, 0], eL: [-110, -380], hL: [-190, -420], eR: [58, -340], hR: [66, -240] },
  up: { head: [0, -520], sh: [0, -440], hip: [0, -250], kL: [-22, -125], fL: [-34, 0], kR: [22, -125], fR: [34, 0], eL: [-60, -560], hL: [-34, -670], eR: [60, -560], hR: [34, -670] },
  war: { head: [0, -470], sh: [0, -390], hip: [0, -205], kL: [-120, -125], fL: [-210, 0], kR: [70, -110], fR: [130, 0], eL: [-150, -395], hL: [-280, -400], eR: [150, -395], hR: [280, -400] },
};
const lp = (a, b, k) => { const o = {}; for (const j in a) o[j] = [lerp(a[j][0], b[j][0], k), lerp(a[j][1], b[j][1], k)]; return o; };
function person(X, Y, p, s, color, o = {}) {
  const W2 = (j) => [X + p[j][0] * s, Y + p[j][1] * s];
  const a = o.a ?? 1;
  if (a <= 0) return W2;
  x.save(); x.globalAlpha = a; x.lineCap = "round"; x.lineJoin = "round";
  const limb = (c, w, off, ...js) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); js.forEach((j, i) => { const [px, py] = W2(j); i ? x.lineTo(px + off, py - off) : x.moveTo(px + off, py - off); }); x.stroke(); };
  const far = mix(color, "#24432f", 0.4), leg = o.leg || color;
  for (const off of [0, 5 * s]) {
    x.globalAlpha = a * (off ? 0.55 : 1);
    limb(far, 22 * s, off, "sh", "eR", "hR");
    limb(o.back || color, 28 * s, off, "sh", "hip");
    limb(leg, 22 * s, off, "hip", "kL", "fL"); limb(color, 22 * s, off, "sh", "eL", "hL");
    limb(color, 22 * s, off, "hip", "kR", "fR");
  }
  x.globalAlpha = a;
  const [hx, hy] = W2("head");
  x.strokeStyle = color; x.lineWidth = 14 * s; x.beginPath(); x.arc(hx, hy, 42 * s, 0, Math.PI * 2); x.stroke();
  if (o.eyes) {   // closed eyes: two small arcs
    x.lineWidth = 6 * s;
    for (const ex of [-15, 15]) { x.beginPath(); x.arc(hx + ex * s, hy - 2 * s, 9 * s, 0.15 * Math.PI, 0.85 * Math.PI); x.stroke(); }
  }
  x.restore();
  return W2;
}
const STU = [190, 400, 610], TX = 845, SS = 0.9, TS = 0.95;
// the class: three students (o.pose per student) + the teacher
function klass(poses, tpose, o = {}) {
  floor(o.fl ?? 1);
  STU.forEach((X, i) => mat(X, o.fl ?? 1, o.matC?.[i] || ORANGE));
  const J = STU.map((X, i) => person(X, FLOOR - 6, poses[i], SS, o.col?.[i] || VIOLET, { a: o.sa ?? 1, eyes: o.eyes, leg: o.leg?.[i], back: o.back?.[i] }));
  const T = person(TX, FLOOR - 6, tpose, TS, ORANGE, { a: o.ta ?? 1 });
  return { J, T };
}

function drawInk(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.clearRect(0, 0, 1080, 1920);
  const cut = 1 - sm(-LEAD, 0.22 - LEAD, u);
  const z = 1 + 0.035 * cl(u / Math.max(1, d)) + 0.05 * cut * cut;
  const D = id === "s7" || id === "s8" ? 1 : 1.04;
  TAGK = z * D;
  x.save(); x.translate(CX, 900); x.scale(z * D, z * D); x.translate(-CX, -900);

  const WY = (W2) => W2("head")[1] - 110;   // wave line height over a head
  if (id === "s1") {
    // the class breathes slowly (waves over heads); on "count" the teacher fires a fast count
    const Cl = sm(0.0, 0.4, u), Ct = on("s1", "count", u, 0.05, 0.3, 2);
    const { J, T } = klass([P.sit, P.sit, P.sit], lp(P.stand, P.talk, Ct), { fl: Cl, sa: Cl, ta: Cl });
    J.forEach((W2) => wave(W2("head")[0], WY(W2), 150, 1, 26, u * 2.2, GREEN, sm(at("s1", "breaths") - 0.1, at("s1", "breaths") + 0.3, u)));
    bubble(["IN! OUT! IN! OUT!"], 560, 640, T("hL")[0], T("hL")[1], RED, Ct, 44);
  }
  if (id === "s2") {
    // the count flips INHALE!/EXHALE! fast; QUICK tag; teacher's wave is a fast red zigzag
    const fl = Math.floor(u / 0.28) % 2;
    const { T } = klass([P.sit, P.sit, P.sit], P.talk);
    bubble([fl ? "EXHALE!" : "INHALE!"], 560, 640, T("hL")[0], T("hL")[1], RED, sm(at("s2", "inhale") - 0.1, at("s2", "inhale") + 0.1, u), 50);
    wave(T("head")[0], WY(T), 170, 5, 18, u * 16, RED, on("s2", "quick", u, 0.05, 0.3), 8);
    tag("QUICK", T("head")[0] - 40, WY(T) - 70, RED, on("s2", "quick", u, 0.05, 0.3), 42);
  }
  if (id === "s3") {
    // students try to keep up: their waves go fast and small (red), chest rings flutter
    const Rs = on("s3", "rushes", u, 0.05, 0.3), Sh = on("s3", "short", u, 0.05, 0.3);
    const { J } = klass([P.sit, P.sit, P.sit], P.talk, { col: Rs > 0.5 ? [RED, RED, RED] : undefined });
    J.forEach((W2, i) => {
      wave(W2("head")[0], WY(W2), 150, lerp(1, 5, Rs), lerp(26, 10, Sh), u * lerp(2.2, 16, Rs) + i, Rs > 0.5 ? RED : GREEN, 1, 8);
      chest(W2, lerp(0.4, 3.5, Rs), u + i * 0.1, RED, Rs, lerp(1, 0.25, Sh));
    });
    tag("RUSHING", 300, 560, RED, Rs * (1 - Sh), 44);
    tag("SHORT + SHALLOW", 430, 560, RED, Sh, 44);
  }
  if (id === "s4") {
    // teacher breathes with the class: one slow green wave over everyone, bubble INHALE...
    const Br = on("s4", "breathe", u, 0.05, 0.4);
    const { J, T } = klass([P.sit, P.sit, P.sit], P.talk, { col: [VIOLET, VIOLET, VIOLET] });
    [...J, T].forEach((W2) => wave(W2("head")[0], WY(W2), 150, 1, 28, u * 2.2, GREEN, Br, 9));
    bubble(["INHALE..."], 560, 640, T("hL")[0], T("hL")[1], GREEN, on("s4", "count", u, 0.3, 0.3), 50);
    tag("BREATHE WITH THEM", CX, 540, GREEN, on("s4", "with", u, 0.05, 0.3), 42);
  }
  if (id === "s5") {
    // chest rings rise slowly; the middle student is the slowest, the teacher waits for her
    const Ch = on("s5", "chests", u, 0.05, 0.35), Sl = on("s5", "slowest", u, 0.05, 0.3);
    const { J, T } = klass([P.sit, P.sit, P.sit], P.stand);
    J.forEach((W2, i) => chest(W2, i === 1 ? 0.22 : 0.32, u, GREEN, Ch, 1));
    const [hx] = J[1]("head");
    ring(hx, J[1]("head")[1], 70, GREEN, Sl, 8);
    tag("SLOWEST BREATH", hx, WY(J[1]) - 10, GREEN, Sl, 42);
    tag("WAIT", T("head")[0], WY(T), ORANGE, on("s5", "wait", u, 0.05, 0.3), 42);
  }
  if (id === "s6") {
    // longer exhale: waves get a long slow tail; on "calms" eyes close, all green
    const Ex = on("s6", "exhale", u, 0.05, 0.3), Cm = on("s6", "calms", u, 0.05, 0.3);
    const { J } = klass([P.sit, P.sit, P.sit], P.stand, { eyes: Cm > 0.5, col: Cm > 0.5 ? [GREEN, GREEN, GREEN] : undefined });
    J.forEach((W2) => wave(W2("head")[0], WY(W2), 160, 0.75, 28, u * 1.6, GREEN, Ex, 9));
    tag("LONGER EXHALE", CX, 560, GREEN, Ex * (1 - Cm), 44);
    tag("CALM ROOM", CX, 560, GREEN, Cm, 46);
  }
  if (id === "s7") {
    x.save(); x.translate(CX, 1000); x.scale(0.45, 0.45); x.translate(-CX, -900);
    const { J } = klass([P.sit, P.sit, P.sit], P.talk, { sa: 0.85, ta: 0.85, fl: 0.85, col: [GREEN, GREEN, GREEN] });
    J.forEach((W2) => wave(W2("head")[0], WY(W2), 150, 1, 28, u * 2.2, GREEN, 0.9, 12));
    x.restore();
  }
  x.restore();
  TAGK = 1;

  if (id === "s1") { words(["NEVER COUNT", "BREATHS TOO FAST"], RED, 330, 0.0, 1, 150, Math.max(flash(u, 0.05), flash(u, at("s1", "never")))); underline(470, 760, sm(0.4, 0.9, u), RED); }
  if (id === "s2") words(["INHALE! EXHALE!", "QUICK!"], RED, 330, 0.0, 1, 150, flash(u, at("s2", "quick")) * 0.6);
  if (id === "s3") words(["THE CLASS", "CAN'T KEEP UP"], RED, 330, 0.0, 1, 150, flash(u, at("s3", "shallow")) * 0.6);
  if (id === "s4") words(["BREATHE", "WITH THEM"], GREEN, 330, 0.0, 1, 150, flash(u, at("s4", "breathe")) * 0.6);
  if (id === "s5") words(["WAIT FOR THE", "SLOWEST BREATH"], GREEN, 330, 0.0, 1, 150, flash(u, at("s5", "slowest")) * 0.6);
  if (id === "s6") words(["LONGER", "EXHALE"], GREEN, 330, 0.0, 1, 150, flash(u, at("s6", "exhale")) * 0.6);
  if (id === "s7") {
    words(["COUNT SLOW."], ORANGE, 470, 0.0, 1, 150, flash(u, 0.05));
    words(["BREATHE WITH THEM."], ORANGE, 660, at("s7", "breathe") - 0.05, 1, 150, flash(u, at("s7", "breathe")));
    underline(760, 640, sm(at("s7", "with"), at("s7", "with") + 0.4, u), ORANGE);
  }
  if (id === "s8") {
    const c2 = (BRAND.cta || [])[1] || "YOGAFLOW";
    const k = back(0.0, 0.35, u);
    x.save(); x.translate(CX, 560); x.scale(k, k);
    x.strokeStyle = VIOLET; x.lineWidth = 12; x.lineCap = "round"; x.beginPath(); x.arc(0, 0, 120, 0, Math.PI * 2); x.stroke();
    x.strokeStyle = GREEN; x.lineWidth = 10; x.beginPath(); x.arc(0, 0, 155, u * 2, u * 2 + 1.4); x.stroke();
    x.restore();
    person(CX, 560 + 95 * k, P.sit, 0.62 * Math.max(0.01, k), VIOLET);
    words(["SEND THIS TO", "A YOGA TEACHER"], WHITE, 830, 0.1, 1, 120);
    words([c2], VIOLET, 1030, at("s8", "get") - 0.05, 1, 150);
    if (BRAND.sub) tag(BRAND.sub, CX, 1170, GREEN, sm(at("s8", "get") + 0.2, at("s8", "get") + 0.45, u), 50);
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
window.__hf.buildReady["slow-count-chalk"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
