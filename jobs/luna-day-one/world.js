// luna-day-one (Luna 30) - NIGHT SKY storybook style, helpers copied from luna-boring-tracker.
// Story (topic 26 of the 28, "period day 1, what actually helps"): period day one and a packed schedule? never power
// through it like a normal day -> back-to-back plans, no water, skipped lunch -> by the afternoon cramps and
// tiredness hit hard -> track your cycle, you see day one coming, keep that day lighter -> water, a snack, heat ->
// pain that stops your day? talk to a doctor -> day one isn't a normal day, plan it lighter.
const { S, W, LEAD, BRAND = {} } = window.__EV;
const IDS = Object.keys(S);
const at = (id, word, n = 1, frac = 0.5) => {
  const k = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
  const hits = (W[id] ? W[id].words : []).filter((w) => k(w.text).startsWith(k(word)));
  if (!hits[n - 1]) return (S[id] ? S[id][1] : 2) * frac;
  return hits[n - 1].start;
};
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const back = (a, b, x) => { const t = cl((x - a) / (b - a)); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const flash = (u, T) => Math.max(0, 1 - Math.abs(u - T) / 0.25);
const lerp = (a, b, k) => a + (b - a) * k;
const sceneOf = (t) => { let id = IDS[0]; for (const k of IDS) if (t >= S[k][0]) id = k; return { id, u: t - S[id][0] - LEAD, d: S[id][1] }; };

const RED = "#ff6f8a", GREEN = "#7ef0b0", VIOLET = "#c8a8ff", ORANGE = "#ffb86b", WHITE = "#ffffff", GOLD = "#ffe08a", DIM = "#6b5a99", GRAY = "#8a8798", BLUE = "#8fd3ff";
const CX = 510;
const cv = document.getElementById("world");
const x = cv.getContext("2d");
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const STARS = (() => { const r = rng(30), a = []; for (let i = 0; i < 140; i++) a.push([r() * 1080, r() * 1920, 0.8 + r() * 2.4, r() * 6.28]); return a; })();
function sky(t) {
  const g = x.createLinearGradient(0, 0, 0, 1920);
  g.addColorStop(0, "#120a2a"); g.addColorStop(0.55, "#22124a"); g.addColorStop(1, "#3a1a4f");
  x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
  for (const [sx, sy, r, p] of STARS) { x.globalAlpha = 0.35 + 0.35 * Math.sin(t * 1.7 + p); x.fillStyle = WHITE; x.beginPath(); x.arc(sx, sy, r, 0, 6.28); x.fill(); }
  x.globalAlpha = 1;
  x.fillStyle = "#2a1546"; x.beginPath(); x.moveTo(0, 1560); x.quadraticCurveTo(300, 1470, 620, 1540); x.quadraticCurveTo(880, 1600, 1080, 1520); x.lineTo(1080, 1920); x.lineTo(0, 1920); x.fill();
}
const FONT = (px) => `900 ${px}px Inter, Arial, sans-serif`;
function rr(X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
function mix(a, b, k) { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], cl(k)))).join(",")})`; }
function glow(c, b) { x.shadowColor = c; x.shadowBlur = b; }

let curU = 0, curT = 0;
function words(lines, color, cy, t0, a = 1, maxPx = 140, flashK = 0) {
  if (a <= 0) return;
  x.save(); x.textAlign = "center"; x.textBaseline = "middle";
  const sizes = lines.map((L) => { x.font = FONT(100); return Math.min(maxPx, (800 / x.measureText(L).width) * 100); });
  const tot = sizes.reduce((s, p) => s + p * 1.05, 0);
  let y = cy - tot / 2, wi = 0;
  lines.forEach((L, li) => {
    const px = sizes[li]; x.font = FONT(px);
    const parts = L.split(" "), sp = x.measureText(" ").width;
    const ws = parts.map((p) => x.measureText(p).width), full = ws.reduce((s, w) => s + w, 0) + sp * (parts.length - 1);
    let X = CX - full / 2; const Y = y + px * 0.52;
    parts.forEach((p, i) => {
      const k = back(t0 + wi * 0.07, t0 + wi * 0.07 + 0.32, curU), o = sm(t0 + wi * 0.07, t0 + wi * 0.07 + 0.12, curU);
      const s = 0.4 + 0.6 * k;
      x.save(); x.translate(X + ws[i] / 2, Y + (1 - k) * 40); x.scale(s, s); x.globalAlpha = a * o;
      x.lineWidth = px * 0.16; x.strokeStyle = "#120a2a"; x.lineJoin = "round"; x.strokeText(p, 0, 0);
      x.fillStyle = flashK > 0.05 ? mix(color, WHITE, flashK * 0.8) : color;
      glow(color, 18); x.fillText(p, 0, 0);
      x.restore();
      X += ws[i] + sp; wi++;
    });
    y += px * 1.05;
  });
  x.restore();
}
function tag(txt, X, Y, color, a, px = 42) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.font = FONT(px); x.textAlign = "center"; x.textBaseline = "middle";
  const w = x.measureText(txt).width + 44, s = 0.6 + 0.4 * cl(a);
  X = Math.min(X, 930 - w / 2); X = Math.max(X, 60 + w / 2);
  x.translate(X, Y); x.scale(s, s);
  x.fillStyle = "rgba(18,10,42,0.9)"; rr(-w / 2, -px * 0.75, w, px * 1.5, px * 0.75); x.fill();
  x.lineWidth = 5; x.strokeStyle = color; x.stroke();
  x.fillStyle = color; x.fillText(txt, 0, 3); x.restore();
}
function check(X, Y, s, a, c = GREEN) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s); x.lineCap = "round"; x.strokeStyle = c; x.lineWidth = 20; glow(c, 16);
  x.beginPath(); x.arc(0, 0, 70, 0, Math.PI * 2 * cl(a * 1.3)); x.stroke(); x.beginPath(); x.moveTo(-36, 4); x.lineTo(-10, 30); x.lineTo(38, -26); x.stroke(); x.restore();
}
function moon(X, Y, r, a = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(X, Y);
  x.fillStyle = "#f4ecff"; glow("#f4ecff", 30); x.beginPath(); x.arc(0, 0, r, 0, 6.28); x.fill();
  x.shadowBlur = 0; x.fillStyle = "#22124a"; x.beginPath(); x.arc(r * 0.42, -r * 0.27, r * 0.86, 0, 6.28); x.fill();
  x.restore();
}
function drop(X, Y, r, a, c = RED) {
  if (a <= 0) return;
  const s = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s); x.fillStyle = c; glow(c, 14);
  x.beginPath(); x.moveTo(0, -r * 1.5); x.bezierCurveTo(r * 0.9, -r * 0.4, r, r * 0.3, r, r * 0.45); x.arc(0, r * 0.45, r, 0, Math.PI); x.bezierCurveTo(-r, r * 0.3, -r * 0.9, -r * 0.4, 0, -r * 1.5); x.fill();
  x.restore();
}
function phone(X, Y, w, h, a, c = VIOLET) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.fillStyle = "rgba(18,10,42,0.92)"; rr(X - w / 2, Y - h / 2, w, h, 54); x.fill();
  x.lineWidth = 8; x.strokeStyle = c; glow(c, 18); x.stroke();
  x.fillStyle = DIM; rr(X - 60, Y - h / 2 + 22, 120, 14, 7); x.fill(); x.restore();
}
function star(X, Y, r, a, c = GOLD) {
  if (a <= 0) return;
  const k = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(k, k); x.rotate(curT * 0.6); x.fillStyle = c; glow(c, 18);
  x.beginPath(); for (let i = 0; i < 10; i++) { const rr_ = i % 2 ? r * 0.45 : r, an = i * Math.PI / 5 - Math.PI / 2; x.lineTo(Math.cos(an) * rr_, Math.sin(an) * rr_); } x.closePath(); x.fill();
  x.restore();
}
function cellAt(X, Y, sz, c, a, fill = 0, dashed = false, base = DIM) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a);
  if (dashed) x.setLineDash([12, 10]);
  x.fillStyle = fill > 0 ? mix("#1a0f36", c, 0.55 * cl(fill)) : "rgba(18,10,42,0.88)"; rr(X - sz / 2, Y - sz / 2, sz, sz, 16); x.fill();
  x.lineWidth = 4 + 4 * cl(fill); x.strokeStyle = fill > 0 ? c : base; glow(fill > 0 ? c : base, 4 + 16 * cl(fill)); x.stroke();
  x.restore();
}
function bar(X, Y, w, a, v, c) {
  if (a <= 0) return;
  const col = c || (v > 0.66 ? GREEN : v > 0.4 ? GOLD : RED);
  x.save(); x.globalAlpha = cl(a);
  x.fillStyle = "rgba(18,10,42,0.92)"; x.strokeStyle = col; x.lineWidth = 6; glow(col, 12);
  rr(X - w / 2, Y - 24, w, 48, 24); x.fill(); x.stroke();
  x.shadowBlur = 0; const ww = (w - 20) * cl(v);
  if (ww > 4) { x.fillStyle = col; rr(X - w / 2 + 10, Y - 14, Math.max(28, ww), 28, 14); x.fill(); }
  x.restore();
}
function face(X, Y, r, a, mood, c) {
  if (a <= 0) return;
  const col = c || (mood > 0 ? GOLD : mood < 0 ? RED : DIM);
  const k = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(k, k);
  x.fillStyle = mix("#1a0f36", col, 0.35); x.strokeStyle = col; x.lineWidth = r * 0.12; glow(col, 14);
  x.beginPath(); x.arc(0, 0, r, 0, 6.28); x.fill(); x.stroke();
  x.shadowBlur = 0; x.fillStyle = col;
  x.beginPath(); x.arc(-r * 0.35, -r * 0.2, r * 0.11, 0, 6.28); x.arc(r * 0.35, -r * 0.2, r * 0.11, 0, 6.28); x.fill();
  x.lineCap = "round"; x.lineWidth = r * 0.12; x.beginPath();
  if (mood > 0) x.arc(0, r * 0.05, r * 0.45, 0.2 * Math.PI, 0.8 * Math.PI);
  else if (mood < 0) x.arc(0, r * 0.62, r * 0.42, 1.2 * Math.PI, 1.8 * Math.PI);
  else { x.moveTo(-r * 0.38, r * 0.35); x.lineTo(r * 0.38, r * 0.35); }
  x.stroke(); x.restore();
}
function cross(X, Y, r, a, c = RED) {
  if (a <= 0) return;
  const k = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(k, k); x.strokeStyle = c; x.lineWidth = r * 0.28; x.lineCap = "round"; glow(c, 16);
  x.beginPath(); x.moveTo(-r, -r); x.lineTo(r, r); x.moveTo(r, -r); x.lineTo(-r, r); x.stroke(); x.restore();
}
function dline(x0, y0, x1, y1, a, c, k = 1, dash = true, lw = 6) {
  if (a <= 0 || k <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.strokeStyle = c; x.lineWidth = lw; x.lineCap = "round"; glow(c, 10);
  if (dash) x.setLineDash([14, 12]);
  x.beginPath(); x.moveTo(x0, y0); x.lineTo(lerp(x0, x1, cl(k)), lerp(y0, y1, cl(k))); x.stroke(); x.restore();
}
function month(X, Y, cs, a, lit = {}, litA = 1, base = DIM) {
  if (a <= 0) return;
  for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) {
    const i = r * 7 + c, L = lit[i];
    cellAt(X - 3 * (cs + 10) + c * (cs + 10), Y - 1.5 * (cs + 10) + r * (cs + 10), cs, L || RED, a, L ? litA : 0, false, base);
  }
}
const mPos = (X, Y, cs, i) => [X - 3 * (cs + 10) + (i % 7) * (cs + 10), Y - 1.5 * (cs + 10) + Math.floor(i / 7) * (cs + 10)];

// ---- new props for day one ----
// a day planner: a tall card with hour ticks on the left; blocks = [[startSlot, lenSlots, color, alpha]] over 8 slots
function planner(X, Y, w, h, a, c, blocks = []) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a);
  x.fillStyle = "rgba(18,10,42,0.92)"; rr(X - w / 2, Y - h / 2, w, h, 36); x.fill();
  x.lineWidth = 7; x.strokeStyle = c; glow(c, 14); x.stroke(); x.shadowBlur = 0;
  const top = Y - h / 2 + 30, sh = (h - 60) / 8;
  for (let i = 0; i <= 8; i++) { x.fillStyle = DIM; x.fillRect(X - w / 2 + 24, top + i * sh - 2, 26, 4); }
  for (const [s0, n, bc, ba] of blocks) {
    if (ba <= 0) continue;
    const k = 0.6 + 0.4 * back(0, 1, cl(ba));
    const bx = X - w / 2 + 70, bw = w - 100, by = top + s0 * sh + 5, bh = n * sh - 10;
    x.save(); x.globalAlpha = cl(a) * cl(ba); x.translate(bx + bw / 2, by + bh / 2); x.scale(k, 1);
    x.fillStyle = mix("#1a0f36", bc, 0.5); x.strokeStyle = bc; x.lineWidth = 5; glow(bc, 10);
    rr(-bw / 2, -bh / 2, bw, bh, 14); x.fill(); x.stroke(); x.restore();
  }
  x.restore();
}
// a glass of water; level 0..1
function glass(X, Y, s, a, level, c = BLUE) {
  if (a <= 0) return;
  const k = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s * k, s * k);
  if (level > 0.02) {
    const yT = 80 - 160 * cl(level) * 0.9;
    x.fillStyle = mix("#1a0f36", c, 0.7);
    x.beginPath(); x.moveTo(-50 + (80 - yT) * 0.0625 * 0, 80); x.lineTo(-56 + (80 - yT) * -0.075 * 0, yT); x.lineTo(56, yT); x.lineTo(50, 80); x.closePath(); x.fill();
  }
  x.strokeStyle = c; x.lineWidth = 9; x.lineJoin = "round"; glow(c, 14);
  x.beginPath(); x.moveTo(-62, -80); x.lineTo(-50, 80); x.lineTo(50, 80); x.lineTo(62, -80); x.stroke();
  x.restore();
}
// a lunch bowl with food and a spoon (lunch)
function snack(X, Y, s, a, c = GOLD) {
  if (a <= 0) return;
  const k = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s * k, s * k); x.lineCap = "round";
  x.fillStyle = GREEN; glow(GREEN, 10);
  for (const [fx, fr] of [[-50, 34], [0, 42], [48, 32]]) { x.beginPath(); x.arc(fx, -6, fr, Math.PI, 0); x.fill(); }
  x.fillStyle = c; x.beginPath(); x.arc(22, -22, 16, 0, 6.28); x.fill(); x.beginPath(); x.arc(-26, -18, 13, 0, 6.28); x.fill();
  x.fillStyle = "rgba(18,10,42,0.95)"; x.strokeStyle = WHITE; x.lineWidth = 8; glow(WHITE, 10);
  x.beginPath(); x.moveTo(-105, -4); x.lineTo(105, -4); x.quadraticCurveTo(100, 90, 0, 92); x.quadraticCurveTo(-100, 90, -105, -4); x.closePath(); x.fill(); x.stroke();
  x.lineWidth = 9; x.beginPath(); x.moveTo(70, -10); x.lineTo(120, -95); x.stroke();
  x.restore();
}
// a green apple (snack)
function apple(X, Y, s, a, c = GREEN) {
  if (a <= 0) return;
  const k = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s * k, s * k);
  x.fillStyle = mix("#1a0f36", c, 0.6); x.strokeStyle = c; x.lineWidth = 8; glow(c, 14);
  x.beginPath(); x.moveTo(0, -48); x.bezierCurveTo(40, -80, 95, -50, 85, 10); x.bezierCurveTo(78, 70, 30, 95, 0, 75); x.bezierCurveTo(-30, 95, -78, 70, -85, 10); x.bezierCurveTo(-95, -50, -40, -80, 0, -48); x.closePath(); x.fill(); x.stroke();
  x.strokeStyle = GOLD; x.lineCap = "round"; x.beginPath(); x.moveTo(0, -48); x.lineTo(8, -95); x.stroke();
  x.fillStyle = c; x.beginPath(); x.ellipse(32, -86, 26, 12, -0.5, 0, 6.28); x.fill();
  x.restore();
}
// a hot water bottle with rising heat waves
function heatPad(X, Y, s, a, c = ORANGE) {
  if (a <= 0) return;
  const k = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s * k, s * k);
  x.fillStyle = mix("#1a0f36", c, 0.55); x.strokeStyle = c; x.lineWidth = 8; glow(c, 16);
  rr(-24, -110, 48, 40, 10); x.fill(); x.stroke();
  rr(-75, -75, 150, 170, 50); x.fill(); x.stroke();
  x.lineWidth = 7; x.lineCap = "round";
  for (let i = -1; i <= 1; i++) {
    const ph = curT * 4 + i;
    x.globalAlpha = cl(a) * (0.5 + 0.5 * Math.sin(ph));
    x.beginPath(); x.moveTo(i * 40, -130); x.bezierCurveTo(i * 40 + 18, -150, i * 40 - 18, -170, i * 40, -195); x.stroke();
  }
  x.restore();
}
// a battery that drains: v 0..1
function battery(X, Y, a, v) {
  if (a <= 0) return;
  const col = v > 0.6 ? GREEN : v > 0.3 ? GOLD : RED;
  x.save(); x.globalAlpha = cl(a); x.strokeStyle = col; x.lineWidth = 8; glow(col, 14); x.fillStyle = "rgba(18,10,42,0.92)";
  rr(X - 110, Y - 55, 200, 110, 20); x.fill(); x.stroke();
  x.fillStyle = col; rr(X + 90, Y - 22, 22, 44, 8); x.fill();
  x.shadowBlur = 0; const ww = 172 * cl(v); if (ww > 4) { rr(X - 96, Y - 41, Math.max(20, ww), 82, 12); x.fill(); }
  x.restore();
}
// red cramp zigzags around a point
function zap(X, Y, r, a, c = RED) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.strokeStyle = c; x.lineWidth = 9; x.lineCap = "round"; x.lineJoin = "round"; glow(c, 16);
  for (let i = 0; i < 4; i++) {
    const an = i * Math.PI / 2 + 0.6 + 0.15 * Math.sin(curT * 9 + i), j = 1 + 0.08 * Math.sin(curT * 14 + i);
    const ca = Math.cos(an), sa = Math.sin(an), px = -sa, py = ca;
    const p = (d, o) => [X + ca * r * d * j + px * o, Y + sa * r * d * j + py * o];
    x.beginPath(); x.moveTo(...p(1, 0)); x.lineTo(...p(1.25, 16)); x.lineTo(...p(1.45, -16)); x.lineTo(...p(1.7, 0)); x.stroke();
  }
  x.restore();
}
// a clock face; hour 0..12
function clock(X, Y, r, a, hour, c = VIOLET) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.strokeStyle = c; x.lineWidth = 9; glow(c, 14); x.fillStyle = "rgba(18,10,42,0.92)";
  x.beginPath(); x.arc(0, 0, r, 0, 6.28); x.fill(); x.stroke();
  x.lineCap = "round"; const ha = (hour / 12) * 6.28 - Math.PI / 2, ma = (hour % 1) * 6.28 - Math.PI / 2;
  x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(ha) * r * 0.5, Math.sin(ha) * r * 0.5); x.stroke();
  x.lineWidth = 6; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(ma) * r * 0.78, Math.sin(ma) * r * 0.78); x.stroke();
  x.restore();
}
// a medical cross badge
function medic(X, Y, r, a, c = GREEN) {
  if (a <= 0) return;
  const k = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(k, k);
  x.fillStyle = "rgba(18,10,42,0.92)"; x.strokeStyle = c; x.lineWidth = 9; glow(c, 16);
  x.beginPath(); x.arc(0, 0, r, 0, 6.28); x.fill(); x.stroke();
  x.fillStyle = c; const b = r * 0.22, L = r * 0.6;
  x.fillRect(-b, -L, 2 * b, 2 * L); x.fillRect(-L, -b, 2 * L, 2 * b);
  x.restore();
}

function draw(t) {
  const { id, u, d } = sceneOf(t);
  curU = u; curT = t;
  x.setTransform(1, 0, 0, 1, 0, 0);
  sky(t);
  const cut = 1 - sm(-LEAD, 0.22 - LEAD, u);
  const z = 1 + 0.035 * cl(u / Math.max(1, d)) + 0.05 * cut * cut;
  x.save(); x.translate(CX, 900); x.scale(z, z); x.translate(-CX, -900);

  if (id === "s1") {
    // a DAY 1 planner with a red drop; on "packed" red blocks stack until the day is full; on "power" a red arrow rams through
    const A = sm(-0.1, 0.2, u), Pa = at("s1", "packed"), Po = at("s1", "power"), No = at("s1", "normal");
    planner(CX, 870, 460, 540, A, RED, [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [i, 1, RED, sm(Pa - 0.1 + i * 0.07, Pa + 0.15 + i * 0.07, u)]));
    tag("DAY 1", CX - 250, 640, RED, A, 40);
    drop(CX + 250, 640, 26, A);
    tag("PACKED", CX, 1185, RED, sm(Pa + 0.3, Pa + 0.6, u), 40);
    const P = sm(Po - 0.1, No + 0.2, u);
    if (P > 0) {
      const ax = lerp(CX - 380, CX + 360, P);
      dline(CX - 400, 870, ax, 870, 1, RED, 1, false, 16);
      x.save(); x.fillStyle = RED; glow(RED, 16); x.beginPath(); x.moveTo(ax + 40, 870); x.lineTo(ax - 10, 830); x.lineTo(ax - 10, 910); x.fill(); x.restore();
    }
  }
  if (id === "s2") {
    // BACK TO BACK blocks; on "water" an empty glass + X; on "lunch" a plate + X
    const A = sm(-0.1, 0.15, u), Ba = at("s2", "back", 2), Wa = at("s2", "water"), Lu = at("s2", "lunch"), Sk = at("s2", "skip");
    planner(CX - 200, 880, 340, 520, A, RED, [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [i, 1, RED, sm(-0.1 + i * 0.05, 0.1 + i * 0.05, u)]));
    tag("BACK TO BACK", CX - 200, 1180, RED, sm(Ba - 0.1, Ba + 0.25, u), 36);
    glass(CX + 230, 710, 1.1, sm(Wa - 0.2, Wa + 0.1, u), 0);
    cross(CX + 230, 720, 52, sm(Wa + 0.1, Wa + 0.35, u));
    snack(CX + 230, 1000, 0.85, sm(Sk - 0.3, Sk, u));
    cross(CX + 230, 990, 56, sm(Lu - 0.05, Lu + 0.25, u));
  }
  if (id === "s3") {
    // a clock runs to 3 on "afternoon"; on "cramps" a sad face with red zaps; on "tiredness" a battery drains red; HIT HARD
    const A = sm(-0.1, 0.15, u), Af = at("s3", "afternoon"), Cr = at("s3", "cramps"), Ti = at("s3", "tiredness"), Hi = at("s3", "hit");
    const mv = sm(Cr - 0.3, Cr, u), ckx = lerp(CX, CX - 240, mv), cky = lerp(820, 690, mv), ckr = lerp(170, 90, mv);
    clock(ckx, cky, ckr, A, lerp(0.5, 3, sm(0, Af + 0.4, u)));
    tag("3 PM", ckx, cky + ckr + 45, VIOLET, sm(Af, Af + 0.3, u), 36);
    face(CX + 180, 760, 110, sm(Cr - 0.25, Cr, u), -1);
    zap(CX + 180, 760, 120, sm(Cr - 0.05, Cr + 0.2, u));
    battery(CX, 1030, sm(Ti - 0.3, Ti, u), lerp(0.9, 0.12, sm(Ti, Hi + 0.2, u)));
    tag("HIT HARD", CX, 1180, RED, sm(Hi - 0.05, Hi + 0.25, u), 42);
  }
  if (id === "s4") {
    // Luna month in violet; past day-ones lit red; on "see" next DAY 1 cell glows gold + tag; on "keep" a light planner with 2 green blocks
    const A = sm(-0.1, 0.15, u), Se = at("s4", "see"), Ke = at("s4", "keep"), Li = at("s4", "lighter");
    const M = 1 - sm(Ke - 0.2, Ke + 0.1, u);
    phone(CX, 860, 600, 520, A * M, VIOLET);
    month(CX, 870, 64, A * M, { 0: RED, 1: RED }, 1, VIOLET);
    const [gx, gy] = mPos(CX, 870, 64, 26);
    cellAt(gx, gy, 64 + 10 * flash(u, Se + 0.1), GOLD, A * M, sm(Se - 0.1, Se + 0.2, u));
    drop(gx, gy + 2, 13, sm(Se, Se + 0.25, u) * M);
    tag("DAY 1 COMING", CX, 1175, GOLD, sm(Se, Se + 0.3, u) * M, 40);
    const L = sm(Ke - 0.1, Ke + 0.2, u);
    planner(CX, 880, 440, 520, L, GREEN, [[1, 1, GREEN, sm(Ke, Ke + 0.2, u)], [5, 1, GREEN, sm(Ke + 0.1, Ke + 0.3, u)]]);
    tag("LIGHT DAY", CX, 1180, GREEN, sm(Li - 0.1, Li + 0.25, u), 42);
    check(CX + 230, 640, 0.5, sm(Li, Li + 0.3, u));
  }
  if (id === "s5") {
    // a full glass on "water", a snack on "snack", a heat bottle on "heat", each with a small check
    const A = sm(-0.1, 0.15, u), Wa = at("s5", "water"), Sn = at("s5", "snack"), He = at("s5", "heat"), Cr = at("s5", "cramps");
    const wa = sm(Wa - 0.1, Wa + 0.25, u);
    glass(CX - 280, 830, 0.95, wa, lerp(0, 0.85, sm(Wa, Wa + 0.6, u)));
    tag("WATER", CX - 280, 1010, GREEN, wa, 34);
    apple(CX, 860, 0.9, sm(Sn - 0.1, Sn + 0.25, u));
    tag("SNACK", CX, 1010, GREEN, sm(Sn, Sn + 0.3, u), 34);
    heatPad(CX + 280, 860, 0.85, sm(He - 0.1, He + 0.25, u));
    tag("HEAT", CX + 280, 1010, GREEN, sm(He, He + 0.3, u), 34);
    for (let i = 0; i < 3; i++) check(CX - 280 + i * 280, 1130, 0.38, sm(Cr - 0.1 + i * 0.1, Cr + 0.2 + i * 0.1, u));
  }
  if (id === "s6") {
    // a gold "?" face, then on "talk" a phone with a green medical cross + TALK TO A DOCTOR
    const A = sm(-0.1, 0.15, u), St = at("s6", "stops"), Ta = at("s6", "talk"), Do = at("s6", "doctor");
    const F = 1 - sm(Ta - 0.1, Ta + 0.15, u);
    face(CX, 820, 120, A * F, 0, GOLD);
    zap(CX, 820, 130, sm(St - 0.1, St + 0.2, u) * F, GOLD);
    tag("STOPS YOUR DAY?", CX, 1050, GOLD, sm(St - 0.05, St + 0.25, u) * F, 40);
    const P = sm(Ta - 0.15, Ta + 0.15, u);
    phone(CX, 840, 340, 480, P, GREEN);
    medic(CX, 820, 90, sm(Ta, Ta + 0.25, u));
    tag("TALK TO A DOCTOR", CX, 1170, GREEN, sm(Do - 0.1, Do + 0.25, u), 40);
  }
  if (id === "s7") {
    // a calm planner with 2 green blocks and a small moon
    const A = sm(-0.1, 0.2, u), Pl = at("s7", "plan");
    planner(CX, 1040, 360, 280, A, VIOLET, [[1, 2, GREEN, sm(Pl - 0.2, Pl + 0.1, u)], [5, 2, GREEN, sm(Pl - 0.1, Pl + 0.2, u)]]);
    moon(CX + 230, 930, 46, A);
  }
  x.restore();

  if (id === "s1") words(["NEVER POWER", "THROUGH DAY 1"], RED, 410, 0.0, 1, 140, Math.max(flash(u, at("s1", "never")), flash(u, at("s1", "power")) * 0.6));
  if (id === "s2") words(["NO BREAK"], RED, 420, 0.0, 1, 150, flash(u, at("s2", "skip")) * 0.6);
  if (id === "s3") words(["IT HITS HARD"], RED, 420, 0.0, 1, 140, flash(u, at("s3", "hit")) * 0.6);
  if (id === "s4") words(["SEE IT COMING"], GREEN, 420, 0.0, 1, 130, flash(u, at("s4", "see")) * 0.6);
  if (id === "s5") words(["KEEP IT CLOSE"], GREEN, 420, 0.0, 1, 130, flash(u, at("s5", "heat")) * 0.6);
  if (id === "s6") words(["TOO MUCH PAIN?"], VIOLET, 420, 0.0, 1, 130, flash(u, at("s6", "doctor")) * 0.6);
  if (id === "s7") {
    words(["DAY 1 IS NOT", "A NORMAL DAY."], ORANGE, 560, 0.0, 1, 120, flash(u, at("s7", "normal")));
    words(["PLAN IT LIGHTER."], GOLD, 800, at("s7", "plan") - 0.15, 1, 120, flash(u, at("s7", "lighter")));
  }
  if (id === "s8") {
    const [c1 = "GET LUNA", c2 = "PERIOD RPG"] = BRAND.cta || [];
    const k = back(0.0, 0.35, u);
    x.save(); x.translate(CX, 590); x.scale(k, k);
    moon(0, 0, 130);
    x.strokeStyle = VIOLET; x.lineWidth = 10; x.beginPath(); x.arc(0, 0, 170, u * 2, u * 2 + 1.4); x.stroke();
    x.restore();
    words([c1], WHITE, 840, 0.15, 1, 130);
    words([c2], VIOLET, 990, 0.3, 1, 140);
    if (BRAND.sub) tag(BRAND.sub, CX, 1150, GREEN, sm(0.5, 0.75, u), 40);
  }
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["luna-day-one"] = Promise.resolve().then(() => draw(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => draw(e.detail.time));
