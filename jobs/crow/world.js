// crow (YogaFlow 46) - CHALKBOARD style (kit from camel, YogaFlow 45).
// NEVER DIVE INTO CROW: throwing the weight forward, elbows flare, arms give way, you tip onto your face.
// Right way: pillow in front, hands shoulder width, knees high on the upper arms, look forward, one foot then the other.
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
  const b = boardC.getContext("2d"), r = rng(46);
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
  X = Math.min(X, 930 - w / 2); X = Math.max(X, 70 + w / 2);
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
// a puffy pillow on the floor (bottom at Y), drops in from above with k
function pillow(X, Y, k, c = GREEN, s = 1) {
  if (k <= 0) return;
  const w = 210 * s, h = 70 * s, dy = (1 - back(0, 1, k)) * -260;
  x.save(); x.globalAlpha = cl(k * 2); x.strokeStyle = c; x.lineWidth = 10; x.lineJoin = "round";
  x.translate(X, Y - h / 2 + dy);
  x.beginPath();
  x.moveTo(-w / 2, 0); x.quadraticCurveTo(-w / 2 - 6, -h / 2, -w / 2 + 18, -h / 2);
  x.quadraticCurveTo(0, -h / 2 - 16, w / 2 - 18, -h / 2); x.quadraticCurveTo(w / 2 + 6, -h / 2, w / 2, 0);
  x.quadraticCurveTo(w / 2 + 6, h / 2, w / 2 - 18, h / 2); x.quadraticCurveTo(0, h / 2 + 10, -w / 2 + 18, h / 2);
  x.quadraticCurveTo(-w / 2 - 6, h / 2, -w / 2, 0); x.stroke();
  x.globalAlpha = cl(k * 2) * 0.5; x.lineWidth = 6; x.beginPath(); x.moveTo(-w / 2 + 40, -4); x.quadraticCurveTo(0, 8, w / 2 - 40, -4); x.stroke();
  x.restore();
}

