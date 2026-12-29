// luna-comfort-kit (Luna 32) - NIGHT SKY storybook style, helpers copied from luna-sleep-week.
// Story (topic 24 of the 28, question to the viewer "what's your period-week comfort food?", told as a kit):
// period week coming? never face it with an empty kitchen -> cramps hit, fridge empty, too tired to go out ->
// order whatever's fastest, still feel awful -> your tracker shows when it's usually due, stock your comfort kit
// before -> something warm (soup or tea), a real snack, a little chocolate -> heat pad, cozy socks, favorite show ->
// tell us below: what's your period-week comfort food?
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

const RED = "#ff6f8a", GREEN = "#7ef0b0", VIOLET = "#c8a8ff", ORANGE = "#ffb86b", WHITE = "#ffffff", GOLD = "#ffe08a", DIM = "#6b5a99", GRAY = "#8a8798", BLUE = "#8fd3ff", BROWN = "#c98a5a";
const CX = 510;
const cv = document.getElementById("world");
const x = cv.getContext("2d");
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const STARS = (() => { const r = rng(32), a = []; for (let i = 0; i < 140; i++) a.push([r() * 1080, r() * 1920, 0.8 + r() * 2.4, r() * 6.28]); return a; })();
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
  x.save(); x.globalAlpha = cl(a); x.fillStyle = "rgba(18,10,42,0.92)"; rr(X - w / 2, Y - h / 2, w, h, Math.min(54, w * 0.2)); x.fill();
  x.lineWidth = 8; x.strokeStyle = c; glow(c, 18); x.stroke();
  x.fillStyle = DIM; rr(X - Math.min(60, w * 0.2), Y - h / 2 + 22, Math.min(120, w * 0.4), 14, 7); x.fill(); x.restore();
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
function face(X, Y, r, a, mood, c, eyes) {
  if (a <= 0) return;
  const col = c || (mood > 0 ? GOLD : mood < 0 ? RED : DIM);
  const k = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(k, k);
  x.fillStyle = mix("#1a0f36", col, 0.35); x.strokeStyle = col; x.lineWidth = r * 0.12; glow(col, 14);
  x.beginPath(); x.arc(0, 0, r, 0, 6.28); x.fill(); x.stroke();
  x.shadowBlur = 0; x.fillStyle = col; x.strokeStyle = col; x.lineCap = "round";
  if (eyes === "shut") {
    x.lineWidth = r * 0.1;
    for (const s of [-1, 1]) { x.beginPath(); x.arc(s * r * 0.35, -r * 0.26, r * 0.16, 0.15 * Math.PI, 0.85 * Math.PI); x.stroke(); }
  } else {
    x.beginPath(); x.arc(-r * 0.35, -r * 0.2, r * 0.11, 0, 6.28); x.arc(r * 0.35, -r * 0.2, r * 0.11, 0, 6.28); x.fill();
  }
  x.lineWidth = r * 0.12; x.beginPath();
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
function month(X, Y, cs, a, lit = {}, litA = 1, base = DIM) {
  if (a <= 0) return;
  for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) {
    const i = r * 7 + c, L = lit[i];
    cellAt(X - 3 * (cs + 10) + c * (cs + 10), Y - 1.5 * (cs + 10) + r * (cs + 10), cs, L || RED, a, L ? litA : 0, false, base);
  }
}
const mPos = (X, Y, cs, i) => [X - 3 * (cs + 10) + (i % 7) * (cs + 10), Y - 1.5 * (cs + 10) + Math.floor(i / 7) * (cs + 10)];
function battery(X, Y, a, v) {
  if (a <= 0) return;
  const col = v > 0.6 ? GREEN : v > 0.3 ? GOLD : RED;
  x.save(); x.globalAlpha = cl(a); x.strokeStyle = col; x.lineWidth = 8; glow(col, 14); x.fillStyle = "rgba(18,10,42,0.92)";
  rr(X - 110, Y - 55, 200, 110, 20); x.fill(); x.stroke();
  x.fillStyle = col; rr(X + 90, Y - 22, 22, 44, 8); x.fill();
  x.shadowBlur = 0; const ww = 172 * cl(v); if (ww > 4) { rr(X - 96, Y - 41, Math.max(20, ww), 82, 12); x.fill(); }
  x.restore();
}

