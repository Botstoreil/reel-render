// luna-late-once (Luna 22) - NIGHT SKY storybook style, helpers copied from luna-cravings.
// Story: period late this month -> "never throw out your tracker" -> you decide the app got it wrong, delete it ->
// next month guessing again, no history -> stress / travel / sick / bad sleep can shift a cycle -> log the late one
// too (+XP), one odd month is part of your pattern -> very late or worried? talk to a doctor -> not failure, keep logging.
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
const STARS = (() => { const r = rng(22), a = []; for (let i = 0; i < 140; i++) a.push([r() * 1080, r() * 1920, 0.8 + r() * 2.4, r() * 6.28]); return a; })();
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
function moon(X, Y, r, a = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(X, Y);
  x.fillStyle = "#f4ecff"; glow("#f4ecff", 30); x.beginPath(); x.arc(0, 0, r, 0, 6.28); x.fill();
  x.shadowBlur = 0; x.fillStyle = "#22124a"; x.beginPath(); x.arc(r * 0.42, -r * 0.27, r * 0.86, 0, 6.28); x.fill();
  x.restore();
}
function heart(X, Y, s, a, c = GREEN) {
  if (a <= 0) return;
  const k = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s * k, s * k); x.fillStyle = c; glow(c, 20);
  x.beginPath(); x.moveTo(0, 60); x.bezierCurveTo(-110, -10, -60, -100, 0, -40); x.bezierCurveTo(60, -100, 110, -10, 0, 60); x.fill();
  x.restore();
}
function drop(X, Y, r, a, c = RED) {
  if (a <= 0) return;
  const s = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s); x.fillStyle = c; glow(c, 14);
  x.beginPath(); x.moveTo(0, -r * 1.5); x.bezierCurveTo(r * 0.9, -r * 0.4, r, r * 0.3, r, r * 0.45); x.arc(0, r * 0.45, r, 0, Math.PI); x.bezierCurveTo(-r, r * 0.3, -r * 0.9, -r * 0.4, 0, -r * 1.5); x.fill();
  x.restore();
}

