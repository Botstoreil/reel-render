// luna-late-why (Luna 39) - helpers copied from luna-hungry-week (Luna 38); its old scenes stay in drawOld_unused.
// Luna 38 notes:
// Story: extra hungry the week before your period? not weakness -> we call it no willpower, feel bad about
// every snack -> skip a meal to make up for it, end up even hungrier -> feeling hungrier before a period is
// really common -> plan for it: a real meal, a snack you like, water -> log hungry days in Luna, the same
// pattern shows each cycle -> not weakness, a pattern.
// FRAME 0 = the Instagram grid cover: the s1 title and props are fully drawn at t=0 (no fade-in).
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

const RED = "#ff6f8a", GREEN = "#7ef0b0", VIOLET = "#c8a8ff", ORANGE = "#ffb86b", WHITE = "#ffffff", GOLD = "#ffe08a", DIM = "#6b5a99";
const CX = 510;
const cv = document.getElementById("world");
const x = cv.getContext("2d");
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const STARS = (() => { const r = rng(38), a = []; for (let i = 0; i < 140; i++) a.push([r() * 1080, r() * 1920, 0.8 + r() * 2.4, r() * 6.28]); return a; })();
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
    const parts = L.split(" "), sp = Math.max(x.measureText(" ").width, px * 0.32);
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
function phone(X, Y, w, h, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.fillStyle = "rgba(18,10,42,0.92)"; rr(X - w / 2, Y - h / 2, w, h, 54); x.fill();
  x.lineWidth = 8; x.strokeStyle = VIOLET; glow(VIOLET, 18); x.stroke();
  x.fillStyle = DIM; rr(X - 60, Y - h / 2 + 22, 120, 14, 7); x.fill(); x.restore();
}

