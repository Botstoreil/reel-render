// boat-pose (YogaFlow 48) - CHALKBOARD style (kit from pigeon-hip, YogaFlow 47). Teacher cue, not the NEVER format.
// BOAT POSE: students reach for straight legs, the back rounds and they sink onto the tailbone. Cue: bend the knees,
// shins level with the floor, lift the chest, hold the backs of the thighs; straighten the legs only if the back stays long.
// Side view, legs to the left, back to the right. Time only from hf-seek.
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
function pose(a, b, k) { const o = {}; for (const j in a) o[j] = [lerp(a[j][0], b[j][0], k), lerp(a[j][1], b[j][1], k)]; return o; }
const LEGS = { k: 1, f: 1, t: 1 }, ARMS = { e: 1, h: 1 };
// blend legs, torso and arms separately (legs straighten on one word, the back rounds on another)
function pose3(a, b, kL, kT, kA = kT) { const o = {}; for (const j in a) { const k = LEGS[j] ? kL : ARMS[j] ? kA : kT; o[j] = [lerp(a[j][0], b[j][0], k), lerp(a[j][1], b[j][1], k)]; } return o; }
function line2(A, B, c, k, w = 12) {
  if (k <= 0) return;
  x.save(); x.strokeStyle = c; x.lineWidth = w; x.lineCap = "round"; x.setLineDash([2, 26]);
  x.beginPath(); x.moveTo(A[0], A[1]); x.lineTo(lerp(A[0], B[0], cl(k)), lerp(A[1], B[1], cl(k))); x.stroke(); x.restore();
}
function floorLine(X0, X1, Y, a = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.strokeStyle = VIOLET; x.lineWidth = 8; x.lineCap = "round";
  x.beginPath(); x.moveTo(X0, Y + 3); x.lineTo(X1, Y); x.stroke();
  x.globalAlpha = a * 0.45; x.lineWidth = 6;
  x.beginPath(); x.moveTo(X0 + 10, Y + 34); x.lineTo(X1 - 10, Y + 32); x.stroke();
  x.restore();
}