// ---- props for this reel ----
// wide phone with a week row of day cells
const STEP = 112, CWD = 94;
const DX = (i) => CX - 3 * STEP + i * STEP;
function phone(X, Y, w, h, a, c = VIOLET) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.fillStyle = "rgba(18,10,42,0.92)"; rr(X - w / 2, Y - h / 2, w, h, 54); x.fill();
  x.lineWidth = 8; x.strokeStyle = c; glow(c, 18); x.stroke();
  x.fillStyle = DIM; rr(X - 60, Y - h / 2 + 22, 120, 14, 7); x.fill(); x.restore();
}
function cell(i, Y, c, a, hi = 0, dashed = false) {
  if (a <= 0) return;
  const X = DX(i);
  x.save(); x.globalAlpha = cl(a);
  x.fillStyle = hi > 0 ? mix("#1a0f36", c, 0.25 * cl(hi)) : "rgba(18,10,42,0.88)"; rr(X - CWD / 2, Y - CWD / 2, CWD, CWD, 18); x.fill();
  if (dashed) x.setLineDash([12, 10]);
  x.lineWidth = 4 + 4 * cl(hi); x.strokeStyle = hi > 0 ? c : DIM; glow(c, 6 + 18 * cl(hi)); x.stroke();
  x.restore();
}
function qmark(X, Y, px, a, c = GOLD) {
  if (a <= 0) return;
  const s = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s); x.font = FONT(px); x.textAlign = "center"; x.textBaseline = "middle";
  x.fillStyle = c; glow(c, 12); x.fillText("?", 0, 4); x.restore();
}
// the Luna app on a small upright phone (moon logo + a drop), rot in radians
function appPhone(X, Y, s, rot, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.rotate(rot); x.scale(s, s);
  x.fillStyle = "#2a1546"; rr(-120, -220, 240, 440, 40); x.fill();
  x.lineWidth = 10; x.strokeStyle = VIOLET; glow(VIOLET, 18); x.stroke();
  x.shadowBlur = 0; x.fillStyle = "#6d2b79"; rr(-90, -170, 180, 180, 36); x.fill();
  x.restore();
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.rotate(rot); x.scale(s, s);
  moon(0, -80, 56, 1);
  x.restore();
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.rotate(rot); x.scale(s, s);
  for (let i = 0; i < 3; i++) { x.fillStyle = i === 1 ? GOLD : DIM; rr(-80, 50 + i * 44, i === 1 ? 120 : 160, 22, 11); x.fill(); }
  x.restore();
}
// trash bin, drawn in two parts so a phone can drop "into" it: back rim first, body after the phone
function binBack(X, Y, s, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s);
  x.fillStyle = "#1a0f36"; x.beginPath(); x.ellipse(0, -120, 150, 30, 0, 0, 6.28); x.fill();
  x.restore();
}
function binFront(X, Y, s, a, lid = 0) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s);
  x.fillStyle = "rgba(40,16,52,0.97)"; x.strokeStyle = RED; x.lineWidth = 10; glow(RED, 16);
  x.beginPath(); x.moveTo(-150, -120); x.lineTo(150, -120); x.lineTo(115, 140); x.lineTo(-115, 140); x.closePath(); x.fill(); x.stroke();
  x.shadowBlur = 0; x.strokeStyle = "rgba(255,111,138,0.45)"; x.lineWidth = 8;
  for (const lx of [-60, 0, 60]) { x.beginPath(); x.moveTo(lx, -80); x.lineTo(lx * 0.85, 105); x.stroke(); }
  // lid swings open with lid (0 closed .. 1 open)
  x.save(); x.translate(150, -134); x.rotate(-lid * 1.1); x.strokeStyle = RED; x.lineWidth = 10; glow(RED, 14); x.fillStyle = "rgba(40,16,52,0.97)";
  rr(-320, -22, 320, 26, 12); x.fill(); x.stroke(); x.restore();
  x.restore();
}
// cause icons
function bolt(X, Y, s, a, c = VIOLET) {
  if (a <= 0) return;
  const k = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s * k, s * k); x.fillStyle = c; glow(c, 18);
  x.beginPath(); x.moveTo(20, -80); x.lineTo(-45, 10); x.lineTo(-2, 10); x.lineTo(-22, 80); x.lineTo(48, -14); x.lineTo(6, -14); x.closePath(); x.fill();
  x.restore();
}
function plane(X, Y, s, a, c = VIOLET) {
  if (a <= 0) return;
  const k = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s * k, s * k); x.rotate(-0.5); x.fillStyle = c; glow(c, 18);
  rr(-80, -14, 160, 28, 14); x.fill();                                                            // body
  x.beginPath(); x.moveTo(-10, -10); x.lineTo(-40, -70); x.lineTo(-18, -70); x.lineTo(30, -10); x.closePath(); x.fill(); // wing
  x.beginPath(); x.moveTo(-10, 10); x.lineTo(-40, 70); x.lineTo(-18, 70); x.lineTo(30, 10); x.closePath(); x.fill();
  x.beginPath(); x.moveTo(-70, -8); x.lineTo(-88, -40); x.lineTo(-74, -40); x.lineTo(-56, -8); x.closePath(); x.fill();   // tail
  x.restore();
}
function thermo(X, Y, s, a, c = VIOLET) {
  if (a <= 0) return;
  const k = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s * k, s * k); x.rotate(0.35);
  x.strokeStyle = c; x.lineWidth = 10; glow(c, 16); x.fillStyle = "rgba(18,10,42,0.9)";
  rr(-18, -80, 36, 120, 18); x.fill(); x.stroke();
  x.beginPath(); x.arc(0, 55, 32, 0, 6.28); x.fill(); x.stroke();
  x.fillStyle = RED; x.shadowColor = RED; x.beginPath(); x.arc(0, 55, 20, 0, 6.28); x.fill(); rr(-7, -40, 14, 90, 7); x.fill();
  x.restore();
}
function sleepy(X, Y, s, a, c = VIOLET) {
  if (a <= 0) return;
  const k = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s * k, s * k);
  moon(-20, 10, 62, 1);
  x.font = FONT(46); x.fillStyle = c; glow(c, 12); x.textAlign = "center"; x.fillText("Z", 58, -30); x.font = FONT(32); x.fillText("Z", 88, -66);
  x.restore();
}
// cycle history: one bar per month; bar k of n is the odd one (longer, gold)
function history(X, Y, a, odd, oddK, patK) {
  if (a <= 0) return;
  const L = [0.62, 0.66, 0.6, 0.95, 0.64, 0.63];
  x.save(); x.globalAlpha = cl(a);
  x.fillStyle = "rgba(18,10,42,0.9)"; rr(X - 400, Y - 220, 800, 440, 40); x.fill();
  x.lineWidth = 8; x.strokeStyle = VIOLET; glow(VIOLET, 16); x.stroke(); x.shadowBlur = 0;
  L.forEach((l, i) => {
    const gk = cl(a * 6 - i * 0.7);
    if (gk <= 0) return;
    const y0 = Y - 165 + i * 66;
    const isOdd = i === odd;
    const c = isOdd ? mix(VIOLET, GOLD, oddK) : mix(VIOLET, GREEN, patK);
    moon(X - 330, y0, 16, 0.9);
    x.fillStyle = c; glow(c, isOdd ? 8 + 14 * oddK : 8);
    rr(X - 290, y0 - 16, 640 * l * gk, 32, 16); x.fill(); x.shadowBlur = 0;
  });
  x.restore();
}
// green medical cross badge
function medic(X, Y, s, a) {
  if (a <= 0) return;
  const k = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s * k, s * k);
  x.fillStyle = "rgba(18,10,42,0.92)"; x.strokeStyle = GREEN; x.lineWidth = 12; glow(GREEN, 22);
  x.beginPath(); x.arc(0, 0, 160, 0, 6.28); x.fill(); x.stroke();
  x.fillStyle = GREEN; rr(-34, -100, 68, 200, 16); x.fill(); rr(-100, -34, 200, 68, 16); x.fill();
  x.restore();
}

