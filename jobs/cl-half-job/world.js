// Clearlink reel engine. One file for every Clearlink reel; the story lives in cfg.js (per line: scene, title,
// tags, state ramps, props, camera). Scenes: chain (drivetrain macro), wheel (rim + brake disc), visor (helmet
// profile, view through the visor), helmet (looking into the liner), kit (product shot). Products are the Blender
// renders in assets/img. Time only from hf-seek.
import CFG from "./cfg.js";
const { S, W, LEAD, BRAND = {} } = window.__EV;
const IDS = Object.keys(S);
const at = (id, word, n = 1) => {
  const k = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
  const hits = W[id].words.filter((w) => k(w.text).startsWith(k(word)));
  if (!hits[n - 1]) throw new Error(`no word ${id}/${word}#${n}`);
  return hits[n - 1].start;
};
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const sm = (a, b, v) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const back = (a, b, v) => { const t = cl((v - a) / (b - a)); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const flash = (u, T) => Math.max(0, 1 - Math.abs(u - T) / 0.25);
const lerp = (a, b, k) => a + (b - a) * k;
const rnd = (i) => { const v = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return v - Math.floor(v); };
const sceneOf = (t) => { let id = IDS[0]; for (const k of IDS) if (t >= S[k][0]) id = k; return { id, u: t - S[id][0] - LEAD, d: S[id][1] }; };

const IMG = {}, META = {};
const loadImg = (k) => new Promise((ok) => { const i = new Image(); i.onload = () => { IMG[k] = i; ok(); }; i.onerror = () => ok(); i.src = `assets/img/${k}.png`; });
const READY = fetch("assets/img/meta.json").then((r) => r.json()).then((m) => { Object.assign(META, m); return Promise.all(["clean", "wax", "brush", "kit", "full", "shot", "lid"].map(loadImg)); });
// draw an image so that its anchor (normalized [ax, ay]) sits at screen (X, Y), h px tall, rotated by ang
function pic(k, X, Y, anchor, h, ang = 0, a = 1) {
  const im = IMG[k]; if (!im || a <= 0) return;
  const w = (h * im.width) / im.height;
  x.save(); x.globalAlpha = a; x.translate(X, Y); x.rotate(ang);
  x.shadowColor = "rgba(0,0,0,0.55)"; x.shadowBlur = 40; x.shadowOffsetY = 18;
  x.drawImage(im, -anchor[0] * w, -anchor[1] * h, w, h); x.restore();
}
const cv = document.getElementById("world");
const x = cv.getContext("2d");
const RED = "#ff4d5e", GREEN = "#3dffa0", VIOLET = "#a98bff", ORANGE = "#ffa733", WHITE = "#f2f6ff", INK = "#0d0718", CYAN = "#5ff3ff", BLUE = "#6fb8ff";
const CX = 510;
const FONT = (px) => `900 ${px}px Inter, Arial, sans-serif`;
const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
function mix(a, b, k) { const A = hx(a), B = hx(b); return "#" + A.map((v, i) => Math.round(lerp(v, B[i], cl(k))).toString(16).padStart(2, "0")).join(""); }

// ---------- crisp text (screen space) ----------
let curU = 0;
function words(lines, color, cy, t0, a = 1, maxPx = 150, flashK = 0) {
  if (a <= 0) return;
  x.save(); x.textAlign = "center"; x.textBaseline = "middle"; x.lineJoin = "round";
  const sizes = lines.map((L) => { x.font = FONT(100); return Math.min(maxPx, (830 / x.measureText(L).width) * 100); });
  const tot = sizes.reduce((s, q) => s + q * 1.06, 0);
  let y = cy - tot / 2, wi = 0;
  lines.forEach((L, li) => {
    const px = sizes[li]; x.font = FONT(px);
    const parts = L.split(" "), sp = x.measureText(" ").width;
    const ws = parts.map((q) => x.measureText(q).width), full = ws.reduce((s, w) => s + w, 0) + sp * (parts.length - 1);
    let X = CX - full / 2; const Y = y + px * 0.53;
    parts.forEach((q, i) => {
      const s0 = t0 + wi * 0.07, kk = back(s0, s0 + 0.3, curU), o = sm(s0, s0 + 0.1, curU), st = 0.5 + 0.5 * kk;
      x.save(); x.translate(X + ws[i] / 2, Y + (1 - kk) * 30); x.scale(st, st); x.globalAlpha = a * o;
      x.lineWidth = Math.max(12, px * 0.16); x.strokeStyle = INK; x.strokeText(q, 0, 0);
      x.fillStyle = "#2a0f3e"; x.fillText(q, 7, 7); x.strokeText(q, 0, 0);
      x.fillStyle = flashK > 0.05 ? mix(color, WHITE, flashK * 0.6) : color; x.fillText(q, 0, 0);
      x.restore();
      X += ws[i] + sp; wi++;
    });
    y += px * 1.06;
  });
  x.restore();
}
function tag(txt, X, Y, color, a, px = 50) {
  if (a <= 0) return;
  x.save(); x.font = FONT(px);
  const w = x.measureText(txt).width + 56, h = px * 1.6, s = 0.7 + 0.3 * back(0, 1, a);
  X = cl(X, 80 + w / 2, 925 - w / 2); Y = cl(Y, 560, 1180);
  x.translate(X, Y); x.scale(s, s); x.globalAlpha = Math.min(1, a * 1.5);
  x.fillStyle = "rgba(13,7,24,0.94)"; x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, 18); x.fill();
  x.strokeStyle = color; x.lineWidth = 6; x.stroke();
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = color; x.fillText(txt, 0, 3);
  x.restore();
}
function stamp(kind, X, Y, s, c) {
  if (s <= 0) return;
  x.save(); x.translate(X, Y); x.scale(s, s);
  x.fillStyle = INK; x.beginPath(); x.arc(0, 0, 84, 0, Math.PI * 2); x.fill();
  x.strokeStyle = c; x.lineWidth = 12; x.beginPath(); x.arc(0, 0, 70, 0, Math.PI * 2); x.stroke();
  x.lineWidth = 22; x.lineCap = "round"; x.beginPath();
  if (kind === "x") { x.moveTo(-30, -30); x.lineTo(30, 30); x.moveTo(30, -30); x.lineTo(-30, 30); } else { x.moveTo(-34, 4); x.lineTo(-10, 28); x.lineTo(36, -24); }
  x.stroke(); x.restore();
}

