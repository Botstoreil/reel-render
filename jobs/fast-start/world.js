// fast-start (DoFast 01) - COMIC ART style kit (from light-switch / Hidden Cam 48): cream page, one panel per line,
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
// timeline 8 PM -> noon across the panel; returns x of an hour (0 = 8 PM, 16 = noon)
const TL0 = 140, TL1 = 880, TLY = 900;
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
const PANEL = { s1: "#ffe27a", s2: "#ffb0bd", s3: NIGHT, s4: "#8fd3ff", s5: "#b8f0c8", s6: "#c9c2ff" };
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
    const R = sm(0, 0.15, u);
    const X1 = sm(at("s1", "woke") - 0.1, at("s1", "woke") + 0.15, u);
    inner = () => {
      sun(780, 700, 70, 1, u);
      alarm(CX - 20, 920, 1.3, 1, R * (1 - X1 * 0.7), u);
    };
    over = () => {
      tag("7:00 AM", CX - 20, 1150, RED, sm(at("s1", "start") - 0.1, at("s1", "start") + 0.1, u), 46);
      stamp("x", CX + 210, 760, back(at("s1", "woke") - 0.05, at("s1", "woke") + 0.25, u) * 0.75, 1, RED);
    };
  }
  if (id === "s2") {
    const T = sm(at("s2", "timer") - 0.15, at("s2", "timer") + 0.1, u);
    const run = cl((u - at("s2", "timer")) / 3) * 0.08;
    inner = () => {
      sun(800, 680, 55, 1, u);
      phoneTimer(CX - 40, 900, 0.95, 1, { k: run * T, color: RED, txt: T > 0.5 ? "0:00" : "", sub: T > 0.5 ? "STARTED 7:00 AM" : "", subC: "#ff8a95" });
      speed(CX - 40, 860, 200, 520, 22, 0.3 * flash(u, at("s2", "timer") + 0.1), 4);
    };
    over = () => tag("TIMER AT WAKE-UP", CX + 60, 1170, RED, sm(at("s2", "morning") - 0.15, at("s2", "morning") + 0.1, u), 42);
  }
  if (id === "s3") {
    const B = sm(at("s3", "bite") - 0.1, at("s3", "bite") + 0.15, u);
    inner = () => {
      moon(760, 690, 60, 1);
      plate(CX - 60, 1000, 1.25, 1, 1 - B);
      label("8:00 PM", 230, 700, 52, YELLOW);
    };
    over = () => {
      burst("LAST BITE!", CX - 40, 800, pop(u, at("s3", "bite") - 0.05, 1.3), -0.1, 78);
      tag("THE REAL START", CX, 1150, RED, sm(at("s3", "night") - 0.15, at("s3", "night") + 0.1, u), 44);
    };
  }
  if (id === "s4") {
    const D = sm(at("s4", "dinner") - 0.1, at("s4", "dinner") + 0.1, u);
    const N = sm(at("s4", "noon") - 0.1, at("s4", "noon") + 0.1, u);
    const F = sm(at("s4", "that's") - 0.1, at("s4", "hours") + 0.1, u);
    const N4 = sm(at("s4", "not") - 0.05, at("s4", "not") + 0.15, u);
    inner = () => {
      moon(260, 700, 40, 1); sun(800, 700, 40, 1, u);
      timeline(16 * F, 1, GREEN);
      if (N4 > 0) { // the 4 hours people count: 8 AM to noon, struck out
        x.save(); x.globalAlpha *= N4; ink(10); x.strokeStyle = RED; x.beginPath(); x.moveTo(hx(12), TLY - 75); x.lineTo(hx(16), TLY - 75); x.stroke();
        label("4H", (hx(12) + hx(16)) / 2, TLY - 115, 44, "#ff8a95");
        ink(12); x.strokeStyle = RED; x.beginPath(); x.moveTo(hx(12) + 10, TLY - 140); x.lineTo(hx(16) - 10, TLY - 90); x.stroke();
        x.restore();
      }
    };
    over = () => {
      tag("DINNER", hx(0) + 60, 790, VIOLET, D, 40);
      tag("BREAKFAST", hx(16) - 110, 1100, VIOLET, N, 40);
      burst("16 HOURS", CX, 1110 - 50 * F, pop(u, at("s4", "16") - 0.05, 1.5) * 0.85, -0.08, 70, YELLOW, GREEN);
    };
  }
  if (id === "s5") {
    const L = sm(at("s5", "log") - 0.1, at("s5", "start") + 0.1, u);
    const W5 = sm(at("s5", "wake") - 0.1, at("s5", "wake") + 0.1, u);
    inner = () => {
      moon(780, 690, 45, 1);
      phoneTimer(CX - 60, 900, 0.95, 1, { k: 0.66 * L, color: GREEN, txt: L > 0.4 ? "START" : "", txtPx: 50, sub: L > 0.4 ? "8:00 PM" : "", subC: "#a8ffcb" });
    };
    over = () => {
      tag("REAL START", CX + 220, 760, GREEN, L, 40);
      x.save(); x.globalAlpha *= W5; label("7:00 AM", CX + 240, 1080, 50, "#ff8a95"); ink(12); x.strokeStyle = RED; x.beginPath(); x.moveTo(CX + 130, 1100); x.lineTo(CX + 350, 1060); x.stroke(); x.restore();
    };
  }
  if (id === "s6") {
    const M = sm(at("s6", "move") - 0.05, at("s6", "bite") + 0.1, u);
    const ang = lerp(TAU * (11 / 24), TAU * (-0 / 24), M); // handle from 7 AM back to 8 PM (24 h dial, 8 PM at top)
    inner = () => {
      phoneTimer(CX - 40, 900, 1.05, 1, { k: 0, handle: ang, txt: "DOFAST", txtPx: 46, sub: M > 0.95 ? "START 8:00 PM" : "START 7:00 AM", subC: M > 0.95 ? "#a8ffcb" : YELLOW, screen: "#2b2060" });
      if (M > 0 && M < 1) speed(CX - 40, 860, 160, 460, 18, 0.25, 7);
    };
    over = () => {
      tag("MOVE THE START BACK", CX, 640, VIOLET, sm(at("s6", "back") - 0.15, at("s6", "back") + 0.1, u), 40);
      stamp("v", CX + 300, 1080, back(at("s6", "bite") - 0.05, at("s6", "bite") + 0.25, u) * 0.65, 1, GREEN);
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
  if (id === "s1") words(["YOUR FAST DIDN'T", "START AT WAKE-UP"], RED, 375, 0.0, 1, 130, Math.max(flash(u, 0.05), flash(u, at("s1", "woke"))));
  if (id === "s2") words(["TIMER AT", "SUNRISE?"], RED, 375, 0.0, 1, 135, flash(u, at("s2", "timer")) * 0.6);
  if (id === "s3") words(["IT STARTED", "LAST NIGHT"], RED, 375, 0.0, 1, 135, flash(u, at("s3", "bite")) * 0.6);
  if (id === "s4") words(["16 HOURS,", "NOT 4"], GREEN, 375, 0.0, 1, 140, flash(u, at("s4", "16")) * 0.6);
  if (id === "s5") words(["LOG THE", "REAL START"], GREEN, 375, 0.0, 1, 135, flash(u, at("s5", "real")) * 0.6);
  if (id === "s6") words(["SET IT TO", "YOUR LAST BITE"], VIOLET, 375, 0.0, 1, 130, flash(u, at("s6", "back")) * 0.6);
  if (id === "s7") {
    words(["LAST BITE STARTS"], ORANGE, 700, 0.0, 1, 140, flash(u, 0.05));
    words(["THE CLOCK"], ORANGE, 870, 0.15, 1, 140, 0);
    words(["NOT YOUR ALARM"], RED, 1060, at("s7", "not") - 0.05, 1, 100, flash(u, at("s7", "alarm")));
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
  if (BRAND.sub) tag(BRAND.sub, CX, 1110, VIOLET, sm(at("s8", "general") - 0.1, at("s8", "general") + 0.15, u), 46);
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["fast-start-comic"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