const DUE = 2;
function draw(t) {
  const { id, u, d } = sceneOf(t);
  curU = u; curT = t;
  x.setTransform(1, 0, 0, 1, 0, 0);
  sky(t);
  const cut = 1 - sm(-LEAD, 0.22 - LEAD, u);
  const z = 1 + 0.035 * cl(u / Math.max(1, d)) + 0.05 * cut * cut;
  x.save(); x.translate(CX, 900); x.scale(z, z); x.translate(-CX, -900);

  if (id === "s1") {
    // a week on the tracker: DUE day passes with no drop, the days after go red -> LATE; at "throw" the phone shakes
    const La = on("s1", "late", u, 0.05, 0.3), Th = on("s1", "throw", u, 0.05, 0.3);
    const shk = Th * 7 * Math.sin(u * 40);
    x.save(); x.translate(shk, 0);
    phone(CX, 860, 860, 360, sm(0, 0.25, u));
    tag("YOUR CYCLE", CX, 735, VIOLET, sm(0.05, 0.35, u), 34);
    const days = sm(0.1, at("s1", "month") + 0.1, u) * 7; // days light up left to right
    for (let i = 0; i < 7; i++) {
      const past = cl(days - i);
      const late = i > DUE && past > 0 ? La : 0;
      cell(i, 880, i === DUE ? GOLD : RED, cl(sm(0.0, 0.5, u) * 7 - i * 0.5), i === DUE ? 0.6 : late, i === DUE);
    }
    tag("DUE", DX(DUE), 990, GOLD, sm(0.15, 0.4, u), 30);
    x.restore();
    tag("LATE", DX(5), 1080, RED, La, 46);
  }
  if (id === "s2") {
    // "the app got it wrong" -> WRONG? stamp on the app; at "delete" the app phone falls into a red bin
    const Wr = on("s2", "wrong", u, 0.05, 0.3), De = on("s2", "delete", u, 0.05, 0.3);
    const f = sm(at("s2", "delete") - 0.05, at("s2", "delete") + 0.55, u);
    binBack(CX, 1120, 0.9, De);
    appPhone(CX + 140 * (1 - f) - 0, lerp(800, 1090, f), lerp(1, 0.42, f), lerp(0.08, 0.7, f), 1 - sm(0.75, 1, f));
    binFront(CX, 1120, 0.9, De, De * (1 - sm(0.85, 1, f) * 0.9));
    tag("APP WRONG?", CX - 150, 640, RED, Wr, 42);
    tag("DELETED", CX + 230, 960, RED, on("s2", "it", u, 0.05, 0.3, 2), 40);
  }
  if (id === "s3") {
    // next month: empty week, a ? pops in every day; at "history" an empty history card, NO HISTORY
    const Gu = on("s3", "guessing", u, 0.05, 0.3), Hi = on("s3", "history", u, 0.05, 0.3);
    phone(CX, 800, 860, 300, sm(0, 0.25, u), RED);
    for (let i = 0; i < 7; i++) {
      cell(i, 810, RED, cl(sm(0.0, 0.4, u) * 7 - i * 0.5));
      qmark(DX(i), 810, 64, cl(sm(at("s3", "guessing") - 0.3, at("s3", "again") + 0.3, u) * 7 - i), i % 2 ? RED : GOLD);
    }
    tag("GUESSING", CX - 170, 690, RED, Gu, 38);
    // empty history card
    x.save(); x.globalAlpha = Hi; x.fillStyle = "rgba(18,10,42,0.9)"; rr(CX - 300, 990, 600, 150, 30); x.fill();
    x.setLineDash([14, 12]); x.lineWidth = 6; x.strokeStyle = DIM; x.stroke();
    for (let i = 0; i < 2; i++) { rr(CX - 240, 1030 + i * 50, 480, 24, 12); x.stroke(); }
    x.restore();
    tag("NO HISTORY", CX, 1185, RED, on("s3", "all", u, 0.05, 0.3), 42);
  }
  if (id === "s4") {
    // four things that can shift a cycle pop in on their words, then a drop slides later on "shift"
    const St = on("s4", "stress", u, 0.15, 0.3), Tr = on("s4", "travel", u, 0.05, 0.3), Si = on("s4", "sick", u, 0.05, 0.3), Sl = on("s4", "sleep", u, 0.05, 0.3), Sh = on("s4", "shift", u, 0.05, 0.3);
    bolt(300, 680, 1.15, St); tag("STRESS", 300, 800, VIOLET, St, 40);
    plane(720, 680, 1.05, Tr); tag("TRAVEL", 720, 800, VIOLET, Tr, 40);
    thermo(300, 915, 1.05, Si); tag("SICK", 300, 1035, VIOLET, Si, 40);
    sleepy(720, 920, 1.05, Sl); tag("BAD SLEEP", 720, 1035, VIOLET, Sl, 40);
    // the shift: drop moves right along a dotted track
    const mv = sm(at("s4", "shift"), at("s4", "cycle") + 0.3, u);
    x.save(); x.globalAlpha = Sh; x.setLineDash([10, 14]); x.lineWidth = 6; x.strokeStyle = GREEN; x.beginPath(); x.moveTo(280, 1140); x.lineTo(760, 1140); x.stroke(); x.restore();
    drop(lerp(320, 700, mv), 1135, 24, Sh, RED);
  }
  if (id === "s5") {
    // log the late one: drop lands on the late day + XP; then the cycle history with one odd month, part of the pattern
    const Lo = on("s5", "log", u, 0.15, 0.25), Lt = on("s5", "late", u, 0.05, 0.3), Od = on("s5", "odd", u, 0.05, 0.3), Pa = on("s5", "pattern", u, 0.05, 0.3);
    const swap = sm(at("s5", "one", 2) - 0.15, at("s5", "one", 2) + 0.15, u);
    const A = 1 - swap;
    if (A > 0) {
      phone(CX, 840, 860, 360, A * sm(0, 0.2, u), GREEN);
      for (let i = 0; i < 7; i++) cell(i, 860, i === 5 ? RED : GREEN, A * cl(sm(0, 0.3, u) * 7 - i * 0.6), i === 5 ? Lt : 0, i === DUE);
      x.save(); x.globalAlpha = A; drop(DX(5), 860, 24, Lt); x.restore();
      tag("LOGGED", DX(5) - 130, 1090, GREEN, A * Lt, 46);
      tag("+XP", DX(5) + 110, 1090, GOLD, A * on("s5", "too", u, 0.05, 0.3), 46);
    }
    if (swap > 0) {
      history(CX, 860, swap, 3, Od, Pa);
      tag("ODD MONTH", CX + 260, 1130, GOLD, swap * Od, 38);
      tag("YOUR PATTERN", CX - 120, 1130, GREEN, swap * Pa, 38);
    }
    void Lo;
  }
  if (id === "s6") {
    // very late or worried -> talk to a doctor (green cross badge), a small heart
    const Wo = on("s6", "worried", u, 0.05, 0.3), Ta = on("s6", "talk", u, 0.05, 0.3);
    medic(CX, 870, 1.0, sm(0, 0.3, u));
    heart(CX + 250, 700, 0.55, Wo, VIOLET);
    tag("TALK TO A DOCTOR", CX, 1110, GREEN, Ta, 44);
  }
  if (id === "s7") {
    // calm row of logged days under the card; check on "keep"
    for (let i = 0; i < 7; i++) cell(i, 1100, GREEN, cl(sm(0, 0.4, u) * 7 - i * 0.6), 0.5);
    drop(DX(5), 1100, 20, sm(0.1, 0.4, u));
    check(CX + 320, 960, 0.4, on("s7", "keep", u, 0.05, 0.3));
  }
  x.restore();

  if (id === "s1") words(["NEVER THROW OUT", "YOUR TRACKER"], RED, 420, 0.0, 1, 140, Math.max(flash(u, 0.05), flash(u, at("s1", "throw"))));
  if (id === "s2") words(["THE APP GOT", "IT WRONG?"], RED, 410, 0.0, 1, 140, flash(u, at("s2", "delete")) * 0.6);
  if (id === "s3") words(["GUESSING", "AGAIN"], RED, 420, 0.0, 1, 140, flash(u, at("s3", "history")) * 0.6);
  if (id === "s4") words(["CYCLES", "CAN SHIFT"], GREEN, 400, 0.0, 1, 140, flash(u, at("s4", "shift")) * 0.6);
  if (id === "s5") words(["LOG THE", "LATE ONE"], GREEN, 420, 0.0, 1, 140, flash(u, at("s5", "pattern")) * 0.6);
  if (id === "s6") words(["VERY LATE?", "WORRIED?"], VIOLET, 420, 0.0, 1, 140, flash(u, at("s6", "talk")) * 0.6);
  if (id === "s7") {
    words(["NOT FAILURE."], ORANGE, 560, 0.0, 1, 130, flash(u, at("s7", "failure")));
    words(["KEEP LOGGING."], ORANGE, 790, at("s7", "keep") - 0.05, 1, 130, flash(u, at("s7", "keep")));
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
window.__hf.buildReady["luna-late-once"] = Promise.resolve().then(() => draw(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => draw(e.detail.time));
