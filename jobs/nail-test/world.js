// knee-height (Hidden Cam 52), built from look-up (51) - COMIC ART style: cream page, one panel per line,
// flat bold colours, halftone shading, onomatopoeia bursts. Story: people check shelves and the TV and skip knee height.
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
const INK = "#111111", PAPER = "#fbf1d8", NIGHT = "#161a3d";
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
// local coords inside the panel: panel top ~505, ceiling line at CEIL, floor at 1130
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
  shape(() => rr(PX0 - 10, Y - 26, PW + 20, 26, 2), mix("#ffffff", NIGHT, dark * 0.6), 7); // skirting board
}
// smoke detector on the ceiling: origin = centre of its mount on the ceiling; the dome hangs below. pin = tiny lens at its bottom.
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
  circ(-62, 22, 6); x.fillStyle = o.led || RED; x.fill();
  if ((o.pin || 0) > 0) { x.save(); x.globalAlpha *= cl(o.pin * 2); shape(() => circ(0, DET_PIN - 8, 9), INK, 2); circ(0, DET_PIN - 8, 4.5); x.fillStyle = o.lensC || RED; x.fill(); x.restore(); }
  x.restore();
}
const detPin = (X, Y, s) => [X, Y + (DET_PIN - 8) * s];
// wall air conditioner: origin = top-left of the unit
function acUnit(X, Y, s, a = 1, o = {}) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.scale(s, s);
  x.save(); x.translate(8, 9); rr(0, 0, 230, 90, 18); x.fillStyle = INK; x.fill(); x.restore();
  shape(() => rr(0, 0, 230, 90, 18), o.dark ? "#a9abb8" : "#f2f2f6", 9);
  shade(() => rr(0, 0, 230, 90, 18), [0, 0, 230, 90], INK, 0.22, 12, 4);
  ink(6); for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(26, 58 + i * 10); x.lineTo(204, 58 + i * 10); x.stroke(); }
  circ(200, 24, 5); x.fillStyle = GREEN; x.fill();
  x.restore();
}
// a small round corner marker (the ceiling corner, where a pinhole could be)
function cornerMark(X, Y, a, color = GREEN, u = 0) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; ink(14); x.beginPath(); x.moveTo(X, Y + 110); x.lineTo(X, Y); x.lineTo(X + 110, Y); x.stroke();
  x.strokeStyle = color; x.lineWidth = 8; x.stroke(); x.restore();
}
function ring(X, Y, r, a, color, u, dash = false) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.strokeStyle = color; x.lineWidth = 9; if (dash) x.setLineDash([16, 12]);
  circ(X, Y, r * (0.6 + 0.4 * cl(a)) + 6 * Math.sin(u * 9)); x.stroke(); x.restore();
}
function bed(X, Y, s, a, c) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.scale(s, s);
  ink(10); x.beginPath(); x.moveTo(-110, 50); x.lineTo(-110, 80); x.moveTo(110, 50); x.lineTo(110, 80); x.stroke();
  shape(() => rr(-130, -110, 26, 190, 8), "#b0732f", 8);
  shape(() => rr(-110, -10, 220, 60, 12), c, 9); shade(() => rr(-110, -10, 220, 60, 12), [-110, -10, 220, 60]);
  shape(() => rr(-104, -58, 64, 48, 14), WHITE, 9);
  x.restore();
}
function tv(X, Y, s, a = 1) { // origin = centre of the screen
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.scale(s, s);
  shape(() => rr(-110, -70, 220, 140, 10), "#2a2a35", 9);
  shape(() => rr(-96, -58, 192, 116, 6), "#5b7bd6", 5); shade(() => rr(-96, -58, 192, 116, 6), [-96, -58, 192, 116], INK, 0.3, 14, 5);
  ink(9); x.beginPath(); x.moveTo(0, 70); x.lineTo(0, 100); x.moveTo(-50, 100); x.lineTo(50, 100); x.stroke();
  x.restore();
}
function lamp(X, Y, s, a = 1) { // origin = centre of the shade
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.scale(s, s);
  ink(9); x.beginPath(); x.moveTo(0, 40); x.lineTo(0, 150); x.stroke();
  shape(() => rr(-45, 140, 90, 20, 6), "#8a5a2a", 7);
  const sh = () => { x.beginPath(); x.moveTo(-40, -50); x.lineTo(40, -50); x.lineTo(70, 40); x.lineTo(-70, 40); x.closePath(); };
  shape(sh, YELLOW, 9); shade(sh, [-70, -50, 140, 90], INK, 0.25, 12, 4);
  x.restore();
}
function clock(X, Y, s, a = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.scale(s, s);
  shape(() => circ(0, 0, 66), WHITE, 10);
  ink(8); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -40); x.moveTo(0, 0); x.lineTo(28, 10); x.stroke();
  for (let i = 0; i < 12; i++) { const an = (i / 12) * TAU; x.beginPath(); x.moveTo(Math.cos(an) * 52, Math.sin(an) * 52); x.lineTo(Math.cos(an) * 58, Math.sin(an) * 58); x.stroke(); }
  x.restore();
}
// a guest standing, origin = floor between the feet. look 0 = straight ahead, 1 = head tilted up
function guest(X, Y, s, a = 1, look = 0, shirt = GREEN, arm = 0) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.scale(s, s);
  const limb = (pts, c, w = 40) => { ink(w + 14); x.beginPath(); pts.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py))); x.stroke(); x.strokeStyle = c; x.lineWidth = w; x.stroke(); };
  limb([[-24, -10], [-20, -190]], "#2c3e8f"); limb([[24, -10], [20, -190]], "#2c3e8f");
  shape(() => rr(-46, -14, 50, 22, 9), INK, 4); shape(() => rr(4, -14, 56, 22, 9), INK, 4);
  shape(() => rr(-58, -420, 116, 250, 44), shirt, 9);
  shade(() => rr(-58, -420, 116, 250, 44), [-58, -420, 116, 250], INK, 0.3, 14, 6);
  if (arm > 0) { limb([[30, -390], [lerp(80, 110, arm), lerp(-300, -470, arm)], [lerp(150, 170, arm), lerp(-320, -560, arm)]], shirt, 26); shape(() => circ(lerp(158, 176, arm), lerp(-322, -574, arm), 20), "#f2c59b", 6); }
  else limb([[30, -390], [48, -280], [44, -200]], shirt, 26);
  x.save(); x.translate(0, -470); x.rotate(-0.45 * look);
  shape(() => circ(0, 0, 62), "#f2c59b", 9);
  shape(() => circ(34, -6 - 14 * look, 10), INK, 2);
  shape(() => { x.beginPath(); x.arc(0, -4, 64, Math.PI * 1.02, Math.PI * 1.85); x.closePath(); }, "#4a2c1a", 7);
  x.restore();
  x.restore();
}
const eyeOf = (X, Y, s, look) => { const an = -0.45 * look, ex = 34, ey = -6 - 14 * look; return [X + s * (ex * Math.cos(an) - ey * Math.sin(an)), Y + s * (-470 + ex * Math.sin(an) + ey * Math.cos(an))]; };
function sight(x0, y0, x1, y1, a, color) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.strokeStyle = color; x.lineWidth = 7; x.setLineDash([18, 14]); x.lineCap = "round";
  x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke(); x.restore();
}
function phone(X, Y, s, a, rot = 0, lamp = 0, snap = 0) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.rotate(rot); x.scale(s, s);
  shape(() => rr(-80, -150, 160, 300, 28), "#2a2a35", 9);
  shape(() => rr(-62, -118, 124, 236, 14), mix(VIOLET, WHITE, snap), 5);
  shade(() => rr(-62, -118, 124, 236, 14), [-62, -118, 124, 236], INK, 0.3 * (1 - snap), 14, 6);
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
function hand(X, Y, a, rot = 0, sleeve = GREEN) { // an arm reaching in from below, hand at X,Y
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.rotate(rot);
  ink(46); x.beginPath(); x.moveTo(0, 360); x.lineTo(0, 30); x.stroke(); x.strokeStyle = sleeve; x.lineWidth = 30; x.stroke();
  shape(() => rr(-26, -40, 52, 80, 22), "#f2c59b", 6);
  ink(5); x.beginPath(); x.moveTo(-8, -40); x.lineTo(-8, -10); x.moveTo(8, -40); x.lineTo(8, -10); x.stroke();
  x.restore();
}
function bell(X, Y, s, a = 1, ring = 0) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.scale(s, s);
  shape(() => rr(-150, 0, 300, 40, 10), "#b0732f", 9);
  shape(() => { x.beginPath(); x.ellipse(0, -6, 120, 22, 0, 0, TAU); }, "#d9d9e0", 7);
  const dome = () => { x.beginPath(); x.moveTo(-100, -10); x.bezierCurveTo(-100, -150, 100, -150, 100, -10); x.closePath(); };
  shape(dome, YELLOW, 9); shade(dome, [-100, -130, 200, 120], INK, 0.3, 14, 6);
  shape(() => rr(-10, -160, 20, 40, 6), "#d9d9e0", 6);
  shape(() => circ(0, -168, 16), "#d9d9e0", 6);
  if (ring > 0) { x.save(); x.globalAlpha *= ring; ink(8); for (const sg of [-1, 1]) { x.beginPath(); x.arc(0, -110, 150, sg > 0 ? -0.7 : Math.PI + 0.3, sg > 0 ? -0.3 : Math.PI + 0.7); x.stroke(); x.beginPath(); x.arc(0, -110, 190, sg > 0 ? -0.6 : Math.PI + 0.25, sg > 0 ? -0.25 : Math.PI + 0.6); x.stroke(); } x.restore(); }
  x.restore();
}

