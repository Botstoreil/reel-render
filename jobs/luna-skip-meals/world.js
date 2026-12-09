// luna-skip-meals (Luna 04) - NIGHT SKY storybook style, helpers shared with luna-cramps.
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
    x.beginPath(); x.arc(Math.sin(b) * -170, -170 * Math.cos(b) - 40, 34, 0, 6.28); x.fill();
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

// ---------- food props (reel 04) ----------
function plate(X, Y, r, c, a = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.strokeStyle = c; x.lineWidth = 9; glow(c, 14);
  x.fillStyle = "rgba(18,10,42,0.92)"; x.beginPath(); x.arc(X, Y, r, 0, 6.28); x.fill(); x.stroke();
  x.lineWidth = 5; x.beginPath(); x.arc(X, Y, r * 0.72, 0, 6.28); x.stroke();
  x.lineWidth = 9; x.lineCap = "round";
  x.beginPath(); x.moveTo(X - r - 40, Y - r * 0.6); x.lineTo(X - r - 40, Y + r * 0.7); x.stroke(); // fork
  for (let i = -1; i <= 1; i++) { x.beginPath(); x.moveTo(X - r - 40 + i * 12, Y - r * 0.6); x.lineTo(X - r - 40 + i * 12, Y - r * 0.3); x.stroke(); }
  x.beginPath(); x.moveTo(X + r + 40, Y - r * 0.6); x.quadraticCurveTo(X + r + 58, Y - r * 0.2, X + r + 40, Y); x.lineTo(X + r + 40, Y + r * 0.7); x.stroke(); // knife
  x.restore();
}
function egg(X, Y, s, a) { if (a <= 0) return; x.save(); x.globalAlpha = a; x.translate(X, Y); x.scale(s, s); x.fillStyle = WHITE; glow(WHITE, 10); x.beginPath(); x.ellipse(0, 0, 52, 40, 0.2, 0, 6.28); x.fill(); x.fillStyle = GOLD; glow(GOLD, 12); x.beginPath(); x.arc(6, 2, 18, 0, 6.28); x.fill(); x.restore(); }
function donut(X, Y, s, a) { if (a <= 0) return; x.save(); x.globalAlpha = a; x.translate(X, Y); x.scale(s, s); x.strokeStyle = RED; x.lineWidth = 34; glow(RED, 18); x.beginPath(); x.arc(0, 0, 44, 0, 6.28); x.stroke(); x.strokeStyle = GOLD; x.lineWidth = 6; x.shadowBlur = 0; for (let i = 0; i < 7; i++) { const A = i * 0.9; x.beginPath(); x.moveTo(Math.cos(A) * 40, Math.sin(A) * 40); x.lineTo(Math.cos(A) * 52, Math.sin(A) * 52); x.stroke(); } x.restore(); }
function bowl(X, Y, c, a, kind) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(X, Y); x.strokeStyle = c; x.lineWidth = 9; glow(c, 14);
  x.fillStyle = "rgba(18,10,42,0.92)"; x.beginPath(); x.moveTo(-110, 0); x.lineTo(110, 0); x.quadraticCurveTo(100, 110, 0, 110); x.quadraticCurveTo(-100, 110, -110, 0); x.fill(); x.stroke();
  const r = rng(kind.length * 13);
  x.fillStyle = c;
  if (kind === "beans") for (let i = 0; i < 9; i++) { x.beginPath(); x.ellipse(-80 + r() * 160, -14 - r() * 34, 20, 13, r() * 3, 0, 6.28); x.fill(); }
  else if (kind === "lentils") for (let i = 0; i < 26; i++) { x.beginPath(); x.arc(-85 + r() * 170, -8 - r() * 30, 8, 0, 6.28); x.fill(); }
  else for (let i = 0; i < 4; i++) { x.save(); x.translate(-60 + i * 40, -30 - (i % 2) * 18); x.rotate(-0.6 + i * 0.4); x.beginPath(); x.ellipse(0, 0, 18, 40, 0, 0, 6.28); x.fill(); x.restore(); }
  x.restore();
}
function bottle(X, Y, s, a, lvl = 0.8) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(X, Y); x.scale(s, s); x.strokeStyle = BLUE; x.lineWidth = 9; glow(BLUE, 14);
  rr(-60, -150, 120, 300, 30); x.stroke(); rr(-28, -196, 56, 46, 10); x.stroke();
  x.fillStyle = "rgba(143,184,255,0.45)"; rr(-50, 140 - 280 * lvl, 100, 280 * lvl, 22); x.fill();
  x.restore();
}
function apple(X, Y, s, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(X, Y); x.scale(s, s); x.fillStyle = GREEN; glow(GREEN, 16);
  x.beginPath(); x.arc(-26, 10, 52, 0, 6.28); x.arc(26, 10, 52, 0, 6.28); x.fill();
  x.strokeStyle = "#a08060"; x.lineWidth = 8; x.lineCap = "round"; x.shadowBlur = 0; x.beginPath(); x.moveTo(0, -36); x.lineTo(6, -70); x.stroke();
  x.fillStyle = GREEN; x.beginPath(); x.ellipse(28, -62, 22, 10, -0.4, 0, 6.28); x.fill();
  x.restore();
}
function clockAt(X, Y, r, hours, c, a) { moonClock(X, Y, r, hours, c, a); }
// energy line: kind "spike" (sugar spike then crash) or "steady"
function eline(X0, X1, Y, H, k, kind, c, a = 1) {
  if (a <= 0 || k <= 0) return;
  const f = kind === "spike" ? (s) => 0.5 + 0.45 * Math.exp(-Math.pow((s - 0.3) / 0.1, 2)) - 0.42 * sm(0.38, 0.6, s) : (s) => 0.55 + 0.04 * Math.sin(s * 18);
  x.save(); x.globalAlpha = a; x.strokeStyle = c; x.lineWidth = 11; x.lineCap = "round"; glow(c, 18);
  x.beginPath(); const N = 90;
  for (let i = 0; i <= N * cl(k); i++) { const s = i / N, px = lerp(X0, X1, s), py = Y - H * f(s); i ? x.lineTo(px, py) : x.moveTo(px, py); }
  x.stroke();
  x.globalAlpha = a * 0.4; x.strokeStyle = DIM; x.lineWidth = 4; x.shadowBlur = 0; x.beginPath(); x.moveTo(X0, Y + 10); x.lineTo(X1, Y + 10); x.stroke();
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
    // period week: an empty plate gets the red cross on "skip"
    tag("PERIOD WEEK", CX, 660, VIOLET, on("s1", "period", u, 0.05, 0.3), 44);
    plate(CX, 960, 170, VIOLET, sm(0, 0.25, u));
    cross(CX, 960, 110, on("s1", "skip", u, 0.05, 0.4));
    tag("SKIPPED", 800, 1170, RED, on("s1", "meals", u, 0.05, 0.3), 42);
  }
  if (id === "s2") {
    // morning: breakfast crossed; then 4 pm: a donut
    const Br = on("s2", "breakfast", u, 0.05, 0.35), Su = on("s2", "sugar", u, 0.05, 0.35);
    plate(300, 1000, 110, VIOLET, sm(0, 0.25, u) * (1 - 0.5 * Su));
    egg(300, 1000, 1.0, sm(0, 0.25, u) * (1 - Br));
    cross(300, 1000, 80, Br);
    clockAt(300, 760, 70, 8, BLUE, sm(0, 0.25, u));
    tag("BREAKFAST", 300, 1190, RED, Br, 36);
    clockAt(760, 760, 70, 4, ORANGE, on("s2", "four", u, 0.1, 0.3));
    x.save(); const s = back(at("s2", "sugar") - 0.1, at("s2", "sugar") + 0.25, u); x.restore();
    donut(760, 1000, 1.4 * s, Su);
    tag("SUGAR", 760, 1190, RED, Su, 38);
  }
  if (id === "s3") {
    // sugar spike, then the crash; cravings get louder
    const Cr = on("s3", "crashes", u, 0.6, 0.3);
    eline(170, 850, 1120, 420, sm(0, at("s3", "crashes") + 0.3, u), "spike", RED, sm(0, 0.2, u));
    tag("ENERGY", 240, 640, ORANGE, on("s3", "energy", u, 0.05, 0.3), 40);
    tag("CRASH", 640, 1180, RED, on("s3", "crashes", u, 0.05, 0.3), 44);
    const Lo = on("s3", "cravings", u, 0.05, 0.6), Ld = on("s3", "louder", u, 0.05, 0.3);
    for (let i = 0; i < 3; i++) tag("CRAVINGS", 760 - i * 10, 760 - i * 0, RED, cl(Lo * 3 - i) * (i === 2 ? 1 : 0), 34 + i * 6 + Ld * 14);
    donut(820, 900 + shk(Ld * 0.6), 0.7, Lo * 0.9);
  }
  if (id === "s4") {
    // three regular meals with protein, energy flat and steady
    const Re = on("s4", "regular", u, 0.1, 0.7);
    const hrs = [8, 1, 7];
    for (let i = 0; i < 3; i++) {
      const k = cl(Re * 3 - i);
      const X = 230 + i * 280;
      clockAt(X, 640, 48, hrs[i], BLUE, k);
      plate(X, 820, 80, GREEN, k);
      egg(X, 820, 0.8, on("s4", "protein", u, 0.05, 0.3) * k);
    }
    tag("PROTEIN", CX, 960, GREEN, on("s4", "protein", u, 0.05, 0.3), 40);
    eline(170, 850, 1180, 200, on("s4", "energy", u, 0.1, 0.9), "steady", GREEN, sm(0, 0.25, u));
    tag("STEADY", 800, 1220, GREEN, on("s4", "steady", u, 0.05, 0.3), 40);
  }
  if (id === "s5") {
    // iron-rich foods, then why: you lose iron when you bleed
    tag("IRON-RICH", CX, 620, GREEN, on("s5", "iron", u, 0.05, 0.3), 44);
    bowl(230, 820, ORANGE, on("s5", "beans", u, 0.1, 0.3), "beans");
    tag("BEANS", 230, 980, ORANGE, on("s5", "beans", u, 0.05, 0.3), 34);
    bowl(CX, 820, GOLD, on("s5", "lentils", u, 0.1, 0.3), "lentils");
    tag("LENTILS", CX, 980, GOLD, on("s5", "lentils", u, 0.05, 0.3), 34);
    bowl(790, 820, GREEN, on("s5", "spinach", u, 0.1, 0.3), "spinach");
    tag("SPINACH", 790, 980, GREEN, on("s5", "spinach", u, 0.05, 0.3), 34);
    const Lo = on("s5", "lose", u, 0.05, 0.3), Bl = on("s5", "bleed", u, 0.05, 0.3);
    x.save(); x.globalAlpha = Lo; x.translate(CX, 1090 + Bl * 15); x.fillStyle = RED; glow(RED, 18);
    x.beginPath(); x.moveTo(0, -60); x.quadraticCurveTo(46, 0, 0, 40); x.quadraticCurveTo(-46, 0, 0, -60); x.fill(); x.restore();
    tag("IRON LEAVES WITH BLOOD", CX, 1200, VIOLET, Bl, 34);
  }
  if (id === "s6") {
    const Wa = on("s6", "water", u, 0.1, 0.3), Sn = on("s6", "snack", u, 0.1, 0.3);
    bottle(330, 940, 1.0, Wa, 0.8 + 0.03 * Math.sin(u * 4));
    tag("WATER", 330, 1170, BLUE, Wa, 40);
    apple(730, 960, 1.4 * back(at("s6", "snack") - 0.1, at("s6", "snack") + 0.25, u), Sn);
    tag("A SNACK YOU LIKE", 730, 1170, GREEN, Sn, 36);
    check(730, 760, 0.5, on("s6", "like", u, 0.05, 0.3));
  }
  if (id === "s7") {
    plate(CX, 1040, 150, GREEN, 0.85);
    egg(CX - 40, 1020, 0.9, 0.9);
    bowl(CX + 30, 1050, GREEN, 0.0, "spinach");
    check(CX + 120, 940, 0.45, on("s7", "fight", u, 0.05, 0.3));
  }
  x.restore();

  if (id === "s1") words(["NEVER SKIP", "MEALS"], RED, 345, 0.0, 1, 140, Math.max(flash(u, 0.05), flash(u, at("s1", "skip"))));
  if (id === "s2") words(["NO BREAKFAST,", "THEN SUGAR"], RED, 340, 0.0, 1, 140, flash(u, at("s2", "sugar")) * 0.6);
  if (id === "s3") words(["CRASH AND", "CRAVINGS"], RED, 340, 0.0, 1, 140, flash(u, at("s3", "crashes")) * 0.6);
  if (id === "s4") words(["REGULAR MEALS", "WITH PROTEIN"], GREEN, 340, 0.0, 1, 140, flash(u, at("s4", "protein")) * 0.6);
  if (id === "s5") words(["ADD", "IRON"], GREEN, 340, 0.0, 1, 140, flash(u, at("s5", "iron")) * 0.6);
  if (id === "s6") words(["WATER", "AND A SNACK"], GREEN, 340, 0.0, 1, 140, flash(u, at("s6", "snack")) * 0.6);
  if (id === "s7") {
    words(["FEED YOUR BODY."], ORANGE, 560, 0.0, 1, 130, flash(u, 0.05));
    words(["DON'T FIGHT IT."], ORANGE, 740, at("s7", "fight") - 0.25, 1, 130, flash(u, at("s7", "fight")));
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
window.__hf.buildReady["luna-skip-meals"] = Promise.resolve().then(() => draw(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => draw(e.detail.time));
