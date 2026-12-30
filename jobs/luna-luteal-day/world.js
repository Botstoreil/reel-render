// luna-luteal-day (Luna 36) - NIGHT SKY storybook style, helpers copied from luna-mood-myth.
// Story: the week before your period is the luteal phase -> morning: low battery, start slow, water first ->
// midday: a real lunch, the wobbly line goes steady -> afternoon: a short walk, not the hardest workout ->
// evening: a warm mug, bed earlier -> log how you felt in Luna, +XP -> next cycle you see the week coming.
const { S, W, LEAD, BRAND = {} } = window.__EV;
const IDS = Object.keys(S);
const at = (id, word, n = 1, frac = 0.5) => {
  const k = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
  const hits = (W[id] ? W[id].words : []).filter((w) => k(w.text).startsWith(k(word)));
  if (!hits[n - 1]) return (S[id] ? S[id][1] : 2) * frac; // safe fallback, never break the render
  return hits[n - 1].start;
};
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const back = (a, b, x) => { const t = cl((x - a) / (b - a)); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const flash = (u, T) => Math.max(0, 1 - Math.abs(u - T) / 0.25);
const lerp = (a, b, k) => a + (b - a) * k;
const sceneOf = (t) => { let id = IDS[0]; for (const k of IDS) if (t >= S[k][0]) id = k; return { id, u: t - S[id][0] - LEAD, d: S[id][1] }; };
const on = (id, w, u, a = 0.1, b = 0.15, n = 1, frac = 0.5) => sm(at(id, w, n, frac) - a, at(id, w, n, frac) + b, u);

const RED = "#ff6f8a", GREEN = "#7ef0b0", VIOLET = "#c8a8ff", ORANGE = "#ffb86b", WHITE = "#ffffff", GOLD = "#ffe08a", DIM = "#6b5a99", BLUE = "#8fd3ff";
const CX = 510;
const cv = document.getElementById("world");
const x = cv.getContext("2d");
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const STARS = (() => { const r = rng(36), a = []; for (let i = 0; i < 140; i++) a.push([r() * 1080, r() * 1920, 0.8 + r() * 2.4, r() * 6.28]); return a; })();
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
  X = Math.min(X, 920 - w / 2); X = Math.max(X, 60 + w / 2);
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
function cross(X, Y, r, a, c = RED) {
  if (a <= 0) return;
  const k = cl(a);
  x.save(); x.strokeStyle = c; x.lineWidth = 22; x.lineCap = "round"; glow(c, 18);
  x.beginPath(); x.moveTo(X - r, Y - r); x.lineTo(X - r + 2 * r * cl(k * 2), Y - r + 2 * r * cl(k * 2)); x.stroke();
  if (k > 0.5) { const k2 = cl(k * 2 - 1); x.beginPath(); x.moveTo(X + r, Y - r); x.lineTo(X + r - 2 * r * k2, Y - r + 2 * r * k2); x.stroke(); }
  x.restore();
}
function moon(X, Y, r, a = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(X, Y);
  x.fillStyle = "#f4ecff"; glow("#f4ecff", 30); x.beginPath(); x.arc(0, 0, r, 0, 6.28); x.fill();
  x.shadowBlur = 0; x.fillStyle = "#22124a"; x.beginPath(); x.arc(r * 0.42, -r * 0.27, r * 0.86, 0, 6.28); x.fill();
  x.restore();
}

// ---- props for this reel ----
const STEP = 122, CW = 104;
const DX = (i) => CX - 3 * STEP + i * STEP;
function cell(i, Y, c, a, hi = 0) {
  if (a <= 0) return;
  const X = DX(i);
  x.save(); x.globalAlpha = cl(a);
  x.fillStyle = hi > 0 ? mix("#1a0f36", c, 0.25 * cl(hi)) : "rgba(18,10,42,0.88)"; rr(X - CW / 2, Y - CW / 2, CW, CW, 18); x.fill();
  x.lineWidth = 4 + 4 * cl(hi); x.strokeStyle = hi > 0 ? c : DIM; glow(c, 6 + 18 * cl(hi)); x.stroke();
  x.restore();
}
function phone(X, Y, w, h, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.fillStyle = "rgba(18,10,42,0.92)"; rr(X - w / 2, Y - h / 2, w, h, 54); x.fill();
  x.lineWidth = 8; x.strokeStyle = VIOLET; glow(VIOLET, 18); x.stroke();
  x.fillStyle = DIM; rr(X - 60, Y - h / 2 + 22, 120, 14, 7); x.fill(); x.restore();
}
function face(X, Y, r, mood, c, a = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.strokeStyle = c; x.lineWidth = 9; x.lineCap = "round"; glow(c, 12);
  x.fillStyle = "rgba(18,10,42,0.9)"; x.beginPath(); x.arc(X, Y, r, 0, 6.28); x.fill(); x.stroke();
  x.fillStyle = c; x.beginPath(); x.arc(X - r * 0.35, Y - r * 0.2, Math.max(4, r * 0.07), 0, 6.28); x.arc(X + r * 0.35, Y - r * 0.2, Math.max(4, r * 0.07), 0, 6.28); x.fill();
  x.beginPath();
  if (mood > 0) x.arc(X, Y + r * 0.1, r * 0.45, 0.3, Math.PI - 0.3);
  else if (mood < 0) x.arc(X, Y + r * 0.6, r * 0.4, Math.PI + 0.4, -0.4);
  else { x.moveTo(X - r * 0.32, Y + r * 0.38); x.lineTo(X + r * 0.32, Y + r * 0.38); }
  x.stroke();
  x.restore();
}
function mini(X, Y, s, c, a, ph = 0) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y + Math.sin(ph) * 4); x.scale(s, s); x.fillStyle = c; x.strokeStyle = c; x.lineWidth = 12; x.lineCap = "round"; glow(c, 12);
  x.beginPath(); x.arc(0, -70, 26, 0, 6.28); x.fill();
  x.beginPath(); x.moveTo(-40, 50); x.quadraticCurveTo(-40, -30, 0, -30); x.quadraticCurveTo(40, -30, 40, 50); x.closePath(); x.fill();
  x.restore();
}
// walking person: body + two swinging legs
function walker(X, Y, s, c, a, ph) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s); x.strokeStyle = c; x.fillStyle = c; x.lineWidth = 16; x.lineCap = "round"; glow(c, 12);
  const sw = Math.sin(ph) * 26;
  x.beginPath(); x.moveTo(0, 40); x.lineTo(sw, 120); x.moveTo(0, 40); x.lineTo(-sw, 120); x.stroke();
  x.beginPath(); x.moveTo(0, -30); x.lineTo(-sw * 0.8, 40); x.moveTo(0, -30); x.lineTo(sw * 0.8, 40); x.stroke();
  rr(-30, -60, 60, 110, 28); x.fill();
  x.beginPath(); x.arc(0, -100, 30, 0, 6.28); x.fill();
  x.restore();
}
function sun(X, Y, r, a, t) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.fillStyle = ORANGE; x.strokeStyle = ORANGE; x.lineWidth = 10; x.lineCap = "round"; glow(ORANGE, 30);
  x.beginPath(); x.arc(0, 0, r, 0, 6.28); x.fill();
  for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4 + t * 0.4; x.beginPath(); x.moveTo(Math.cos(an) * r * 1.3, Math.sin(an) * r * 1.3); x.lineTo(Math.cos(an) * r * 1.65, Math.sin(an) * r * 1.65); x.stroke(); }
  x.restore();
}
function battery(X, Y, level, a, c) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.strokeStyle = c; x.lineWidth = 9; glow(c, 14);
  x.fillStyle = "rgba(18,10,42,0.9)"; rr(X - 150, Y - 65, 300, 130, 22); x.fill(); x.stroke();
  x.fillStyle = c; rr(X + 150, Y - 26, 22, 52, 8); x.fill();
  for (let i = 0; i < 5; i++) { const f = cl(level - i); if (f <= 0) continue; x.globalAlpha = cl(a) * f; rr(X - 132 + i * 54, Y - 47, 46, 94, 10); x.fill(); }
  x.restore();
}
function glass(X, Y, fill, a) {
  if (a <= 0) return;
  const w = 130, h = 210;
  x.save(); x.globalAlpha = cl(a);
  x.beginPath(); x.moveTo(X - w / 2, Y - h / 2); x.lineTo(X + w / 2, Y - h / 2); x.lineTo(X + w * 0.4, Y + h / 2); x.lineTo(X - w * 0.4, Y + h / 2); x.closePath();
  x.save(); x.clip(); x.fillStyle = BLUE; glow(BLUE, 20); const fh = h * cl(fill) * 0.9; x.fillRect(X - w / 2, Y + h / 2 - fh, w, fh); x.restore();
  x.strokeStyle = WHITE; x.lineWidth = 8; glow(BLUE, 14); x.stroke();
  x.restore();
}
function plate(X, Y, a, k) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.fillStyle = "rgba(244,236,255,0.12)"; x.strokeStyle = WHITE; x.lineWidth = 8; glow(VIOLET, 14);
  x.beginPath(); x.ellipse(X, Y, 250, 120, 0, 0, 6.28); x.fill(); x.stroke();
  x.beginPath(); x.ellipse(X, Y, 175, 80, 0, 0, 6.28); x.stroke();
  const items = [[-80, -10, 62, GREEN], [60, -25, 56, ORANGE], [10, 30, 50, GOLD]];
  items.forEach(([dx, dy, r, c], i) => { const s = back(i * 0.18, i * 0.18 + 0.4, k); if (s <= 0) return; x.fillStyle = c; glow(c, 16); x.beginPath(); x.ellipse(X + dx, Y + dy, r * s, r * 0.6 * s, 0, 0, 6.28); x.fill(); });
  x.restore();
}
function wobble(X0, X1, Y, amp, a, t, c) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.strokeStyle = c; x.lineWidth = 10; x.lineCap = "round"; glow(c, 16);
  x.beginPath();
  for (let X = X0; X <= X1; X += 6) { const s = (X - X0) / (X1 - X0); const Yv = Y - amp * Math.sin(s * Math.PI * 6 + t * 4) * Math.sin(s * Math.PI); if (X === X0) x.moveTo(X, Yv); else x.lineTo(X, Yv); }
  x.stroke(); x.restore();
}
function dumbbell(X, Y, s, a, c = RED) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s); x.fillStyle = c; glow(c, 16);
  rr(-120, -12, 240, 24, 10); x.fill();
  rr(-150, -70, 44, 140, 12); x.fill(); rr(106, -70, 44, 140, 12); x.fill();
  rr(-190, -50, 36, 100, 10); x.fill(); rr(154, -50, 36, 100, 10); x.fill();
  x.restore();
}
function mug(X, Y, s, a, t, steam) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s); x.strokeStyle = ORANGE; x.lineWidth = 10; x.lineCap = "round"; glow(ORANGE, 16);
  x.fillStyle = "rgba(18,10,42,0.9)"; rr(-80, -70, 160, 170, 26); x.fill(); x.stroke();
  x.beginPath(); x.arc(95, 10, 42, -Math.PI / 2, Math.PI / 2); x.stroke();
  x.globalAlpha = cl(a) * cl(steam);
  for (let i = -1; i <= 1; i++) { x.beginPath(); for (let k = 0; k <= 20; k++) { const yy = -90 - k * 6; const xx = i * 40 + Math.sin(k * 0.45 - t * 4 + i) * 12; if (k === 0) x.moveTo(xx, yy); else x.lineTo(xx, yy); } x.stroke(); }
  x.restore();
}
function bed(X, Y, a, c = VIOLET) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.strokeStyle = c; x.lineWidth = 10; x.lineCap = "round"; glow(c, 14);
  x.fillStyle = "rgba(18,10,42,0.9)"; rr(X - 220, Y - 40, 440, 110, 24); x.fill(); x.stroke();
  x.beginPath(); x.moveTo(X - 220, Y - 120); x.lineTo(X - 220, Y + 130); x.moveTo(X + 220, Y + 10); x.lineTo(X + 220, Y + 130); x.stroke();
  x.fillStyle = "#f4ecff"; rr(X - 200, Y - 90, 120, 56, 26); x.fill();
  x.fillStyle = c; rr(X - 70, Y - 70, 270, 50, 22); x.fill();
  x.restore();
}
function zz(X, Y, a, t) {
  if (a <= 0) return;
  x.save(); x.textAlign = "center"; x.fillStyle = VIOLET; glow(VIOLET, 14);
  for (let i = 0; i < 3; i++) { const p = (t * 0.6 + i / 3) % 1; x.globalAlpha = cl(a) * Math.sin(p * Math.PI); x.font = FONT(40 + i * 12); x.fillText("Z", X + p * 80 + i * 10, Y - p * 160); }
  x.restore();
}
function clock(X, Y, r, a, hour) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.strokeStyle = GOLD; x.lineWidth = 9; x.lineCap = "round"; glow(GOLD, 14);
  x.fillStyle = "rgba(18,10,42,0.9)"; x.beginPath(); x.arc(0, 0, r, 0, 6.28); x.fill(); x.stroke();
  const ha = (hour / 12) * 6.28 - Math.PI / 2, ma = ((hour % 1) * 6.28) - Math.PI / 2;
  x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(ha) * r * 0.5, Math.sin(ha) * r * 0.5); x.stroke();
  x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(ma) * r * 0.78, Math.sin(ma) * r * 0.78); x.stroke();
  x.restore();
}
// a 28-day cycle bar; the luteal week (days 22-28) glows with k
function cycleBar(Yb, a, k, c, mark) {
  const X0 = 130, X1 = 890;
  x.save(); x.globalAlpha = cl(a);
  for (let i = 0; i < 28; i++) { const Xc = X0 + (i + 0.5) * ((X1 - X0) / 28); const lu = i >= 21; x.fillStyle = lu && k > 0 ? mix("#3d2a66", c, k) : "#3d2a66"; if (lu && k > 0) glow(c, 14 * k); else x.shadowBlur = 0; rr(Xc - 11, Yb - 20, 22, 40, 8); x.fill(); }
  x.restore();
  if (mark != null) moon(X0 + (X1 - X0) * mark, Yb - 70, 22, cl(a));
}

