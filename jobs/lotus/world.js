// lotus (YogaFlow 41) - CHALKBOARD style (kit from seated-twist, YogaFlow 40).
// NEVER FORCE LOTUS: tight hips can't rotate, so the knees twist; the knee is mostly a hinge. Right way: sit simply
// cross-legged, on a folded blanket so the knees drop below the hips; feel it in the knee? come out, stretch the legs.
// Front view, one seated chalk person. s1-s3 red, s4-s6 green, s7 orange end card, s8 brand. Time only from hf-seek.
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
const L2 = (p, q, k) => [lerp(p[0], q[0], k), lerp(p[1], q[1], k)];
const sceneOf = (t) => { let id = IDS[0]; for (const k of IDS) if (t >= S[k][0]) id = k; return { id, u: t - S[id][0] - LEAD, d: S[id][1] }; };
const on = (id, w, u, a = 0.1, b = 0.15) => sm(at(id, w) - a, at(id, w) + b, u);

const RED = "#ff8f8f", GREEN = "#a6f2b4", VIOLET = "#f4f1e6", ORANGE = "#ffc078", WHITE = "#ffffff", BG = "#24432f";
const CX = 510;
const cv = document.getElementById("world");
const out = cv.getContext("2d");
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const mk = () => { const c = document.createElement("canvas"); c.width = 1080; c.height = 1920; return c; };
const boardC = mk(); {
  const b = boardC.getContext("2d"), r = rng(41);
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
  X = Math.min(X, 930 - w / 2); X = Math.max(X, 60 + w / 2);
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
// a small "turning" arrow around a point (front half of an ellipse), drawn to k
function turnArrow(X, Y, rx, ry, c, k, w = 12) {
  if (k <= 0) return;
  const a0 = 0.15, a1 = Math.PI - 0.15, e = lerp(a0, a1, cl(k));
  x.save(); x.strokeStyle = c; x.lineWidth = w; x.lineCap = "round"; x.lineJoin = "round";
  x.beginPath(); x.ellipse(X, Y, rx, ry, 0, a0, e); x.stroke();
  const ex = X + Math.cos(e) * rx, ey = Y + Math.sin(e) * ry;
  const tx = -Math.sin(e) * rx, ty = Math.cos(e) * ry, A = Math.atan2(ty, tx), h = w * 2.6;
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
function dashed(x0, x1, Y, c, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.strokeStyle = c; x.lineWidth = 7; x.setLineDash([24, 18]); x.lineCap = "round";
  x.beginPath(); x.moveTo(x0, Y); x.lineTo(lerp(x0, x1, cl(a * 1.3)), Y); x.stroke(); x.restore();
}
// a door-hinge icon: upper bar fixed, lower bar swings (ang, radians from straight down); spin = twisting attempt
function hinge(X, Y, s, ang, c, a, spin = 0) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s); x.lineCap = "round"; x.strokeStyle = c; x.fillStyle = c;
  x.lineWidth = 26; x.beginPath(); x.moveTo(0, -150); x.lineTo(0, 0); x.stroke();
  const len = 150 * (1 - 0.55 * Math.abs(Math.sin(spin)));
  x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.sin(ang) * len, Math.cos(ang) * len); x.stroke();
  x.lineWidth = 10; x.beginPath(); x.arc(0, 0, 30, 0, Math.PI * 2); x.stroke();
  x.restore();
}

