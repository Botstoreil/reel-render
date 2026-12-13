// eraser-lens (Hidden Cam 55), built from bed-view (54) - COMIC ART style.
// Story: a lens is smaller than a pencil eraser; people look for a box with a light and miss the hole.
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
const INK = "#111111", PAPER = "#fbf1d8", NIGHT = "#161a3d", SKIN = "#f2c59b";
const CX = 510, TAU = Math.PI * 2;
const PX0 = 50, PY0 = 545, PW = 900, PH = 670; // the panel (inside the Instagram safe zone)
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
  const s = k;
  x.save(); x.translate(X, Y); x.rotate(rot); x.scale(s, s);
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
// ===================== end of kit =====================

// ---------- props (flat colour + ink + halftone) ----------
const CEIL = 590;
function ceiling(dark = 0) {
  x.fillStyle = mix("#efe6cf", NIGHT, dark * 0.8); x.fillRect(PX0, 400, PW, CEIL - 400);
  halftone(PX0, 400, PW, CEIL - 400, INK, 18, 5, "b", 0.35);
  ink(10); x.beginPath(); x.moveTo(PX0, CEIL); x.lineTo(PX0 + PW, CEIL); x.stroke();
}
function floor(Y, dark = 0) {
  x.fillStyle = mix("#c98f52", NIGHT, dark * 0.7); x.fillRect(PX0, Y, PW, 400);
  halftone(PX0, Y, PW, 400, "#8a5a2a", 20, 7, "b", 0.8);
  ink(10); x.beginPath(); x.moveTo(PX0, Y); x.lineTo(PX0 + PW, Y); x.stroke();
  shape(() => rr(PX0 - 10, Y - 26, PW + 20, 26, 2), mix("#ffffff", NIGHT, dark * 0.6), 7);
}
const DET_PIN = 52;
function detector(X, Y, s, a = 1, o = {}) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.scale(s, s);
  const dome = () => { x.beginPath(); x.moveTo(-95, 0); x.bezierCurveTo(-95, 70, 95, 70, 95, 0); x.closePath(); };
  x.save(); x.translate(7, 8); dome(); x.fillStyle = INK; x.fill(); x.restore();
  shape(() => rr(-105, -6, 210, 20, 6), o.dark ? "#9a9cab" : "#e9e9ef", 7);
  shape(dome, o.dark ? "#b9bbc6" : "#f5f5f8", 9);
  shade(dome, [-95, 0, 190, 60], INK, 0.25, 12, 4);
  ink(5); for (const dx of [-55, -28, 28, 55]) { x.beginPath(); x.moveTo(dx, 14); x.lineTo(dx * 0.9, 36); x.stroke(); }
  if ((o.pin || 0) > 0) { x.save(); x.globalAlpha *= cl(o.pin * 2); shape(() => circ(0, DET_PIN - 8, 9), INK, 2); x.restore(); }
  x.restore();
}
const detPin = (X, Y, s) => [X, Y + (DET_PIN - 8) * s];
function ring(X, Y, r, a, color, u, dash = false) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.strokeStyle = color; x.lineWidth = 9; if (dash) x.setLineDash([16, 12]);
  circ(X, Y, r * (0.6 + 0.4 * cl(a)) + 6 * Math.sin(u * 9)); x.stroke(); x.restore();
}
function bed(X, Y, s, a, c, dark = 0) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.scale(s, s);
  ink(10); x.beginPath(); x.moveTo(-110, 50); x.lineTo(-110, 80); x.moveTo(110, 50); x.lineTo(110, 80); x.stroke();
  shape(() => rr(-130, -110, 26, 190, 8), mix("#b0732f", NIGHT, dark * 0.6), 8);
  shape(() => rr(-110, -10, 220, 60, 12), mix(c, NIGHT, dark * 0.6), 9); shade(() => rr(-110, -10, 220, 60, 12), [-110, -10, 220, 60]);
  shape(() => rr(-104, -58, 64, 48, 14), mix(WHITE, NIGHT, dark * 0.6), 9);
  x.restore();
}
// wall clock; the hidden lens sits in the face under the hands
function clock(X, Y, s, a = 1, o = {}) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.scale(s, s);
  shape(() => circ(0, 0, 66), o.dark ? "#b9bbc6" : WHITE, 10);
  ink(8); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -40); x.moveTo(0, 0); x.lineTo(28, 10); x.stroke();
  for (let i = 0; i < 12; i++) { const an = (i / 12) * TAU; x.beginPath(); x.moveTo(Math.cos(an) * 52, Math.sin(an) * 52); x.lineTo(Math.cos(an) * 58, Math.sin(an) * 58); x.stroke(); }
  if ((o.pin || 0) > 0) { x.globalAlpha *= cl(o.pin * 2); shape(() => circ(0, 32, 7), INK, 2); }
  x.restore();
}
const clockPin = (X, Y, s) => [X, Y + 32 * s];
// USB charger plugged into a wall socket; the hidden lens is the small hole in its face
function charger(X, Y, s, a = 1, o = {}) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.scale(s, s);
  const dk = o.dark ? 0.6 : 0;
  shape(() => rr(-70, -70, 140, 140, 14), mix("#e9e9ef", NIGHT, dk), 8);
  x.save(); x.translate(8, 9); rr(-48, -52, 96, 104, 16); x.fillStyle = INK; x.fill(); x.restore();
  shape(() => rr(-48, -52, 96, 104, 16), mix(WHITE, NIGHT, dk), 8);
  shade(() => rr(-48, -52, 96, 104, 16), [-48, -52, 96, 104], INK, 0.2, 12, 4);
  shape(() => rr(-22, 18, 44, 14, 3), "#3a3a48", 5); // USB port
  if ((o.pin || 0) > 0) { x.globalAlpha *= cl(o.pin * 2); shape(() => circ(0, -16, 6), INK, 2); }
  x.restore();
}
const chargerPin = (X, Y, s) => [X, Y - 16 * s];
// a "classic" security camera box with a big lens and a blinking LED: what people look for
function boxCam(X, Y, s, a = 1, led = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.scale(s, s);
  ink(14); x.beginPath(); x.moveTo(60, -40); x.lineTo(120, -110); x.stroke(); x.strokeStyle = "#9a9cab"; x.lineWidth = 8; x.stroke();
  shape(() => rr(80, -130, 80, 30, 6), "#c9cbd6", 7);
  x.save(); x.translate(9, 10); rr(-120, -60, 220, 120, 18); x.fillStyle = INK; x.fill(); x.restore();
  shape(() => rr(-120, -60, 220, 120, 18), "#e9e9ef", 9);
  shade(() => rr(-120, -60, 220, 120, 18), [-120, -60, 220, 120], INK, 0.25, 12, 5);
  shape(() => circ(-60, 0, 46), "#2a2a35", 8);
  shape(() => circ(-60, 0, 24), "#4b5cc4", 5);
  circ(-68, -8, 7); x.fillStyle = WHITE; x.fill();
  shape(() => circ(62, -30, 12), mix("#5a1010", "#ff3040", led), 5);
  if (led > 0.5) { x.save(); x.globalAlpha *= (led - 0.5) * 1.6; x.strokeStyle = RED; x.lineWidth = 5; for (const r of [24, 36]) { circ(62, -30, r); x.stroke(); } x.restore(); }
  x.restore();
}
// a pencil seen from the side; eraser on the left. origin = the eraser's centre
function pencil(X, Y, s, a = 1, rot = 0) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.rotate(rot); x.scale(s, s);
  const body = () => { x.beginPath(); x.moveTo(60, -24); x.lineTo(520, -24); x.lineTo(600, 0); x.lineTo(520, 24); x.lineTo(60, 24); x.closePath(); };
  x.save(); x.translate(8, 9); body(); x.fillStyle = INK; x.fill(); x.restore();
  shape(body, YELLOW, 8); shade(body, [60, -24, 540, 48], INK, 0.22, 12, 4, "b");
  shape(() => { x.beginPath(); x.moveTo(520, -24); x.lineTo(600, 0); x.lineTo(520, 24); x.closePath(); }, "#f0c98f", 7);
  shape(() => { x.beginPath(); x.moveTo(578, -7); x.lineTo(600, 0); x.lineTo(578, 7); x.closePath(); }, INK, 4);
  shape(() => rr(20, -26, 46, 52, 4), "#c9cbd6", 7);
  shape(() => rr(-26, -26, 52, 52, 12), "#ff8fa6", 8);
  x.restore();
}
// shower: a head on an arm, a stream, a tray (origin = shower head)
function shower(X, Y, s, a = 1, dark = 0) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.scale(s, s);
  shape(() => rr(-130, 0, 300, 380, 8), mix("#bfe6f2", NIGHT, dark * 0.7), 8);
  halftone(-130, 0, 300, 380, mix("#7bb6c9", NIGHT, dark * 0.6), 18, 6, "b", 0.6);
  ink(14); x.beginPath(); x.moveTo(120, 20); x.lineTo(120, 60); x.lineTo(40, 60); x.stroke(); x.strokeStyle = "#c9cbd6"; x.lineWidth = 7; x.stroke();
  shape(() => { x.beginPath(); x.moveTo(-10, 50); x.lineTo(60, 50); x.lineTo(50, 82); x.lineTo(0, 82); x.closePath(); }, "#c9cbd6", 7);
  x.save(); x.globalAlpha *= 0.7 * (1 - dark); x.strokeStyle = "#3d8fd6"; x.lineWidth = 5; x.setLineDash([16, 12]);
  for (const dx of [8, 25, 42]) { x.beginPath(); x.moveTo(dx, 92); x.lineTo(dx + (dx - 25) * 0.6, 330); x.stroke(); }
  x.restore();
  shape(() => rr(-140, 360, 320, 30, 6), mix(WHITE, NIGHT, dark * 0.6), 7);
  x.restore();
}
function phone(X, Y, s, a, rot = 0, lamp = 0, snap = 0, chat = 0) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.rotate(rot); x.scale(s, s);
  shape(() => rr(-80, -150, 160, 300, 28), "#2a2a35", 9);
  shape(() => rr(-62, -118, 124, 236, 14), mix(chat > 0 ? "#f5f5f8" : VIOLET, WHITE, snap), 5);
  if (chat <= 0) shade(() => rr(-62, -118, 124, 236, 14), [-62, -118, 124, 236], INK, 0.3 * (1 - snap), 14, 6);
  if (chat > 0) {
    x.save(); x.globalAlpha *= cl(chat * 2);
    shape(() => rr(-50, -100, 84, 64, 10), "#c9cbd6", 4); circ(-8, -68, 14); x.fillStyle = WHITE; x.fill(); // the photo
    const k = sm(0.3, 0.8, chat);
    if (k > 0) { shape(() => rr(-44, -20, 96, 34, 14), GREEN, 4); shape(() => rr(-44, 26, 80, 34, 14), GREEN, 4); }
    x.restore();
  }
  if (lamp > 0) { circ(0, -134, 12); x.fillStyle = mix("#555555", "#fff6b0", lamp); x.fill(); ink(4); x.stroke(); }
  x.restore();
}
function beamTo(x0, y0, x1, y1, w, a, c = "#fff3a0") {
  if (a <= 0) return;
  const dx = x1 - x0, dy = y1 - y0, Ln = Math.hypot(dx, dy), nx = -dy / Ln, ny = dx / Ln;
  const cone = () => { x.beginPath(); x.moveTo(x0 + nx * 14, y0 + ny * 14); x.lineTo(x1 + nx * w, y1 + ny * w); x.lineTo(x1 - nx * w, y1 - ny * w); x.lineTo(x0 - nx * 14, y0 - ny * 14); x.closePath(); };
  x.save(); x.globalAlpha *= 0.55 * a; cone(); x.fillStyle = c; x.fill(); x.restore();
  x.save(); x.globalAlpha *= 0.8 * a; ink(5); x.setLineDash([26, 16]); cone(); x.stroke(); x.restore();
}
function sight(x0, y0, x1, y1, a, color) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.strokeStyle = color; x.lineWidth = 7; x.setLineDash([18, 14]); x.lineCap = "round";
  x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke(); x.restore();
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
function glint(X, Y, a, u, s = 1.3) {
  if (a <= 0) return;
  const p = 0.85 + 0.15 * Math.sin(u * 16);
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.scale(p * s, p * s); x.rotate(0.2);
  const star = () => { x.beginPath(); for (let i = 0; i <= 8; i++) { const an = (i / 8) * TAU, r = i % 2 ? 14 : 62; i ? x.lineTo(Math.cos(an) * r, Math.sin(an) * r) : x.moveTo(Math.cos(an) * r, Math.sin(an) * r); } x.closePath(); };
  shape(star, WHITE, 6);
  x.restore();
}
function magnifier(X, Y, s, a = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.scale(s, s);
  ink(30); x.beginPath(); x.moveTo(70, 70); x.lineTo(160, 160); x.stroke();
  x.strokeStyle = "#6b4a2a"; x.lineWidth = 18; x.stroke();
  x.save(); x.globalAlpha *= 0.28; circ(0, 0, 100); x.fillStyle = WHITE; x.fill(); x.restore();
  ink(12); circ(0, 0, 100); x.stroke();
  x.strokeStyle = RED; x.lineWidth = 6; circ(0, 0, 100); x.stroke();
  x.restore();
}
function hand(X, Y, a, rot = 0, sleeve = GREEN) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.rotate(rot);
  ink(46); x.beginPath(); x.moveTo(0, 360); x.lineTo(0, 30); x.stroke(); x.strokeStyle = sleeve; x.lineWidth = 30; x.stroke();
  shape(() => rr(-26, -40, 52, 80, 22), SKIN, 6);
  ink(5); x.beginPath(); x.moveTo(-8, -40); x.lineTo(-8, -10); x.moveTo(8, -40); x.lineTo(8, -10); x.stroke();
  x.restore();
}

