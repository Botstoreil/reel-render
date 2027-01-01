// cabin-cam (Hidden Cam 74), built on the eraser-lens (55) / smart-glasses (72) / key-fob (73) COMIC ART kit.
// Story: some dashcams film the cabin too; check for a lens pointing back; ask the company or the driver.
// frameOld / frame72 / frame73 are unused leftovers of the base reels; the live frame() is at the end.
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

// ---------- the room shared by s4-s5 (local coords) ----------
const BED = [270, 1020, 1.25];
const CLK = [500, 720, 0.75];
const CHG = [560, 1040, 0.55];
const DET = [380, CEIL, 0.7];
const SHW = [800, 700, 0.7];
const TARGETS = () => [clockPin(...CLK), chargerPin(...CHG), detPin(...DET)];
function room(o = {}) {
  const dk = o.dark || 0;
  ceiling(dk);
  floor(1130, dk);
  shower(...SHW, 1, dk);
  bed(...BED, 1, VIOLET, dk);
  clock(...CLK, 1, { pin: o.pin || 0, dark: dk > 0.5 });
  charger(...CHG, 1, { pin: o.pin || 0, dark: dk > 0.5 });
  detector(...DET, 1, { pin: o.pin || 0, dark: dk > 0.5 });
}

// ---------- one frame ----------
const PANEL = { s1: "#8fd3ff", s2: "#ffe27a", s3: "#ffb0bd", s4: "#b8f0cf", s6: "#cfc6ff" };
function frameOld(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.globalAlpha = 1; x.globalCompositeOperation = "source-over"; x.setLineDash([]);
  x.clearRect(0, 0, 1080, 1920);
  if (id === "s8") return cta(u);

  const LO = id === "s5" ? sm(at("s5", "lights") - 0.2, at("s5", "lights") + 0.1, u) : 0;
  page(PAPER);
  const slam = sm(-LEAD, 0.2 - LEAD, u), sgn = IDS.indexOf(id) % 2 ? 1 : -1;
  const z = 1 + 0.03 * cl(u / Math.max(1, d));
  x.save();
  x.translate(CX, 880); x.scale(1 + 0.1 * (1 - slam), 1 + 0.1 * (1 - slam)); x.rotate(sgn * 0.05 * (1 - slam)); x.translate(-CX, -880);
  const bg = PANEL[id] || mix("#ffe27a", NIGHT, LO * 0.85);
  panelBg(bg);

  let inner = () => {}, over = () => {};
  if (id === "s1") {
    // a pencil eraser next to a pinhole lens: the lens is smaller. Then the big box camera gets an X.
    const tL = at("s1", "lens"), tSm = at("s1", "smaller"), tE = at("s1", "eraser"), tN = at("s1", "never"), tC = at("s1", "camera", 2);
    const P = back(0.05, 0.4, u), L = sm(tL - 0.15, tL + 0.1, u), E = sm(tE - 0.15, tE + 0.1, u);
    const BX = sm(tN - 0.2, tN + 0.1, u);
    const Lx = 240, Ly = 700, Ex = 300, Ey = 960;
    inner = () => {
      x.save(); x.globalAlpha *= 1 - 0.75 * BX;
      pencil(Ex, Ey, 1.35, cl(P), -0.06);
      // the pinhole lens on a strip of clock face
      shape(() => rr(Lx - 90, Ly - 60, 180, 120, 20), WHITE, 8);
      shape(() => circ(Lx, Ly, 14 * (0.5 + 0.5 * L)), INK, 3);
      ring(Lx, Ly, 46, L, RED, u, true);
      ring(Ex, Ey, 62, E, GREEN, u);
      sight(Lx + 40, Ly + 40, Ex - 20, Ey - 60, sm(tSm - 0.1, tSm + 0.2, u), INK);
      x.restore();
      boxCam(700, 820, 1.2, BX, flash(u % 0.6, 0.15));
    };
    over = () => {
      tag("LENS", Lx + 170, Ly - 30, RED, L * (1 - BX), 46);
      tag("ERASER", Ex + 230, Ey + 90, GREEN, E * (1 - BX), 46);
      burst("SMALLER!", 680, 680, pop(u, tSm - 0.05, Math.max(0.3, tN - tSm - 0.2)), -0.1, 70);
      stamp("x", 700, 820, back(tC - 0.05, tC + 0.25, u) * 0.8, sm(tC - 0.1, tC, u), RED);
    };
  }
  if (id === "s2") {
    // what people look for: a box camera with a blinking light
    const tB = at("s2", "box"), tK = at("s2", "blinking"), tP = at("s2", "people");
    const M = sm(tP - 0.1, tB, u);
    const blink = u > tK - 0.1 ? (Math.sin(u * 18) > 0 ? 1 : 0) : 0.2;
    inner = () => {
      boxCam(560, 880, 1.7, 1, blink);
    };
    over = () => {
      magnifier(lerp(820, 600, M), lerp(1080, 900, M), 0.8, M);
      tag("A BOX", 300, 660, RED, sm(tB - 0.15, tB + 0.1, u), 48);
      tag("BLINKING LIGHT", 640, 1120, RED, sm(tK - 0.15, tK + 0.1, u), 44);
    };
  }
  if (id === "s3") {
    // a tiny dark hole in a clock and in a charger; the magnifier sweeps past both
    const tT = at("s3", "tiny"), tH = at("s3", "hole"), tC = at("s3", "clock"), tG = at("s3", "charger"), tM = at("s3", "missed");
    const CK = [320, 820, 1.7], CG = [720, 860, 1.4];
    const [p1x, p1y] = clockPin(...CK), [p2x, p2y] = chargerPin(...CG);
    const sw = sm(0, tM + 0.2, u);
    inner = () => {
      x.fillStyle = "#e8d7b8"; x.fillRect(PX0, PY0 - 40, PW, PH + 80);
      halftone(PX0, PY0 - 40, PW, PH + 80, "#c9b48f", 20, 6, "br", 0.7);
      clock(...CK, 1, { pin: sm(tH - 0.2, tH, u) });
      charger(...CG, 1, { pin: sm(tH - 0.2, tH, u) });
      ring(p1x, p1y, 44, sm(tC - 0.15, tC + 0.1, u), RED, u, true);
      ring(p2x, p2y, 44, sm(tG - 0.15, tG + 0.1, u), RED, u, true);
    };
    over = () => {
      magnifier(lerp(120, 880, sw), 640, 0.55, sm(0, 0.2, u) * (1 - sm(tM + 0.2, tM + 0.4, u)));
      tag("TINY HOLE", 320, 1100, RED, sm(tT - 0.15, tT + 0.1, u), 44);
      burst("MISSED!", 530, 1020, pop(u, tM - 0.1), -0.1, 80);
    };
  }
  if (id === "s4") {
    // the room: rings on the small round holes, then sight lines from each hole to the bed and the shower
    const tS = at("s4", "small"), tH = at("s4", "holes"), tB = at("s4", "bed"), tW = at("s4", "shower");
    const pts = TARGETS();
    inner = () => {
      room({ pin: sm(tS - 0.2, tH, u) });
      pts.forEach((p, i) => {
        ring(p[0], p[1], 40, sm(tH - 0.1 + i * 0.18, tH + 0.1 + i * 0.18, u), GREEN, u);
        const kb = sm(tB - 0.3, tB + 0.1, u); sight(p[0], p[1], lerp(p[0], BED[0], kb), lerp(p[1], BED[1] - 40, kb), kb > 0 ? 1 : 0, RED);
        const kw = sm(tW - 0.2, tW + 0.15, u); sight(p[0], p[1], lerp(p[0], SHW[0] + 20, kw), lerp(p[1], SHW[1] + 140, kw), kw > 0 ? 1 : 0, RED);
      });
    };
    over = () => {
      tag("SMALL ROUND HOLES", 520, 640, GREEN, sm(tS - 0.15, tS + 0.1, u), 40);
      tag("FACES THE BED", 270, 860, RED, sm(at("s4", "faces") - 0.15, at("s4", "faces") + 0.1, u), 40);
      tag("OR THE SHOWER", 760, 1120, RED, sm(tW - 0.15, tW + 0.1, u), 38);
    };
  }
  if (id === "s5") {
    // lights off, the phone torch sweeps clock -> charger -> detector; the clock lens glints back
    const tT = at("s5", "torch"), tE = at("s5", "each"), tLn = at("s5", "lens"), tG = at("s5", "glints");
    const K = back(at("s5", "shine") - 0.2, at("s5", "shine") + 0.15, u);
    const on = sm(tT - 0.25, tT, u);
    const pts = TARGETS();
    const sw = sm(tT, tE + 0.3, u), back2 = sm(tE + 0.35, tLn, u);
    const seg = sw * 2, i = Math.min(1, Math.floor(seg)), f = seg - i;
    let T = [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)];
    T = [lerp(T[0], pts[0][0], back2), lerp(T[1], pts[0][1], back2)];
    const hx = 840, hy = 1060 + 260 * (1 - cl(K));
    const G = sm(tG - 0.25, tG, u);
    inner = () => {
      room({ dark: LO, pin: 1 });
      if (K > 0) hand(hx, hy, 1, -0.25);
      phone(hx - 10, hy - 70, 0.42, cl(K), -0.35, on);
      beamTo(hx - 40, hy - 130, T[0], T[1], 80, on * (0.85 + 0.15 * Math.sin(u * 7)));
      glint(pts[0][0], pts[0][1], G, u, 1.1);
    };
    over = () => {
      tag("LIGHTS OFF", 300, 660, GREEN, sm(at("s5", "lights") - 0.15, at("s5", "lights") + 0.1, u) * (1 - sm(tT - 0.2, tT, u)), 46);
      tag("TORCH ON EACH", 330, 1120, GREEN, sm(tT - 0.1, tT + 0.15, u), 42);
      burst("GLINT!", 720, 660, pop(u, tG - 0.15), -0.12, 80);
    };
  }
  if (id === "s6") {
    // close on the clock glint -> phone photo (flash) -> the photo goes in a message to the host
    const G = sm(-0.1, 0.1, u);
    const PH6 = sm(at("s6", "take") - 0.15, at("s6", "take") + 0.1, u);
    const SN = flash(u, at("s6", "photo") + 0.15);
    const BL = sm(at("s6", "tell") - 0.2, at("s6", "tell") + 0.1, u);
    const SX = CX - 20, SY = 760, SS = 2.3;
    const [px, py] = clockPin(SX, SY, SS);
    inner = () => {
      if (BL < 1) {
        x.save(); x.globalAlpha *= 1 - BL; x.translate(-400 * BL, 0);
        clock(SX, SY, SS, 1, { pin: 1, dark: true });
        glint(px, py, G * (1 - SN), u, 1.3);
        if (PH6 > 0) phone(px + 10, py + 250, 0.75, PH6, 0, 0, SN);
        if (SN > 0) { x.save(); x.globalAlpha *= SN * 0.7; x.fillStyle = WHITE; x.fillRect(PX0, 400, PW, 900); x.restore(); }
        x.restore();
      }
      if (BL > 0) { x.save(); x.globalAlpha *= BL; x.translate(400 * (1 - BL), 0); phone(CX, 880, 1.6, 1, 0, 0, 0, sm(at("s6", "tell"), at("s6", "host") + 0.2, u)); x.restore(); }
    };
    over = () => {
      burst("GLINT?", 240, 640, pop(u, 0.0, at("s6", "take") - 0.3), -0.12, 80);
      tag("PHOTO FIRST", 740, 1110, GREEN, PH6 * (1 - BL), 44);
      tag("TELL THE HOST", CX, 660, GREEN, sm(at("s6", "host") - 0.2, at("s6", "host") + 0.05, u), 44);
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
  if (id === "s1") words(["LOOK FOR", "THE HOLE"], RED, 375, 0.0, 1, 150, Math.max(flash(u, 0.05), flash(u, at("s1", "never"))));
  if (id === "s2") words(["NOT A BOX", "WITH A LIGHT"], RED, 375, 0.0, 1, 140, flash(u, at("s2", "blinking")) * 0.6);
  if (id === "s3") words(["A TINY", "DARK HOLE"], RED, 375, 0.0, 1, 140, flash(u, at("s3", "hole")) * 0.6);
  if (id === "s4") words(["HOLES THAT", "FACE THE BED"], GREEN, 375, 0.0, 1, 135, flash(u, at("s4", "bed")) * 0.6);
  if (id === "s5") words(["LIGHTS OFF.", "TORCH ON."], GREEN, 375, 0.0, 1, 140, flash(u, at("s5", "glints")) * 0.6);
  if (id === "s6") words(["PHOTO FIRST.", "THEN THE HOST"], VIOLET, 375, 0.0, 1, 130, Math.max(flash(u, at("s6", "photo")), flash(u, at("s6", "host"))) * 0.6);
  if (id === "s7") {
    words(["NOT A CAMERA."], ORANGE, 780, 0.0, 1, 140, flash(u, at("s7", "camera")));
    words(["HUNT A HOLE"], ORANGE, 970, at("s7", "hunt", 2) - 0.05, 1, 150, flash(u, at("s7", "hole")));
  }
}
// s8 brand card: violet halftone page, comic letters, lens badge
function ctaOld(u) {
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

// ===================== smart-glasses (72) =====================
// glasses seen from the front. origin = bridge centre. o.cam (0-1) shows the corner lens, o.led (0-1) lights the
// LED on the other corner (by the hinge). o.smart = thicker frame.
const G_CAM = [-222, -52], G_LED = [222, -52];
function glasses(X, Y, s, a = 1, o = {}) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.scale(s, s);
  const fr = o.smart ? "#2a2a35" : "#5a3a22", lw = o.smart ? 30 : 18;
  const lens = (cx) => () => rr(cx - 95, -65, 190, 130, 44);
  for (const cx of [-115, 115]) {
    x.save(); x.translate(8, 9); lens(cx)(); ink(lw + 8); x.stroke(); x.restore();
    x.save(); x.globalAlpha *= 0.55; lens(cx)(); x.fillStyle = o.dark ? "#3a3f6a" : "#d6f0ff"; x.fill(); x.restore();
    halftone(cx - 95, -65, 190, 130, WHITE, 16, 4, "br", 0.5);
    lens(cx)(); ink(lw + 8); x.stroke(); lens(cx)(); x.strokeStyle = fr; x.lineWidth = lw; x.stroke();
  }
  // bridge + end pieces (the hinges)
  ink(lw + 6); x.beginPath(); x.moveTo(-22, -30); x.quadraticCurveTo(0, -48, 22, -30); x.stroke();
  x.strokeStyle = fr; x.lineWidth = lw - 4; x.stroke();
  for (const sx of [-1, 1]) shape(() => rr(sx > 0 ? 205 : -235, -72, 30, 44, 8), fr, 7);
  if ((o.cam || 0) > 0) { x.save(); x.globalAlpha *= cl(o.cam * 2); shape(() => circ(...G_CAM, 11), INK, 3); circ(G_CAM[0] - 3, G_CAM[1] - 3, 3.5); x.fillStyle = "#7fa0ff"; x.fill(); x.restore(); }
  const L = o.led || 0;
  shape(() => circ(...G_LED, 8), mix("#3a3a48", "#ffffff", L), 3);
  if (L > 0.3) { x.save(); x.globalAlpha *= L; x.strokeStyle = "#fff3a0"; x.lineWidth = 5; for (const r of [18, 30]) { circ(...G_LED, r); x.stroke(); } x.restore(); }
  x.restore();
}
const gPt = (X, Y, s, P) => [X + P[0] * s, Y + P[1] * s];
// a simple comic person from the chest up; origin = face centre. Wears the glasses (with an LED value).
function person(X, Y, s, a, o = {}) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.scale(s, s);
  shape(() => { x.beginPath(); x.moveTo(-170, 420); x.quadraticCurveTo(-160, 170, 0, 160); x.quadraticCurveTo(160, 170, 170, 420); x.closePath(); }, o.shirt || ORANGE, 10);
  shape(() => rr(-34, 90, 68, 90, 20), SKIN, 8);
  shape(() => { x.beginPath(); x.ellipse(0, 0, 118, 138, 0, 0, TAU); }, SKIN, 10);
  shape(() => { x.beginPath(); x.moveTo(-120, -10); x.quadraticCurveTo(-130, -150, 0, -150); x.quadraticCurveTo(130, -150, 120, -10); x.quadraticCurveTo(80, -100, -120, -10); x.closePath(); }, o.hair || "#3a2414", 9);
  ink(7); x.beginPath(); x.moveTo(-30, 80); x.quadraticCurveTo(0, 92, 30, 80); x.stroke();
  glasses(0, -5, 0.5, 1, { smart: true, cam: 1, led: o.led || 0 });
  x.restore();
}
function lockers(a = 1) {
  if (a <= 0) return;
  for (let i = 0; i < 6; i++) {
    const X = PX0 + 10 + i * 150;
    shape(() => rr(X, 520, 140, 640, 6), i % 2 ? "#7fc7b0" : "#6cb8a0", 7);
    ink(5); x.beginPath(); for (const yy of [560, 580, 600]) { x.moveTo(X + 40, yy); x.lineTo(X + 100, yy); } x.stroke();
    shape(() => rr(X + 110, 820, 14, 50, 4), "#c9cbd6", 4);
  }
}
function arrow(x0, y0, x1, y1, a, color) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; const an = Math.atan2(y1 - y0, x1 - x0);
  ink(34); x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke(); x.strokeStyle = color; x.lineWidth = 20; x.stroke();
  x.translate(x1, y1); x.rotate(an); shape(() => { x.beginPath(); x.moveTo(40, 0); x.lineTo(-20, -42); x.lineTo(-20, 42); x.closePath(); }, color, 8);
  x.restore();
}