// ---------- front-view seated chalk person. Origin on the floor, y up = negative. ----------
// o.lotus 0..1 feet climb from under the knees onto the opposite thighs (knees lift and splay);
// o.blanket 0..1 a folded blanket slides under the hips and lifts them; o.stretch 0..1 legs straighten out to the front;
// o.pull 0..1 the viewer-left hand grabs the foot on its thigh and hauls it up; o.slump 0..1; o.pain 0..1 frown.
function seated(X, Y, s, color, o = {}) {
  const { lotus = 0, blanket = 0, stretch = 0, pull = 0, slump = 0, pain = 0, a = 1 } = o;
  const P = (p) => [X + p[0] * s, Y + p[1] * s];
  const lift = 52 * blanket;
  const hip = [0, -80 - lift];
  const neckY = hip[1] - 255 + 45 * slump, headY = neckY - 82 + 14 * slump;
  x.save(); x.globalAlpha = a; x.lineCap = "round"; x.lineJoin = "round";
  const line = (c, wd, ...pts) => { x.strokeStyle = c; x.lineWidth = wd * s; x.beginPath(); pts.forEach((p, i) => { const [px, py] = P(p); i ? x.lineTo(px, py) : x.moveTo(px, py); }); x.stroke(); };
  // blanket (two folded layers) slides in from the viewer left
  if (blanket > 0) {
    const off = (1 - blanket) * -520;
    const [bx, by] = P([-230 + off, -lift]);
    x.save(); x.globalAlpha = a * cl(blanket * 1.5); x.strokeStyle = GREEN; x.lineWidth = 8 * s;
    rr(bx, by, 460 * s, lift * s, 14 * s); x.stroke();
    x.beginPath(); x.moveTo(bx + 20 * s, by + lift * s * 0.5); x.lineTo(bx + 440 * s, by + lift * s * 0.5); x.stroke();
    x.restore();
  }
  const legs = [];
  for (const sg of [1, -1]) {
    // sg = 1: viewer-right knee; its foot lies on the viewer-left side
    const hj = [sg * 55, hip[1] - 5];
    const kC = [sg * 150, -55], fC = [-sg * 45, -24];
    const kL = [sg * 178, -36], fL = [-sg * 112, hip[1] - 22 - (sg === 1 ? 26 : 0)];
    const fS = [sg * 105, 75], kS = L2(hj, fS, 0.5);
    let kn = L2(kC, kL, lotus), ft = L2(fC, fL, lotus);
    if (pull > 0 && sg === 1) ft = [ft[0] - 10 * pull, ft[1] - 45 * pull];
    kn = L2(kn, kS, stretch); ft = L2(ft, fS, stretch);
    legs.push({ sg, hj, kn, ft });
  }
  // the leg whose foot is on top (viewer-right knee) is drawn last
  for (const L of legs.slice().reverse()) {
    const c = L.sg === 1 ? color : mix(color, BG, 0.15);
    line(c, 24, L.hj, L.kn, L.ft);
    const [fx, fy] = P(L.ft);
    const rot = stretch > 0.5 ? Math.PI / 2 : (lotus > 0.5 ? -0.35 * L.sg : 0);
    const big = 1 + 0.45 * lotus;
    x.strokeStyle = c; x.lineWidth = 10 * s; x.beginPath();
    x.ellipse(fx, fy, 34 * s * big, 17 * s * big, rot, 0, Math.PI * 2); x.stroke();
    if (lotus > 0.5) { // toes pointing out past the thigh
      x.fillStyle = c;
      for (let i = 0; i < 4; i++) { const tx = fx - L.sg * (44 + 7 * i) * s * big * Math.cos(rot) * 0.9, ty = fy - (12 - 8 * i) * s * big; x.beginPath(); x.arc(tx, ty, 5.5 * s, 0, Math.PI * 2); x.fill(); }
    }
  }
  // torso
  const shR = [150, neckY + 12], shL = [-150, neckY + 12];
  line(color, 30, hip, [0, hip[1] - 130 + 22 * slump], [0, neckY]);
  line(color, 26, shL, [0, neckY], shR);
  // arms: hands rest on the knees; the viewer-left hand can grab the foot on its thigh
  const kR = legs[0].kn, kLf = legs[1].kn, footTop = legs[0].ft;
  const handR = L2([kR[0] - 5, kR[1] - 22], [125, hip[1] + 10], stretch);
  const handL0 = L2([kLf[0] + 5, kLf[1] - 22], [-125, hip[1] + 10], stretch);
  const handL = L2(handL0, [footTop[0] - 10, footTop[1] - 8], pull);
  line(color, 22, shR, L2(shR, handR, 0.5).map((v, i) => v + (i === 0 ? 40 : 0)), handR);
  line(color, 22, shL, L2(shL, handL, 0.5).map((v, i) => v + (i === 0 ? -40 : 0)), handL);
  // head
  const [hx, hy] = P([0, headY]);
  x.strokeStyle = color; x.lineWidth = 14 * s; x.beginPath(); x.arc(hx, hy, 55 * s, 0, Math.PI * 2); x.stroke();
  x.fillStyle = color;
  for (const d of [-18, 18]) { x.beginPath(); x.arc(hx + d * s, hy - 8 * s, 6.5 * s, 0, Math.PI * 2); x.fill(); }
  x.lineWidth = 6 * s; x.beginPath();
  if (pain > 0.5) x.arc(hx, hy + 30 * s, 15 * s, Math.PI * 1.15, Math.PI * 1.85); else x.arc(hx, hy + 12 * s, 15 * s, Math.PI * 0.15, Math.PI * 0.85);
  x.stroke();
  x.restore();
  return { P, hip: P(hip), knR: P(legs[0].kn), knL: P(legs[1].kn), footTop: P(footTop), handL: P(handL), head: [hx, hy] };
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

  const FY = 1170, SC = 1.3; // floor above the caption pill (~1265-1320)
  if (id === "s1") {
    // sitting to meditate; on "force" the hand hauls the feet up into lotus, the body turns red
    const Fo = on("s1", "force", u, 0.05, 0.6);
    const Lo = on("s1", "lotus", u, 0.05, 0.3);
    mat(CX, FY, 760, 1);
    seated(CX, FY, SC, Fo > 0.3 ? RED : VIOLET, { lotus: Fo, pull: Fo * (1 - 0.6 * Lo), pain: Lo });
    tag("MEDITATE", 230, 800, VIOLET, on("s1", "meditate", u) * (1 - Fo), 46);
    tag("FORCED", 790, 800, RED, on("s1", "force", u, 0.0, 0.3), 46);
  }
  if (id === "s2") {
    // tight hips (ring, locked), so the twist goes into the knees (spinning red arrows)
    const Hp = on("s2", "hips", u, 0.05, 0.3);
    const Tw = on("s2", "twist", u, 0.05, 0.4);
    mat(CX, FY, 760, 1);
    const B = seated(CX, FY, SC, RED, { lotus: 1, pain: 1 });
    ring(B.hip[0], B.hip[1] - 20, 120, RED, Hp, 9);
    tag("TIGHT HIPS", 230, 760, RED, Hp, 44);
    cross(B.hip[0], B.hip[1] - 175, 34, on("s2", "rotate", u, 0.0, 0.4));
    turnArrow(B.knR[0], B.knR[1] - 10, 62, 22, RED, on("s2", "knees", u, 0.05, 0.4), 10);
    turnArrow(B.knL[0], B.knL[1] - 10, 62, 22, RED, on("s2", "knees", u, 0.05, 0.4), 10);
    strain(B.knR[0], B.knR[1], 70, Tw, u);
    strain(B.knL[0], B.knL[1], 70, Tw, u);
    tag("KNEES TWIST", 790, 760, RED, on("s2", "knees", u), 44);
  }
  if (id === "s3") {
    // the knee is a hinge: it bends one way (swings), it isn't made to twist (spins, red cross, strain)
    const Hg = on("s3", "hinge", u, 0.1, 0.2);
    const Tx = on("s3", "twisting", u, 0.05, 0.3);
    const swing = 0.9 * Math.max(0, Math.sin((u - at("s3", "hinge")) * 6)) * Hg * (1 - Tx);
    const spin = Tx * (u - at("s3", "twisting")) * 9;
    mat(CX, FY, 760, 0.6);
    x.save(); x.globalAlpha = 0.55; seated(CX - 150, FY, 0.85, RED, { lotus: 1, pain: 1 }); x.restore();
    hinge(700, 760, 1.25, swing, Tx > 0.2 ? RED : VIOLET, on("s3", "knee", u, 0.05, 0.3), spin);
    tag("HINGE", 700, 1020, VIOLET, Hg * (1 - Tx), 46);
    turnArrow(700, 900, 110, 30, RED, Tx, 12);
    cross(700, 760, 60, on("s3", "hurt", u, 0.0, 0.5));
    tag("NOT A TWIST", 700, 1020, RED, Tx, 44);
  }
  if (id === "s4") {
    // feet come down: simple cross-legged, green
    const Cr = on("s4", "cross", u, 0.2, 0.4);
    mat(CX, FY, 760, 1, GREEN);
    seated(CX, FY, SC, Cr > 0.4 ? GREEN : RED, { lotus: 1 - Cr, pain: 1 - Cr });
    tag("SIMPLE", 230, 800, GREEN, on("s4", "simply", u), 46);
    check(820, 840, 0.55, sm(at("s4", "cross") + 0.3, at("s4", "cross") + 0.7, u));
  }
  if (id === "s5") {
    // a folded blanket slides under the hips; the knees drop below the hip line
    const Bl = on("s5", "folded", u, 0.05, 0.7);
    const Dr = on("s5", "drop", u, 0.05, 0.4);
    mat(CX, FY, 760, 1, GREEN);
    const B = seated(CX, FY, SC, GREEN, { blanket: Bl });
    tag("BLANKET", 230, 800, GREEN, on("s5", "blanket", u), 44);
    dashed(150, 900, B.hip[1], VIOLET, on("s5", "below", u, 0.1, 0.4));
    arrow(B.knR[0], B.knR[1] - 170, B.knR[0], B.knR[1] - 40, GREEN, Dr, 12);
    arrow(B.knL[0], B.knL[1] - 170, B.knL[0], B.knL[1] - 40, GREEN, Dr, 12);
    tag("KNEES BELOW", 790, 800, GREEN, on("s5", "below", u), 42);
  }
  if (id === "s6") {
    // feel it in the knee (ring)? come out and stretch the legs long
    const Kn = on("s6", "knee", u, 0.05, 0.3);
    const St = on("s6", "stretch", u, 0.2, 0.6);
    mat(CX, FY, 760, 1, GREEN);
    const B = seated(CX, FY, SC, GREEN, { blanket: 1, stretch: St });
    ring(B.knR[0], B.knR[1], 55, VIOLET, Kn * (1 - St), 8);
    tag("FEEL IT HERE?", 790, 780, VIOLET, Kn * (1 - St), 42);
    tag("STRETCH OUT", 230, 780, GREEN, on("s6", "stretch", u), 44);
    check(820, 840, 0.5, sm(at("s6", "legs"), at("s6", "legs") + 0.3, u));
  }
  if (id === "s7") {
    mat(CX, 1210, 480, 0.7, GREEN);
    x.save(); x.globalAlpha = 0.85; seated(CX, 1210, 0.5, GREEN, { blanket: 1 }); x.restore();
  }
  x.restore();

  if (id === "s1") { words(["NEVER FORCE", "LOTUS"], RED, 360, 0.0, 1, 150, Math.max(flash(u, 0.05), flash(u, at("s1", "force")))); underline(530, 600, sm(0.4, 0.9, u), RED); }
  if (id === "s2") words(["KNEES TAKE", "THE TWIST"], RED, 340, 0.0, 1, 150, flash(u, at("s2", "twist")) * 0.6);
  if (id === "s3") words(["A KNEE IS", "A HINGE"], RED, 340, 0.0, 1, 150, flash(u, at("s3", "hinge")) * 0.6);
  if (id === "s4") words(["JUST SIT", "CROSS-LEGGED"], GREEN, 340, 0.0, 1, 150, flash(u, at("s4", "cross")) * 0.6);
  if (id === "s5") words(["SIT ON A", "BLANKET"], GREEN, 340, 0.0, 1, 150, flash(u, at("s5", "blanket")) * 0.6);
  if (id === "s6") words(["KNEE HURTS?", "COME OUT"], GREEN, 340, 0.0, 1, 150, flash(u, at("s6", "come")) * 0.6);
  if (id === "s7") {
    words(["HIPS OPEN SLOWLY"], ORANGE, 640, 0.0, 1, 150, flash(u, 0.05));
    words(["SPARE YOUR KNEES"], ORANGE, 840, at("s7", "spare") - 0.05, 1, 150, flash(u, at("s7", "spare")));
    underline(950, 700, sm(at("s7", "spare"), at("s7", "spare") + 0.4, u), ORANGE);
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
window.__hf.buildReady["lotus-chalk"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
