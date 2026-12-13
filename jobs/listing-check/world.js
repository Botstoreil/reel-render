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

// ===== listing-check (Hidden Cam 57): story part. Kit + props above are shared with eraser-lens (55). =====
// Story: hosts must list outdoor cameras and noise monitors; read the safety & property section, compare at the rental, report what's not listed.
// Facts: Airbnb bans indoor cameras and requires hosts to disclose exterior cameras and noise monitors (policy since 2024).

// tiny icons drawn inside listing rows
function camIcon(X, Y, s, c = INK) { x.save(); x.translate(X, Y); x.scale(s, s); shape(() => rr(-22, -14, 34, 28, 5), c, 3); shape(() => { x.beginPath(); x.moveTo(12, -6); x.lineTo(26, -14); x.lineTo(26, 14); x.lineTo(12, 6); x.closePath(); }, c, 3); x.restore(); }
function micIcon(X, Y, s, c = INK) { x.save(); x.translate(X, Y); x.scale(s, s); shape(() => circ(0, 0, 16), c, 3); x.strokeStyle = c; x.lineWidth = 4; for (const r of [24, 32]) { x.beginPath(); x.arc(0, 0, r, -0.7, 0.7); x.stroke(); x.beginPath(); x.arc(0, 0, r, Math.PI - 0.7, Math.PI + 0.7); x.stroke(); } x.restore(); }
function houseIcon(X, Y, s, c) { x.save(); x.translate(X, Y); x.scale(s, s); shape(() => { x.beginPath(); x.moveTo(-40, 0); x.lineTo(0, -34); x.lineTo(40, 0); x.lineTo(40, 36); x.lineTo(-40, 36); x.closePath(); }, c, 4); shape(() => rr(-10, 10, 20, 26, 2), "#7a4a22", 3); x.restore(); }
// a big phone showing a rental listing. o.mode: "photo" (photo + price + BOOK), "list" (rows). o.rows: alpha per row, o.hl: green highlight per row
function listing(X, Y, s, a, o = {}) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.scale(s, s);
  x.save(); x.translate(10, 12); rr(-150, -270, 300, 540, 36); x.fillStyle = INK; x.fill(); x.restore();
  shape(() => rr(-150, -270, 300, 540, 36), "#2a2a35", 9);
  shape(() => rr(-130, -236, 260, 472, 16), "#f5f5f8", 5);
  if (o.mode === "photo") {
    shape(() => rr(-114, -218, 228, 190, 10), "#8fd3ff", 5);
    houseIcon(0, -130, 2.0, "#ffb0bd");
    shape(() => circ(80, -180, 18), YELLOW, 4);
    for (let i = 0; i < 5; i++) { circ(-60 + i * 30, -2, 10); x.fillStyle = YELLOW; x.fill(); ink(3); x.stroke(); }
    shape(() => rr(-114, 30, 140, 22, 8), "#c9cbd6", 3); shape(() => rr(-114, 66, 100, 22, 8), "#c9cbd6", 3);
    shape(() => rr(-114, 150, 228, 64, 18), mix(RED, WHITE, 0.15 * (1 - (o.tap || 0))), 5);
  } else {
    shape(() => rr(-114, -218, 228, 40, 10), o.head ? mix("#c9cbd6", GREEN, o.head) : "#c9cbd6", 4);
    const rows = o.rows || [];
    rows.forEach((ra, i) => {
      if (ra <= 0) return;
      const yy = -150 + i * 92;
      x.save(); x.globalAlpha *= cl(ra * 2); x.translate(-30 * (1 - cl(ra)), 0);
      shape(() => rr(-114, yy, 228, 74, 14), mix("#ffffff", "#b8f0cf", (o.hl || [])[i] || 0), 4);
      (i % 2 ? micIcon : camIcon)(-72, yy + 37, 0.9);
      shape(() => rr(-30, yy + 18, 120, 14, 6), "#c9cbd6", 2); shape(() => rr(-30, yy + 42, 80, 14, 6), "#c9cbd6", 2);
      x.restore();
    });
  }
  x.restore();
}
function noiseMonitor(X, Y, s, a = 1) { // a small round puck on a shelf
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.scale(s, s);
  shape(() => { x.beginPath(); x.ellipse(0, 0, 60, 26, 0, 0, TAU); }, "#e9e9ef", 8);
  shape(() => circ(0, -4, 8), GREEN, 3);
  x.strokeStyle = INK; x.lineWidth = 6; for (const r of [80, 104]) { x.beginPath(); x.arc(0, -10, r, -2.4, -0.74); x.stroke(); }
  x.restore();
}
function frontDoor(X, Y, s) { // origin = floor centre
  x.save(); x.translate(X, Y); x.scale(s, s);
  shape(() => rr(-100, -340, 200, 340, 4), "#7a4a22", 9);
  shape(() => rr(-84, -324, 168, 324, 4), "#d0503a", 7);
  shade(() => rr(-84, -324, 168, 324, 4), [-84, -324, 168, 324], INK, 0.25, 14, 5);
  shape(() => circ(56, -160, 10), YELLOW, 5);
  x.restore();
}
function wall(color = "#f2d6a8", dark = 0) {
  x.fillStyle = mix(color, NIGHT, dark); x.fillRect(PX0, 400, PW, 900);
  halftone(PX0, 400, PW, 900, mix("#c9a26a", NIGHT, dark), 22, 6, "br", 0.6);
}

