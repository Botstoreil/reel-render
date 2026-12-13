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
// ===== luna-doctor-notes (Luna 08): story part. Night-sky kit + props above are shared with luna-stop-guessing (05). =====
// Story: at the doctor your mind goes blank -> log dates, flow, pain; write questions; show your history. No medical claims.

function medCross(X, Y, s, c, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s); x.fillStyle = c; glow(c, 20);
  rr(-30, -90, 60, 180, 14); x.fill(); rr(-90, -30, 180, 60, 14); x.fill(); x.restore();
}
function phoneFrame(X, Y, s, c, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(X, Y); x.scale(s, s);
  x.fillStyle = "rgba(18,10,42,0.95)"; x.strokeStyle = c; x.lineWidth = 10; glow(c, 16);
  rr(-170, -300, 340, 600, 46); x.fill(); x.stroke(); x.shadowBlur = 0;
  x.fillStyle = c; rr(-50, -280, 100, 12, 6); x.fill();
  x.restore();
}
// a note card with n lines; lines appear with k (0..n)
function note(X, Y, s, c, a, k, n = 4) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(X, Y); x.scale(s, s);
  x.fillStyle = "rgba(18,10,42,0.94)"; x.strokeStyle = c; x.lineWidth = 8; glow(c, 14);
  rr(-170, -200, 340, 400, 26); x.fill(); x.stroke(); x.shadowBlur = 0;
  for (let i = 0; i < n; i++) {
    const f = cl(k - i); if (f <= 0) continue;
    x.fillStyle = c; x.beginPath(); x.arc(-120, -130 + i * 85, 12, 0, 6.28); x.fill();
    rr(-90, -142 + i * 85, 220 * f, 24, 12); x.fill();
  }
  x.restore();
}
function drop(X, Y, s, c, a) { if (a <= 0) return; x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s); x.fillStyle = c; glow(c, 14); x.beginPath(); x.moveTo(0, -30); x.quadraticCurveTo(28, 8, 0, 30); x.quadraticCurveTo(-28, 8, 0, -30); x.fill(); x.restore(); }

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
    // the doctor (green cross) and you walking in; "without your notes": an empty note card crossed out
    const Dr = on("s1", "doctor", u, 0.2, 0.2), Wo = on("s1", "without", u, 0.1, 0.3);
    medCross(760, 760, 0.8, GREEN, Dr);
    person(300, 1180, 0.95, "walk", VIOLET, sm(0, 0.2, u), u * 6);
    note(CX + 60, 1020, 0.6, DIM, Wo, 0);
    cross(CX + 60, 1020, 90, on("s1", "notes", u, 0.05, 0.4));
    tag("NO NOTES", CX + 60, 1180, RED, on("s1", "notes", u, 0.05, 0.3), 40);
  }
  if (id === "s2") {
    // "when was your last period?" -> a blank bubble
    const Pe = on("s2", "period", u, 0.4, 0.2), Bl = on("s2", "blank", u, 0.1, 0.3);
    medCross(820, 700, 0.55, GREEN, sm(0, 0.2, u));
    tag("LAST PERIOD?", 640, 860, GREEN, Pe, 40);
    person(300, 1200, 0.9, "walk", VIOLET, 1, 0);
    bubble(330, 760, 170, 90, VIOLET, on("s2", "mind", u, 0.1, 0.25));
    face(330, 760, 52, -1, RED, Bl);
    tag("BLANK", 330, 920, RED, Bl, 44);
  }
  if (id === "s3") {
    // guessing: question marks across the calendar; forgotten points fade out of a note
    const Gu = on("s3", "guess", u, 0.05, 0.5), Fo = on("s3", "forget", u, 0.05, 0.6);
    const Q = [4, 11, 16, 23];
    x.save(); x.translate(330, 1000); x.scale(0.55, 0.55); x.translate(-330, -1000);
    grid(330, 1000, VIOLET, sm(0, 0.25, u), (i) => (Q.includes(i) ? [ORANGE, "q", cl(Gu * 4 - Q.indexOf(i))] : null));
    x.restore();
    note(770, 1000 + shk(Fo * 0.2), 0.62, VIOLET, sm(0.1, 0.3, u), 4 - 2 * Fo);
    tag("GUESSING", 330, 760, RED, Gu, 40);
    tag("FORGOT HALF", 770, 760, RED, Fo, 40);
  }
  if (id === "s4") {
    // before you go: the calendar gets dates, a flow drop and a pain bolt
    const Da = on("s4", "dates", u, 0.1, 0.3), Fl = on("s4", "flow", u, 0.1, 0.3), Pa = on("s4", "pain", u, 0.1, 0.3);
    grid(CX, 1020, GREEN, sm(0, 0.25, u), (i) => (i >= 8 && i <= 12 ? [RED, "drop", cl(Da * 5 - (i - 8))] : null));
    tag("DATES", 230, 690, GREEN, Da, 40);
    drop(CX, 690, 1.2, RED, Fl); tag("FLOW", CX, 780, GREEN, Fl, 36);
    zig(720, 690, 140, 0, ORANGE, Pa); tag("PAIN", 790, 780, GREEN, Pa, 36);
  }
  if (id === "s5") {
    // write down your questions: a note fills with lines, each with a "?"
    const Qu = on("s5", "questions", u, 0.3, 0.5), Ro = on("s5", "room", u, 0.1, 0.3);
    note(CX, 1000, 0.95, GREEN, sm(0, 0.25, u), Qu * 4);
    for (let i = 0; i < 3; i++) { const k = cl(Qu * 4 - i); if (k <= 0) continue; x.save(); x.globalAlpha = k; x.fillStyle = ORANGE; x.font = FONT(64); x.textAlign = "center"; glow(ORANGE, 12); x.fillText("?", CX + 230, 900 + i * 80); x.restore(); }
    tag("YOUR QUESTIONS", CX, 690, GREEN, Qu, 40);
    check(CX + 250, 1200, 0.45, Ro);
  }
  if (id === "s6") {
    // open your history on the phone and show it to the doctor: real dates beat a guess
    const Op = on("s6", "history", u, 0.3, 0.3), Sh = on("s6", "show", u, 0.1, 0.3), Re = on("s6", "real", u, 0.05, 0.3);
    phoneFrame(400, 1000, 0.95, GREEN, sm(0, 0.25, u));
    x.save(); x.translate(400, 1010); x.scale(0.4, 0.4); x.translate(-400, -1010);
    grid(400, 1010, GREEN, Op, (i) => (i === 3 || i === 31 ? [RED, "drop", 1] : i === 17 ? [RED, "drop", 1] : null));
    x.restore();
    medCross(820, 760, 0.6, GREEN, Sh);
    arrow(600, 900, 760, 840, GREEN, Sh, 12);
    tag("REAL DATES", 400, 690, GREEN, Re, 42);
    check(820, 1060, 0.5, on("s6", "beat", u, 0.05, 0.3));
  }
  if (id === "s7") {
    note(CX, 1100, 0.7, GREEN, 0.8, 4);
    check(CX + 250, 1240, 0.45, on("s7", "guess", u, 0.05, 0.3));
  }
  x.restore();

  if (id === "s1") words(["NEVER GO IN", "WITHOUT NOTES"], RED, 345, 0.0, 1, 140, Math.max(flash(u, 0.05), flash(u, at("s1", "notes"))));
  if (id === "s2") words(["YOUR MIND", "GOES BLANK"], RED, 340, 0.0, 1, 140, flash(u, at("s2", "blank")) * 0.6);
  if (id === "s3") words(["GUESSED DATES"], RED, 340, 0.0, 1, 130, flash(u, at("s3", "guess")) * 0.6);
  if (id === "s4") words(["LOG BEFORE", "YOU GO"], GREEN, 340, 0.0, 1, 140, flash(u, at("s4", "log")) * 0.6);
  if (id === "s5") words(["WRITE YOUR", "QUESTIONS"], GREEN, 340, 0.0, 1, 140, flash(u, at("s5", "questions")) * 0.6);
  if (id === "s6") words(["SHOW YOUR", "HISTORY"], GREEN, 340, 0.0, 1, 140, flash(u, at("s6", "show")) * 0.6);
  if (id === "s7") {
    words(["BRING NOTES."], ORANGE, 560, 0.0, 1, 130, flash(u, 0.05));
    words(["NOT A GUESS."], ORANGE, 740, at("s7", "not") - 0.05, 1, 130, flash(u, at("s7", "guess")));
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
window.__hf.buildReady["luna-doctor-notes"] = Promise.resolve().then(() => draw(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => draw(e.detail.time));
