// gloves (Apex 37, TikTok) - SPORTS BROADCAST REPLAY style: side-on TV camera at the track with a racing kerb, a LIVE /
// REPLAY bug, and telestrator marks drawn over the picture (red rings and arrows for the mistake, green for the fix).
// Wrong: bare hands on the bars, gloves left on the hook at home, a slip on gravel and the rider's bare palm hits the road
// first (replay, freeze, ring). Right: real riding gloves go on, a close-up glove shows the palm slider and the knuckle
// armour, gloves on for a short ride or a long ride. Time only from hf-seek.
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
const lp = (A, B, k) => [lerp(A[0], B[0], k), lerp(A[1], B[1], k)];
const sceneOf = (t) => { let id = IDS[0]; for (const k of IDS) if (t >= S[k][0]) id = k; return { id, u: t - S[id][0] - LEAD, d: S[id][1] }; };

const cv = document.getElementById("world");
const x = cv.getContext("2d");
const RED = "#ff4d5e", GREEN = "#3dffa0", VIOLET = "#a98bff", ORANGE = "#ffa733", WHITE = "#f2f6ff", INK = "#060912";
const SKIN = "#d9a17c", GLOVE = "#191b24";
const CX = 480;
const FONT = (px) => `900 ${px}px Inter, Arial, sans-serif`;
function rr(X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
function mix(a, b, k) { const A = hx(a), B = hx(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], k))).join(",")})`; }
const rgba = (h, a) => { const [r, g, b] = hx(h); return `rgba(${r},${g},${b},${a})`; };
function glow(c, b, f) { x.save(); x.shadowColor = c; x.shadowBlur = b; f(); x.restore(); }

// ---------- text ----------
let curU = 0;
function words(lines, color, cy, t0, a = 1, maxPx = 150, flashK = 0) {
  if (a <= 0) return;
  x.save(); x.textAlign = "center"; x.textBaseline = "middle"; x.lineJoin = "round";
  const sizes = lines.map((L) => { x.font = FONT(100); return Math.min(maxPx, (830 / x.measureText(L).width) * 100); });
  const tot = sizes.reduce((s, p) => s + p * 1.06, 0);
  let y = cy - tot / 2, wi = 0;
  lines.forEach((L, li) => {
    const px = sizes[li]; x.font = FONT(px);
    const parts = L.split(" "), sp = x.measureText(" ").width;
    const ws = parts.map((p) => x.measureText(p).width), full = ws.reduce((s, w) => s + w, 0) + sp * (parts.length - 1);
    let X = 510 - full / 2; const Y = y + px * 0.53;
    parts.forEach((p, i) => {
      const s0 = t0 + wi * 0.07, kk = back(s0, s0 + 0.3, curU), o = sm(s0, s0 + 0.1, curU);
      x.save(); x.translate(X + ws[i] / 2, Y + (1 - kk) * 30); x.scale(0.5 + 0.5 * kk, 0.5 + 0.5 * kk); x.globalAlpha = a * o;
      x.lineWidth = Math.max(12, px * 0.16); x.strokeStyle = INK; x.strokeText(p, 0, 0);
      x.shadowColor = color; x.shadowBlur = 18;
      x.fillStyle = flashK > 0.05 ? mix(color, WHITE, flashK * 0.6) : color; x.fillText(p, 0, 0);
      x.restore();
      X += ws[i] + sp; wi++;
    });
    y += px * 1.06;
  });
  x.restore();
}
function tag(txt, X, Y, color, a, px = 54) {
  if (a <= 0) return;
  x.save(); x.font = FONT(px);
  const w = x.measureText(txt).width + 50, h = px * 1.6, s = 0.7 + 0.3 * back(0, 1, a);
  X = cl(X, 80 + w / 2, 925 - w / 2); Y = cl(Y, 560, 1200);
  x.translate(X, Y); x.scale(s, s); x.globalAlpha = Math.min(1, a * 1.5);
  x.fillStyle = "rgba(6,9,18,0.92)"; rr(-w / 2, -h / 2, w, h, 10); x.fill();
  x.fillStyle = color; x.fillRect(-w / 2, -h / 2, 12, h);
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = WHITE; x.fillText(txt, 6, 3);
  x.restore();
}
function stamp(kind, X, Y, s, c) {
  if (s <= 0) return;
  x.save(); x.translate(X, Y); x.scale(s, s);
  x.fillStyle = "rgba(6,9,18,0.9)"; x.beginPath(); x.arc(0, 0, 80, 0, Math.PI * 2); x.fill();
  glow(c, 24, () => { x.strokeStyle = c; x.lineWidth = 12; x.beginPath(); x.arc(0, 0, 66, 0, Math.PI * 2); x.stroke();
    x.lineWidth = 20; x.lineCap = "round"; x.beginPath();
    if (kind === "x") { x.moveTo(-30, -30); x.lineTo(30, 30); x.moveTo(30, -30); x.lineTo(-30, 30); } else { x.moveTo(-34, 4); x.lineTo(-10, 28); x.lineTo(36, -24); }
    x.stroke(); });
  x.restore();
}
// ---------- telestrator (hand-drawn ring and arrow) ----------
function ring(X, Y, r, c, p) {
  if (p <= 0) return;
  x.save(); x.lineCap = "round"; x.lineWidth = 11; x.strokeStyle = c; x.shadowColor = c; x.shadowBlur = 16;
  x.beginPath(); const N = 48, end = cl(p) * 1.12;
  for (let i = 0; i <= N * end; i++) { const a = -2.2 + (i / N) * Math.PI * 2, rr2 = r * (1 + 0.06 * Math.sin(a * 3 + 1)) + i * 0.35; x.lineTo(X + Math.cos(a) * rr2 * 1.12, Y + Math.sin(a) * rr2 * 0.92); }
  x.stroke(); x.restore();
}
function arrow(A, B, c, p) {
  if (p <= 0) return;
  const E = lp(A, B, cl(p)), ang = Math.atan2(E[1] - A[1], E[0] - A[0]);
  x.save(); x.lineCap = "round"; x.lineWidth = 11; x.strokeStyle = c; x.shadowColor = c; x.shadowBlur = 16;
  x.beginPath(); x.moveTo(A[0], A[1]); x.quadraticCurveTo((A[0] + E[0]) / 2 + 30, (A[1] + E[1]) / 2 - 30, E[0], E[1]); x.stroke();
  if (p > 0.6) { x.beginPath(); x.moveTo(E[0] - 40 * Math.cos(ang - 0.5), E[1] - 40 * Math.sin(ang - 0.5)); x.lineTo(E[0], E[1]); x.lineTo(E[0] - 40 * Math.cos(ang + 0.5), E[1] - 40 * Math.sin(ang + 0.5)); x.stroke(); }
  x.restore();
}
function bug(kind, t) {
  x.save(); x.font = FONT(40); x.textBaseline = "middle";
  const txt = kind === "replay" ? "REPLAY  0.25X" : "LIVE", w = x.measureText(txt).width + 86;
  x.fillStyle = "rgba(6,9,18,0.85)"; rr(80, 258, w, 62, 10); x.fill();
  x.fillStyle = kind === "replay" ? ORANGE : RED; x.globalAlpha = 0.55 + 0.45 * (Math.sin(t * 7) > 0 ? 1 : 0.3);
  x.beginPath(); x.arc(112, 289, 12, 0, Math.PI * 2); x.fill();
  x.globalAlpha = 1; x.fillStyle = WHITE; x.fillText(txt, 138, 291);
  x.restore();
}

// ---------- track ----------
const GY = 1160, SC = 1.42, TY = 1200, SPEED = 640;
function track(dist) {
  const sky = x.createLinearGradient(0, 0, 0, GY); sky.addColorStop(0, "#05070f"); sky.addColorStop(1, "#141a2c");
  x.fillStyle = sky; x.fillRect(0, 0, 1080, 1920);
  // grandstand with crowd lights, slow parallax
  x.fillStyle = "#0d1120"; x.fillRect(0, 700, 1080, 260);
  for (let i = 0; i < 160; i++) {
    const X = ((i * 97.3 - dist * 0.25) % 1200 + 1200) % 1200 - 60, Y = 720 + ((i * 53) % 220);
    x.fillStyle = i % 5 === 0 ? "rgba(255,170,90,0.35)" : "rgba(160,180,255,0.18)"; x.fillRect(X, Y, 6, 6);
  }
  x.fillStyle = "#1b2236"; x.fillRect(0, 950, 1080, 14);
  // floodlight haze
  const fl = x.createRadialGradient(540, 640, 40, 540, 640, 700); fl.addColorStop(0, "rgba(255,240,210,0.10)"); fl.addColorStop(1, "rgba(0,0,0,0)");
  x.fillStyle = fl; x.fillRect(0, 0, 1080, 1920);
  // tarmac
  x.fillStyle = "#23262f"; x.fillRect(0, 964, 1080, GY - 964);
  x.fillStyle = "rgba(255,255,255,0.05)"; for (let X = -((dist * 0.6) % 140); X < 1080; X += 140) x.fillRect(X, 1020, 70, 4);
  // racing kerb
  for (let X = -(dist % 120); X < 1080; X += 120) { x.fillStyle = "#c8343f"; x.fillRect(X, GY, 60, 34); x.fillStyle = "#e9edf3"; x.fillRect(X + 60, GY, 60, 34); }
  x.fillStyle = "#0b0d14"; x.fillRect(0, GY + 34, 1080, 1920);
}

// ---------- rider + bike (local units, ground y=0, forward = right) ----------
const RW = [-170, -72], FW = [178, -72], WR = 72;
const UA = 78, FA = 78;
function elbowOf(sh, g) {
  const dx = g[0] - sh[0], dy = g[1] - sh[1], L = Math.hypot(dx, dy), d = Math.min(UA + FA - 0.01, L);
  const m = [sh[0] + dx / 2, sh[1] + dy / 2], h = Math.sqrt(Math.max(0, UA * UA - (d / 2) * (d / 2)));
  return [m[0] - (dy / L) * h, m[1] + (dx / L) * h];
}
const RIDE = { hip: [-70, -205], sh: [8, -340], head: [44, -392], hand: [104, -256], knee: [32, -180], foot: [-8, -98] };
const FALL = { hip: [70, -118], sh: [178, -98], head: [232, -122], hand: [252, -8], el: [226, -56], knee: [-10, -76], foot: [-80, -44] };
function wheel(cx, cy, rot) {
  x.fillStyle = "#0e1016"; x.beginPath(); x.arc(cx, cy, WR, 0, Math.PI * 2); x.fill();
  x.strokeStyle = "#4b5266"; x.lineWidth = 6; x.beginPath(); x.arc(cx, cy, WR - 22, 0, Math.PI * 2); x.stroke();
  x.strokeStyle = "#7f88a3"; x.lineWidth = 5;
  for (let k = 0; k < 5; k++) { const a = rot + (k * Math.PI * 2) / 5; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * (WR - 24), cy + Math.sin(a) * (WR - 24)); x.stroke(); }
  x.fillStyle = "#aab2c8"; x.beginPath(); x.arc(cx, cy, 10, 0, Math.PI * 2); x.fill();
}
function limb(A, B, w, c) { x.strokeStyle = c; x.lineWidth = w; x.lineCap = "round"; x.beginPath(); x.moveTo(A[0], A[1]); x.lineTo(B[0], B[1]); x.stroke(); }
// o: {fall 0..1, glove 0..1, rot, bikeTip, shake}
function rig(o) {
  const k = o.fall || 0;
  x.save(); x.translate(CX + (o.shake || 0), GY); x.scale(SC, SC);
  // bike
  x.save(); x.translate(FW[0], 0); x.rotate(-0.42 * k); x.translate(-FW[0], 0); x.globalAlpha = 1 - 0.35 * k;
  wheel(RW[0], RW[1], o.rot); wheel(FW[0], FW[1], o.rot);
  x.lineCap = "round"; x.lineJoin = "round";
  limb([RW[0], RW[1]], [-30, -112], 12, "#4b5266");
  limb([150, -230], [FW[0], FW[1]], 12, "#9aa3bb");
  x.fillStyle = "#3a3f52"; rr(-70, -165, 130, 80, 14); x.fill();          // engine
  x.fillStyle = "#e9edf5"; x.beginPath(); x.moveTo(-40, -190); x.quadraticCurveTo(40, -262, 128, -222); x.lineTo(118, -170); x.lineTo(-30, -160); x.closePath(); x.fill(); // tank
  x.fillStyle = VIOLET; x.fillRect(10, -214, 70, 12);
  x.fillStyle = "#11131b"; x.beginPath(); x.moveTo(-170, -186); x.lineTo(-40, -196); x.lineTo(-36, -176); x.lineTo(-160, -170); x.closePath(); x.fill(); // seat
  x.fillStyle = "#e9edf5"; x.beginPath(); x.moveTo(-175, -186); x.lineTo(-225, -168); x.lineTo(-160, -160); x.closePath(); x.fill(); // tail
  glow(RED, 14, () => { x.fillStyle = RED; x.fillRect(-232, -172, 12, 8); });
  x.fillStyle = "#e9edf5"; x.beginPath(); x.moveTo(128, -222); x.lineTo(200, -250); x.lineTo(196, -196); x.lineTo(150, -178); x.closePath(); x.fill(); // fairing
  limb([-20, -96], [-210, -114], 9, "#596079");                          // exhaust
  limb([118, -232], [104, -256], 8, "#7f88a3");                          // bar riser
  x.restore();
  // rider
  const P = {}; for (const key of ["hip", "sh", "head", "hand", "knee", "foot"]) P[key] = lp(RIDE[key], FALL[key], k);
  P.el = lp(elbowOf(RIDE.sh, RIDE.hand), FALL.el, k);
  limb(P.hip, P.knee, 34, "#262b38"); limb(P.knee, P.foot, 28, "#262b38");
  x.fillStyle = "#0d0f15"; rr(P.foot[0] - 16, P.foot[1] - 10, 42, 24, 8); x.fill();
  limb(P.hip, P.sh, 52, "#3a4152");
  limb([P.hip[0] + 6, P.hip[1] - 20], [P.sh[0] + 6, P.sh[1] + 10], 8, VIOLET);
  limb(P.sh, P.el, 24, "#3a4152"); limb(P.el, P.hand, 21, "#3a4152");
  // hand: bare skin or riding glove with a cuff and knuckle armour
  const hc = mix(SKIN, GLOVE, o.glove || 0), ang = Math.atan2(P.hand[1] - P.el[1], P.hand[0] - P.el[0]);
  x.save(); x.translate(P.hand[0], P.hand[1]); x.rotate(ang);
  if ((o.glove || 0) > 0.5) { x.fillStyle = GLOVE; rr(-26, -16, 22, 32, 6); x.fill(); }
  x.fillStyle = hc; x.beginPath(); x.ellipse(4, 0, 17, 15, 0, 0, Math.PI * 2); x.fill();
  if ((o.glove || 0) > 0.5) { x.fillStyle = mix(GLOVE, GREEN, 0.55); rr(4, -12, 12, 24, 5); x.fill(); }
  x.restore();
  // helmet
  x.fillStyle = "#e9edf5"; x.beginPath(); x.arc(P.head[0], P.head[1], 36, 0, Math.PI * 2); x.fill();
  x.fillStyle = "#11131b"; x.beginPath(); x.ellipse(P.head[0] + 20, P.head[1] - 2, 18, 13, 0, 0, Math.PI * 2); x.fill();
  x.fillStyle = VIOLET; x.fillRect(P.head[0] - 34, P.head[1] - 6, 26, 7);
  const M = x.getTransform();
  x.restore();
  const toS = (p) => [M.a * p[0] + M.c * p[1] + M.e, M.b * p[0] + M.d * p[1] + M.f];
  return { hand: toS(P.hand), head: toS(P.head), fw: toS([FW[0], 0]) };
}

// ---------- glove close-up (palm side / back side) ----------
function glove(X, Y, s, flip, palmK, knuckK) {
  x.save(); x.translate(X, Y); x.scale(s * flip, s);
  const isBack = flip < 0;
  x.lineJoin = "round";
  const shapes = [() => rr(-72, -44, 144, 150, 40)]
    .concat([[-54, 108], [-19, 124], [17, 118], [52, 96]].map(([fx, L]) => () => rr(fx - 16, -30 - L, 32, L + 20, 16)));
  const thumb = (f) => { x.save(); x.translate(-66, 40); x.rotate(-0.85); rr(-18, -96, 36, 104, 18); f(); x.restore(); };
  glow(VIOLET, 14, () => { x.strokeStyle = rgba(VIOLET, 0.9); x.lineWidth = 8 / s; thumb(() => x.stroke()); shapes.forEach((sh) => { sh(); x.stroke(); }); rr(-80, 96, 160, 86, 16); x.stroke(); });
  x.fillStyle = GLOVE; thumb(() => x.fill()); shapes.forEach((sh) => { sh(); x.fill(); });
  x.fillStyle = "#11121a"; rr(-80, 96, 160, 86, 16); x.fill();                      // cuff
  x.fillStyle = "#2b2e3c"; x.fillRect(-80, 120, 160, 16);                            // strap
  if (!isBack) {
    // palm slider: hard oval plate on the heel of the palm
    const c = mix("#3b4054", GREEN, palmK);
    glow(GREEN, 30 * palmK, () => { x.fillStyle = c; x.beginPath(); x.ellipse(-26, 66, 44, 30, -0.3, 0, Math.PI * 2); x.fill(); });
    x.strokeStyle = "rgba(255,255,255,0.35)"; x.lineWidth = 3 / s; x.beginPath(); x.ellipse(-26, 66, 32, 19, -0.3, 0, Math.PI * 2); x.stroke();
    x.strokeStyle = "rgba(255,255,255,0.08)"; x.lineWidth = 2 / s; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(-60, -20 + i * 14); x.lineTo(60, -20 + i * 14); x.stroke(); }
  } else {
    // knuckle armour: hard shell over the knuckles plus finger pads
    const c = mix("#3b4054", GREEN, knuckK);
    glow(GREEN, 30 * knuckK, () => { x.fillStyle = c; rr(-70, -50, 140, 46, 20); x.fill();
      [[-54, 70], [-19, 82], [17, 78], [52, 62]].forEach(([fx, L]) => { rr(fx - 12, -30 - L - 4, 24, 30, 10); x.fill(); }); });
    x.strokeStyle = "rgba(255,255,255,0.3)"; x.lineWidth = 3 / s; for (const fx of [-35, 0, 35]) { x.beginPath(); x.moveTo(fx, -48); x.lineTo(fx, -6); x.stroke(); }
  }
  x.restore();
}

// ---------- room at home (s2) ----------
function room(u, d, hook) {
  const z = 1 + 0.06 * sm(0, d, u);
  x.save(); x.translate(540, 860); x.scale(z, z); x.translate(-540, -860);
  x.fillStyle = "#151826"; x.fillRect(0, 0, 1080, 1920);
  x.fillStyle = "#1d2133"; for (let X = 0; X < 1080; X += 90) x.fillRect(X, 0, 2, 1150);
  x.fillStyle = "#0e1018"; x.fillRect(0, 1150, 1080, 800);
  // front door, open, daylight outside
  x.fillStyle = "#2a2f45"; x.fillRect(600, 560, 300, 590);
  const dl = x.createLinearGradient(620, 0, 880, 0); dl.addColorStop(0, "rgba(255,226,170,0.9)"); dl.addColorStop(1, "rgba(255,240,210,0.55)");
  x.fillStyle = dl; x.fillRect(625, 585, 250, 565);
  x.fillStyle = "#3a4058"; x.beginPath(); x.moveTo(625, 585); x.lineTo(700, 620); x.lineTo(700, 1120); x.lineTo(625, 1150); x.closePath(); x.fill();
  x.fillStyle = "rgba(255,226,170,0.12)"; x.beginPath(); x.moveTo(625, 1150); x.lineTo(875, 1150); x.lineTo(1000, 1500); x.lineTo(500, 1500); x.closePath(); x.fill();
  // hook rail with the gloves still hanging
  x.fillStyle = "#4b5266"; x.fillRect(120, 640, 360, 18);
  for (const hxp of [200, 380]) { x.fillStyle = "#7f88a3"; x.fillRect(hxp - 5, 656, 10, 34); }
  const sw = 0.06 * Math.sin(u * 2.2);
  x.save(); x.translate(200, 838); x.rotate(Math.PI); glove(0, 0, 0.95, -1, 0, 0); x.restore();
  x.save(); x.translate(380, 670); x.rotate(sw); x.translate(0, 168); x.rotate(Math.PI); glove(0, 0, 0.95, 1, 0, 0); x.restore();
  // keys gone from the bowl: just a small shelf
  x.fillStyle = "#2b2f44"; x.fillRect(120, 1040, 360, 22);
  x.restore();
  return { gloves: [290, 820] };
}

function frame(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  let dist = SPEED * t;
  const right = ["s4", "s5", "s6", "s7", "s8"].includes(id);
  const o = { glove: right ? 1 : 0, rot: dist / (WR * SC), fall: 0, shake: 0 };
  const L = [];
  let mode = "track";

  if (id === "s1") {
    const Ne = at("s1", "never"), Gl = at("s1", "gloves");
    L.push((r) => ring(r.hand[0], r.hand[1], 70, RED, sm(Gl - 0.15, Gl + 0.3, u)));
    L.push((r) => tag("BARE HANDS", r.hand[0], TY, RED, sm(Gl, Gl + 0.25, u)));
    void Ne;
  }
  if (id === "s2") {
    mode = "room";
    const Gl = at("s2", "gloves"), Ho = at("s2", "home"), Fi = at("s2", "five");
    L.push((r) => ring(r.gloves[0], r.gloves[1], 190, RED, sm(Gl - 0.1, Gl + 0.4, u)));
    L.push(() => tag("LEFT AT HOME", CX, TY, RED, sm(Ho - 0.15, Ho + 0.1, u) * (1 - sm(Fi - 0.2, Fi, u))));
    L.push(() => tag("ONLY 5 MINUTES", CX, TY, RED, sm(Fi - 0.05, Fi + 0.2, u)));
  }
  if (id === "s3") {
    const Sl = at("s3", "slip"), Ha = at("s3", "hands"), Hi = at("s3", "hit"), Fs = at("s3", "first");
    const k = sm(Sl, Hi, u);
    o.fall = k;
    // the bike slows to a stop as it goes down (replay, slowed)
    const base = S.s3[0] + LEAD;
    const uu = u < Sl ? u : Sl + (Hi - Sl) * 0.5 * (1 - Math.pow(1 - cl((u - Sl) / (Hi - Sl)), 2));
    dist = SPEED * (base + uu); o.rot = dist / (WR * SC);
    o.shake = 14 * flash(u, Hi) * Math.sin(u * 90);
    L.push(() => { // gravel patch the front tyre hits
      const a = 1 - sm(Hi + 0.3, Hi + 0.8, u);
      const px = CX + FW[0] * SC + (Sl - uu) * SPEED;
      x.save(); x.globalAlpha = a; for (let i = 0; i < 70; i++) { x.fillStyle = i % 3 ? "#8a7a62" : "#b49c74"; x.beginPath(); x.arc(px - 120 + ((i * 37) % 260), GY - 4 - ((i * 13) % 14), 5 + (i % 3), 0, Math.PI * 2); x.fill(); } x.restore();
    });
    L.push((r) => { const b = flash(u, Hi + 0.05) * 1.4; if (b > 0) glow(RED, 30, () => { x.strokeStyle = rgba(RED, cl(b)); x.lineWidth = 8; for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; x.beginPath(); x.moveTo(r.hand[0] + Math.cos(a) * 40, r.hand[1] + Math.sin(a) * 40); x.lineTo(r.hand[0] + Math.cos(a) * 95, r.hand[1] + Math.sin(a) * 95); x.stroke(); } }); });
    L.push((r) => ring(r.hand[0], r.hand[1], 64, RED, sm(Hi + 0.05, Hi + 0.4, u)));
    L.push((r) => arrow([r.hand[0] - 300, r.hand[1] - 260], [r.hand[0] - 70, r.hand[1] - 50], RED, sm(Ha - 0.1, Hi, u)));
    L.push(() => tag("SLIP", CX, TY, RED, sm(Sl - 0.1, Sl + 0.15, u) * (1 - sm(Hi - 0.15, Hi, u))));
    L.push(() => tag("HANDS HIT FIRST", CX, TY, RED, sm(Hi, Hi + 0.2, u)));
    L.push(() => stamp("x", 800, 640, back(Fs, Fs + 0.3, u) * 0.75, RED));
  }
  if (id === "s4") {
    const We = at("s4", "wear"), Gl = at("s4", "gloves"), Ev = at("s4", "every");
    o.glove = sm(Gl - 0.2, Gl + 0.1, u);
    L.push((r) => { const f = flash(u, Gl); if (f > 0) glow(GREEN, 40, () => { x.fillStyle = rgba(GREEN, 0.5 * f); x.beginPath(); x.arc(r.hand[0], r.hand[1], 50, 0, Math.PI * 2); x.fill(); }); });
    L.push((r) => ring(r.hand[0], r.hand[1], 70, GREEN, sm(Gl - 0.1, Gl + 0.35, u)));
    L.push(() => tag("RIDING GLOVES", CX, TY, GREEN, sm(Gl - 0.1, Gl + 0.15, u) * (1 - sm(Ev - 0.2, Ev, u))));
    L.push(() => tag("EVERY RIDE", CX, TY, GREEN, sm(Ev - 0.05, Ev + 0.2, u)));
    void We;
  }
  if (id === "s5") {
    mode = "glove";
    const Pa = at("s5", "palm"), Pr = at("s5", "protection"), Kn = at("s5", "knuckles");
    const fl = Math.cos(Math.PI * sm(Pr - 0.25, Pr + 0.05, u));   // 1 palm side -> -1 back side
    L.push(() => ring(458, 982, 105, GREEN, fl > 0 ? sm(Pa, Pa + 0.4, u) : 0));
    L.push(() => ring(510, 796, 165, GREEN, fl < 0 ? sm(Kn - 0.3, Kn + 0.2, u) : 0));
    L.push(() => tag("PALM SLIDER", CX, TY, GREEN, sm(Pa, Pa + 0.25, u) * (1 - sm(Pr - 0.3, Pr - 0.1, u))));
    L.push(() => tag("KNUCKLE ARMOUR", CX, TY, VIOLET, sm(Kn - 0.3, Kn, u)));
    o.flip = fl; o.palmK = sm(Pa, Pa + 0.3, u); o.knuckK = sm(Kn - 0.3, Kn + 0.1, u);
  }
  if (id === "s6") {
    const Sh = at("s6", "short"), Lo = at("s6", "long"), Gl = at("s6", "gloves");
    L.push(() => tag("SHORT RIDE", 300, TY, VIOLET, sm(Sh - 0.05, Sh + 0.2, u) * (1 - sm(Lo - 0.15, Lo, u))));
    L.push(() => tag("LONG RIDE", 700, TY, VIOLET, sm(Lo - 0.05, Lo + 0.2, u) * (1 - sm(Gl - 0.15, Gl, u))));
    L.push(() => tag("GLOVES ON", CX, TY, GREEN, sm(Gl - 0.05, Gl + 0.2, u)));
    L.push((r) => ring(r.hand[0], r.hand[1], 70, GREEN, sm(Gl - 0.1, Gl + 0.3, u)));
    L.push(() => stamp("v", 800, 640, back(Gl + 0.2, Gl + 0.5, u) * 0.75, GREEN));
  }

  let r;
  if (mode === "room") r = room(u, d, true);
  else if (mode === "glove") {
    track(dist * 0.15);
    x.save(); x.fillStyle = "rgba(6,9,18,0.72)"; x.fillRect(0, 0, 1080, 1920); x.restore();
    const s = 2.0 + 0.08 * sm(0, d, u);
    glove(510, 850, s, Math.abs(o.flip) < 0.04 ? 0.04 * Math.sign(o.flip || 1) : o.flip, o.palmK, o.knuckK);
    r = {};
  } else { track(dist); r = rig(o); }
  L.forEach((f) => f(r));
  if (id === "s3") bug("replay", t); else if (["s1", "s4", "s6"].includes(id)) bug("live", t);
  // broadcast lines (soft scanlines)
  x.fillStyle = "rgba(0,0,0,0.10)"; for (let y = 0; y < 1920; y += 5) x.fillRect(0, y, 1080, 2);

  if (id === "s1") words(["NEVER RIDE", "WITHOUT GLOVES"], RED, 405, 0.0, 1, 150, Math.max(flash(u, 0.05), flash(u, at("s1", "never")), flash(u, at("s1", "gloves"))));
  if (id === "s2") words(["GLOVES LEFT", "AT HOME"], RED, 405, 0.0, 1, 160, flash(u, at("s2", "home")) * 0.6);
  if (id === "s3") words(["HANDS HIT", "THE ROAD FIRST"], RED, 405, 0.0, 1, 160, flash(u, at("s3", "hit")) * 0.6);
  if (id === "s4") words(["REAL", "RIDING GLOVES"], GREEN, 405, 0.0, 1, 160, flash(u, at("s4", "gloves")) * 0.6);
  if (id === "s5") words(["SLIDERS AND", "KNUCKLE ARMOUR"], GREEN, 400, 0.0, 1, 150, flash(u, at("s5", "knuckles")) * 0.6);
  if (id === "s6") words(["EVERY RIDE.", "GLOVES ON."], GREEN, 405, 0.0, 1, 160, flash(u, at("s6", "gloves")) * 0.6);
  if (id === "s7") {
    x.save(); x.fillStyle = "rgba(4,6,12,0.8)"; x.fillRect(0, 0, 1080, 1920); x.restore();
    words(["HANDS HIT FIRST."], ORANGE, 680, 0.0, 1, 150, flash(u, 0.05));
    words(["GLOVE UP."], ORANGE, 940, at("s7", "glove") - 0.05, 1, 190, flash(u, at("s7", "glove")));
  }
  if (id === "s8") {
    x.save(); x.fillStyle = "rgba(4,6,12,0.9)"; x.fillRect(0, 0, 1080, 1920); x.restore();
    const [c1 = "DOWNLOAD", c2 = "APEX"] = BRAND.cta || [];
    words([c1], WHITE, 720, 0.1, 1, 130);
    words([c2], RED, 920, 0.25, 1, 170);
    if (BRAND.sub) tag(BRAND.sub, CX, 1110, GREEN, sm(0.5, 0.75, u), 50);
  }
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["gloves-broadcast"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