// ---------- drivetrain geometry (world units, y down) ----------
const NR = 40, NF = 15, PITCH = 28.3;
const R = (NR * PITCH) / (2 * Math.PI), r = (NF * PITCH) / (2 * Math.PI), D = 560;   // rear at (0,0), front at (D,0)
const B = Math.asin((R - r) / D), STR = D * Math.cos(B);
const segs = [STR, r * (Math.PI - 2 * B), STR, R * (Math.PI + 2 * B)];
const LEN = segs.reduce((a, b) => a + b, 0);
const NL = Math.round(LEN / PITCH), P = LEN / NL;
const topA = [R * Math.sin(B), -R * Math.cos(B)], topB = [D + r * Math.sin(B), -r * Math.cos(B)];
const botB = [D + r * Math.sin(B), r * Math.cos(B)], botA = [R * Math.sin(B), R * Math.cos(B)];
function onLoop(s, sag) {
  s = ((s % LEN) + LEN) % LEN;
  if (s < segs[0]) { const k = s / segs[0]; return [lerp(topA[0], topB[0], k), lerp(topA[1], topB[1], k)]; }
  s -= segs[0];
  if (s < segs[1]) { const a = -Math.PI / 2 + B + s / r; return [D + r * Math.cos(a), r * Math.sin(a)]; }
  s -= segs[1];
  if (s < segs[2]) { const k = s / segs[2]; return [lerp(botB[0], botA[0], k), lerp(botB[1], botA[1], k) + sag * Math.sin(Math.PI * k)]; }
  s -= segs[2];
  const a = Math.PI / 2 - B + s / R; return [R * Math.cos(a), R * Math.sin(a)];
}

// sprocket: centre, radius (pitch line), teeth, angle, wear (0..1 hooked teeth), metal tone
function sprocket(cx, cy, RR, N, ang, wear, tone, holes) {
  x.save(); x.translate(cx, cy); x.rotate(ang);
  const g = x.createRadialGradient(-RR * 0.3, -RR * 0.3, RR * 0.1, 0, 0, RR * 1.1);
  g.addColorStop(0, mix(tone, WHITE, 0.35)); g.addColorStop(0.6, tone); g.addColorStop(1, mix(tone, INK, 0.55));
  x.fillStyle = g; x.beginPath();
  for (let i = 0; i < N; i++) {
    const a0 = (i / N) * Math.PI * 2, da = (Math.PI * 2) / N, hook = wear * da * 0.45;
    const root = RR - 9, tip = RR + 11 - wear * 4;
    x.lineTo(Math.cos(a0) * root, Math.sin(a0) * root);
    x.lineTo(Math.cos(a0 + da * 0.25) * root, Math.sin(a0 + da * 0.25) * root);
    x.lineTo(Math.cos(a0 + da * (0.42 - 0.12 * wear) - hook) * tip, Math.sin(a0 + da * (0.42 - 0.12 * wear) - hook) * tip);
    x.lineTo(Math.cos(a0 + da * (0.58 - 0.02 * wear) - hook * 1.3) * tip, Math.sin(a0 + da * (0.58 - 0.02 * wear) - hook * 1.3) * tip);
    x.lineTo(Math.cos(a0 + da * 0.75) * root, Math.sin(a0 + da * 0.75) * root);
  }
  x.closePath(); x.fill();
  x.strokeStyle = mix(tone, INK, 0.6); x.lineWidth = 3; x.stroke();
  if (holes) for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    x.fillStyle = "#120a22"; x.beginPath(); x.ellipse(Math.cos(a) * RR * 0.55, Math.sin(a) * RR * 0.55, RR * 0.17, RR * 0.11, a, 0, Math.PI * 2); x.fill();
  }
  x.fillStyle = mix(tone, INK, 0.4); x.beginPath(); x.arc(0, 0, RR * 0.26, 0, Math.PI * 2); x.fill();
  x.fillStyle = mix(tone, WHITE, 0.2);
  for (let i = 0; i < (holes ? 5 : 0); i++) { const a = (i / 5) * Math.PI * 2; x.beginPath(); x.arc(Math.cos(a) * RR * 0.34, Math.sin(a) * RR * 0.34, 7, 0, Math.PI * 2); x.fill(); }
  x.fillStyle = "#1a1030"; x.beginPath(); x.arc(0, 0, RR * 0.12, 0, Math.PI * 2); x.fill();
  x.restore();
}

// chain: offset along the loop, sag of the lower run, rust 0..1, shine 0..1 (lubed), grime 0..1
function chain(off, sag, rust, shine, t) {
  const pts = [];
  for (let i = 0; i <= NL; i++) pts.push(onLoop(i * P + off, sag));
  const plate = (i, outer) => {
    const [a, b] = [pts[i], pts[i + 1]], ang = Math.atan2(b[1] - a[1], b[0] - a[0]), len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const ri = rnd(i * 7 + (outer ? 3 : 0)), base = outer ? "#a8b1c4" : "#7d8699";
    const c = mix(base, ri > 0.5 ? "#a4512a" : "#7a3a1e", rust * (0.6 + 0.4 * ri));
    x.save(); x.translate(a[0], a[1]); x.rotate(ang);
    const hgt = outer ? 25 : 20;
    const gr = x.createLinearGradient(0, -hgt / 2, 0, hgt / 2);
    gr.addColorStop(0, mix(c, WHITE, 0.25 + 0.35 * shine)); gr.addColorStop(0.5, c); gr.addColorStop(1, mix(c, INK, 0.5));
    x.fillStyle = gr; x.beginPath(); x.roundRect(-hgt / 2, -hgt / 2, len + hgt, hgt, hgt / 2); x.fill();
    if (outer) { x.fillStyle = mix(c, INK, 0.35); x.beginPath(); x.roundRect(len * 0.3, -3, len * 0.4, 6, 3); x.fill(); }
    if (rust > 0.2 && ri > 0.35) { x.fillStyle = `rgba(150,62,24,${0.8 * rust})`; x.beginPath(); x.arc(len * ri, (rnd(i) - 0.5) * 10, 3 + 5 * rust * ri, 0, Math.PI * 2); x.fill(); }
    if (shine > 0.05) {   // a glint that runs along the oiled plate
      const g = ((t * 0.9 + i * 0.07) % 1);
      x.fillStyle = `rgba(255,255,255,${0.55 * shine * Math.max(0, 1 - Math.abs(g - 0.5) * 4)})`;
      x.beginPath(); x.roundRect(len * g - 8, -hgt / 2 + 3, 16, 4, 2); x.fill();
    }
    x.restore();
  };
  for (let i = 0; i < NL; i += 2) plate(i, false);
  for (let i = 0; i < NL; i++) {   // rollers
    const [px, py] = pts[i];
    x.fillStyle = mix("#c9d0de", "#8a4424", rust * 0.8); x.beginPath(); x.arc(px, py, 9, 0, Math.PI * 2); x.fill();
    x.fillStyle = mix("#3a3550", "#4a2010", rust); x.beginPath(); x.arc(px, py, 4, 0, Math.PI * 2); x.fill();
  }
  for (let i = 1; i < NL; i += 2) plate(i, true);
  return pts;
}

