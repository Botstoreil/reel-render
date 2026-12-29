// luna-level-twelve (Luna 28) - NIGHT SKY storybook style, helpers copied from luna-bad-days.
// Story (topic 17 of the 28, game + know-your-cycle): thinking of quitting your tracker? never quit in month one ->
// month one is a few dates, a couple of dots, feels pointless -> a lot of us stop right there ->
// by month six you see your own range, not a textbook 28 -> a year in you usually see your hard days coming ->
// Luna kept score: level twelve, one log at a time -> month one is boring, month twelve is you.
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
const STARS = (() => { const r = rng(28), a = []; for (let i = 0; i < 140; i++) a.push([r() * 1080, r() * 1920, 0.8 + r() * 2.4, r() * 6.28]); return a; })();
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
function cellAt(X, Y, sz, c, a, fill = 0, dashed = false) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a);
  if (dashed) x.setLineDash([12, 10]);
  x.fillStyle = fill > 0 ? mix("#1a0f36", c, 0.55 * cl(fill)) : "rgba(18,10,42,0.88)"; rr(X - sz / 2, Y - sz / 2, sz, sz, 16); x.fill();
  x.lineWidth = 4 + 4 * cl(fill); x.strokeStyle = fill > 0 ? c : DIM; glow(c, 4 + 16 * cl(fill)); x.stroke();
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
function qmark(X, Y, px, a, c = DIM) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.font = FONT(px); x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = c; glow(c, 10);
  x.fillText("?", X, Y + 4 * Math.sin(curT * 3 + X)); x.restore();
}
// a red X (trash / quit)
function cross(X, Y, r, a, c = RED) {
  if (a <= 0) return;
  const k = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(k, k); x.strokeStyle = c; x.lineWidth = r * 0.28; x.lineCap = "round"; glow(c, 16);
  x.beginPath(); x.moveTo(-r, -r); x.lineTo(r, r); x.moveTo(r, -r); x.lineTo(-r, r); x.stroke(); x.restore();
}
// a dashed line, drawn to fraction k
function dline(x0, y0, x1, y1, a, c, k = 1, dash = true, lw = 6) {
  if (a <= 0 || k <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.strokeStyle = c; x.lineWidth = lw; x.lineCap = "round"; glow(c, 10);
  if (dash) x.setLineDash([14, 12]);
  x.beginPath(); x.moveTo(x0, y0); x.lineTo(lerp(x0, x1, cl(k)), lerp(y0, y1, cl(k))); x.stroke(); x.restore();
}
// a small 4x7 month grid of cells; lit = { index: color }
function month(X, Y, cs, a, lit = {}, litA = 1) {
  if (a <= 0) return;
  for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) {
    const i = r * 7 + c, L = lit[i];
    cellAt(X - 3 * (cs + 10) + c * (cs + 10), Y - 1.5 * (cs + 10) + r * (cs + 10), cs, L || RED, a, L ? litA : 0);
  }
}
const mPos = (X, Y, cs, i) => [X - 3 * (cs + 10) + (i % 7) * (cs + 10), Y - 1.5 * (cs + 10) + Math.floor(i / 7) * (cs + 10)];

// month-node path (12 nodes in a gentle zigzag)
const NODES = Array.from({ length: 12 }, (_, i) => [180 + (i % 4) * 230 + (Math.floor(i / 4) % 2 ? 0 : 0), 700 + Math.floor(i / 4) * 200]);
for (let i = 0; i < 12; i++) { const r = Math.floor(i / 4), c = i % 4; NODES[i][0] = r % 2 ? 870 - c * 230 : 180 + c * 230; }