// ---------- one frame ----------
const PANEL = { s1: "#8fd3ff", s2: "#ffe27a", s3: "#ffb0bd", s4: "#b8f0cf", s5: "#b8f0cf", s6: "#cfc6ff" };
function frame(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.globalAlpha = 1; x.globalCompositeOperation = "source-over"; x.setLineDash([]);
  x.clearRect(0, 0, 1080, 1920);
  if (id === "s8") return cta(u);

  page(PAPER);
  const slam = sm(-LEAD, 0.2 - LEAD, u), sgn = IDS.indexOf(id) % 2 ? 1 : -1;
  const z = 1 + 0.03 * cl(u / Math.max(1, d));
  x.save();
  x.translate(CX, 880); x.scale(1 + 0.1 * (1 - slam), 1 + 0.1 * (1 - slam)); x.rotate(sgn * 0.05 * (1 - slam)); x.translate(-CX, -880);
  panelBg(PANEL[id] || "#ffe27a");

  let inner = () => {}, over = () => {};
  if (id === "s1") {
    // the listing: an outdoor-camera row, a noise-monitor row -> "never skip that part": a red skip arrow over it
    const tC = at("s1", "cameras"), tN = at("s1", "noise"), tB = at("s1", "book"), tS = at("s1", "skip");
    const r1 = sm(tC - 0.25, tC + 0.1, u), r2 = sm(tN - 0.25, tN + 0.1, u);
    inner = () => {
      listing(340, 900, 1.05, back(0, 0.35, u), { mode: "list", rows: [r1, r2, sm(tB - 0.2, tB, u)], hl: [0, 0, 0] });
    };
    over = () => {
      tag("OUTDOOR CAMERAS", 680, 800, VIOLET, r1, 38);
      tag("NOISE MONITORS", 680, 900, VIOLET, r2, 38);
      tag("BEFORE YOU BOOK", 660, 1080, VIOLET, sm(at("s1", "before") - 0.15, at("s1", "before") + 0.1, u) * (1 - sm(tS - 0.2, tS, u)), 38);
      stamp("x", 340, 860, back(tS - 0.05, tS + 0.25, u) * 0.8, sm(tS - 0.1, tS, u), RED);
    };
  }
  if (id === "s2") {
    // photos and price -> thumb taps BOOK
    const tP = at("s2", "photos"), tR = at("s2", "price"), tB = at("s2", "book");
    const TAP = sm(tB - 0.25, tB, u);
    inner = () => {
      listing(CX - 20, 900, 1.1, 1, { mode: "photo", tap: TAP });
      hand(CX + 30, lerp(1320, 1040, TAP), sm(tB - 0.5, tB - 0.3, u), -0.15, RED);
    };
    over = () => {
      tag("PHOTOS", 230, 700, RED, sm(tP - 0.15, tP + 0.1, u), 46);
      tag("PRICE", 800, 900, RED, sm(tR - 0.15, tR + 0.1, u), 46);
      burst("BOOK!", 760, 1110, pop(u, tB - 0.05), -0.1, 70, YELLOW, RED);
    };
  }
  if (id === "s3") {
    // arriving: a camera above the front door they never knew about
    const tC = at("s3", "camera"), tD = at("s3", "door"), tN = at("s3", "never");
    inner = () => {
      wall();
      floor(1150);
      frontDoor(CX - 40, 1150, 1.4);
      boxCam(780, 620, 0.85 * back(tC - 0.2, tC + 0.15, u), sm(tC - 0.2, tC, u), Math.sin(u * 14) > 0 ? 1 : 0.2);
      ring(740, 625, 150, sm(tD - 0.15, tD + 0.1, u), RED, u, true);
    };
    over = () => {
      tag("BY THE DOOR", 300, 660, RED, sm(tD - 0.15, tD + 0.1, u), 46);
      burst("?!", 760, 900, pop(u, tN - 0.1), -0.12, 110);
    };
  }
  if (id === "s4") {
    // open the listing, scroll to "safety & property": the camera + noise rows light up green
    const tO = at("s4", "open"), tS = at("s4", "safety"), tP = at("s4", "property");
    const H = sm(tS - 0.2, tS + 0.1, u);
    inner = () => {
      listing(CX - 120, 900, 1.15, back(tO - 0.1, tO + 0.3, u), { mode: "list", head: H, rows: [1, 1, 1], hl: [sm(tP - 0.2, tP + 0.1, u), sm(tP, tP + 0.3, u), 0] });
    };
    over = () => {
      magnifier(CX - 120, lerp(1000, 690, H), 0.7, sm(at("s4", "read") - 0.15, at("s4", "read") + 0.1, u));
      tag("SAFETY &", 790, 760, GREEN, H, 44);
      tag("PROPERTY", 790, 850, GREEN, sm(tP - 0.15, tP + 0.1, u), 44);
    };
  }
  if (id === "s5") {
    // compare: the list (left) vs what you see at the rental (right); each device gets a check
    const tCo = at("s5", "compare"), tD = at("s5", "device"), tL = at("s5", "list");
    const L1 = sm(tD - 0.15, tD + 0.15, u), L2 = sm(tD + 0.3, tD + 0.6, u);
    inner = () => {
      x.fillStyle = "#f2d6a8"; x.fillRect(CX + 20, 400, 600, 900);
      halftone(CX + 20, 400, 600, 900, "#c9a26a", 22, 6, "br", 0.6);
      ink(10); x.beginPath(); x.moveTo(CX + 20, 400); x.lineTo(CX + 20, 1300); x.stroke();
      listing(280, 900, 0.95, 1, { mode: "list", head: 1, rows: [1, 1, 0], hl: [L1, L2, 0] });
      boxCam(760, 700, 0.7, 1, 1);
      shape(() => rr(640, 1010, 240, 20, 4), "#b0732f", 6);
      noiseMonitor(760, 985, 0.8, 1);
      sight(370, 770, 640, 700, L1, GREEN);
      sight(370, 860, 680, 980, L2, GREEN);
    };
    over = () => {
      stamp("v", 900, 640, back(tL - 0.1, tL + 0.2, u) * 0.45, sm(tL - 0.1, tL, u), GREEN);
      stamp("v", 900, 930, back(tL, tL + 0.3, u) * 0.45, sm(tL, tL + 0.1, u), GREEN);
      tag("COMPARE", CX, 650, GREEN, sm(tCo - 0.15, tCo + 0.1, u) * (1 - sm(tD - 0.2, tD, u)), 50);
      tag("ON THE LIST?", CX + 60, 1120, GREEN, sm(tL - 0.3, tL, u), 44);
    };
  }
  if (id === "s6") {
    // a camera inside on a shelf -> X; one not on the list -> X; report it (phone with a flag)
    const tI = at("s6", "inside"), tT = at("s6", "told"), tR = at("s6", "report");
    const SW = sm(tR - 0.2, tR + 0.15, u);
    inner = () => {
      x.save(); x.globalAlpha *= 1 - SW;
      wall("#e8d7b8");
      shape(() => rr(140, 900, 300, 22, 4), "#b0732f", 7);
      boxCam(290, 830, 0.7, 1, Math.sin(u * 14) > 0 ? 1 : 0.2);
      listing(730, 880, 0.75, sm(tT - 0.25, tT, u), { mode: "list", head: 1, rows: [1, 1, 0], hl: [0, 0, 0] });
      x.restore();
      if (SW > 0) {
        x.save(); x.globalAlpha *= SW;
        phone(CX - 60, 900, 1.5, 1, -0.04, 0, 0, 0);
        // red flag on the phone screen
        x.save(); x.translate(CX - 60, 900); x.scale(1.5, 1.5); ink(8); x.beginPath(); x.moveTo(-30, 70); x.lineTo(-30, -70); x.stroke();
        shape(() => { x.beginPath(); x.moveTo(-30, -70); x.lineTo(40, -48); x.lineTo(-30, -20); x.closePath(); }, RED, 5); x.restore();
        x.restore();
      }
    };
    over = () => {
      tag("INSIDE", 290, 660, RED, sm(tI - 0.15, tI + 0.1, u) * (1 - SW), 46);
      stamp("x", 290, 830, back(tI, tI + 0.25, u) * 0.6, sm(tI, tI + 0.1, u) * (1 - SW), RED);
      tag("NOT LISTED", 730, 1160, RED, sm(tT - 0.15, tT + 0.1, u) * (1 - SW), 42);
      tag("REPORT TO AIRBNB", CX, 1140, VIOLET, sm(tR - 0.1, tR + 0.15, u), 42);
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
  if (id === "s1") words(["NEVER SKIP", "THE LISTING"], RED, 375, 0.0, 1, 145, Math.max(flash(u, 0.05), flash(u, at("s1", "skip"))));
  if (id === "s2") words(["PHOTOS, PRICE,", "BOOK"], RED, 375, 0.0, 1, 140, flash(u, at("s2", "book")) * 0.6);
  if (id === "s3") words(["A CAMERA", "NOBODY LISTED"], RED, 375, 0.0, 1, 135, flash(u, at("s3", "camera")) * 0.6);
  if (id === "s4") words(["READ THE", "SAFETY PART"], GREEN, 375, 0.0, 1, 140, flash(u, at("s4", "safety")) * 0.6);
  if (id === "s5") words(["COMPARE", "WITH THE LIST"], GREEN, 375, 0.0, 1, 140, flash(u, at("s5", "compare")) * 0.6);
  if (id === "s6") words(["NOT LISTED?", "REPORT IT"], VIOLET, 375, 0.0, 1, 140, flash(u, at("s6", "report")) * 0.6);
  if (id === "s7") {
    words(["READ THE LIST."], ORANGE, 780, 0.0, 1, 140, flash(u, at("s7", "list")));
    words(["CHECK THE ROOM"], ORANGE, 970, at("s7", "then") - 0.05, 1, 140, flash(u, at("s7", "room")));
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
window.__hf.buildReady["listing-check-comic"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