// ===== cover-it (Hidden Cam 56): story part. Kit + props above are shared with eraser-lens (55). =====
// Story: not sure about a device? photo first, then cover the lens with tape or a towel; bedroom/bathroom -> ask for another room.

// a guest lying in the bed, head on the pillow (left)
const HEAD = [236, 948];
function sleeper(a = 1, shirt = GREEN, dark = 0) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a;
  shape(() => rr(262, 952, 70, 50, 20), shirt, 8);
  const bl = () => { x.beginPath(); x.moveTo(296, 1008); x.bezierCurveTo(306, 936, 474, 946, 482, 1008); x.closePath(); };
  shape(bl, mix("#ffffff", NIGHT, dark * 0.5), 8); shade(bl, [296, 936, 186, 72], INK, 0.25, 12, 4);
  shape(() => circ(HEAD[0], HEAD[1], 44), SKIN, 8);
  shape(() => { x.beginPath(); x.arc(HEAD[0], HEAD[1], 46, Math.PI * 0.55, Math.PI * 1.45); x.closePath(); }, "#4a2c1a", 6);
  ink(5); x.beginPath(); x.moveTo(250, 934); x.lineTo(266, 934); x.stroke(); // closed eye
  x.restore();
}
function zzz(X, Y, a, u) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.font = FONT(54); x.textAlign = "center"; x.lineJoin = "round";
  [0, 1, 2].forEach((i) => { const k = ((u * 0.8 + i / 3) % 1); x.globalAlpha = a * (1 - k); x.lineWidth = 8; x.strokeStyle = INK; x.strokeText("Z", X + i * 30 + k * 20, Y - k * 90); x.fillStyle = WHITE; x.fillText("Z", X + i * 30 + k * 20, Y - k * 90); });
  x.restore();
}
function nightstand(X, Y, dark = 0) { // origin = top centre
  shape(() => rr(X - 80, Y, 160, 130, 8), mix("#b0732f", NIGHT, dark * 0.6), 8);
  ink(6); x.beginPath(); x.moveTo(X - 80, Y + 60); x.lineTo(X + 80, Y + 60); x.stroke();
  shape(() => circ(X, Y + 32, 7), YELLOW, 4);
}
function tape(X, Y, s, a, rot = -0.2) { // grey duct-tape strip centred on X,Y
  if (a <= 0) return;
  x.save(); x.globalAlpha *= cl(a * 2); x.translate(X, Y); x.rotate(rot); x.scale(s * (0.4 + 0.6 * cl(a)), s);
  const st = () => { x.beginPath(); x.moveTo(-60, -20); for (let i = 0; i <= 6; i++) x.lineTo(60 + (i % 2 ? 6 : 0), -20 + i * 6.7); x.lineTo(-60, 20); for (let i = 6; i >= 0; i--) x.lineTo(-60 - (i % 2 ? 6 : 0), -20 + i * 6.7); x.closePath(); };
  shape(st, "#b9bbc6", 6); shade(st, [-66, -20, 132, 40], INK, 0.25, 10, 4);
  x.restore();
}
function towel(X, Y, s, a) { // a towel draped from above over the object at X,Y
  if (a <= 0) return;
  x.save(); x.translate(X, Y - 260 * (1 - cl(a))); x.scale(s, s); x.globalAlpha *= cl(a * 2);
  const tw = () => { x.beginPath(); x.moveTo(-110, -100); x.lineTo(110, -100); x.bezierCurveTo(130, 0, 120, 80, 100, 110); x.lineTo(-100, 110); x.bezierCurveTo(-120, 80, -130, 0, -110, -100); x.closePath(); };
  shape(tw, "#7fd0e8", 9); shade(tw, [-130, -100, 260, 210], INK, 0.3, 14, 5, "b");
  ink(6); for (const yy of [70, 88]) { x.beginPath(); x.moveTo(-100, yy); x.lineTo(100, yy); x.stroke(); }
  x.restore();
}
function door(X, Y, s, a, open = 0) { // origin = floor centre of the door
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.scale(s, s);
  shape(() => rr(-90, -320, 180, 320, 4), "#7a4a22", 9);
  shape(() => rr(-76, -306, 152, 306, 4), "#fff3a0", 6);
  const w = 152 * (1 - 0.6 * open);
  shape(() => rr(-76, -306, w, 306, 4), "#c98f52", 7);
  shade(() => rr(-76, -306, w, 306, 4), [-76, -306, w, 306], INK, 0.25, 14, 5);
  shape(() => circ(-76 + w - 18, -150, 9), YELLOW, 5);
  x.restore();
}

