// luna-start-tiny (Luna 25) - NIGHT SKY storybook style, helpers copied from luna-day-before.
// Story (topic 18 of the 28, the game pillar, timed for 1.1): new year, new habit -> never start it too big ->
// day one you log everything -> by day four it is homework, you quit -> start tiny: one tap a day, how you feel ->
// every tap is XP, the streak grows, you level up -> after a few cycles your pattern starts to show -> small taps, big year.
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
const on = (id, w, u, a = 0.1, b = 0.15, n = 1, frac = 0.5) => sm(at(id, w, n, frac) - a, at(id, w, n, frac) + b, u);

const RED = "#ff6f8a", GREEN = "#7ef0b0", VIOLET = "#c8a8ff", ORANGE = "#ffb86b", WHITE = "#ffffff", GOLD = "#ffe08a", DIM = "#6b5a99";
const CX = 510;
const cv = document.getElementById("world");
const x = cv.getContext("2d");
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const STARS = (() => { const r = rng(25), a = []; for (let i = 0; i < 140; i++) a.push([r() * 1080, r() * 1920, 0.8 + r() * 2.4, r() * 6.28]); return a; })();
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
function cross(X, Y, s, a, c = RED) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s); x.lineCap = "round"; x.strokeStyle = c; x.lineWidth = 22; glow(c, 16);
  const k = cl(a * 1.4);
  x.beginPath(); x.moveTo(-60, -60); x.lineTo(-60 + 120 * k, -60 + 120 * k); x.stroke();
  if (a > 0.5) { const k2 = cl((a - 0.5) * 2); x.beginPath(); x.moveTo(60, -60); x.lineTo(60 - 120 * k2, -60 + 120 * k2); x.stroke(); }
  x.restore();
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
function badge(n, X, Y, a, c = GOLD, r = 48) {
  if (a <= 0) return;
  const k = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(k, k);
  x.fillStyle = "rgba(18,10,42,0.92)"; x.strokeStyle = c; x.lineWidth = 8; glow(c, 16);
  x.beginPath(); x.arc(0, 0, r, 0, 6.28); x.fill(); x.stroke();
  x.font = FONT(r * 1.25); x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = c; x.fillText(String(n), 0, 4);
  x.restore();
}
function star(X, Y, r, a, c = GOLD) {
  if (a <= 0) return;
  const k = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(k, k); x.rotate(curT * 0.6); x.fillStyle = c; glow(c, 18);
  x.beginPath(); for (let i = 0; i < 10; i++) { const rr_ = i % 2 ? r * 0.45 : r, an = i * Math.PI / 5 - Math.PI / 2; x.lineTo(Math.cos(an) * rr_, Math.sin(an) * rr_); } x.closePath(); x.fill();
  x.restore();
}

