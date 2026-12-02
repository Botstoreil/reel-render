// cl-dirty-chain (Clearlink ad 01) - built on the dry-chain MACRO MECHANICAL drivetrain. Wrong: lube over a dirty
// chain -> grinding paste -> worn rollers and hooked sprockets. Right: spray Link Clean, brush the three sides, rinse,
// dry, then one drop of Link Wax per roller. Products are the Blender renders (assets/img), drawn in screen space.
// Time only from hf-seek.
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
const READY = fetch("assets/img/meta.json").then((r) => r.json()).then((m) => { Object.assign(META, m); return Promise.all(["clean", "wax", "brush", "kit"].map(loadImg)); });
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

// ---------- camera keys per line: [u, cx, cy, zoom] ----------
const CAM = {
  s1: [[0, 160, -150, 2.3], [2.9, 240, -140, 2.0]],
  s2: [[0, 260, -60, 1.6], [2.6, 290, -40, 1.4]],
  s3: [[0, -40, -110, 1.9], [1.0, -20, -60, 1.6], [2.4, 260, 40, 1.1]],
  s4: [[0, 270, -150, 1.5], [2.2, 285, -140, 1.45]],
  s5: [[0, 280, -200, 1.35], [2.5, 290, -195, 1.3]],
  s6: [[0, 285, -205, 1.45], [1.8, 300, -200, 1.55]],
  s7: [[0, 290, 0, 1.0], [1.3, 290, 0, 0.97]],
  s8: [[0, 290, 0, 0.95], [3.4, 290, 0, 0.9]],
};
function cam(id, u) {
  const K = CAM[id];
  let i = 0; while (i < K.length - 1 && u > K[i + 1][0]) i++;
  const A = K[i], Bk = K[Math.min(i + 1, K.length - 1)];
  const k = A === Bk ? 0 : sm(A[0], Bk[0], u);
  return [lerp(A[1], Bk[1], k), lerp(A[2], Bk[2], k), lerp(A[3], Bk[3], k)];
}
const W2S = (c, p) => [540 + (p[0] - c[0]) * c[2], 820 + (p[1] - c[1]) * c[2]];

