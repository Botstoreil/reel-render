// handlebar-bag (Apex 96, TikTok, NEVER) - BLUEPRINT / TECHNICAL DRAWING style: a side-view line drawing of a rider on a
// motorcycle on a blue engineering grid, white strokes with a cyan glow, dashed dimension lines and drawing callouts.
// s1 a red grocery bag hangs from the right grip. s2 it swings, a red rotation arrow shows the steering pulled. s3 it
// swings into the front wheel, the spokes stop and the bike pitches forward: red X. s4 green: the bag flies into a top
// box, then sits strapped to the seat. s5 a violet backpack on the rider, a centre-of-gravity mark low and close.
// s6 green grips and light steering arrows, a tick. Time only from hf-seek.
const { S, W, LEAD, BRAND = {} } = window.__EV;
const IDS = Object.keys(S);
const at = (id, word, n = 1, fb = 0.5) => {
  const k = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
  const hits = (W[id] ? W[id].words : []).filter((w) => k(w.text).startsWith(k(word)));
  return hits[n - 1] ? hits[n - 1].start : S[id][1] * fb;
};
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const sm = (a, b, v) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const back = (a, b, v) => { const t = cl((v - a) / (b - a)); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const flash = (u, T) => Math.max(0, 1 - Math.abs(u - T) / 0.25);
const lerp = (a, b, k) => a + (b - a) * k;
const sceneOf = (t) => { let id = IDS[0]; for (const k of IDS) if (t >= S[k][0]) id = k; return { id, u: t - S[id][0] - LEAD, d: S[id][1] }; };

const cv = document.getElementById("world");
const x = cv.getContext("2d");
const RED = "#ff4a4a", GREEN = "#3ff08a", ORANGE = "#ffa13a", WHITE = "#eaf6ff", BG = "#0a2747", VIOLET = "#b49bff", CYAN = "#7fd6ff";
const FONT = (px) => `900 ${px}px Inter, Arial, sans-serif`;
const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const rgba = (h, a) => { const [r, g, b] = hx(h); return `rgba(${r},${g},${b},${a})`; };

let curU = 0;
function words(lines, color, cy, t0, a = 1, maxPx = 150, flashK = 0, stroke = BG) {
  if (a <= 0) return;
  x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.textAlign = "center"; x.textBaseline = "middle"; x.lineJoin = "round"; x.shadowBlur = 0;
  const sizes = lines.map((L) => { x.font = FONT(100); const n = L.split(" ").length - 1; return Math.min(maxPx, (830 / (x.measureText(L).width + n * 18)) * 100); });
  const tot = sizes.reduce((s, q) => s + q * 1.06, 0);
  let y = cy - tot / 2, wi = 0;
  lines.forEach((L, li) => {
    const px = sizes[li]; x.font = FONT(px);
    const parts = L.split(" "), sp = Math.max(x.measureText(" ").width, px * 0.32);
    const ws = parts.map((q) => x.measureText(q).width), full = ws.reduce((s, w) => s + w, 0) + sp * (parts.length - 1);
    let X = 540 - full / 2; const Y = y + px * 0.53;
    parts.forEach((q, i) => {
      const s0 = t0 + wi * 0.07, kk = back(s0, s0 + 0.3, curU), o = sm(s0, s0 + 0.1, curU);
      x.save(); x.translate(X + ws[i] / 2, Y + (1 - kk) * 30); x.scale(0.5 + 0.5 * kk, 0.5 + 0.5 * kk); x.globalAlpha = a * o;
      x.lineWidth = Math.max(12, px * 0.16); x.strokeStyle = stroke; x.strokeText(q, 0, 0);
      x.fillStyle = flashK > 0.05 ? "#ffffff" : color; x.fillText(q, 0, 0);
      x.restore();
      X += ws[i] + sp; wi++;
    });
    y += px * 1.06;
  });
  x.restore();
}
const TY = 330;
function tag(txt, X, Y, color, a, px = 56) {      // drawing callout: dark box, thin double border
  if (a <= 0) return;
  x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.shadowBlur = 0; x.font = FONT(px);
  const w = x.measureText(txt).width + 64, h = px * 1.6, s = 0.7 + 0.3 * back(0, 1, a);
  X = cl(X, 80 + w / 2, 920 - w / 2);
  x.translate(X, Y); x.scale(s, s); x.globalAlpha = Math.min(1, a * 1.5);
  x.fillStyle = "rgba(6,22,44,0.94)"; x.fillRect(-w / 2, -h / 2, w, h);
  x.strokeStyle = color; x.lineWidth = 6; x.strokeRect(-w / 2, -h / 2, w, h);
  x.lineWidth = 2; x.strokeRect(-w / 2 + 10, -h / 2 + 10, w - 20, h - 20);
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = color; x.fillText(txt, 0, 3);
  x.restore();
}
function stampX(X, Y, a) {
  if (a <= 0) return;
  x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.translate(X, Y); const s = 1.6 - 0.6 * back(0, 1, a); x.scale(s, s); x.globalAlpha = cl(a * 1.3);
  x.strokeStyle = RED; x.lineWidth = 34; x.lineCap = "round"; x.shadowColor = RED; x.shadowBlur = 30;
  x.beginPath(); x.moveTo(-110, -110); x.lineTo(110, 110); x.moveTo(110, -110); x.lineTo(-110, 110); x.stroke();
  x.restore();
}
function check(X, Y, a) {
  if (a <= 0) return;
  x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.translate(X, Y); const s = 0.6 + 0.4 * back(0, 1, a); x.scale(s, s); x.globalAlpha = cl(a * 1.3);
  x.strokeStyle = GREEN; x.lineWidth = 30; x.lineCap = "round"; x.lineJoin = "round"; x.shadowColor = GREEN; x.shadowBlur = 30;
  x.beginPath(); x.moveTo(-80, 0); x.lineTo(-20, 60); x.lineTo(90, -70); x.stroke();
  x.restore();
}

// ---------- the drawing (world coordinates, 1080 x 1920) ----------
const RW = [330, 1050], FW = [790, 1050], WR = 120, GROUND = 1172;
const H = [742, 792];                          // right grip, where the bag hangs
function ln(pts, col = WHITE, w = 6, dash = null) {
  x.save(); x.strokeStyle = col; x.lineWidth = w; x.lineCap = "round"; x.lineJoin = "round"; if (dash) x.setLineDash(dash);
  x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); x.restore();
}
function wheel(c, rot, col = WHITE) {
  x.save(); x.strokeStyle = col; x.lineWidth = 7;
  x.fillStyle = "rgba(127,214,255,0.16)"; x.beginPath(); x.arc(c[0], c[1], WR, 0, Math.PI * 2); x.arc(c[0], c[1], WR - 22, 0, Math.PI * 2, true); x.fill();   // fat tyre
  x.beginPath(); x.arc(c[0], c[1], WR, 0, Math.PI * 2); x.stroke();
  x.lineWidth = 4; x.beginPath(); x.arc(c[0], c[1], WR - 22, 0, Math.PI * 2); x.stroke();
  x.beginPath(); x.arc(c[0], c[1], 40, 0, Math.PI * 2); x.stroke();   // brake disc
  x.lineWidth = 3;
  for (let i = 0; i < 10; i++) { const a = rot + (i * Math.PI) / 5; x.beginPath(); x.moveTo(c[0], c[1]); x.lineTo(c[0] + Math.cos(a) * (WR - 22), c[1] + Math.sin(a) * (WR - 22)); x.stroke(); }
  x.fillStyle = col; x.beginPath(); x.arc(c[0], c[1], 12, 0, Math.PI * 2); x.fill();
  x.restore();
}
function bagShape(cx, cy, col, a, rot = 0, sc = 1) {   // a grocery bag: body, folded top, two handles, a leaf peeking out
  if (a <= 0) return;
  x.save(); x.translate(cx, cy); x.rotate(rot); x.scale(sc, sc); x.globalAlpha *= a;
  x.fillStyle = rgba(col, 0.28); x.strokeStyle = col; x.lineWidth = 6; x.lineJoin = "round";
  x.beginPath(); x.moveTo(-44, -30); x.lineTo(44, -30); x.lineTo(52, 62); x.lineTo(-52, 62); x.closePath(); x.fill(); x.stroke();
  x.beginPath(); x.moveTo(-26, -30); x.quadraticCurveTo(-18, -66, 0, -66); x.quadraticCurveTo(18, -66, 26, -30); x.stroke();
  x.strokeStyle = GREEN; x.lineWidth = 5; x.beginPath(); x.moveTo(-18, -30); x.quadraticCurveTo(-30, -54, -10, -60); x.stroke();
  x.strokeStyle = ORANGE; x.beginPath(); x.arc(20, -36, 10, Math.PI, 0); x.stroke();
  x.restore();
}
function rider(pack, gripCol) {
  const hip = [470, 846], sh = [566, 694], hd = [600, 636], knee = [590, 930], foot = [566, 1018];
  ln([hip, sh], WHITE, 9); ln([hip, knee, foot], WHITE, 9);
  ln([sh, [650, 760], H], WHITE, 8);
  x.save(); x.strokeStyle = WHITE; x.lineWidth = 7; x.fillStyle = BG; x.beginPath(); x.arc(hd[0], hd[1], 44, 0, Math.PI * 2); x.fill(); x.stroke();
  x.strokeStyle = CYAN; x.lineWidth = 5; x.beginPath(); x.arc(hd[0] + 6, hd[1] + 2, 28, -0.7, 0.7); x.stroke(); x.restore();
  if (pack > 0) {                              // backpack on the rider's back
    x.save(); x.globalAlpha *= pack; x.translate(lerp(520, 503, 1), 760); x.rotate(-0.56);
    x.fillStyle = rgba(VIOLET, 0.35); x.strokeStyle = VIOLET; x.lineWidth = 7;
    x.beginPath(); x.roundRect(-46, -70, 72, 140, 18); x.fill(); x.stroke();
    x.lineWidth = 4; x.beginPath(); x.moveTo(-36, 10); x.lineTo(16, 10); x.stroke(); x.restore();
  }
  if (gripCol) { x.save(); x.fillStyle = gripCol; x.shadowColor = gripCol; x.shadowBlur = 30; x.beginPath(); x.arc(H[0], H[1], 22, 0, Math.PI * 2); x.fill(); x.restore(); }
}
function bike(rotF, rotR) {
  wheel(RW, rotR); wheel(FW, rotF);
  ln([RW, [470, 990], [612, 1010]]);                       // swing arm, lower frame
  x.save(); x.strokeStyle = WHITE; x.lineWidth = 6; x.strokeRect(470, 926, 140, 96);   // engine block
  x.lineWidth = 3; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(486, 944 + i * 18); x.lineTo(594, 944 + i * 18); x.stroke(); } x.restore();
  ln([[612, 1010], [724, 836]], WHITE, 9);                  // down tube to the steering head
  x.save(); x.fillStyle = "rgba(127,214,255,0.22)"; x.strokeStyle = WHITE; x.lineWidth = 7; x.lineJoin = "round";   // fuel tank
  x.beginPath(); x.moveTo(560, 868); x.quadraticCurveTo(600, 818, 700, 826); x.lineTo(722, 840); x.quadraticCurveTo(690, 900, 600, 912); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = "rgba(127,214,255,0.14)"; x.beginPath(); x.moveTo(400, 878); x.quadraticCurveTo(470, 852, 562, 866); x.lineTo(560, 890); x.lineTo(410, 896); x.closePath(); x.fill(); x.stroke();   // seat
  x.fillStyle = "rgba(127,214,255,0.12)"; x.fillRect(470, 926, 140, 96);
  x.restore();
  x.save(); x.strokeStyle = WHITE; x.lineWidth = 6; x.fillStyle = "rgba(255,240,170,0.35)"; x.beginPath(); x.arc(752, 846, 24, -1.2, 1.2); x.closePath(); x.fill(); x.stroke(); x.restore();   // headlight
  x.save(); x.strokeStyle = WHITE; x.lineWidth = 7; x.beginPath(); x.arc(FW[0], FW[1], WR + 18, -2.3, -1.0); x.stroke(); x.beginPath(); x.arc(RW[0], RW[1], WR + 18, -2.6, -1.4); x.stroke(); x.restore();
  ln([[560, 868], [600, 930]], WHITE, 5);
  ln([[350, 900], [420, 872]], WHITE, 6);                   // tail
  ln([FW, [724, 836]], WHITE, 9);                           // fork
  ln([[724, 836], [716, 800], H], WHITE, 7);                // bar riser + bar
  ln([[310, 1002], [470, 1022]], CYAN, 4, [14, 10]);         // exhaust (dashed)
}
function grid(scroll) {
  x.fillStyle = BG; x.fillRect(0, 0, 1080, 1920);
  x.strokeStyle = "rgba(127,214,255,0.10)"; x.lineWidth = 2;
  for (let gx = 0; gx <= 1080; gx += 60) { x.beginPath(); x.moveTo(gx, 0); x.lineTo(gx, 1920); x.stroke(); }
  for (let gy = 0; gy <= 1920; gy += 60) { x.beginPath(); x.moveTo(0, gy); x.lineTo(1080, gy); x.stroke(); }
  x.strokeStyle = "rgba(127,214,255,0.22)";
  for (let gx = 0; gx <= 1080; gx += 300) { x.beginPath(); x.moveTo(gx, 0); x.lineTo(gx, 1920); x.stroke(); }
  for (let gy = 0; gy <= 1920; gy += 300) { x.beginPath(); x.moveTo(0, gy); x.lineTo(1080, gy); x.stroke(); }
  void scroll;
}
function groundLine(scroll) {
  ln([[-400, GROUND], [1500, GROUND]], CYAN, 5);
  x.save(); x.strokeStyle = "rgba(127,214,255,0.55)"; x.lineWidth = 3;
  for (let k = -10; k < 40; k++) { const gx = ((k * 50 - scroll) % 2000 + 2000) % 2000 - 400; x.beginPath(); x.moveTo(gx, GROUND); x.lineTo(gx - 26, GROUND + 30); x.stroke(); }
  x.restore();
}
function arcArrow(cx, cy, r, a0, a1, col, a, w = 8) {        // curved arrow
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.strokeStyle = col; x.fillStyle = col; x.lineWidth = w; x.lineCap = "round"; x.setLineDash([18, 12]);
  x.beginPath(); x.arc(cx, cy, r, a0, a1, a1 < a0); x.stroke(); x.setLineDash([]);
  const ex = cx + Math.cos(a1) * r, ey = cy + Math.sin(a1) * r, dir = a1 + (a1 > a0 ? Math.PI / 2 : -Math.PI / 2);
  x.translate(ex, ey); x.rotate(dir); x.beginPath(); x.moveTo(18, 0); x.lineTo(-14, -16); x.lineTo(-14, 16); x.closePath(); x.fill();
  x.restore();
}
function arrow(p0, p1, col, a, w = 7) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.strokeStyle = col; x.fillStyle = col; x.lineWidth = w; x.lineCap = "round";
  x.beginPath(); x.moveTo(p0[0], p0[1]); x.lineTo(p1[0], p1[1]); x.stroke();
  const ang = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
  [[p1, ang], [p0, ang + Math.PI]].forEach(([q, g]) => { x.save(); x.translate(q[0], q[1]); x.rotate(g); x.beginPath(); x.moveTo(16, 0); x.lineTo(-12, -14); x.lineTo(-12, 14); x.closePath(); x.fill(); x.restore(); });
  x.restore();
}
function cgMark(cx, cy, col, a) {                            // centre-of-gravity symbol
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(cx, cy); const s = 0.6 + 0.4 * back(0, 1, a); x.scale(s, s);
  x.strokeStyle = col; x.lineWidth = 5; x.fillStyle = col; x.shadowColor = col; x.shadowBlur = 20;
  x.beginPath(); x.arc(0, 0, 34, 0, Math.PI * 2); x.stroke();
  x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, 34, -Math.PI / 2, 0); x.closePath(); x.fill();
  x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, 34, Math.PI / 2, Math.PI); x.closePath(); x.fill();
  x.restore();
}
function topBox(a, col) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.fillStyle = rgba(col, 0.22); x.strokeStyle = col; x.lineWidth = 7; x.shadowColor = col; x.shadowBlur = 18;
  x.beginPath(); x.roundRect(268, 770, 150, 108, 20); x.fill(); x.stroke();
  x.shadowBlur = 0; x.lineWidth = 4; x.beginPath(); x.moveTo(268, 806); x.lineTo(418, 806); x.stroke();
  x.restore();
}
// camera keys (absolute time): [t, zoom, focus x, focus y]
const st = (id) => S[id][0];
const CAM = [
  [0, 1.0, 620, 900], [st("s2") - 0.2, 1.0, 620, 900], [st("s2") + 0.5, 1.14, 690, 880], [st("s3") + 0.2, 1.14, 690, 880],
  [st("s3") + 0.7, 1.1, 720, 940], [st("s4") + 0.1, 1.1, 720, 940], [st("s4") + 0.6, 1.1, 480, 900], [st("s5") + 0.1, 1.1, 500, 900],
  [st("s5") + 0.6, 1.03, 600, 900], [st("s6") + 0.1, 1.05, 620, 900], [st("s6") + 0.6, 1.14, 680, 860], [st("s7"), 1.14, 680, 860], [99, 1.14, 680, 860],
];
const BASE = 1.3;                              // the whole drawing at 1.3x so it fills the frame
function camAt(t) {
  for (let i = 0; i < CAM.length - 1; i++) { const [t0, z0, x0, y0] = CAM[i], [t1, z1, x1, y1] = CAM[i + 1]; if (t <= t1) { const k = sm(t0, t1, t); return [lerp(z0, z1, k), lerp(x0, x1, k), lerp(y0, y1, k)]; } }
  return CAM[CAM.length - 1].slice(1);
}

