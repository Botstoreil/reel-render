// luna-one-missed-day (Luna 06) - NIGHT SKY storybook style, helpers shared with luna-cramps / luna-stop-guessing.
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

// ---------- habit props (reel 06) ----------
// a row of 7 log dots; st(i) -> 1 logged, 0 missed, k = reveal
function dots(Y, a, st, missC = RED) {
  if (a <= 0) return (i) => 0;
  const px = (i) => 180 + i * 110;
  x.save(); x.globalAlpha = a;
  for (let i = 0; i < 7; i++) {
    const s = st(i);
    if (s > 0.5) { x.fillStyle = VIOLET; glow(VIOLET, 16); x.beginPath(); x.arc(px(i), Y, 38, 0, 6.28); x.fill(); x.shadowBlur = 0; }
    else { x.strokeStyle = s < -0.5 ? DIM : missC; x.lineWidth = 7; x.setLineDash([10, 8]); x.beginPath(); x.arc(px(i), Y, 38, 0, 6.28); x.stroke(); x.setLineDash([]); }
  }
  x.restore();
  return px;
}
function flame(X, Y, s, a, c = ORANGE) {
  if (a <= 0) return;
  const w = 1 + 0.06 * Math.sin(curU * 12);
  x.save(); x.globalAlpha = a; x.translate(X, Y); x.scale(s * w, s / w);
  x.fillStyle = c; glow(c, 30);
  x.beginPath(); x.moveTo(0, -110); x.bezierCurveTo(60, -40, 80, 10, 60, 50); x.quadraticCurveTo(0, 110, -60, 50); x.bezierCurveTo(-80, 10, -40, -40, 0, -110); x.fill();
  x.fillStyle = GOLD; x.beginPath(); x.moveTo(0, -30); x.bezierCurveTo(30, 0, 40, 30, 28, 55); x.quadraticCurveTo(0, 80, -28, 55); x.bezierCurveTo(-40, 30, -30, 0, 0, -30); x.fill();
  x.restore();
}
function phone(X, Y, s, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(X, Y); x.scale(s, s);
  x.fillStyle = "rgba(18,10,42,0.95)"; x.strokeStyle = VIOLET; x.lineWidth = 10; glow(VIOLET, 16);
  rr(-170, -300, 340, 600, 50); x.fill(); x.stroke(); x.shadowBlur = 0;
  x.fillStyle = VIOLET; rr(-50, -280, 100, 16, 8); x.fill();
  x.restore();
}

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
    // a week of logs, yesterday empty; QUIT? gets crossed
    const Ye = on("s1", "yesterday", u, 0.05, 0.3);
    const px = dots(960, sm(0, 0.25, u), (i) => (i === 5 ? 0 : i < 5 ? 1 : -1));
    tag("YESTERDAY", px(5), 840, RED, Ye, 38);
    ring(px(5), 960, 60, RED, Ye, 7);
    const Qu = on("s1", "quit", u, 0.05, 0.3);
    tag("QUIT?", CX, 1130, RED, Qu, 54);
    cross(CX, 1130, 80, on("s1", "missed", u, 0.05, 0.4));
  }
  if (id === "s2") {
    // one missed day, then a week of misses, then the row goes grey: gave up
    const Da = on("s2", "day", u, 0.05, 0.3), Wk = on("s2", "week", u, 0.05, 0.3), Gi = on("s2", "give", u, 0.05, 0.4);
    for (let r = 0; r < 2; r++) {
      const Y = 820 + r * 170;
      dots(Y, (r === 0 ? sm(0, 0.25, u) : Wk) * (1 - 0.6 * Gi), (i) => (r === 0 ? (i < 3 ? 1 : i === 3 ? (Da > 0.5 ? 0 : 1) : i > 3 && Da > 0.5 ? 0 : -1) : 0), Gi > 0.5 ? DIM : RED);
    }
    tag("MISSED", 830, 700, RED, Da, 38);
    tag("GAVE UP", CX, 1180, RED, Gi, 50);
  }
  if (id === "s3") {
    // a month full of gaps; the prediction is just a question mark
    const Ga = on("s3", "gaps", u, 0.05, 0.4), Pr = on("s3", "predictions", u, 0.05, 0.3);
    const LOG = [0, 1, 2, 8, 9, 23];
    grid(CX, 960, VIOLET, sm(0, 0.25, u), (i) => (LOG.includes(i) ? [VIOLET, "glow", 1] : i === 31 ? [ORANGE, "q", Pr] : i < 30 ? [DIM, "q", Ga * 0.5] : null));
    tag("PREDICTION?", 760, 660, ORANGE, Pr, 38);
    cross(760, 660, 60, on("s3", "stop", u, 0.05, 0.4));
  }
  if (id === "s4") {
    // one tap on the phone: mood or flow is enough
    phone(CX, 1000, 0.8, sm(0, 0.25, u));
    const Ta = on("s4", "tap", u, 0.05, 0.3);
    const rp = cl((u - at("s4", "tap")) * 1.4);
    x.save(); x.globalAlpha = Ta; x.fillStyle = GREEN; glow(GREEN, 24); x.beginPath(); x.arc(CX, 960, 80, 0, 6.28); x.fill();
    x.fillStyle = "#120a2a"; x.font = FONT(44); x.textAlign = "center"; x.textBaseline = "middle"; x.shadowBlur = 0; x.fillText("LOG", CX, 962); x.restore();
    if (rp > 0 && rp < 1) { x.save(); x.globalAlpha = 1 - rp; x.strokeStyle = GREEN; x.lineWidth = 8; x.beginPath(); x.arc(CX, 960, 80 + rp * 110, 0, 6.28); x.stroke(); x.restore(); }
    face(CX - 80, 1160, 40, 1, GOLD, on("s4", "mood", u, 0.05, 0.3));
    const Fl = on("s4", "flow", u, 0.05, 0.3);
    x.save(); x.globalAlpha = Fl; x.fillStyle = RED; glow(RED, 14); x.translate(CX + 80, 1160); x.beginPath(); x.moveTo(0, -40); x.quadraticCurveTo(32, 4, 0, 34); x.quadraticCurveTo(-32, 4, 0, -40); x.fill(); x.restore();
    tag("TODAY", CX, 780, VIOLET, on("s4", "today", u, 0.05, 0.3), 40);
    check(830, 700, 0.5, on("s4", "enough", u, 0.05, 0.3));
  }
  if (id === "s5") {
    // the game: daily quest card, XP bar, streak flame
    const Ga = on("s5", "game", u, 0.05, 0.3), Qe = on("s5", "quests", u, 0.05, 0.3), Xp = on("s5", "xp", u, 0.05, 0.7), St = on("s5", "streak", u, 0.05, 0.3);
    x.save(); x.globalAlpha = Qe; x.fillStyle = "rgba(18,10,42,0.95)"; x.strokeStyle = GOLD; x.lineWidth = 7; glow(GOLD, 14); rr(170, 640, 680, 120, 26); x.fill(); x.stroke();
    x.shadowBlur = 0; x.fillStyle = GOLD; x.font = FONT(40); x.textAlign = "left"; x.textBaseline = "middle"; x.fillText("DAILY QUEST: LOG TODAY", 205, 702); x.restore();
    x.save(); x.globalAlpha = Xp > 0 ? 1 : 0; x.strokeStyle = VIOLET; x.lineWidth = 7; rr(170, 830, 680, 60, 30); x.stroke();
    x.fillStyle = VIOLET; glow(VIOLET, 16); rr(178, 838, 664 * lerp(0.15, 0.8, Xp), 44, 22); x.fill(); x.restore();
    tag("+XP", 760, 930, VIOLET, Xp, 40);
    flame(CX, 1130, 0.9 * back(at("s5", "streak") - 0.1, at("s5", "streak") + 0.3, u), St);
    tag("STREAK", 300, 1130, ORANGE, St, 42);
    tag("GAME ON", 300, 960, GREEN, Ga * (1 - Xp), 38);
  }
  if (id === "s6") {
    // every logged cycle fills the calendar; the next one glows, easy to read
    const Ev = on("s6", "every", u, 0.05, 1.0), Nx = on("s6", "next", u, 0.05, 0.3);
    const LOG = [0, 1, 2, 3, 4, 28];
    grid(CX, 960, GREEN, sm(0, 0.25, u), (i) => (LOG.includes(i) ? [RED, "drop", cl(Ev * 6 - LOG.indexOf(i))] : i >= 29 && i <= 31 ? [GREEN, "glow", Nx] : null));
    tag("NEXT ONE", 760, 660, GREEN, Nx, 40);
    check(300, 660, 0.45, on("s6", "easier", u, 0.05, 0.3));
  }
  if (id === "s7") {
    flame(CX, 1060, 1.0, 0.95);
    check(CX + 170, 930, 0.45, on("s7", "keep", u, 0.05, 0.3));
  }
  x.restore();

  if (id === "s1") words(["NEVER QUIT", "AFTER ONE MISS"], RED, 345, 0.0, 1, 140, Math.max(flash(u, 0.05), flash(u, at("s1", "quit"))));
  if (id === "s2") words(["A DAY, A WEEK,", "THEN NOTHING"], RED, 340, 0.0, 1, 140, flash(u, at("s2", "give")) * 0.6);
  if (id === "s3") words(["GAPS IN", "YOUR HISTORY"], RED, 340, 0.0, 1, 140, flash(u, at("s3", "gaps")) * 0.6);
  if (id === "s4") words(["JUST LOG", "TODAY"], GREEN, 340, 0.0, 1, 140, flash(u, at("s4", "today")) * 0.6);
  if (id === "s5") words(["MAKE IT", "A GAME"], GREEN, 340, 0.0, 1, 140, flash(u, at("s5", "game")) * 0.6);
  if (id === "s6") words(["EVERY CYCLE", "HELPS"], GREEN, 340, 0.0, 1, 140, flash(u, at("s6", "easier")) * 0.6);
  if (id === "s7") {
    words(["ONE TAP A DAY."], ORANGE, 560, 0.0, 1, 130, flash(u, 0.05));
    words(["KEEP THE STREAK."], ORANGE, 740, at("s7", "keep") - 0.05, 1, 130, flash(u, at("s7", "streak")));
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
window.__hf.buildReady["luna-one-missed-day"] = Promise.resolve().then(() => draw(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => draw(e.detail.time));
