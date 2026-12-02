// charging-stand (Hidden Cam 50), built from wall-screw (49) - COMIC ART style (kit from fake-plant / style-kits/style-comic-art.js): cream page, one panel per line,
// flat bold colours, halftone shading, onomatopoeia bursts.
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
// a wireless phone charging stand, origin = centre of the black front (front 140x300 at s=1, base below to y +185).
// o: body colour, pin (pinhole lens near the top of the front), lensC, cut (the front cover lifts off to show the camera
// module behind it), back (0..1: the stand turns round to face the wall; past half we see its plain grey back), led
const PIN_Y = -108;
function socket(X, Y, s, a = 1, o = {}) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.scale(s, s);
  const cut = o.cut || 0, turn = o.back || 0;
  const fx = Math.cos(turn * Math.PI), showBack = fx < 0;
  // base (does not turn)
  x.save(); x.translate(6, 8); rr(-100, 150, 200, 36, 12); x.fillStyle = INK; x.fill(); x.restore();
  shape(() => rr(-100, 150, 200, 36, 12), "#3a3a48", 8);
  x.save(); x.scale(Math.max(0.06, Math.abs(fx)), 1);
  if (cut > 0) { // tiny camera module behind the front cover, with a ribbon cable
    ink(14); x.beginPath(); x.moveTo(0, -60); x.bezierCurveTo(20, 40, -40, 90, 0, 150); x.stroke();
    x.strokeStyle = ORANGE; x.lineWidth = 8; x.stroke();
    shape(() => rr(-60, -170, 120, 120, 12), "#1f8a4c", 8);
    shade(() => rr(-60, -170, 120, 120, 12), [-60, -170, 120, 120], INK, 0.35, 14, 5);
    ink(4); x.strokeStyle = YELLOW; x.beginPath(); x.moveTo(-45, -70); x.lineTo(-15, -70); x.lineTo(-15, -90); x.moveTo(45, -150); x.lineTo(20, -150); x.lineTo(20, -128); x.stroke();
    shape(() => circ(0, PIN_Y, 24), INK, 4); shape(() => circ(0, PIN_Y, 11), RED, 3);
    circ(-5, PIN_Y - 5, 4); x.fillStyle = WHITE; x.fill();
  }
  x.save(); x.translate(cut * 210, -cut * 170); x.rotate(cut * 0.7);
  const body = showBack ? "#9a9cab" : (o.plate || "#2a2a35");
  const front = () => rr(-70, -160, 140, 315, 24);
  x.save(); x.translate(8, 10); front(); x.fillStyle = INK; x.fill(); x.restore();
  shape(front, body, 10);
  shade(front, [-70, -160, 140, 315], showBack ? INK : WHITE, showBack ? 0.3 : 0.12, 14, 5);
  if (showBack) { // plain back: vent slots and a cable
    ink(8); for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(-36, -60 + i * 34); x.lineTo(36, -60 + i * 34); x.stroke(); }
  } else {
    // charging coil ring + the shine streak on the glossy front
    x.save(); x.strokeStyle = "#55576a"; x.lineWidth = 7; circ(0, 20, 46); x.stroke(); circ(0, 20, 26); x.stroke(); x.restore();
    x.save(); x.strokeStyle = WHITE; x.globalAlpha *= 0.7; x.lineWidth = 9; x.lineCap = "round"; x.beginPath(); x.moveTo(-46, -40); x.lineTo(-46, -130); x.stroke(); x.restore();
    circ(0, 132, 6); x.fillStyle = o.led || "#3aa0ff"; x.fill(); // charging LED
    if ((o.pin || 0) > 0) {
      x.save(); x.globalAlpha *= cl(o.pin * 2);
      shape(() => circ(0, PIN_Y, 9), INK, 2);
      circ(0, PIN_Y, 4.5); x.fillStyle = o.lensC || RED; x.fill();
      x.restore();
    }
  }
  x.restore();
  x.restore();
  x.restore();
}
const pinPos = (X, Y, s) => [X, Y + PIN_Y * s];
// the desk under the stand: top surface at y = Y (stand origin sits ~185*s above it)
function wall(X, Y, s) {}
function desk(X, Y, w, a = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a;
  ink(14); x.beginPath(); x.moveTo(X - w / 2 + 30, Y + 30); x.lineTo(X - w / 2 + 30, 1130); x.moveTo(X + w / 2 - 30, Y + 30); x.lineTo(X + w / 2 - 30, 1130); x.stroke();
  x.strokeStyle = "#8a5a2a"; x.lineWidth = 8; x.stroke();
  shape(() => rr(X - w / 2, Y, w, 34, 6), "#b0732f", 9);
  x.restore();
}
// a picture frame hanging on a screw by a string (the normal screw in s6)
function frameOn(X, Y, s, a = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.scale(s, s);
  ink(7); x.beginPath(); x.moveTo(-110, 120); x.lineTo(0, 0); x.lineTo(110, 120); x.stroke();
  shape(() => rr(-150, 110, 300, 230, 6), "#b0732f", 10);
  shape(() => rr(-118, 140, 236, 170, 4), "#8fd3ff", 6);
  shape(() => { x.beginPath(); x.moveTo(-118, 310); x.lineTo(-40, 210); x.lineTo(20, 270); x.lineTo(60, 230); x.lineTo(118, 310); x.closePath(); }, GREEN, 5);
  shape(() => circ(60, 180, 18), YELLOW, 4);
  x.restore();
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
function floor(Y) {
  x.fillStyle = "#c98f52"; x.fillRect(PX0, Y, PW, 400);
  halftone(PX0, Y, PW, 400, "#8a5a2a", 20, 7, "b", 0.8);
  ink(10); x.beginPath(); x.moveTo(PX0, Y); x.lineTo(PX0 + PW, Y); x.stroke();
  shape(() => rr(PX0 - 10, Y - 26, PW + 20, 26, 2), WHITE, 7); // skirting board
}
function phone(X, Y, s, a, rot = 0, lamp = 0) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.rotate(rot); x.scale(s, s);
  shape(() => rr(-80, -150, 160, 300, 28), "#2a2a35", 9);
  shape(() => rr(-62, -118, 124, 236, 14), VIOLET, 5);
  shade(() => rr(-62, -118, 124, 236, 14), [-62, -118, 124, 236], INK, 0.3, 14, 6);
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
// a guest kneeling on one knee, facing right, holding the phone forward. origin = floor under the back knee
function kneeler(X, Y, s, a = 1, shirt = GREEN) {
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.scale(s, s);
  const leg = (pts, c) => { ink(46); x.beginPath(); pts.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py))); x.stroke(); x.strokeStyle = c; x.lineWidth = 30; x.stroke(); };
  leg([[-110, -6], [0, -20], [40, -120]], "#2c3e8f");          // back leg: foot, knee on floor, hip
  leg([[40, -120], [160, -140], [170, -10]], "#2c3e8f");       // front leg: hip, knee up, foot
  shape(() => rr(140, -24, 70, 26, 10), INK, 4);               // front shoe
  shape(() => rr(-10, -330, 100, 230, 40), shirt, 9);          // torso
  shade(() => rr(-10, -330, 100, 230, 40), [-10, -330, 100, 230], INK, 0.3, 14, 6);
  ink(40); x.beginPath(); x.moveTo(60, -300); x.lineTo(170, -250); x.lineTo(240, -260); x.stroke();
  x.strokeStyle = shirt; x.lineWidth = 26; x.stroke();         // arm forward
  shape(() => circ(250, -262, 20), "#f2c59b", 6);               // hand
  shape(() => circ(45, -390, 62), "#f2c59b", 9);               // head
  shape(() => circ(78, -396, 10), INK, 2);                     // eye
  shape(() => { x.beginPath(); x.arc(45, -400, 64, Math.PI * 1.02, Math.PI * 1.85); x.closePath(); }, "#4a2c1a", 7); // hair
  x.restore();
}
// reception bell on a desk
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
function box3(X, Y, s, a = 1) { // a shipping box with a fake cover inside
  if (a <= 0) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y); x.scale(s, s);
  shape(() => rr(-150, -100, 300, 200, 8), "#c99a5b", 9); shade(() => rr(-150, -100, 300, 200, 8), [-150, -100, 300, 200], INK, 0.3, 14, 6);
  shape(() => { x.beginPath(); x.moveTo(-150, -100); x.lineTo(-200, -160); x.lineTo(-90, -160); x.lineTo(-40, -100); x.closePath(); }, "#ddb27a", 8);
  shape(() => { x.beginPath(); x.moveTo(150, -100); x.lineTo(200, -160); x.lineTo(90, -160); x.lineTo(40, -100); x.closePath(); }, "#ddb27a", 8);
  x.restore();
}