function frame(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.shadowBlur = 0;
  const L = [];
  let swingAmp = 0.22, swingRate = 4.2, bagA = 1, bagCol = RED, bagLen = 96, pitch = 0, stopAt = 1e9, steerA = 0, boxA = 0, boxCol = GREEN,
    bagTo = null, packA = 0, cgA = 0, gripCol = null, lightA = 0, bg = 0, hitK = 0;

  if (id === "s2") {
    const Sw = at("s2", "swings", 1, 0.1), Pu = at("s2", "pulls", 1, 0.45);
    swingAmp = lerp(0.22, 0.62, sm(Sw - 0.1, Sw + 0.5, u)); steerA = sm(Pu - 0.1, Pu + 0.3, u);
    L.push(() => tag("IT SWINGS", 540, TY, RED, sm(Sw - 0.1, Sw + 0.15, u) * (1 - sm(Pu - 0.25, Pu - 0.05, u)), 64));
    L.push(() => tag("PULLS THE STEERING", 540, TY, RED, sm(Pu - 0.05, Pu + 0.15, u), 56));
  }
  if (id === "s3") {
    const Ca = at("s3", "catch", 1, 0.12), St = at("s3", "stop", 1, 0.66);
    swingAmp = 0.62; hitK = sm(Ca - 0.1, Ca + 0.35, u); stopAt = S.s3[0] + LEAD + St;
    pitch = -0.1 * back(St, St + 0.45, u);
    L.push(() => tag("CATCHES THE WHEEL", 540, TY, RED, sm(Ca - 0.1, Ca + 0.15, u) * (1 - sm(St - 0.25, St - 0.05, u)), 56));
    L.push(() => tag("STOPS IT DEAD", 540, TY, RED, sm(St - 0.05, St + 0.15, u), 62));
    L.push(() => stampX(780, 620, sm(St + 0.15, St + 0.45, u)));
  }
  if (id === "s4") {
    const To = at("s4", "top", 1, 0.36), Sr = at("s4", "strap", 1, 0.55);
    bagCol = GREEN; swingAmp = 0.12;
    const fly = sm(To - 0.25, To + 0.25, u), fly2 = sm(Sr - 0.15, Sr + 0.3, u);
    boxA = sm(To - 0.3, To, u) * (1 - fly2);
    bagTo = [fly, fly2];
    L.push(() => tag("TOP BOX", 540, TY, GREEN, sm(To - 0.1, To + 0.15, u) * (1 - sm(Sr - 0.25, Sr - 0.05, u)), 66));
    L.push(() => tag("OR STRAP IT", 540, TY, GREEN, sm(Sr - 0.05, Sr + 0.15, u), 64));
  }
  if (id === "s5") {
    const Ba = at("s5", "backpack", 1, 0.05), Lo = at("s5", "low", 1, 0.62);
    bagA = 0; packA = sm(Ba - 0.1, Ba + 0.3, u); cgA = sm(Lo - 0.25, Lo + 0.1, u);
    L.push(() => tag("BACKPACK", 540, TY, VIOLET, sm(Ba - 0.1, Ba + 0.15, u) * (1 - sm(Lo - 0.3, Lo - 0.1, u)), 66));
    L.push(() => tag("LOW AND CLOSE", 540, TY, GREEN, sm(Lo - 0.1, Lo + 0.15, u), 62));
  }
  if (id === "s6") {
    const Ha = at("s6", "hands", 1, 0.1), Sg = at("s6", "steering", 1, 0.5), Li = at("s6", "light", 1, 0.8);
    bagA = 0; packA = 1; gripCol = sm(Ha - 0.1, Ha + 0.2, u) > 0.5 ? GREEN : null; lightA = sm(Sg - 0.1, Sg + 0.3, u);
    L.push(() => tag("BARS STAY CLEAR", 540, TY, GREEN, sm(Ha - 0.1, Ha + 0.15, u) * (1 - sm(Sg - 0.25, Sg - 0.05, u)), 58));
    L.push(() => tag("LIGHT STEERING", 540, TY, GREEN, sm(Sg - 0.05, Sg + 0.15, u), 60));
    L.push(() => check(760, 1000, sm(Li, Li + 0.3, u)));
  }
  if (id >= "s7") { bagA = 0; packA = 1; bg = 1; }

  // ---- draw ----
  const tm = Math.min(t, stopAt);
  const scroll = tm * 260;
  grid(scroll);
  const [z, fx, fy] = camAt(t);
  const Z = BASE * z;
  const bx0 = 520 + (fx - 620) * BASE, by0 = 963 + (fy - 900) * BASE, pull = cl((z - 1) / 0.14) * 0.35;
  const sx = lerp(bx0, 520, pull), sy = lerp(by0, 900, pull);
  x.setTransform(Z, 0, 0, Z, sx - fx * Z, sy - fy * Z);
  x.shadowColor = CYAN; x.shadowBlur = 14;
  groundLine(scroll);
  // whole bike pitches forward around the front tyre contact when the wheel locks
  x.save(); x.translate(FW[0], GROUND); x.rotate(pitch); x.translate(-FW[0], -GROUND);
  const rot = tm * 7.5;
  bike(rot, rot);
  rider(packA, gripCol);
  topBox(boxA, boxCol);
  // the bag on its handles: a pendulum from the grip (s3 it swings forward into the spokes)
  if (bagA > 0) {
    let th = swingAmp * Math.sin(t * swingRate);
    if (id === "s3") th = lerp(swingAmp * Math.sin(t * swingRate), -0.62, hitK);
    let bx = H[0] + Math.sin(-th) * bagLen, by = H[1] + 62 + Math.cos(th) * bagLen * 0.55 + (id === "s3" ? 70 * hitK : 0);
    let brot = th * 0.8, sc = 1;
    if (id === "s3") { bx = lerp(bx, FW[0] - 8, hitK); }
    if (bagTo) {                                   // s4: off the bars into the top box, then strapped on the seat
      const [f1, f2] = bagTo;
      const box = [343, 822], seat = [470, 830];
      const arc = Math.sin(f1 * Math.PI) * -170;
      bx = lerp(bx, box[0], f1); by = lerp(by, box[1], f1) + arc; brot = lerp(brot, 0, f1); sc = lerp(1, 0.9, f1);
      bx = lerp(bx, seat[0], f2); by = lerp(by, seat[1], f2) + Math.sin(f2 * Math.PI) * -120;
    }
    if (!bagTo || bagTo[0] < 0.5) ln([H, [bx, by - 56 * sc]], bagCol, 4);
    x.save(); x.shadowColor = bagCol; x.shadowBlur = 18; bagShape(bx, by, bagCol, bagA, brot, sc); x.restore();
    if (bagTo && bagTo[1] > 0.6) { const k = sm(0.6, 1, bagTo[1]); ln([[bx - 70, by - 6], [bx + 70, by - 6]], VIOLET, 7 * k); ln([[bx - 70, by + 30], [bx + 70, by + 30]], VIOLET, 7 * k); }
  }
  // s2: steering pulled - a red curved arrow round the steering head and a dashed swing arc
  if (steerA > 0) {
    arcArrow(724, 836, 140, -2.2, -0.7, RED, steerA, 13);
    x.save(); x.globalAlpha = steerA; x.strokeStyle = RED; x.lineWidth = 3; x.setLineDash([10, 10]); x.beginPath(); x.arc(H[0], H[1], 150, 0.9, 2.2); x.stroke(); x.restore();
  }
  if (id === "s3" && hitK > 0.6) { x.save(); x.strokeStyle = RED; x.lineWidth = 9; x.shadowColor = RED; x.shadowBlur = 30; x.globalAlpha = sm(0.6, 1, hitK); x.beginPath(); x.arc(FW[0], FW[1], WR + 14, 0, Math.PI * 2); x.stroke(); x.restore(); }
  // s5: weight low and close - CG mark with dimension lines to the bike's centre
  if (cgA > 0) {
    cgMark(540, 900, GREEN, cgA);
    ln([[540, 940], [540, GROUND - 8]], GREEN, 3, [10, 8]);
    arrow([476, 900], [600, 900], GREEN, cgA * 0.9, 5);
  }
  if (lightA > 0) { arcArrow(724, 836, 110, -1.9, -1.2, GREEN, lightA, 7); arcArrow(724, 836, 110, -0.9, -1.6, GREEN, lightA, 7); }
  x.restore();
  x.setTransform(1, 0, 0, 1, 0, 0); x.shadowBlur = 0;
  if (id === "s3") { const St = at("s3", "stop", 1, 0.66); const f = flash(u, St + 0.05); if (f > 0) { x.fillStyle = `rgba(255,74,74,${0.22 * f})`; x.fillRect(0, 0, 1080, 1920); } }
  L.forEach((fn) => fn());

  if (id === "s1") words(["NEVER HANG A BAG", "ON YOUR HANDLEBAR"], RED, 378, -0.6, 1, 128, Math.max(flash(u, at("s1", "never", 1, 0.4)), flash(u, at("s1", "handlebar", 1, 0.8))));
  if (id === "s7") {
    x.save(); x.fillStyle = rgba(BG, 0.9 * bg); x.fillRect(0, 0, 1080, 1920); x.restore();
    words(["SHOPPING?"], ORANGE, 640, 0.0, 1, 170, flash(u, at("s7", "shopping", 1, 0.1)));
    words(["BARS STAY", "EMPTY."], "#62ff9a", 930, at("s7", "bars", 1, 0.35) - 0.05, 1, 170, flash(u, at("s7", "empty", 1, 0.7) + 0.1));
  }
  if (id === "s8") {
    x.save(); x.fillStyle = rgba(BG, 0.96); x.fillRect(0, 0, 1080, 1920); x.restore();
    const [c1 = "DOWNLOAD", c2 = "APEX"] = BRAND.cta || [];
    words([c1], "#f4f7fa", 720, 0.1, 1, 130);
    words([c2], "#ff4d4d", 920, 0.25, 1, 170);
    if (BRAND.sub) tag(BRAND.sub, 540, 1110, GREEN, sm(0.5, 0.75, u), 50);
  }
  void d;
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["handlebar-bag"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