// ---------- side-view chalk person (faces left). Joints in units, origin on the floor under the hands area, y up = negative. ----------
// Proportions from the kneeling chalk figure: thigh ~120-140, shin ~140-170, torso ~150-200, neck+head ~90, arm 2 x ~110.
// mk() doubles the near limbs into the far ones (a little behind), f2 can be set on its own (one foot lifts first).
const mkP = (p) => ({ ...p, k1: p.k, f1: p.f, e1: p.e, h1: p.h, k2: [p.k[0] + 12, p.k[1] + 2], f2: p.f2 || [p.f[0] + 14, p.f[1]], e2: [p.e[0] + 14, p.e[1]], h2: [p.h[0] + 16, p.h[1]] });
const POSE = {
  // squat at the front of the mat, hands on the floor, feet flat
  squat: mkP({ head: [-185, -292], sh: [-110, -238], bk: [-10, -206], hip: [70, -142], k: [-50, -172], f: [20, -8], e: [-112, -122], h: [-132, 0], fc: [-1, 0.25] }),
  // up on the toes, knees placed high on the upper arms, hips lifted
  tiptoe: mkP({ head: [-206, -252], sh: [-130, -212], bk: [-50, -238], hip: [30, -238], k: [-96, -162], f: [14, -8], e: [-102, -112], h: [-122, 0], fc: [-1, 0.1] }),
  // crow: both feet off the floor, tucked behind, weight balanced over the hands
  crow: mkP({ head: [-214, -250], sh: [-136, -214], bk: [-60, -256], hip: [10, -272], k: [-96, -166], f: [-8, -250], e: [-102, -114], h: [-122, 0], fc: [-1, 0.1] }),
  // weight thrown forward: shoulders far past the wrists, head dropping
  fwd: mkP({ head: [-262, -196], sh: [-178, -188], bk: [-92, -240], hip: [-22, -282], k: [-116, -164], f: [-34, -262], e: [-110, -96], h: [-122, 0], fc: [-1, 0.45] }),
  // arms give way: elbows bend deep and out behind, chest and head sink toward the mat
  sag: mkP({ head: [-252, -118], sh: [-170, -146], bk: [-92, -204], hip: [-14, -256], k: [-112, -150], f: [42, -268], e: [-70, -74], h: [-122, 0], fc: [-0.8, 0.6] }),
  // tipped over: face on the mat, hips and legs flipped up over the head
  plant: mkP({ head: [-252, -44], sh: [-172, -88], bk: [-110, -172], hip: [-62, -262], k: [-24, -336], f: [62, -392], e: [-80, -60], h: [-122, 0], fc: [-0.2, 1] }),
};
const LP = (A, B, k) => { const o = {}; for (const j in A) o[j] = [lerp(A[j][0], B[j][0], k), lerp(A[j][1], B[j][1], k)]; return o; };
function fig(X, Y, s, color, P, a = 1) {
  const W2 = (j) => [X + P[j][0] * s, Y + P[j][1] * s];
  const dim = mix(color, BG, 0.3);
  x.save(); x.globalAlpha = a; x.lineCap = "round"; x.lineJoin = "round";
  const limb = (c, w, ...js) => { x.strokeStyle = c; x.lineWidth = w * s; x.beginPath(); js.forEach((j, i) => { const [px, py] = W2(j); i ? x.lineTo(px, py) : x.moveTo(px, py); }); x.stroke(); };
  const foot = (f, c) => { const [fx, fy] = W2(f); const ground = P[f][1] > -40; x.strokeStyle = c; x.lineWidth = 18 * s; x.beginPath(); x.moveTo(fx, fy); ground ? x.lineTo(fx - 40 * s, fy + 2 * s) : x.lineTo(fx + 34 * s, fy - 14 * s); x.stroke(); };
  const hand = (h, c) => { const [hx, hy] = W2(h); x.strokeStyle = c; x.lineWidth = 16 * s; x.beginPath(); x.moveTo(hx + 6 * s, hy); x.lineTo(hx - 40 * s, hy + 2 * s); x.stroke(); };
  limb(dim, 22, "hip", "k2", "f2"); foot("f2", dim);
  limb(dim, 20, "sh", "e2", "h2"); hand("h2", dim);
  { // torso: hip -> sh, bent through bk
    const [ax, ay] = W2("hip"), [bx, by] = W2("bk"), [cx2, cy2] = W2("sh");
    const qx = 2 * bx - (ax + cx2) / 2, qy = 2 * by - (ay + cy2) / 2;
    x.strokeStyle = color; x.lineWidth = 30 * s; x.beginPath(); x.moveTo(ax, ay); x.quadraticCurveTo(qx, qy, cx2, cy2); x.stroke();
  }
  const [sx, sy] = W2("sh"), [hx, hy] = W2("head"), R = 42 * s, dx = hx - sx, dy = hy - sy, L = Math.hypot(dx, dy) || 1;
  x.strokeStyle = color; x.lineWidth = 22 * s; x.beginPath(); x.moveTo(sx, sy); x.lineTo(hx - (dx / L) * R, hy - (dy / L) * R); x.stroke();
  limb(color, 24, "hip", "k1", "f1"); foot("f1", color);
  limb(color, 22, "sh", "e1", "h1"); hand("h1", color);
  x.lineWidth = 14 * s; x.beginPath(); x.arc(hx, hy, R, 0, Math.PI * 2); x.stroke();
  if (P.fc) { // nose + eye: which way the face points
    const fl = Math.hypot(P.fc[0], P.fc[1]) || 1, ux = P.fc[0] / fl, uy = P.fc[1] / fl, px = -uy, py = ux; // p = toward the forehead (face left -> up)
    const bx = hx + ux * R, by = hy + uy * R;
    x.lineWidth = 11 * s; x.beginPath();
    x.moveTo(bx + px * 14 * s, by + py * 14 * s); x.lineTo(bx + ux * 22 * s - px * 4 * s, by + uy * 22 * s - py * 4 * s); x.lineTo(bx - px * 6 * s, by - py * 6 * s); x.stroke();
    x.fillStyle = color; x.beginPath(); x.arc(hx + ux * R * 0.45 + px * R * 0.32, hy + uy * R * 0.45 + py * R * 0.32, 7 * s, 0, Math.PI * 2); x.fill();
  }
  x.restore();
  return { W2, head: [hx, hy], hip: W2("hip"), knee: W2("k1"), elbow: W2("e1"), hand: W2("h1"), sh: [sx, sy], f1: W2("f1"), f2: W2("f2") };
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

  const FY = 1150, SC = 1.45, PX = 670; // floor above the caption pill (~1265-1320); hands at PX - 122*SC
  const PILX = PX - 310 * SC, TY = 600; // pillow in front of the head; tags above the figure, under the title
  if (id === "s1") {
    // squat -> crow on "crow", then throws the weight forward on "throw" (turns red)
    const Cr = sm(0.0, 0.4, u);
    const Fw = sm(at("s1", "throw") - 0.05, at("s1", "forward") + 0.2, u);
    mat(CX, FY, 860, 1);
    const B = fig(PX, FY, SC, Fw > 0.3 ? RED : VIOLET, LP(LP(POSE.squat, POSE.crow, Cr), POSE.fwd, Fw));
    tag("CROW POSE", 700, TY, VIOLET, sm(0.05, 0.3, u) * (1 - Fw), 46);
    const [hx, hy] = B.hip;
    arrow(hx + 40, hy - 70, hx - 230, hy - 70, RED, on("s1", "weight", u, 0.1, 0.3), 13);
    tag("ALL WEIGHT FORWARD", 560, TY, RED, on("s1", "weight", u, 0.05, 0.25), 44);
  }
  if (id === "s2") {
    // elbows flare out behind, the arms give way: chest and head sink
    mat(CX, FY, 860, 1);
    const Gv = sm(at("s2", "give") - 0.15, at("s2", "way") + 0.2, u);
    const B = fig(PX, FY, SC, RED, LP(POSE.fwd, POSE.sag, Gv));
    const [ex, ey] = B.elbow;
    const El = on("s2", "elbows", u, 0.05, 0.3);
    ring(ex, ey, 54, RED, El, 8);
    arrow(ex + 20, ey - 10, ex + 120, ey - 30, RED, on("s2", "flare", u, 0.05, 0.3), 11);
    tag("ELBOWS OUT", 700, TY, RED, El * (1 - Gv), 46);
    strain(ex, ey, 80, Gv, u);
    tag("ARMS GIVE WAY", 560, TY, RED, Gv, 46);
  }
  if (id === "s3") {
    // tip over: face hits the mat, legs flip up
    mat(CX, FY, 860, 1);
    const Tp = sm(at("s3", "tip") - 0.05, at("s3", "land") + 0.05, u);
    const B = fig(PX, FY, SC, RED, LP(POSE.sag, POSE.plant, Tp));
    const [hx, hy] = B.head;
    const Ld = on("s3", "land", u, 0.0, 0.25);
    strain(hx - 10, hy + 20, 110, Ld, u);
    arrow(PX + 150, FY - 560, PX - 90, FY - 420, RED, on("s3", "tip", u, 0.05, 0.35), 12);
    tag("FACE PLANT", 300, TY + 60, RED, on("s3", "face", u, 0.1, 0.25), 52);
  }
  if (id === "s4") {
    // green: back to a squat, a pillow drops onto the mat in front
    const Up = sm(0.0, 0.45, u);
    mat(CX, FY, 860, 1, GREEN);
    fig(PX, FY, SC, Up > 0.3 ? GREEN : RED, LP(POSE.plant, POSE.squat, Up));
    const Pl = sm(at("s4", "pillow") - 0.1, at("s4", "pillow") + 0.45, u);
    pillow(PILX, FY, Pl, GREEN, 1.25);
    tag("PILLOW", PILX + 40, 900, GREEN, on("s4", "pillow", u, 0.0, 0.3) * (1 - on("s4", "front", u, 0.0, 0.2)), 50);
    tag("IN FRONT", PILX + 40, 900, GREEN, on("s4", "front", u, 0.0, 0.2), 50);
  }
  if (id === "s5") {
    // hands shoulder width (ring), knees high on the upper arms (squat -> tiptoe), look forward (gaze arrow)
    mat(CX, FY, 860, 1, GREEN);
    pillow(PILX, FY, 1, GREEN, 1.25);
    const Kn = sm(at("s5", "knees") - 0.1, at("s5", "arms") + 0.1, u);
    const B = fig(PX, FY, SC, GREEN, LP(POSE.squat, POSE.tiptoe, Kn));
    const [hx, hy] = B.hand;
    const Hd = on("s5", "hands", u, 0.05, 0.25), Kk = on("s5", "knees", u, 0.05, 0.3), Lk = on("s5", "look", u, 0.05, 0.3);
    ring(hx - 10, hy - 10, 50, GREEN, Hd * (1 - Kk), 8);
    tag("SHOULDER WIDTH", 560, TY, GREEN, Hd * (1 - Kk), 44);
    const [kx, ky] = B.knee;
    ring(kx, ky, 50, GREEN, Kk * (1 - Lk), 8);
    tag("KNEES ON ARMS", 560, TY, GREEN, Kk * (1 - Lk), 44);
    const [gx, gy] = B.head;
    arrow(gx - 70, gy, gx - 260, gy + 30, GREEN, Lk, 12);
    tag("LOOK FORWARD", 560, TY, GREEN, Lk, 44);
  }
  if (id === "s6") {
    // one foot lifts, then the other (crow); "wobbly?" sways, "step back down" -> tiptoe
    mat(CX, FY, 860, 1, GREEN);
    pillow(PILX, FY, 1, GREEN, 1.25);
    const L1 = sm(at("s6", "lift") - 0.05, at("s6", "foot") + 0.15, u);
    const L2 = sm(at("s6", "other") - 0.25, at("s6", "other") + 0.2, u);
    const Sd = sm(at("s6", "step") - 0.05, at("s6", "down") + 0.2, u);
    const wob = on("s6", "wobbly", u, 0.05, 0.2) * (1 - Sd);
    const kb = (L1 + L2) / 2 * (1 - Sd);
    const P = LP(POSE.tiptoe, POSE.crow, kb);
    P.f2 = [lerp(POSE.tiptoe.f2[0], POSE.crow.f2[0], L1 * (1 - Sd)), lerp(POSE.tiptoe.f2[1], POSE.crow.f2[1], L1 * (1 - Sd))];
    P.f1 = [lerp(POSE.tiptoe.f1[0], POSE.crow.f1[0], L2 * (1 - Sd)), lerp(POSE.tiptoe.f1[1], POSE.crow.f1[1], L2 * (1 - Sd))];
    const sway = 14 * wob * Math.sin(u * 16);
    for (const j of ["head", "sh", "bk", "hip"]) P[j] = [P[j][0] + sway, P[j][1]];
    fig(PX, FY, SC, GREEN, P);
    tag("ONE FOOT...", 560, TY, GREEN, on("s6", "lift", u, 0.05, 0.25) * (1 - on("s6", "other", u, 0.1, 0.2)), 48);
    tag("...THEN THE OTHER", 560, TY, GREEN, on("s6", "other", u, 0.1, 0.2) * (1 - on("s6", "wobbly", u, 0.05, 0.2)), 48);
    tag("WOBBLY? STEP DOWN", 560, TY, GREEN, on("s6", "wobbly", u, 0.05, 0.2), 46);
  }
  if (id === "s7") {
    mat(CX, 1200, 600, 0.7, GREEN);
    pillow(CX - 260, 1200, 1, GREEN, 0.7);
    x.save(); x.globalAlpha = 0.85; fig(CX + 60, 1200, 0.75, GREEN, POSE.crow); x.restore();
  }
  x.restore();

  if (id === "s1") { words(["NEVER DIVE", "INTO CROW"], RED, 330, 0.0, 1, 150, Math.max(flash(u, 0.05), flash(u, at("s1", "throw")))); underline(490, 640, sm(0.4, 0.9, u), RED); }
  if (id === "s2") words(["ARMS", "GIVE WAY"], RED, 330, 0.0, 1, 150, flash(u, at("s2", "give")) * 0.6);
  if (id === "s3") words(["FACE", "FIRST"], RED, 330, 0.0, 1, 150, flash(u, at("s3", "land")) * 0.6);
  if (id === "s4") words(["PILLOW", "IN FRONT"], GREEN, 330, 0.0, 1, 150, flash(u, at("s4", "pillow")) * 0.6);
  if (id === "s5") words(["SET UP", "FIRST"], GREEN, 330, 0.0, 1, 150, flash(u, at("s5", "knees")) * 0.6);
  if (id === "s6") words(["ONE FOOT", "AT A TIME"], GREEN, 330, 0.0, 1, 150, flash(u, at("s6", "other")) * 0.6);
  if (id === "s7") {
    words(["LEAN SLOWLY"], ORANGE, 590, 0.0, 1, 150, flash(u, 0.05));
    words(["LAND SOFT"], ORANGE, 760, at("s7", "land") - 0.05, 1, 150, flash(u, at("s7", "land")));
    underline(830, 640, sm(at("s7", "land"), at("s7", "land") + 0.4, u), ORANGE);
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
window.__hf.buildReady["crow-chalk"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
