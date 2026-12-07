// countersteer (Apex 39, TikTok) - PHYSICS VECTORS style: a top-down diagram on dark graph paper, a bike as a vector icon
// on a right-hand curve, force arrows on the grips, a REAR VIEW inset that shows the lean angle. Wrong: at speed the rider
// turns the bars into the curve like a bicycle, the bike stands up and runs wide off the road. Right: push the right grip
// forward, the front wheel points a touch left for a moment, the bike leans right and carves the curve; practise gently in
// an empty car park. Time only from hf-seek.
const { S, W, LEAD, BRAND = {} } = window.__EV;
const IDS = Object.keys(S);
const at = (id, word, n = 1) => {
  const k = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
  const hits = W[id].words.filter((w) => k(w.text).startsWith(k(word)));
  if (!hits[n - 1]) throw new Error(`no word ${id}/${word}#${n}`);
  return hits[n - 1].start;
};
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const sm = (a, b, v) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const back = (a, b, v) => { const t = cl((v - a) / (b - a)); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const flash = (u, T) => Math.max(0, 1 - Math.abs(u - T) / 0.25);
const lerp = (a, b, k) => a + (b - a) * k;
const sceneOf = (t) => { let id = IDS[0]; for (const k of IDS) if (t >= S[k][0]) id = k; return { id, u: t - S[id][0] - LEAD, d: S[id][1] }; };

const cv = document.getElementById("world");
const x = cv.getContext("2d");
const RED = "#ff4d5e", GREEN = "#3dffa0", VIOLET = "#a98bff", ORANGE = "#ffa733", WHITE = "#f2f6ff", INK = "#050b18", CYAN = "#6fd8ff";
const FONT = (px) => `900 ${px}px Inter, Arial, sans-serif`;
function rr(X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
function mix(a, b, k) { const A = hx(a), B = hx(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], k))).join(",")})`; }
const rgba = (h, a) => { const [r, g, b] = hx(h); return `rgba(${r},${g},${b},${a})`; };
function glow(c, b, f) { x.save(); x.shadowColor = c; x.shadowBlur = b; f(); x.restore(); }

// ---------- text ----------
let curU = 0;
function words(lines, color, cy, t0, a = 1, maxPx = 150, flashK = 0) {
  if (a <= 0) return;
  x.save(); x.textAlign = "center"; x.textBaseline = "middle"; x.lineJoin = "round";
  const sizes = lines.map((L) => { x.font = FONT(100); return Math.min(maxPx, (830 / x.measureText(L).width) * 100); });
  const tot = sizes.reduce((s, p) => s + p * 1.06, 0);
  let y = cy - tot / 2, wi = 0;
  lines.forEach((L, li) => {
    const px = sizes[li]; x.font = FONT(px);
    const parts = L.split(" "), sp = x.measureText(" ").width;
    const ws = parts.map((p) => x.measureText(p).width), full = ws.reduce((s, w) => s + w, 0) + sp * (parts.length - 1);
    let X = 510 - full / 2; const Y = y + px * 0.53;
    parts.forEach((p, i) => {
      const s0 = t0 + wi * 0.07, kk = back(s0, s0 + 0.3, curU), o = sm(s0, s0 + 0.1, curU);
      x.save(); x.translate(X + ws[i] / 2, Y + (1 - kk) * 30); x.scale(0.5 + 0.5 * kk, 0.5 + 0.5 * kk); x.globalAlpha = a * o;
      x.lineWidth = Math.max(12, px * 0.16); x.strokeStyle = INK; x.strokeText(p, 0, 0);
      x.shadowColor = color; x.shadowBlur = 18;
      x.fillStyle = flashK > 0.05 ? mix(color, WHITE, flashK * 0.6) : color; x.fillText(p, 0, 0);
      x.restore();
      X += ws[i] + sp; wi++;
    });
    y += px * 1.06;
  });
  x.restore();
}
const TY = 395;
function tag(txt, X, Y, color, a, px = 56) {
  if (a <= 0) return;
  x.save(); x.font = FONT(px);
  const w = x.measureText(txt).width + 56, h = px * 1.6, s = 0.7 + 0.3 * back(0, 1, a);
  X = cl(X, 80 + w / 2, 925 - w / 2); Y = cl(Y, 320, 1200);
  x.translate(X, Y); x.scale(s, s); x.globalAlpha = Math.min(1, a * 1.5);
  x.fillStyle = "rgba(5,11,24,0.92)"; rr(-w / 2, -h / 2, w, h, 14); x.fill();
  glow(color, 20, () => { x.strokeStyle = color; x.lineWidth = 5; rr(-w / 2, -h / 2, w, h, 14); x.stroke(); });
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = color; x.fillText(txt, 0, 3);
  x.restore();
}
function stamp(kind, X, Y, s, c) {
  if (s <= 0) return;
  x.save(); x.translate(X, Y); x.scale(s, s);
  x.fillStyle = "rgba(5,11,24,0.9)"; x.beginPath(); x.arc(0, 0, 80, 0, Math.PI * 2); x.fill();
  glow(c, 24, () => { x.strokeStyle = c; x.lineWidth = 12; x.beginPath(); x.arc(0, 0, 66, 0, Math.PI * 2); x.stroke();
    x.lineWidth = 20; x.lineCap = "round"; x.beginPath();
    if (kind === "x") { x.moveTo(-30, -30); x.lineTo(30, 30); x.moveTo(30, -30); x.lineTo(-30, 30); } else { x.moveTo(-34, 4); x.lineTo(-10, 28); x.lineTo(36, -24); }
    x.stroke(); });
  x.restore();
}
function vec(X, Y, dx, dy, c, a, w = 12) {
  if (a <= 0) return;
  const L = Math.hypot(dx, dy); if (L < 2) return;
  const ux = dx / L, uy = dy / L, ex = X + dx, ey = Y + dy, hs = Math.min(34, L * 0.5);
  x.save(); x.globalAlpha = a; x.strokeStyle = c; x.fillStyle = c; x.lineWidth = w; x.lineCap = "round"; x.shadowColor = c; x.shadowBlur = 18;
  x.beginPath(); x.moveTo(X, Y); x.lineTo(ex - ux * hs * 0.6, ey - uy * hs * 0.6); x.stroke();
  x.beginPath(); x.moveTo(ex, ey); x.lineTo(ex - ux * hs - uy * hs * 0.6, ey - uy * hs + ux * hs * 0.6); x.lineTo(ex - ux * hs + uy * hs * 0.6, ey - uy * hs - ux * hs * 0.6); x.closePath(); x.fill();
  x.restore();
}

// ---------- graph paper + road ----------
function paper() {
  x.fillStyle = "#06101f"; x.fillRect(0, 0, 1080, 1920);
  x.strokeStyle = "rgba(111,216,255,0.07)"; x.lineWidth = 2;
  for (let X = 0; X <= 1080; X += 40) { x.beginPath(); x.moveTo(X, 0); x.lineTo(X, 1920); x.stroke(); }
  for (let Y = 0; Y <= 1920; Y += 40) { x.beginPath(); x.moveTo(0, Y); x.lineTo(1080, Y); x.stroke(); }
  x.strokeStyle = "rgba(111,216,255,0.15)";
  for (let X = 0; X <= 1080; X += 200) { x.beginPath(); x.moveTo(X, 0); x.lineTo(X, 1920); x.stroke(); }
  for (let Y = 0; Y <= 1920; Y += 200) { x.beginPath(); x.moveTo(0, Y); x.lineTo(1080, Y); x.stroke(); }
}
const E = [380, 990], C = [680, 990], R = 300, RW2 = 110;     // straight up to E, then a right-hand arc around C
const START = [380, 1190];
function roadPath(off) {
  x.beginPath(); x.moveTo(START[0] + off, START[1] + 60); x.lineTo(E[0] + off, E[1]);
  x.arc(C[0], C[1], R - off, Math.PI, Math.PI * 1.5); x.lineTo(1100, C[1] - R + off);
}
function road() {
  x.save(); x.lineCap = "butt";
  roadPath(0); x.strokeStyle = "#1a2436"; x.lineWidth = RW2 * 2; x.stroke();
  x.lineWidth = 5; x.strokeStyle = rgba(CYAN, 0.75); roadPath(-RW2); x.stroke(); roadPath(RW2); x.stroke();
  x.setLineDash([26, 22]); x.lineWidth = 4; x.strokeStyle = rgba(WHITE, 0.4); roadPath(0); x.stroke();
  x.restore();
}
const onArc = (phi, Rr = R, Cc = C) => ({ p: [Cc[0] + Rr * Math.cos(phi), Cc[1] + Rr * Math.sin(phi)], h: Math.atan2(Math.cos(phi), -Math.sin(phi)) });
// bike icon, top view, heading h (radians, 0 = right, -PI/2 = up), steer = front wheel angle (+ = to the bike's right)
function bike(P, h, steer, outline) {
  x.save(); x.translate(P[0], P[1]); x.rotate(h + Math.PI / 2);   // local: forward = -y, right = +x
  const s = 1.25; x.scale(s, s);
  x.fillStyle = "#0b0f18"; rr(-9, 22, 18, 44, 8); x.fill();                                   // rear tyre
  x.save(); x.translate(0, -36); x.rotate(steer);
  x.fillStyle = "#0b0f18"; rr(-8, -40, 16, 44, 8); x.fill();                                   // front tyre
  x.strokeStyle = "#c9d4ea"; x.lineWidth = 7; x.lineCap = "round"; x.beginPath(); x.moveTo(-44, 0); x.lineTo(44, 0); x.stroke(); // bars
  x.fillStyle = "#0b0f18"; x.beginPath(); x.arc(-44, 0, 7, 0, Math.PI * 2); x.arc(44, 0, 7, 0, Math.PI * 2); x.fill();
  x.restore();
  x.fillStyle = "#dfe7f7"; rr(-17, -34, 34, 80, 14); x.fill();                                // body
  x.fillStyle = VIOLET; x.fillRect(-4, -26, 8, 60);
  x.fillStyle = "#30384c"; x.beginPath(); x.ellipse(0, 10, 30, 16, 0, 0, Math.PI * 2); x.fill(); // shoulders
  x.fillStyle = "#f4f7ff"; x.beginPath(); x.arc(0, 6, 15, 0, Math.PI * 2); x.fill();           // helmet
  if (outline) glow(outline, 20, () => { x.strokeStyle = outline; x.lineWidth = 4; x.beginPath(); x.arc(0, 0, 70, 0, Math.PI * 2); x.stroke(); });
  x.restore();
}
// grip positions in screen space for arrows
function grips(P, h, steer) {
  const s = 1.25, f = [Math.cos(h), Math.sin(h)], r = [-Math.sin(h), Math.cos(h)];
  const piv = [P[0] + f[0] * 36 * s, P[1] + f[1] * 36 * s];
  const ca = Math.cos(steer), sa = Math.sin(steer);
  const g = (side) => { const lx = side * 44 * ca, ly = side * 44 * sa; return [piv[0] + (r[0] * lx + f[0] * ly) * s, piv[1] + (r[1] * lx + f[1] * ly) * s]; };
  return { L: g(-1), R: g(1), f, r };
}
function trail(pts, c, a, dash) {
  if (a <= 0 || !pts || pts.length < 2) return;
  x.save(); x.globalAlpha = a; x.strokeStyle = c; x.lineWidth = 8; x.lineCap = "round"; x.shadowColor = c; x.shadowBlur = 14; if (dash) x.setLineDash([18, 14]);
  x.beginPath(); pts.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); x.stroke(); x.restore();
}
// rear view inset: lean angle (+ = right)
function inset(lean, c, a = 1) {
  if (a <= 0) return;
  const X0 = 560, Y0 = 1020, Wd = 330, Ht = 200, gx = X0 + Wd / 2, gy = Y0 + Ht - 26;
  x.save(); x.globalAlpha = a;
  x.fillStyle = "rgba(5,11,24,0.92)"; rr(X0, Y0, Wd, Ht, 16); x.fill();
  x.strokeStyle = rgba(CYAN, 0.6); x.lineWidth = 3; rr(X0, Y0, Wd, Ht, 16); x.stroke();
  x.font = FONT(24); x.fillStyle = rgba(CYAN, 0.9); x.textBaseline = "top"; x.fillText("REAR VIEW", X0 + 16, Y0 + 12);
  x.strokeStyle = rgba(WHITE, 0.5); x.lineWidth = 4; x.beginPath(); x.moveTo(X0 + 20, gy); x.lineTo(X0 + Wd - 20, gy); x.stroke();
  x.setLineDash([8, 8]); x.strokeStyle = rgba(WHITE, 0.35); x.lineWidth = 3; x.beginPath(); x.moveTo(gx, gy); x.lineTo(gx, gy - 140); x.stroke(); x.setLineDash([]);
  x.save(); x.translate(gx, gy); x.rotate(lean);
  x.fillStyle = "#0b0f18"; rr(-10, -60, 20, 60, 8); x.fill();
  x.fillStyle = "#dfe7f7"; rr(-14, -110, 28, 56, 10); x.fill();
  x.strokeStyle = "#c9d4ea"; x.lineWidth = 6; x.beginPath(); x.moveTo(-34, -104); x.lineTo(34, -104); x.stroke();
  x.fillStyle = "#30384c"; rr(-22, -150, 44, 44, 14); x.fill();
  x.fillStyle = "#f4f7ff"; x.beginPath(); x.arc(0, -160, 16, 0, Math.PI * 2); x.fill();
  x.restore();
  if (Math.abs(lean) > 0.03) glow(c, 14, () => { x.strokeStyle = c; x.lineWidth = 6; x.beginPath(); x.arc(gx, gy, 90, -Math.PI / 2, -Math.PI / 2 + lean, lean < 0); x.stroke(); });
  x.restore();
}
function carPark(u) {
  x.fillStyle = "#121a2a"; x.fillRect(60, 560, 900, 660);
  x.strokeStyle = rgba(WHITE, 0.55); x.lineWidth = 5;
  for (let X = 60; X <= 960; X += 150) { x.beginPath(); x.moveTo(X, 560); x.lineTo(X, 680); x.stroke(); x.beginPath(); x.moveTo(X, 1100); x.lineTo(X, 1220); x.stroke(); }
  const cones = [[420, 760], [600, 880], [420, 1000]];
  for (const [cx, cy] of cones) { glow(ORANGE, 16, () => { x.fillStyle = ORANGE; x.beginPath(); x.arc(cx, cy, 20, 0, Math.PI * 2); x.fill(); }); x.fillStyle = "#fff"; x.beginPath(); x.arc(cx, cy, 8, 0, Math.PI * 2); x.fill(); }
  void u;
}

function frame(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  paper();
  const L = [];
  let P = START, h = -Math.PI / 2, steer = 0, outline = null, lean = 0, leanC = CYAN, showInset = true, pts = null, ptsC = CYAN, ptsDash = false, mode = "road";

  if (id === "s1") {
    const Tu = at("s1", "turn"), Ne = at("s1", "never");
    P = [380, lerp(START[1], E[1] + 20, sm(0, d - 0.3, u))];
    L.push(() => vec(P[0], P[1] - 70, 0, -90, rgba(WHITE, 0.9), sm(Tu - 0.2, Tu + 0.2, u) * 0.8, 9));
    void Ne;
  }
  if (id === "s2") {
    const Tu = at("s2", "turn"), Cu = at("s2", "curve"), Ki = at("s2", "kid");
    P = [380, E[1] + 20 - 10 * sm(0, d, u)];
    steer = 0.5 * sm(Tu, Cu, u); outline = RED;
    L.push(() => { const g = grips(P, h, steer), a = sm(Tu - 0.1, Tu + 0.2, u);
      vec(g.R[0], g.R[1], -g.f[0] * 70, -g.f[1] * 70, RED, a); vec(g.L[0], g.L[1], g.f[0] * 70, g.f[1] * 70, RED, a); });
    L.push(() => tag("BARS INTO THE CURVE", 510, TY, RED, sm(Tu, Tu + 0.2, u) * (1 - sm(Ki - 0.25, Ki - 0.05, u))));
    L.push(() => tag("LIKE A BICYCLE", 510, TY, RED, sm(Ki - 0.1, Ki + 0.15, u)));
  }
  if (id === "s3") {
    const Sp = at("s3", "speed"), St = at("s3", "stands"), Ru = at("s3", "runs"), Wi = at("s3", "wide");
    // wide arc: bigger radius, leaves the road on the outside
    const CW = [380 + 760, E[1] + 20], k = sm(Sp - 0.2, Wi + 0.2, u), phi = Math.PI + 0.62 * k;
    const o = onArc(phi, 760, CW); P = o.p; h = o.h; steer = 0.25 * (1 - k); outline = RED;
    pts = []; for (let i = 0; i <= 24; i++) pts.push(onArc(Math.PI + 0.62 * k * (i / 24), 760, CW).p); ptsC = RED;
    lean = -0.08 * sm(St - 0.1, St + 0.3, u); leanC = RED;
    L.push(() => trail((() => { const q = []; for (let i = 0; i <= 24; i++) q.push(onArc(Math.PI + (Math.PI / 2) * (i / 24)).p); return q; })(), GREEN, 0.0));
    L.push(() => { const a = sm(Wi - 0.2, Wi + 0.1, u); if (a > 0) { x.save(); x.globalAlpha = a * 0.5; x.strokeStyle = RED; x.lineWidth = 40; x.beginPath(); x.arc(C[0], C[1], R + RW2 + 22, Math.PI * 1.1, Math.PI * 1.45); x.stroke(); x.restore(); } });
    L.push(() => tag("BIKE STANDS UP", 510, TY, RED, sm(St - 0.1, St + 0.15, u) * (1 - sm(Ru - 0.25, Ru - 0.05, u))));
    L.push(() => tag("RUNS WIDE", 510, TY, RED, sm(Ru - 0.05, Ru + 0.2, u)));
    L.push(() => stamp("x", 210, 640, back(Wi + 0.1, Wi + 0.4, u) * 0.7, RED));
  }
  if (id === "s4") {
    const Pu = at("s4", "push"), Ba = at("s4", "bar"), Si = at("s4", "side");
    P = [380, E[1] + 20];
    steer = -0.14 * sm(Pu, Ba + 0.1, u); outline = GREEN;
    L.push(() => { const g = grips(P, h, steer), a = sm(Pu - 0.15, Pu + 0.15, u); vec(g.R[0] + g.f[0] * 70, g.R[1] + g.f[1] * 70 + 70, 0, -70 * a, GREEN, a, 14); });
    L.push(() => { const a = sm(Si - 0.2, Si + 0.2, u); if (a > 0) { vec(P[0] + 80, P[1], 110, 0, GREEN, a, 10); } });
    L.push(() => tag("PUSH THE RIGHT BAR", 510, TY, GREEN, sm(Pu - 0.1, Pu + 0.15, u) * (1 - sm(Si - 0.25, Si - 0.05, u))));
    L.push(() => tag("TO GO RIGHT", 510, TY, GREEN, sm(Si - 0.1, Si + 0.15, u)));
    lean = 0.12 * sm(Ba, d, u); leanC = GREEN;
  }
  if (id === "s5") {
    const Pu = at("s5", "push"), Le = at("s5", "leans"), Tu = at("s5", "turns");
    const k = sm(0.1, d, u), phi = Math.PI + (Math.PI / 2) * 0.85 * k;
    const o = onArc(phi); P = o.p; h = o.h; steer = 0.06; outline = GREEN;
    pts = []; for (let i = 0; i <= 24; i++) pts.push(onArc(Math.PI + (Math.PI / 2) * 0.85 * k * (i / 24)).p); ptsC = GREEN;
    lean = lerp(0.12, 0.55, sm(Le - 0.3, Le + 0.3, u)); leanC = GREEN;
    L.push(() => { const g = grips(P, h, steer), a = sm(-0.1, 0.1, u) * (1 - sm(Le, Le + 0.3, u)); vec(g.R[0] - g.f[0] * 70, g.R[1] - g.f[1] * 70, g.f[0] * 60, g.f[1] * 60, GREEN, a, 14); });
    L.push(() => tag("PUSH RIGHT", 510, TY, GREEN, sm(Pu - 0.1, Pu + 0.1, u) * (1 - sm(Le - 0.25, Le - 0.05, u))));
    L.push(() => tag("LEANS RIGHT", 510, TY, GREEN, sm(Le - 0.05, Le + 0.15, u) * (1 - sm(Tu - 0.25, Tu - 0.05, u))));
    L.push(() => tag("TURNS RIGHT", 510, TY, GREEN, sm(Tu - 0.05, Tu + 0.15, u)));
    L.push(() => stamp("v", 210, 640, back(Tu + 0.3, Tu + 0.6, u) * 0.7, GREEN));
  }
  if (id === "s6") {
    mode = "park"; showInset = false;
    const Ge = at("s6", "gently"), Em = at("s6", "empty");
    const path = (k) => [lerp(470, 560, 0) + 150 * Math.sin(k * Math.PI * 2.2), lerp(1180, 600, k)];
    const k = sm(0, d + 0.2, u) * 0.92;
    P = path(k); const P2 = path(k + 0.01); h = Math.atan2(P2[1] - P[1], P2[0] - P[0]); outline = GREEN;
    pts = []; for (let i = 0; i <= 30; i++) pts.push(path(k * (i / 30))); ptsC = GREEN; ptsDash = true;
    L.push(() => tag("GENTLY", 510, TY, GREEN, sm(Ge - 0.1, Ge + 0.15, u) * (1 - sm(Em - 0.25, Em - 0.05, u))));
    L.push(() => tag("EMPTY CAR PARK", 510, TY, VIOLET, sm(Em - 0.1, Em + 0.15, u)));
  }
  if (id === "s7" || id === "s8") { const o = onArc(Math.PI + (Math.PI / 2) * 0.85); P = o.p; h = o.h; lean = 0.55; leanC = GREEN; }

  if (mode === "road") road(); else carPark(u);
  trail(pts, ptsC, 1, ptsDash || ptsC === RED);
  L.forEach((f) => f());
  bike(P, h, steer, outline);
  if (showInset) inset(lean, leanC);
  // bike icon drawn after the arrows: redraw arrows over it for the grips
  if (id === "s2" || id === "s4" || id === "s5") L.slice(0, 1).forEach((f) => f());

  if (id === "s1") words(["NEVER STEER", "LIKE A BICYCLE"], RED, 420, 0.0, 1, 150, Math.max(flash(u, 0.05), flash(u, at("s1", "never")), flash(u, at("s1", "bicycle"))));
  if (id === "s7") {
    x.save(); x.fillStyle = "rgba(5,11,24,0.8)"; x.fillRect(0, 0, 1080, 1920); x.restore();
    words(["PUSH RIGHT,", "GO RIGHT."], ORANGE, 640, 0.0, 1, 150, flash(u, 0.05));
    words(["PUSH LEFT,", "GO LEFT."], ORANGE, 990, at("s7", "push", 2) - 0.05, 1, 150, flash(u, at("s7", "left")));
  }
  if (id === "s8") {
    x.save(); x.fillStyle = "rgba(5,11,24,0.9)"; x.fillRect(0, 0, 1080, 1920); x.restore();
    const [c1 = "DOWNLOAD", c2 = "APEX"] = BRAND.cta || [];
    words([c1], WHITE, 720, 0.1, 1, 130);
    words([c2], RED, 920, 0.25, 1, 170);
    if (BRAND.sub) tag(BRAND.sub, 510, 1110, GREEN, sm(0.5, 0.75, u), 50);
  }
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["countersteer-vectors"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
