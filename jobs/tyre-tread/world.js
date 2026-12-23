// tyre-tread (Apex 83, TikTok, NEVER) - TYRE-SHOP CHALKBOARD style: chalk lines on a charcoal board, caution-yellow
// accents. Top: a big cross-section of the tyre crown with its grooves and the small wear bars at the groove floor.
// Bottom: the wheel seen from the side, rolling on the road. s2-s3 red: the middle wears flat down to the bars, then on a
// wet road a wedge of water builds in front, the wheel lifts and slides, red X. s4-s6 green: ring the wear bars inside the
// grooves, the tread wears down to them, the old tyre slides out and a new one slides in; then a calendar and a pressure
// gauge, and the new tyre rolls through the rain with spray coming out of the grooves, tick. Time only from hf-seek.
const { S, W, LEAD, BRAND = {} } = window.__EV;
const IDS = Object.keys(S);
const at = (id, word, n = 1, fb = 0.5) => {
  const k = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
  const hits = (W[id] ? W[id].words : []).filter((w) => k(w.text).startsWith(k(word)));
  return hits[n - 1] ? hits[n - 1].start : S[id][1] * fb;
};
const AT = (id, word, n = 1, fb = 0.5) => S[id][0] + LEAD + at(id, word, n, fb);
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const sm = (a, b, v) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const back = (a, b, v) => { const t = cl((v - a) / (b - a)); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const flash = (u, T) => Math.max(0, 1 - Math.abs(u - T) / 0.25);
const lerp = (a, b, k) => a + (b - a) * k;
const sceneOf = (t) => { let id = IDS[0]; for (const k of IDS) if (t >= S[k][0]) id = k; return { id, u: t - S[id][0] - LEAD, d: S[id][1] }; };
const H = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

const cv = document.getElementById("world");
const x = cv.getContext("2d");
const P = { RED: [255, 77, 77], GREEN: [98, 255, 154], ORANGE: [255, 177, 59], WHITE: [246, 244, 236], CHALK: [232, 230, 218],
  YEL: [255, 214, 64], WATER: [90, 175, 255], RUB: [44, 46, 50], BG: [22, 24, 27] };
const C = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * cl(k));
const FONT = (px) => `900 ${px}px Inter, Arial, sans-serif`;
function rr(X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }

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
      x.lineWidth = Math.max(12, px * 0.16); x.strokeStyle = C(P.BG); x.strokeText(p, 0, 0);
      x.shadowColor = C(color); x.shadowBlur = 18; x.fillStyle = flashK > 0.05 ? C(P.WHITE) : C(color); x.fillText(p, 0, 0);
      x.restore();
      X += ws[i] + sp; wi++;
    });
    y += px * 1.06;
  });
  x.restore();
}
const TY = 300;
function tag(txt, X, Y, color, a, px = 56) {
  if (a <= 0) return;
  x.save(); x.font = FONT(px);
  const w = x.measureText(txt).width + 56, h = px * 1.6, s = 0.7 + 0.3 * back(0, 1, a);
  X = cl(X, 80 + w / 2, 925 - w / 2); Y = cl(Y, 300, 1360);
  x.translate(X, Y); x.scale(s, s); x.globalAlpha = Math.min(1, a * 1.5);
  x.fillStyle = C(P.BG, 0.94); rr(-w / 2, -h / 2, w, h, 8); x.fill();
  x.shadowColor = C(color); x.shadowBlur = 12; x.strokeStyle = C(color); x.lineWidth = 5; rr(-w / 2, -h / 2, w, h, 8); x.stroke();
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = C(color); x.fillText(txt, 0, 3);
  x.restore();
}
// chalk stroke: a soft glow plus a second slightly offset pass so lines look hand drawn
function chalk(pts, col, w = 6, a = 1, close = false, seed = 0) {
  x.save(); x.lineCap = "round"; x.lineJoin = "round";
  for (let pass = 0; pass < 2; pass++) {
    const j = pass ? 1.6 : 0;
    x.globalAlpha = a * (pass ? 0.45 : 1); x.shadowColor = C(col, 0.7); x.shadowBlur = pass ? 0 : 8; x.strokeStyle = C(col); x.lineWidth = pass ? w * 0.6 : w;
    x.beginPath(); pts.forEach(([X, Y], i) => { const dx = j * (H(i + seed) - 0.5), dy = j * (H(i * 3 + seed) - 0.5); i ? x.lineTo(X + dx, Y + dy) : x.moveTo(X + dx, Y + dy); });
    if (close) x.closePath(); x.stroke();
  }
  x.restore();
}
function ring(X, Y, r, col, w = 6, a = 1) { const p = []; for (let i = 0; i <= 40; i++) p.push([X + Math.cos(i / 40 * 6.283) * r, Y + Math.sin(i / 40 * 6.283) * r]); chalk(p, col, w, a, false, X); }
function dot(X, Y, r, col, a = 1) { x.save(); x.globalAlpha = a; x.fillStyle = C(col); x.beginPath(); x.arc(X, Y, r, 0, Math.PI * 2); x.fill(); x.restore(); }