// ---------- props ----------
function brush(X, Y, ang, k) {
  if (k <= 0) return;
  x.save(); x.globalAlpha = k; x.translate(X, Y); x.rotate(ang);
  x.fillStyle = "#3dffa0"; x.beginPath(); x.roundRect(-20, -150, 40, 120, 14); x.fill();       // handle
  x.fillStyle = "#1c6b4a"; x.fillRect(-36, -34, 72, 22);                                         // head
  x.strokeStyle = "#e8f6ee"; x.lineWidth = 3;
  for (let i = -30; i <= 30; i += 6) { x.beginPath(); x.moveTo(i, -12); x.lineTo(i + 2, 6); x.stroke(); }
  x.restore();
}
function can(X, Y, ang, k, spray, t) {
  if (k <= 0) return;
  x.save(); x.globalAlpha = k; x.translate(X, Y); x.rotate(ang); x.scale(0.75, 0.75);
  const g = x.createLinearGradient(-40, 0, 40, 0); g.addColorStop(0, "#5b3fd1"); g.addColorStop(0.45, "#b9a6ff"); g.addColorStop(1, "#3a2896");
  x.fillStyle = g; x.beginPath(); x.roundRect(-40, 0, 80, 190, 16); x.fill();
  x.fillStyle = "#1b1233"; x.fillRect(-26, -26, 52, 30); x.fillStyle = "#e8e4ff"; x.fillRect(-4, -60, 8, 38);  // cap + straw nozzle
  x.fillStyle = "#2a1c5c"; x.fillRect(-40, 70, 80, 46); x.fillStyle = CYAN; x.fillRect(-28, 86, 56, 12);
  if (spray > 0) for (let i = 0; i < 16; i++) {
    const q = (t * 2.2 + i / 16) % 1, sp = (rnd(i) - 0.5) * 40 * q;
    x.fillStyle = `rgba(95,243,255,${spray * (1 - q)})`; x.beginPath(); x.arc(sp, -64 - q * 120, 4 + 3 * rnd(i + 3), 0, Math.PI * 2); x.fill();
  }
  x.restore();
}
function rag(X, Y, k) {
  if (k <= 0) return;
  x.save(); x.globalAlpha = k; x.translate(X, Y);
  x.fillStyle = "#f2e9d8"; x.beginPath(); x.moveTo(-70, -40); x.quadraticCurveTo(-20, -60, 60, -36); x.quadraticCurveTo(80, 10, 50, 46);
  x.quadraticCurveTo(-10, 60, -64, 38); x.quadraticCurveTo(-86, 0, -70, -40); x.fill();
  x.strokeStyle = "#c9bca2"; x.lineWidth = 3; x.beginPath(); x.moveTo(-40, -20); x.quadraticCurveTo(0, 0, 40, -10); x.moveTo(-36, 16); x.quadraticCurveTo(4, 30, 36, 20); x.stroke();
  x.fillStyle = "rgba(60,40,20,0.5)"; x.beginPath(); x.arc(10, 6, 16, 0, Math.PI * 2); x.fill();
  x.restore();
}
function ruler(X, Y, k, hi) {
  if (k <= 0) return;
  x.save(); x.globalAlpha = k; x.translate(X, Y);
  x.fillStyle = "#f6e27a"; x.fillRect(-22, -160, 44, 320);
  x.fillStyle = "#3a2c10"; for (let i = -150; i <= 150; i += 15) x.fillRect(-22, i, i % 60 === 0 ? 24 : 12, 3);
  x.fillStyle = `rgba(61,255,160,${0.55 * hi})`; x.fillRect(-22, -30, 44, 60);
  x.restore();
}
function finger(X, Y, k) {
  if (k <= 0) return;
  x.save(); x.globalAlpha = k; x.translate(X, Y);
  x.fillStyle = "#d9a27a"; x.beginPath(); x.roundRect(-22, 0, 44, 200, 22); x.fill();
  x.fillStyle = "#f0c7a6"; x.beginPath(); x.roundRect(-14, 6, 28, 30, 10); x.fill();
  x.fillStyle = "#3f6fd8"; x.fillRect(-34, 150, 68, 80);
  x.restore();
}
function waves(X, Y, k, t, c) {
  if (k <= 0) return;
  x.save(); x.strokeStyle = c; x.lineCap = "round";
  for (let i = 0; i < 3; i++) {
    const q = (t * 1.8 + i / 3) % 1;
    x.globalAlpha = k * (1 - q); x.lineWidth = 10;
    x.beginPath(); x.arc(X, Y, 30 + q * 120, -Math.PI * 0.85, -Math.PI * 0.15); x.stroke();
  }
  x.restore();
}
function thermo(X, Y, s, c) {
  if (s <= 0) return;
  x.save(); x.translate(X, Y); x.scale(s, s);
  x.fillStyle = "#e9e4ff"; x.beginPath(); x.roundRect(-14, -70, 28, 100, 14); x.fill();
  x.fillStyle = c; x.fillRect(-6, -40, 12, 60); x.beginPath(); x.arc(0, 36, 22, 0, Math.PI * 2); x.fill();
  x.restore();
}
function manual(X, Y, s, c) {
  if (s <= 0) return;
  x.save(); x.translate(X, Y); x.scale(s, s);
  x.fillStyle = "#e9e4ff"; x.beginPath(); x.roundRect(-70, -90, 140, 180, 10); x.fill();
  x.fillStyle = c; x.fillRect(-70, -90, 22, 180);
  x.fillStyle = "#6d6788"; for (let k = 0; k < 5; k++) x.fillRect(-34, -60 + k * 26, 86, 8);
  x.restore();
}
function odo(X, Y, s, t) {
  if (s <= 0) return;
  x.save(); x.translate(X, Y); x.scale(s, s);
  x.fillStyle = "#120a22"; x.beginPath(); x.roundRect(-130, -46, 260, 92, 14); x.fill();
  x.strokeStyle = GREEN; x.lineWidth = 6; x.stroke();
  const n = String(1200 + Math.floor(t * 40) % 600).padStart(5, "0");
  x.font = FONT(60); x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = GREEN; x.fillText(n + " KM", 0, 4);
  x.restore();
}