// ---- new props for the comfort kit ----
const pop = (a) => 0.5 + 0.5 * back(0, 1, cl(a));
// fridge seen from the front; open (0..1) swings the door to the right and shows the empty shelves inside
function fridge(X, Y, a, open, c = BLUE) {
  if (a <= 0) return;
  const w = 300, h = 520;
  x.save(); x.globalAlpha = cl(a);
  x.fillStyle = "rgba(18,10,42,0.95)"; x.strokeStyle = c; x.lineWidth = 8; glow(c, 14);
  rr(X - w / 2, Y - h / 2, w, h, 26); x.fill(); x.stroke();
  if (open > 0.02) {
    // inside light + empty shelves
    x.shadowBlur = 0; x.fillStyle = mix("#1a0f36", c, 0.25 * open); rr(X - w / 2 + 14, Y - h / 2 + 14, w - 28, h - 28, 18); x.fill();
    x.strokeStyle = mix("#1a0f36", c, 0.9); x.lineWidth = 6;
    for (let i = 1; i <= 3; i++) { const yy = Y - h / 2 + i * (h / 4); x.beginPath(); x.moveTo(X - w / 2 + 24, yy); x.lineTo(X + w / 2 - 24, yy); x.stroke(); }
    // the door: a panel hinged on the right edge, getting narrower as it opens
    const dw = w * (1 - 0.8 * open);
    x.fillStyle = "rgba(30,18,64,0.98)"; x.strokeStyle = c; x.lineWidth = 8; glow(c, 12);
    rr(X + w / 2, Y - h / 2, dw * 0.55, h, 18); x.fill(); x.stroke();
  } else {
    x.shadowBlur = 0; x.strokeStyle = c; x.lineWidth = 6;
    x.beginPath(); x.moveTo(X - w / 2, Y - h / 2 + 170); x.lineTo(X + w / 2, Y - h / 2 + 170); x.stroke();
    x.lineWidth = 12; x.lineCap = "round";
    x.beginPath(); x.moveTo(X - w / 2 + 36, Y - h / 2 + 60); x.lineTo(X - w / 2 + 36, Y - h / 2 + 130); x.stroke();
    x.beginPath(); x.moveTo(X - w / 2 + 36, Y - h / 2 + 210); x.lineTo(X - w / 2 + 36, Y - h / 2 + 300); x.stroke();
  }
  x.restore();
}
// red lightning zaps around a point (cramps)
function zaps(X, Y, r, a, c = RED) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.strokeStyle = c; x.lineWidth = 9; x.lineCap = "round"; x.lineJoin = "round"; glow(c, 16);
  for (let i = 0; i < 4; i++) {
    const an = i * Math.PI / 2 + 0.6 + Math.sin(curT * 9 + i) * 0.08, d0 = r, d1 = r + 46;
    const ax = Math.cos(an), ay = Math.sin(an), px = -ay * 14, py = ax * 14;
    x.beginPath(); x.moveTo(X + ax * d0, Y + ay * d0); x.lineTo(X + ax * (d0 + 18) + px, Y + ay * (d0 + 18) + py);
    x.lineTo(X + ax * (d0 + 26) - px, Y + ay * (d0 + 26) - py); x.lineTo(X + ax * d1, Y + ay * d1); x.stroke();
  }
  x.restore();
}
// a door with a red X (too tired to go out)
function door(X, Y, a, c = VIOLET) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.fillStyle = "rgba(18,10,42,0.95)"; x.strokeStyle = c; x.lineWidth = 8; glow(c, 12);
  rr(X - 90, Y - 160, 180, 320, 14); x.fill(); x.stroke();
  x.fillStyle = c; x.beginPath(); x.arc(X + 56, Y + 10, 12, 0, 6.28); x.fill();
  x.restore();
}
// takeout bag: a paper bag with a folded top and handle
function bag(X, Y, s, a, c = ORANGE) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s * pop(a), s * pop(a));
  x.fillStyle = mix("#1a0f36", c, 0.35); x.strokeStyle = c; x.lineWidth = 8; glow(c, 14); x.lineJoin = "round";
  x.beginPath(); x.moveTo(-90, -70); x.lineTo(90, -70); x.lineTo(110, 120); x.lineTo(-110, 120); x.closePath(); x.fill(); x.stroke();
  x.beginPath(); x.moveTo(-90, -70); x.lineTo(-70, -110); x.lineTo(70, -110); x.lineTo(90, -70); x.stroke();
  x.beginPath(); x.arc(0, -110, 40, Math.PI, 0); x.stroke();
  x.shadowBlur = 0; x.fillStyle = c; x.font = FONT(40); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("FAST", 0, 30);
  x.restore();
}
// steam wisps rising
function steam(X, Y, a, c = WHITE, n = 3) {
  if (a <= 0) return;
  x.save(); x.strokeStyle = c; x.lineWidth = 7; x.lineCap = "round"; glow(c, 10);
  for (let i = 0; i < n; i++) {
    const ph = (curT * 0.8 + i / n) % 1, xx = X + (i - (n - 1) / 2) * 34;
    x.globalAlpha = cl(a) * Math.sin(ph * Math.PI) * 0.9;
    x.beginPath(); x.moveTo(xx, Y - ph * 30);
    x.bezierCurveTo(xx - 16, Y - 30 - ph * 30, xx + 16, Y - 55 - ph * 30, xx, Y - 85 - ph * 30); x.stroke();
  }
  x.restore();
}
// soup bowl with steam
function bowl(X, Y, s, a, c = ORANGE) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s * pop(a), s * pop(a));
  x.fillStyle = mix("#1a0f36", c, 0.6); x.beginPath(); x.ellipse(0, -20, 110, 26, 0, 0, 6.28); x.fill();
  x.fillStyle = "rgba(18,10,42,0.95)"; x.strokeStyle = c; x.lineWidth = 8; glow(c, 14);
  x.beginPath(); x.moveTo(-115, -20); x.quadraticCurveTo(-110, 90, 0, 95); x.quadraticCurveTo(110, 90, 115, -20); x.closePath(); x.fill(); x.stroke();
  x.beginPath(); x.ellipse(0, -20, 115, 28, 0, 0, 6.28); x.stroke();
  x.fillStyle = c; x.fillRect(-40, 95, 80, 14);
  x.restore();
  steam(X, Y - 50 * s, a * sm(0.4, 1, a), WHITE);
}
// tea mug with steam
function mug(X, Y, s, a, c = GOLD) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s * pop(a), s * pop(a));
  x.fillStyle = "rgba(18,10,42,0.95)"; x.strokeStyle = c; x.lineWidth = 8; glow(c, 14);
  rr(-60, -70, 120, 150, 20); x.fill(); x.stroke();
  x.beginPath(); x.arc(70, 4, 32, -Math.PI / 2, Math.PI / 2); x.stroke();
  x.shadowBlur = 0; x.fillStyle = mix("#1a0f36", c, 0.5); rr(-48, -58, 96, 22, 8); x.fill();
  x.strokeStyle = WHITE; x.lineWidth = 4; x.beginPath(); x.moveTo(-20, -58); x.lineTo(-20, 10); x.stroke();
  x.fillStyle = c; rr(-34, 10, 28, 34, 4); x.fill();
  x.restore();
  steam(X, Y - 78 * s, a * sm(0.4, 1, a), WHITE, 2);
}
// green apple
function apple(X, Y, s, a, c = GREEN) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s * pop(a), s * pop(a));
  x.fillStyle = mix("#1a0f36", c, 0.45); x.strokeStyle = c; x.lineWidth = 8; glow(c, 14);
  x.beginPath(); x.moveTo(0, -50);
  x.bezierCurveTo(40, -80, 100, -50, 90, 10); x.bezierCurveTo(82, 70, 40, 95, 0, 78);
  x.bezierCurveTo(-40, 95, -82, 70, -90, 10); x.bezierCurveTo(-100, -50, -40, -80, 0, -50); x.closePath(); x.fill(); x.stroke();
  x.strokeStyle = BROWN; x.lineWidth = 9; x.lineCap = "round"; x.beginPath(); x.moveTo(0, -50); x.lineTo(8, -90); x.stroke();
  x.fillStyle = c; x.beginPath(); x.ellipse(36, -88, 30, 13, -0.4, 0, 6.28); x.fill();
  x.restore();
}
// small chocolate bar, one square snapped off
function choco(X, Y, s, a, c = BROWN) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s * pop(a), s * pop(a)); x.rotate(-0.12);
  x.fillStyle = "#4a2a1e"; x.strokeStyle = c; x.lineWidth = 7; glow(c, 12);
  rr(-90, -60, 180, 120, 12); x.fill(); x.stroke();
  x.shadowBlur = 0; x.lineWidth = 4;
  for (let i = 1; i < 3; i++) { x.beginPath(); x.moveTo(-90 + i * 60, -60); x.lineTo(-90 + i * 60, 60); x.stroke(); }
  x.beginPath(); x.moveTo(-90, 0); x.lineTo(90, 0); x.stroke();
  x.fillStyle = "#4a2a1e"; x.strokeStyle = c; x.lineWidth = 6; x.translate(130, -50); x.rotate(0.4); rr(-28, -28, 56, 56, 8); x.fill(); x.stroke();
  x.restore();
}
// heat pad: a soft rounded rectangle with wavy heat lines
function heatpad(X, Y, s, a, c = RED) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s * pop(a), s * pop(a));
  x.fillStyle = mix("#1a0f36", c, 0.4); x.strokeStyle = c; x.lineWidth = 8; glow(c, 16);
  rr(-110, -70, 220, 140, 50); x.fill(); x.stroke();
  x.shadowBlur = 0; x.strokeStyle = mix(c, WHITE, 0.4); x.lineWidth = 6; x.lineCap = "round";
  for (let i = -1; i <= 1; i++) {
    const xx = i * 55, ph = Math.sin(curT * 4 + i) * 6;
    x.beginPath(); x.moveTo(xx, 40); x.bezierCurveTo(xx - 16 + ph, 15, xx + 16 + ph, -10, xx, -40); x.stroke();
  }
  x.restore();
}
// cozy sock (striped)
function sock(X, Y, s, a, c = VIOLET) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s * pop(a), s * pop(a)); x.rotate(0.1);
  x.fillStyle = mix("#1a0f36", c, 0.45); x.strokeStyle = c; x.lineWidth = 8; glow(c, 14); x.lineJoin = "round";
  x.beginPath(); x.moveTo(-40, -100); x.lineTo(40, -100); x.lineTo(40, 30); x.quadraticCurveTo(110, 30, 110, 75);
  x.quadraticCurveTo(110, 110, 60, 110); x.lineTo(-10, 110); x.quadraticCurveTo(-40, 110, -40, 70); x.closePath(); x.fill(); x.stroke();
  x.shadowBlur = 0; x.strokeStyle = WHITE; x.lineWidth = 6;
  for (const yy of [-75, -45]) { x.beginPath(); x.moveTo(-36, yy); x.lineTo(36, yy); x.stroke(); }
  x.restore();
}
// small TV with a play triangle
function tv(X, Y, s, a, c = BLUE) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s * pop(a), s * pop(a));
  x.fillStyle = "rgba(18,10,42,0.95)"; x.strokeStyle = c; x.lineWidth = 8; glow(c, 16);
  rr(-120, -80, 240, 160, 20); x.fill(); x.stroke();
  x.beginPath(); x.moveTo(-40, 80); x.lineTo(-60, 120); x.moveTo(40, 80); x.lineTo(60, 120); x.stroke();
  x.fillStyle = c; x.beginPath(); x.moveTo(-22, -36); x.lineTo(36, 0); x.lineTo(-22, 36); x.closePath(); x.fill();
  x.restore();
}
// a basket (the comfort kit)
function basket(X, Y, s, a, c = GOLD) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s * pop(a), s * pop(a));
  x.strokeStyle = c; x.lineWidth = 9; glow(c, 16); x.lineCap = "round";
  x.beginPath(); x.arc(0, -40, 120, Math.PI, 0); x.stroke();
  x.fillStyle = mix("#1a0f36", c, 0.35); x.lineJoin = "round";
  x.beginPath(); x.moveTo(-170, -40); x.lineTo(170, -40); x.lineTo(130, 110); x.lineTo(-130, 110); x.closePath(); x.fill(); x.stroke();
  x.shadowBlur = 0; x.lineWidth = 5; x.strokeStyle = mix(c, "#1a0f36", 0.35);
  for (const yy of [10, 60]) { x.beginPath(); x.moveTo(-160 + (yy + 40) * 0.25, yy); x.lineTo(160 - (yy + 40) * 0.25, yy); x.stroke(); }
  x.restore();
}
// a speech bubble with three typing dots
function bubble(X, Y, a, c = GOLD) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(pop(a), pop(a));
  x.fillStyle = "rgba(18,10,42,0.95)"; x.strokeStyle = c; x.lineWidth = 8; glow(c, 16);
  rr(-150, -70, 300, 140, 60); x.fill(); x.stroke();
  x.beginPath(); x.moveTo(-80, 66); x.lineTo(-110, 120); x.lineTo(-30, 70); x.fill(); x.stroke();
  x.shadowBlur = 0; x.fillStyle = c;
  for (let i = 0; i < 3; i++) { const b = Math.max(0, Math.sin(curT * 6 - i * 0.9)) * 14; x.beginPath(); x.arc(-60 + i * 60, -b, 18, 0, 6.28); x.fill(); }
  x.restore();
}
function arrowDown(X, Y, a, c = GOLD) {
  if (a <= 0) return;
  const bob = Math.sin(curT * 5) * 12;
  x.save(); x.globalAlpha = cl(a); x.strokeStyle = c; x.fillStyle = c; x.lineWidth = 14; x.lineCap = "round"; glow(c, 16);
  x.beginPath(); x.moveTo(X, Y - 60 + bob); x.lineTo(X, Y + 20 + bob); x.stroke();
  x.beginPath(); x.moveTo(X - 40, Y + 10 + bob); x.lineTo(X, Y + 60 + bob); x.lineTo(X + 40, Y + 10 + bob); x.closePath(); x.fill();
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
    // a closed fridge + a PERIOD WEEK tag with a drop; on "empty" the door swings open on bare shelves + EMPTY
    const A = sm(-0.15, 0.1, u), We = at("s1", "week"), Em = at("s1", "empty");
    fridge(CX - 120, 900, A, sm(Em - 0.35, Em + 0.1, u));
    tag("PERIOD WEEK", CX + 300, 700, RED, sm(We - 0.15, We + 0.15, u), 38);
    drop(CX + 300, 820, 26, sm(We, We + 0.25, u));
    tag("EMPTY", CX - 120, 900, BLUE, sm(Em, Em + 0.25, u), 48);
  }
  if (id === "s2") {
    // a sad face with red cramp zaps on "cramps"; the open empty fridge on "fridge"; on "tired" the battery is red and a door gets a red X
    const A = sm(-0.1, 0.12, u), Cr = at("s2", "cramps"), Fr = at("s2", "fridge"), Ti = at("s2", "tired");
    face(CX - 230, 760, 100, A, -1, RED);
    zaps(CX - 230, 760, 110, sm(Cr - 0.1, Cr + 0.15, u));
    tag("CRAMPS", CX - 230, 920, RED, sm(Cr, Cr + 0.25, u), 36);
    fridge(CX + 230, 820, sm(Fr - 0.2, Fr + 0.1, u), 1, BLUE);
    tag("EMPTY", CX + 230, 820, BLUE, sm(Fr + 0.15, Fr + 0.4, u), 38);
    battery(CX - 230, 1090, sm(Ti - 0.25, Ti, u), lerp(0.5, 0.1, sm(Ti, Ti + 0.4, u)));
    tag("TOO TIRED", CX + 230, 1170, RED, sm(Ti + 0.05, Ti + 0.3, u), 36);
  }
  if (id === "s3") {
    // a phone orders on "order"; a FAST takeout bag drops in on "fastest"; on "awful" the face next to it is still sad, STILL AWFUL
    const A = sm(-0.1, 0.12, u), Or = at("s3", "order"), Fa = at("s3", "fastest"), Aw = at("s3", "awful");
    phone(CX - 230, 830, 220, 380, A, BLUE);
    tag("ORDER", CX - 230, 830, BLUE, sm(Or - 0.1, Or + 0.15, u), 34);
    const B = sm(Fa - 0.2, Fa + 0.1, u);
    bag(CX + 200, lerp(620, 820, back(Fa - 0.2, Fa + 0.25, u)), 1, B);
    face(CX + 200, 1080, 80, sm(Aw - 0.4, Aw - 0.1, u), -1, RED);
    tag("STILL AWFUL", CX, 1190, RED, sm(Aw - 0.05, Aw + 0.25, u), 42);
  }
  if (id === "s4") {
    // Luna phone month; on "due" a few cells near the end light red with a drop, USUALLY DUE; on "stock" a gold basket
    // lands on the days before, COMFORT KIT, with a gold arc from the basket to the day before
    const A = sm(-0.1, 0.15, u), Tr = at("s4", "tracker"), Du = at("s4", "due"), St = at("s4", "stock"), Ki = at("s4", "kit");
    phone(CX - 110, 860, 560, 540, A, VIOLET);
    month(CX - 110, 880, 58, A, {}, 1, DIM);
    tag("LUNA", CX - 110, 640, VIOLET, sm(Tr - 0.1, Tr + 0.2, u), 34);
    for (let i = 22; i < 25; i++) {
      const k = sm(Du - 0.15 + (i - 22) * 0.07, Du + 0.1 + (i - 22) * 0.07, u);
      const [gx, gy] = mPos(CX - 110, 880, 58, i);
      cellAt(gx, gy, 58, RED, k, k);
      drop(gx, gy + 2, 13, k);
    }
    tag("USUALLY DUE", CX - 110, 1205, RED, sm(Du, Du + 0.25, u) * (1 - sm(Ki - 0.1, Ki + 0.1, u)), 38);
    const [bx, by] = mPos(CX - 110, 880, 58, 20);
    const K = sm(St - 0.1, St + 0.25, u);
    cellAt(bx, by, 58, GOLD, K, K);
    star(bx, by, 18, K);
    basket(CX + 330, 1000, 0.62, K);
    if (K > 0) { x.save(); x.globalAlpha = K; x.setLineDash([12, 10]); x.strokeStyle = GOLD; x.lineWidth = 6; glow(GOLD, 10); x.beginPath(); x.moveTo(CX + 330, 930); x.quadraticCurveTo(CX + 300, by - 60, bx + 34, by - 10); x.stroke(); x.restore(); }
    tag("COMFORT KIT", CX, 1205, GOLD, sm(Ki - 0.05, Ki + 0.25, u), 40);
  }
  if (id === "s5") {
    // three things land in a row on their words: soup + tea (WARM), apple (SNACK), chocolate (A LITTLE); checks after "chocolate"
    const Wa = at("s5", "warm"), So = at("s5", "soup"), Te = at("s5", "tea"), Sn = at("s5", "snack"), Ch = at("s5", "chocolate");
    const a1 = sm(Wa - 0.3, Wa, u), a2 = sm(Sn - 0.25, Sn + 0.05, u), a3 = sm(Ch - 0.25, Ch + 0.05, u);
    bowl(CX - 300, 830, 0.85, Math.max(a1 * 0.999, sm(So - 0.2, So + 0.1, u)));
    mug(CX - 270, 1030, 0.6, sm(Te - 0.2, Te + 0.1, u));
    tag("WARM", CX - 300, 680, ORANGE, a1, 36);
    apple(CX, 880, 0.9, a2);
    tag("REAL SNACK", CX, 1040, GREEN, a2, 34);
    choco(CX + 280, 880, 0.75, a3);
    tag("A LITTLE", CX + 290, 1040, GOLD, a3, 34);
    for (let i = 0; i < 3; i++) check(CX - 290 + i * 290, 1170, 0.36, sm(Ch + 0.25 + i * 0.12, Ch + 0.55 + i * 0.12, u));
  }
  if (id === "s6") {
    // more for the kit: heat pad on "heat", sock on "socks", TV on "show"; they drop into the gold basket at the end
    const He = at("s6", "heat"), So = at("s6", "socks"), Sh = at("s6", "show");
    const a1 = sm(He - 0.25, He + 0.05, u), a2 = sm(So - 0.25, So + 0.05, u), a3 = sm(Sh - 0.25, Sh + 0.05, u);
    // each item drops into the basket ~0.45s after its word; the TV (last word) stays above, by the basket
    const i1 = sm(He + 0.45, He + 0.85, u), i2 = sm(So + 0.45, So + 0.85, u);
    basket(CX, 1090, 0.9, sm(-0.1, 0.15, u));
    heatpad(lerp(CX - 290, CX - 60, i1), lerp(780, 1010, i1), lerp(0.85, 0.5, i1), a1);
    sock(lerp(CX, CX + 50, i2), lerp(780, 985, i2), lerp(0.85, 0.45, i2), a2);
    tv(CX + 290, 780, 0.8, a3);
    tag("HEAT", CX - 290, 630, RED, a1, 36);
    tag("COZY", CX, 630, VIOLET, a2, 36);
    tag("YOUR SHOW", CX + 290, 630, BLUE, a3, 36);
    star(CX - 150, 980, 22, sm(He + 0.8, He + 1.0, u));
    star(CX + 150, 980, 22, sm(So + 0.8, So + 1.0, u));
  }
  if (id === "s7") {
    // the full kit (basket with bowl, chocolate, sock) and a comment bubble typing; a gold arrow points down to the comments
    const A = sm(-0.1, 0.15, u), Be = at("s7", "below"), Co = at("s7", "comfort");
    basket(CX - 200, 1010, 0.8, A);
    bowl(CX - 260, 900, 0.5, A);
    choco(CX - 130, 910, 0.45, A);
    bubble(CX + 220, 860, sm(Be - 0.2, Be + 0.1, u));
    arrowDown(CX + 220, 1090, sm(Be, Be + 0.25, u));
    tag("COMMENTS", CX + 220, 1190, GOLD, sm(Co - 0.2, Co + 0.1, u), 34);
  }
  x.restore();

  if (id === "s1") words(["NEVER FACE", "PERIOD WEEK EMPTY"], RED, 400, 0.0, 1, 140, Math.max(flash(u, at("s1", "never")), flash(u, at("s1", "empty")) * 0.6));
  if (id === "s2") words(["CRAMPS HIT"], RED, 420, 0.0, 1, 140, flash(u, at("s2", "cramps")) * 0.6);
  if (id === "s3") words(["FAST FOOD FIX?"], RED, 420, 0.0, 1, 130, flash(u, at("s3", "awful")) * 0.6);
  if (id === "s4") words(["SEE IT COMING"], GREEN, 420, 0.0, 1, 130, flash(u, at("s4", "stock")) * 0.6);
  if (id === "s5") words(["STOCK THE KIT"], GREEN, 420, 0.0, 1, 130, flash(u, at("s5", "chocolate")) * 0.6);
  if (id === "s6") words(["ADD COMFORT"], GREEN, 420, 0.0, 1, 140, flash(u, at("s6", "show")) * 0.6);
  if (id === "s7") {
    words(["WHAT'S YOUR"], ORANGE, 390, 0.0, 1, 130, flash(u, at("s7", "what")));
    words(["COMFORT FOOD?"], GOLD, 560, 0.1, 1, 130, flash(u, at("s7", "comfort")));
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
window.__hf.buildReady["luna-comfort-kit"] = Promise.resolve().then(() => draw(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => draw(e.detail.time));