// ---- props for this reel ----
// a cookie (the snack), pops in with k
function cookie(X, Y, s, k, bite = 0) {
  if (k <= 0) return;
  const q = back(0, 1, cl(k));
  x.save(); x.globalAlpha = cl(k * 2); x.translate(X, Y); x.scale(s * q, s * q);
  x.fillStyle = "#e0a55c"; glow(ORANGE, 18); x.beginPath(); x.arc(0, 0, 70, 0, 6.28); x.fill();
  x.shadowBlur = 0;
  if (bite > 0) { x.fillStyle = "#1c0f38"; x.globalCompositeOperation = "destination-out"; x.beginPath(); x.arc(58, -40, 30 * cl(bite), 0, 6.28); x.arc(70, -4, 22 * cl(bite), 0, 6.28); x.fill(); x.globalCompositeOperation = "source-over"; }
  x.fillStyle = "#5a3220";
  for (const [cx, cy, r] of [[-28, -22, 11], [16, -30, 9], [-6, 8, 12], [30, 18, 10], [-34, 30, 9], [6, 40, 8]]) { x.beginPath(); x.arc(cx, cy, r, 0, 6.28); x.fill(); }
  x.restore();
}
// a plate; full = a meal on it (0..1)
function plate(X, Y, s, a, full = 0, c = VIOLET) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s);
  x.fillStyle = "rgba(244,236,255,0.92)"; glow(c, 16); x.beginPath(); x.ellipse(0, 0, 120, 54, 0, 0, 6.28); x.fill();
  x.shadowBlur = 0; x.strokeStyle = "#cbbbe8"; x.lineWidth = 5; x.beginPath(); x.ellipse(0, 0, 84, 36, 0, 0, 6.28); x.stroke();
  if (full > 0) {
    const f = back(0, 1, cl(full));
    x.save(); x.scale(f, f);
    x.fillStyle = GREEN; x.beginPath(); x.ellipse(-34, -14, 38, 20, -0.3, 0, 6.28); x.fill(); // greens
    x.fillStyle = "#f2c46b"; x.beginPath(); x.ellipse(30, -16, 40, 22, 0.2, 0, 6.28); x.fill(); // grain
    x.fillStyle = "#e0806a"; x.beginPath(); x.ellipse(0, 4, 34, 18, 0, 0, 6.28); x.fill(); // protein
    x.restore();
  }
  x.restore();
}
function glass(X, Y, s, k) {
  if (k <= 0) return;
  const q = back(0, 1, cl(k));
  x.save(); x.globalAlpha = cl(k * 2); x.translate(X, Y); x.scale(s * q, s * q);
  x.fillStyle = "rgba(126,200,255,0.55)"; glow("#7ec8ff", 18); x.beginPath(); x.moveTo(-44, -20); x.lineTo(44, -20); x.lineTo(36, 80); x.lineTo(-36, 80); x.closePath(); x.fill();
  x.shadowBlur = 0; x.strokeStyle = "#e8f4ff"; x.lineWidth = 7; x.beginPath(); x.moveTo(-52, -80); x.lineTo(52, -80); x.lineTo(40, 86); x.lineTo(-40, 86); x.closePath(); x.stroke();
  x.restore();
}
// hunger meter: a horizontal bar, fill 0..1, turns from gold to red as it fills
function meter(Y, a, fill, label) {
  if (a <= 0) return;
  const c = fill > 0.7 ? RED : fill > 0.4 ? ORANGE : GOLD;
  x.save(); x.globalAlpha = cl(a);
  x.fillStyle = "rgba(18,10,42,0.9)"; rr(170, Y - 30, 680, 60, 30); x.fill(); x.lineWidth = 5; x.strokeStyle = c; glow(c, 10); x.stroke();
  x.fillStyle = c; glow(c, 18); rr(178, Y - 22, Math.max(44, 664 * cl(fill)), 44, 22); x.fill();
  x.restore();
  if (label) tag(label, CX, Y - 90, c, a, 40);
}
// a calendar week row; hot[i] glows the cell orange with a tiny cookie inside
const STEP = 122, CW = 104;
const DX = (i) => CX - 3 * STEP + i * STEP;
function cell(i, Y, c, a, hi = 0, w = CW) {
  if (a <= 0) return;
  const X = DX(i);
  x.save(); x.globalAlpha = cl(a);
  x.fillStyle = hi > 0 ? mix("#1a0f36", c, 0.25 * cl(hi)) : "rgba(18,10,42,0.88)"; rr(X - w / 2, Y - w / 2, w, w, 18); x.fill();
  x.lineWidth = 4 + 4 * cl(hi); x.strokeStyle = hi > 0 ? c : DIM; glow(c, 6 + 18 * cl(hi)); x.stroke();
  x.restore();
}
function week(Y, a, hot, c = ORANGE, w = CW) {
  for (let i = 0; i < 7; i++) { cell(i, Y, c, a, hot[i] || 0, w); cookie(DX(i), Y, 0.36 * (w / CW), (hot[i] || 0) * cl(a)); }
}
function drop(X, Y, s, c, k) {
  if (k <= 0) return;
  const q = back(0, 1, cl(k));
  x.save(); x.globalAlpha = cl(k * 2); x.translate(X, Y + 4); x.scale(s * q, s * q); x.fillStyle = c; glow(c, 16);
  x.beginPath(); x.moveTo(0, -40); x.bezierCurveTo(14, -18, 30, 0, 30, 14); x.arc(0, 14, 30, 0, Math.PI); x.bezierCurveTo(-30, 0, -14, -18, 0, -40); x.fill();
  x.restore();
}