function draw(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  sky(t);
  const cut = 1 - sm(-LEAD, 0.22 - LEAD, u);
  const z = 1 + 0.035 * cl(u / Math.max(1, d)) + 0.05 * cut * cut;
  x.save(); x.translate(CX, 900); x.scale(z, z); x.translate(-CX, -900);

  if (id === "s1") {
    // the cycle bar; the week before the period glows violet on "before", LUTEAL PHASE tag on "luteal"
    const Be = on("s1", "before", u, 0.05, 0.3), Lu = on("s1", "luteal", u, 0.05, 0.3);
    cycleBar(900, sm(-LEAD, 0.25 - LEAD, u), Be, VIOLET, 0.25 + 0.5 * cl(u / Math.max(1, d)));
    tag("THE WEEK BEFORE", 700, 1010, VIOLET, Be * (1 - Lu), 38);
    tag("LUTEAL PHASE", 700, 1010, GOLD, Lu, 46);
    moon(CX, 700, 70, sm(-LEAD, 0.3 - LEAD, u));
  }
  if (id === "s2") {
    // morning: sun rises; a low battery on "energy"; START SLOW; a glass of water fills on "water"
    const En = on("s2", "energy", u, 0.05, 0.3), Sl = on("s2", "slow", u, 0.05, 0.3), Wa = sm(at("s2", "water") - 0.05, at("s2", "first") + 0.4, u);
    sun(CX, 720 - 60 * sm(0, d, u), 60, sm(-LEAD, 0.3 - LEAD, u), u);
    battery(390, 930, 2 * En + 0.4 * Math.sin(u * 6) * En * 0.2, En, GOLD);
    tag("START SLOW", 390, 1100, GREEN, Sl, 44);
    glass(790, 930, Wa, on("s2", "water", u, 0.15, 0.1));
  }
  if (id === "s3") {
    // midday: plate fills on "lunch"; a wobbly line calms on "steadier"
    const Lu = sm(at("s3", "lunch") - 0.1, at("s3", "lunch") + 0.5, u), St = on("s3", "steadier", u, 0.1, 0.4);
    sun(CX, 640, 50, sm(-LEAD, 0.3 - LEAD, u), u);
    plate(CX, 860, sm(-LEAD, 0.3 - LEAD, u), Lu);
    wobble(160, 860, 1080, 60 * (1 - St), sm(0.1, 0.4, u), u, mix(RED, GREEN, St));
    tag("STEADIER", CX, 1180, GREEN, St, 44);
  }
  if (id === "s4") {
    // afternoon: a walker crosses on "walk"; on "hardest" a heavy dumbbell appears and gets crossed out
    const Wk = on("s4", "walk", u, 0.1, 0.2), Ha = on("s4", "hardest", u, 0.05, 0.3), Wo = on("s4", "workout", u, 0.0, 0.35);
    const wx = lerp(170, 860, cl((u - at("s4", "short")) / Math.max(0.5, d - at("s4", "short"))));
    x.save(); x.globalAlpha = Wk * 0.6; x.fillStyle = GREEN; for (let p = 170; p < wx - 60; p += 70) { x.beginPath(); x.ellipse(p, 1050 + ((p / 70) % 2 ? 10 : -10), 14, 8, 0, 0, 6.28); x.fill(); } x.restore();
    walker(wx, 920, 0.9, GREEN, Wk, u * 9);
    tag("SHORT WALK", 300, 640, GREEN, Wk, 44);
    dumbbell(700, 680, 0.75, Ha * (1 - 0.4 * Wo));
    cross(700, 680, 90, Wo);
  }
  if (id === "s5") {
    // evening: a warm mug steams on "warm"; a bed with Z's on "bed"; clock turns back a little on "earlier"
    const Wa = on("s5", "warm", u, 0.1, 0.25), Be = on("s5", "bed", u, 0.05, 0.3), Ea = on("s5", "earlier", u, 0.1, 0.5);
    moon(820, 620, 50, sm(-LEAD, 0.3 - LEAD, u));
    mug(300, 760, 0.9, Wa, u, Wa);
    bed(CX, 1040, Be);
    zz(CX + 20, 960, Be, u);
    clock(760, 790, 90, Be, lerp(11, 10, Ea));
    tag("EARLIER", 760, 920, GOLD, Ea, 38);
  }
  if (id === "s6") {
    // the Luna log: a face per luteal day fills in on "log"; +XP on "XP"
    const Lo = on("s6", "log", u, 0.05, 0.3), Xp = on("s6", "xp", u, 0.05, 0.3);
    phone(CX, 840, 880, 520, sm(-LEAD, 0.3 - LEAD, u));
    moon(CX - 330, 660, 26, sm(-LEAD, 0.3 - LEAD, u));
    tag("HOW I FELT", CX - 100, 660, VIOLET, sm(-LEAD, 0.3 - LEAD, u), 34);
    const moods = [0, 1, 0, -1, 0, 1, 1];
    for (let i = 0; i < 7; i++) { const k = sm(at("s6", "log") - 0.1 + i * 0.14, at("s6", "log") + 0.15 + i * 0.14, u); cell(i, 840, GOLD, sm(-LEAD, 0.3 - LEAD, u), Xp); face(DX(i), 840, 34, moods[i], moods[i] < 0 ? VIOLET : GREEN, k); }
    tag("+XP", CX, 980, GOLD, Xp, 56 * (1 + 0.15 * flash(u, at("s6", "xp"))));
  }
  if (id === "s7") {
    // next cycle: the moon walks along the bar toward the luteal week, which glows gold; check on "coming"
    const Ne = sm(-LEAD, 0.3 - LEAD, u), Kn = on("s7", "know", u, 0.05, 0.3), Co = on("s7", "coming", u, 0.05, 0.35);
    tag("NEXT CYCLE", CX, 700, VIOLET, Ne, 44);
    cycleBar(900, Ne, Kn, GOLD, lerp(0.1, 0.7, sm(0, d, u)));
    tag("LUTEAL WEEK", 700, 1010, GOLD, Kn, 40);
    check(CX, 1150, 0.6, Co);
  }
  x.restore();

  if (id === "s1") words(["A GENTLE", "LUTEAL DAY"], GOLD, 390, 0.0, 1, 140, Math.max(flash(u, 0.05), flash(u, at("s1", "luteal"))));
  if (id === "s2") words(["MORNING:", "START SLOW"], ORANGE, 400, -LEAD, 1, 140, flash(u, at("s2", "slow")) * 0.6);
  if (id === "s3") words(["MIDDAY:", "REAL LUNCH"], GREEN, 400, -LEAD, 1, 140, flash(u, at("s3", "lunch")) * 0.6);
  if (id === "s4") words(["AFTERNOON:", "SHORT WALK"], GREEN, 400, -LEAD, 1, 140, flash(u, at("s4", "walk")) * 0.6);
  if (id === "s5") words(["EVENING:", "WARM + REST"], VIOLET, 400, -LEAD, 1, 140, flash(u, at("s5", "bed")) * 0.6);
  if (id === "s6") words(["LOG HOW", "YOU FELT"], GOLD, 400, -LEAD, 1, 140, flash(u, at("s6", "xp")) * 0.6);
  if (id === "s7") words(["SEE IT", "COMING"], ORANGE, 400, -LEAD, 1, 150, flash(u, at("s7", "coming")));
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
window.__hf.buildReady["luna-luteal-day"] = Promise.resolve().then(() => draw(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => draw(e.detail.time));