function draw(t) {
  const { id, u, d } = sceneOf(t);
  curU = u; curT = t;
  x.setTransform(1, 0, 0, 1, 0, 0);
  sky(t);
  const cut = 1 - sm(-LEAD, 0.22 - LEAD, u);
  const z = 1 + 0.035 * cl(u / Math.max(1, d)) + 0.05 * cut * cut;
  x.save(); x.translate(CX, 900); x.scale(z, z); x.translate(-CX, -900);

  if (id === "s1") {
    // a tracker phone with a nearly empty month; on "quitting" the phone tilts and slides toward a dashed trash slot, red X: DELETE?
    const A = sm(-0.1, 0.2, u), Q = on("s1", "quitting", u, 0.1, 0.4), Nv = at("s1", "never");
    const save = sm(Nv - 0.05, Nv + 0.35, u);
    const tilt = 0.28 * Q * (1 - save), dx = 140 * Q * (1 - save);
    x.save(); x.translate(CX - 60 + dx, 930); x.rotate(tilt); x.translate(-(CX - 60 + dx), -930);
    phone(CX - 60 + dx, 930, 440, 640, A, save > 0.5 ? GREEN : VIOLET);
    tag("MONTH 1", CX - 60 + dx, 700, VIOLET, A, 30);
    month(CX - 60 + dx, 940, 44, A, { 9: RED, 10: RED });
    x.restore();
    cross(840, 1180, 50, Q * (1 - save));
    tag("DELETE?", 820, 1290, RED, Q * (1 - save), 36);
    tag("KEEP IT", CX - 60, 1290, GREEN, save, 38);
  }
  if (id === "s2") {
    // MONTH 1 grid, empty; drops on "dates", two dots on "dots"; a flat face + MEH tag on "pointless"
    const A = sm(-0.1, 0.15, u), Da = at("s2", "dates"), Do = at("s2", "dots"), Po = at("s2", "pointless");
    tag("MONTH 1", CX, 620, VIOLET, A, 36);
    month(CX, 880, 92, A, { 8: RED, 9: RED, 10: RED }, sm(Da - 0.2, Da + 0.2, u));
    for (const i of [8, 9, 10]) { const [px, py] = mPos(CX, 880, 92, i); drop(px, py + 4, 16, sm(Da - 0.2 + (i - 8) * 0.08, Da + 0.15 + (i - 8) * 0.08, u)); }
    for (const [j, i] of [[0, 17], [1, 23]]) { const [px, py] = mPos(CX, 880, 92, i); x.save(); x.globalAlpha = sm(Do - 0.1 + j * 0.15, Do + 0.15 + j * 0.15, u); x.fillStyle = VIOLET; glow(VIOLET, 10); x.beginPath(); x.arc(px, py, 14, 0, 6.28); x.fill(); x.restore(); }
    face(CX, 1210, 70, sm(Po - 0.15, Po + 0.2, u), 0);
    tag("FEELS POINTLESS", CX, 1340, DIM, sm(Po - 0.05, Po + 0.25, u), 34);
  }
  if (id === "s3") {
    // the 12-month path: node 1 lit, a hero dot stops on it; QUIT sign; nodes 2-12 dim with ?, far end glows gold on "show"
    const A = sm(-0.1, 0.15, u), St = at("s3", "stop"), Sh = at("s3", "show");
    for (let i = 0; i < 11; i++) dline(NODES[i][0], NODES[i][1], NODES[i + 1][0], NODES[i + 1][1], A * 0.7, DIM, 1, true, 5);
    for (let i = 0; i < 12; i++) {
      const lit = i === 0, end = i === 11;
      badge(i + 1, NODES[i][0], NODES[i][1], A, lit ? VIOLET : end ? mix(DIM, GOLD, sm(Sh - 0.2, Sh + 0.3, u)) : DIM, 46);
    }
    star(NODES[11][0], NODES[11][1] - 90, 34, sm(Sh - 0.15, Sh + 0.25, u));
    tag("ANSWERS HERE", NODES[11][0], NODES[11][1] + 90, GOLD, sm(Sh - 0.05, Sh + 0.3, u), 30);
    tag("A LOT STOP HERE", NODES[0][0] + 80, NODES[0][1] - 100, RED, sm(St - 0.1, St + 0.2, u), 34);
    cross(NODES[0][0], NODES[0][1], 30, sm(St + 0.1, St + 0.35, u) * (1 - sm(Sh - 0.2, Sh, u) * 0.6));
  }
  if (id === "s4") {
    // MONTH 6: six cycle rows as bars of different lengths; on "range" a green band spans their ends: YOUR RANGE;
    // on "textbook" a dashed line at one fixed length with 28? struck through
    const A = sm(-0.1, 0.15, u), Ra = at("s4", "range"), Tx = at("s4", "textbook");
    tag("MONTH 6", CX, 590, VIOLET, A, 36);
    const L = [0.78, 0.86, 0.74, 0.9, 0.82, 0.8], x0 = 160, W0 = 640;
    for (let r = 0; r < 6; r++) {
      const k = sm(0.05 + r * 0.12, 0.4 + r * 0.12, u);
      x.save(); x.globalAlpha = A; x.fillStyle = "rgba(18,10,42,0.88)"; x.strokeStyle = DIM; x.lineWidth = 4; rr(x0, 680 + r * 80 - 24, W0 + 80, 48, 24); x.fill(); x.stroke();
      if (k > 0) { x.fillStyle = mix("#1a0f36", VIOLET, 0.7); glow(VIOLET, 10); rr(x0 + 8, 680 + r * 80 - 16, Math.max(30, (W0 * L[r]) * k), 32, 16); x.fill(); }
      x.restore();
      drop(x0 + 30, 680 + r * 80, 12, A * k);
    }
    const B = sm(Ra - 0.15, Ra + 0.3, u);
    if (B > 0) { x.save(); x.globalAlpha = B; x.strokeStyle = GREEN; x.lineWidth = 8; glow(GREEN, 16); rr(x0 + 8 + W0 * 0.72, 636, W0 * 0.2, 490, 24); x.stroke(); x.restore(); }
    tag("YOUR RANGE", x0 + W0 * 0.82, 1180, GREEN, B, 36);
    const T = sm(Tx - 0.15, Tx + 0.2, u), Xs = sm(Tx + 0.4, Tx + 0.7, u);
    dline(x0 + 8 + W0 * 0.6, 640, x0 + 8 + W0 * 0.6, 1120, T * (1 - 0.5 * Xs), RED, T, true, 6);
    tag("ALWAYS 28?", 250, 1180, RED, T, 32);
    cross(250, 1180, 34, Xs);
  }
  if (id === "s5") {
    // A YEAR IN: a week row ahead; two hard days glow with a gold dashed bracket: COMING UP; a calm face with a heat pack/tea check: PLANNED
    const A = sm(-0.1, 0.15, u), Ha = at("s5", "hard"), Co = at("s5", "coming");
    tag("A YEAR IN", CX, 620, VIOLET, A, 36);
    tag("NEXT WEEK", CX, 700, DIM, A, 26);
    for (let i = 0; i < 7; i++) {
      const hard = i === 4 || i === 5, X = CX - 3 * 112 + i * 112;
      cellAt(X, 830, 96, hard ? RED : GOLD, A, hard ? sm(Ha - 0.2 + (i - 4) * 0.1, Ha + 0.2 + (i - 4) * 0.1, u) : 0.35, false);
      if (hard) face(X, 830, 30, sm(Ha - 0.2 + (i - 4) * 0.1, Ha + 0.2 + (i - 4) * 0.1, u), -1);
    }
    const B = sm(Co - 0.15, Co + 0.25, u);
    if (B > 0) { x.save(); x.globalAlpha = B; x.strokeStyle = GOLD; x.lineWidth = 7; x.setLineDash([16, 12]); glow(GOLD, 14); rr(CX + 1 * 112 - 64, 760, 240, 140, 28); x.stroke(); x.restore(); }
    tag("SEEN COMING", CX + 1.5 * 112, 960, GOLD, B, 34);
    // a little arrow from TODAY (day 1) to the bracket
    tag("TODAY", CX - 3 * 112, 960, GREEN, A, 28);
    dline(CX - 3 * 112 + 60, 1020, CX + 1 * 112 - 40, 1020, B, GREEN, sm(Co - 0.1, Co + 0.5, u), false, 7);
    check(CX, 1170, 0.6, sm(Co + 0.35, Co + 0.7, u));
    tag("PLAN AHEAD", CX, 1290, GREEN, sm(Co + 0.4, Co + 0.7, u), 34);
  }
  if (id === "s6") {
    // the 12 month nodes light up gold one by one (one log at a time), XP bar fills, a big LV badge counts to 12 on "twelve"
    const A = sm(-0.1, 0.15, u), Sc = at("s6", "score"), Tw = at("s6", "twelve"), On = at("s6", "one");
    const fillK = sm(Sc - 0.2, Tw + 0.1, u);
    for (let i = 0; i < 12; i++) {
      const c = i % 6, r = Math.floor(i / 6), X = CX - 2.5 * 130 + c * 130, Y = 660 + r * 130;
      const li = sm(i / 12, (i + 1) / 12, fillK);
      cellAt(X, Y, 100, GOLD, A, li);
      if (li > 0.5) check(X, Y, 0.3, li, GOLD);
    }
    tag("XP", 170, 940, GOLD, A, 34);
    bar(CX + 60, 940, 580, A, lerp(0.05, 1, fillK), GOLD);
    const lv = Math.max(1, Math.round(lerp(1, 12, fillK)));
    badge(lv, CX, 1120, sm(-0.1, 0.2, u), lv >= 12 ? GOLD : VIOLET, 90);
    tag("LEVEL", CX, 1250, GOLD, sm(0.0, 0.25, u), 34);
    for (let j = 0; j < 2; j++) star(CX - 190 + j * 380, 1120, 28, sm(Tw + 0.2 + j * 0.1, Tw + 0.5 + j * 0.1, u));
    tag("ONE LOG AT A TIME", CX, 1340, VIOLET, sm(On - 0.1, On + 0.2, u), 32);
  }
  if (id === "s7") {
    // badge 1 (dim, flat face) vs badge 12 (gold, stars)
    const A = sm(-0.1, 0.2, u), Tw = at("s7", "twelve");
    badge(1, CX - 220, 1080, A, DIM, 80);
    face(CX - 220, 1210, 36, A, 0);
    badge(12, CX + 220, 1080, sm(Tw - 0.15, Tw + 0.25, u), GOLD, 96);
    for (let j = 0; j < 3; j++) star(CX + 100 + j * 120, 1230, 24, sm(Tw + j * 0.1, Tw + j * 0.1 + 0.25, u));
  }
  x.restore();

  if (id === "s1") words(["NEVER QUIT", "IN MONTH ONE"], RED, 410, 0.0, 1, 140, Math.max(flash(u, at("s1", "never")), flash(u, at("s1", "month")) * 0.6));
  if (id === "s2") words(["JUST A FEW DOTS"], VIOLET, 420, 0.0, 1, 130, flash(u, at("s2", "dots")) * 0.6);
  if (id === "s3") words(["DON'T STOP", "AT LEVEL 1"], RED, 410, 0.0, 1, 140, flash(u, at("s3", "stop")) * 0.6);
  if (id === "s4") words(["YOUR OWN RANGE"], GREEN, 430, 0.0, 1, 130, flash(u, at("s4", "range")) * 0.6);
  if (id === "s5") words(["SEE THEM COMING"], GOLD, 430, 0.0, 1, 130, flash(u, at("s5", "coming")) * 0.6);
  if (id === "s6") words(["LEVEL 12"], GOLD, 430, 0.0, 1, 170, flash(u, at("s6", "twelve")) * 0.8);
  if (id === "s7") {
    words(["MONTH 1: BORING."], VIOLET, 560, 0.0, 1, 120, flash(u, at("s7", "boring")));
    words(["MONTH 12: YOU."], GOLD, 760, at("s7", "twelve") - 0.15, 1, 130, flash(u, at("s7", "you")));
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
window.__hf.buildReady["luna-level-twelve"] = Promise.resolve().then(() => draw(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => draw(e.detail.time));
