// luna-stop-guessing (Luna 05) - NIGHT SKY storybook style, helpers shared with luna-cramps.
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
const on = (id, w, u, a = 0.1, b = 0.15, n = 1) => sm(at(id, w, n) - a, at(id, w, n) + b, u);

const RED = "#ff6f8a", GREEN = "#7ef0b0", VIOLET = "#c8a8ff", ORANGE = "#ffb86b", WHITE = "#ffffff", GOLD = "#ffe08a", DIM = "#6b5a99", BLUE = "#8fb8ff";
const SEA = ["#8fb8ff", "#7ef0b0", "#ffe08a", "#ffa27a"];
const CX = 510;
const cv = document.getElementById("world");
const x = cv.getContext("2d");
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const STARS = (() => { const r = rng(7), a = []; for (let i = 0; i < 140; i++) a.push([r() * 1080, r() * 1920, 0.8 + r() * 2.4, r() * 6.28]); return a; })();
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
function mix(a, b, k) { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], k))).join(",")})`; }
function glow(c, b) { x.shadowColor = c; x.shadowBlur = b; }

let curU = 0;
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
function ring(X, Y, r, c, a, w = 9) { if (a <= 0) return; x.save(); x.globalAlpha = cl(a); x.strokeStyle = c; x.lineWidth = w; glow(c, 16); x.beginPath(); x.arc(X, Y, r, -1.57, -1.57 + Math.PI * 2 * cl(a * 1.2)); x.stroke(); x.restore(); }
function arrow(x0, y0, x1, y1, c, k, w = 14) {
  if (k <= 0) return;
  const ex = lerp(x0, x1, cl(k)), ey = lerp(y0, y1, cl(k)), A = Math.atan2(y1 - y0, x1 - x0), h = w * 2.6;
  x.save(); x.strokeStyle = c; x.lineWidth = w; x.lineCap = "round"; x.lineJoin = "round"; glow(c, 12);
  x.beginPath(); x.moveTo(x0, y0); x.lineTo(ex, ey); x.stroke();
  x.beginPath(); x.moveTo(ex - h * Math.cos(A - 0.5), ey - h * Math.sin(A - 0.5)); x.lineTo(ex, ey); x.lineTo(ex - h * Math.cos(A + 0.5), ey - h * Math.sin(A + 0.5)); x.stroke();
  x.restore();
}
function cross(X, Y, r, k, c = RED) {
  if (k <= 0) return;
  x.save(); x.strokeStyle = c; x.lineWidth = 22; x.lineCap = "round"; glow(c, 16);
  const a = cl(k * 2), b = cl(k * 2 - 1);
  x.beginPath(); x.moveTo(X - r, Y - r); x.lineTo(lerp(X - r, X + r, a), lerp(Y - r, Y + r, a)); x.stroke();
  if (b > 0) { x.beginPath(); x.moveTo(X + r, Y - r); x.lineTo(lerp(X + r, X - r, b), lerp(Y - r, Y + r, b)); x.stroke(); }
  x.restore();
}
function check(X, Y, s, a, c = GREEN) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s); x.lineCap = "round"; x.strokeStyle = c; x.lineWidth = 20; glow(c, 16);
  x.beginPath(); x.arc(0, 0, 70, 0, Math.PI * 2 * cl(a * 1.3)); x.stroke(); x.beginPath(); x.moveTo(-36, 4); x.lineTo(-10, 30); x.lineTo(38, -26); x.stroke(); x.restore();
}
function face(X, Y, r, mood, c, a = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.strokeStyle = c; x.lineWidth = 9; x.lineCap = "round"; glow(c, 12);
  x.beginPath(); x.arc(X, Y, r, 0, 6.28); x.stroke();
  x.fillStyle = c; x.beginPath(); x.arc(X - r * 0.35, Y - r * 0.2, 7, 0, 6.28); x.arc(X + r * 0.35, Y - r * 0.2, 7, 0, 6.28); x.fill();
  x.beginPath(); if (mood > 0) x.arc(X, Y + r * 0.1, r * 0.45, 0.3, Math.PI - 0.3); else x.arc(X, Y + r * 0.6, r * 0.4, Math.PI + 0.4, -0.4); x.stroke();
  x.restore();
}
// zigzag cramp bolt around a point
function zig(X, Y, len, ang, c, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.rotate(ang); x.strokeStyle = c; x.lineWidth = 10; x.lineCap = "round"; x.lineJoin = "round"; glow(c, 16);
  x.beginPath(); x.moveTo(0, 0);
  const n = 4; for (let i = 1; i <= n; i++) x.lineTo((len * i) / n, (i % 2 ? -1 : 1) * 16);
  x.stroke(); x.restore();
}
// torso outline seen from the front (belly), for s1 and s4
function torso(X, Y, c, a = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.strokeStyle = c; x.lineWidth = 10; glow(c, 12); x.lineCap = "round";
  x.beginPath(); x.moveTo(X - 150, Y - 260); x.quadraticCurveTo(X - 110, Y - 60, X - 165, Y + 140); x.quadraticCurveTo(X - 170, Y + 230, X - 140, Y + 260); x.stroke();
  x.beginPath(); x.moveTo(X + 150, Y - 260); x.quadraticCurveTo(X + 110, Y - 60, X + 165, Y + 140); x.quadraticCurveTo(X + 170, Y + 230, X + 140, Y + 260); x.stroke();
  x.fillStyle = c; x.beginPath(); x.arc(X, Y + 60, 8, 0, 6.28); x.fill(); // navel
  x.restore();
}
// stick person: pose "curl" (lying curled on side), "stretch" (side bend), "walk"
function person(X, Y, s, pose, c, a = 1, ph = 0) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(X, Y); x.scale(s, s); x.strokeStyle = c; x.fillStyle = c; x.lineWidth = 14; x.lineCap = "round"; x.lineJoin = "round"; glow(c, 14);
  const L = (pts) => { x.beginPath(); x.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) x.lineTo(pts[i], pts[i + 1]); x.stroke(); };
  if (pose === "curl") {
    x.beginPath(); x.arc(-110, -20, 34, 0, 6.28); x.fill();
    x.beginPath(); x.moveTo(-76, -10); x.quadraticCurveTo(0, 30, 60, -10); x.stroke(); // curved back
    L([60, -10, 20, -50, 70, -80]); // knees up to chest
    L([-50, 10, -10, -40, 20, -50]); // arms hugging knees
  } else if (pose === "stretch") {
    const b = 0.35 * Math.sin(ph); // side bend
    x.beginPath(); x.arc(Math.sin(b) * -190, -190 * Math.cos(b), 34, 0, 6.28); x.fill();
    L([0, 0, Math.sin(b) * -150, -150 * Math.cos(b)]);
    const sx = Math.sin(b) * -120, sy = -120 * Math.cos(b);
    L([sx, sy, sx - Math.sin(b) * 120 - 20, sy - 120]); L([sx, sy, sx - Math.sin(b) * 120 + 20, sy - 120]); // arms up
    L([0, 0, -50, 140]); L([0, 0, 50, 140]);
  } else {
    const sw = Math.sin(ph) * 0.5;
    x.beginPath(); x.arc(0, -200, 34, 0, 6.28); x.fill();
    L([0, -160, 0, 0]);
    L([0, -130, Math.sin(sw) * 80, -130 + Math.cos(sw) * 80]); L([0, -130, -Math.sin(sw) * 80, -130 + Math.cos(sw) * 80]);
    L([0, 0, Math.sin(-sw) * 140, Math.cos(sw) * 140]); L([0, 0, Math.sin(sw) * 140, Math.cos(sw) * 140]);
  }
  x.restore();
}
function moonClock(X, Y, r, hours, c, a = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(X, Y); x.strokeStyle = c; x.lineWidth = 9; glow(c, 14); x.lineCap = "round";
  x.fillStyle = "rgba(18,10,42,0.9)"; x.beginPath(); x.arc(0, 0, r, 0, 6.28); x.fill(); x.stroke();
  for (let i = 0; i < 12; i++) { const A = i * Math.PI / 6; x.beginPath(); x.moveTo(Math.cos(A) * r * 0.8, Math.sin(A) * r * 0.8); x.lineTo(Math.cos(A) * r * 0.9, Math.sin(A) * r * 0.9); x.stroke(); }
  const H = -Math.PI / 2 + (hours / 12) * Math.PI * 2, M = -Math.PI / 2 + (hours % 1) * Math.PI * 2;
  x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(H) * r * 0.5, Math.sin(H) * r * 0.5); x.stroke();
  x.lineWidth = 6; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(M) * r * 0.75, Math.sin(M) * r * 0.75); x.stroke();
  x.restore();
}
function steam(X, Y, h, c, a, t) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a) * 0.9; x.strokeStyle = c; x.lineWidth = 8; x.lineCap = "round"; glow(c, 12);
  for (let k = 0; k < 3; k++) {
    const ox = (k - 1) * 46, ph = t * 3 + k;
    x.beginPath(); x.moveTo(X + ox, Y);
    for (let i = 1; i <= 10; i++) x.lineTo(X + ox + Math.sin(ph + i * 0.7) * 14, Y - (h * i) / 10);
    x.stroke();
  }
  x.restore();
}
// a moon (brand mark)
function moon(X, Y, r, a = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(X, Y);
  x.fillStyle = "#f4ecff"; glow("#f4ecff", 30); x.beginPath(); x.arc(0, 0, r, 0, 6.28); x.fill();
  x.shadowBlur = 0; x.fillStyle = "#22124a"; x.beginPath(); x.arc(r * 0.42, -r * 0.27, r * 0.86, 0, 6.28); x.fill();
  x.restore();
}

// ---------- calendar / bag props (reel 05) ----------
// month grid 7 x 5; mark(i) returns [color, kind] or null; kind "drop" | "q" | "glow"
function grid(X, Y, c, a, mark = () => null) {
  if (a <= 0) return (i) => [0, 0];
  const cw = 92, ch = 70, x0 = X - (7 * cw) / 2, y0 = Y - (5 * ch) / 2;
  const pos = (i) => [x0 + (i % 7) * cw + cw / 2, y0 + Math.floor(i / 7) * ch + ch / 2];
  x.save(); x.globalAlpha = a;
  x.fillStyle = "rgba(18,10,42,0.92)"; rr(x0 - 20, y0 - 80, 7 * cw + 40, 5 * ch + 100, 26); x.fill();
  x.strokeStyle = c; x.lineWidth = 7; glow(c, 12); x.stroke(); x.shadowBlur = 0;
  x.fillStyle = c; rr(x0 - 20, y0 - 80, 7 * cw + 40, 60, 26); x.fill();
  for (let i = 0; i < 35; i++) {
    const [px, py] = pos(i), m = mark(i);
    x.globalAlpha = a; x.strokeStyle = DIM; x.lineWidth = 3; rr(px - 40, py - 30, 80, 60, 12); x.stroke();
    if (!m) continue;
    const [mc, kind, k = 1] = m; if (k <= 0) continue;
    x.globalAlpha = a * cl(k);
    if (kind === "drop") { x.fillStyle = mc; glow(mc, 14); x.beginPath(); x.moveTo(px, py - 26); x.quadraticCurveTo(px + 24, py + 6, px, py + 24); x.quadraticCurveTo(px - 24, py + 6, px, py - 26); x.fill(); x.shadowBlur = 0; }
    else if (kind === "q") { x.fillStyle = mc; x.font = FONT(52); x.textAlign = "center"; x.textBaseline = "middle"; glow(mc, 12); x.fillText("?", px, py + 3); x.shadowBlur = 0; }
    else { x.fillStyle = mc; x.globalAlpha = a * cl(k) * 0.45; glow(mc, 20); rr(px - 40, py - 30, 80, 60, 12); x.fill(); x.shadowBlur = 0; x.globalAlpha = a * cl(k); x.strokeStyle = mc; x.lineWidth = 6; rr(px - 40, py - 30, 80, 60, 12); x.stroke(); }
  }
  x.restore();
  return pos;
}
function bag(X, Y, s, c, a, open = 0) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(X, Y); x.scale(s, s); x.strokeStyle = c; x.lineWidth = 10; glow(c, 14); x.lineJoin = "round";
  x.fillStyle = "rgba(18,10,42,0.92)";
  x.beginPath(); x.moveTo(-150, -60); x.lineTo(150, -60); x.lineTo(130, 120); x.lineTo(-130, 120); x.closePath(); x.fill(); x.stroke();
  x.beginPath(); x.arc(0, -60, 80, Math.PI, 0); x.stroke(); // handle
  if (open > 0) { x.beginPath(); x.moveTo(-150, -60); x.lineTo(-150 - 40 * open, -60 - 70 * open); x.lineTo(150 + 40 * open, -60 - 70 * open); x.lineTo(150, -60); x.stroke(); }
  x.restore();
}
function kit(X, Y, s, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(X, Y); x.scale(s, s);
  x.fillStyle = VIOLET; glow(VIOLET, 18); rr(-90, -55, 180, 110, 26); x.fill(); x.shadowBlur = 0;
  x.fillStyle = "#120a2a"; rr(-70, -14, 140, 8, 4); x.fill(); // zip
  x.fillStyle = RED; x.beginPath(); x.moveTo(0, 6); x.quadraticCurveTo(16, 26, 0, 42); x.quadraticCurveTo(-16, 26, 0, 6); x.fill();
  x.restore();
}
function bubble(X, Y, w, h, c, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.strokeStyle = c; x.lineWidth = 8; glow(c, 14); x.fillStyle = "rgba(18,10,42,0.92)";
  x.beginPath(); x.ellipse(X, Y, w, h, 0, 0, 6.28); x.fill(); x.stroke();
  x.beginPath(); x.arc(X - w * 0.6, Y + h + 30, 18, 0, 6.28); x.fill(); x.stroke();
  x.beginPath(); x.arc(X - w * 0.8, Y + h + 70, 10, 0, 6.28); x.fill(); x.stroke();
  x.restore();
}
// ===== luna-mood-log (Luna 07): story part. Night-sky kit + props above are shared with luna-stop-guessing (05). =====
// Story: moody the same week every month -> log mood daily with one tap, see if low days line up with the cycle; if it disrupts life, see a doctor. No medical claims.

function phoneFrame(X, Y, s, c, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(X, Y); x.scale(s, s);
  x.fillStyle = "rgba(18,10,42,0.95)"; x.strokeStyle = c; x.lineWidth = 10; glow(c, 16);
  rr(-170, -300, 340, 600, 46); x.fill(); x.stroke(); x.shadowBlur = 0;
  x.fillStyle = c; rr(-50, -280, 100, 12, 6); x.fill();
  x.restore();
}
function medCross(X, Y, s, c, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s); x.fillStyle = c; glow(c, 20);
  rr(-30, -90, 60, 180, 14); x.fill(); rr(-90, -30, 180, 60, 14); x.fill(); x.restore();
}
// mood dots per day across 3 cycles; low days at the same spot each cycle
const LOW = [[19, 20, 21], [20, 21, 22], [19, 20, 21, 22]];

function draw(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  sky(t);
  const cut = 1 - sm(-LEAD, 0.22 - LEAD, u);
  const z = 1 + 0.035 * cl(u / Math.max(1, d)) + 0.05 * cut * cut;
  x.save(); x.translate(CX, 900); x.scale(z, z); x.translate(-CX, -900);
  const shk = (k) => k * 6 * Math.sin(u * 47) + k * 3 * Math.sin(u * 71);

  if (id === "s1") {
    // the same week glows red in the month; a sad face; on "brush" it is swept away
    const Wk = on("s1", "week", u, 0.15, 0.4), Br = on("s1", "brush", u, 0.05, 0.35);
    grid(CX, 1050, VIOLET, sm(0, 0.25, u), (i) => (i >= 21 && i <= 25 ? [RED, "glow", cl(Wk * 5 - (i - 21))] : null));
    face(lerp(780, 1250, Br), 690, 70, -1, RED, sm(0.05, 0.3, u));
    tag("SAME WEEK", 300, 700, RED, Wk * (1 - Br * 0.5), 44);
    arrow(560, 690, 760, 690, ORANGE, Br, 12);
  }
  if (id === "s2") {
    // you snap at someone (zigzags), then "it came from nowhere"
    const Sn = on("s2", "snap", u, 0.05, 0.2), No = on("s2", "nowhere", u, 0.1, 0.3);
    person(330, 1180, 0.95, "walk", RED, sm(0, 0.2, u), 0.6);
    person(720, 1180, 0.95, "walk", BLUE, sm(0, 0.2, u), -0.6);
    for (let i = 0; i < 3; i++) zig(400, 930 - i * 40, 220, -0.15 + i * 0.15, RED, Sn * (0.7 + 0.3 * Math.sin(u * 20 + i)));
    tag("SNAP!", CX, 760, RED, Sn, 48);
    bubble(300, 650, 190, 80, VIOLET, No);
    tag("FROM NOWHERE?", 300, 650, VIOLET, No, 36);
  }
  if (id === "s3") {
    // next month the same days light up red again -> surprise
    const Ag = on("s3", "again", u, 0.2, 0.3), Su = on("s3", "surprise", u, 0.05, 0.3);
    grid(CX, 1020 + shk(Su * 0.4), VIOLET, sm(0, 0.25, u), (i) => (i >= 20 && i <= 24 ? [RED, "glow", cl(Ag * 5 - (i - 20))] : i === 13 ? [GOLD, "glow", 0.6] : null));
    tag("NEXT MONTH", CX, 660, ORANGE, on("s3", "next", u, 0.05, 0.25), 44);
    tag("SURPRISE!", 760, 760, RED, Su, 46);
  }
  if (id === "s4") {
    // a phone: two mood faces; one tap picks how you feel today
    const Tp = on("s4", "tap", u, 0.15, 0.1), Ev = on("s4", "every", u, 0.05, 0.3);
    phoneFrame(CX, 1000, 1.0, VIOLET, sm(0, 0.25, u));
    face(CX - 80, 930, 52, 1, GREEN, sm(0.1, 0.35, u));
    face(CX + 80, 930, 52, -1, RED, sm(0.15, 0.4, u));
    ring(CX + 80, 930, 78, WHITE, Tp, 8);
    tag("TODAY?", CX, 1100, VIOLET, on("s4", "mood", u, 0.1, 0.2), 40);
    tag("EVERY DAY", 300, 690, GREEN, Ev, 40);
    tag("ONE TAP", 760, 690, GREEN, Tp, 44);
  }
  if (id === "s5") {
    // three cycles as rows of mood dots; the low (red) days line up in a column
    const Cy = sm(0.05, at("s5", "cycles") + 0.3, u), Lu = on("s5", "line", u, 0.15, 0.3);
    for (let r = 0; r < 3; r++) {
      const k = cl(Cy * 3 - r); if (k <= 0) continue;
      for (let i = 0; i < 28; i++) {
        const low = LOW[r].includes(i), px = 140 + i * 27.5, py = 720 + r * 130;
        if (i / 28 > k) continue;
        x.save(); x.fillStyle = low ? RED : SEA[r]; glow(low ? RED : SEA[r], 10); x.globalAlpha = low ? 1 : 0.55;
        x.beginPath(); x.arc(px, py, low ? 11 : 8, 0, 6.28); x.fill(); x.restore();
      }
      tag(`CYCLE ${r + 1}`, 190, 670 + r * 130, SEA[r], k, 26);
    }
    const lx = 140 + 20.5 * 27.5;
    x.save(); x.globalAlpha = Lu; x.strokeStyle = WHITE; x.lineWidth = 7; x.setLineDash([16, 12]); glow(WHITE, 10);
    x.beginPath(); x.moveTo(lx, 640); x.lineTo(lx, 1060); x.stroke(); x.restore();
    ring(lx, 850, 150, GREEN, Lu, 8);
    tag("LOW DAYS LINE UP", CX, 1160, GREEN, on("s5", "low", u, 0.1, 0.3), 40);
  }
  if (id === "s6") {
    // a heavy low mood weighing on life -> talk to a doctor (green cross)
    const Wa = on("s6", "way", u, 0.1, 0.3), Dr = on("s6", "doctor", u, 0.3, 0.2);
    face(330, 880, 90, -1, RED, sm(0, 0.25, u) * (1 - 0.4 * Dr));
    tag("GETS IN THE WAY", 330, 1060, RED, Wa, 36);
    arrow(470, 880, 620, 880, GREEN, on("s6", "talk", u, 0.1, 0.4), 12);
    medCross(760, 880, 1.0, GREEN, Dr);
    tag("TALK TO A DOCTOR", 740, 1060, GREEN, Dr, 34);
  }
  if (id === "s7") {
    for (let r = 0; r < 3; r++) for (let i = 0; i < 28; i++) {
      const low = LOW[r].includes(i);
      x.save(); x.globalAlpha = 0.7; x.fillStyle = low ? RED : SEA[r]; x.beginPath(); x.arc(140 + i * 27.5, 1000 + r * 90, low ? 10 : 7, 0, 6.28); x.fill(); x.restore();
    }
    check(CX + 250, 1240, 0.45, on("s7", "pattern", u, 0.05, 0.3));
  }
  x.restore();

  if (id === "s1") words(["NEVER BRUSH", "OFF YOUR MOOD"], RED, 345, 0.0, 1, 140, Math.max(flash(u, 0.05), flash(u, at("s1", "brush"))));
  if (id === "s2") words(["\"CAME FROM", "NOWHERE\""], RED, 340, 0.0, 1, 140, flash(u, at("s2", "nowhere")) * 0.6);
  if (id === "s3") words(["AGAIN.", "SAME WEEK"], RED, 340, 0.0, 1, 140, flash(u, at("s3", "again")) * 0.6);
  if (id === "s4") words(["LOG YOUR", "MOOD DAILY"], GREEN, 340, 0.0, 1, 140, flash(u, at("s4", "tap")) * 0.6);
  if (id === "s5") words(["SEE THE", "PATTERN"], GREEN, 340, 0.0, 1, 140, flash(u, at("s5", "line")) * 0.6);
  if (id === "s6") words(["TOO MUCH?", "SEE A DOCTOR"], GREEN, 340, 0.0, 1, 140, flash(u, at("s6", "doctor")) * 0.6);
  if (id === "s7") {
    words(["LOG IT."], ORANGE, 560, 0.0, 1, 130, flash(u, 0.05));
    words(["SEE THE PATTERN."], ORANGE, 740, at("s7", "see") - 0.05, 1, 130, flash(u, at("s7", "pattern")));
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
window.__hf.buildReady["luna-mood-log"] = Promise.resolve().then(() => draw(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => draw(e.detail.time));
