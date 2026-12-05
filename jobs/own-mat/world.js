// own-mat (YogaFlow 53) - CHALKBOARD style (kit from injury-check, YogaFlow 52). Student mistake: copying the next mat.
// Side view: YOU on the left mat, the flexible NEIGHBOR on the right mat, both folding toward the right.
// Wrong: you glance sideways, push deeper to match, neck cranks, knees lock, back strains.
// Right: eyes on your own mat, bend the knees, stop where you can breathe, a block under the hands. Time only from hf-seek.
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
function cross(X, Y, r, k, c = RED) {
  if (k <= 0) return;
  x.save(); x.strokeStyle = c; x.lineWidth = 20; x.lineCap = "round";
  const a = cl(k * 2), b = cl(k * 2 - 1);
  x.beginPath(); x.moveTo(X - r, Y - r); x.lineTo(lerp(X - r, X + r, a), lerp(Y - r, Y + r, a)); x.stroke();
  if (b > 0) { x.beginPath(); x.moveTo(X + r, Y - r); x.lineTo(lerp(X + r, X - r, b), lerp(Y - r, Y + r, b)); x.stroke(); }
  x.restore();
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
// dashed "look" line from the eyes to a target, drawn progressively
function look(x0, y0, x1, y1, c, k) {
  if (k <= 0) return;
  x.save(); x.strokeStyle = c; x.lineWidth = 8; x.lineCap = "round"; x.setLineDash([22, 18]);
  x.beginPath(); x.moveTo(x0, y0); x.lineTo(lerp(x0, x1, cl(k)), lerp(y0, y1, cl(k))); x.stroke();
  x.setLineDash([]);
  if (k > 0.95) { x.fillStyle = c; x.beginPath(); x.arc(x1, y1, 12, 0, Math.PI * 2); x.fill(); }
  x.restore();
}
// slow breath: three soft arcs in front of the face
function breath(X, Y, k, u) {
  if (k <= 0) return;
  x.save(); x.strokeStyle = GREEN; x.lineWidth = 7; x.lineCap = "round";
  for (let i = 0; i < 3; i++) {
    const p = ((u * 0.6 + i / 3) % 1);
    x.globalAlpha = cl(k) * (1 - p);
    x.beginPath(); x.arc(X, Y, 30 + p * 90, -0.6, 0.6); x.stroke();
  }
  x.restore();
}
function block(X, Y, k, s = 1) {   // yoga block standing on the floor, centred at X; Y = floor line
  if (k <= 0) return;
  const w = 90 * s, h = 86 * s, d = (1 - back(0, 1, cl(k))) * 120;
  x.save(); x.globalAlpha = cl(k * 2); x.strokeStyle = GREEN; x.lineWidth = 10; x.lineJoin = "round";
  x.fillStyle = "rgba(166,242,180,0.18)";
  rr(X - w / 2, Y - h - d, w, h, 10); x.fill(); x.stroke();
  x.restore();
}

// ---------- TWO MATS, SIDE VIEW ----------
const FLOOR = 1180;
function floor(a = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a * 0.8; x.strokeStyle = VIOLET; x.lineWidth = 8; x.lineCap = "round";
  x.beginPath(); x.moveTo(90, FLOOR + 6); x.lineTo(lerp(90, 940, cl(a)), FLOOR + 6); x.stroke();
  x.globalAlpha = a * 0.35; x.lineWidth = 5;
  x.beginPath(); x.moveTo(130, FLOOR + 26); x.lineTo(lerp(130, 900, cl(a)), FLOOR + 26); x.stroke();
  x.restore();
}
function mat(X, a = 1, c = ORANGE, w = 170) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a * 0.8; x.strokeStyle = c; x.lineWidth = 12; x.lineCap = "round";
  x.beginPath(); x.moveTo(X - w / 2, FLOOR - 4); x.lineTo(X + w / 2, FLOOR - 4); x.stroke(); x.restore();
}
// side-view poses, facing right (+x); feet at the origin, s = 1 is a ~520 px tall person
const P = {
  stand: { head: [0, -520], sh: [0, -440], hip: [0, -250], kL: [0, -125], fL: [-10, 0], kR: [6, -125], fR: [12, 0], eL: [10, -345], hL: [14, -250], eR: [-4, -345], hR: [0, -250] },
  // the flexible neighbour: full fold, straight legs, hands at the ankles
  deep: { head: [62, -50], sh: [30, -100], hip: [-30, -255], kL: [-14, -128], fL: [-10, 0], kR: [-8, -128], fR: [12, 0], eL: [40, -55], hL: [22, -12], eR: [34, -55], hR: [16, -12] },
  // you, copying: forced deep fold, locked knees, head cranked up to look at the next mat
  wrong: { head: [118, -160], sh: [36, -118], hip: [-30, -255], kL: [-16, -128], fL: [-10, 0], kR: [-10, -128], fR: [12, 0], eL: [56, -62], hL: [52, -14], eR: [48, -62], hR: [46, -14] },
  // half fold, legs straight, head relaxed (start of s5)
  half: { head: [150, -96], sh: [92, -140], hip: [-30, -250], kL: [-14, -128], fL: [-10, 0], kR: [-8, -128], fR: [12, 0], eL: [100, -80], hL: [98, -14], eR: [92, -80], hR: [90, -14] },
  // the right way: knees bent, long back, neck in line, hands to the floor
  soft: { head: [182, -150], sh: [112, -172], hip: [-56, -215], kL: [42, -120], fL: [-10, 0], kR: [48, -120], fR: [12, 0], eL: [124, -100], hL: [128, -18], eR: [116, -100], hR: [120, -18] },
  // same, hands resting on a block
  blk: { head: [182, -150], sh: [112, -172], hip: [-56, -215], kL: [42, -120], fL: [-10, 0], kR: [48, -120], fR: [12, 0], eL: [130, -134], hL: [136, -92], eR: [122, -134], hR: [128, -92] },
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
    limb(mix(leg, "#24432f", 0.4), 22 * s, off, "hip", "kR", "fR");
    limb(o.back || color, 28 * s, off, "sh", "hip");
    limb(leg, 22 * s, off, "hip", "kL", "fL");
    limb(color, 22 * s, off, "sh", "eL", "hL");
  }
  x.globalAlpha = a;
  const [hx, hy] = W2("head");
  x.strokeStyle = o.neck || color; x.lineWidth = 16 * s;   // neck
  const [sx, sy] = W2("sh"); x.beginPath(); x.moveTo(sx, sy); x.lineTo(lerp(sx, hx, 0.55), lerp(sy, hy, 0.55)); x.stroke();
  x.strokeStyle = color; x.lineWidth = 14 * s; x.beginPath(); x.arc(hx, hy, 42 * s, 0, Math.PI * 2); x.stroke();
  x.restore();
  return W2;
}
const YX = 290, NX = 730, SS = 1.25;
// both people: you (left) and the neighbour (right)
function pair(yp, np, o = {}) {
  floor(o.fl ?? 1);
  mat(YX + 75, o.fl ?? 1, o.ymat || ORANGE, 290);
  mat(NX + 30, (o.fl ?? 1) * (o.na ?? 1), ORANGE, 200);
  const N = person(NX, FLOOR - 10, np, SS, VIOLET, { a: o.na ?? 1 });
  const Y = person(YX, FLOOR - 10, yp, SS, o.yc || VIOLET, { leg: o.leg, back: o.back, neck: o.neck });
  return { Y, N };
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

  if (id === "s1") {
    // two people on two mats; on "copy" you start to follow; tags YOU / NEXT MAT
    const Fl = sm(0, 0.3, u), Fd = sm(at("s1", "copy") - 0.1, at("s1", "person") + 0.3, u);
    const { Y, N } = pair(P.stand, lp(P.stand, P.deep, Fd), { fl: Fl });
    tag("YOU", Y("head")[0] - 130, Y("head")[1], ORANGE, sm(0.15, 0.45, u), 44);
    tag("NEXT MAT", NX + 40, 600, VIOLET, on("s1", "next", u, 0.05, 0.3), 44);
    look(Y("head")[0] + 30, Y("head")[1], N("hip")[0], N("hip")[1] + 30, RED, sm(at("s1", "copy"), at("s1", "copy") + 0.4, u));
  }
  if (id === "s2") {
    // neighbour is in a deep fold; you glance sideways (look line), then force your fold deeper to match
    const Gl = sm(at("s2", "glance") - 0.05, at("s2", "sideways") + 0.2, u), Pd = sm(at("s2", "push") - 0.1, at("s2", "fold") + 0.2, u);
    const yp = lp(lp(P.stand, P.half, Gl * 0.6), P.wrong, Pd);
    const { Y, N } = pair(yp, P.deep);
    look(Y("head")[0] + 30, Y("head")[1], N("head")[0], N("head")[1], RED, Gl);
    tag("DEEPER!", Y("hip")[0] + 40, 760, RED, on("s2", "push", u, 0.05, 0.3), 46);
    tag("MATCH", N("hip")[0] + 60, 740, RED, on("s2", "match", u, 0.05, 0.3), 42);
  }
  if (id === "s3") {
    // close-up on you in the forced fold: neck, knees, back circled in red, then strain
    const Nk = on("s3", "neck", u, 0.05, 0.3), Kn = on("s3", "knees", u, 0.05, 0.3), Bk = on("s3", "back", u, 0.05, 0.3), St = on("s3", "strain", u, 0.05, 0.3);
    floor(1); mat(470, 1, ORANGE, 300);
    const sc = 1.55, X0 = 400;
    const W2 = person(X0, FLOOR - 10, P.wrong, sc, VIOLET, { leg: Kn > 0.5 ? RED : VIOLET, back: Bk > 0.5 ? RED : VIOLET, neck: Nk > 0.5 ? RED : VIOLET });
    const [hx, hy] = W2("head"), [sx, sy] = W2("sh"), [px, py] = W2("hip"), [kx, ky] = W2("kL");
    const nx = lerp(sx, hx, 0.5), ny = lerp(sy, hy, 0.5);
    ring(nx, ny, 58 + 3 * Math.sin(u * 8), RED, Nk, 9);
    tag("NECK TWISTS", nx + 120, ny - 150, RED, Nk, 42);
    ring(kx, ky, 54 + 3 * Math.sin(u * 8), RED, Kn, 9);
    tag("KNEES LOCK", kx - 150, ky + 120, RED, Kn, 42);
    const bx = lerp(px, sx, 0.4), by = lerp(py, sy, 0.4);
    ring(bx, by, 62 + 3 * Math.sin(u * 8), RED, Bk, 9);
    tag("BACK STRAIN", bx - 20, by - 190, RED, Bk, 42);
    strain(bx, by, St, u, 66); strain(nx, ny, St, u, 58);
  }
  if (id === "s4") {
    // neighbour fades; your eyes go down to your own mat (green look line), mat turns green
    const Dn = sm(0, 0.4, u), Ey = sm(at("s4", "eyes") - 0.1, at("s4", "own") + 0.2, u);
    const own = on("s4", "own", u, 0.05, 0.3);
    const { Y } = pair(lp(P.wrong, P.half, Dn), P.deep, { na: 1 - 0.7 * Dn, ymat: own > 0.5 ? GREEN : ORANGE });
    look(Y("head")[0] + 20, Y("head")[1] + 30, YX + 60, FLOOR - 14, GREEN, Ey);
    tag("YOUR MAT", 600, 1120, GREEN, own, 40);
  }
  if (id === "s5") {
    // you bend your knees into a long-back fold; stop there and breathe
    const Bd = sm(at("s5", "bend") - 0.05, at("s5", "knees") + 0.25, u);
    const { Y } = pair(lp(P.half, P.soft, Bd), P.deep, { na: 0.3, ymat: GREEN, yc: GREEN });
    const [kx, ky] = Y("kL");
    ring(kx, ky, 54, GREEN, on("s5", "knees", u, 0.05, 0.3), 8);
    tag("SOFT KNEES", 210, 830, GREEN, on("s5", "knees", u, 0.05, 0.3), 40);
    tag("STOP HERE", Y("sh")[0] + 40, 700, GREEN, on("s5", "stop", u, 0.05, 0.3), 46);
    breath(Y("head")[0] + 40, Y("head")[1], on("s5", "breathe", u, 0.05, 0.3), u);
  }
  if (id === "s6") {
    // a block drops under your hands; on "edge" YOUR EDGE over you, THEIRS over the neighbour
    const Bl = sm(at("s6", "block") - 0.15, at("s6", "block") + 0.3, u);
    const Hd = sm(at("s6", "block"), at("s6", "block") + 0.35, u);
    const Ed = on("s6", "edge", u, 0.05, 0.3);
    const { Y, N } = pair(lp(P.soft, P.blk, Hd), P.deep, { na: 0.3 + 0.4 * Ed, ymat: GREEN, yc: GREEN });
    block(YX + 128 * SS, FLOOR - 10, Bl, SS);
    tag("BLOCK", 600, 1120, GREEN, Bl, 40);
    tag("YOUR EDGE", Y("sh")[0], 760, GREEN, Ed, 44);
    tag("THEIRS", N("hip")[0] + 60, 740, VIOLET, on("s6", "theirs", u, 0.05, 0.3), 40);
  }
  if (id === "s7") {
    // small diagram: you on a block, green
    x.save(); x.translate(CX, 1000); x.scale(0.5, 0.5); x.translate(-CX - 110, -900);
    floor(0.85); mat(CX + 40, 0.85, GREEN);
    person(CX, FLOOR - 10, P.blk, SS, GREEN, { a: 0.9 });
    block(CX + 128 * SS, FLOOR - 10, 1, SS);
    x.restore();
  }
  x.restore();
  TAGK = 1;

  if (id === "s1") { words(["NEVER COPY", "THE NEXT MAT"], RED, 290, 0.0, 1, 150, Math.max(flash(u, 0.05), flash(u, at("s1", "never")))); underline(425, 760, sm(0.4, 0.9, u), RED); }
  if (id === "s2") words(["PUSHING DEEPER", "TO MATCH THEM"], RED, 330, 0.0, 1, 150, flash(u, at("s2", "push")) * 0.6);
  if (id === "s3") words(["NECK, KNEES", "AND BACK PAY"], RED, 330, 0.0, 1, 150, flash(u, at("s3", "strain")) * 0.6);
  if (id === "s4") words(["EYES ON", "YOUR OWN MAT"], GREEN, 330, 0.0, 1, 150, flash(u, at("s4", "own")) * 0.6);
  if (id === "s5") words(["BEND YOUR KNEES.", "KEEP BREATHING."], GREEN, 330, 0.0, 1, 150, flash(u, at("s5", "breathe")) * 0.6);
  if (id === "s6") words(["USE A BLOCK"], GREEN, 330, 0.0, 1, 150, flash(u, at("s6", "block")) * 0.6);
  if (id === "s7") {
    words(["YOUR MAT."], ORANGE, 470, 0.0, 1, 150, flash(u, 0.05));
    words(["YOUR EDGE."], ORANGE, 660, at("s7", "your", 2) - 0.05, 1, 150, flash(u, at("s7", "edge")));
    underline(760, 640, sm(at("s7", "edge"), at("s7", "edge") + 0.4, u), ORANGE);
  }
  if (id === "s8") {
    const c1 = (BRAND.cta || [])[0] || "DOWNLOAD", c2 = (BRAND.cta || [])[1] || "YOGAFLOW";
    const k = back(0.0, 0.35, u);
    x.save(); x.translate(CX, 560); x.scale(k, k);
    x.strokeStyle = VIOLET; x.lineWidth = 12; x.lineCap = "round"; x.beginPath(); x.arc(0, 0, 120, 0, Math.PI * 2); x.stroke();
    x.strokeStyle = GREEN; x.lineWidth = 10; x.beginPath(); x.arc(0, 0, 155, u * 2, u * 2 + 1.4); x.stroke();
    x.restore();
    person(CX - 40 * k, 560 + 85 * k, P.blk, 0.45 * Math.max(0.01, k), VIOLET);
    words([c1], WHITE, 850, 0.05, 1, 120);
    words([c2], VIOLET, 1030, at("s8", "yogaflow") - 0.05, 1, 150);
    if (BRAND.sub) tag(BRAND.sub, CX, 1170, GREEN, sm(at("s8", "link") - 0.1, at("s8", "link") + 0.2, u), 50);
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
window.__hf.buildReady["own-mat-chalk"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