// ---------- low props for knee-height (HC 52) ----------
// wall outlet with a USB charger block plugged in. origin = centre of the wall plate. pin = pinhole on the charger face.
const CH_PIN = -6;
function outletCharger(X, Y, s, a = 1, o = {}) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.scale(s, s);
  shape(() => rr(-62, -84, 124, 168, 12), o.dark ? "#a9abb8" : "#f5f5f8", 8);
  x.save(); x.translate(7, 8); rr(-46, -52, 92, 112, 16); x.fillStyle = INK; x.fill(); x.restore();
  shape(() => rr(-46, -52, 92, 112, 16), "#2a2a35", 8);
  shade(() => rr(-46, -52, 92, 112, 16), [-46, -52, 92, 112], WHITE, 0.12, 12, 4);
  shape(() => rr(-18, 36, 36, 12, 4), "#55576a", 4); // usb port
  ink(9); x.beginPath(); x.moveTo(0, 60); x.bezierCurveTo(10, 120, -30, 150, -20, 220); x.stroke();
  if ((o.pin || 0) > 0) { x.save(); x.globalAlpha *= cl(o.pin * 2); shape(() => circ(0, CH_PIN, 9), INK, 2); circ(0, CH_PIN, 4.5); x.fillStyle = o.lensC || RED; x.fill(); x.restore(); }
  x.restore();
}
const chPin = (X, Y, s) => [X, Y + CH_PIN * s];
// power strip on the floor, origin = centre
function powerStrip(X, Y, s, a = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.scale(s, s);
  x.save(); x.translate(7, 8); rr(-170, -30, 340, 60, 16); x.fillStyle = INK; x.fill(); x.restore();
  shape(() => rr(-170, -30, 340, 60, 16), "#f5f5f8", 8);
  for (let i = 0; i < 4; i++) shape(() => rr(-110 + i * 62, -16, 40, 32, 8), "#d9d9e0", 5);
  shape(() => rr(-158, -14, 30, 28, 6), RED, 5);
  x.restore();
}
// small digital clock standing on the floor, origin = centre
function floorClock(X, Y, s, a = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.scale(s, s);
  x.save(); x.translate(7, 8); rr(-95, -60, 190, 120, 18); x.fillStyle = INK; x.fill(); x.restore();
  shape(() => rr(-95, -60, 190, 120, 18), "#2a2a35", 8);
  x.fillStyle = "#ff5a5a";
  for (const dx of [-62, -26, 22, 58]) { x.fillRect(dx - 12, -26, 24, 7); x.fillRect(dx - 12, 18, 24, 7); x.fillRect(dx + 8, -22, 7, 44); }
  circ(0, -10, 5); x.fill(); circ(0, 12, 5); x.fill();
  x.restore();
}
function shelfTV(dark = 0) { // the eye-level things people do check
  shape(() => rr(110, 700, 280, 22, 4), "#b0732f", 8);
  for (let i = 0; i < 5; i++) shape(() => rr(130 + i * 40, 600 + (i % 2) * 14, 32, 100 - (i % 2) * 14, 4), [RED, YELLOW, GREEN, VIOLET, ORANGE][i], 6);
  tv(700, 690, 1.0, 1);
}
// layout of the low wall (local coords): bed left, charger in the outlet, power strip and clock on the floor
const CHG = [560, 1010, 0.9], STRIP = [720, 1100, 0.6], CLK = [870, 1058, 0.75];
const BEDT = [380, 1000];
function lowRoom(o = {}) {
  const dk = o.dark || 0;
  floor(1130, dk);
  if (!o.noBed) bed(250, 1020, 1.4, 1, o.bedC || VIOLET);
  outletCharger(CHG[0], CHG[1], CHG[2], 1, { pin: o.pin || 0, dark: dk > 0.5 });
  powerStrip(STRIP[0], STRIP[1], STRIP[2], 1);
  floorClock(CLK[0], CLK[1], CLK[2], 1);
}
// a guest kneeling on one knee, facing right. origin = floor under the back knee
function kneeler(X, Y, s, a = 1, shirt = GREEN) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.scale(s, s);
  const leg = (pts, c) => { ink(46); x.beginPath(); pts.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py))); x.stroke(); x.strokeStyle = c; x.lineWidth = 30; x.stroke(); };
  leg([[-110, -6], [0, -20], [40, -120]], "#2c3e8f");
  leg([[40, -120], [160, -140], [170, -10]], "#2c3e8f");
  shape(() => rr(140, -24, 70, 26, 10), INK, 4);
  shape(() => rr(-10, -330, 100, 230, 40), shirt, 9);
  shade(() => rr(-10, -330, 100, 230, 40), [-10, -330, 100, 230], INK, 0.3, 14, 6);
  ink(40); x.beginPath(); x.moveTo(60, -300); x.lineTo(150, -230); x.lineTo(220, -220); x.stroke();
  x.strokeStyle = shirt; x.lineWidth = 26; x.stroke();
  shape(() => circ(230, -220, 20), "#f2c59b", 6);
  shape(() => circ(45, -390, 62), "#f2c59b", 9);
  shape(() => circ(78, -396, 10), INK, 2);
  shape(() => { x.beginPath(); x.arc(45, -400, 64, Math.PI * 1.02, Math.PI * 1.85); x.closePath(); }, "#4a2c1a", 7);
  x.restore();
}