// ---------- background ----------
function bg(t) {
  const g = x.createLinearGradient(0, 0, 0, 1920);
  g.addColorStop(0, "#120826"); g.addColorStop(0.5, "#1c0d36"); g.addColorStop(1, "#0a0516");
  x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
  for (let i = 0; i < 18; i++) {   // out-of-focus garage lights
    const X = rnd(i) * 1080 + Math.sin(t * 0.3 + i) * 12, Y = 200 + rnd(i + 9) * 1500, Rr = 30 + rnd(i + 4) * 90;
    const c = i % 3 === 0 ? "255,167,51" : i % 3 === 1 ? "169,139,255" : "95,243,255";
    const b = x.createRadialGradient(X, Y, 0, X, Y, Rr); b.addColorStop(0, `rgba(${c},0.16)`); b.addColorStop(1, `rgba(${c},0)`);
    x.fillStyle = b; x.beginPath(); x.arc(X, Y, Rr, 0, Math.PI * 2); x.fill();
  }
}


// ======================= engine =======================
// time of a word in a line; a number is taken as seconds into the line
const T = (id, w) => (typeof w === "number" ? w : Array.isArray(w) ? at(id, w[0], w[1]) : at(id, w));
// state value: a number, or a ramp [from, to, word, seconds=0.45]
function val(spec, id, u) {
  if (!Array.isArray(spec)) return spec ?? 0;
  const [a, b, w, d = 0.45] = spec; const t0 = T(id, w);
  return lerp(a, b, sm(t0 - 0.1, t0 + d, u));
}
// prop visibility: { p, from, to } -> 0..1
function vis(pr, id, u) {
  const F = pr.from == null ? 0 : T(id, pr.from), E = pr.to == null ? 1e9 : T(id, pr.to);
  return sm(F - 0.25, F + 0.05, u) * (1 - sm(E - 0.1, E + 0.15, u));
}
const COL = { red: RED, green: GREEN, violet: VIOLET, orange: ORANGE, white: WHITE };
const DEFCAM = { chain: [[0, 280, -150, 1.45], [3.5, 300, -140, 1.35]], wheel: [[0, 40, -200, 0.9], [3.5, 60, -210, 0.86]] };
const TGT = [300, -122];
function camOf(cam, u) {
  let i = 0; while (i < cam.length - 1 && u > cam[i + 1][0]) i++;
  const A = cam[i], Bk = cam[Math.min(i + 1, cam.length - 1)];
  const k = A === Bk ? 0 : sm(A[0], Bk[0], u);
  return [lerp(A[1], Bk[1], k), lerp(A[2], Bk[2], k), lerp(A[3], Bk[3], k)];
}
const W2S = (c, p) => [540 + (p[0] - c[0]) * c[2], 820 + (p[1] - c[1]) * c[2]];

// ---------- shared screen-space effects ----------
function mist(from, to, k, t, n = 26, col = "210,235,255", spread = 70) {
  if (k <= 0) return;
  for (let i = 0; i < n; i++) {
    const q = (t * 2.4 + i / n) % 1, sp = (rnd(i) - 0.5) * spread * q;
    const X = lerp(from[0], to[0] + sp, q), Y = lerp(from[1], to[1] + sp * 0.5, q);
    x.fillStyle = `rgba(${col},${k * 0.85 * (1 - q * 0.7)})`; x.beginPath(); x.arc(X, Y, 3 + 5 * q * rnd(i + 3), 0, Math.PI * 2); x.fill();
  }
}
function rainFx(k, t) {
  if (k <= 0) return;
  x.save(); x.strokeStyle = `rgba(160,200,255,${0.55 * k})`; x.lineWidth = 3;
  for (let i = 0; i < 90; i++) { const q = (t * 1.7 + rnd(i)) % 1, X = rnd(i + 5) * 1080, Y = q * 1920; x.beginPath(); x.moveTo(X, Y); x.lineTo(X - 10, Y + 46); x.stroke(); }
  x.restore();
}
function cloth(X, Y, k, ang = 0, col = "#6b7280") {
  if (k <= 0) return;
  x.save(); x.globalAlpha = k; x.translate(X, Y); x.rotate(ang);
  x.shadowColor = "rgba(0,0,0,0.5)"; x.shadowBlur = 24; x.shadowOffsetY = 10;
  x.fillStyle = col; x.beginPath(); x.roundRect(-110, -70, 220, 140, 26); x.fill(); x.shadowColor = "transparent";
  x.strokeStyle = "rgba(255,255,255,0.12)"; x.lineWidth = 2;
  for (let i = -100; i < 100; i += 12) { x.beginPath(); x.moveTo(i, -66); x.lineTo(i + 20, 66); x.stroke(); }
  x.restore();
}
function sparkle(X, Y, s, a) {
  if (a <= 0) return;
  x.save(); x.translate(X, Y); x.scale(s, s); x.globalAlpha = a; x.fillStyle = "#e9fbff";
  x.beginPath(); x.moveTo(0, -18); x.quadraticCurveTo(2, -2, 18, 0); x.quadraticCurveTo(2, 2, 0, 18); x.quadraticCurveTo(-2, 2, -18, 0); x.quadraticCurveTo(-2, -2, 0, -18); x.fill(); x.restore();
}

