// luna-cycles-move (Luna 10) - NIGHT SKY storybook style, helpers copied from luna-not-28 / luna-stop-guessing.
// Story: "it always comes on the 1st" -> it came on the 5th, pool day cancelled -> a cycle is not a calendar month
// (30-day cycle: JAN 1 -> JAN 31 -> MAR 2) -> log day one, see your pattern -> plan a window, not a date.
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
function drop(X, Y, s, c, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s); x.fillStyle = c; glow(c, 14);
  x.beginPath(); x.moveTo(0, -26); x.quadraticCurveTo(24, 6, 0, 24); x.quadraticCurveTo(-24, 6, 0, -26); x.fill(); x.restore();
}
// sun over water = "pool day"
function sun(X, Y, s, a, t = 0) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s);
  x.strokeStyle = GOLD; x.fillStyle = GOLD; x.lineWidth = 6; x.lineCap = "round"; glow(GOLD, 16);
  x.beginPath(); x.arc(0, -8, 14, 0, 6.28); x.fill();
  for (let i = 0; i < 8; i++) { const A = i * Math.PI / 4 + t; x.beginPath(); x.moveTo(Math.cos(A) * 20, -8 + Math.sin(A) * 20); x.lineTo(Math.cos(A) * 28, -8 + Math.sin(A) * 28); x.stroke(); }
  x.strokeStyle = BLUE; glow(BLUE, 10); x.lineWidth = 5;
  x.beginPath(); for (let i = 0; i <= 8; i++) x.lineTo(-30 + i * 7.5, 22 + (i % 2 ? -4 : 4)); x.stroke();
  x.restore();
}
function moon(X, Y, r, a = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(X, Y);
  x.fillStyle = "#f4ecff"; glow("#f4ecff", 30); x.beginPath(); x.arc(0, 0, r, 0, 6.28); x.fill();
  x.shadowBlur = 0; x.fillStyle = "#22124a"; x.beginPath(); x.arc(r * 0.42, -r * 0.27, r * 0.86, 0, 6.28); x.fill();
  x.restore();
}
// month grid 7 x 5 with day numbers; mark(i) returns [color, kind, k] or null; kind "drop" | "sun" | "glow" | "q"
function grid(X, Y, c, a, mark = () => null, t = 0) {
  const cw = 92, ch = 70, x0 = X - (7 * cw) / 2, y0 = Y - (5 * ch) / 2;
  const pos = (i) => [x0 + (i % 7) * cw + cw / 2, y0 + Math.floor(i / 7) * ch + ch / 2];
  if (a <= 0) return pos;
  x.save(); x.globalAlpha = a;
  x.fillStyle = "rgba(18,10,42,0.92)"; rr(x0 - 20, y0 - 80, 7 * cw + 40, 5 * ch + 100, 26); x.fill();
  x.strokeStyle = c; x.lineWidth = 7; glow(c, 12); x.stroke(); x.shadowBlur = 0;
  x.fillStyle = c; rr(x0 - 20, y0 - 80, 7 * cw + 40, 60, 26); x.fill();
  for (let i = 0; i < 35; i++) {
    const [px, py] = pos(i), m = mark(i);
    x.globalAlpha = a; x.strokeStyle = DIM; x.lineWidth = 3; rr(px - 40, py - 30, 80, 60, 12); x.stroke();
    x.fillStyle = DIM; x.font = FONT(20); x.textAlign = "left"; x.textBaseline = "top"; x.fillText(String(i + 1), px - 34, py - 26);
    if (!m) continue;
    const [mc, kind, k = 1] = m; if (k <= 0) continue;
    x.globalAlpha = a * cl(k);
    if (kind === "drop") drop(px + 6, py + 4, 0.9, mc, a * cl(k));
    else if (kind === "sun") sun(px + 4, py + 2, 0.9, a * cl(k), t);
    else if (kind === "q") { x.fillStyle = mc; x.font = FONT(52); x.textAlign = "center"; x.textBaseline = "middle"; glow(mc, 12); x.fillText("?", px, py + 3); x.shadowBlur = 0; }
    else { x.fillStyle = mc; x.globalAlpha = a * cl(k) * 0.4; glow(mc, 20); rr(px - 40, py - 30, 80, 60, 12); x.fill(); x.shadowBlur = 0; x.globalAlpha = a * cl(k); x.strokeStyle = mc; x.lineWidth = 6; rr(px - 40, py - 30, 80, 60, 12); x.stroke(); }
  }
  x.restore();
  return pos;
}
// cycle-length bars on a 0..42 day scale
const BX = (dd) => 120 + dd * (780 / 42);
function bar(Y, len, c, k, a = 1) {
  if (k <= 0 || a <= 0) return;
  x.save(); x.globalAlpha = a; x.fillStyle = c; glow(c, 12); rr(BX(0), Y - 22, (BX(len) - BX(0)) * cl(k), 44, 22); x.fill(); x.restore();
}
function zone(d0, d1, Y0, Y1, a) { if (a <= 0) return; x.save(); x.globalAlpha = 0.25 * a; x.fillStyle = GREEN; glow(GREEN, 24); rr(BX(d0), Y0, BX(d1) - BX(d0), Y1 - Y0, 20); x.fill(); x.globalAlpha = a; x.strokeStyle = GREEN; x.lineWidth = 6; x.stroke(); x.restore(); }

