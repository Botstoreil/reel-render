// luna-boring-tracker (Luna 29) - NIGHT SKY storybook style, helpers copied from luna-level-twelve.
// Story (topic 19 of the 28, before/after: a boring tracker vs Luna): bored of your tracker? never keep one that gives
// you nothing back -> gray calendar, tap a date, nothing happens -> two weeks later forgotten in a folder ->
// the same log as a game: one tap, +XP -> phases turn into stages, YOU ARE HERE -> streak and level climb ->
// boring gets deleted, fun gets logged.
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

const RED = "#ff6f8a", GREEN = "#7ef0b0", VIOLET = "#c8a8ff", ORANGE = "#ffb86b", WHITE = "#ffffff", GOLD = "#ffe08a", DIM = "#6b5a99", GRAY = "#8a8798";
const CX = 510;
const cv = document.getElementById("world");
const x = cv.getContext("2d");
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const STARS = (() => { const r = rng(29), a = []; for (let i = 0; i < 140; i++) a.push([r() * 1080, r() * 1920, 0.8 + r() * 2.4, r() * 6.28]); return a; })();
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
  x.font = FONT(r * 0.9); x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = c; x.fillText(String(n), 0, 4);
  x.restore();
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
function bar(X, Y, w, a, v, c) {
  if (a <= 0) return;
  const col = c || (v > 0.66 ? GREEN : v > 0.4 ? GOLD : RED);
  x.save(); x.globalAlpha = cl(a);
  x.fillStyle = "rgba(18,10,42,0.92)"; x.strokeStyle = col; x.lineWidth = 6; glow(col, 12);
  rr(X - w / 2, Y - 24, w, 48, 24); x.fill(); x.stroke();
  x.shadowBlur = 0; const ww = (w - 20) * cl(v);
  if (ww > 4) { x.fillStyle = col; rr(X - w / 2 + 10, Y - 14, Math.max(28, ww), 28, 14); x.fill(); }
  x.restore();
}
function face(X, Y, r, a, mood, c) {
  if (a <= 0) return;
  const col = c || (mood > 0 ? GOLD : mood < 0 ? RED : DIM);
  const k = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(k, k);
  x.fillStyle = mix("#1a0f36", col, 0.35); x.strokeStyle = col; x.lineWidth = r * 0.12; glow(col, 14);
  x.beginPath(); x.arc(0, 0, r, 0, 6.28); x.fill(); x.stroke();
  x.shadowBlur = 0; x.fillStyle = col;
  x.beginPath(); x.arc(-r * 0.35, -r * 0.2, r * 0.11, 0, 6.28); x.arc(r * 0.35, -r * 0.2, r * 0.11, 0, 6.28); x.fill();
  x.lineCap = "round"; x.lineWidth = r * 0.12; x.beginPath();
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
function dline(x0, y0, x1, y1, a, c, k = 1, dash = true, lw = 6) {
  if (a <= 0 || k <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.strokeStyle = c; x.lineWidth = lw; x.lineCap = "round"; glow(c, 10);
  if (dash) x.setLineDash([14, 12]);
  x.beginPath(); x.moveTo(x0, y0); x.lineTo(lerp(x0, x1, cl(k)), lerp(y0, y1, cl(k))); x.stroke(); x.restore();
}
// a 4x7 month grid; lit = { index: color }; base = outline colour of unlit cells
function month(X, Y, cs, a, lit = {}, litA = 1, base = DIM) {
  if (a <= 0) return;
  for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) {
    const i = r * 7 + c, L = lit[i];
    cellAt(X - 3 * (cs + 10) + c * (cs + 10), Y - 1.5 * (cs + 10) + r * (cs + 10), cs, L || RED, a, L ? litA : 0, false, base);
  }
}
const mPos = (X, Y, cs, i) => [X - 3 * (cs + 10) + (i % 7) * (cs + 10), Y - 1.5 * (cs + 10) + Math.floor(i / 7) * (cs + 10)];
// a finger tap: a white dot + a ring that grows and fades
function tap(X, Y, k, c = WHITE) {
  if (k <= 0 || k >= 1) return;
  x.save(); x.globalAlpha = 1 - k; x.strokeStyle = c; x.lineWidth = 8; glow(c, 14);
  x.beginPath(); x.arc(X, Y, 20 + 70 * k, 0, 6.28); x.stroke();
  x.globalAlpha = cl(1 - k * 1.5); x.fillStyle = c; x.beginPath(); x.arc(X, Y, 18, 0, 6.28); x.fill(); x.restore();
}
// a folder (box with a tab) that a phone shrinks into
function folder(X, Y, w, h, a, c = GRAY) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.fillStyle = "rgba(40,34,60,0.95)"; x.strokeStyle = c; x.lineWidth = 7; glow(c, 8);
  rr(X - w / 2, Y - h / 2 - 34, w * 0.4, 50, 16); x.fill(); x.stroke();
  rr(X - w / 2, Y - h / 2, w, h, 26); x.fill(); x.stroke(); x.restore();
}
// "zz" for boredom
function zz(X, Y, a, c = GRAY) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.fillStyle = c; x.textAlign = "center"; x.textBaseline = "middle";
  x.font = FONT(50); x.fillText("z", X, Y + 6 * Math.sin(curT * 3)); x.font = FONT(36); x.fillText("z", X + 44, Y - 44 + 6 * Math.sin(curT * 3 + 1));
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
    // a gray tracker phone with a gray month; on "bored" a flat gray face + zz; on "nothing" NOTHING BACK
    const A = sm(-0.1, 0.2, u), Bo = at("s1", "bored"), No = at("s1", "nothing");
    phone(CX, 880, 480, 560, A, GRAY);
    tag("TRACKER", CX, 670, GRAY, A, 32);
    month(CX, 880, 50, A, {}, 1, GRAY);
    face(CX + 290, 660, 58, sm(Bo - 0.15, Bo + 0.2, u), 0, GRAY);
    zz(CX + 300, 570, sm(Bo + 0.1, Bo + 0.4, u));
    tag("NOTHING BACK", CX, 1110, RED, sm(No - 0.1, No + 0.25, u), 40);
  }
  if (id === "s2") {
    // GRAY CALENDAR; a tap on a cell on "tap"; the cell goes gray, flat face + NOTHING HAPPENS on "nothing"
    const A = sm(-0.1, 0.15, u), Ta = at("s2", "tap"), No = at("s2", "nothing");
    phone(CX, 840, 600, 520, A, GRAY);
    month(CX, 850, 64, A, { 10: GRAY }, sm(Ta, Ta + 0.15, u), GRAY);
    const [px, py] = mPos(CX, 850, 64, 10);
    tap(px, py, cl((u - Ta + 0.05) / 0.6));
    face(CX - 220, 1150, 52, sm(No - 0.15, No + 0.2, u), 0, GRAY);
    tag("NOTHING HAPPENS", CX + 90, 1150, RED, sm(No - 0.05, No + 0.25, u), 38);
  }
  if (id === "s3") {
    // TWO WEEKS LATER: dashed empty cells; on "forget" the phone shrinks and slides into a gray folder; red X, FORGOTTEN
    const A = sm(-0.1, 0.15, u), Fo = at("s3", "forget"), Fd = at("s3", "folder");
    tag("2 WEEKS LATER", CX, 600, GRAY, A, 36);
    const sh = sm(Fo, Fd + 0.1, u);
    const s = lerp(1, 0.28, sh), Y = lerp(860, 1010, sh);
    folder(CX, 1020, 300, 210, sm(Fo - 0.2, Fo + 0.1, u));
    x.save(); x.translate(CX, Y); x.scale(s, s); x.translate(-CX, -Y);
    phone(CX, Y, 460, 440, A, GRAY);
    for (let i = 0; i < 7; i++) cellAt(CX - 3 * 58 + i * 58, Y, 48, GRAY, A, 0, true, GRAY);
    x.restore();
    cross(CX + 200, 900, 40, sm(Fd - 0.1, Fd + 0.25, u));
    tag("FORGOTTEN", CX, 1180, RED, sm(Fd - 0.05, Fd + 0.3, u), 40);
  }
  if (id === "s4") {
    // the same phone in violet, a gold month; tap on "tap", the cell fills gold with a drop, +10 XP floats up on "xp"
    const A = sm(-0.1, 0.15, u), Ga = at("s4", "game"), Ta = at("s4", "tap"), Xp = at("s4", "xp", 1, 0.85);
    const P = sm(Ga - 0.2, Ga + 0.2, u);
    phone(CX, 850, 600, 520, A, mix(GRAY, VIOLET, P));
    month(CX, 860, 64, A, { 10: GOLD }, sm(Ta, Ta + 0.2, u), mix(GRAY, VIOLET, P));
    const [px, py] = mPos(CX, 860, 64, 10);
    tap(px, py, cl((u - Ta + 0.05) / 0.6));
    drop(px, py + 4, 14, sm(Ta + 0.05, Ta + 0.3, u));
    const Ea = at("s4", "earn"), Fl = sm(Ea - 0.25, Xp + 0.05, u);
    tag("+10 XP", CX, 690 - 30 * Fl, GOLD, Fl, 50);
    for (let j = 0; j < 2; j++) star(CX - 190 + j * 380, 665, 26, sm(Ea - 0.1 + j * 0.1, Ea + 0.2 + j * 0.1, u));
    tag("SAME LOG", CX, 1150, VIOLET, P, 38);
  }
  if (id === "s5") {
    // 4 stages on a path (badges 1-4, dashed links); a gold star hops to stage 2 and YOU ARE HERE on "where"
    const A = sm(-0.1, 0.15, u), Ph = at("s5", "phases"), St = at("s5", "stages"), Wh = at("s5", "where");
    const XS = [200, 400, 620, 820], YS = [900, 780, 900, 780];
    for (let i = 0; i < 3; i++) dline(XS[i], YS[i], XS[i + 1], YS[i + 1], A, VIOLET, sm(St - 0.2 + i * 0.12, St + 0.2 + i * 0.12, u), true, 6);
    for (let i = 0; i < 4; i++) badge(i + 1, XS[i], YS[i], sm(Ph - 0.1 + i * 0.12, Ph + 0.25 + i * 0.12, u), i === 1 ? GOLD : VIOLET, 60);
    tag("STAGE", XS[0], YS[0] + 100, VIOLET, sm(St - 0.1, St + 0.2, u), 32);
    const H = sm(Wh - 0.3, Wh + 0.1, u);
    star(lerp(XS[0], XS[1], H), lerp(YS[0], YS[1], H) - 100 - 50 * Math.sin(Math.PI * H), 34, sm(St, St + 0.3, u));
    tag("YOU ARE HERE", XS[1] + 80, 1060, GOLD, sm(Wh - 0.05, Wh + 0.3, u), 42);
    dline(XS[1], 1015, XS[1], 860, sm(Wh, Wh + 0.3, u), GOLD, sm(Wh, Wh + 0.4, u), false, 6);
  }
  if (id === "s6") {
    // a 7-day streak row fills gold with checks (from "logging" to "streak"); STREAK 7; XP bar fills; level badge 3 -> 4 on "climb", LEVEL UP
    const A = sm(-0.1, 0.15, u), Lo = at("s6", "logging"), Sk = at("s6", "streak"), Lv = at("s6", "level"), Cl = at("s6", "climb");
    const fk = sm(Lo - 0.2, Sk + 0.2, u);
    for (let i = 0; i < 7; i++) {
      const X = CX - 3 * 116 + i * 116, li = sm(i / 7, (i + 1) / 7, fk);
      cellAt(X, 680, 98, GOLD, A, li);
      if (li > 0.5) check(X, 680, 0.3, li, GOLD);
    }
    tag("STREAK: 7 DAYS", CX, 800, GOLD, sm(Sk - 0.1, Sk + 0.25, u), 38);
    tag("XP", 170, 920, GOLD, A, 34);
    bar(CX + 60, 920, 580, A, lerp(0.15, 1, sm(Lo, Cl + 0.2, u)), GOLD);
    const up = sm(Cl - 0.1, Cl + 0.15, u);
    badge(up > 0.5 ? 4 : 3, CX, 1060, sm(Lv - 0.3, Lv, u), up > 0.5 ? GOLD : VIOLET, 70 + 12 * flash(u, Cl + 0.05));
    for (let j = 0; j < 2; j++) star(CX - 170 + j * 340, 1060, 30, sm(Cl + j * 0.1, Cl + 0.3 + j * 0.1, u));
    tag("LEVEL UP", CX, 1170, GREEN, sm(Cl, Cl + 0.3, u), 38);
  }
  if (id === "s7") {
    // gray phone with a red X (deleted) vs a gold phone with a check (logged)
    const A = sm(-0.1, 0.2, u), De = at("s7", "deleted"), Lg = at("s7", "logged");
    phone(CX - 220, 1050, 260, 300, A, GRAY);
    cross(CX - 220, 1050, 56, sm(De - 0.15, De + 0.2, u));
    phone(CX + 220, 1050, 260, 300, sm(Lg - 0.5, Lg - 0.2, u), GOLD);
    check(CX + 220, 1050, 0.6, sm(Lg - 0.1, Lg + 0.3, u), GOLD);
    for (let j = 0; j < 2; j++) star(CX + 120 + j * 200, 870, 24, sm(Lg + j * 0.1, Lg + 0.3 + j * 0.1, u));
  }
  x.restore();

  if (id === "s1") words(["NEVER KEEP A", "BORING TRACKER"], RED, 410, 0.0, 1, 140, Math.max(flash(u, at("s1", "never")), flash(u, at("s1", "bored")) * 0.6));
  if (id === "s2") words(["TAP. NOTHING."], RED, 420, 0.0, 1, 130, flash(u, at("s2", "nothing")) * 0.6);
  if (id === "s3") words(["FORGOTTEN"], RED, 420, 0.0, 1, 150, flash(u, at("s3", "forget")) * 0.6);
  if (id === "s4") words(["SAME LOG.", "NOW A GAME."], GREEN, 410, 0.0, 1, 130, flash(u, at("s4", "game")) * 0.6);
  if (id === "s5") words(["PHASES = STAGES"], VIOLET, 430, 0.0, 1, 130, flash(u, at("s5", "stages")) * 0.6);
  if (id === "s6") words(["KEEP THE STREAK"], GOLD, 430, 0.0, 1, 130, flash(u, at("s6", "streak")) * 0.8);
  if (id === "s7") {
    words(["BORING: DELETED."], ORANGE, 560, 0.0, 1, 120, flash(u, at("s7", "deleted")));
    words(["FUN: LOGGED."], GOLD, 760, at("s7", "fun") - 0.15, 1, 130, flash(u, at("s7", "logged")));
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
window.__hf.buildReady["luna-boring-tracker"] = Promise.resolve().then(() => draw(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => draw(e.detail.time));