// ---------- scene: chain ----------
function sceneChain(id, u, t, st, P, c) {
  const off = 150 * t * (st.slow ? 0.45 : 1);
  x.save(); x.translate(540, 820); x.scale(c[2], c[2]); x.translate(-c[0], -c[1]);
  x.fillStyle = "#24173d"; x.beginPath(); x.moveTo(-40, -50); x.lineTo(D + 20, -30); x.lineTo(D + 20, 30); x.lineTo(-40, 60); x.closePath(); x.fill();
  const tone = mix("#8c7f88", "#b7bdd0", st.good);
  sprocket(0, 0, R, NR, off / R, st.wear, tone, true);
  sprocket(D, 0, r, NF, off / r, st.wear * 0.7, tone, false);
  const pts = chain(off, st.sag, st.rust, st.shine, t);
  if (st.paste > 0) for (let i = 0; i < pts.length; i++) { const [px, py] = pts[i];
    x.fillStyle = `rgba(20,12,8,${0.75 * st.paste * (0.5 + 0.5 * rnd(i))})`; x.beginPath(); x.ellipse(px + 6, py, 9 + 6 * rnd(i + 2), 7, rnd(i) * 3, 0, Math.PI * 2); x.fill(); }
  if (st.wet > 0) for (let i = 0; i < pts.length; i += 2) { const [px, py] = pts[i];
    x.fillStyle = `rgba(170,215,255,${0.7 * st.wet})`; x.beginPath(); x.ellipse(px, py + 12, 4, 6, 0, 0, Math.PI * 2); x.fill(); }
  if (st.inside > 0) for (let i = 0; i < pts.length; i++) { const [px, py] = pts[i];   // rollers glow: where the lube works
    x.strokeStyle = `rgba(61,255,160,${st.inside * (0.5 + 0.5 * Math.sin(t * 6 + i))})`; x.lineWidth = 4; x.beginPath(); x.arc(px, py, 14, 0, Math.PI * 2); x.stroke(); }
  if (st.outside > 0) for (let i = 1; i < pts.length - 1; i += 2) { const [px, py] = pts[i];   // outer plates marked
    x.fillStyle = `rgba(255,77,94,${0.35 * st.outside})`; x.beginPath(); x.roundRect(px - 4, py - 14, 30, 28, 10); x.fill(); }
  if (st.sling > 0) for (let i = 0; i < 26; i++) {   // lube flung off the chain
    const q = (t * 1.4 + i / 26) % 1, [px, py] = pts[(i * 7) % pts.length];
    x.fillStyle = `rgba(25,15,10,${st.sling * (1 - q)})`; x.beginPath(); x.arc(px - q * 260 * (0.5 + rnd(i)), py - q * 220 * rnd(i + 4), 5 + 4 * rnd(i), 0, Math.PI * 2); x.fill();
  }
  if (P.brush > 0) for (let i = 0; i < 14; i++) { const q = (t * 2 + i / 14) % 1;
    x.fillStyle = `rgba(40,26,16,${P.brush * (1 - q) * (1 - st.good * 0.6)})`; x.beginPath(); x.arc(TGT[0] + Math.sin(u * 16) * 55 + (rnd(i) - 0.5) * 160 * q, TGT[1] - 10 - q * 160, 6, 0, Math.PI * 2); x.fill(); }
  if (P.rinse > 0) for (let i = 0; i < 26; i++) { const q = (t * 1.6 + i / 26) % 1;
    x.strokeStyle = `rgba(150,215,255,${P.rinse * 0.8 * (1 - q * 0.6)})`; x.lineWidth = 4;
    const X0 = TGT[0] - 160 + rnd(i) * 320, Y0 = TGT[1] - 300 + q * 320; x.beginPath(); x.moveTo(X0, Y0); x.lineTo(X0 - 6, Y0 + 26); x.stroke(); }
  if (P.rag > 0) rag(TGT[0] + Math.sin(u * 7) * 90, TGT[1] + (st.ragBehind ? -70 : 18), P.rag);
  x.restore();
  const [sx, sy] = W2S(c, TGT);
  if (P.can > 0) { can(sx + 230, sy + 120, -2.3, P.can, 1, t); mist([sx + 150, sy + 40], [sx - 260, sy - 300], P.can, t, 40, "190,170,255", 380); }
  if (P.clean > 0) { const N = [sx + 150, sy - 170]; pic("clean", N[0], N[1], META.clean.nozzle, 460, -0.32, Math.min(1, P.clean)); mist([N[0] - 6, N[1] + 4], [sx, sy - 10], P.clean, t); }
  if (P.brush > 0) pic("brush", sx + Math.sin(u * 16) * 55, sy + 18, META.brush.head, 380, 0, P.brush);
  if (P.wax > 0) {
    const tip = [sx, sy - 70];
    pic("wax", tip[0], tip[1], META.wax.tip, 300, Math.PI, Math.min(1, P.wax));
    for (let i = 0; i < 3; i++) { const q = ((t * 1.3) + i / 3) % 1, Y = lerp(tip[1] + 6, sy - 8, q * q);
      x.fillStyle = `rgba(255,170,90,${0.95 * P.wax})`; x.beginPath(); x.ellipse(tip[0], Y, 7, 10, 0, 0, Math.PI * 2); x.fill(); }
  }
  if (st.noise > 0) waves(cl(sx, 160, 880), cl(sy - 40, 560, 1300), st.noise, t, RED);
}