// ---------- one frame ----------
const PANEL = { s1: "#8fd3ff", s2: "#ffe27a", s3: "#ffb0bd", s4: "#b8f0cf" };
function frame(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.globalAlpha = 1; x.globalCompositeOperation = "source-over"; x.setLineDash([]);
  x.clearRect(0, 0, 1080, 1920);
  if (id === "s8") return cta(u);

  const LO = id === "s5" ? sm(at("s5", "lights") + 0.05, at("s5", "off") + 0.1, u) : 0;
  const dark = id === "s6" ? 1 : LO;
  page(PAPER);
  const slam = sm(-LEAD, 0.2 - LEAD, u), sgn = IDS.indexOf(id) % 2 ? 1 : -1;
  const z = 1 + 0.03 * cl(u / Math.max(1, d));
  x.save();
  x.translate(CX, 880); x.scale(1 + 0.1 * (1 - slam), 1 + 0.1 * (1 - slam)); x.rotate(sgn * 0.05 * (1 - slam)); x.translate(-CX, -880);
  const bg = PANEL[id] || mix("#ffe27a", NIGHT, dark * 0.85);
  panelBg(bg);

  const [cx0, cy0] = chPin(...CHG);
  let inner = () => {}, over = () => {};
  if (id === "s1") {
    const K = sm(at("s1", "knee") - 0.15, at("s1", "height") + 0.1, u);
    const F = sm(at("s1", "facing") - 0.1, at("s1", "bed") + 0.1, u);
    inner = () => {
      lowRoom({ pin: 1, bedC: F > 0.5 ? RED : VIOLET });
      if (K > 0) { x.save(); x.globalAlpha *= K; x.strokeStyle = RED; x.lineWidth = 7; x.setLineDash([22, 16]); x.beginPath(); x.moveTo(PX0, 1000); x.lineTo(PX0 + PW, 1000); x.stroke(); x.restore(); }
      beamTo(cx0, cy0, BEDT[0], BEDT[1], 90, F, "#ff8a95");
      ring(cx0, cy0, 110, K, RED, u, true);
    };
    over = () => {
      tag("KNEE HEIGHT", 720, 880, RED, K, 46);
      burst("?!", 180, 700, pop(u, at("s1", "never") - 0.05, 1.2), -0.12, 80);
    };
  }
  if (id === "s2") {
    const tS = at("s2", "shelves"), tT = at("s2", "tv"), tF = at("s2", "floor");
    const F = sm(tF - 0.15, tF + 0.1, u);
    inner = () => {
      shelfTV();
      lowRoom({ noBed: true });
      stamp("v", 400, 600, back(tS, tS + 0.25, u) * 0.4, u > tS ? 1 : 0, GREEN);
      stamp("v", 860, 610, back(tT, tT + 0.25, u) * 0.4, u > tT ? 1 : 0, GREEN);
      if (F > 0) { x.save(); x.globalAlpha *= F; x.strokeStyle = RED; x.lineWidth = 9; x.setLineDash([18, 14]); rr(470, 900, 490, 250, 30); x.stroke(); x.restore(); }
    };
    over = () => {
      magnifier(lerp(250, 700, sm(tS, tT, u)), 690, 0.7, sm(0.2, 0.5, u) * (1 - F));
      tag("SKIPPED", 330, 1000, RED, F, 50);
    };
  }
  if (id === "s3") {
    const tC = at("s3", "chargers"), tP = at("s3", "power"), tK = at("s3", "clocks"), tB = at("s3", "point");
    const B = sm(tB - 0.1, tB + 0.2, u);
    const [sx, sy] = [STRIP[0] - 90, STRIP[1] - 10], [kx, ky] = [CLK[0] - 40, CLK[1] - 10];
    inner = () => {
      lowRoom({ pin: 1, bedC: B > 0.5 ? RED : VIOLET });
      ring(cx0, cy0, 100, sm(tC - 0.1, tC + 0.1, u), RED, u);
      ring(STRIP[0], STRIP[1], 130, sm(tP - 0.1, tP + 0.1, u), RED, u);
      ring(CLK[0], CLK[1], 100, sm(tK - 0.1, tK + 0.1, u), RED, u);
      beamTo(cx0, cy0, BEDT[0], BEDT[1], 70, B, "#ff8a95");
      beamTo(sx, sy, BEDT[0], BEDT[1] + 20, 70, B, "#ff8a95");
      beamTo(kx, ky, BEDT[0], BEDT[1] + 10, 70, B, "#ff8a95");
    };
    over = () => {
      tag("CHARGERS", 400, 800, RED, sm(tC - 0.1, tC + 0.15, u), 42);
      tag("POWER STRIPS", 620, 890, RED, sm(tP - 0.1, tP + 0.15, u), 40);
      tag("FLOOR CLOCKS", 770, 800, RED, sm(tK - 0.1, tK + 0.15, u), 40);
      tag("AIMED AT THE BED", 500, 690, RED, B, 42);
    };
  }
  if (id === "s4") {
    const D = back(at("s4", "down") - 0.15, at("s4", "low") + 0.2, u);
    const H = sm(at("s4", "height") - 0.1, at("s4", "outlets") + 0.1, u);
    const KX = 190, KS = 0.62, KY = 1130 - 260 * (1 - cl(D));
    const ex = KX + 78 * KS, ey = KY - 396 * KS;
    inner = () => {
      lowRoom({ noBed: true });
      kneeler(KX, KY, KS, 1, GREEN);
      sight(ex, ey, cx0, cy0, H, GREEN);
      sight(ex, ey, CLK[0] - 60, CLK[1], H, GREEN);
      if (H > 0) { x.save(); x.globalAlpha *= H; x.strokeStyle = GREEN; x.lineWidth = 7; x.setLineDash([22, 16]); x.beginPath(); x.moveTo(PX0, 1010); x.lineTo(PX0 + PW, 1010); x.stroke(); x.restore(); }
    };
    over = () => {
      tag("GET DOWN LOW", 360, 700, GREEN, sm(at("s4", "down") - 0.1, at("s4", "down") + 0.15, u), 46);
      tag("OUTLET HEIGHT", 700, 860, GREEN, H, 44);
    };
  }
  if (id === "s5") {
    // lights off, a hand with the torch sweeps slowly across charger -> strip -> clock
    const K = back(at("s5", "torch") - 0.2, at("s5", "torch") + 0.15, u);
    const on = sm(at("s5", "torch") - 0.05, at("s5", "on") + 0.05, u);
    const sw = sm(at("s5", "sweep") - 0.05, at("s5", "one") + 0.3, u);
    const pts = [[cx0, cy0], [STRIP[0], STRIP[1]], [CLK[0], CLK[1]]];
    const seg = sw * 2, i = Math.min(1, Math.floor(seg)), f = seg - i;
    const T = [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)];
    const hx = 250, hy = 900 + 260 * (1 - cl(K));
    inner = () => {
      lowRoom({ dark: LO, noBed: true });
      if (K > 0) hand(hx, hy, 1, 0.5);
      phone(hx + 30, hy - 40, 0.42, cl(K), 1.0, on);
      beamTo(hx + 90, hy - 70, T[0], T[1], 80, on * (0.85 + 0.15 * Math.sin(u * 7)));
    };
    over = () => {
      tag("LIGHTS OFF", 300, 700, GREEN, sm(at("s5", "off") - 0.05, at("s5", "off") + 0.15, u), 46);
      tag("SLOW SWEEP", 680, 800, GREEN, sm(at("s5", "slowly") - 0.1, at("s5", "slowly") + 0.15, u), 44);
    };
  }
  if (id === "s6") {
    // close on the charger: glint -> hand stops (don't touch) -> phone photo -> reception bell
    const G = sm(at("s6", "glint") - 0.2, at("s6", "glint") + 0.05, u);
    const DT = sm(at("s6", "don't") - 0.15, at("s6", "don't") + 0.1, u);
    const PH6 = sm(at("s6", "take") - 0.15, at("s6", "take") + 0.1, u);
    const SN = flash(u, at("s6", "photo") + 0.15);
    const BL = sm(at("s6", "tell") - 0.15, at("s6", "tell") + 0.12, u);
    const SX = CX - 60, SY = 820, SS = 2.2;
    const [px, py] = chPin(SX, SY, SS);
    inner = () => {
      if (BL < 1) {
        x.save(); x.globalAlpha *= 1 - BL; x.translate(-400 * BL, 0);
        outletCharger(SX, SY, SS, 1, { pin: 1, lensC: GREEN, dark: true });
        beamTo(900, 1180, px, py, 160, 0.6 * (1 - PH6));
        glint(px, py, G, u, 1.3);
        if (DT > 0 && PH6 < 1) hand(px + 230, lerp(1300, py + 160, DT), 1 - PH6, -0.35);
        if (PH6 > 0) phone(px + 280, py + 60, 0.7, PH6, 0, 0, SN);
        if (SN > 0) { x.save(); x.globalAlpha *= SN * 0.7; x.fillStyle = WHITE; x.fillRect(PX0, 400, PW, 900); x.restore(); }
        x.restore();
      }
      if (BL > 0) { x.save(); x.globalAlpha *= BL; x.translate(400 * (1 - BL), 0); bell(CX - 20, 1080, 1.6, 1, flash(u, at("s6", "front") + 0.1)); x.restore(); }
    };
    over = () => {
      burst("GLINT!", 260, 680, pop(u, at("s6", "glint") - 0.1, at("s6", "don't") - at("s6", "glint") - 0.05), -0.12, 80);
      tag("DON'T TOUCH", 300, 1100, RED, DT * (1 - PH6), 44);
      stamp("x", px + 200, py - 170, back(at("s6", "touch") - 0.05, at("s6", "touch") + 0.2, u) * 0.6, DT > 0.5 && PH6 < 0.5 ? 1 : 0, RED);
      tag("TAKE A PHOTO", 330, 1100, GREEN, PH6 * (1 - BL), 44);
      tag("TELL THE FRONT DESK", CX, 700, GREEN, sm(at("s6", "front") - 0.15, at("s6", "front") + 0.1, u), 40);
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
  if (id === "s1") words(["NEVER IGNORE", "KNEE HEIGHT"], RED, 375, 0.0, 1, 140, Math.max(flash(u, 0.05), flash(u, at("s1", "knee"))));
  if (id === "s2") words(["THEY SKIP", "THE FLOOR"], RED, 375, 0.0, 1, 140, flash(u, at("s2", "floor")) * 0.6);
  if (id === "s3") words(["LOW, AND AIMED", "AT THE BED"], RED, 375, 0.0, 1, 130, flash(u, at("s3", "point")) * 0.6);
  if (id === "s4") words(["GET DOWN", "TO OUTLET HEIGHT"], GREEN, 375, 0.0, 1, 130, flash(u, at("s4", "down")) * 0.6);
  if (id === "s5") words(["LIGHTS OFF,", "TORCH ON"], GREEN, 375, 0.0, 1, 135, flash(u, at("s5", "torch")) * 0.6);
  if (id === "s6") words(["DON'T TOUCH.", "TELL THE DESK"], VIOLET, 375, 0.0, 1, 130, Math.max(flash(u, at("s6", "touch")), flash(u, at("s6", "tell"))) * 0.6);
  if (id === "s7") {
    words(["CHECK LOW"], ORANGE, 780, 0.0, 1, 150, flash(u, 0.05));
    words(["LOOK FOR THE GLINT"], ORANGE, 970, at("s7", "look") - 0.05, 1, 130, flash(u, at("s7", "glint")));
  }
}
// ===================== nail-test (HC 53): the mirror fingernail myth =====================
// mirror on the wall, origin = centre of the glass. o.dark, o.cam (dashed camera behind the glass), o.pin (lens dot)
const CAMY = -0.18; // camera spot, as a fraction of the glass height from the centre
function mirror(X, Y, w, h, a = 1, o = {}) {
  if (a <= 0) return;
  const dk = o.dark || 0;
  x.save(); x.globalAlpha *= a; x.translate(X, Y);
  x.save(); x.translate(9, 10); rr(-w / 2 - 22, -h / 2 - 22, w + 44, h + 44, 12); x.fillStyle = INK; x.fill(); x.restore();
  shape(() => rr(-w / 2 - 22, -h / 2 - 22, w + 44, h + 44, 12), mix("#d9a93f", NIGHT, dk * 0.6), 9);
  shape(() => rr(-w / 2, -h / 2, w, h, 4), mix("#cdeeff", NIGHT, dk * 0.85), 7);
  shade(() => rr(-w / 2, -h / 2, w, h, 4), [-w / 2, -h / 2, w, h], INK, 0.18, 14, 5);
  x.save(); rr(-w / 2, -h / 2, w, h, 4); x.clip(); x.globalAlpha *= 0.7 * (1 - dk);
  x.strokeStyle = WHITE; x.lineCap = "round";
  x.lineWidth = w * 0.08; x.beginPath(); x.moveTo(-w * 0.3, h * 0.2); x.lineTo(w * 0.05, -h * 0.25); x.stroke();
  x.lineWidth = w * 0.04; x.beginPath(); x.moveTo(-w * 0.1, h * 0.3); x.lineTo(w * 0.25, -h * 0.15); x.stroke();
  x.restore();
  const cy = h * CAMY;
  if ((o.cam || 0) > 0) {
    x.save(); x.globalAlpha *= cl(o.cam); x.strokeStyle = o.camC || RED; x.lineWidth = 6; x.setLineDash([12, 9]);
    rr(-w * 0.17, cy - w * 0.11, w * 0.34, w * 0.22, 8); x.stroke(); circ(0, cy, w * 0.07); x.stroke(); x.restore();
  }
  if ((o.pin || 0) > 0) { x.save(); x.globalAlpha *= cl(o.pin * 2); shape(() => circ(0, cy, 8), INK, 2); circ(0, cy, 4); x.fillStyle = o.lensC || RED; x.fill(); x.restore(); }
  x.restore();
}
const mirCam = (X, Y, h) => [X, Y + h * CAMY];
// side-view inset: a fingertip on the glass and its reflection, with the gap between them
function nailInset(X, Y, s, a, gap, gapA) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.scale(s, s);
  x.save(); x.translate(8, 9); circ(0, 0, 135); x.fillStyle = INK; x.fill(); x.restore();
  shape(() => circ(0, 0, 135), WHITE, 9);
  x.save(); circ(0, 0, 130); x.clip();
  x.fillStyle = "#cdeeff"; x.fillRect(-140, -140, 140, 280);
  ink(10); x.strokeStyle = "#4a7fb5"; x.beginPath(); x.moveTo(0, -140); x.lineTo(0, 140); x.stroke();
  const fin = (sg, al) => {
    x.save(); x.globalAlpha *= al; x.scale(sg, 1); x.translate(gap / 2, 0);
    shape(() => rr(0, -26, 170, 52, 26), "#f2c59b", 7);
    shape(() => rr(4, -20, 40, 30, 12), "#ffe3e3", 5);
    x.restore();
  };
  fin(1, 1); fin(-1, 0.45);
  if (gapA > 0) { x.save(); x.globalAlpha *= gapA; ink(6); x.strokeStyle = RED; x.beginPath(); x.moveTo(-gap / 2 - 20, 50); x.lineTo(gap / 2 + 20, 50); x.stroke(); x.restore(); }
  x.restore();
  x.restore();
}
// close-up head in profile facing right, hands cupped around the eye toward the glass at gx
function cupHead(X, Y, s, a, cup, gx) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.scale(s, s);
  shape(() => rr(-90, 80, 150, 200, 50), GREEN, 9);
  shape(() => circ(0, 0, 95), "#f2c59b", 9);
  shape(() => { x.beginPath(); x.arc(-10, -8, 98, Math.PI * 0.95, Math.PI * 1.75); x.closePath(); }, "#4a2c1a", 7);
  shape(() => circ(58, -14, 11), INK, 2);
  if (cup > 0) {
    const L = (gx - X) / s - 60, k = cl(cup);
    x.save(); x.globalAlpha *= k;
    x.save(); x.globalAlpha *= 0.55; x.fillStyle = INK; x.beginPath(); x.moveTo(60, -50); x.lineTo(60 + L, -70); x.lineTo(60 + L, 40); x.lineTo(60, 20); x.closePath(); x.fill(); x.restore();
    shape(() => rr(40, -92, L + 30, 40, 18), "#f2c59b", 7);
    shape(() => rr(40, 26, L + 30, 40, 18), "#f2c59b", 7);
    x.restore();
  }
  x.restore();
}