// ---------- board ----------
function board(t) {
  x.fillStyle = C(P.BG); x.fillRect(0, 0, 1080, 1920);
  for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(255,255,255,${0.025 + 0.03 * H(i + 7)})`; x.beginPath(); x.ellipse(H(i) * 1080, 380 + H(i + 40) * 1050, 40 + 120 * H(i + 2), 6 + 10 * H(i + 5), H(i + 9) * 3, 0, 7); x.fill(); }   // old chalk smudges
  chalk([[60, 380], [1020, 380], [1020, 1420], [60, 1420]], P.CHALK, 4, 0.35, true, 3);
  void t;
}
// ---------- tyre cross-section (top) ----------
const G = [300, 420, 600, 720], GW = 20, TOP0 = 440, BAR = 530, FLOOR = 552;
function topY(X, wear) {
  const c = 1 - Math.min(1, Math.abs(X - 510) / 340);   // 1 in the middle, 0 at the shoulders
  const w = cl(wear * (0.5 + 0.6 * c));
  const crown = TOP0 + 70 * Math.pow(Math.abs(X - 510) / 340, 2);   // round crown, like a real bike tyre
  return Math.min(BAR + 70 * Math.pow(Math.abs(X - 510) / 340, 2), crown + (BAR - TOP0) * w);
}
function barY(gx) { return BAR + 70 * Math.pow(Math.abs(gx - 510) / 340, 2); }
function section(dx, wear, col, o = {}) {
  const { ringBars = 0, hotMid = 0, barFlash = 0 } = o;
  x.save(); x.translate(dx, 0);
  const pts = [[150, 740]];
  for (let X = 170; X <= 850; X += 5) {
    const g = G.find((gx) => Math.abs(X - gx) <= GW);
    pts.push([X, g ? Math.max(topY(X, wear), barY(g)) : topY(X, wear)]);
  }
  pts.push([880, 700], [860, 790], [160, 790], [140, 700]);
  x.save(); x.fillStyle = C(P.RUB); x.beginPath(); pts.forEach(([X, Y], i) => (i ? x.lineTo(X, Y) : x.moveTo(X, Y))); x.closePath(); x.fill(); x.restore();
  // groove floors below the bars
  for (const gx of G) { x.fillStyle = C(P.BG); x.fillRect(gx - GW, barY(gx), 2 * GW, FLOOR - BAR); }
  chalk(pts, col, 6, 1, true, 11);
  // belts
  chalk([[220, 640], [800, 640]], P.CHALK, 3, 0.35, false, 2); chalk([[210, 668], [810, 668]], P.CHALK, 3, 0.35, false, 5);
  // wear bars: small yellow blocks on the groove floor
  for (const gx of G) {
    x.save(); x.fillStyle = C(P.YEL, 0.85 + 0.15 * barFlash); x.shadowColor = C(P.YEL); x.shadowBlur = 10 + 20 * barFlash; x.fillRect(gx - GW, barY(gx), 2 * GW, FLOOR - BAR); x.restore();
    if (ringBars > 0.01) ring(gx, barY(gx) - 2, 44, P.GREEN, 5, ringBars);
  }
  // flat middle highlight
  if (hotMid > 0.01) { const y = topY(510, wear); x.save(); x.globalAlpha = hotMid; x.fillStyle = C(P.RED, 0.25); x.fillRect(440, y - 6, 140, 30); x.restore(); chalk([[440, y - 4], [580, y - 4]], P.RED, 8, hotMid); }
  x.restore();
}
// ---------- the wheel from the side (bottom) ----------
const WX = 500, WY = 1010, WR = 165, ROAD = 1178;
function wheel(t, o) {
  const { phi, lift, shakeX, col, worn, a, water, wedge, spray, rain, skid } = o;
  if (a <= 0) return;
  x.save(); x.globalAlpha = a;
  // road + water
  chalk([[70, ROAD], [1010, ROAD]], P.CHALK, 5, 0.9, false, 4);
  for (let i = 0; i < 8; i++) { const X = 1010 - ((t * 520 + i * 130) % 940); chalk([[X, ROAD + 26], [X + 50, ROAD + 26]], P.CHALK, 4, 0.5, false, i); }
  if (water > 0.01) { x.save(); x.globalAlpha = a * water; x.fillStyle = C(P.WATER, 0.45); x.fillRect(70, ROAD - 12, 940, 12); x.restore(); chalk([[70, ROAD - 12], [1010, ROAD - 12]], P.WATER, 3, water * 0.9, false, 9); }
  if (rain > 0.01) for (let i = 0; i < 34; i++) { const X = 90 + H(i) * 900, Y = 700 + ((H(i + 30) * 460 + t * 900) % 460); chalk([[X, Y], [X - 8, Y + 34]], P.WATER, 3, 0.6 * rain, false, i); }
  if (skid > 0.01) for (let k = 0; k < 3; k++) chalk([[WX - 40 - 260 * skid, ROAD - 3 - k * 4], [WX - 30, ROAD - 3 - k * 4]], P.RED, 4, skid, false, k);
  // water wedge in front of the contact patch
  if (wedge > 0.01) { x.save(); x.fillStyle = C(P.WATER, 0.55); x.beginPath(); x.moveTo(WX + 20, ROAD); x.lineTo(WX + 30 + 170 * wedge, ROAD - 12); x.lineTo(WX + 30, ROAD - 12 - 26 * wedge); x.closePath(); x.fill(); x.restore(); }
  x.translate(WX + shakeX, WY - lift);
  x.save(); x.fillStyle = C(P.RUB); x.beginPath(); x.arc(0, 0, WR, 0, 7); x.fill(); x.fillStyle = C(P.BG); x.beginPath(); x.arc(0, 0, WR - 46, 0, 7); x.fill(); x.restore();
  ring(0, 0, WR, col, 7); ring(0, 0, WR - 46, P.CHALK, 4, 0.7); ring(0, 0, 26, P.CHALK, 5, 0.8);
  for (let i = 0; i < 6; i++) { const A = phi + i * Math.PI / 3; chalk([[Math.cos(A) * 30, Math.sin(A) * 30], [Math.cos(A) * (WR - 50), Math.sin(A) * (WR - 50)]], P.CHALK, 5, 0.7, false, i); }
  // tread notches around the rim: deep when new, gone when worn
  const nd = 20 * (1 - worn);
  if (nd > 1) for (let i = 0; i < 24; i++) { const A = phi + i * Math.PI / 12; chalk([[Math.cos(A) * WR, Math.sin(A) * WR], [Math.cos(A) * (WR - nd), Math.sin(A) * (WR - nd)]], col, 5, 0.9, false, i + 50); }
  x.restore();
  // spray thrown back out of the grooves
  if (spray > 0.01) for (let i = 0; i < 14; i++) {
    const k = ((t * 2.2 + H(i)) % 1), X0 = WX - 60, Y0 = ROAD - 8, X1 = X0 - 60 - 300 * k, Y1 = Y0 - 120 * Math.sin(k * 3.1) * (0.6 + 0.6 * H(i + 4));
    dot(X1, Y1, 4 + 4 * H(i + 2), P.WATER, spray * (1 - k));
  }
}
function calendar(X, Y, a, page) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.fillStyle = C(P.BG); rr(X - 70, Y - 60, 140, 130, 10); x.fill(); x.restore();
  chalk([[X - 70, Y - 60], [X + 70, Y - 60], [X + 70, Y + 70], [X - 70, Y + 70]], P.GREEN, 5, a, true, 21);
  chalk([[X - 70, Y - 25], [X + 70, Y - 25]], P.GREEN, 5, a, false, 22);
  x.save(); x.globalAlpha = a; x.font = FONT(58); x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = C(P.CHALK); x.fillText(String(1 + 7 * page), X, Y + 25); x.restore();
}
function gauge(X, Y, a, k) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.fillStyle = C(P.BG); x.beginPath(); x.arc(X, Y, 72, 0, 7); x.fill(); x.restore();
  ring(X, Y, 72, P.GREEN, 5, a);
  for (let i = 0; i <= 8; i++) { const A = Math.PI * 0.8 + i / 8 * Math.PI * 1.4; chalk([[X + Math.cos(A) * 60, Y + Math.sin(A) * 60], [X + Math.cos(A) * 48, Y + Math.sin(A) * 48]], P.CHALK, 3, a, false, i); }
  const A = Math.PI * 0.8 + k * Math.PI * 1.4 * 0.62; chalk([[X, Y], [X + Math.cos(A) * 54, Y + Math.sin(A) * 54]], P.GREEN, 6, a, false, 33);
}
function stampX(X, Y, a) {
  if (a <= 0) return;
  x.save(); x.translate(X, Y); const s = 1.6 - 0.6 * back(0, 1, a); x.scale(s, s); x.globalAlpha = cl(a * 1.3);
  x.strokeStyle = C(P.RED); x.shadowColor = C(P.RED); x.shadowBlur = 20; x.lineWidth = 26; x.lineCap = "round";
  x.beginPath(); x.moveTo(-80, -80); x.lineTo(80, 80); x.moveTo(80, -80); x.lineTo(-80, 80); x.stroke(); x.restore();
}
function check(X, Y, a) {
  if (a <= 0) return;
  x.save(); x.translate(X, Y); const s = 0.6 + 0.4 * back(0, 1, a); x.scale(s, s); x.globalAlpha = cl(a * 1.3);
  x.strokeStyle = C(P.GREEN); x.shadowColor = C(P.GREEN); x.shadowBlur = 20; x.lineWidth = 26; x.lineCap = "round"; x.lineJoin = "round";
  x.beginPath(); x.moveTo(-70, 0); x.lineTo(-20, 50); x.lineTo(80, -60); x.stroke(); x.restore();
}
const ZOOM = { s1: [540, 900, 1.0], s2: [510, 560, 1.1], s3: [500, 1010, 1.08], s4: [420, 560, 1.22], s5: [510, 600, 1.06], s6: [520, 1000, 1.0], s7: [540, 900, 1.0], s8: [540, 900, 1.0] };

function frame(t) {
  const { id, u } = sceneOf(t);
  curU = u;
  const L = [];
  let wear = 0.25, secCol = P.CHALK, ringBars = 0, hotMid = 0, barFlash = 0, dxOld = 0, dxNew = 1200, wearNew = 0.05;
  let wh = { phi: t * 4, lift: 0, shakeX: 0, col: P.CHALK, worn: 0.3, a: 1, water: 0, wedge: 0, spray: 0, rain: 0, skid: 0 };
  let cal = 0, page = 0, gz = 0, gk = 0;

  if (id === "s1") {
    wear = lerp(0.25, 1, sm(1.2, 2.9, u)); secCol = mix(P.CHALK, P.RED, sm(2.2, 2.9, u)); wh.worn = wear; wh.col = secCol;
  }
  if (id === "s2" || id === "s3") { wear = 1; secCol = P.RED; wh.worn = 1; wh.col = P.RED; }
  if (id === "s2") {
    const Mi = at("s2", "middle", 1, 0.1), Sm = at("s2", "smooth", 1, 0.4), We = at("s2", "wear", 1, 0.7);
    hotMid = sm(Mi, Mi + 0.3, u); barFlash = sm(We - 0.1, We + 0.2, u) * (0.6 + 0.4 * Math.sin(u * 14));
    L.push(() => tag("SMOOTH MIDDLE", 510, TY, P.RED, sm(Mi - 0.1, Mi + 0.15, u) * (1 - sm(We - 0.45, We - 0.25, u)), 62));
    L.push(() => tag("DOWN TO THE BARS", 510, TY, P.RED, sm(We - 0.3, We - 0.05, u), 56));
    void Sm;
  }
  if (id === "s3") {
    const We = at("s3", "wet", 1, 0.05), Wa = at("s3", "water", 1, 0.25), Ca = at("s3", "can't", 1, 0.35), Sl = at("s3", "slides", 1, 0.75);
    wh.rain = sm(0, 0.3, u); wh.water = sm(We - 0.2, We + 0.2, u); wh.wedge = sm(Wa, Ca + 0.4, u);
    wh.lift = 14 * sm(Ca, Sl, u); const sl = sm(Sl - 0.1, Sl + 0.3, u);
    wh.phi = lerp(t * 4, (S.s3[0] + LEAD + Sl) * 4, sm(Sl - 0.3, Sl, u));
    wh.shakeX = sl * (Math.sin(u * 37) * 10 + 40 * sm(Sl, Sl + 0.6, u)); wh.skid = sl;
    L.push(() => tag("WET ROAD", 510, TY, P.RED, sm(We - 0.1, We + 0.15, u) * (1 - sm(Wa - 0.25, Wa - 0.05, u)), 70));
    L.push(() => tag("WATER TRAPPED", 510, TY, P.RED, sm(Wa - 0.1, Wa + 0.15, u) * (1 - sm(Sl - 0.25, Sl - 0.05, u)), 62));
    L.push(() => tag("THE TYRE SLIDES", 510, TY, P.RED, sm(Sl - 0.1, Sl + 0.15, u), 58));
    L.push(() => stampX(WX, WY - 40, sm(Sl + 0.2, Sl + 0.5, u)));
  }
  if (id === "s4") {
    const Fi = at("s4", "find", 1, 0.15), Wb = at("s4", "wear", 1, 0.4), In = at("s4", "inside", 1, 0.55), Gr = at("s4", "grooves", 1, 0.75);
    wear = lerp(1, 0.2, sm(-0.3, 0.3, u)); secCol = P.GREEN; wh.a = 0.25; wh.worn = 0.2; wh.col = P.GREEN;
    ringBars = sm(Wb - 0.1, Wb + 0.25, u); barFlash = flash(u, Wb + 0.2);
    L.push(() => tag("FIND THE WEAR BARS", 510, TY, P.GREEN, sm(Fi - 0.1, Fi + 0.15, u) * (1 - sm(In - 0.25, In - 0.05, u)), 54));
    L.push(() => tag("INSIDE THE GROOVES", 510, TY, P.GREEN, sm(In - 0.1, In + 0.15, u), 54));
    void Gr;
  }
  if (id === "s5") {
    const Tr = at("s5", "tread", 1, 0.1), Ba = at("s5", "bars", 1, 0.5), Re = at("s5", "replace", 1, 0.6);
    wear = lerp(0.2, 1, sm(Tr, Ba + 0.1, u)); secCol = mix(P.GREEN, P.YEL, sm(Ba - 0.4, Ba, u)); wh.a = 0.25; wh.worn = wear;
    barFlash = sm(Ba - 0.1, Ba + 0.1, u) * (0.6 + 0.4 * Math.sin(u * 16)); ringBars = 0.8 * (1 - sm(Re - 0.1, Re + 0.1, u));
    dxOld = -1100 * sm(Re, Re + 0.45, u); dxNew = 1100 * (1 - sm(Re + 0.1, Re + 0.6, u));
    L.push(() => tag("DOWN TO THE BARS?", 510, TY, P.GREEN, sm(Tr - 0.1, Tr + 0.15, u) * (1 - sm(Re - 0.25, Re - 0.05, u)), 54));
    L.push(() => tag("REPLACE THE TYRE", 510, TY, P.GREEN, sm(Re - 0.1, Re + 0.15, u), 56));
  }
  if (id === "s6" || id === "s7" || id === "s8") { dxOld = -1200; dxNew = 0; wh.worn = 0.05; wh.col = P.GREEN; wh.rain = 1; wh.water = 1; wh.spray = 1; }
  if (id === "s6") {
    const Ev = at("s6", "every", 1, 0.25), Pr = at("s6", "pressure", 1, 0.7);
    wh.a = sm(-0.3, 0.2, u); cal = sm(Ev - 0.2, Ev + 0.1, u); page = Math.min(3, Math.floor(cl((u - Ev) / 0.3, 0, 3))); gz = sm(Pr - 0.25, Pr + 0.05, u); gk = sm(Pr, Pr + 0.6, u);
    L.push(() => tag("CHECK THE TREAD", 510, TY, P.GREEN, sm(0, 0.2, u) * (1 - sm(Ev - 0.25, Ev - 0.05, u)), 58));
    L.push(() => tag("EVERY FEW WEEKS", 510, TY, P.GREEN, sm(Ev - 0.1, Ev + 0.15, u) * (1 - sm(Pr - 0.25, Pr - 0.05, u)), 58));
    L.push(() => tag("+ THE PRESSURE", 510, TY, P.GREEN, sm(Pr - 0.1, Pr + 0.15, u), 60));
    L.push(() => check(800, 1180, sm(S.s6[1] - 0.5, S.s6[1] - 0.2, u)));
  }
  if (id === "s7" || id === "s8") { cal = 1; page = 3; gz = 1; gk = 1; }

  const prev = IDS[Math.max(0, IDS.indexOf(id) - 1)], k = sm(0, 0.5, u + LEAD);
  const Z = ZOOM[id].map((v, i) => lerp(ZOOM[prev][i], v, k));
  x.setTransform(1, 0, 0, 1, 0, 0);
  board(t);
  x.setTransform(Z[2], 0, 0, Z[2], Z[0] * (1 - Z[2]), Z[1] * (1 - Z[2]));
  if (dxOld > -1150) section(dxOld, wear, secCol, { ringBars, hotMid, barFlash });
  if (dxNew < 1150) section(dxNew, wearNew, P.GREEN, {});
  wheel(t, wh);
  gauge(230, 880, gz, gk);
  calendar(830, 880, cal, page);
  x.setTransform(1, 0, 0, 1, 0, 0);
  L.forEach((fn) => fn());

  if (id === "s1") {
    x.save(); const g = x.createLinearGradient(0, 230, 0, 620); g.addColorStop(0, C(P.BG, 0)); g.addColorStop(0.3, C(P.BG, 0.8)); g.addColorStop(0.8, C(P.BG, 0.8)); g.addColorStop(1, C(P.BG, 0));
    x.fillStyle = g; x.fillRect(0, 230, 1080, 390); x.restore();
    words(["NEVER RIDE ON", "BALD TYRES"], P.RED, 420, -0.6, 1, 150, Math.max(flash(u, at("s1", "never", 1, 0.3)), flash(u, at("s1", "flat", 1, 0.85))));
  }
  if (id === "s7") {
    x.save(); x.fillStyle = C(P.BG, 0.9); x.fillRect(0, 0, 1080, 1920); x.restore();
    words(["WORN TO BARS?"], P.ORANGE, 660, 0.0, 1, 160, flash(u, at("s7", "bars", 1, 0.3)));
    words(["REPLACE THE TYRE."], P.ORANGE, 900, at("s7", "replace", 1, 0.45) - 0.05, 1, 150, flash(u, at("s7", "tyre", 1, 0.8)));
  }
  if (id === "s8") {
    x.save(); x.fillStyle = C(P.BG, 0.95); x.fillRect(0, 0, 1080, 1920); x.restore();
    const [c1 = "DOWNLOAD", c2 = "APEX"] = BRAND.cta || [];
    words([c1], P.WHITE, 720, 0.1, 1, 130);
    words([c2], P.RED, 920, 0.25, 1, 170);
    if (BRAND.sub) tag(BRAND.sub, 510, 1110, P.GREEN, sm(0.5, 0.75, u), 50);
  }
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["tyre-tread"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