// ---------- scene: wheel (rear wheel, rim, tyre, brake disc) ----------
function sceneWheel(id, u, t, st, P, c) {
  const rot = t * 1.6;
  x.save(); x.translate(540, 820); x.scale(c[2], c[2]); x.translate(-c[0], -c[1]);
  x.fillStyle = "#0e0a16"; x.beginPath(); x.arc(0, 0, 380, 0, Math.PI * 2); x.fill();                        // tyre
  x.strokeStyle = "#1d1828"; x.lineWidth = 6; for (let i = 0; i < 48; i++) { const a = rot + (i / 48) * Math.PI * 2; x.beginPath(); x.moveTo(Math.cos(a) * 350, Math.sin(a) * 350); x.lineTo(Math.cos(a) * 378, Math.sin(a) * 378); x.stroke(); }
  const rg = x.createRadialGradient(-80, -80, 200, 0, 0, 320); rg.addColorStop(0, "#d8dce8"); rg.addColorStop(1, "#6d7284");
  x.strokeStyle = rg; x.lineWidth = 34; x.beginPath(); x.arc(0, 0, 305, 0, Math.PI * 2); x.stroke();          // rim
  x.save(); x.rotate(rot); x.strokeStyle = "#9aa0b4"; x.lineWidth = 26; x.lineCap = "round";                // spokes
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; x.beginPath(); x.moveTo(Math.cos(a) * 60, Math.sin(a) * 60); x.lineTo(Math.cos(a + 0.25) * 290, Math.sin(a + 0.25) * 290); x.stroke(); }
  // brake disc with drilled holes
  const dg = x.createRadialGradient(-30, -30, 30, 0, 0, 170); dg.addColorStop(0, "#eef1f7"); dg.addColorStop(1, "#8d93a6");
  x.fillStyle = dg; x.beginPath(); x.arc(0, 0, 170, 0, Math.PI * 2); x.arc(0, 0, 95, 0, Math.PI * 2, true); x.fill("evenodd");
  x.fillStyle = "#2a2338"; for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2, rr = i % 2 ? 125 : 145; x.beginPath(); x.arc(Math.cos(a) * rr, Math.sin(a) * rr, 7, 0, Math.PI * 2); x.fill(); }
  x.restore();
  x.fillStyle = "#3a3450"; x.beginPath(); x.arc(0, 0, 60, 0, Math.PI * 2); x.fill();                        // hub
  x.fillStyle = "#c8323f"; x.save(); x.rotate(-0.75); x.beginPath(); x.roundRect(110, -46, 90, 92, 18); x.fill(); x.restore();   // caliper
  // spots of flung lube/degreaser, stuck to the rim, tyre and disc
  if (st.sling > 0) for (let i = 0; i < 90; i++) {
    if (rnd(i + 11) > st.sling) continue;
    const zone = i % 3, a = rot + rnd(i) * Math.PI * 2, rr = zone === 0 ? 300 + rnd(i + 2) * 18 : zone === 1 ? 340 + rnd(i + 3) * 30 : 105 + rnd(i + 4) * 60;
    x.fillStyle = zone === 2 ? "rgba(60,40,20,0.85)" : "rgba(20,14,10,0.9)"; x.beginPath(); x.arc(Math.cos(a) * rr, Math.sin(a) * rr, 5 + 6 * rnd(i + 6), 0, Math.PI * 2); x.fill();
  }
  if (st.discHi > 0) { x.strokeStyle = `rgba(255,77,94,${st.discHi})`; x.lineWidth = 10; x.beginPath(); x.arc(0, 0, 182, 0, Math.PI * 2); x.stroke(); }
  if (st.discOk > 0) { x.strokeStyle = `rgba(61,255,160,${st.discOk})`; x.lineWidth = 10; x.beginPath(); x.arc(0, 0, 182, 0, Math.PI * 2); x.stroke(); }
  x.restore();
  const [hx0, hy0] = W2S(c, [0, 0]);
  if (P.can > 0) { can(hx0 + 330, hy0 + 360, -2.5, P.can, 1, t); mist([hx0 + 300, hy0 + 300], [hx0 - 40, hy0 - 60], P.can, t, 50, "190,170,255", 520); }
  if (P.clean > 0) { const N = [hx0 + 300, hy0 + 120]; pic("clean", N[0], N[1], META.clean.nozzle, 440, -0.15, P.clean); mist([N[0] - 6, N[1] + 4], [N[0] - 120, N[1] + 40], P.clean, t, 20, "210,235,255", 30); }
}

// ---------- scene: visor (helmet in profile, the road through the visor) ----------
const VC = [500, 950];
function visorPath() { x.beginPath(); x.moveTo(VC[0] - 330, VC[1] - 120); x.quadraticCurveTo(VC[0] - 200, VC[1] - 250, VC[0] + 60, VC[1] - 210); x.lineTo(VC[0] + 70, VC[1] + 90); x.quadraticCurveTo(VC[0] - 200, VC[1] + 140, VC[0] - 345, VC[1] + 40); x.quadraticCurveTo(VC[0] - 370, VC[1] - 40, VC[0] - 330, VC[1] - 120); x.closePath(); }
function sceneVisor(id, u, t, st, P, k) {
  x.save(); x.translate(VC[0], VC[1]); x.scale(k, k); x.translate(-VC[0], -VC[1]);
  // shell
  const g = x.createLinearGradient(VC[0] - 300, VC[1] - 400, VC[0] + 300, VC[1] + 400); g.addColorStop(0, "#3b3f4c"); g.addColorStop(0.5, "#15161c"); g.addColorStop(1, "#08080b");
  x.fillStyle = g; x.beginPath(); x.ellipse(VC[0] + 30, VC[1] - 20, 420, 380, 0, 0, Math.PI * 2); x.fill();
  x.fillStyle = "#0b0b10"; x.beginPath(); x.ellipse(VC[0] - 40, VC[1] + 330, 380, 110, 0, 0, Math.PI * 2); x.fill();          // chin bar
  x.fillStyle = "rgba(255,255,255,0.10)"; x.beginPath(); x.ellipse(VC[0] - 40, VC[1] - 290, 260, 60, -0.15, 0, Math.PI * 2); x.fill();   // shell highlight
  x.strokeStyle = "#ff5a1f"; x.lineWidth = 22; x.lineCap = "round"; x.beginPath(); x.arc(VC[0] + 30, VC[1] - 20, 395, -1.25, -0.2); x.stroke();   // accent stripe
  x.fillStyle = "#1e1f26"; x.beginPath(); x.ellipse(VC[0] + 360, VC[1] + 40, 26, 90, 0.1, 0, Math.PI * 2); x.fill();                           // rear vent
  x.fillStyle = "#6b7080"; x.beginPath(); x.arc(VC[0] + 110, VC[1] - 40, 26, 0, Math.PI * 2); x.fill(); x.fillStyle = "#2b2d36"; x.beginPath(); x.arc(VC[0] + 110, VC[1] - 40, 12, 0, Math.PI * 2); x.fill();   // visor pivot
  // view through the visor
  x.save(); visorPath(); x.clip();
  const sky = x.createLinearGradient(0, VC[1] - 250, 0, VC[1] + 140);
  sky.addColorStop(0, st.night ? "#0b0f24" : "#4a6c96"); sky.addColorStop(1, st.night ? "#1a1430" : "#9fb3c8");
  x.fillStyle = sky; x.fillRect(VC[0] - 400, VC[1] - 260, 520, 420);
  x.fillStyle = "#2a2a33"; x.beginPath(); x.moveTo(VC[0] - 400, VC[1] + 140); x.lineTo(VC[0] - 140, VC[1] - 20); x.lineTo(VC[0] - 100, VC[1] - 20); x.lineTo(VC[0] + 120, VC[1] + 140); x.fill();
  x.strokeStyle = "#e8e2b0"; x.lineWidth = 6; x.setLineDash([26, 26]); x.lineDashOffset = -t * 160; x.beginPath(); x.moveTo(VC[0] - 120, VC[1] - 20); x.lineTo(VC[0] - 140, VC[1] + 140); x.stroke(); x.setLineDash([]);
  if (st.lights > 0) for (let i = 0; i < 2; i++) {   // oncoming headlights
    const X = VC[0] - 90 + i * 34, Y = VC[1] - 8, gr = x.createRadialGradient(X, Y, 0, X, Y, 40 + 140 * st.glare);
    gr.addColorStop(0, `rgba(255,250,230,${st.lights})`); gr.addColorStop(1, "rgba(255,250,230,0)"); x.fillStyle = gr; x.beginPath(); x.arc(X, Y, 40 + 140 * st.glare, 0, Math.PI * 2); x.fill();
    if (st.glare > 0) { x.strokeStyle = `rgba(255,245,220,${0.5 * st.glare})`; x.lineWidth = 3; for (let j = 0; j < 10; j++) { const a = j * 0.63 + 0.2; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.cos(a) * 300 * st.glare, Y + Math.sin(a) * 300 * st.glare); x.stroke(); } }
  }
  if (st.fog > 0) { x.fillStyle = `rgba(235,240,245,${0.8 * st.fog})`; x.fillRect(VC[0] - 400, VC[1] - 260, 520, 420);
    for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(255,255,255,${0.25 * st.fog})`; x.beginPath(); x.arc(VC[0] - 380 + rnd(i) * 480, VC[1] - 240 + rnd(i + 3) * 380, 20 + rnd(i + 7) * 40, 0, Math.PI * 2); x.fill(); } }
  if (st.dirt > 0) for (let i = 0; i < 70; i++) { if (rnd(i + 21) > st.dirt) continue;
    x.fillStyle = i % 5 === 0 ? "rgba(70,90,40,0.9)" : "rgba(90,70,50,0.75)"; x.beginPath(); x.ellipse(VC[0] - 360 + rnd(i) * 440, VC[1] - 220 + rnd(i + 9) * 340, 4 + 9 * rnd(i + 4), 3 + 6 * rnd(i + 5), rnd(i) * 3, 0, Math.PI * 2); x.fill(); }
  if (st.scratch > 0) { x.strokeStyle = `rgba(255,255,255,${0.55 * st.scratch})`; x.lineWidth = 2; for (let i = 0; i < 26; i++) { const X = VC[0] - 360 + rnd(i) * 420, Y = VC[1] - 200 + rnd(i + 2) * 300; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + 80 + rnd(i) * 60, Y + 10 * rnd(i + 3)); x.stroke(); } }
  if (st.rainv > 0) for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(200,225,255,${0.6 * st.rainv})`; x.beginPath(); x.arc(VC[0] - 360 + rnd(i) * 440, VC[1] - 230 + ((rnd(i + 5) + t * 0.2) % 1) * 360, 4 + 3 * rnd(i), 0, Math.PI * 2); x.fill(); }
  if (st.clear > 0) { x.fillStyle = `rgba(255,255,255,${0.12 * st.clear})`; x.beginPath(); x.moveTo(VC[0] - 300, VC[1] - 200); x.lineTo(VC[0] - 220, VC[1] - 200); x.lineTo(VC[0] - 360, VC[1] + 60); x.lineTo(VC[0] - 400, VC[1] + 20); x.fill(); }
  x.restore();
  visorPath(); x.lineWidth = 12; x.strokeStyle = "#050507"; x.stroke();
  x.restore();
  if (P.shot > 0) { const N = [VC[0] + 300, VC[1] - 300]; pic("shot", N[0], N[1], META.shot.nozzle, 420, -0.55, P.shot); mist([N[0] - 20, N[1]], [VC[0] - 140, VC[1] - 60], P.shot, t, 30, "220,240,255", 240); }
  if (P.cloth > 0) { const q = (P.wipe ?? 0); cloth(lerp(VC[0] - 220, VC[0] - 140, Math.sin(t * 6) * 0.5 + 0.5), lerp(VC[1] - 160, VC[1] + 60, q), P.cloth, -0.3); }
}