const PANEL72 = { s1: "#8fd3ff", s2: "#ffe27a", s3: "#ffb0bd", s4: "#b8f0cf", s5: "#ffd9a8", s6: "#cfc6ff" };
function frame72(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.globalAlpha = 1; x.globalCompositeOperation = "source-over"; x.setLineDash([]);
  x.clearRect(0, 0, 1080, 1920);
  if (id === "s8") return cta(u);

  page(PAPER);
  // s1 opens already settled, so frame 0 (the cover) shows the full panel and the title
  const slam = id === "s1" ? 1 : sm(-LEAD, 0.2 - LEAD, u), sgn = IDS.indexOf(id) % 2 ? 1 : -1;
  const z = 1 + 0.03 * cl(u / Math.max(1, d));
  x.save();
  x.translate(CX, 880); x.scale(1 + 0.1 * (1 - slam), 1 + 0.1 * (1 - slam)); x.rotate(sgn * 0.05 * (1 - slam)); x.translate(-CX, -880);
  panelBg(PANEL72[id] || "#ffe27a");

  let inner = () => {}, over = () => {};
  if (id === "s1") {
    // big smart glasses; the corner lens appears and gets a red ring on "camera", again on "corner"
    const tC = at("s1", "camera"), tK = at("s1", "corner");
    const GX = CX, GY = 840, GS = 1.75;
    const [cx, cy] = gPt(GX, GY, GS, G_CAM);
    inner = () => {
      glasses(GX, GY, GS, 1, { smart: true, cam: 0.6 + 0.4 * sm(tC - 0.2, tC, u) });
      ring(cx, cy, 52, sm(tC - 0.1, tC + 0.15, u), RED, u, true);
      glint(cx, cy, sm(tK - 0.15, tK, u), u, 0.9);
    };
    over = () => {
      tag("CAMERA", cx + 130, cy - 120, RED, sm(tC - 0.15, tC + 0.1, u), 46);
      burst("CORNER!", 650, 1080, pop(u, tK - 0.05), -0.1, 74);
    };
  }
  if (id === "s2") {
    // plain glasses vs smart glasses: nearly the same. A photo flash on "photos", a REC tag on "video".
    const tP = at("s2", "photos"), tV = at("s2", "video"), tN = at("s2", "normal");
    inner = () => {
      glasses(CX, 700, 1.15, 1, {});
      glasses(CX, 1010, 1.15, 1, { smart: true, cam: 1, led: u > tP - 0.05 ? 1 : 0 });
      const F = flash(u, tP + 0.1);
      if (F > 0) { x.save(); x.globalAlpha *= F * 0.6; x.fillStyle = WHITE; x.fillRect(PX0, 400, PW, 900); x.restore(); }
    };
    over = () => {
      tag("NORMAL", 200, 590, GREEN, sm(tN - 0.2, tN + 0.05, u), 40);
      tag("SMART", 200, 900, RED, sm(0.1, 0.35, u), 40);
      burst("SNAP!", 800, 880, pop(u, tP - 0.05, Math.max(0.3, tV - tP - 0.1)), -0.12, 64);
      tag("REC", 800, 900, RED, sm(tV - 0.1, tV + 0.1, u), 44);
    };
  }
  if (id === "s3") {
    // close on the hinge corner: the small light comes on, then a ring on the hinge
    const tL = at("s3", "light"), tR = at("s3", "record"), tH = at("s3", "hinge");
    const GX = 330, GY = 860, GS = 2.2;
    const [lx, ly] = gPt(GX, GY, GS, G_LED);
    const on = u > tL - 0.1 ? (u > tR ? 0.75 + 0.25 * (Math.sin(u * 14) > 0 ? 1 : 0) : sm(tL - 0.1, tL + 0.1, u)) : 0;
    inner = () => {
      glasses(GX, GY, GS, 1, { smart: true, cam: 1, led: on });
      ring(lx, ly, 70, sm(tH - 0.15, tH + 0.1, u), GREEN, u);
    };
    over = () => {
      tag("SMALL LIGHT", 700, 650, RED, sm(tL - 0.15, tL + 0.1, u), 44);
      tag("BY THE HINGE", 700, 1100, GREEN, sm(tH - 0.15, tH + 0.1, u), 44);
    };
  }
  if (id === "s4") {
    // a changing room; a person whose glasses show the light
    const tC = at("s4", "changing"), tS = at("s4", "spa"), tL = at("s4", "light"), tW = at("s4", "warning");
    const led = u > tL - 0.1 ? (Math.sin(u * 14) > 0 ? 1 : 0.5) : 0;
    const PXp = 560, PYp = 820, PSp = 1.3;
    const [lx, ly] = [PXp + G_LED[0] * 0.5 * PSp, PYp + (-5 + G_LED[1] * 0.5) * PSp];
    inner = () => {
      lockers(1);
      person(PXp, PYp, PSp, 1, { led, shirt: VIOLET });
      ring(lx, ly, 46, sm(tL - 0.1, tL + 0.15, u), RED, u, true);
    };
    over = () => {
      tag("CHANGING ROOM", 290, 620, INK, sm(tC - 0.15, tC + 0.1, u) * (1 - sm(tS - 0.2, tS, u)), 40);
      tag("SPA", 290, 620, INK, sm(tS - 0.1, tS + 0.1, u), 44);
      burst("WARNING!", 520, 1120, pop(u, tW - 0.1), -0.08, 74);
    };
  }
  if (id === "s5") {
    // don't confront (X on a shouting bubble), step away (arrow), tell the staff (staff badge + tick)
    const tC = at("s5", "confront"), tS = at("s5", "step"), tT = at("s5", "staff");
    const away = sm(tS - 0.1, tS + 0.6, u);
    inner = () => {
      person(760, 880, 0.9, 1, { led: 1, shirt: VIOLET });
      // "you": a second person who steps to the left
      person(lerp(320, 190, away), 900, 0.9, 1, { shirt: GREEN, hair: "#7a4a1a" });
      arrow(460, 1120, 160, 1120, sm(tS - 0.1, tS + 0.2, u), GREEN);
    };
    over = () => {
      burst("HEY!", 520, 680, pop(u, tC - 0.2, tS - tC), 0.1, 64, WHITE, INK);
      stamp("x", 520, 680, back(tC, tC + 0.25, u) * 0.75 * (1 - sm(tS - 0.1, tS, u)), sm(tC - 0.05, tC, u) * (1 - sm(tS - 0.1, tS, u)), RED);
      tag("TELL THE STAFF", 300, 640, GREEN, sm(tT - 0.2, tT + 0.05, u), 42);
      stamp("v", 160, 760, back(tT, tT + 0.25, u) * 0.55, sm(tT - 0.05, tT, u), GREEN);
    };
  }
  if (id === "s6") {
    // a rental room: glasses on a shelf, a sight line to the bed on "facing", a ring on "look"
    const tR = at("s6", "room"), tSh = at("s6", "shelf"), tF = at("s6", "facing"), tLk = at("s6", "look");
    const SX = 700, SY = 700, SS = 0.55;
    const [cx, cy] = gPt(SX, SY, SS, G_CAM);
    inner = () => {
      floor(1130);
      bed(300, 1020, 1.35, 1, ORANGE);
      shape(() => rr(560, 740, 330, 26, 4), "#b0732f", 7);
      ink(8); x.beginPath(); x.moveTo(600, 766); x.lineTo(620, 810); x.moveTo(850, 766); x.lineTo(830, 810); x.stroke();
      glasses(SX, SY, SS, sm(tSh - 0.3, tSh, u) * 0.3 + 0.7, { smart: true, cam: 1 });
      const kb = sm(tF - 0.2, tF + 0.3, u);
      sight(cx, cy, lerp(cx, 300, kb), lerp(cy, 960, kb), kb > 0 ? 1 : 0, RED);
      ring(SX, SY, 160, sm(tLk - 0.15, tLk + 0.1, u), GREEN, u);
    };
    over = () => {
      tag("RENTAL", 260, 640, VIOLET, sm(tR - 0.2, tR + 0.05, u), 44);
      tag("FACING THE BED", 560, 1120, RED, sm(tF - 0.15, tF + 0.1, u), 40);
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

  // ---------- screen text (s1 starts fully drawn: t0 -1 => the cover frame has the title) ----------
  if (id === "s1") words(["CHECK THE", "CORNER"], RED, 375, -1, 1, 150, flash(u, at("s1", "corner")));
  if (id === "s2") words(["THEY LOOK", "NORMAL"], RED, 375, 0.0, 1, 150, flash(u, at("s2", "normal")) * 0.6);
  if (id === "s3") words(["A SMALL", "LIGHT"], RED, 375, 0.0, 1, 150, flash(u, at("s3", "light")) * 0.6);
  if (id === "s4") words(["LIGHT =", "WARNING"], RED, 375, 0.0, 1, 150, flash(u, at("s4", "warning")) * 0.6);
  if (id === "s5") words(["STEP AWAY.", "TELL STAFF."], GREEN, 375, 0.0, 1, 135, flash(u, at("s5", "staff")) * 0.6);
  if (id === "s6") words(["GLASSES", "ON A SHELF?"], VIOLET, 375, 0.0, 1, 140, flash(u, at("s6", "bed")) * 0.6);
  if (id === "s7") {
    words(["SMALL LIGHT?"], ORANGE, 780, 0.0, 1, 140, flash(u, at("s7", "light")));
    words(["STEP AWAY"], ORANGE, 970, at("s7", "step") - 0.05, 1, 150, flash(u, at("s7", "away")));
  }
}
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

// ===================== key-fob (73) =====================
// a car key fob seen from above; origin = body centre; the FRONT end is +x (o.flip points it to -x).
// o.spy: a lens at the front end (o.pin 0-1 shows it), o.led lights a small LED next to it.
const K_PIN = [128, 0], K_LED = [112, -40];
function fob(X, Y, s, a = 1, o = {}) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.scale(o.flip ? -s : s, s); x.rotate(o.rot || 0);
  // key ring on the back end
  ink(16); circ(-205, 0, 44); x.stroke(); x.strokeStyle = "#c9cbd6"; x.lineWidth = 8; x.stroke();
  const body = () => { x.beginPath(); x.moveTo(-150, -62); x.lineTo(100, -62); x.quadraticCurveTo(150, -62, 150, 0); x.quadraticCurveTo(150, 62, 100, 62); x.lineTo(-150, 62); x.quadraticCurveTo(-178, 0, -150, -62); x.closePath(); };
  x.save(); x.translate(9, 10); body(); x.fillStyle = INK; x.fill(); x.restore();
  shape(body, o.dark ? "#1c1d2a" : "#2a2a35", 9);
  shade(body, [-178, -62, 328, 124], WHITE, 0.12, 12, 4, "b");
  // buttons: lock, unlock, boot
  for (const [bx, c] of [[-100, "#9a9cab"], [-30, "#9a9cab"], [40, RED]]) shape(() => circ(bx, 0, 24), c, 5);
  ink(4); x.beginPath(); x.rect(-110, -8, 20, 16); x.moveTo(-36, -10); x.lineTo(-24, -10); x.stroke();
  if (o.spy && (o.pin || 0) > 0) { x.save(); x.globalAlpha *= cl(o.pin * 2); shape(() => circ(...K_PIN, 11), "#05050a", 3); circ(K_PIN[0] - 3, K_PIN[1] - 3, 3.5); x.fillStyle = "#7fa0ff"; x.fill(); x.restore(); }
  const L = o.led || 0;
  if (o.spy && L > 0) { shape(() => circ(...K_LED, 7), mix("#3a3a48", "#ff3040", L), 3); if (L > 0.5) { x.save(); x.globalAlpha *= L; x.strokeStyle = RED; x.lineWidth = 4; for (const r of [16, 26]) { circ(...K_LED, r); x.stroke(); } x.restore(); } }
  x.restore();
}
const kPt = (X, Y, s, P, flip) => [X + (flip ? -P[0] : P[0]) * s, Y + P[1] * s];
function dresser(X, Y, w, h, dark = 0, openK = 0) {
  shape(() => rr(X, Y, w, h, 8), mix("#b0732f", NIGHT, dark * 0.6), 9);
  shade(() => rr(X, Y, w, h, 8), [X, Y, w, h], INK, 0.2, 14, 5, "b");
  const n = 3, dh = (h - 30) / n;
  for (let i = 0; i < n; i++) {
    const oy = i === 0 ? openK * 40 : 0, oxk = i === 0 ? openK * 30 : 0;
    shape(() => rr(X + 16 - oxk, Y + 14 + i * dh + oy, w - 32 + oxk * 2, dh - 12, 6), mix("#c98f52", NIGHT, dark * 0.6), 6);
    shape(() => rr(X + w / 2 - 30, Y + 14 + i * dh + dh / 2 - 12 + oy, 60, 12, 5), "#6b4a2a", 4);
  }
}

const PANEL73 = { s1: "#8fd3ff", s2: "#ffe27a", s3: "#ffb0bd", s4: "#b8f0cf", s6: "#cfc6ff" };
function frame73(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.globalAlpha = 1; x.globalCompositeOperation = "source-over"; x.setLineDash([]);
  x.clearRect(0, 0, 1080, 1920);
  if (id === "s8") return cta(u);

  const LO = id === "s5" ? sm(-0.2, at("s5", "off") + 0.1, u) : 0;
  page(PAPER);
  const slam = id === "s1" ? 1 : sm(-LEAD, 0.2 - LEAD, u), sgn = IDS.indexOf(id) % 2 ? 1 : -1;
  const z = 1 + 0.03 * cl(u / Math.max(1, d));
  x.save();
  x.translate(CX, 880); x.scale(1 + 0.1 * (1 - slam), 1 + 0.1 * (1 - slam)); x.rotate(sgn * 0.05 * (1 - slam)); x.translate(-CX, -880);
  panelBg(PANEL73[id] || mix("#ffe27a", NIGHT, LO * 0.85));

  let inner = () => {}, over = () => {};
  if (id === "s1") {
    // a key fob on a dresser top; a red ring on its front end on "camera"
    const tR = at("s1", "rental"), tC = at("s1", "camera");
    const FX = 520, FY = 820, FS = 1.5;
    const [px, py] = kPt(FX, FY, FS, K_PIN);
    inner = () => {
      shape(() => rr(PX0 - 20, 960, PW + 40, 400, 6), "#c98f52", 9);
      halftone(PX0, 960, PW, 400, "#8a5a2a", 20, 7, "b", 0.8);
      fob(FX, FY, FS, 1, { spy: true, pin: sm(tC - 0.25, tC, u), rot: -0.08 });
      ring(px, py - 12, 50, sm(tC - 0.1, tC + 0.15, u), RED, u, true);
    };
    over = () => {
      tag("RENTAL DRESSER", 340, 1110, INK, sm(tR - 0.2, tR + 0.05, u), 40);
      burst("CAMERA?", 740, 640, pop(u, tC - 0.05), -0.1, 70);
    };
  }
  if (id === "s2") {
    // a normal remote vs a keychain camera: same shape, one lens at the front
    const tN = at("s2", "normal"), tL = at("s2", "lens"), tF = at("s2", "front");
    const [px, py] = kPt(560, 1010, 1.15, K_PIN);
    inner = () => {
      fob(560, 700, 1.15, 1, {});
      fob(560, 1010, 1.15, 1, { spy: true, pin: sm(tL - 0.2, tL, u) });
      ring(px, py, 44, sm(tF - 0.15, tF + 0.1, u), RED, u, true);
    };
    over = () => {
      tag("NORMAL", 230, 600, GREEN, sm(tN - 0.2, tN + 0.05, u), 40);
      tag("CAMERA", 230, 910, RED, sm(0.2, 0.45, u), 40);
      tag("LENS", 820, 1120, RED, sm(tL - 0.15, tL + 0.1, u), 44);
    };
  }
  if (id === "s3") {
    // on a shelf, front end turned toward the bed; sight line on "bed"; ODD! on "odd"
    const tSh = at("s3", "shelf"), tT = at("s3", "toward"), tB = at("s3", "bed"), tO = at("s3", "odd");
    const FX = 720, FY = 700, FS = 0.7;
    const turn = sm(tT - 0.3, tT + 0.2, u);
    const [px, py] = kPt(FX, FY, FS, K_PIN, turn > 0.5);
    inner = () => {
      floor(1130);
      bed(300, 1020, 1.35, 1, VIOLET);
      shape(() => rr(560, 740, 330, 26, 4), "#b0732f", 7);
      ink(8); x.beginPath(); x.moveTo(600, 766); x.lineTo(620, 810); x.moveTo(850, 766); x.lineTo(830, 810); x.stroke();
      fob(FX, FY, FS, 1, { spy: true, pin: 1, flip: turn > 0.5, rot: (turn > 0.5 ? 1 - turn : turn) * 0.9 - 0.1 });
      const kb = sm(tB - 0.2, tB + 0.2, u);
      sight(px, py, lerp(px, 300, kb), lerp(py, 960, kb), kb > 0 ? 1 : 0, RED);
    };
    over = () => {
      tag("ON A SHELF", 720, 600, INK, sm(tSh - 0.2, tSh + 0.05, u), 40);
      tag("TOWARD THE BED", 330, 1120, RED, sm(tB - 0.15, tB + 0.1, u), 40);
      burst("ODD!", 380, 720, pop(u, tO - 0.1), -0.1, 80);
    };
  }
  if (id === "s4") {
    // close on the front end: magnifier; the tiny hole on "hole", the small light on "light"
    const tFr = at("s4", "front"), tH = at("s4", "hole"), tL = at("s4", "light");
    const FX = 300, FY = 860, FS = 2.6;
    const [px, py] = kPt(FX, FY, FS, K_PIN), [lx, ly] = kPt(FX, FY, FS, K_LED);
    const led = u > tL - 0.1 ? (Math.sin(u * 14) > 0 ? 1 : 0.6) : 0;
    const M = sm(tFr - 0.2, tH, u);
    inner = () => {
      fob(FX, FY, FS, 1, { spy: true, pin: sm(tH - 0.25, tH, u), led });
      ring(px, py, 48, sm(tH - 0.1, tH + 0.15, u), RED, u, true);
      ring(lx, ly, 40, sm(tL - 0.1, tL + 0.15, u), RED, u);
    };
    over = () => {
      magnifier(lerp(880, px, M), lerp(1100, py, M), 0.7, M * (1 - sm(tL - 0.1, tL + 0.1, u)));
      tag("TINY DARK HOLE", 700, 650, RED, sm(tH - 0.15, tH + 0.1, u), 42);
      tag("SMALL LIGHT", 700, 1110, RED, sm(tL - 0.15, tL + 0.1, u), 42);
    };
  }
  if (id === "s5") {
    // lights off, a phone torch sweeps the dresser top and stops on the key; a steady glint
    const tP = at("s5", "phone"), tSw = at("s5", "sweep"), tS = at("s5", "steady"), tW = at("s5", "warning");
    const FX = 520, FY = 760, FS = 1.1;
    const [px, py] = kPt(FX, FY, FS, K_PIN);
    const K = back(tSw - 0.3, tSw, u), on = sm(tSw - 0.1, tSw + 0.1, u);
    const sw = sm(tSw, tP + 0.6, u), Tx = lerp(150, px, sw), Ty = lerp(820, py, sw);
    const hx = 820, hy = 1080 + 260 * (1 - cl(K));
    const G = sm(tS - 0.25, tS, u);
    inner = () => {
      shape(() => rr(PX0 - 20, 900, PW + 40, 400, 6), mix("#c98f52", NIGHT, LO * 0.7), 9);
      fob(FX, FY, FS, 1, { spy: true, pin: 1, dark: LO > 0.5 });
      if (K > 0) hand(hx, hy, 1, -0.25);
      phone(hx - 10, hy - 70, 0.42, cl(K), -0.35, on);
      beamTo(hx - 40, hy - 130, Tx, Ty, 80, on * (0.85 + 0.15 * Math.sin(u * 7)));
      glint(px, py, G, u, 1.0);
    };
    over = () => {
      tag("LIGHTS OFF", 300, 640, GREEN, sm(0, 0.2, u) * (1 - sm(tSw - 0.2, tSw, u)), 46);
      tag("STEADY GLINT", 320, 1110, RED, sm(tS - 0.1, tS + 0.15, u), 42);
      burst("WARNING!", 700, 640, pop(u, tW - 0.15), -0.12, 70);
    };
  }
  if (id === "s6") {
    // don't use it (X) -> into the drawer -> photo (flash) -> message to the host
    const tU = at("s6", "use"), tD = at("s6", "drawer"), tPh = at("s6", "photo"), tH = at("s6", "host");
    const open = sm(tD - 0.5, tD - 0.1, u) * (1 - sm(tD + 0.3, tD + 0.6, u));
    const drop = sm(tD - 0.35, tD + 0.1, u);
    const PH = sm(tPh - 0.4, tPh - 0.1, u), SN = flash(u, tPh + 0.1);
    const BL = sm(tH - 0.6, tH - 0.2, u);
    inner = () => {
      if (BL < 1) {
        x.save(); x.globalAlpha *= 1 - BL; x.translate(-400 * BL, 0);
        dresser(230, 820, 560, 380, 0, open);
        if (drop < 1) fob(lerp(510, 510, drop), lerp(740, 880, drop), 0.9 * (1 - 0.4 * drop), 1 - drop, { spy: true, pin: 1 });
        if (PH > 0) phone(780, 960, 0.75, PH, 0, 0, SN);
        if (SN > 0) { x.save(); x.globalAlpha *= SN * 0.7; x.fillStyle = WHITE; x.fillRect(PX0, 400, PW, 900); x.restore(); }
        x.restore();
      }
      if (BL > 0) { x.save(); x.globalAlpha *= BL; x.translate(400 * (1 - BL), 0); phone(CX, 880, 1.6, 1, 0, 0, 0, sm(tH - 0.2, tH + 0.4, u)); x.restore(); }
    };
    over = () => {
      stamp("x", 740, 700, back(tU - 0.1, tU + 0.15, u) * 0.7 * (1 - sm(tD - 0.6, tD - 0.4, u)), sm(tU - 0.15, tU, u) * (1 - sm(tD - 0.6, tD - 0.4, u)), RED);
      tag("IN A DRAWER", 300, 660, GREEN, sm(tD - 0.15, tD + 0.1, u) * (1 - BL), 42);
      tag("PHOTO", 780, 1150, GREEN, PH * (1 - BL), 44);
      tag("TELL THE HOST", CX, 660, GREEN, sm(tH - 0.2, tH + 0.05, u), 44);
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

  if (id === "s1") words(["A CAR KEY", "THAT FILMS"], RED, 375, -1, 1, 150, flash(u, at("s1", "camera")));
  if (id === "s2") words(["LOOKS LIKE", "A REMOTE"], RED, 375, 0.0, 1, 150, flash(u, at("s2", "lens")) * 0.6);
  if (id === "s3") words(["POINTED AT", "THE BED?"], RED, 375, 0.0, 1, 150, flash(u, at("s3", "odd")) * 0.6);
  if (id === "s4") words(["CHECK THE", "FRONT END"], GREEN, 375, 0.0, 1, 150, flash(u, at("s4", "hole")) * 0.6);
  if (id === "s5") words(["LIGHTS OFF.", "TORCH ON."], GREEN, 375, 0.0, 1, 140, flash(u, at("s5", "glint")) * 0.6);
  if (id === "s6") words(["DRAWER. PHOTO.", "THEN THE HOST"], VIOLET, 375, 0.0, 1, 130, Math.max(flash(u, at("s6", "photo")), flash(u, at("s6", "host"))) * 0.6);
  if (id === "s7") {
    words(["KEY AT THE BED?"], ORANGE, 780, 0.0, 1, 140, flash(u, at("s7", "bed")));
    words(["CHECK IT"], ORANGE, 970, at("s7", "check") - 0.05, 1, 150, flash(u, at("s7", "it")));
  }
}

// ===================== cabin-cam (74) =====================
// view from the back seat: windshield, rear-view mirror, dashcam under it. o.inLens (0-1) shows the cabin lens
// on the dashcam's back face (pointing at the viewer); o.led lights its small LED.
const D_LENS = [0, 118];
function cabinView(X, Y, s, a = 1, o = {}) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.scale(s, s);
  // windshield + road
  shape(() => { x.beginPath(); x.moveTo(-420, -60); x.lineTo(420, -60); x.lineTo(470, 300); x.lineTo(-470, 300); x.closePath(); }, "#9fdcff", 10);
  halftone(-470, -60, 940, 360, "#5fb0e0", 20, 6, "b", 0.6);
  shape(() => { x.beginPath(); x.moveTo(-40, 120); x.lineTo(40, 120); x.lineTo(220, 300); x.lineTo(-220, 300); x.closePath(); }, "#5a5e78", 7);
  ink(8); x.setLineDash([24, 22]); x.beginPath(); x.moveTo(0, 130); x.lineTo(0, 300); x.stroke(); x.setLineDash([]);
  // dashboard
  shape(() => { x.beginPath(); x.moveTo(-500, 300); x.lineTo(500, 300); x.lineTo(500, 420); x.lineTo(-500, 420); x.closePath(); }, "#2a2a35", 10);
  // mirror on its stem
  ink(14); x.beginPath(); x.moveTo(0, -60); x.lineTo(0, 0); x.stroke();
  shape(() => rr(-160, 0, 320, 80, 30), "#3a3a48", 9);
  shape(() => rr(-140, 12, 280, 56, 22), "#c9e6f5", 6);
  // dashcam hanging under the mirror
  shape(() => rr(-70, 84, 140, 70, 14), "#1c1d2a", 8);
  shade(() => rr(-70, 84, 140, 70, 14), [-70, 84, 140, 70], WHITE, 0.12, 10, 3);
  if ((o.inLens || 0) > 0) { x.save(); x.globalAlpha *= cl(o.inLens * 2); shape(() => circ(...D_LENS, 18), "#05050a", 4); circ(D_LENS[0] - 5, D_LENS[1] - 5, 5); x.fillStyle = "#7fa0ff"; x.fill(); x.restore(); }
  const L = o.led || 0;
  shape(() => circ(48, 100, 6), mix("#3a3a48", "#ff3040", L), 3);
  // seat backs (front seats) at the bottom
  for (const sx of [-290, 290]) shape(() => rr(sx - 150, 380, 300, 260, 60), "#6c55ff", 10);
  x.restore();
}
const cPt = (X, Y, s, P) => [X + P[0] * s, Y + P[1] * s];
// car from the side, facing right. origin = car centre on the ground line. o.taxi adds a roof sign.
// heads: [[dx, colour], ...] seen through the windows.
const CAM_SIDE = [95, -205];
function carSide(X, Y, s, a = 1, o = {}) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.scale(s, s);
  const body = () => { x.beginPath(); x.moveTo(-380, -40); x.lineTo(-370, -140); x.lineTo(-240, -150); x.lineTo(-150, -260); x.lineTo(120, -260); x.lineTo(230, -150); x.lineTo(370, -130); x.lineTo(390, -40); x.closePath(); };
  x.save(); x.translate(10, 10); body(); x.fillStyle = INK; x.fill(); x.restore();
  shape(body, o.taxi ? YELLOW : (o.color || "#e8202a"), 10);
  shade(body, [-390, -260, 780, 220], INK, 0.2, 14, 5, "b");
  const win = () => { x.beginPath(); x.moveTo(-220, -150); x.lineTo(-140, -240); x.lineTo(110, -240); x.lineTo(200, -150); x.closePath(); };
  shape(win, "#cfeeff", 8);
  x.save(); win(); x.clip();
  for (const [dx, c] of o.heads || []) { shape(() => circ(dx, -185, 32), SKIN, 6); shape(() => rr(dx - 45, -160, 90, 60, 20), c, 6); }
  x.restore();
  ink(8); x.beginPath(); x.moveTo(-20, -240); x.lineTo(-20, -150); x.stroke();
  if (o.taxi) { shape(() => rr(-60, -305, 120, 45, 8), YELLOW, 7); x.save(); x.font = FONT(30); x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = INK; x.fillText("TAXI", 0, -282); x.restore(); }
  for (const wx of [-230, 240]) { shape(() => circ(wx, -30, 62), "#2a2a35", 9); shape(() => circ(wx, -30, 26), "#c9cbd6", 6); }
  if (o.cam) shape(() => rr(CAM_SIDE[0] - 16, CAM_SIDE[1] - 12, 32, 24, 5), "#1c1d2a", 5);
  x.restore();
}
function cone(x0, y0, dir, len, half, a, color) {
  if (a <= 0) return;
  const p1 = [x0 + Math.cos(dir - half) * len, y0 + Math.sin(dir - half) * len], p2 = [x0 + Math.cos(dir + half) * len, y0 + Math.sin(dir + half) * len];
  const path = () => { x.beginPath(); x.moveTo(x0, y0); x.lineTo(...p1); x.lineTo(...p2); x.closePath(); };
  x.save(); x.globalAlpha *= 0.45 * a; path(); x.fillStyle = color; x.fill(); x.restore();
  x.save(); x.globalAlpha *= 0.9 * a; ink(5); x.setLineDash([22, 14]); path(); x.stroke(); x.restore();
}
function bubble(txt, X, Y, k, color = WHITE) {
  if (k <= 0.01) return;
  x.save(); x.translate(X, Y); x.scale(k, k);
  x.font = FONT(56); const w = x.measureText(txt).width + 60;
  const b = () => { rr(-w / 2, -50, w, 100, 40); x.moveTo(-20, 48); x.lineTo(-50, 100); x.lineTo(10, 48); };
  shape(() => { x.beginPath(); rr(-w / 2, -50, w, 100, 40); }, color, 8);
  shape(() => { x.beginPath(); x.moveTo(-30, 46); x.lineTo(-60, 100); x.lineTo(10, 46); x.closePath(); }, color, 8);
  x.fillStyle = color; x.fillRect(-34, 38, 40, 14);
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = INK; x.fillText(txt, 0, 4);
  x.restore();
}

const PANEL74 = { s1: "#8fd3ff", s2: "#ffe27a", s3: "#ffb0bd", s4: "#b8f0cf", s5: "#ffd9a8", s6: "#cfc6ff" };
function frame(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.globalAlpha = 1; x.globalCompositeOperation = "source-over"; x.setLineDash([]);
  x.clearRect(0, 0, 1080, 1920);
  if (id === "s8") return cta(u);

  page(PAPER);
  const slam = id === "s1" ? 1 : sm(-LEAD, 0.2 - LEAD, u), sgn = IDS.indexOf(id) % 2 ? 1 : -1;
  const z = 1 + 0.03 * cl(u / Math.max(1, d));
  x.save();
  x.translate(CX, 880); x.scale(1 + 0.1 * (1 - slam), 1 + 0.1 * (1 - slam)); x.rotate(sgn * 0.05 * (1 - slam)); x.translate(-CX, -880);
  panelBg(PANEL74[id] || "#ffe27a");

  let inner = () => {}, over = () => {};
  if (id === "s1") {
    // from the back seat: the dashcam under the mirror; its second lens appears on "second", ring on "inside"
    const tS = at("s1", "second"), tI = at("s1", "inside");
    const VX = CX, VY = 620, VS = 1.0;
    const [lx, ly] = cPt(VX, VY, VS, D_LENS);
    inner = () => {
      cabinView(VX, VY, VS, 1, { inLens: 0.35 + 0.65 * sm(tS - 0.2, tS, u), led: u > tI ? 1 : 0 });
      ring(lx, ly, 50, sm(tS - 0.1, tS + 0.15, u), RED, u, true);
      glint(lx, ly, sm(tI - 0.15, tI, u), u, 0.9);
    };
    over = () => {
      tag("2ND LENS", lx + 240, ly + 10, RED, sm(tS - 0.15, tS + 0.1, u), 44);
      burst("INSIDE!", 700, 1100, pop(u, tI - 0.05), -0.1, 70);
    };
  }
  if (id === "s2") {
    // the car from the side: a green cone to the road, then a red cone back over the seats
    const tR = at("s2", "road"), tSe = at("s2", "seats");
    const CXs = CX - 20, CYs = 1000, CS = 1.1;
    const [cx, cy] = cPt(CXs, CYs, CS, CAM_SIDE);
    inner = () => {
      floor(1000 + 10);
      cone(cx, cy, 0.12, 420, 0.22, sm(tR - 0.3, tR, u), GREEN);
      carSide(CXs, CYs, CS, 1, { cam: true, heads: [[-160, GREEN], [40, ORANGE]] });
      cone(cx, cy, Math.PI - 0.05, 360, 0.25, sm(tSe - 0.3, tSe, u), RED);
    };
    over = () => {
      tag("ROAD", 820, 660, GREEN, sm(tR - 0.15, tR + 0.1, u), 46);
      tag("SEATS", 230, 660, RED, sm(tSe - 0.15, tSe + 0.1, u), 46);
    };
  }
  if (id === "s3") {
    // a rental car, then a ride: nobody says a word
    const tRe = at("s3", "rental"), tRi = at("s3", "ride"), tN = at("s3", "nobody");
    const swap = sm(tRi - 0.3, tRi, u);
    inner = () => {
      floor(1010);
      carSide(CX - 20, 1000, 1.1, 1 - swap, { cam: true, color: "#4b5cc4" });
      carSide(CX - 20, 1000, 1.1, swap, { cam: true, color: "#17b866", heads: [[-160, ORANGE], [40, VIOLET]] });
    };
    over = () => {
      tag("RENTAL", 260, 640, INK, sm(tRe - 0.15, tRe + 0.1, u) * (1 - swap), 46);
      tag("RIDE", 260, 640, INK, swap, 46);
      bubble("...", 700, 650, back(tN - 0.1, tN + 0.2, u));
      stamp("x", 800, 640, back(tN + 0.2, tN + 0.45, u) * 0.5, sm(tN + 0.1, tN + 0.2, u), RED);
    };
  }
  if (id === "s4") {
    // close on mirror + dashcam; magnifier sweeps the mirror then the dashcam; ring on "lens", red arrow back at you on "back"
    const tD = at("s4", "dashcam"), tM = at("s4", "mirror"), tL = at("s4", "lens"), tB = at("s4", "back");
    const VX = CX, VY = 560, VS = 1.55;
    const [lx, ly] = cPt(VX, VY, VS, D_LENS), [mx, my] = cPt(VX, VY, VS, [0, 40]);
    const p1 = sm(tD - 0.3, tD, u), p2 = sm(tM - 0.2, tM + 0.1, u), p3 = sm(tL - 0.3, tL, u);
    const MX = lerp(lerp(lerp(900, lx, p1), mx + 160, p2), lx, p3), MY = lerp(lerp(lerp(1150, ly, p1), my, p2), ly, p3);
    inner = () => {
      cabinView(VX, VY, VS, 1, { inLens: 1, led: 0 });
      ring(lx, ly, 60, sm(tL - 0.1, tL + 0.15, u), RED, u, true);
    };
    over = () => {
      magnifier(MX, MY, 0.6, sm(0, 0.2, u) * (1 - sm(tB - 0.1, tB + 0.1, u)));
      arrow(lx, ly + 90, lx, 1150, sm(tB - 0.15, tB + 0.2, u), RED);
      tag("POINTING BACK?", 700, 1130, RED, sm(tB - 0.15, tB + 0.1, u), 40);
    };
  }
  if (id === "s5") {
    // a message to the rental company: "Does it record inside?" then "How do I turn it off?"
    const tA = at("s5", "ask"), tR = at("s5", "records"), tO = at("s5", "off");
    inner = () => {
      phone(CX, 880, 1.6, back(tA - 0.3, tA, u), 0, 0, 0, sm(tA, tO + 0.3, u));
    };
    over = () => {
      tag("RENTAL COMPANY", CX, 640, VIOLET, sm(tA - 0.2, tA + 0.05, u), 42);
      bubble("RECORDS INSIDE?", 330, 820, back(tR - 0.1, tR + 0.2, u), GREEN);
      bubble("HOW TO TURN OFF?", 690, 1080, back(tO - 0.1, tO + 0.2, u), GREEN);
    };
  }
  if (id === "s6") {
    // a taxi; the passenger asks, the driver answers with a tick
    const tT = at("s6", "taxi"), tA = at("s6", "ask"), tD = at("s6", "driver");
    inner = () => {
      floor(1010);
      carSide(CX - 20, 1000, 1.1, back(-0.2, 0.2, u), { taxi: true, cam: true, heads: [[-160, GREEN], [40, INK]] });
    };
    over = () => {
      tag("TAXI", 240, 640, INK, sm(tT - 0.15, tT + 0.1, u), 46);
      bubble("CAMERA INSIDE?", 420, 720, back(tA - 0.1, tA + 0.2, u));
      stamp("v", 800, 700, back(tD + 0.2, tD + 0.45, u) * 0.5, sm(tD + 0.1, tD + 0.2, u), GREEN);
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

  if (id === "s1") words(["A DASHCAM", "FACING YOU"], RED, 375, -1, 1, 150, flash(u, at("s1", "inside")));
  if (id === "s2") words(["ONE LENS OUT.", "ONE LENS IN."], RED, 375, 0.0, 1, 140, flash(u, at("s2", "seats")) * 0.6);
  if (id === "s3") words(["NOBODY", "TELLS YOU"], RED, 375, 0.0, 1, 150, flash(u, at("s3", "nobody")) * 0.6);
  if (id === "s4") words(["LENS POINTING", "AT YOU?"], GREEN, 375, 0.0, 1, 140, flash(u, at("s4", "lens")) * 0.6);
  if (id === "s5") words(["ASK THE", "COMPANY"], GREEN, 375, 0.0, 1, 150, flash(u, at("s5", "ask")) * 0.6);
  if (id === "s6") words(["JUST ASK", "THE DRIVER"], VIOLET, 375, 0.0, 1, 150, flash(u, at("s6", "driver")) * 0.6);
  if (id === "s7") {
    words(["LOOK BACK"], ORANGE, 780, 0.0, 1, 150, flash(u, at("s7", "back")));
    words(["AT THE LENS"], ORANGE, 970, at("s7", "lens") - 0.15, 1, 150, flash(u, at("s7", "lens")));
  }
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["cabin-cam-comic"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