const PANEL2 = { s1: "#8fd3ff", s2: "#ffe27a", s3: "#ffb0bd", s7: "#ffe27a" };
// s1 room: bed left, mirror on the wall facing it
const RM = [720, 790, 240, 330];
// s2-s6 close mirror
const CM = [560, 830, 440, 520];
function frame2(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.globalAlpha = 1; x.globalCompositeOperation = "source-over"; x.setLineDash([]);
  x.clearRect(0, 0, 1080, 1920);
  if (id === "s8") return cta(u);

  const LO = id === "s4" ? sm(at("s4", "lights") - 0.1, at("s4", "lights") + 0.25, u) : 0;
  const dark = id === "s5" || id === "s6" ? 1 : LO;
  page(PAPER);
  const slam = sm(-LEAD, 0.2 - LEAD, u), sgn = IDS.indexOf(id) % 2 ? 1 : -1;
  const z = 1 + 0.03 * cl(u / Math.max(1, d));
  x.save();
  x.translate(CX, 880); x.scale(1 + 0.1 * (1 - slam), 1 + 0.1 * (1 - slam)); x.rotate(sgn * 0.05 * (1 - slam)); x.translate(-CX, -880);
  panelBg(PANEL2[id] || mix("#b8f0cf", NIGHT, dark * 0.85));

  const [mx, my] = mirCam(CM[0], CM[1], CM[3]);
  let inner = () => {}, over = () => {};
  if (id === "s1") {
    const N = sm(at("s1", "fingernail") - 0.2, at("s1", "fingernail") + 0.2, u);
    const F = sm(at("s1", "find") - 0.15, at("s1", "cameras") + 0.1, u);
    const [rx, ry] = mirCam(RM[0], RM[1], RM[3]);
    inner = () => {
      floor(1130);
      bed(250, 1020, 1.4, 1, F > 0.5 ? RED : VIOLET);
      mirror(RM[0], RM[1], RM[2], RM[3], 1, { cam: F, pin: F });
      beamTo(rx, ry, 330, 1000, 80, F, "#ff8a95");
      if (N > 0) hand(RM[0] + 30, lerp(1300, RM[1] + 70, N), 1, 0);
    };
    over = () => {
      tag("NAIL TEST", 720, 600, VIOLET, N * (1 - F), 46);
      tag("CAMERA STILL THERE", 560, 1090, RED, F, 40);
      stamp("x", RM[0] + 130, RM[1] - 160, back(at("s1", "find") - 0.05, at("s1", "find") + 0.2, u) * 0.55, u > at("s1", "find") ? 1 : 0, RED);
      burst("?!", 180, 680, pop(u, -0.05, 1.2), -0.12, 80);
    };
  }
  if (id === "s2") {
    const P = sm(at("s2", "press") - 0.15, at("s2", "nail") + 0.1, u);
    const G = sm(at("s2", "gap") - 0.2, at("s2", "gap") + 0.1, u);
    inner = () => {
      mirror(CM[0], CM[1], CM[2], CM[3], 1);
      hand(CM[0] + 40, lerp(1350, CM[1] + 40, P), 1, 0);
    };
    over = () => {
      nailInset(260, 700, 0.85, sm(at("s2", "look") - 0.2, at("s2", "look"), u), 40 * G, G);
      tag("GAP?", 260, 860, RED, G, 50);
    };
  }
  if (id === "s3") {
    const O = sm(at("s3", "one") - 0.15, at("s3", "one") + 0.1, u);
    const C = sm(at("s3", "camera") - 0.15, at("s3", "camera") + 0.15, u);
    const A = sm(at("s3", "any") - 0.15, at("s3", "any") + 0.1, u);
    const M = [[230, 840, 170, 250], [500, 830, 200, 300], [780, 840, 170, 270]];
    inner = () => {
      floor(1130);
      M.forEach((m, i) => mirror(m[0], m[1], m[2], m[3], 1, { cam: C, pin: C }));
      ring(M[0][0], M[0][1], 170, O * (1 - A), GREEN, u);
      M.forEach((m) => ring(m[0], m[1], 170, A, RED, u, true));
    };
    over = () => {
      tag("ONE KIND", 230, 650, GREEN, O * (1 - A), 46);
      tag("ANY MIRROR", 520, 1090, RED, A, 50);
    };
  }
  if (id === "s4") {
    const K = back(at("s4", "put") - 0.2, at("s4", "torch") + 0.1, u);
    const on = sm(at("s4", "torch") - 0.05, at("s4", "flat") + 0.05, u);
    const px = CM[0] - 60, py = CM[1] + 60 + 300 * (1 - cl(K));
    inner = () => {
      mirror(CM[0], CM[1], CM[2], CM[3], 1, { dark: LO });
      if (on > 0) { x.save(); x.globalAlpha *= on * 0.5 * (0.9 + 0.1 * Math.sin(u * 7)); const g = x.createRadialGradient(px, py - 60, 10, px, py - 60, 240); g.addColorStop(0, "#fff6b0"); g.addColorStop(1, "rgba(255,246,176,0)"); x.fillStyle = g; x.fillRect(PX0, 400, PW, 900); x.restore(); }
      if (K > 0) hand(px + 20, py + 120, 1, 0);
      phone(px, py, 0.55, cl(K), 0, on);
    };
    over = () => {
      tag("LIGHTS OFF", 300, 640, GREEN, sm(at("s4", "lights") - 0.05, at("s4", "lights") + 0.15, u), 46);
      tag("FLAT ON THE GLASS", 600, 1110, GREEN, sm(at("s4", "flat") - 0.1, at("s4", "flat") + 0.15, u), 42);
    };
  }
  if (id === "s5") {
    const CU = sm(at("s5", "cup") - 0.2, at("s5", "eyes") + 0.1, u);
    const LN = sm(at("s5", "lens") - 0.2, at("s5", "lens") + 0.1, u);
    const DT = sm(at("s5", "dot") - 0.2, at("s5", "dot") + 0.1, u);
    const HX = 200, HY = 820, HS = 1.15;
    inner = () => {
      mirror(CM[0] + 80, CM[1], CM[2], CM[3], 1, { dark: 1, cam: LN * 0.6, camC: "#9fb0ff" });
      x.save(); x.globalAlpha *= 0.35; const g = x.createRadialGradient(mx + 80, my, 10, mx + 80, my, 200); g.addColorStop(0, "#fff6b0"); g.addColorStop(1, "rgba(255,246,176,0)"); x.fillStyle = g; x.fillRect(PX0, 400, PW, 900); x.restore();
      cupHead(HX, HY, HS, 1, CU, CM[0] + 80 - CM[2] / 2);
      sight(HX + 58 * HS, HY - 14 * HS, mx + 80, my, LN, GREEN);
      glint(mx + 80, my, DT, u, 0.8);
    };
    over = () => {
      tag("CUP YOUR HANDS", 330, 640, GREEN, CU, 44);
      tag("LENS? BRIGHT DOT?", 640, 1110, GREEN, LN, 42);
    };
  }
  if (id === "s6") {
    const G = sm(at("s6", "glint") - 0.2, at("s6", "glint") + 0.05, u);
    const DT = sm(at("s6", "don't") - 0.15, at("s6", "don't") + 0.1, u);
    const PH6 = sm(at("s6", "take") - 0.15, at("s6", "take") + 0.1, u);
    const SN = flash(u, at("s6", "photo") + 0.15);
    const BL = sm(at("s6", "tell") - 0.15, at("s6", "tell") + 0.12, u);
    inner = () => {
      if (BL < 1) {
        x.save(); x.globalAlpha *= 1 - BL; x.translate(-400 * BL, 0);
        mirror(CM[0], CM[1], CM[2], CM[3], 1, { dark: 1, cam: 0.5, camC: "#9fb0ff", pin: 1, lensC: GREEN });
        beamTo(900, 1180, mx, my, 160, 0.6 * (1 - PH6));
        glint(mx, my, G, u, 1.3);
        if (DT > 0 && PH6 < 1) hand(mx + 200, lerp(1300, my + 200, DT), 1 - PH6, -0.35);
        if (PH6 > 0) phone(mx + 250, my + 110, 0.7, PH6, 0, 0, SN);
        if (SN > 0) { x.save(); x.globalAlpha *= SN * 0.7; x.fillStyle = WHITE; x.fillRect(PX0, 400, PW, 900); x.restore(); }
        x.restore();
      }
      if (BL > 0) { x.save(); x.globalAlpha *= BL; x.translate(400 * (1 - BL), 0); bell(CX - 20, 1080, 1.6, 1, flash(u, at("s6", "front") + 0.1)); x.restore(); }
    };
    over = () => {
      burst("GLINT!", 240, 680, pop(u, at("s6", "glint") - 0.1, at("s6", "don't") - at("s6", "glint") - 0.05), -0.12, 80);
      tag("DON'T TOUCH", 300, 1100, RED, DT * (1 - PH6), 44);
      stamp("x", mx + 190, my - 170, back(at("s6", "touch") - 0.05, at("s6", "touch") + 0.2, u) * 0.6, DT > 0.5 && PH6 < 0.5 ? 1 : 0, RED);
      tag("TAKE A PHOTO", 330, 1100, GREEN, PH6 * (1 - BL), 44);
      tag("TELL THE FRONT DESK", CX, 700, GREEN, sm(at("s6", "front") - 0.15, at("s6", "front") + 0.1, u), 40);
    };
  }
  if (id === "s7") {
    inner = () => speed(CX, 840, 260, 900, 40, 0.35, 9, "#ff7a00");
  }

  x.save(); panelClip();
  x.translate(CX, 880); x.scale(z, z); x.translate(-CX, -880); x.translate(0, 40);
  inner();
  x.restore();
  panelBorder();
  x.save(); x.translate(CX, 880); x.scale(z, z); x.translate(-CX, -880); x.translate(0, 40); over(); x.restore();
  x.restore();

  if (id === "s1") words(["THE NAIL TEST", "DOESN'T FIND CAMERAS"], RED, 375, 0.0, 1, 130, Math.max(flash(u, 0.05), flash(u, at("s1", "find"))));
  if (id === "s2") words(["PRESS A NAIL,", "LOOK FOR A GAP"], RED, 375, 0.0, 1, 135, flash(u, at("s2", "gap")) * 0.6);
  if (id === "s3") words(["IT PROVES", "NOTHING"], RED, 375, 0.0, 1, 140, flash(u, at("s3", "any")) * 0.6);
  if (id === "s4") words(["LIGHTS OFF,", "TORCH ON THE GLASS"], GREEN, 375, 0.0, 1, 130, flash(u, at("s4", "flat")) * 0.6);
  if (id === "s5") words(["CUP YOUR EYES,", "LOOK FOR A DOT"], GREEN, 375, 0.0, 1, 130, flash(u, at("s5", "dot")) * 0.6);
  if (id === "s6") words(["DON'T TOUCH.", "TELL THE DESK"], VIOLET, 375, 0.0, 1, 130, Math.max(flash(u, at("s6", "touch")), flash(u, at("s6", "tell"))) * 0.6);
  if (id === "s7") {
    words(["SKIP THE NAIL"], ORANGE, 780, 0.0, 1, 150, flash(u, 0.05));
    words(["USE THE LIGHT"], GREEN, 970, at("s7", "use") - 0.05, 1, 150, flash(u, at("s7", "light")));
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
window.__hf.buildReady["nail-test-comic"] = Promise.resolve().then(() => frame2(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame2(e.detail.time));