// target on the top run where the products work (world units)
const TGT = [300, -122];
function frame(t) {
  const { id, u } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  const L = [];
  const off = 150 * t - 75 * cl(t - S.s6[0], 0, S.s6[1]);   // the chain slows while the wax drips
  let rust = 0.85, shine = 0, sag = 14, wear = 0, noise = 0, grime = 0, paste = 0;
  let spray = 0, cl1 = 0, br = 0, brX = 0, rinse = 0, wx = 0, drops = 0;
  const wrongTone = "#8c7f88", rightTone = "#b7bdd0";
  let tone = wrongTone;

  if (id === "s1") {
    const Gr = at("s1", "grime"), Di = at("s1", "dirty");
    L.push(() => tag("OLD GRIME", CX - 120, 1120, RED, sm(Gr - 0.1, Gr + 0.2, u) * (1 - sm(Di - 0.2, Di - 0.05, u))));
    L.push(() => tag("LUBE ON TOP?", CX - 120, 1120, RED, sm(Di - 0.1, Di + 0.15, u)));
  }
  if (id === "s2") {
    const Gr = at("s2", "grit"), Pa = at("s2", "grinding");
    rust = 0.9; paste = sm(Gr - 0.2, Gr + 0.3, u); noise = sm(Pa - 0.2, Pa + 0.2, u);
    L.push(() => tag("LUBE + GRIT", CX - 60, 1120, RED, sm(Gr - 0.1, Gr + 0.2, u) * (1 - sm(Pa - 0.2, Pa - 0.05, u))));
    L.push(() => tag("GRINDING PASTE", CX - 60, 1120, RED, sm(Pa - 0.1, Pa + 0.2, u)));
  }
  if (id === "s3") {
    const Ro = at("s3", "rollers"), Sp = at("s3", "sprockets");
    rust = 0.95; noise = 0.6; paste = 1;
    wear = sm(Ro - 0.1, Ro + 0.5, u) * 0.4 + sm(Sp - 0.2, Sp + 0.4, u) * 0.6;
    sag = lerp(14, 60, sm(Ro - 0.1, Ro + 0.6, u));
    L.push(() => tag("WORN ROLLERS", CX - 60, 1120, RED, sm(Ro - 0.1, Ro + 0.2, u) * (1 - sm(Sp - 0.2, Sp - 0.05, u))));
    L.push(() => tag("WORN SPROCKETS", CX - 60, 1120, RED, sm(Sp - 0.1, Sp + 0.2, u)));
    L.push(() => stamp("x", 790, 600, back(Sp + 0.2, Sp + 0.5, u) * 0.8, RED));
  }
  if (["s4", "s5", "s6", "s7", "s8"].includes(id)) tone = rightTone;
  if (id === "s4") {
    const Cl = at("s4", "clean"), Sp = at("s4", "spray"), Ch = at("s4", "chain");
    cl1 = back(Cl - 0.1, Cl + 0.35, u); spray = u > Sp - 0.05 ? 1 : 0;
    rust = 0.85 * (1 - 0.45 * sm(Sp, Ch + 0.4, u)); paste = 1 - sm(Sp, Ch + 0.4, u);
    L.push(() => tag("LINK CLEAN", CX - 60, 1120, GREEN, sm(Sp - 0.1, Sp + 0.2, u)));
  }
  if (id === "s5") {
    const Br = at("s5", "brush"), Ri = at("s5", "rinse"), Dr = at("s5", "dry");
    br = sm(Br - 0.2, Br + 0.05, u) * (1 - sm(Ri - 0.2, Ri, u)); brX = Math.sin(u * 16) * 55;
    grime = br; rinse = sm(Ri - 0.05, Ri + 0.1, u) * (1 - sm(Dr - 0.1, Dr + 0.1, u));
    rust = lerp(0.45, 0, sm(Br, Dr, u)); shine = 0.15 * sm(Dr, Dr + 0.3, u);
    L.push(() => tag("ALL 3 SIDES", CX - 60, 1120, GREEN, sm(Br - 0.1, Br + 0.2, u) * (1 - sm(Ri - 0.2, Ri - 0.05, u))));
    L.push(() => tag("RINSE + DRY", CX - 60, 1120, GREEN, sm(Ri - 0.1, Ri + 0.2, u)));
  }
  if (id === "s6") {
    const Dp = at("s6", "drop"), Ro = at("s6", "roller");
    rust = 0; wx = back(-0.05, 0.3, u); drops = u > Dp - 0.1 ? 1 : 0; shine = 0.2 + 0.6 * sm(Dp, Ro + 0.6, u);
    L.push(() => tag("LINK WAX", CX - 60, 1120, GREEN, sm(Dp - 0.1, Dp + 0.2, u) * (1 - sm(Ro - 0.2, Ro - 0.05, u))));
    L.push(() => tag("1 DROP PER ROLLER", CX - 40, 1120, GREEN, sm(Ro - 0.1, Ro + 0.2, u)));
  }
  if (id === "s7" || id === "s8") { rust = 0; shine = 0.8; }

  // ---------- draw ----------
  bg(t);
  const c = cam(id, u);
  x.save(); x.translate(540, 820); x.scale(c[2], c[2]); x.translate(-c[0], -c[1]);
  x.fillStyle = "#24173d"; x.beginPath(); x.moveTo(-40, -50); x.lineTo(D + 20, -30); x.lineTo(D + 20, 30); x.lineTo(-40, 60); x.closePath(); x.fill();
  sprocket(0, 0, R, NR, off / R, wear, tone, true);
  sprocket(D, 0, r, NF, off / r, wear * 0.7, tone, false);
  const pts = chain(off, sag, rust, shine, t);
  if (paste > 0) for (let i = 0; i < pts.length; i++) {   // black grinding paste caked between the rollers
    const [px, py] = pts[i];
    x.fillStyle = `rgba(20,12,8,${0.75 * paste * (0.5 + 0.5 * rnd(i))})`; x.beginPath(); x.ellipse(px + 6, py, 9 + 6 * rnd(i + 2), 7, rnd(i) * 3, 0, Math.PI * 2); x.fill();
  }
  if (grime > 0) for (let i = 0; i < 14; i++) {   // grime flying off the brush
    const q = (t * 2 + i / 14) % 1;
    x.fillStyle = `rgba(40,26,16,${grime * (1 - q)})`; x.beginPath(); x.arc(TGT[0] + brX + (rnd(i) - 0.5) * 160 * q, TGT[1] - 10 - q * 160, 6, 0, Math.PI * 2); x.fill();
  }
  if (rinse > 0) for (let i = 0; i < 26; i++) {   // rinse water falling onto the chain
    const q = (t * 1.6 + i / 26) % 1;
    x.strokeStyle = `rgba(150,215,255,${rinse * 0.8 * (1 - q * 0.6)})`; x.lineWidth = 4;
    const X0 = TGT[0] - 160 + rnd(i) * 320, Y0 = TGT[1] - 300 + q * 320;
    x.beginPath(); x.moveTo(X0, Y0); x.lineTo(X0 - 6, Y0 + 26); x.stroke();
  }
  x.restore();

  // products, screen space
  const [sx, sy] = W2S(c, TGT);
  if (cl1 > 0) {   // Link Clean, nozzle aimed down-left at the top run
    const N = [sx + 150, sy - 170];
    pic("clean", N[0], N[1], META.clean.nozzle, 460, -0.32, Math.min(1, cl1));
    if (spray) for (let i = 0; i < 30; i++) {
      const q = (t * 2.4 + i / 30) % 1, sp = (rnd(i) - 0.5) * 70 * q;
      const X = lerp(N[0] - 6, sx + sp, q), Y = lerp(N[1] + 4, sy - 10 + sp * 0.4, q);
      x.fillStyle = `rgba(210,235,255,${0.85 * (1 - q * 0.7)})`; x.beginPath(); x.arc(X, Y, 3 + 5 * q * rnd(i + 3), 0, Math.PI * 2); x.fill();
    }
  }
  if (br > 0) pic("brush", sx + brX, sy + 18, META.brush.head, 380, 0, br);
  if (wx > 0) {   // Link Wax upside down over the top run; one drop falls onto each roller passing under it
    const tip = [sx, sy - 70];
    pic("wax", tip[0], tip[1], META.wax.tip, 300, Math.PI, Math.min(1, wx));
    if (drops) for (let i = 0; i < 3; i++) {
      const q = ((t * 1.3) + i / 3) % 1, Y = lerp(tip[1] + 6, sy - 8, q * q);
      x.fillStyle = `rgba(255,170,90,${q < 0.95 ? 0.95 : 0})`; x.beginPath(); x.ellipse(tip[0], Y, 7, 10, 0, 0, Math.PI * 2); x.fill();
      x.fillStyle = "rgba(255,255,255,0.7)"; x.beginPath(); x.arc(tip[0] - 2, Y - 3, 2.5, 0, Math.PI * 2); x.fill();
    }
  }

  if (noise > 0) waves(cl(sx, 160, 880), cl(sy - 40, 560, 1300), noise, t, RED);
  L.forEach((f) => f());

  if (id === "s1") words(["NEVER LUBE", "A DIRTY CHAIN"], RED, 400, 0.0, 1, 150, Math.max(flash(u, 0.05), flash(u, at("s1", "never")), flash(u, at("s1", "dirty"))));
  if (id === "s2") words(["GRINDING", "PASTE"], RED, 400, 0.0, 1, 170, flash(u, at("s2", "grinding")) * 0.6);
  if (id === "s3") words(["WORN OUT", "FAST"], RED, 400, 0.0, 1, 170, flash(u, at("s3", "wear")) * 0.6);
  if (id === "s4") words(["CLEAN IT", "FIRST"], GREEN, 400, 0.0, 1, 170, flash(u, at("s4", "clean")) * 0.6);
  if (id === "s5") words(["BRUSH ALL", "3 SIDES"], GREEN, 400, 0.0, 1, 170, flash(u, at("s5", "brush")) * 0.6);
  if (id === "s6") words(["ONE DROP", "PER ROLLER"], GREEN, 400, 0.0, 1, 160, flash(u, at("s6", "drop")) * 0.6);
  if (id === "s7") {
    x.save(); x.fillStyle = "rgba(13,7,24,0.78)"; x.fillRect(0, 0, 1080, 1920); x.restore();
    words(["CLEAN FIRST."], ORANGE, 700, 0.0, 1, 160, flash(u, 0.05));
    words(["THEN WAX."], ORANGE, 900, at("s7", "then") - 0.05, 1, 170, flash(u, at("s7", "wax")));
  }
  if (id === "s8") {
    x.save(); x.fillStyle = "rgba(13,7,24,0.92)"; x.fillRect(0, 0, 1080, 1920); x.restore();
    const [c1 = "CHAIN DAY KIT", c2 = "CLEARLINK"] = BRAND.cta || [];
    words([c1], WHITE, 350, 0.05, 1, 110);
    words([c2], ORANGE, 490, 0.2, 1, 140);
    pic("kit", CX, 1105, [0.5, 1], 500, 0, sm(0.15, 0.5, u));
    if (BRAND.sub) tag(BRAND.sub, CX, 1260, ORANGE, sm(at("s8", "shop") - 0.1, at("s8", "shop") + 0.15, u), 54);
  }
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["cl-dirty-chain"] = READY.then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