const GY = 1010; // grid centre
function draw(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  sky(t);
  const cut = 1 - sm(-LEAD, 0.22 - LEAD, u);
  const z = 1 + 0.035 * cl(u / Math.max(1, d)) + 0.05 * cut * cut;
  x.save(); x.translate(CX, 900); x.scale(z, z); x.translate(-CX, -900);

  if (id === "s1") {
    // every month the drop sits on day 1... then "never": day 1 gets crossed out
    const Fi = on("s1", "first", u, 0.2, 0.3), Ne = on("s1", "never", u, 0.05, 0.4);
    const pos = grid(CX, GY, VIOLET, sm(0, 0.25, u), (i) => (i === 0 ? [RED, "drop", Fi] : null));
    tag("ALWAYS THE 1ST?", CX, 660, GOLD, sm(0.1, 0.4, u) * (1 - 0.4 * Ne), 44);
    const [px, py] = pos(0);
    cross(px, py, 44, Ne);
  }
  if (id === "s2") {
    // pool day booked on the 5th, period "expected" on the 1st
    const Po = on("s2", "pool", u, 0.1, 0.3), Fi = on("s2", "first", u, 0.1, 0.3);
    grid(CX, GY, VIOLET, 1, (i) => (i === 4 ? [GOLD, "sun", Po] : i === 0 ? [RED, "drop", 0.35 + 0.65 * Fi] : null), t);
    tag("POOL DAY: 5TH", 360, 660, GOLD, Po, 40);
    tag("PERIOD: 1ST", 760, 660, RED, Fi, 40);
  }
  if (id === "s3") {
    // day 1 stays empty, the drop lands on the 5th, right on the pool day -> cancelled
    const St = on("s3", "starts", u, 0.1, 0.3), Fi = on("s3", "fifth", u, 0.05, 0.3), Ca = on("s3", "cancelled", u, 0.05, 0.4);
    const pos = grid(CX, GY, VIOLET, 1, (i) => (i === 0 ? [DIM, "q", 1 - St] : i === 4 ? (Fi > 0.5 ? [RED, "drop", Fi] : [GOLD, "sun", 1 - Fi * 2]) : null), t);
    const [px, py] = pos(4);
    const shk = Ca * 5 * Math.sin(u * 47);
    x.save(); x.globalAlpha = Fi; x.strokeStyle = RED; x.lineWidth = 8; glow(RED, 18); rr(px - 44 + shk, py - 34, 88, 68, 14); x.stroke(); x.restore();
    tag("CAME ON THE 5TH", 360, 660, RED, Fi, 40);
    tag("CANCELLED", 770, 660, RED, Ca, 40);
    cross(px, py, 30, Ca);
  }
  if (id === "s4") {
    // a 30-day cycle on real dates: JAN 1 -> JAN 31 -> MAR 2
    const Ca = on("s4", "calendar", u, 0.2, 0.3), Th = on("s4", "thirty", u, 0.1, 0.3), Dr = on("s4", "drifts", u, 0.1, 0.3);
    const rows = [[700, "JAN 1", sm(0, 0.3, u)], [930, "JAN 31", Th], [1160, "MAR 2", Dr]];
    rows.forEach(([Y, txt, k], i) => {
      drop(300, Y, 1.6, RED, k);
      tag(txt, 520, Y, i === 0 ? VIOLET : GREEN, k, 56);
      if (i > 0) { arrow(300, rows[i - 1][0] + 50, 300, Y - 50, DIM, k, 8); tag("+30 DAYS", 760, Y - 115, GOLD, k, 32); }
    });
    tag("30-DAY CYCLE", CX, 1300, VIOLET, Ca, 40);
  }
  if (id === "s5") {
    // log day one of each period: bars of your own cycles, and a band where they cluster
    const Lo = on("s5", "log", u, 0.05, 0.3), Pe = on("s5", "period", u, 0.1, 0.3), Pa = on("s5", "pattern", u, 0.1, 0.4);
    const L = [29, 31, 30, 32];
    zone(28, 33, 640, 1100, Pa);
    L.forEach((len, i) => { bar(700 + i * 110, len, SEA[i], cl(Pe * 4 - i)); drop(BX(0) - 30 + 0 * len, 700 + i * 110, 0.9, RED, cl(Lo * 4 - i)); });
    tag("DAY 1, LOGGED", 300, 600, RED, Lo, 36);
    tag("YOUR PATTERN", CX, 1190, GREEN, Pa, 42);
  }
  if (id === "s6") {
    // the grid again: a green window over a few days instead of one fixed date
    const Wi = on("s6", "window", u, 0.1, 0.4), Fx = on("s6", "fixed", u, 0.05, 0.4);
    const pos = grid(CX, GY, VIOLET, 1, (i) => (i >= 1 && i <= 5 ? [GREEN, "glow", cl(Wi * 5 - (i - 1))] : null));
    const [p0x, p0y] = pos(1), [p1x] = pos(5);
    tag("YOUR WINDOW", (p0x + p1x) / 2, 660, GREEN, Wi, 42);
    x.save(); x.globalAlpha = Fx; x.strokeStyle = RED; x.lineWidth = 7; glow(RED, 14); rr(pos(0)[0] - 40, pos(0)[1] - 30, 80, 60, 12); x.stroke(); x.restore();
    tag("ONE DATE", 250, 570, RED, Fx, 36);
    cross(250 + 140, 570, 24, Fx);
  }
  if (id === "s7") {
    grid(CX, 1040, VIOLET, 0.7, (i) => (i >= 1 && i <= 5 ? [GREEN, "glow", 1] : null));
    check(CX + 300, 1190, 0.45, on("s7", "window", u, 0.05, 0.3));
  }
  x.restore();

  if (id === "s1") words(["NEVER COUNT ON", "THE SAME DATE"], RED, 360, 0.0, 1, 140, Math.max(flash(u, 0.05), flash(u, at("s1", "never"))));
  if (id === "s2") words(["POOL DAY", "ON THE 5TH"], RED, 360, 0.0, 1, 140, flash(u, at("s2", "pool")) * 0.6);
  if (id === "s3") words(["IT CAME", "ON THE 5TH"], RED, 360, 0.0, 1, 140, flash(u, at("s3", "fifth")) * 0.6);
  if (id === "s4") words(["CYCLE IS NOT", "A MONTH"], GREEN, 360, 0.0, 1, 140, flash(u, at("s4", "month")) * 0.6);
  if (id === "s5") words(["LOG DAY ONE"], GREEN, 380, 0.0, 1, 140, flash(u, at("s5", "log")) * 0.6);
  if (id === "s6") words(["PLAN A", "WINDOW"], GREEN, 360, 0.0, 1, 150, flash(u, at("s6", "window")) * 0.6);
  if (id === "s7") {
    words(["CYCLES MOVE."], ORANGE, 560, 0.0, 1, 130, flash(u, 0.05));
    words(["PLAN THE WINDOW"], ORANGE, 740, at("s7", "plan") - 0.05, 1, 120, flash(u, at("s7", "window")));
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
window.__hf.buildReady["luna-cycles-move"] = Promise.resolve().then(() => draw(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => draw(e.detail.time));
