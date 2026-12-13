// fat-switch (DoFast 04, plan topic 2) - same kit as fast-ladder; the story lives in frame2() at the bottom
// (frame() above is fast-ladder's, kept only as unused reference). COMIC ART style kit (from light-switch / Hidden Cam 48): cream page, one panel per line,
// flat bold colours, halftone shading, onomatopoeia bursts. Props: alarm clock, phone fasting timer, dinner plate, night-to-noon timeline.
// Time only from hf-seek.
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

const cv = document.getElementById("world");
const x = cv.getContext("2d");

// ===================== STYLE KIT: COMIC ART =====================
const RED = "#e8202a", GREEN = "#17b866", VIOLET = "#6c55ff", ORANGE = "#ff7a00", YELLOW = "#ffd21a", WHITE = "#ffffff";
const INK = "#111111", PAPER = "#fbf1d8", NIGHT = "#1d2257";
const CX = 510, TAU = Math.PI * 2;
const PX0 = 50, PY0 = 545, PW = 900, PH = 670;
const FONT = (px) => `italic 900 ${px}px Inter, Arial, sans-serif`;
let curU = 0;
const hs = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
function mix(a, b, k) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], k))).join(",")})`;
}
function rr(X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
function circ(X, Y, r) { x.beginPath(); x.arc(X, Y, r, 0, TAU); }
function ink(lw = 10) { x.strokeStyle = INK; x.lineWidth = lw; x.lineJoin = "round"; x.lineCap = "round"; }
function shape(path, color, lw = 10) { path(); x.fillStyle = color; x.fill(); ink(lw); path(); x.stroke(); }
function halftone(X, Y, w, h, color, gap = 22, maxR = 7, dir = "br", a = 1) {
  x.save(); x.globalAlpha *= a; x.fillStyle = color;
  x.beginPath(); x.rect(X, Y, w, h); x.clip();
  for (let j = 0, py = Y; py < Y + h + gap; py += gap, j++) {
    for (let px = X + (j % 2) * gap / 2; px < X + w + gap; px += gap) {
      let k;
      if (dir === "b") k = (py - Y) / h;
      else if (dir === "c") k = Math.hypot((px - X - w / 2) / (w / 2), (py - Y - h / 2) / (h / 2)) * 0.75;
      else k = ((px - X) / w + (py - Y) / h) / 2;
      const r = maxR * cl(k);
      if (r > 0.6) { x.beginPath(); x.arc(px, py, r, 0, TAU); x.fill(); }
    }
  }
  x.restore();
}
function shade(path, box, color = INK, a = 0.28, gap = 16, maxR = 6, dir = "br") {
  x.save(); path(); x.clip();
  const [X, Y, w, h] = box;
  halftone(X, Y, w, h, color, gap, maxR, dir, a); x.restore();
}
function page(bg = PAPER, dots = "#f2b9a8") {
  x.fillStyle = bg; x.fillRect(0, 0, 1080, 1920);
  halftone(0, 0, 1080, 1920, dots, 30, 9, "c", 0.55);
}
function panelBg(bg) {
  x.fillStyle = INK; x.fillRect(PX0 + 16, PY0 + 16, PW, PH);
  x.fillStyle = bg; x.fillRect(PX0, PY0, PW, PH);
  halftone(PX0, PY0, PW, PH, mix(bg, INK, 0.22), 22, 8, "br", 0.9);
}
function panelClip() { x.beginPath(); x.rect(PX0, PY0, PW, PH); x.clip(); }
function panelBorder() { ink(14); x.lineCap = "butt"; x.strokeRect(PX0, PY0, PW, PH); }
function words(lines, color, cy, t0, a = 1, maxPx = 150, flashK = 0) {
  if (a <= 0) return;
  x.save(); x.textAlign = "center"; x.textBaseline = "middle"; x.lineJoin = "round";
  const sizes = lines.map((Ln) => { x.font = FONT(100); return Math.min(maxPx, (800 / x.measureText(Ln).width) * 100); });
  const tot = sizes.reduce((s, p) => s + p * 1.08, 0);
  let y = cy - tot / 2, wi = 0;
  lines.forEach((Ln, li) => {
    const px = sizes[li]; x.font = FONT(px);
    const parts = Ln.split(" "), sp = x.measureText(" ").width;
    const ws = parts.map((p) => x.measureText(p).width), full = ws.reduce((s, w) => s + w, 0) + sp * (parts.length - 1);
    let X = CX - full / 2; const Y = y + px * 0.52;
    parts.forEach((p, i) => {
      const k = back(t0 + wi * 0.07, t0 + wi * 0.07 + 0.3, curU), o = sm(t0 + wi * 0.07, t0 + wi * 0.07 + 0.1, curU);
      const s = 0.3 + 0.7 * k, rot = (wi % 2 ? 1 : -1) * 0.035;
      x.save(); x.translate(X + ws[i] / 2, Y + (1 - k) * 30); x.rotate(rot); x.scale(s, s); x.globalAlpha = a * o;
      x.fillStyle = INK; x.fillText(p, 8, 9);
      x.lineWidth = Math.max(8, px * 0.13); x.strokeStyle = INK; x.strokeText(p, 0, 0);
      x.fillStyle = flashK > 0.05 ? mix(color, YELLOW, flashK * 0.7) : color; x.fillText(p, 0, 0);
      x.restore();
      X += ws[i] + sp; wi++;
    });
    y += px * 1.08;
  });
  x.restore();
}
function tag(txt, X, Y, color, a, px = 44) {
  if (a <= 0) return;
  x.save(); x.font = FONT(px); x.textAlign = "center"; x.textBaseline = "middle";
  const w = x.measureText(txt).width + 46, s = 0.5 + 0.5 * cl(back(0, 1, a));
  x.translate(X, Y); x.rotate(-0.03); x.scale(s, s); x.globalAlpha = cl(a * 2);
  x.fillStyle = INK; x.fillRect(-w / 2 + 7, -px * 0.75 + 7, w, px * 1.5);
  x.fillStyle = color; x.fillRect(-w / 2, -px * 0.75, w, px * 1.5); ink(6); x.strokeRect(-w / 2, -px * 0.75, w, px * 1.5);
  x.lineWidth = 7; x.strokeText(txt, 0, 3); x.fillStyle = WHITE; x.fillText(txt, 0, 3);
  x.restore();
}
function burst(txt, X, Y, k, rot = -0.12, px = 92, fillC = YELLOW, txtC = RED) {
  if (k <= 0.01) return;
  x.save(); x.translate(X, Y); x.rotate(rot); x.scale(k, k);
  x.font = FONT(px); const w = x.measureText(txt).width;
  const R1 = w * 0.62 + 40, R2 = R1 * 0.72, n = 14;
  const star = () => { x.beginPath(); for (let i = 0; i <= n * 2; i++) { const an = (i / (n * 2)) * TAU, r = (i % 2 ? R2 : R1) * (1 + (hs(i + px) - 0.5) * 0.18); const yy = Math.sin(an) * r * 0.62; i ? x.lineTo(Math.cos(an) * r, yy) : x.moveTo(Math.cos(an) * r, yy); } x.closePath(); };
  x.save(); x.translate(10, 12); star(); x.fillStyle = INK; x.fill(); x.restore();
  shape(star, fillC, 9);
  x.textAlign = "center"; x.textBaseline = "middle"; x.lineJoin = "round";
  x.lineWidth = px * 0.16; x.strokeStyle = INK; x.strokeText(txt, 0, 4); x.fillStyle = txtC; x.fillText(txt, 0, 4);
  x.restore();
}
const pop = (u, t0, hold = 99) => (u < t0 ? 0 : back(t0, t0 + 0.28, u) * (1 - sm(t0 + hold, t0 + hold + 0.2, u)));
function speed(X, Y, r0, r1, n, a, seed = 1, color = INK) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; ink(6); x.strokeStyle = color;
  for (let i = 0; i < n; i++) { const an = (i / n) * TAU + hs(i + seed) * 0.2, rr0 = r0 * (0.9 + hs(i * 3 + seed) * 0.3); x.beginPath(); x.moveTo(X + Math.cos(an) * rr0, Y + Math.sin(an) * rr0); x.lineTo(X + Math.cos(an) * r1, Y + Math.sin(an) * r1); x.stroke(); }
  x.restore();
}
function stamp(kind, X, Y, s, a, color) {
  if (a <= 0 || s <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.scale(s, s);
  shape(() => circ(0, 0, 80), color, 10);
  x.beginPath();
  if (kind === "x") { x.moveTo(-36, -36); x.lineTo(36, 36); x.moveTo(36, -36); x.lineTo(-36, 36); }
  else { x.moveTo(-38, 4); x.lineTo(-10, 32); x.lineTo(40, -28); }
  x.strokeStyle = INK; x.lineWidth = 30; x.stroke(); x.strokeStyle = WHITE; x.lineWidth = 16; x.stroke();
  x.restore();
}
function label(txt, X, Y, px, color = WHITE) { // small plain text inside a prop (clock digits)
  x.save(); x.font = FONT(px); x.textAlign = "center"; x.textBaseline = "middle"; x.lineJoin = "round";
  x.lineWidth = px * 0.16; x.strokeStyle = INK; x.strokeText(txt, 0 + X, Y); x.fillStyle = color; x.fillText(txt, X, Y); x.restore();
}
// ===================== end of kit =====================

// ---------- props ----------
// twin-bell alarm clock, origin = centre of the face (r 120 at s=1); ring = shake amount
function alarm(X, Y, s, a = 1, ring = 0, u = 0) {
  if (a <= 0) return;
  const j = ring * Math.sin(u * 60) * 0.06;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.rotate(j); x.scale(s, s);
  ink(16); x.beginPath(); x.moveTo(-70, 100); x.lineTo(-100, 160); x.moveTo(70, 100); x.lineTo(100, 160); x.stroke();
  for (const sg of [-1, 1]) shape(() => { x.beginPath(); x.arc(sg * 88, -98, 52, Math.PI * 0.9 + (sg > 0 ? 0.5 : -0.3), Math.PI * 2.1 + (sg > 0 ? 0.3 : -0.5)); x.closePath(); }, YELLOW, 8);
  shape(() => circ(0, 0, 125), RED, 10);
  shade(() => circ(0, 0, 125), [-125, -125, 250, 250], INK, 0.3, 14, 6);
  shape(() => circ(0, 0, 98), WHITE, 7);
  ink(5); for (let i = 0; i < 12; i++) { const an = (i / 12) * TAU; x.beginPath(); x.moveTo(Math.cos(an) * 80, Math.sin(an) * 80); x.lineTo(Math.cos(an) * 92, Math.sin(an) * 92); x.stroke(); }
  ink(12); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -62); x.moveTo(0, 0); x.lineTo(44, 26); x.stroke(); // 7:00
  shape(() => circ(0, 0, 9), INK, 2);
  if (ring > 0) { x.save(); x.globalAlpha *= ring; ink(8); for (const sg of [-1, 1]) for (const R of [170, 215]) { x.beginPath(); x.arc(0, -40, R, sg > 0 ? -0.75 : Math.PI + 0.35, sg > 0 ? -0.35 : Math.PI + 0.75); x.stroke(); } x.restore(); }
  x.restore();
}
// sun / moon
function sun(X, Y, r, a = 1, u = 0) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.rotate(u * 0.3);
  ink(10); for (let i = 0; i < 10; i++) { const an = (i / 10) * TAU; x.beginPath(); x.moveTo(Math.cos(an) * r * 1.25, Math.sin(an) * r * 1.25); x.lineTo(Math.cos(an) * r * 1.6, Math.sin(an) * r * 1.6); x.stroke(); }
  x.strokeStyle = YELLOW; x.lineWidth = 5; for (let i = 0; i < 10; i++) { const an = (i / 10) * TAU; x.beginPath(); x.moveTo(Math.cos(an) * r * 1.25, Math.sin(an) * r * 1.25); x.lineTo(Math.cos(an) * r * 1.6, Math.sin(an) * r * 1.6); x.stroke(); }
  shape(() => circ(0, 0, r), YELLOW, 9);
  x.restore();
}
function moon(X, Y, r, a = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y);
  const m = () => { x.beginPath(); x.arc(0, 0, r, Math.PI * 0.35, Math.PI * 1.65); x.arc(r * 0.45, -r * 0.05, r * 0.78, Math.PI * 1.5, Math.PI * 0.5, true); x.closePath(); };
  shape(m, "#fff3b0", 8);
  x.restore();
  for (let i = 0; i < 5; i++) { const sx = X - 340 + hs(i) * 640, sy = Y - 60 + hs(i + 9) * 160; x.save(); x.globalAlpha *= a * 0.9; shape(() => circ(sx, sy, 7), WHITE, 3); x.restore(); }
}
// phone with a ring timer. o: k (ring fill 0..1), color, txt (big centre text), sub (small text), handle (angle of the start handle, radians from top)
function phoneTimer(X, Y, s, a = 1, o = {}) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.scale(s, s);
  x.save(); x.translate(12, 14); rr(-170, -300, 340, 600, 46); x.fillStyle = INK; x.fill(); x.restore();
  shape(() => rr(-170, -300, 340, 600, 46), "#2a2a35", 10);
  shape(() => rr(-146, -262, 292, 524, 26), o.screen || "#20244f", 5);
  const R = 105, cy = -40;
  x.lineCap = "round";
  x.strokeStyle = "#3a3f7a"; x.lineWidth = 26; circ(0, cy, R); x.stroke();
  const a0 = -Math.PI / 2 + (o.start || 0), k = cl(o.k || 0);
  if (k > 0) { x.strokeStyle = o.color || GREEN; x.lineWidth = 26; x.beginPath(); x.arc(0, cy, R, a0, a0 + k * TAU); x.stroke(); }
  if (o.handle !== undefined) { const an = -Math.PI / 2 + o.handle; shape(() => circ(Math.cos(an) * R, cy + Math.sin(an) * R, 24), WHITE, 6); }
  if (o.txt) label(o.txt, 0, cy, o.txtPx || 54);
  if (o.sub) label(o.sub, 0, 150, 34, o.subC || YELLOW);
  x.restore();
}
// plate with the last bite and a fork
function plate(X, Y, s, a = 1, bite = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.scale(s, s);
  x.save(); x.translate(8, 10); x.beginPath(); x.ellipse(0, 0, 210, 80, 0, 0, TAU); x.fillStyle = INK; x.fill(); x.restore();
  shape(() => { x.beginPath(); x.ellipse(0, 0, 210, 80, 0, 0, TAU); }, WHITE, 9);
  shape(() => { x.beginPath(); x.ellipse(0, 0, 150, 52, 0, 0, TAU); }, "#eeeae0", 5);
  if (bite > 0) { x.save(); x.globalAlpha *= bite; shape(() => { x.beginPath(); x.ellipse(-20, -6, 46, 22, 0.1, 0, TAU); }, "#d9822b", 6); shape(() => { x.beginPath(); x.ellipse(40, 4, 22, 12, 0, 0, TAU); }, GREEN, 5); x.restore(); }
  // fork
  x.save(); x.translate(250, -60); x.rotate(0.5);
  ink(18); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, 170); x.stroke(); x.strokeStyle = "#c3c6d0"; x.lineWidth = 9; x.stroke();
  ink(8); for (const dx of [-18, -6, 6, 18]) { x.beginPath(); x.moveTo(dx, -50); x.lineTo(dx, 0); x.stroke(); }
  x.restore();
  x.restore();
}
// coffee mug, origin = centre of the mug body (180x200 at s=1). fill: liquid colour; steam 0..1; label text on the mug
function mug(X, Y, s, a = 1, o = {}) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.scale(s, s);
  const body = () => rr(-90, -100, 180, 200, 26);
  ink(22); x.beginPath(); x.arc(95, 0, 50, -Math.PI / 2, Math.PI / 2); x.stroke(); x.strokeStyle = o.cup || WHITE; x.lineWidth = 10; x.stroke();
  x.save(); x.translate(9, 11); body(); x.fillStyle = INK; x.fill(); x.restore();
  shape(body, o.cup || WHITE, 10);
  shade(body, [-90, -100, 180, 200], INK, 0.22, 14, 6);
  shape(() => { x.beginPath(); x.ellipse(0, -100, 90, 22, 0, 0, TAU); }, o.fill || "#3b1f0e", 8);
  if (o.swirl) { x.save(); x.strokeStyle = WHITE; x.lineWidth = 6; x.beginPath(); x.ellipse(-8, -100, 50, 10, 0.2, 0.3, 5.2); x.stroke(); x.restore(); }
  if ((o.steam || 0) > 0) {
    x.save(); x.globalAlpha *= o.steam; ink(9); x.strokeStyle = "#ffffff";
    for (const dx of [-40, 0, 40]) { x.beginPath(); const ph = (o.u || 0) * 3 + dx; x.moveTo(dx, -135); x.bezierCurveTo(dx - 25 + 8 * Math.sin(ph), -175, dx + 25, -205, dx + 4 * Math.sin(ph), -250); ink(14); x.stroke(); x.strokeStyle = WHITE; x.lineWidth = 7; x.stroke(); }
    x.restore();
  }
  if (o.txt) label(o.txt, 0, 20, o.txtPx || 40, o.txtC || RED);
  x.restore();
}
// milk carton, sugar cubes, creamer bottle (simple flat shapes)
function carton(X, Y, s, a = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.scale(s, s);
  shape(() => { x.beginPath(); x.moveTo(-60, -80); x.lineTo(0, -140); x.lineTo(60, -80); x.closePath(); }, "#dfe9ff", 8);
  shape(() => rr(-60, -80, 120, 200, 6), WHITE, 9);
  shape(() => rr(-60, -10, 120, 60, 2), "#3aa0ff", 6);
  label("MILK", 0, 20, 34, WHITE);
  x.restore();
}
function sugar(X, Y, s, a = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.scale(s, s);
  for (const [dx, dy] of [[-40, 0], [40, 0], [0, -70]]) { shape(() => rr(dx - 36, dy - 36, 72, 72, 8), WHITE, 8); shade(() => rr(dx - 36, dy - 36, 72, 72, 8), [dx - 36, dy - 36, 72, 72], INK, 0.25, 10, 4); }
  x.restore();
}
function creamer(X, Y, s, a = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.scale(s, s);
  shape(() => rr(-22, -170, 44, 40, 8), ORANGE, 7);
  shape(() => { x.beginPath(); x.moveTo(-22, -130); x.lineTo(22, -130); x.lineTo(60, -70); x.lineTo(60, 110); x.lineTo(-60, 110); x.lineTo(-60, -70); x.closePath(); }, "#ffd6a8", 9);
  label("CREAM", 0, 20, 28, WHITE);
  x.restore();
}
function teacup(X, Y, s, a = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.scale(s, s);
  shape(() => { x.beginPath(); x.ellipse(0, 80, 130, 26, 0, 0, TAU); }, WHITE, 8);
  shape(() => { x.beginPath(); x.moveTo(-100, -40); x.lineTo(100, -40); x.bezierCurveTo(100, 60, 60, 80, 0, 80); x.bezierCurveTo(-60, 80, -100, 60, -100, -40); x.closePath(); }, WHITE, 9);
  shape(() => { x.beginPath(); x.ellipse(0, -40, 100, 20, 0, 0, TAU); }, "#c9822b", 7);
  ink(5); x.beginPath(); x.moveTo(30, -40); x.lineTo(60, 40); x.stroke(); shape(() => rr(48, 36, 28, 30, 3), YELLOW, 5); // tea bag tag
  x.restore();
}
function glass(X, Y, s, a = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.scale(s, s);
  shape(() => { x.beginPath(); x.moveTo(-70, -120); x.lineTo(70, -120); x.lineTo(55, 110); x.lineTo(-55, 110); x.closePath(); }, "#e8f7ff", 9);
  shape(() => { x.beginPath(); x.moveTo(-64, -60); x.lineTo(64, -60); x.lineTo(55, 110); x.lineTo(-55, 110); x.closePath(); }, "#8fd3ff", 6);
  x.save(); x.strokeStyle = WHITE; x.lineWidth = 8; x.beginPath(); x.moveTo(-40, -40); x.lineTo(-32, 80); x.stroke(); x.restore();
  x.restore();
}
// staircase of fasting lengths: 12h, 14h, 16h, 20h (k1..k4 = how far each step has risen in)
const STX = [220, 420, 620, 830], STH = [110, 190, 270, 430], STL = ["12H", "14H", "16H", "20H"];
const STC = ["#b8f0c8", "#8fe0a8", GREEN, "#ff8a95"];
function stairs(k1, k2, k3, k4) {
  [k1, k2, k3, k4].forEach((k, i) => {
    if (k <= 0.01) return;
    const h = STH[i] * back(0, 1, k), X = STX[i];
    x.save(); x.globalAlpha *= cl(k * 2);
    x.save(); x.translate(8, 8); rr(X - 95, 1150 - h, 190, h, 6); x.fillStyle = INK; x.fill(); x.restore();
    shape(() => rr(X - 95, 1150 - h, 190, h, 6), STC[i], 9);
    shade(() => rr(X - 95, 1150 - h, 190, h, 6), [X - 95, 1150 - h, 190, h], INK, 0.25, 14, 6);
    label(STL[i], X, 1150 - h + 45, 44, WHITE);
    x.restore();
  });
}
// a simple person standing on a step, origin = feet
function walker(X, Y, s, a = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.scale(s, s);
  ink(40); x.beginPath(); x.moveTo(-30, 0); x.lineTo(0, -140); x.lineTo(30, 0); x.stroke();
  x.strokeStyle = "#2c3e8f"; x.lineWidth = 26; x.stroke();
  shape(() => rr(-50, -330, 100, 200, 40), VIOLET, 9);
  ink(34); x.beginPath(); x.moveTo(-40, -300); x.lineTo(-90, -200); x.moveTo(40, -300); x.lineTo(100, -380); x.stroke();
  x.strokeStyle = VIOLET; x.lineWidth = 20; x.stroke();
  shape(() => circ(0, -390, 56), "#f2c59b", 9);
  shape(() => circ(20, -396, 8), INK, 2);
  x.restore();
}
function floor(Y) {
  x.fillStyle = "#c98f52"; x.fillRect(PX0, Y, PW, 400);
  halftone(PX0, Y, PW, 400, "#8a5a2a", 20, 7, "b", 0.8);
  ink(10); x.beginPath(); x.moveTo(PX0, Y); x.lineTo(PX0 + PW, Y); x.stroke();
}
// stethoscope
function stetho(X, Y, s, a = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.scale(s, s);
  const tube = () => { x.beginPath(); x.moveTo(-80, -200); x.bezierCurveTo(-120, 0, 120, 0, 80, -200); x.moveTo(0, -30); x.bezierCurveTo(0, 120, 120, 160, 120, 60); };
  ink(30); tube(); x.stroke(); x.strokeStyle = "#3aa0ff"; x.lineWidth = 16; tube(); x.stroke();
  shape(() => circ(-80, -210, 18), "#c3c6d0", 6); shape(() => circ(80, -210, 18), "#c3c6d0", 6);
  shape(() => circ(120, 60, 60), "#c3c6d0", 9); shape(() => circ(120, 60, 34), WHITE, 6);
  x.restore();
}
// timeline 8 PM -> noon across the panel; returns x of an hour (0 = 8 PM, 16 = noon)
const TL0 = 170, TL1 = 830, TLY = 900; // 830 (was 880): NOON label was cut by the panel's right edge
const hx = (h) => lerp(TL0, TL1, h / 16);
function timeline(fillTo, a = 1, col = GREEN) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a;
  // night half / day half background strip
  shape(() => rr(TL0 - 20, TLY - 40, TL1 - TL0 + 40, 80, 40), "#3a3f7a", 9);
  x.save(); rr(TL0 - 20, TLY - 40, TL1 - TL0 + 40, 80, 40); x.clip(); x.fillStyle = "#ffe9a8"; x.fillRect(hx(11), TLY - 40, TL1, 80); x.restore();
  ink(9); rr(TL0 - 20, TLY - 40, TL1 - TL0 + 40, 80, 40); x.stroke();
  if (fillTo > 0) { x.save(); rr(TL0 - 20, TLY - 40, TL1 - TL0 + 40, 80, 40); x.clip(); x.globalAlpha *= 0.9; x.fillStyle = col; x.fillRect(TL0 - 20, TLY - 22, hx(fillTo) - TL0 + 20, 44); x.restore(); }
  ink(6); for (let h = 0; h <= 16; h += 4) { x.beginPath(); x.moveTo(hx(h), TLY + 40); x.lineTo(hx(h), TLY + 62); x.stroke(); }
  label("8PM", hx(0), TLY + 95, 38); label("MIDNIGHT", hx(4), TLY + 95, 30); label("8AM", hx(12), TLY + 95, 38); label("NOON", hx(16), TLY + 95, 38);
  x.restore();
}

// ---------- one frame ----------
const PANEL = { s1: "#ffe27a", s2: "#ffb0bd", s3: "#ffd0a8", s4: "#8fd3ff", s5: "#b8f0c8", s6: "#c9c2ff" };
function frame(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.globalAlpha = 1; x.globalCompositeOperation = "source-over"; x.setLineDash([]);
  x.clearRect(0, 0, 1080, 1920);
  if (id === "s8") return cta(u);

  page(PAPER);
  const slam = sm(-LEAD, 0.2 - LEAD, u), sgn = IDS.indexOf(id) % 2 ? 1 : -1;
  const z = 1 + 0.04 * cl(u / Math.max(1, d));
  x.save();
  x.translate(CX, 880); x.scale(1 + 0.1 * (1 - slam), 1 + 0.1 * (1 - slam)); x.rotate(sgn * 0.05 * (1 - slam)); x.translate(-CX, -880);
  panelBg(PANEL[id] || "#ffe27a");

  let inner = () => {}, over = () => {};
  if (id === "s1") {
    const N = at("s1", "never");
    inner = () => {
      phoneTimer(CX - 40, 890, 0.75, 1, { k: 0.83 * sm(N, N + 0.6, u), color: RED, txt: "20:00", txtPx: 56, sub: "DAY ONE", subC: "#ff8a95" });
    };
    over = () => {
      tag("JUST STARTING", CX - 40, 640, VIOLET, sm(0.0, 0.2, u), 42);
      stamp("x", CX + 230, 760, back(N - 0.05, N + 0.25, u) * 0.75, 1, RED);
      burst("20 HOURS", CX - 40, 1150, pop(u, at("s1", "20") - 0.05, 2) * 0.8, -0.08, 60);
    };
  }
  if (id === "s2") {
    const J = sm(at("s2", "big") - 0.15, at("s2", "jump") + 0.2, u);
    inner = () => {
      floor(1150);
      stairs(0, 0, 0, sm(at("s2", "20") - 0.15, at("s2", "20") + 0.1, u));
      // the no-fasting start block, low on the left
      shape(() => rr(140, 1070, 160, 80, 6), "#c9c2ff", 9); label("0H", 220, 1110, 40);
      if (J > 0) { x.save(); x.globalAlpha *= J; x.setLineDash([22, 16]); ink(10); x.strokeStyle = RED; x.beginPath(); x.moveTo(230, 1050); x.quadraticCurveTo(480, 560 + 120 * (1 - J), 800, 720); x.stroke(); x.restore(); }
    };
    over = () => {
      tag("NO FASTING", 220, 1000, VIOLET, sm(at("s2", "no") - 0.15, at("s2", "fasting") + 0.1, u), 36);
      burst("BIG JUMP!", CX, 760, pop(u, at("s2", "jump") - 0.05, 2), -0.1, 70);
    };
  }
  if (id === "s3") {
    const H = sm(at("s3", "hard") - 0.15, at("s3", "hard") + 0.1, u);
    const G = sm(at("s3", "give") - 0.15, at("s3", "up") + 0.1, u);
    inner = () => {
      phoneTimer(CX - 40, 900, 0.95, 1, { k: 0.35 * cl(u / 1.2), color: RED, txt: G > 0.5 ? "STOPPED" : "7:12", txtPx: G > 0.5 ? 40 : 56, sub: G > 0.5 ? "GAVE UP" : "", subC: "#ff8a95", screen: G > 0.5 ? "#4f2030" : "#20244f" });
    };
    over = () => {
      burst("SO HARD!", CX + 220, 690, pop(u, at("s3", "hard") - 0.05, 1.2) * H, -0.12, 56);
      stamp("x", CX + 240, 1080, back(at("s3", "up") - 0.05, at("s3", "up") + 0.25, u) * 0.6, 1, RED);
    };
  }
  if (id === "s4" || id === "s5") {
    const k1 = id === "s5" ? 1 : sm(at("s4", "12") - 0.15, at("s4", "12") + 0.1, u);
    const k2 = id === "s5" ? 1 : sm(at("s4", "14") - 0.15, at("s4", "14") + 0.1, u);
    const k3 = id === "s5" ? sm(at("s5", "16") - 0.15, at("s5", "16") + 0.1, u) : 0;
    const E = id === "s5" ? sm(at("s5", "move") - 0.1, at("s5", "easy") + 0.1, u) : 0;
    inner = () => {
      floor(1150);
      stairs(k1, k2, k3, 0);
      const step = k3 > 0.5 ? 3 : k2 > 0.5 ? 2 : k1 > 0.5 ? 1 : 0;
      if (step > 0) walker(STX[step - 1], 1150 - STH[step - 1], 0.6, 1);
      if (E > 0) { // the next step waits as a dashed outline: you only climb when this one feels easy
        x.save(); x.globalAlpha *= E * 0.8; x.setLineDash([20, 14]); ink(8); rr(STX[3] - 95, 1150 - STH[3], 190, STH[3], 6); x.stroke(); x.restore();
      }
    };
    over = () => {
      if (id === "s5") tag("ONLY WHEN EASY", CX, 1180, GREEN, E, 42);
    };
  }
  if (id === "s6") {
    const P = sm(at("s6", "pregnant") - 0.15, at("s6", "pregnant") + 0.1, u);
    const Dz = sm(at("s6", "diabetic") - 0.15, at("s6", "diabetic") + 0.1, u);
    const Hs = sm(at("s6", "eating") - 0.15, at("s6", "disorders") + 0.1, u);
    const Dc = sm(at("s6", "doctor") - 0.15, at("s6", "doctor") + 0.1, u);
    inner = () => {
      stetho(730, 900, 1.0, 1);
    };
    over = () => {
      tag("PREGNANT", 300, 720, VIOLET, P * (1 - Dc * 0.0), 40);
      tag("DIABETIC", 300, 860, VIOLET, Dz, 40);
      tag("EATING DISORDER HISTORY", 420, 1000, VIOLET, Hs, 34);
      tag("TALK TO A DOCTOR FIRST", CX, 1160, GREEN, Dc, 40);
    };
  }
  if (id === "s7") {
    inner = () => speed(CX, 840, 260, 900, 40, 0.35, 9, "#ffd21a");
  }

  x.save(); panelClip();
  x.translate(CX, 880); x.scale(z, z); x.translate(-CX, -880);
  inner();
  x.restore();
  panelBorder();
  x.save(); x.translate(CX, 880); x.scale(z, z); x.translate(-CX, -880); over(); x.restore();
  x.restore();

  // ---------- screen text ----------
  if (id === "s1") words(["NEVER JUMP", "STRAIGHT TO 20H"], RED, 375, 0.0, 1, 135, Math.max(flash(u, 0.05), flash(u, at("s1", "never"))));
  if (id === "s2") words(["0 TO 20 HOURS", "IS A BIG JUMP"], RED, 375, 0.0, 1, 130, flash(u, at("s2", "jump")) * 0.6);
  if (id === "s3") words(["FEELS HARD,", "EASY TO QUIT"], RED, 375, 0.0, 1, 135, flash(u, at("s3", "hard")) * 0.6);
  if (id === "s4") words(["START AT 12H,", "THEN 14H"], GREEN, 375, 0.0, 1, 135, flash(u, at("s4", "12")) * 0.6);
  if (id === "s5") words(["THEN 16H,", "WHEN IT'S EASY"], GREEN, 375, 0.0, 1, 135, flash(u, at("s5", "16")) * 0.6);
  if (id === "s6") words(["HEALTH ISSUES?", "ASK A DOCTOR"], VIOLET, 375, 0.0, 1, 130, flash(u, at("s6", "doctor")) * 0.6);
  if (id === "s7") {
    words(["START AT 12"], ORANGE, 720, 0.0, 1, 150, flash(u, 0.05));
    words(["CLIMB SLOWLY"], GREEN, 900, at("s7", "climb") - 0.05, 1, 140, flash(u, at("s7", "climb")));
  }
}
// s8 brand card: green halftone page, comic letters, timer badge
function cta(u) {
  page(GREEN, "#0f8a4b");
  speed(CX, 560, 170, 1100, 36, 0.35 * sm(0, 0.3, u), 5);
  const [c1 = "DOFAST", c2 = "LINK IN BIO"] = BRAND.cta || [];
  const k = back(0.0, 0.35, u);
  x.save(); x.translate(CX, 560); x.scale(k, k);
  shape(() => circ(0, 0, 120), WHITE, 12);
  x.lineCap = "round"; x.strokeStyle = "#cfd3e6"; x.lineWidth = 22; circ(0, 0, 80); x.stroke();
  x.strokeStyle = ORANGE; x.lineWidth = 22; x.beginPath(); x.arc(0, 0, 80, -Math.PI / 2, -Math.PI / 2 + TAU * 0.67 * sm(0.2, 1.2, u)); x.stroke();
  ink(10); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -48); x.stroke();
  x.restore();
  words([c1], WHITE, 800, 0.15, 1, 150);
  words([c2], YELLOW, 950, 0.3, 1, 120);
  if (BRAND.sub) tag(BRAND.sub, CX, 1090, VIOLET, sm(0.4, 0.6, u), 46);
  // body claim in this reel -> the plan's small disclaimer line, shown while the voice says it
  const dk = sm(at("s8", "general") - 0.1, at("s8", "general") + 0.15, u);
  if (dk > 0) { x.save(); x.globalAlpha *= dk; label("GENERAL INFO, NOT MEDICAL ADVICE.", CX, 1180, 32, WHITE); label("HAVE A CONDITION? ASK A DOCTOR.", CX, 380, 32, WHITE); x.restore(); }
}

// ---------- fat-switch props ----------
// stopwatch, origin = centre of the face (r 130 at s=1); hand = angle of the hand (radians from 12)
function stopwatch(X, Y, s, a = 1, hand = 0, face = WHITE) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.scale(s, s);
  shape(() => rr(-26, -190, 52, 44, 8), "#c3c6d0", 7);
  shape(() => rr(-14, -160, 28, 30, 4), "#c3c6d0", 6);
  x.save(); x.translate(10, 12); circ(0, 0, 150); x.fillStyle = INK; x.fill(); x.restore();
  shape(() => circ(0, 0, 150), "#c3c6d0", 10);
  shape(() => circ(0, 0, 124), face, 7);
  ink(5); for (let i = 0; i < 12; i++) { const an = (i / 12) * TAU; x.beginPath(); x.moveTo(Math.cos(an) * 100, Math.sin(an) * 100); x.lineTo(Math.cos(an) * 116, Math.sin(an) * 116); x.stroke(); }
  const an = -Math.PI / 2 + hand;
  ink(12); x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(an) * 96, Math.sin(an) * 96); x.stroke();
  x.strokeStyle = RED; x.lineWidth = 6; x.stroke();
  shape(() => circ(0, 0, 12), INK, 2);
  x.restore();
}
// sugar store: a tank with a level 0..1 (stored glycogen), origin = centre (200x380 at s=1)
function tank(X, Y, s, a = 1, lvl = 1, txt = "SUGAR") {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.scale(s, s);
  const body = () => rr(-100, -190, 200, 380, 30);
  x.save(); x.translate(10, 12); body(); x.fillStyle = INK; x.fill(); x.restore();
  shape(body, "#e8f7ff", 10);
  const h = 340 * cl(lvl);
  if (h > 1) { x.save(); body(); x.clip(); x.fillStyle = lvl < 0.3 ? "#ff8a95" : "#8fd3ff"; x.fillRect(-100, 170 - h, 200, h + 20); halftone(-100, 170 - h, 200, h + 20, "#3a7fd0", 16, 5, "b", 0.6); x.restore(); }
  ink(10); body(); x.stroke();
  ink(5); for (let i = 1; i < 4; i++) { const yy = 170 - 340 * i / 4; x.beginPath(); x.moveTo(60, yy); x.lineTo(100, yy); x.stroke(); }
  label(txt, 0, -230, 44, WHITE);
  x.restore();
}
// fat drop: a yellow drop with a flame-like glow; k = size 0..1
function fatDrop(X, Y, s, a = 1, k = 1, u = 0) {
  if (a <= 0 || k <= 0.01) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.scale(s * k, s * k);
  const drop = () => { x.beginPath(); x.moveTo(0, -150); x.bezierCurveTo(60, -60, 110, 0, 110, 50); x.arc(0, 50, 110, 0, Math.PI); x.bezierCurveTo(-110, 0, -60, -60, 0, -150); x.closePath(); };
  x.save(); x.translate(10, 12); drop(); x.fillStyle = INK; x.fill(); x.restore();
  shape(drop, YELLOW, 10);
  shade(drop, [-110, -150, 220, 310], ORANGE, 0.5, 14, 6);
  x.save(); x.strokeStyle = WHITE; x.lineWidth = 12; x.lineCap = "round"; x.beginPath(); x.arc(-30, 40, 60, Math.PI * 0.95, Math.PI * 1.35); x.stroke(); x.restore();
  label("FAT", 0, 60, 54, WHITE);
  x.restore();
  speed(X, Y, 170 * s * k, 260 * s * k, 16, 0.5 * a * (0.6 + 0.4 * Math.sin(u * 8)), 3, ORANGE);
}
// hour strip 0..24h with a highlighted range [h0,h1] (rk = how far it is drawn in)
const HS0 = 170, HS1 = 830, HSY = 960;
const hsx = (h) => lerp(HS0, HS1, h / 24);
function hourStrip(rk, h0, h1, fillTo, a = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a;
  shape(() => rr(HS0 - 20, HSY - 40, HS1 - HS0 + 40, 80, 40), "#3a3f7a", 9);
  if (fillTo > 0) { x.save(); rr(HS0 - 20, HSY - 40, HS1 - HS0 + 40, 80, 40); x.clip(); x.fillStyle = "#8fd3ff"; x.fillRect(HS0 - 20, HSY - 22, hsx(fillTo) - HS0 + 20, 44); x.restore(); }
  if (rk > 0) { x.save(); x.globalAlpha *= cl(rk * 2); const a0 = hsx(h0), a1 = lerp(a0, hsx(h1), back(0, 1, rk)); shape(() => rr(a0 - 12, HSY - 60, a1 - a0 + 24, 120, 20), GREEN, 9); x.restore(); }
  ink(9); rr(HS0 - 20, HSY - 40, HS1 - HS0 + 40, 80, 40); x.stroke();
  ink(6); for (const h of [0, 12, 16, 24]) { x.beginPath(); x.moveTo(hsx(h), HSY + 62); x.lineTo(hsx(h), HSY + 84); x.stroke(); }
  label("0H", hsx(0), HSY + 118, 38); label("12H", hsx(12) - 24, HSY + 118, 38); label("16H", hsx(16) + 24, HSY + 118, 38); label("24H", hsx(24), HSY + 118, 38);
  x.restore();
}
function arrow(X0, Y0, X1, Y1, color, a = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a;
  const an = Math.atan2(Y1 - Y0, X1 - X0);
  const path = () => { x.beginPath(); x.moveTo(X0, Y0); x.lineTo(X1, Y1); x.moveTo(X1, Y1); x.lineTo(X1 - 50 * Math.cos(an - 0.5), Y1 - 50 * Math.sin(an - 0.5)); x.moveTo(X1, Y1); x.lineTo(X1 - 50 * Math.cos(an + 0.5), Y1 - 50 * Math.sin(an + 0.5)); };
  ink(30); path(); x.stroke(); x.strokeStyle = color; x.lineWidth = 16; path(); x.stroke();
  x.restore();
}

// ---------- one frame (fat-switch) ----------
const PANEL2 = { s1: "#ffe27a", s2: "#ffb0bd", s3: "#ffd0a8", s4: "#8fd3ff", s5: "#b8f0c8", s6: "#c9c2ff", s7: "#ffe27a" };
function frame2(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.globalAlpha = 1; x.globalCompositeOperation = "source-over"; x.setLineDash([]);
  x.clearRect(0, 0, 1080, 1920);
  if (id === "s8") return cta(u);

  page(PAPER);
  const slam = sm(-LEAD, 0.2 - LEAD, u), sgn = IDS.indexOf(id) % 2 ? 1 : -1;
  const z = 1 + 0.04 * cl(u / Math.max(1, d));
  x.save();
  x.translate(CX, 880); x.scale(1 + 0.1 * (1 - slam), 1 + 0.1 * (1 - slam)); x.rotate(sgn * 0.05 * (1 - slam)); x.translate(-CX, -880);
  panelBg(PANEL2[id] || "#ffe27a");

  let inner = () => {}, over = () => {};
  if (id === "s1") {
    const F = at("s1", "fat"), Q = at("s1", "when", 2);
    inner = () => {
      phoneTimer(CX - 200, 900, 0.72, 1, { k: 0.15 + 0.5 * sm(0, 2.6, u), color: ORANGE, txt: "FASTING", txtPx: 40, sub: "", subC: YELLOW });
      fatDrop(CX + 220, 900, 0.85, 1, back(F - 0.1, F + 0.25, u), u);
    };
    over = () => {
      burst("WHEN?", CX + 10, 1130, pop(u, Q - 0.05, 2), -0.1, 80);
    };
  }
  if (id === "s2") {
    const X6 = at("s2", "sixteen"), SW = at("s2", "switches");
    inner = () => {
      phoneTimer(CX - 40, 900, 0.9, 1, { k: 0.67 * sm(0, X6 + 0.1, u), color: RED, txt: u > X6 ? "16:00:00" : "15:59:5" + Math.min(9, Math.floor(u * 3)), txtPx: 44, sub: u > SW - 0.1 ? "FAT BURN: ON" : "", subC: "#ff8a95" });
    };
    over = () => {
      tag("ONLINE", CX - 260, 640, VIOLET, sm(at("s2", "online") - 0.15, at("s2", "online") + 0.1, u), 40);
      burst("CLICK!", CX + 250, 700, pop(u, SW - 0.05, 1.5), -0.12, 64);
    };
  }
  if (id === "s3") {
    const SWt = at("s3", "stopwatch"), NO = at("s3", "single"), EV = at("s3", "everyone");
    inner = () => {
      const sk = 1 - sm(NO - 0.3, NO, u);
      stopwatch(CX - 40, 880, 1.15, sk, u * 2.4);
      // three people, three different hours: there is no single hour for everyone
      const hrs = ["12H", "14H", "17H"], cx3 = [230, 510, 790];
      hrs.forEach((h, i) => {
        const k = sm(NO + i * 0.25 - 0.1, NO + i * 0.25 + 0.15, u);
        if (k <= 0) return;
        walker(cx3[i], 1180, 0.5, k);
        tag(h, cx3[i], 1010 - 120, [VIOLET, ORANGE, GREEN][i], k, 40);
      });
    };
    over = () => {
      stamp("x", CX + 200, 740, back(SWt - 0.05, SWt + 0.25, u) * 0.7 * (1 - sm(NO - 0.3, NO, u)), 1, RED);
      tag("NOT THE SAME", CX, 1160, RED, sm(EV - 0.1, EV + 0.15, u), 42);
    };
  }
  if (id === "s4") {
    const G = at("s4", "glycogen"), SU = at("s4", "sugar");
    inner = () => {
      tank(CX - 40, 930, 1.0, 1, 1 - 0.25 * sm(0.3, d, u), "STORED SUGAR");
    };
    over = () => {
      tag("GLYCOGEN", CX - 40, 1180, GREEN, sm(G - 0.1, G + 0.15, u), 48);
      burst("FIRST!", CX + 260, 700, pop(u, 0.0, 1.2) * sm(-0.1, 0.15, u), -0.1, 60, YELLOW, GREEN);
      void SU;
    };
  }
  if (id === "s5") {
    const LO = at("s5", "low"), T12 = at("s5", "twelve"), T16 = at("s5", "sixteen"), FT = at("s5", "fat");
    inner = () => {
      const show = sm(LO + 0.1, LO + 0.5, u); // tank -> hour strip
      tank(CX - 220, 760, 0.55, 1, 0.75 - 0.6 * sm(0, LO + 0.2, u), "SUGAR");
      fatDrop(CX + 160, 760, 0.6, 1, sm(FT - 0.6, FT, u) * 0.4 + 0.6 * sm(T16, FT, u), u);
      hourStrip(sm(T12 - 0.1, T16 + 0.2, u), 12, 16, 24 * sm(LO, T16 + 0.2, u) * 0.67, show);
    };
    over = () => {
      tag("OFTEN", hsx(14), HSY + 190, GREEN, sm(T12 - 0.1, T12 + 0.15, u), 38);
      arrow(CX - 120, 760, CX + 40, 760, GREEN, sm(LO, LO + 0.3, u));
    };
  }
  if (id === "s6") {
    const DN = at("s6", "dinner"), LA = at("s6", "later"), AC = at("s6", "active"), SO = at("s6", "sooner");
    inner = () => {
      // left: big carb dinner -> later; right: active -> sooner
      plate(CX - 200, 820, 0.75, sm(DN - 0.4, DN, u), 1);
      walker(CX + 230, 1000, 0.55, sm(AC - 0.3, AC, u));
    };
    over = () => {
      tag("CARB DINNER", CX - 200, 680, VIOLET, sm(DN - 0.3, DN, u), 36);
      tag("LATER", CX - 200, 1060, RED, sm(LA - 0.1, LA + 0.15, u), 48);
      tag("ACTIVE DAY", CX + 230, 680, VIOLET, sm(AC - 0.2, AC + 0.1, u), 36);
      tag("SOONER", CX + 230, 1100, GREEN, sm(SO - 0.1, SO + 0.15, u), 48);
    };
  }
  if (id === "s7") {
    inner = () => speed(CX, 840, 260, 900, 40, 0.35, 9, "#ffd21a");
  }

  x.save(); panelClip();
  x.translate(CX, 880); x.scale(z, z); x.translate(-CX, -880);
  inner();
  x.restore();
  panelBorder();
  x.save(); x.translate(CX, 880); x.scale(z, z); x.translate(-CX, -880); over(); x.restore();
  x.restore();

  // ---------- screen text ----------
  if (id === "s1") words(["WHEN DOES", "FAT BURNING START?"], RED, 375, 0.0, 1, 135, Math.max(flash(u, 0.05), flash(u, at("s1", "when", 2))));
  if (id === "s2") words(["\"EXACTLY", "16 HOURS\""], RED, 375, 0.0, 1, 135, flash(u, at("s2", "exactly")) * 0.6);
  if (id === "s3") words(["YOUR BODY ISN'T", "A STOPWATCH"], RED, 375, 0.0, 1, 130, flash(u, at("s3", "stopwatch")) * 0.6);
  if (id === "s4") words(["FIRST:", "STORED SUGAR"], GREEN, 375, 0.0, 1, 135, flash(u, at("s4", "sugar")) * 0.6);
  if (id === "s5") words(["OFTEN 12-16H:", "MORE FAT"], GREEN, 375, 0.0, 1, 135, flash(u, at("s5", "fat")) * 0.6);
  if (id === "s6") words(["IT DEPENDS", "ON YOUR DAY"], VIOLET, 375, 0.0, 1, 135, flash(u, at("s6", "later")) * 0.6);
  if (id === "s7") {
    words(["IT'S A RANGE"], ORANGE, 720, 0.0, 1, 150, flash(u, 0.05));
    words(["NOT A STOPWATCH"], GREEN, 900, at("s7", "not") - 0.05, 1, 140, flash(u, at("s7", "not")));
  }
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["fat-switch-comic"] = Promise.resolve().then(() => frame2(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame2(e.detail.time));
