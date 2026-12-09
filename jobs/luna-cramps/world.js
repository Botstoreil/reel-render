// luna-cramps (Luna 03) - NIGHT SKY storybook style (helpers shared with luna-four-seasons / luna-not-lazy).
// NEVER JUST TOUGH IT OUT: cramps at night; warmth, gentle movement, and a doctor when pain stops your day.
// s1 belly with cramp zigzags + TOUGH IT OUT crossed. s2 bed at night, curled figure, clock ticking. s3 empty sleep bar,
// next day page heavy. s4 heating pad + warm bath with steam. s5 stretching figure + walking figure. s6 calendar day
// crossed by pain -> doctor cross. s7 end card, s8 brand. Time only from hf-seek.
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
    // the belly with cramp bolts pulsing; the badge TOUGH IT OUT gets crossed
    const Cr = on("s1", "cramps", u, 0.05, 0.3);
    torso(CX, 980, VIOLET, sm(0, 0.25, u));
    const p = 0.6 + 0.4 * Math.abs(Math.sin(u * 6));
    zig(CX - 40, 1060, 120, -0.3, RED, Cr * p); zig(CX + 40, 1060, 120, Math.PI + 0.3, RED, Cr * p); zig(CX, 1100, 90, Math.PI / 2, RED, Cr * p);
    ring(CX, 1070, 120, RED, Cr * 0.8, 7);
    tag("CRAMPS", CX, 760, RED, Cr, 46);
    moonClock(830, 680, 70, 2.5, BLUE, on("s1", "up", u, 0.05, 0.3));
    const To = on("s1", "tough", u, 0.05, 0.3);
    tag("TOUGH IT OUT", 300, 1300, ORANGE, To, 40);
    cross(300, 1300, 80, on("s1", "every", u, 0.05, 0.4));
  }
  if (id === "s2") {
    // a bed at night, a curled figure, the clock hands keep moving
    const A0 = sm(0, 0.25, u);
    x.save(); x.globalAlpha = A0;
    x.fillStyle = "rgba(18,10,42,0.95)"; x.strokeStyle = VIOLET; x.lineWidth = 8; glow(VIOLET, 12);
    rr(170, 1000, 700, 120, 24); x.fill(); x.stroke(); // mattress
    x.beginPath(); x.moveTo(170, 940); x.lineTo(170, 1220); x.moveTo(870, 1010); x.lineTo(870, 1220); x.stroke(); // legs/head
    x.fillStyle = "#3a2a66"; rr(200, 950, 150, 56, 22); x.fill(); // pillow
    x.restore();
    person(560, 975, 1.0 + 0.02 * Math.sin(u * 5), "curl", RED, on("s2", "curled", u, 0.15, 0.3) * 0.6 + A0 * 0.4);
    zig(600, 985, 70, -0.6, RED, on("s2", "curled", u, 0.05, 0.3) * (0.5 + 0.5 * Math.abs(Math.sin(u * 7))));
    face(320, 760, 60, -1, ORANGE, on("s2", "awake", u, 0.05, 0.3));
    tag("AWAKE", 320, 640, ORANGE, on("s2", "awake", u, 0.05, 0.3), 40);
    moonClock(760, 720, 90, 1 + 2.5 * sm(0, d, u), BLUE, A0);
    tag("HOPING...", 760, 860, DIM === "" ? WHITE : VIOLET, on("s2", "hoping", u, 0.05, 0.3), 38);
  }
  if (id === "s3") {
    // sleep bar near empty, then the next-day page looks heavy
    const Ba = on("s3", "badly", u, 0.05, 0.5);
    x.save(); x.globalAlpha = sm(0, 0.25, u);
    x.strokeStyle = BLUE; x.lineWidth = 8; glow(BLUE, 12); rr(170, 640, 680, 90, 40); x.stroke();
    x.fillStyle = RED; glow(RED, 14); rr(180, 650, 660 * lerp(0.9, 0.18, Ba), 70, 34); x.fill();
    x.restore();
    tag("SLEEP", 230, 580, BLUE, sm(0, 0.25, u), 38);
    const Nx = on("s3", "next", u, 0.05, 0.4), Hd = on("s3", "harder", u, 0.05, 0.3);
    x.save(); x.globalAlpha = Nx; x.translate(CX + shk(Hd * 0.5), 1060);
    x.fillStyle = "rgba(18,10,42,0.95)"; rr(-210, -200, 420, 400, 26); x.fill(); x.strokeStyle = RED; x.lineWidth = 7; x.stroke();
    x.fillStyle = RED; rr(-210, -200, 420, 70, 26); x.fill();
    x.fillStyle = "#120a2a"; x.font = FONT(42); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("TOMORROW", 0, -163);
    for (let i = 0; i < 4; i++) { x.fillStyle = ORANGE; x.globalAlpha = Nx * (0.5 + 0.5 * Hd); rr(-170, -100 + i * 66, 340, 40, 14); x.fill(); }
    x.restore();
    face(CX, 1060, 70, -1, RED, Hd);
    tag("EVEN HARDER", 700, 1310, RED, Hd, 40);
  }
  if (id === "s4") {
    // warmth: heating pad on the lower belly, then a warm bath with steam
    torso(330, 1010, VIOLET, sm(0, 0.25, u) * 0.9);
    const Pa = on("s4", "pad", u, 0.1, 0.3);
    x.save(); x.globalAlpha = Pa; x.translate(330, 1110 - (1 - Pa) * 80);
    x.fillStyle = ORANGE; glow(ORANGE, 30); rr(-110, -55, 220, 110, 30); x.fill();
    x.shadowBlur = 0; x.strokeStyle = "#120a2a"; x.lineWidth = 5;
    for (let i = -1; i <= 1; i++) { x.beginPath(); x.moveTo(-90, i * 26); x.lineTo(90, i * 26); x.stroke(); }
    x.restore();
    steam(330, 1030, 120, ORANGE, Pa * 0.8, u);
    tag("HEATING PAD", 330, 1340, ORANGE, Pa, 36);
    const Ba = on("s4", "bath", u, 0.1, 0.3);
    x.save(); x.globalAlpha = Ba; x.translate(760, 1080);
    x.strokeStyle = BLUE; x.lineWidth = 10; glow(BLUE, 14);
    x.fillStyle = "rgba(143,184,255,0.25)"; x.beginPath(); x.moveTo(-130, -30); x.lineTo(130, -30); x.quadraticCurveTo(130, 100, 0, 100); x.quadraticCurveTo(-130, 100, -130, -30); x.fill(); x.stroke();
    x.beginPath(); x.moveTo(-90, 100); x.lineTo(-100, 130); x.moveTo(90, 100); x.lineTo(100, 130); x.stroke();
    x.restore();
    steam(760, 1030, 150, WHITE, Ba, u);
    tag("WARM BATH", 760, 1340, BLUE, Ba, 36);
    ring(330, 1110, 150, GREEN, on("s4", "belly", u, 0.05, 0.3), 7);
  }
  if (id === "s5") {
    // gentle stretching (left), a short walk (right) with footsteps
    const St = on("s5", "stretching", u, 0.1, 0.3), Wa = on("s5", "walk", u, 0.1, 0.3);
    person(330, 1120, 1.15, "stretch", GREEN, St, u * 2.2);
    tag("STRETCH", 330, 1340, GREEN, St, 38);
    const wx = 690 + 90 * sm(at("s5", "walk"), d, u);
    person(wx, 1160, 1.0, "walk", GREEN, Wa, u * 7);
    for (let i = 0; i < 4; i++) { const k = cl((u - at("s5", "walk")) * 3 - i); if (k <= 0) continue; x.save(); x.globalAlpha = k * 0.7; x.fillStyle = GREEN; x.beginPath(); x.ellipse(620 + i * 50, 1320 + (i % 2) * 18, 16, 9, 0, 0, 6.28); x.fill(); x.restore(); }
    tag("SHORT WALK", 760, 700, GREEN, Wa, 38);
    check(CX, 760, 0.55, on("s5", "helps", u, 0.05, 0.3));
  }
  if (id === "s6") {
    // a normal day crossed out by pain, then the doctor cross
    const Pa = on("s6", "pain", u, 0.05, 0.3), Sp = on("s6", "stops", u, 0.05, 0.4);
    x.save(); x.globalAlpha = sm(0, 0.25, u) * (1 - 0.5 * on("s6", "doctor", u, 0.1, 0.4)); x.translate(330 + shk(Pa * 0.4), 1020);
    x.fillStyle = "rgba(18,10,42,0.95)"; rr(-170, -180, 340, 360, 26); x.fill(); x.strokeStyle = VIOLET; x.lineWidth = 7; x.stroke();
    x.fillStyle = VIOLET; rr(-170, -180, 340, 70, 26); x.fill();
    x.fillStyle = "#120a2a"; x.font = FONT(40); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("MY DAY", 0, -143);
    for (let i = 0; i < 3; i++) { x.fillStyle = BLUE; rr(-130, -80 + i * 70, 260, 42, 14); x.fill(); }
    x.restore();
    zig(330, 1020, 140, -2.5, RED, Pa); zig(330, 1020, 140, 0.6, RED, Pa);
    cross(330, 1020, 120, Sp);
    tag("PAIN STOPS IT", 330, 1300, RED, Sp, 38);
    const Dr = on("s6", "doctor", u, 0.15, 0.3);
    arrow(540, 1020, 640, 1020, GREEN, on("s6", "talk", u, 0.05, 0.4), 12);
    x.save(); x.globalAlpha = Dr; x.translate(790, 1020); const s = back(at("s6", "doctor") - 0.15, at("s6", "doctor") + 0.25, u); x.scale(s, s);
    x.fillStyle = "rgba(18,10,42,0.95)"; x.beginPath(); x.arc(0, 0, 130, 0, 6.28); x.fill(); x.strokeStyle = GREEN; x.lineWidth = 10; glow(GREEN, 20); x.stroke();
    x.fillStyle = GREEN; rr(-26, -80, 52, 160, 10); x.fill(); rr(-80, -26, 160, 52, 10); x.fill();
    x.restore();
    tag("DOCTOR", 790, 1220, GREEN, Dr, 40);
  }
  if (id === "s7") {
    torso(CX, 1180, VIOLET, 0.6);
    x.save(); x.globalAlpha = 0.85; x.fillStyle = ORANGE; glow(ORANGE, 24); rr(CX - 90, 1250, 180, 80, 26); x.fill(); x.restore();
    check(CX, 1010, 0.6, on("s7", "plan", u, 0.05, 0.3));
  }
  x.restore();

  if (id === "s1") words(["NEVER JUST", "TOUGH IT OUT"], RED, 345, 0.0, 1, 140, Math.max(flash(u, 0.05), flash(u, at("s1", "tough"))));
  if (id === "s2") words(["AWAKE", "ALL NIGHT"], RED, 340, 0.0, 1, 140, flash(u, at("s2", "awake")) * 0.6);
  if (id === "s3") words(["BAD SLEEP,", "HARDER DAY"], RED, 340, 0.0, 1, 140, flash(u, at("s3", "harder")) * 0.6);
  if (id === "s4") words(["TRY", "WARMTH"], GREEN, 340, 0.0, 1, 140, flash(u, at("s4", "warm")) * 0.6);
  if (id === "s5") words(["MOVE", "GENTLY"], GREEN, 340, 0.0, 1, 140, flash(u, at("s5", "gentle")) * 0.6);
  if (id === "s6") words(["PAIN STOPS YOUR DAY?", "SEE A DOCTOR"], GREEN, 340, 0.0, 1, 130, flash(u, at("s6", "doctor")) * 0.6);
  if (id === "s7") {
    words(["DON'T TOUGH IT OUT."], ORANGE, 560, 0.0, 1, 130, flash(u, 0.05));
    words(["MAKE A PLAN."], ORANGE, 740, at("s7", "make") - 0.05, 1, 130, flash(u, at("s7", "plan")));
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
window.__hf.buildReady["luna-cramps"] = Promise.resolve().then(() => draw(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => draw(e.detail.time));