// ---------- side view boat pose. Origin = floor under the hip, y up = negative. Legs to the left. ----------
// hip on the floor, bk = middle of the back (the curve passes through it), sh/head, k/f/t = knee, ankle, toes, e/h = arm.
const Q = {};
Q.sit = { head: [30, -490], sh: [20, -400], bk: [10, -220], hip: [0, -40], k: [-180, -240], f: [-300, -25], t: [-385, -22], e: [-40, -260], h: [-150, -220] };
Q.good = { head: [185, -480], sh: [150, -390], bk: [75, -215], hip: [0, -40], k: [-160, -300], f: [-430, -300], t: [-445, -360], e: [70, -250], h: [-80, -172] };
Q.bad = { head: [150, -405], sh: [200, -330], bk: [240, -150], hip: [30, -35], k: [-190, -230], f: [-410, -430], t: [-455, -470], e: [70, -330], h: [-90, -360] };
Q.sunk = { head: [195, -370], sh: [245, -295], bk: [280, -120], hip: [65, -25], k: [-155, -215], f: [-375, -405], t: [-420, -445], e: [110, -300], h: [-55, -330] };
Q.long = { head: [185, -480], sh: [150, -390], bk: [75, -215], hip: [0, -40], k: [-200, -265], f: [-400, -490], t: [-450, -525], e: [60, -240], h: [-100, -152] };
const lowBack = (J) => { const [hx, hy] = J("hip"), [bx, by] = J("bk"); return [lerp(hx, bx, 0.55), lerp(hy, by, 0.55)]; };
function boat(X, Y, p, s, color, o = {}) {
  const sh = o.shake || 0;
  const breathe = { head: 1, sh: 1, e: 0.5, h: 0.3 };
  const W2 = (j) => [X + p[j][0] * s + (LEGS[j] ? sh : 0), Y + p[j][1] * s - (breathe[j] || 0) * 5 * s * (0.5 + 0.5 * Math.sin(curU * 2.6)) + (LEGS[j] ? sh * 0.6 : 0)];
  const a = o.a ?? 1;
  if (a <= 0) return W2;
  x.save(); x.globalAlpha = a; x.lineCap = "round"; x.lineJoin = "round";
  const limb = (c, w, off, ...js) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); js.forEach((j, i) => { const [px, py] = W2(j); i ? x.lineTo(px + off, py - off) : x.moveTo(px + off, py - off); }); x.stroke(); };
  const lC = o.legs || color, tC = o.back || color, aC = o.arms || color;
  const [hx, hy] = W2("hip"), [bx, by] = W2("bk"), [sx, sy] = W2("sh");
  const qx = 2 * bx - (hx + sx) / 2, qy = 2 * by - (hy + sy) / 2;
  for (const off of [0, 5 * s]) {
    x.globalAlpha = a * (off ? 0.55 : 1);
    // far leg, a little behind
    x.save(); x.translate(16 * s, -8 * s); limb(mix(lC, "#24432f", 0.35), 22 * s, off, "hip", "k", "f", "t"); x.restore();
    x.strokeStyle = tC; x.lineWidth = 32 * s;
    x.beginPath(); x.moveTo(hx + off, hy - off); x.quadraticCurveTo(qx + off, qy - off, sx + off, sy - off); x.stroke();
    limb(lC, 26 * s, off, "hip", "k", "f");
    limb(lC, 18 * s, off, "f", "t");
    limb(aC, 22 * s, off, "sh", "e", "h");
  }
  x.globalAlpha = a;
  const [hdx, hdy] = W2("head");
  x.strokeStyle = tC; x.lineWidth = 14 * s; x.beginPath(); x.arc(hdx, hdy, 42 * s, 0, Math.PI * 2); x.stroke();
  x.globalAlpha = a * 0.5; x.beginPath(); x.arc(hdx - 4 * s, hdy - 3 * s, 40 * s, Math.PI * 0.9, Math.PI * 2.2); x.stroke();
  x.restore();
  return W2;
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
  x.save(); x.translate(CX, 900); x.scale(z, z); x.translate(-CX, -900);

  const FY = 1110, PX = 560, SC = 0.82;   // floor high enough that every tag clears the caption pills (1240+)
  const shk = (k) => k * 5 * Math.sin(u * 47) + k * 3 * Math.sin(u * 71);
  if (id === "s1") {
    // sits, then lifts into boat with straight legs and a rounded back; the lower back is circled
    const Up = on("s1", "boat", u, 0.05, 0.9), Bk = on("s1", "back", u, 0.05, 0.3);
    floorLine(110, 980, FY, 1);
    const J = boat(PX, FY, pose(Q.sit, Q.bad, Up), SC, VIOLET, { back: Bk > 0.5 ? RED : VIOLET });
    const [lx, ly] = lowBack(J);
    tag("BOAT POSE", 260, 610, VIOLET, on("s1", "boat", u, 0.05, 0.2), 44);
    ring(lx, ly, 62 + 4 * Math.sin(u * 8), RED, Bk, 9);
    tag("LOWER BACK", 800, FY + 95, RED, Bk, 42);
  }
  if (id === "s2") {
    // reaching for straight legs: the legs straighten, then the back rounds
    const Ls = on("s2", "straight", u, 0.05, 0.6), Rd = on("s2", "rounds", u, 0.05, 0.5);
    floorLine(110, 980, FY, 1);
    const J = boat(PX, FY, pose3(Q.good, Q.bad, Ls, Rd, Ls), SC, VIOLET, { legs: Ls > 0.5 ? RED : VIOLET, back: Rd > 0.5 ? RED : VIOLET });
    const [hx, hy] = J("h"), [tx, ty] = J("t"), [lx, ly] = lowBack(J);
    arrow(hx - 10, hy - 30, lerp(hx, tx, 0.75), lerp(hy, ty, 0.75) - 30, RED, on("s2", "reach", u, 0.05, 0.5), 12);
    tag("STRAIGHT LEGS", 260, 610, RED, Ls, 42);
    ring(lx, ly, 62 + 4 * Math.sin(u * 8), RED, Rd, 9);
    tag("ROUNDED BACK", 800, FY + 95, RED, Rd, 42);
  }
  if (id === "s3") {
    // sinks back onto the tailbone; the low back strains, the legs shake
    const Sk = on("s3", "sink", u, 0.05, 0.7), St = on("s3", "strain", u, 0.05, 0.3);
    floorLine(110, 980, FY, 1);
    const J = boat(PX, FY, pose(Q.bad, Q.sunk, Sk), SC, VIOLET, { legs: RED, back: RED, shake: shk(on("s3", "low", u, 0.05, 0.3) * 0.8) });
    const [hx, hy] = J("hip"), [lx, ly] = lowBack(J);
    ring(hx, hy - 10, 50, RED, on("s3", "tailbone", u, 0.05, 0.3), 9);
    tag("TAILBONE", hx - 60, FY + 95, RED, on("s3", "tailbone", u, 0.05, 0.2), 42);
    arrow(hx - 40, hy - 150, hx + 60, hy - 60, RED, on("s3", "sink", u, 0.05, 0.4), 12);
    strain(lx, ly, St, u, 50);
    tag("LOW BACK", 260, 610, RED, on("s3", "low", u, 0.05, 0.2), 42);
    cross(860, 640, 46, sm(at("s3", "strain") + 0.2, at("s3", "strain") + 0.6, u));
  }
  if (id === "s4") {
    // the knees bend, the shins come level with the floor
    const Bn = on("s4", "bend", u, 0.05, 0.6), Lv = on("s4", "level", u, 0.05, 0.5);
    floorLine(110, 980, FY, 1);
    const J = boat(PX, FY, pose3(Q.bad, Q.good, Bn, 0.25 * Bn, Bn), SC, VIOLET, { legs: Bn > 0.5 ? GREEN : RED, back: RED });
    const [kx, ky] = J("k"), [fx, fy] = J("f");
    ring(kx, ky, 54, GREEN, on("s4", "knees", u, 0.05, 0.3), 9);
    line2([kx + 60, ky + 40], [fx - 90, fy + 40], GREEN, Lv, 10);
    line2([kx + 60, FY - 20], [fx - 90, FY - 20], GREEN, on("s4", "floor", u, 0.05, 0.5), 10);
    tag("SHINS LEVEL", 300, 700, GREEN, Lv, 42);
    tag("BEND THE KNEES", 760, FY + 95, GREEN, on("s4", "bend", u, 0.05, 0.2), 40);
  }
  if (id === "s5") {
    // the chest lifts (the back gets long), the hands hold the backs of the thighs
    const Lf = on("s5", "lift", u, 0.05, 0.6), Hd = on("s5", "hold", u, 0.05, 0.6);
    floorLine(110, 980, FY, 1);
    const from = pose3(Q.bad, Q.good, 1, 0.25, 1);
    const J = boat(PX, FY, pose3(from, Q.good, 1, Lf, 1), SC, GREEN, { back: Lf > 0.5 ? GREEN : RED });
    const [sx, sy] = J("sh"), [hx, hy] = J("h");
    arrow(sx + 90, sy + 80, sx + 90, sy - 90, GREEN, Lf, 12);
    tag("CHEST UP", 820, 660, GREEN, on("s5", "chest", u, 0.05, 0.2), 42);
    ring(hx, hy, 50, GREEN, Hd, 9);
    tag("HOLD THE THIGHS", 300, 610, GREEN, on("s5", "thighs", u, 0.05, 0.2), 40);
    check(800, FY + 60, 0.5, sm(at("s5", "thighs") + 0.1, at("s5", "thighs") + 0.4, u));
  }
  if (id === "s6") {
    // the legs straighten only while the back stays long
    const Sg = on("s6", "straighten", u, 0.05, 0.9), Lg = on("s6", "long", u, 0.05, 0.4);
    floorLine(110, 980, FY, 1);
    const J = boat(PX, FY, pose(Q.good, Q.long, Sg), SC, GREEN);
    const [hx, hy] = J("hip"), [sx, sy] = J("sh");
    line2([lerp(hx, sx, -0.1) + 70, lerp(hy, sy, -0.1)], [lerp(hx, sx, 1.15) + 70, lerp(hy, sy, 1.15)], GREEN, Lg, 10);
    tag("ONLY IF", 300, 610, VIOLET, on("s6", "only", u, 0.05, 0.2), 44);
    tag("BACK STAYS LONG", 760, FY + 95, GREEN, on("s6", "back", u, 0.05, 0.2), 38);
    check(860, 640, 0.5, sm(at("s6", "long"), at("s6", "long") + 0.3, u));
  }
  if (id === "s7") {
    const s = 0.42, X = CX + 60, Y = 1200;
    boat(X, Y, Q.good, s, GREEN, { a: 0.85 });
  }
  x.restore();

  if (id === "s1") { words(["BOAT POSE?", "WATCH THE LOW BACK"], RED, 335, 0.0, 1, 150, Math.max(flash(u, 0.05), flash(u, at("s1", "watch")))); underline(495, 760, sm(0.4, 0.9, u), RED); }
  if (id === "s2") words(["STRAIGHT LEGS,", "ROUND BACK"], RED, 340, 0.0, 1, 150, flash(u, at("s2", "rounds")) * 0.6);
  if (id === "s3") words(["THE LOW BACK", "TAKES THE STRAIN"], RED, 340, 0.0, 1, 150, flash(u, at("s3", "strain")) * 0.6);
  if (id === "s4") words(["BEND", "THE KNEES"], GREEN, 340, 0.0, 1, 150, flash(u, at("s4", "bend")) * 0.6);
  if (id === "s5") words(["LIFT THE CHEST.", "HOLD THE THIGHS."], GREEN, 340, 0.0, 1, 150, flash(u, at("s5", "lift")) * 0.6);
  if (id === "s6") words(["STRAIGHTEN ONLY IF", "THE BACK STAYS LONG"], GREEN, 340, 0.0, 1, 150, flash(u, at("s6", "long")) * 0.6);
  if (id === "s7") {
    words(["LONG BACK FIRST."], ORANGE, 520, 0.0, 1, 150, flash(u, 0.05));
    words(["STRAIGHT LEGS LATER."], ORANGE, 720, at("s7", "straight") - 0.05, 1, 150, flash(u, at("s7", "later")));
    underline(830, 700, sm(at("s7", "later"), at("s7", "later") + 0.4, u), ORANGE);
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
window.__hf.buildReady["boat-pose-chalk"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