// ---- props for this reel ----
// one row of a log form: a check box + a line; label optional (a tag drawn over it)
function row(X, Y, w, a, c = VIOLET, ticked = 0) {
  if (a <= 0) return;
  const k = 0.6 + 0.4 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(k, k);
  x.fillStyle = "rgba(26,15,54,0.95)"; x.strokeStyle = c; x.lineWidth = 5; glow(c, 8);
  rr(-w / 2, -30, w, 60, 16); x.fill(); x.stroke();
  x.shadowBlur = 0; x.strokeStyle = c; x.lineWidth = 5; rr(-w / 2 + 16, -18, 36, 36, 8); x.stroke();
  if (ticked > 0) { x.lineCap = "round"; x.lineWidth = 7; x.beginPath(); x.moveTo(-w / 2 + 24, 0); x.lineTo(-w / 2 + 32, 10); x.lineTo(-w / 2 + 46, -10); x.globalAlpha = cl(a) * cl(ticked); x.stroke(); x.globalAlpha = cl(a); }
  x.fillStyle = DIM; rr(-w / 2 + 70, -6, w - 110, 12, 6); x.fill();
  x.restore();
}
// a round face: mood -1 (sad) .. 1 (happy); pressed adds a tap ring
function face(X, Y, r, a, mood, c, pressed = 0) {
  if (a <= 0) return;
  const k = (0.5 + 0.5 * back(0, 1, cl(a))) * (1 + 0.12 * Math.sin(Math.PI * cl(pressed)));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(k, k);
  x.fillStyle = pressed > 0.5 ? mix("#1a0f36", c, 0.45) : "rgba(26,15,54,0.95)"; x.strokeStyle = c; x.lineWidth = 9; glow(c, 10 + 20 * cl(pressed));
  x.beginPath(); x.arc(0, 0, r, 0, 6.28); x.fill(); x.stroke();
  x.shadowBlur = 0; x.fillStyle = c; x.beginPath(); x.arc(-r * 0.33, -r * 0.2, r * 0.11, 0, 6.28); x.arc(r * 0.33, -r * 0.2, r * 0.11, 0, 6.28); x.fill();
  x.lineCap = "round"; x.lineWidth = 9; x.beginPath(); x.moveTo(-r * 0.4, r * 0.3 - mood * r * 0.08);
  x.quadraticCurveTo(0, r * 0.3 + mood * r * 0.32, r * 0.4, r * 0.3 - mood * r * 0.08); x.stroke();
  if (pressed > 0 && pressed < 1) { x.globalAlpha = cl(a) * (1 - pressed); x.lineWidth = 6; x.beginPath(); x.arc(0, 0, r * (1.1 + 0.6 * pressed), 0, 6.28); x.stroke(); }
  x.restore();
}
// a streak/week cell (bigger, for the streak row)
function cellAt(X, Y, sz, c, a, fill = 0) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a);
  x.fillStyle = fill > 0 ? mix("#1a0f36", c, 0.55 * cl(fill)) : "rgba(18,10,42,0.88)"; rr(X - sz / 2, Y - sz / 2, sz, sz, 16); x.fill();
  x.lineWidth = 4 + 4 * cl(fill); x.strokeStyle = fill > 0 ? c : DIM; glow(c, 4 + 16 * cl(fill)); x.stroke();
  x.restore();
}
// an XP progress bar
function xpbar(X, Y, w, a, lv, c = GOLD) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a);
  x.fillStyle = "rgba(18,10,42,0.92)"; x.strokeStyle = c; x.lineWidth = 6; glow(c, 12);
  rr(X - w / 2, Y - 26, w, 52, 26); x.fill(); x.stroke();
  x.shadowBlur = 0; const ww = (w - 20) * cl(lv);
  if (ww > 10) { x.fillStyle = c; rr(X - w / 2 + 10, Y - 16, Math.max(32, ww), 32, 16); x.fill(); }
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
    // "new year": 2027 pops with gold stars; "habit": a log list starts; "too big": it grows far past the phone, shaking
    const Ny = on("s1", "year", u, 0.1, 0.25), Ha = on("s1", "habit", u, 0.1, 0.25), Bg = on("s1", "big", u, 0.05, 0.3);
    tag("2027", CX, 680, GOLD, Ny * (1 - sm(at("s1", "never") - 0.1, at("s1", "never") + 0.1, u)), 64);
    for (let j = 0; j < 4; j++) star(CX - 300 + j * 200, 640 + (j % 2) * 60, 30, Ny * (1 - sm(at("s1", "never") - 0.1, at("s1", "never") + 0.1, u)));
    const n = Math.floor(lerp(2, 9.99, sm(at("s1", "start"), at("s1", "big") + 0.3, u)));
    const shk = Bg * (1 - sm(at("s1", "big") + 0.3, at("s1", "big") + 0.9, u)) * 8 * Math.sin(u * 40);
    phone(CX, 1000, 560, 600, Ha, RED);
    for (let j = 0; j < n; j++) row(CX + shk, 1230 - j * 72, 460, Ha * sm(0, 0.15, u - (j > 1 ? at("s1", "start") + (j - 2) * 0.08 : 0)), RED);
    tag("TOO BIG", 830, 1000, RED, Bg, 46);
  }
  if (id === "s2") {
    // DAY 1: a long form fills the phone; MOOD / FOOD / SLEEP / ALL OF IT tick on their words
    const L = ["mood", "food", "sleep", "all"], LB = ["MOOD", "FOOD", "SLEEP", "ALL OF IT"];
    phone(CX, 930, 760, 760, sm(-0.1, 0.15, u), RED);
    tag("DAY 1", CX, 620, RED, sm(-0.1, 0.15, u), 46);
    for (let j = 0; j < 7; j++) {
      const k = j < 4 ? on("s2", L[j], u, 0.1, 0.2) : on("s2", "all", u, 0.05 - (j - 4) * 0.1, 0.3);
      row(CX - 60, 730 + j * 82, 440, Math.max(sm(-0.1, 0.2, u - j * 0.06), 0.001), RED, k);
      if (j < 4) tag(LB[j], 790, 730 + j * 82, RED, k, 34);
    }
  }
  if (id === "s3") {
    // DAY 4: the same long form, rows unticked; HOMEWORK; on "quit" the phone slides down and fades, a red cross
    const Hw = on("s3", "homework", u, 0.05, 0.3), Qu = at("s3", "quit");
    const fall = sm(Qu - 0.05, Qu + 0.5, u);
    x.save(); x.translate(0, fall * 120); x.globalAlpha = 1 - 0.6 * fall;
    phone(CX, 930, 760, 760, sm(-0.1, 0.15, u), RED);
    for (let j = 0; j < 7; j++) row(CX - 60, 730 + j * 82, 440, sm(-0.1, 0.2, u), DIM);
    x.restore();
    tag("DAY 4", CX, 620, RED, on("s3", "day", u, 0.1, 0.25), 46);
    tag("HOMEWORK", 780, 820, RED, Hw, 42);
    cross(CX, 980, 1.3, sm(Qu, Qu + 0.4, u));
    tag("QUIT", CX, 1180, RED, sm(Qu, Qu + 0.3, u), 48);
  }
  if (id === "s4") {
    // a small phone with three faces; on "tap" one face is pressed; ONE TAP, then HOW YOU FEEL
    const Ti = on("s4", "tiny", u, 0.1, 0.25), Tp = at("s4", "tap"), Fe = on("s4", "feel", u, 0.05, 0.3);
    const s0 = lerp(760, 560, sm(-0.1, at("s4", "tiny") + 0.3, u));
    phone(CX, 930, s0, lerp(760, 380, sm(-0.1, at("s4", "tiny") + 0.3, u)), sm(-0.1, 0.15, u), GREEN);
    tag("TINY", 800, 720, GREEN, Ti * (1 - sm(Tp - 0.2, Tp, u)), 40);
    const fa = sm(at("s4", "tiny") + 0.1, at("s4", "tiny") + 0.45, u);
    face(CX - 160, 950, 62, fa, -0.8, VIOLET);
    face(CX, 950, 62, fa, 0, VIOLET);
    face(CX + 160, 950, 62, fa, 0.9, GREEN, sm(Tp, Tp + 0.5, u));
    tag("ONE TAP", CX, 720, GREEN, on("s4", "tap", u, 0.05, 0.25), 44);
    tag("HOW YOU FEEL", CX, 1180, GREEN, Fe, 40);
  }
  if (id === "s5") {
    // +XP floats up from the tap; the streak row fills day by day; LEVEL UP badge 2 with stars
    const Xp = at("s5", "xp"), St = at("s5", "streak"), Gr = at("s5", "grows"), Lv = at("s5", "level");
    face(CX, 700, 54, sm(-0.1, 0.15, u), 0.9, GREEN, sm(at("s5", "tap") - 0.05, at("s5", "tap") + 0.45, u));
    const fx = sm(Xp - 0.1, Xp + 0.8, u);
    tag("+XP", CX + 160, 680 - 70 * fx, GOLD, sm(Xp - 0.1, Xp + 0.1, u) * (1 - sm(St + 0.3, St + 0.6, u)), 42);
    for (let i = 0; i < 7; i++) cellAt(CX - 3 * 112 + i * 112, 900, 94, GREEN, sm(St - 0.3, St, u), sm(St + i * 0.13, St + i * 0.13 + 0.15, u));
    tag("STREAK", CX - 220, 1010, GREEN, on("s5", "streak", u, 0.05, 0.25), 38);
    const lvA = sm(Lv - 0.1, Lv + 0.2, u);
    xpbar(CX, 1100, 640, sm(-0.1, 0.15, u), lerp(0.15, 1, sm(0.1, Lv, u)) * (1 - lvA) + 0.1 * lvA);
    badge(2, CX + 260, 1010, lvA, GOLD, 54);
    for (let j = 0; j < 3; j++) star(CX + 130 + j * 100, 1185, 28, sm(Lv + j * 0.1, Lv + j * 0.1 + 0.2, u));
    tag("LEVEL UP", CX - 120, 1185, GOLD, on("s5", "level", u, 0.05, 0.25), 44);
  }
  if (id === "s6") {
    // three cycles as three week rows; a drop lands near the same column each time; on "pattern" a green band holds them
    const Cy = at("s6", "cycles"), Pa = on("s6", "pattern", u, 0.05, 0.35);
    const COLS = [4, 5, 4];
    for (let r = 0; r < 3; r++) {
      const a = Math.max(sm(-0.1, 0.15, u) * (r === 0 ? 1 : 0), sm(Cy - 0.5 + r * 0.22, Cy - 0.3 + r * 0.22, u)), Y = 720 + r * 140;
      tag("CYCLE " + (r + 1), 170, Y, VIOLET, a, 30);
      for (let i = 0; i < 7; i++) cellAt(380 + i * 82, Y, 70, VIOLET, a);
      drop(380 + COLS[r] * 82, Y, 18, sm(Cy - 0.3 + r * 0.22, Cy + r * 0.22, u));
    }
    if (Pa > 0) {
      x.save(); x.globalAlpha = Pa; x.strokeStyle = GREEN; x.lineWidth = 8; glow(GREEN, 18);
      rr(380 + 3.5 * 82, 640, 82 * 2, 440, 26); x.stroke(); x.restore();
    }
    tag("YOUR PATTERN", 600, 1165, GREEN, Pa, 42);
  }
  if (id === "s7") {
    for (let i = 0; i < 7; i++) cellAt(CX - 3 * 112 + i * 112, 1120, 80, GREEN, sm(0, 0.3, u), sm(i * 0.08, i * 0.08 + 0.2, u));
  }
  x.restore();

  if (id === "s1") words(["NEVER START", "TOO BIG"], RED, 420, 0.0, 1, 140, Math.max(flash(u, at("s1", "never")), flash(u, at("s1", "big"))));
  if (id === "s2") words(["LOG EVERYTHING"], RED, 440, 0.0, 1, 140, flash(u, at("s2", "everything")) * 0.6);
  if (id === "s3") words(["FEELS LIKE", "HOMEWORK"], RED, 410, 0.0, 1, 150, flash(u, at("s3", "homework")) * 0.6);
  if (id === "s4") words(["START TINY"], GREEN, 440, 0.0, 1, 150, flash(u, at("s4", "tiny")) * 0.6);
  if (id === "s5") words(["TAP = XP"], GOLD, 440, 0.0, 1, 150, flash(u, at("s5", "xp")) * 0.6);
  if (id === "s6") words(["IT ADDS UP"], VIOLET, 440, 0.0, 1, 150, flash(u, at("s6", "pattern")) * 0.6);
  if (id === "s7") {
    words(["SMALL TAPS."], ORANGE, 560, 0.0, 1, 140, flash(u, at("s7", "taps")));
    words(["BIG YEAR."], ORANGE, 820, at("s7", "big") - 0.05, 1, 150, flash(u, at("s7", "big")));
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
window.__hf.buildReady["luna-start-tiny"] = Promise.resolve().then(() => draw(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => draw(e.detail.time));