// the night room for s1-s3: bed left, nightstand with the clock-camera on the right of the bed
const CLK = [600, 860, 0.7];
const NS = [600, 1000];
function room(o = {}) {
  const dk = o.dark || 0;
  ceiling(dk);
  floor(1130, dk);
  bed(330, 1020, 1.4, 1, VIOLET, dk);
  nightstand(NS[0], NS[1], dk);
  clock(...CLK, 1, { pin: o.pin || 0, dark: dk > 0.5 });
}

// ---------- one frame ----------
const PANEL = { s1: "#8fd3ff", s2: "#ffe27a", s4: "#b8f0cf", s5: "#b8f0cf", s6: "#cfc6ff" };
function frame(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.globalAlpha = 1; x.globalCompositeOperation = "source-over"; x.setLineDash([]);
  x.clearRect(0, 0, 1080, 1920);
  if (id === "s8") return cta(u);

  const dark = id === "s3" ? 1 : id === "s2" ? sm(at("s2", "sleep") - 0.2, at("s2", "sleep") + 0.1, u) : 0;
  page(PAPER);
  const slam = sm(-LEAD, 0.2 - LEAD, u), sgn = IDS.indexOf(id) % 2 ? 1 : -1;
  const z = 1 + 0.03 * cl(u / Math.max(1, d));
  x.save();
  x.translate(CX, 880); x.scale(1 + 0.1 * (1 - slam), 1 + 0.1 * (1 - slam)); x.rotate(sgn * 0.05 * (1 - slam)); x.translate(-CX, -880);
  panelBg(id === "s3" ? mix("#ffb0bd", NIGHT, 0.8) : PANEL[id] ? mix(PANEL[id], NIGHT, dark * 0.85) : "#ffe27a");

  const [cpx, cpy] = clockPin(...CLK);
  let inner = () => {}, over = () => {};
  if (id === "s1") {
    // a clock on the nightstand with a pinhole -> "never sleep next to it": the guest asleep beside it, a red line to the pillow
    const tD = at("s1", "device"), tN = at("s1", "never"), tUn = at("s1", "uncovered");
    const SL = sm(tN - 0.2, tN + 0.15, u);
    inner = () => {
      room({ pin: sm(tD - 0.2, tD + 0.1, u), dark: 0.4 * SL });
      sleeper(SL, GREEN, 0.4 * SL);
      zzz(300, 880, SL, u);
      ring(cpx, cpy, 50, sm(tD - 0.15, tD + 0.1, u), RED, u, true);
      const k = sm(tUn - 0.2, tUn + 0.2, u); sight(cpx, cpy, lerp(cpx, HEAD[0] + 30, k), lerp(cpy, HEAD[1], k), k > 0 ? 1 : 0, RED);
    };
    over = () => {
      burst("?", 760, 700, pop(u, tD - 0.1, Math.max(0.3, tN - tD - 0.2)), -0.12, 110);
      tag("UNCOVERED", 600, 680, RED, sm(tUn - 0.15, tUn + 0.1, u), 46);
    };
  }
  if (id === "s2") {
    // phone: a message to the host -> lights out, asleep anyway
    const tM = at("s2", "message"), tS = at("s2", "sleep");
    const PH = sm(tM - 0.2, tM + 0.1, u) * (1 - sm(tS - 0.3, tS, u));
    inner = () => {
      room({ pin: 1, dark });
      sleeper(sm(tS - 0.3, tS, u), GREEN, dark);
      zzz(300, 880, sm(tS, tS + 0.2, u), u);
      if (PH > 0) { x.save(); x.globalAlpha *= PH; x.fillStyle = "rgba(0,0,0,0.35)"; x.fillRect(PX0, 400, PW, 900); x.restore(); phone(CX, 880, 1.5, PH, 0, 0, 0, sm(tM, at("s2", "host") + 0.2, u)); }
    };
    over = () => {
      tag("MESSAGE THE HOST", CX, 660, RED, PH, 42);
      tag("SLEEP ANYWAY", 620, 700, RED, sm(at("s2", "anyway") - 0.15, at("s2", "anyway") + 0.1, u), 46);
    };
  }
  if (id === "s3") {
    // night: the camera keeps watching, the clock hands race through the night
    const tC = at("s3", "camera"), tW = at("s3", "watching"), tA = at("s3", "all");
    inner = () => {
      room({ pin: 1, dark: 1 });
      sleeper(1, GREEN, 1);
      zzz(300, 880, 1, u);
      beamTo(cpx, cpy, HEAD[0] + 60, HEAD[1] + 20, 120, sm(tC - 0.15, tC + 0.15, u), "#ff8a95");
      ring(cpx, cpy, 40, sm(tC - 0.15, tC + 0.1, u), RED, u);
      // racing hands drawn on top of the clock face
      const sp = sm(tA - 0.2, tA, u);
      x.save(); x.translate(CLK[0], CLK[1]); x.scale(CLK[2], CLK[2]); ink(8);
      const a1 = u * (1 + 14 * sp), a2 = u * (0.1 + 1.2 * sp);
      x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.sin(a1) * 44, -Math.cos(a1) * 44); x.moveTo(0, 0); x.lineTo(Math.sin(a2) * 28, -Math.cos(a2) * 28); x.strokeStyle = RED; x.stroke();
      x.restore();
    };
    over = () => {
      tag("WATCHING", 760, 700, RED, sm(tW - 0.15, tW + 0.1, u), 46);
      burst("ALL NIGHT", 540, 1080, pop(u, tA - 0.1), -0.08, 70);
    };
  }
  if (id === "s4") {
    // close on the clock; the phone takes a photo (flash) -> the photo on screen with a check
    const SX = CX - 20, SY = 760, SS = 2.3;
    const [px, py] = clockPin(SX, SY, SS);
    const PH = sm(at("s4", "take") - 0.15, at("s4", "take") + 0.15, u);
    const SN = flash(u, at("s4", "photo") + 0.15);
    const SHW = sm(at("s4", "show") - 0.2, at("s4", "show") + 0.1, u);
    inner = () => {
      if (SHW < 1) {
        x.save(); x.globalAlpha *= 1 - SHW;
        clock(SX, SY, SS, 1, { pin: 1 });
        ring(px, py, 50, 1, RED, u, true);
        phone(px + 10, py + 250, 0.75, PH, 0, 0, SN);
        if (SN > 0) { x.save(); x.globalAlpha *= SN * 0.7; x.fillStyle = WHITE; x.fillRect(PX0, 400, PW, 900); x.restore(); }
        x.restore();
      }
      if (SHW > 0) { phone(CX - 140, 900, 1.5, SHW, -0.05, 0, 0, 0.45); stamp("v", CX + 220, 800, back(at("s4", "found") - 0.1, at("s4", "found") + 0.2, u) * 0.8, 1, GREEN); }
    };
    over = () => {
      tag("PHOTO FIRST", 300, 660, GREEN, PH * (1 - SHW), 46);
      tag("PROOF", CX + 220, 1010, GREEN, sm(at("s4", "show") - 0.1, at("s4", "show") + 0.15, u), 46);
    };
  }
  if (id === "s5") {
    // a hand lays tape over the lens; "or a towel" -> a towel drops over the clock; "costs nothing"
    const SX = CX - 20, SY = 800, SS = 2.1;
    const [px, py] = clockPin(SX, SY, SS);
    const tT = at("s5", "tape"), tW = at("s5", "towel"), tC = at("s5", "costs");
    const HN = sm(at("s5", "cover") - 0.2, tT, u);
    const TP = sm(tT - 0.2, tT + 0.15, u);
    const TW = sm(tW - 0.2, tW + 0.15, u);
    inner = () => {
      x.save(); x.translate(-220 * TW, 0);
      clock(SX, SY, SS, 1, { pin: 1 });
      tape(px, py, 1.2, TP);
      if (TP < 1) hand(px + 70, lerp(1300, py + 90, HN), 1 - TP, -0.2);
      x.restore();
      if (TW > 0) { x.save(); x.globalAlpha *= TW; x.translate(300 * (1 - TW), 0); clock(SX + 240, SY, 1.4, 1, { pin: 1 }); towel(SX + 240, SY + 30, 0.95, sm(tW - 0.1, tW + 0.3, u)); x.restore(); }
    };
    over = () => {
      tag("TAPE", 260, 1080, GREEN, TP * (1 - TW), 50);
      tag("OR A TOWEL", 700, 1080, GREEN, TW, 46);
      burst("$0", 220, 680, pop(u, tC - 0.1), -0.12, 110, YELLOW, GREEN);
    };
  }
  if (id === "s6") {
    // bedroom / bathroom with the clock in each -> ask for another room: a new door opens
    const tB = at("s6", "bedroom"), tBa = at("s6", "bathroom"), tA = at("s6", "ask");
    const SW = sm(tA - 0.2, tA + 0.15, u);
    inner = () => {
      x.save(); x.globalAlpha *= 1 - SW;
      const B1 = back(tB - 0.15, tB + 0.2, u), B2 = back(tBa - 0.15, tBa + 0.2, u);
      if (B1 > 0) { x.save(); x.translate(290, 1040); x.scale(cl(B1, 0, 1.2), cl(B1, 0, 1.2)); x.translate(-290, -1040); bed(290, 1040, 1.05, 1, VIOLET); clock(250, 760, 0.6, 1, { pin: 1 }); ring(...clockPin(250, 760, 0.6), 36, 1, RED, u, true); x.restore(); }
      if (B2 > 0) { x.save(); x.translate(730, 900); x.scale(cl(B2, 0, 1.2), cl(B2, 0, 1.2)); x.translate(-730, -900); shower(700, 700, 0.65, 1); clock(860, 740, 0.5, 1, { pin: 1 }); ring(...clockPin(860, 740, 0.5), 32, 1, RED, u, true); x.restore(); }
      x.restore();
      if (SW > 0) { x.save(); x.globalAlpha *= SW; floor(1130); door(CX, 1130, 1.6, 1, sm(at("s6", "room") - 0.2, at("s6", "room") + 0.3, u)); x.restore(); }
    };
    over = () => {
      tag("BEDROOM", 290, 660, RED, sm(tB - 0.15, tB + 0.1, u) * (1 - SW), 44);
      tag("BATHROOM", 720, 660, RED, sm(tBa - 0.15, tBa + 0.1, u) * (1 - SW), 44);
      tag("ANOTHER ROOM", CX, 660, GREEN, sm(at("s6", "another") - 0.15, at("s6", "another") + 0.1, u), 46);
    };
  }
  if (id === "s7") {
    inner = () => speed(CX, 840, 260, 900, 40, 0.35, 9, "#ffd21a");
  }

  x.save(); panelClip();
  x.translate(CX, 880); x.scale(z, z); x.translate(-CX, -880); x.translate(0, 40);
  inner();
  x.restore();
  panelBorder();
  x.save(); x.translate(CX, 880); x.scale(z, z); x.translate(-CX, -880); x.translate(0, 40); over(); x.restore();
  x.restore();

  // ---------- screen text ----------
  if (id === "s1") words(["NEVER SLEEP", "NEXT TO IT"], RED, 375, 0.0, 1, 145, Math.max(flash(u, 0.05), flash(u, at("s1", "never"))));
  if (id === "s2") words(["MESSAGE...", "THEN SLEEP?"], RED, 375, 0.0, 1, 140, flash(u, at("s2", "sleep")) * 0.6);
  if (id === "s3") words(["IT KEEPS", "WATCHING"], RED, 375, 0.0, 1, 145, flash(u, at("s3", "watching")) * 0.6);
  if (id === "s4") words(["PHOTO", "FIRST"], GREEN, 375, 0.0, 1, 150, flash(u, at("s4", "photo")) * 0.6);
  if (id === "s5") words(["COVER", "THE LENS"], GREEN, 375, 0.0, 1, 150, flash(u, at("s5", "cover")) * 0.6);
  if (id === "s6") words(["ASK FOR", "ANOTHER ROOM"], VIOLET, 375, 0.0, 1, 135, flash(u, at("s6", "ask")) * 0.6);
  if (id === "s7") {
    words(["NOT SURE?"], ORANGE, 780, 0.0, 1, 150, flash(u, at("s7", "sure")));
    words(["COVER IT FIRST"], ORANGE, 970, at("s7", "cover") - 0.05, 1, 140, flash(u, at("s7", "first")));
  }
}
// s8 brand card: violet halftone page, comic letters, lens badge
function cta(u) {
  page(VIOLET, "#4b36d6");
  speed(CX, 560, 170, 1100, 36, 0.35 * sm(0, 0.3, u), 5);
  const [c1 = "DOWNLOAD", c2 = "HIDDEN CAM"] = BRAND.cta || [];
  const k = back(0.0, 0.35, u);
  x.save(); x.translate(CX, 560); x.scale(k, k);
  shape(() => circ(0, 0, 120), WHITE, 12);
  shape(() => circ(0, 0, 70), INK, 6);
  shape(() => circ(0, 0, 36), RED, 5);
  circ(-14, -14, 10); x.fillStyle = WHITE; x.fill();
  x.restore();
  words([c1], WHITE, 800, 0.15, 1, 130);
  words([c2], YELLOW, 950, 0.3, 1, 150);
  if (BRAND.sub) tag(BRAND.sub, CX, 1110, GREEN, sm(0.5, 0.75, u), 50);
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["cover-it-comic"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