// ---------- one frame ----------
const PANEL = { s1: "#8fd3ff", s2: "#ffe27a", s3: "#ffb0bd", s6: "#c9c2ff" };
function frame(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.globalAlpha = 1; x.globalCompositeOperation = "source-over"; x.setLineDash([]);
  x.clearRect(0, 0, 1080, 1920);
  if (id === "s8") return cta(u);

  const LO = id === "s4" ? sm(at("s4", "off") - 0.1, at("s4", "off") + 0.2, u) : 0;
  const dark = id === "s5" ? 1 : LO;
  page(PAPER);
  const slam = sm(-LEAD, 0.2 - LEAD, u), sgn = IDS.indexOf(id) % 2 ? 1 : -1;
  const z = 1 + 0.03 * cl(u / Math.max(1, d));
  x.save();
  x.translate(CX, 880); x.scale(1 + 0.1 * (1 - slam), 1 + 0.1 * (1 - slam)); x.rotate(sgn * 0.05 * (1 - slam)); x.translate(-CX, -880);
  const bg = PANEL[id] || mix("#ffe27a", NIGHT, dark * 0.85);
  panelBg(bg);

  let inner = () => {}, over = () => {};
  if (id === "s1") {
    const SK = sm(at("s1", "stand") - 0.1, at("s1", "desk") + 0.15, u);
    const B = sm(at("s1", "aimed") - 0.1, at("s1", "bed") + 0.1, u);
    const L = sm(at("s1", "look") - 0.1, at("s1", "closer") + 0.2, u); // push in on the stand
    const sx = lerp(760, 640, L), sy = lerp(760, 900, L), ss = lerp(0.6, 1.35, L);
    const [px, py] = pinPos(sx, sy, ss);
    inner = () => {
      floor(1130);
      x.save(); x.globalAlpha *= 1 - L; bed(280, 1020, 1.4, 1, B > 0.5 ? RED : VIOLET); x.restore();
      desk(760, 872, 300, 1 - L);
      beamTo(px, py, 310, 990, 140, B * (1 - L), "#ff8a95");
      socket(sx, sy, ss, 1, { pin: L });
      if (SK > 0) { x.save(); x.globalAlpha *= SK * (1 - B * 0.6) * (1 - L); ink(8); x.strokeStyle = RED; circ(sx, sy, 130 + 8 * Math.sin(u * 10)); x.stroke(); x.restore(); }
    };
    over = () => {
      tag("CHARGING STAND", 760, 640, RED, SK * (1 - B), 40);
      tag("AIMED AT THE BED", 480, 700, RED, B * (1 - L), 42);
      tag("FACING THE BED", 520, 1170, RED, sm(at("s1", "look") - 0.1, at("s1", "look") + 0.15, u), 42);
    };
  }
  if (id === "s2") {
    const BX = sm(at("s2", "sold") - 0.2, at("s2", "sold") + 0.15, u);
    const C = sm(at("s2", "hidden") - 0.05, at("s2", "inside") + 0.25, u);
    inner = () => {
      speed(CX - 40, 760, 160, 560, 24, 0.3 * C, 3);
      socket(CX - 40, 1000 - 200 * BX, 1.1, 1, { cut: C * 0.8 });
      box3(CX - 10, 1160, 1.1, 1);
    };
    over = () => {
      tag("WIRELESS CHARGER", CX, 1150, RED, sm(at("s2", "wireless") - 0.1, at("s2", "wireless") + 0.15, u), 42);
      tag("CAMERA INSIDE", CX + 200, 650, RED, sm(at("s2", "hidden") - 0.1, at("s2", "inside") + 0.1, u), 40);
    };
  }
  if (id === "s3") {
    const P = sm(at("s3", "pinhole") - 0.1, at("s3", "pinhole") + 0.15, u);
    const H = sm(at("s3", "black") - 0.1, at("s3", "front") + 0.15, u);
    const S3 = 2.1 + 0.2 * cl(u / Math.max(1, d)), SX = CX - 40, SY = 1010;
    const [px, py] = pinPos(SX, SY, S3);
    inner = () => {
      socket(SX, SY, S3, 1, { pin: P });
      if (H > 0) { x.save(); x.globalAlpha *= H; x.strokeStyle = RED; x.lineWidth = 8; x.setLineDash([16, 12]); circ(px, py, 70 + 6 * Math.sin(u * 9)); x.stroke(); x.restore(); }
    };
    over = () => {
      magnifier(lerp(px + 280, px + 40, P), lerp(py - 200, py - 30, P), 0.85, sm(at("s3", "lens") - 0.2, at("s3", "lens"), u));
      tag("PINHOLE", px + 250, py - 130, RED, P, 46);
      tag("ON THE BLACK FRONT", px + 40, py + 330, RED, H, 40);
    };
  }
  if (id === "s4") {
    // lights go off at "off", then a hand comes in from the lower left with the phone torch on the switch
    const K = back(at("s4", "shine") - 0.1, at("s4", "shine") + 0.25, u);
    const on = sm(at("s4", "torch") - 0.1, at("s4", "torch") + 0.1, u);
    const sx = 740, sy = 880, ss = 1.2;
    const [px, py] = pinPos(sx, sy, ss);
    const hx = 250, hy = 1160 + 220 * (1 - cl(K));
    inner = () => {
      floor(1130);
      desk(740, 1102, 340, 1);
      socket(sx, sy, ss, 1, { plate: LO > 0.5 ? "#1c1c26" : "#2a2a35" });
      if (K > 0) { // arm + hand
        ink(46); x.beginPath(); x.moveTo(hx - 220, hy + 260); x.lineTo(hx, hy); x.stroke();
        x.strokeStyle = GREEN; x.lineWidth = 30; x.stroke();
        shape(() => circ(hx + 6, hy - 6, 26), "#f2c59b", 6);
      }
      phone(hx + 20, hy - 50, 0.42, cl(K), 0.9, on);
      beamTo(hx + 60, hy - 100, px, py, 110, on * (0.85 + 0.15 * Math.sin(u * 7)));
    };
    over = () => {
      tag("LIGHTS OFF", 300, 680, GREEN, sm(at("s4", "off") - 0.05, at("s4", "off") + 0.15, u), 46);
      tag("TORCH STRAIGHT ON", 600, 790, GREEN, sm(at("s4", "straight") - 0.1, at("s4", "straight") + 0.15, u), 40);
    };
  }
  if (id === "s5") {
    const G = sm(at("s5", "back") - 0.15, at("s5", "back") + 0.05, u);
    const S5 = 2.1, SX = CX - 40, SY = 1010;
    const [px, py] = pinPos(SX, SY, S5);
    inner = () => {
      socket(SX, SY, S5, 1, { pin: 1, lensC: GREEN, plate: "#22222c" });
      beamTo(920, 1180, px, py, 210, 0.75 + 0.15 * Math.sin(u * 7));
      glint(px, py, G, u, 1.5);
    };
    over = () => {
      burst("GLINT!", 300, 680, pop(u, at("s5", "glint") - 0.05, 2), -0.12, 84);
      tag("SMALL + BRIGHT", 640, 1110, GREEN, sm(at("s5", "small") - 0.1, at("s5", "bright") + 0.1, u), 44);
    };
  }
  if (id === "s6") {
    // "A glint?" stand with glint -> "Tell the front desk" bell -> "Not sure?" stand on a desk turns round to face the wall
    const T = sm(at("s6", "tell") - 0.12, at("s6", "tell") + 0.12, u);
    const NS = sm(at("s6", "not") - 0.12, at("s6", "not") + 0.12, u);
    const R = sm(at("s6", "turn") - 0.05, at("s6", "face") + 0.25, u);
    const G0 = 1 - sm(0.2, 0.4, T);
    inner = () => {
      if (T < 1) {
        x.save(); x.globalAlpha *= 1 - T; x.translate(-400 * T, 0);
        socket(CX - 40, 930, 1.1, 1, { pin: 1 });
        const [gx, gy] = pinPos(CX - 40, 930, 1.1);
        glint(gx, gy, G0, u, 1.0);
        x.restore();
      }
      if (T > 0 && NS < 1) { x.save(); x.globalAlpha *= T * (1 - NS); x.translate(400 * (1 - T) - 400 * NS, 0); bell(CX - 60, 1110, 1.5, 1, flash(u, at("s6", "front") + 0.1)); x.restore(); }
      if (NS > 0) {
        x.save(); x.globalAlpha *= NS; x.translate(400 * (1 - NS), 0);
        floor(1130);
        desk(CX - 40, 1102, 380, 1);
        socket(CX - 40, 880, 1.2, 1, { pin: 1, back: R });
        if (R > 0.02 && R < 0.98) { // turning arrow around the stand
          x.save(); ink(14); x.beginPath(); x.ellipse(CX - 40, 1060, 190, 40, 0, 0.2, Math.PI - 0.2); x.stroke();
          x.strokeStyle = ORANGE; x.lineWidth = 8; x.stroke(); x.restore();
        }
        x.restore();
      }
    };
    over = () => {
      tag("A GLINT?", 760, 700, VIOLET, sm(0.0, 0.2, u) * (1 - T), 46);
      tag("TELL THE FRONT DESK", CX, 680, GREEN, sm(at("s6", "front") - 0.1, at("s6", "front") + 0.15, u) * (1 - NS), 40);
      stamp("v", 800, 860, back(at("s6", "desk") - 0.05, at("s6", "desk") + 0.25, u) * 0.6, T > 0.5 && NS < 0.5 ? 1 : 0, GREEN);
      tag("NOT SURE?", CX, 680, VIOLET, NS * (1 - R), 46);
      tag("FACE THE WALL", CX, 680, GREEN, R, 44);
      stamp("v", 800, 820, back(at("s6", "wall") - 0.05, at("s6", "wall") + 0.25, u) * 0.6, R > 0.9 ? 1 : 0, GREEN);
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
  if (id === "s1") words(["THE CHARGER", "FACING YOUR BED"], RED, 375, 0.0, 1, 140, Math.max(flash(u, 0.05), flash(u, at("s1", "look"))));
  if (id === "s2") words(["CAMERA IN", "THE CHARGER"], RED, 375, 0.0, 1, 135, flash(u, at("s2", "hidden")) * 0.6);
  if (id === "s3") words(["A TINY", "PINHOLE"], RED, 375, 0.0, 1, 135, flash(u, at("s3", "pinhole")) * 0.6);
  if (id === "s4") words(["LIGHTS OFF,", "TORCH ON"], GREEN, 375, 0.0, 1, 135, flash(u, at("s4", "torch")) * 0.6);
  if (id === "s5") words(["WATCH FOR", "A GLINT"], GREEN, 375, 0.0, 1, 135, flash(u, at("s5", "glint")) * 0.6);
  if (id === "s6") words(["TELL THE DESK", "OR TURN IT AWAY"], VIOLET, 375, 0.0, 1, 130, Math.max(flash(u, at("s6", "tell")), flash(u, at("s6", "turn"))) * 0.6);
  if (id === "s7") {
    words(["CHECK THE CHARGERS"], ORANGE, 700, 0.0, 1, 140, flash(u, 0.05));
    words(["WATCH FOR A GLINT"], ORANGE, 890, at("s7", "watch") - 0.05, 1, 130, flash(u, at("s7", "glint")));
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
window.__hf.buildReady["charging-stand-comic"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