// ---------- scene: helmet (looking into the liner) ----------
const HC = [510, 930];
function sceneHelmet(id, u, t, st, P, k) {
  x.save(); x.translate(HC[0], HC[1]); x.scale(k, k); x.translate(-HC[0], -HC[1]);
  const g = x.createRadialGradient(HC[0] - 140, HC[1] - 200, 60, HC[0], HC[1], 440); g.addColorStop(0, "#4a4f5e"); g.addColorStop(1, "#0a0a0e");
  x.fillStyle = g; x.beginPath(); x.ellipse(HC[0], HC[1], 400, 430, 0, 0, Math.PI * 2); x.fill();
  // liner opening, quilted
  x.save(); x.beginPath(); x.ellipse(HC[0], HC[1] + 40, 270, 300, 0, 0, Math.PI * 2); x.clip();
  x.fillStyle = mix("#2d2a33", "#3c4150", st.fresh); x.fillRect(HC[0] - 280, HC[1] - 270, 560, 620);
  x.strokeStyle = "rgba(0,0,0,0.45)"; x.lineWidth = 4;
  for (let i = -12; i < 12; i++) { x.beginPath(); x.moveTo(HC[0] + i * 50, HC[1] - 280); x.lineTo(HC[0] + i * 50 + 300, HC[1] + 360); x.stroke(); x.beginPath(); x.moveTo(HC[0] + i * 50, HC[1] - 280); x.lineTo(HC[0] + i * 50 - 300, HC[1] + 360); x.stroke(); }
  x.fillStyle = mix("#26232b", "#353a48", st.fresh); for (const sgn of [-1, 1]) { x.beginPath(); x.ellipse(HC[0] + sgn * 170, HC[1] + 200, 110, 150, sgn * 0.2, 0, Math.PI * 2); x.fill(); }   // cheek pads
  if (st.damp > 0) for (let i = 0; i < 30; i++) { x.fillStyle = `rgba(20,18,24,${0.55 * st.damp})`; x.beginPath(); x.ellipse(HC[0] - 240 + rnd(i) * 480, HC[1] - 200 + rnd(i + 3) * 480, 20 + 30 * rnd(i + 5), 14 + 20 * rnd(i + 6), rnd(i) * 3, 0, Math.PI * 2); x.fill(); }
  x.restore();
  x.lineWidth = 14; x.strokeStyle = "#050507"; x.beginPath(); x.ellipse(HC[0], HC[1] + 40, 270, 300, 0, 0, Math.PI * 2); x.stroke();
  if (st.bag > 0) {   // duffel bag zipped over the helmet
    x.globalAlpha = st.bag; x.fillStyle = "#1c2230"; x.beginPath(); x.roundRect(HC[0] - 470, HC[1] - 300 + (1 - st.bag) * 200, 940, 760, 120); x.fill();
    x.strokeStyle = "#c0c6d4"; x.lineWidth = 8; x.setLineDash([14, 10]); x.beginPath(); x.moveTo(HC[0] - 400, HC[1] - 240); x.lineTo(HC[0] + 400, HC[1] - 240); x.stroke(); x.setLineDash([]); x.globalAlpha = 1;
  }
  x.restore();
  if (st.smell > 0) { x.save(); x.strokeStyle = `rgba(190,200,90,${0.85 * st.smell})`; x.lineWidth = 12; x.lineCap = "round";   // stink lines rising
    for (let i = 0; i < 3; i++) { const X = HC[0] - 140 + i * 140, q = (t * 0.6 + i / 3) % 1; x.globalAlpha = 1 - q; x.beginPath();
      for (let j = 0; j <= 20; j++) { const yy = HC[1] - 100 - j * 18 - q * 120, xx = X + Math.sin(j * 0.7 + t * 3 + i) * 26; j ? x.lineTo(xx, yy) : x.moveTo(xx, yy); } x.stroke(); }
    x.restore(); }
  if (st.air > 0) { x.save(); x.strokeStyle = `rgba(150,220,255,${0.7 * st.air})`; x.lineWidth = 8; x.lineCap = "round";
    for (let i = 0; i < 4; i++) { const q = (t * 0.8 + i / 4) % 1; x.globalAlpha = (1 - q) * st.air; x.beginPath(); x.arc(HC[0] - 300 + q * 600, HC[1] - 380 - i * 30, 60, Math.PI * 1.1, Math.PI * 1.9); x.stroke(); }
    x.restore(); }
  if (st.fresh > 0) for (let i = 0; i < 9; i++) sparkle(HC[0] - 220 + rnd(i) * 440, HC[1] - 180 + rnd(i + 4) * 420, 0.8 + 0.8 * rnd(i + 2), st.fresh * (0.5 + 0.5 * Math.sin(t * 5 + i * 2)));
  if (P.lid > 0) { const N = [HC[0] + 330, HC[1] - 260]; pic("lid", N[0], N[1], META.lid.nozzle, 480, -0.25, P.lid); mist([N[0] - 10, N[1]], [HC[0] - 20, HC[1] + 20], P.lid, t, 34, "225,240,255", 260); }
}