function drawOld_unused(t) { // Luna 38 scenes, kept only as a helper reference; draw() below is this reel
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  sky(t);
  const first = id === "s1";
  const cut = first ? 0 : 1 - sm(-LEAD, 0.22 - LEAD, u);
  const z = 1 + 0.035 * cl(u / Math.max(1, d)) + 0.05 * cut * cut;
  x.save(); x.translate(CX, 900); x.scale(z, z); x.translate(-CX, -900);
  const In = first ? 1 : sm(-LEAD, 0.25 - LEAD, u);

  if (id === "s1") {
    // the week before the period: the last 4 days glow with a cookie each, a drop waits after them; cover-ready at t=0
    const Hu = on("s1", "hungry", u, 0.05, 0.3), Wk = on("s1", "weakness", u, 0.05, 0.3);
    moon(CX, 660, 52, 1);
    const p = 0.6 + 0.4 * Math.sin(u * 6);
    week(860, 1, [0, 0, 0, 1, 1, 1, 1].map((v) => v * (0.7 + 0.3 * Hu) * p));
    tag("WEEK BEFORE", DX(4) + 60, 990, ORANGE, 1, 40);
    tag("NOT WEAKNESS", CX, 1110, GREEN, Wk, 44);
  }
  if (id === "s2") {
    // a cookie gets a red NO WILLPOWER? label, then a red X on "bad"
    const Nw = on("s2", "willpower", u, 0.05, 0.3), Bd = on("s2", "bad", u, 0.05, 0.3), Sn = on("s2", "snack", u, 0.05, 0.3);
    cookie(CX, 860, 1.5, In, Sn);
    tag("NO WILLPOWER?", CX, 1060, RED, Nw, 44);
    cross(CX, 860, 130, Bd);
  }
  if (id === "s3") {
    // an empty plate crossed out on "skip", then the hunger meter shoots to red on "hungrier"
    const Sk = on("s3", "skip", u, 0.05, 0.3), Hg = sm(at("s3", "end") - 0.1, at("s3", "hungrier") + 0.3, u);
    plate(CX, 760, 1.4, In, 0);
    tag("SKIPPED MEAL", CX, 880, RED, Sk, 40);
    cross(CX, 760, 110, Sk * 0.9);
    meter(1090, In, 0.3 + 0.7 * Hg, Hg > 0.5 ? "EVEN HUNGRIER" : "HUNGER");
  }
  if (id === "s4") {
    // three weeks of a cycle, the pre-period days glow in each one on "days before"; COMMON + check on "common"
    const Db = sm(at("s4", "days") - 0.1, at("s4", "before") + 0.4, u), Co = on("s4", "common", u, 0.05, 0.35);
    [700, 830, 960].forEach((Y, r) => {
      const k = sm(r * 0.15, r * 0.15 + 0.3, Db);
      for (let i = 0; i < 7; i++) { cell(i, Y, ORANGE, In, i >= 4 ? k : 0, 96); cookie(DX(i), Y, 0.33, i >= 4 ? k : 0); }
      drop(DX(6) + 96, Y, 0.55, RED, In * 0.9);
    });
    tag("DAYS BEFORE", DX(5), 590, ORANGE, Db, 38);
    tag("REALLY COMMON", CX - 60, 1100, GREEN, Co, 44);
    check(DX(6) - 10, 1100, 0.42, Co);
  }
  if (id === "s5") {
    // the plan: a full plate on "meal", a cookie on "snack", water on "water", each with a green check
    const Me = on("s5", "meal", u, 0.05, 0.35), Sn = on("s5", "snack", u, 0.05, 0.35), Wa = on("s5", "water", u, 0.05, 0.35), Pl = on("s5", "plan", u, 0.05, 0.3);
    tag("THE PLAN", CX, 640, GREEN, Pl, 44);
    plate(CX - 280, 860, 0.85, Me, Me);
    cookie(CX, 860, 0.9, Sn);
    glass(CX + 280, 850, 0.95, Wa);
    tag("MEAL", CX - 280, 1010, GREEN, Me, 36);
    tag("SNACK", CX, 1010, GREEN, Sn, 36);
    tag("WATER", CX + 280, 1010, GREEN, Wa, 36);
  }
  if (id === "s6") {
    // Luna phone: three cycles, the hungry days land in the same columns; dashed box SAME PATTERN on "pattern"
    const Lg = sm(at("s6", "log") - 0.05, at("s6", "luna") + 0.4, u), Pa = on("s6", "pattern", u, 0.05, 0.35), Cy = on("s6", "cycle", u, 0.05, 0.3);
    phone(CX, 880, 920, 600, In);
    moon(CX - 350, 640, 22, In);
    tag("LUNA", CX - 250, 640, VIOLET, In, 30);
    [760, 880, 1000].forEach((Y, r) => {
      const k = sm(r * 0.2, r * 0.2 + 0.35, Lg);
      for (let i = 0; i < 7; i++) { cell(i, Y, GOLD, In, i >= 4 ? k : 0, 92); cookie(DX(i), Y, 0.3, i >= 4 ? k : 0); }
    });
    if (Pa > 0) { x.save(); x.globalAlpha = cl(Pa); x.setLineDash([16, 12]); x.strokeStyle = GREEN; x.lineWidth = 6; glow(GREEN, 12); rr(DX(4) - 62, 696, DX(6) - DX(4) + 124, 368, 26); x.stroke(); x.restore(); }
    tag("SAME PATTERN", DX(5), 1110, GREEN, Pa, 38);
    tag("EVERY CYCLE", DX(1), 1110, GOLD, Cy, 34);
  }
  if (id === "s7") {
    // a cookie with a calm green check
    const Pa = on("s7", "pattern", u, 0.05, 0.3);
    week(1020, In, [0, 0, 0, 0, Pa, Pa, Pa], GREEN);
    check(CX, 1180, 0.5, Pa);
  }
  x.restore();

  if (id === "s1") words(["HUNGRY BEFORE", "YOUR PERIOD?"], RED, 390, -LEAD - 0.8, 1, 130, flash(u, at("s1", "weakness")) * 0.7);
  if (id === "s2") words(["\"NO", "WILLPOWER\""], RED, 400, -LEAD, 1, 140, flash(u, at("s2", "bad")) * 0.6);
  if (id === "s3") words(["SKIPPING", "BACKFIRES"], RED, 400, -LEAD, 1, 140, flash(u, at("s3", "hungrier")) * 0.6);
  if (id === "s4") words(["IT'S", "COMMON"], GREEN, 400, -LEAD, 1, 140, flash(u, at("s4", "common")) * 0.6);
  if (id === "s5") words(["PLAN", "FOR IT"], GREEN, 400, -LEAD, 1, 140, flash(u, at("s5", "plan")) * 0.6);
  if (id === "s6") words(["LOG THE", "HUNGRY DAYS"], GOLD, 380, -LEAD, 1, 140, flash(u, at("s6", "pattern")) * 0.6);
  if (id === "s7") words(["NOT WEAKNESS.", "A PATTERN."], ORANGE, 640, -LEAD, 1, 150, flash(u, at("s7", "pattern")));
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

// ---- Luna 39: period late? check what changed ----
// a month calendar strip: 7 cells, the expected day glows; late = empty cells after it with a "?"
function qmark(X, Y, c, k, px = 58) {
  if (k <= 0) return;
  x.save(); x.globalAlpha = cl(k); x.font = FONT(px); x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = c; glow(c, 12);
  x.fillText("?", X, Y + 4); x.restore();
}
// small icons for what changed: stress (zigzag), travel (plane), sleep (zz), sick (thermometer)
function icon(kind, X, Y, s, a, c) {
  if (a <= 0) return;
  const q = back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a * 2); x.translate(X, Y); x.scale(s * q, s * q); x.strokeStyle = c; x.fillStyle = c; x.lineWidth = 10; x.lineCap = "round"; x.lineJoin = "round"; glow(c, 16);
  x.beginPath(); x.arc(0, 0, 78, 0, 6.28); x.stroke();
  if (kind === "stress") { x.beginPath(); x.moveTo(-44, 10); x.lineTo(-22, -24); x.lineTo(0, 16); x.lineTo(22, -24); x.lineTo(44, 10); x.stroke(); }
  if (kind === "travel") { x.beginPath(); x.moveTo(-46, 8); x.lineTo(46, -8); x.stroke(); x.beginPath(); x.moveTo(-6, 0); x.lineTo(-24, -36); x.moveTo(-6, 0); x.lineTo(10, 36); x.moveTo(-40, 6); x.lineTo(-48, -14); x.stroke(); }
  if (kind === "sleep") { x.font = FONT(54); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("Zz", 0, 4); }
  if (kind === "sick") { x.beginPath(); x.moveTo(0, -46); x.lineTo(0, 22); x.stroke(); x.beginPath(); x.arc(0, 34, 16, 0, 6.28); x.fill(); }
  x.restore();
}
function draw(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  sky(t);
  const first = id === "s1";
  const cut = first ? 0 : 1 - sm(-LEAD, 0.22 - LEAD, u);
  const z = 1 + 0.035 * cl(u / Math.max(1, d)) + 0.05 * cut * cut;
  x.save(); x.translate(CX, 900); x.scale(z, z); x.translate(-CX, -900);
  const In = first ? 1 : sm(-LEAD, 0.25 - LEAD, u);

  if (id === "s1") {
    // cover-ready at t=0: the expected day (cell 3) glows, cells 4-6 are empty "late" days with "?"
    const La = on("s1", "late", u, 0.05, 0.3), Ch = on("s1", "changed", u, 0.05, 0.3);
    moon(CX, 660, 52, 1);
    for (let i = 0; i < 7; i++) { cell(i, 860, i === 3 ? RED : ORANGE, 1, i === 3 ? 0.9 : i > 3 ? 0.5 + 0.5 * La : 0); if (i > 3) qmark(DX(i), 860, ORANGE, 1); }
    drop(DX(3), 860, 0.5, RED, 0.5);
    tag("DUE", DX(3), 980, RED, 1, 36);
    tag("3 DAYS LATE", DX(5), 980, ORANGE, 1, 36);
    tag("WHAT CHANGED?", CX, 1110, GREEN, Ch, 44);
  }
  if (id === "s2") {
    // the same date every month: three rows with the drop on the same cell, SAME DATE? on "same"
    const Ca = on("s2", "calendar", u, 0.05, 0.3), Sa = on("s2", "same", u, 0.05, 0.3);
    [700, 830, 960].forEach((Y, r) => { const k = sm(r * 0.15, r * 0.15 + 0.3, Ca + In * 0.3); for (let i = 0; i < 7; i++) cell(i, Y, RED, k, i === 3 ? k : 0, 96); drop(DX(3), Y, 0.75, RED, k); });
    tag("SAME DATE EVERY TIME?", CX, 1100, RED, Sa, 40);
  }
  if (id === "s3") {
    // one late row, the phone gets a red X and BROKEN? on "broken"
    const Lt = on("s3", "late", u, 0.05, 0.3), Br = on("s3", "broken", u, 0.05, 0.3);
    phone(CX, 860, 860, 420, In);
    for (let i = 0; i < 7; i++) { cell(i, 860, ORANGE, In, i > 3 ? Lt : 0, 96); if (i > 3) qmark(DX(i), 860, ORANGE, Lt); }
    cross(CX, 860, 150, Br);
    tag("\"IT'S BROKEN\"", CX, 1140, RED, Br, 44);
  }
  if (id === "s4") {
    // four icons pop in on their words; CAN SHIFT A CYCLE on "shift"
    const St = on("s4", "stress", u, 0.05, 0.3), Tr = on("s4", "travel", u, 0.05, 0.3), Sl = on("s4", "sleep", u, 0.05, 0.3), Si = on("s4", "sick", u, 0.05, 0.3), Sh = on("s4", "shift", u, 0.05, 0.35);
    icon("stress", CX - 190, 730, 1, St, ORANGE); tag("STRESS", CX - 190, 850, ORANGE, St, 34);
    icon("travel", CX + 190, 730, 1, Tr, VIOLET); tag("TRAVEL", CX + 190, 850, VIOLET, Tr, 34);
    icon("sleep", CX - 190, 990, 1, Sl, GOLD); tag("SHORT SLEEP", CX - 190, 1110, GOLD, Sl, 34);
    icon("sick", CX + 190, 990, 1, Si, RED); tag("BEING SICK", CX + 190, 1110, RED, Si, 34);
    tag("CAN SHIFT A CYCLE", CX, 1210, GREEN, Sh, 38);
  }
  if (id === "s5") {
    // Luna phone: the late row gets a travel icon logged in it on "log"; +XP; WHY IT MOVED on "moved"
    const Lg = on("s5", "log", u, 0.05, 0.35), Mo = on("s5", "moved", u, 0.05, 0.35);
    phone(CX, 860, 900, 460, In);
    moon(CX - 350, 690, 22, In); tag("LUNA", CX - 250, 690, VIOLET, In, 30);
    for (let i = 0; i < 7; i++) cell(i, 860, GOLD, In, i === 5 ? Mo : 0, 96);
    drop(DX(5), 860, 0.6, RED, Mo);
    icon("travel", DX(1), 860, 0.5, Lg, VIOLET);
    tag("+XP", DX(1), 990, GOLD, Lg, 40);
    tag("NOW YOU KNOW WHY", DX(4) + 20, 990, GREEN, Mo, 36);
  }
  if (id === "s6") {
    // safety: green cross + TAKE A TEST / TALK TO A DOCTOR
    const Ve = on("s6", "very", u, 0.05, 0.3), Te = on("s6", "test", u, 0.05, 0.3), Dr = on("s6", "doctor", u, 0.05, 0.3);
    x.save(); x.globalAlpha = 0.85 * cl(In); x.fillStyle = "rgba(18,10,42,1)"; rr(CX - 360, 620, 720, 560, 40); x.fill(); x.restore();
    x.save(); x.globalAlpha = cl(Ve); x.fillStyle = GREEN; glow(GREEN, 18); rr(CX - 22, 700, 44, 128, 10); x.fill(); rr(CX - 64, 742, 128, 44, 10); x.fill(); x.restore();
    tag("VERY LATE?", CX, 900, ORANGE, Ve, 44);
    tag("TAKE A TEST", CX, 1000, GREEN, Te, 44);
    tag("TALK TO A DOCTOR", CX, 1100, GREEN, Dr, 44);
  }
  if (id === "s7") {
    const Wh = on("s7", "why", u, 0.05, 0.3);
    icon("travel", CX - 150, 1060, 0.6, In, VIOLET); icon("sleep", CX, 1060, 0.6, In, GOLD); icon("stress", CX + 150, 1060, 0.6, In, ORANGE);
    check(CX, 1200, 0.4, Wh);
  }
  x.restore();

  if (id === "s1") words(["PERIOD LATE?", "DON'T PANIC"], RED, 390, -LEAD - 0.8, 1, 130, flash(u, at("s1", "changed")) * 0.7);
  if (id === "s2") words(["SAME DATE", "EVERY MONTH?"], RED, 400, -LEAD, 1, 140, flash(u, at("s2", "same")) * 0.6);
  if (id === "s3") words(["ONE LATE", "PERIOD..."], RED, 400, -LEAD, 1, 140, flash(u, at("s3", "broken")) * 0.6);
  if (id === "s4") words(["LIFE", "MOVES IT"], GREEN, 400, -LEAD, 1, 140, flash(u, at("s4", "shift")) * 0.6);
  if (id === "s5") words(["LOG", "THE WHY"], GOLD, 400, -LEAD, 1, 140, flash(u, at("s5", "moved")) * 0.6);
  if (id === "s6") words(["STAY", "SAFE"], GREEN, 420, -LEAD, 1, 140, flash(u, at("s6", "doctor")) * 0.6);
  if (id === "s7") words(["LATE HAPPENS.", "LOG THE WHY."], ORANGE, 640, -LEAD, 1, 150, flash(u, at("s7", "why")));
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
window.__hf.buildReady["luna-late-why"] = Promise.resolve().then(() => draw(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => draw(e.detail.time));