// ---------- scene: kit ----------
function sceneKit(id, u, t, st, P, k, img) {
  const h = 620 * k, im = img || "full";   // between the title (ends ~570) and the tag (1120)
  pic(im, 520, 1250 + Math.sin(t * 1.4) * 8, [0.5, 1], h, 0, 1);
}

function frame(t) {
  const { id, u } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  const b = CFG[id] || {};
  const st = {}; for (const [kk, v] of Object.entries(b.state || {})) st[kk] = val(v, id, u);
  for (const kk of ["rust", "paste", "wear", "noise", "shine", "sling", "wet", "inside", "outside", "good", "fog", "dirt", "scratch", "glare", "lights", "rainv", "clear", "smell", "fresh", "damp", "air", "bag", "discHi", "discOk", "rain"]) st[kk] = st[kk] ?? 0;
  st.sag = st.sag ?? 16;
  const P = {}; for (const pr of b.props || []) { P[pr.p] = Math.max(P[pr.p] || 0, vis(pr, id, u)); if (pr.wipe) P.wipe = sm(T(id, pr.wipe[0]), T(id, pr.wipe[1]), u); }
  bg(t);
  const scene = b.scene || (id === IDS[IDS.length - 1] ? "none" : "chain");   // the CTA card sits on the plain background
  const zoom = (k0, k1) => lerp(k0, k1, sm(0, S[id][1], u));
  if (scene === "chain") sceneChain(id, u, t, st, P, camOf(b.cam || DEFCAM.chain, u));
  if (scene === "wheel") sceneWheel(id, u, t, st, P, camOf(b.cam || DEFCAM.wheel, u));
  if (scene === "visor") sceneVisor(id, u, t, st, P, zoom(...(b.zoom || [1, 1.06])));
  if (scene === "helmet") sceneHelmet(id, u, t, st, P, zoom(...(b.zoom || [0.95, 1.02])));
  if (scene === "kit") sceneKit(id, u, t, st, P, zoom(...(b.zoom || [0.95, 1.0])), b.img);
  rainFx(st.rain, t);

  // tags: each shows from its word until the next tag's word
  const tags = b.tags || [];
  tags.forEach(([w, txt, c = id < "s4" ? "red" : "green"], i) => {
    const t0 = T(id, w), t1 = i + 1 < tags.length ? T(id, tags[i + 1][0]) : 1e9;
    tag(txt, CX - 60, 1120, COL[c], sm(t0 - 0.1, t0 + 0.2, u) * (1 - sm(t1 - 0.2, t1 - 0.05, u)), txt.length > 15 ? 44 : 50);
  });
  if (b.stamp) { const t0 = T(id, b.stamp[0]); stamp(b.stamp[1], 790, 620, back(t0 + 0.1, t0 + 0.4, u) * 0.8, b.stamp[1] === "x" ? RED : GREEN); }
  if (b.title && !b.end) {
    const c = COL[b.color || (id < "s4" ? "red" : "green")];
    const fl = b.flash ? Math.max(...[].concat(b.flash).map((w) => flash(u, T(id, w)))) : 0;
    words(b.title, c, 400, 0.0, 1, b.titlePx || (b.title.join("").length > 18 ? 150 : 170), Math.max(id === "s1" ? flash(u, 0.05) : 0, fl * 0.7));
  }
  if (b.end) {
    x.save(); x.fillStyle = "rgba(13,7,24,0.8)"; x.fillRect(0, 0, 1080, 1920); x.restore();
    words([b.end[0]], ORANGE, 700, 0.0, 1, 170, flash(u, 0.05));
    words([b.end[1]], ORANGE, 900, T(id, b.endAt || 0.4) - 0.05, 1, 170, flash(u, T(id, b.endAt || 0.4)));
  }
  if (id === IDS[IDS.length - 1]) {
    x.save(); x.fillStyle = "rgba(13,7,24,0.92)"; x.fillRect(0, 0, 1080, 1920); x.restore();
    const [c1 = "", c2 = "CLEARLINK"] = BRAND.cta || [];
    words([c1], WHITE, 350, 0.05, 1, 110);
    words([c2], ORANGE, 490, 0.2, 1, 140);
    pic(b.img || "kit", CX, 1105, [0.5, 1], 500, 0, sm(0.15, 0.5, u));
    if (BRAND.sub) tag(BRAND.sub, CX, 1180, ORANGE, sm(T(id, "shop") - 0.1, T(id, "shop") + 0.15, u), 54);
  }
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["clearlink-reel"] = READY.then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
