// chain-slack (Apex 84, TikTok, NEVER) - PAPER CUTOUT style: a light workshop-manual page, flat cut-paper parts with ink
// outlines and soft drop shadows (the only light reel in the series). Side view of the rear of the bike: engine sprocket,
// swingarm, rear sprocket and wheel, and the chain running round them link by link. s2-s3 red: the lower run hangs low and
// whips up into the swingarm on every bump, then the chain jumps off the rear sprocket and the wheel locks, red X.
// s4-s6 green: bike on a paddock stand, a finger pushes the middle of the lower run up and down against a ruler, the axle
// adjuster turns and the slack comes into the manual's band, matching marks on both sides, tick. Time only from hf-seek.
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
const P = { RED: [222, 48, 48], GREEN: [24, 158, 88], ORANGE: [232, 120, 10], WHITE: [255, 252, 244], PAPER: [241, 233, 214],
  INK: [36, 32, 30], STEEL: [120, 128, 138], DARK: [70, 66, 62], TYRE: [52, 50, 48], CARD: [252, 247, 235] };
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
      x.fillStyle = C(P.INK, 0.25); x.fillText(p, 7, 9);   // paper drop shadow
      x.lineWidth = Math.max(10, px * 0.13); x.strokeStyle = C(P.INK); x.strokeText(p, 0, 0);
      x.fillStyle = flashK > 0.05 ? C(P.WHITE) : C(color); x.fillText(p, 0, 0);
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
  x.translate(X, Y); x.scale(s, s); x.rotate(-0.015); x.globalAlpha = Math.min(1, a * 1.5);
  x.fillStyle = C(P.INK, 0.22); rr(-w / 2 + 8, -h / 2 + 10, w, h, 6); x.fill();
  x.fillStyle = C(color); rr(-w / 2, -h / 2, w, h, 6); x.fill();
  x.strokeStyle = C(P.INK); x.lineWidth = 5; rr(-w / 2, -h / 2, w, h, 6); x.stroke();
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = C(P.WHITE); x.fillText(txt, 0, 3);
  x.restore();
}
// cut-paper shape: drop shadow, flat fill, ink outline
function cut(path, fill, a = 1, lw = 5) {
  x.save(); x.globalAlpha = a;
  x.save(); x.translate(6, 8); path(); x.fillStyle = C(P.INK, 0.2); x.fill(); x.restore();
  path(); x.fillStyle = C(fill); x.fill(); x.strokeStyle = C(P.INK); x.lineWidth = lw; x.stroke();
  x.restore();
}
const circ = (X, Y, r) => () => { x.beginPath(); x.arc(X, Y, r, 0, Math.PI * 2); };
function line(pts, col, w = 6, a = 1) { x.save(); x.globalAlpha = a; x.lineCap = "round"; x.lineJoin = "round"; x.strokeStyle = C(col); x.lineWidth = w; x.beginPath(); pts.forEach(([X, Y], i) => (i ? x.lineTo(X, Y) : x.moveTo(X, Y))); x.stroke(); x.restore(); }

// ---------- page ----------
function page() {
  x.fillStyle = C(P.PAPER); x.fillRect(0, 0, 1080, 1920);
  for (let i = 0; i < 160; i++) { x.fillStyle = `rgba(120,100,70,${0.03 + 0.04 * H(i)})`; x.fillRect(H(i + 1) * 1080, H(i + 2) * 1920, 2 + 3 * H(i + 3), 2 + 3 * H(i + 4)); }   // paper grain
  x.strokeStyle = "rgba(60,90,140,0.10)"; x.lineWidth = 2;
  for (let Y = 400; Y <= 1420; Y += 40) { x.beginPath(); x.moveTo(60, Y); x.lineTo(1020, Y); x.stroke(); }
}
// ---------- the drive ----------
const F = [250, 900], RF = 46, RR = 108, AX0 = [760, 960], WR = 226;
function sprocket(X, Y, r, teeth, rot, col) {
  cut(() => { x.beginPath(); for (let i = 0; i <= teeth * 2; i++) { const A = rot + i / (teeth * 2) * Math.PI * 2, rad = i % 2 ? r : r + 9; i ? x.lineTo(X + Math.cos(A) * rad, Y + Math.sin(A) * rad) : x.moveTo(X + Math.cos(A) * rad, Y + Math.sin(A) * rad); } x.closePath(); }, col, 1, 4);
  cut(circ(X, Y, r * 0.42), P.CARD, 1, 4);
  for (let i = 0; i < 5; i++) { const A = rot + i / 5 * Math.PI * 2; cut(circ(X + Math.cos(A) * r * 0.68, Y + Math.sin(A) * r * 0.68, r * 0.11), P.PAPER, 1, 3); }
}
function chainPts(R, sagU, sagL, derail) {
  const pts = [];
  const push = (X, Y) => pts.push([X, Y]);
  const N = 40;
  for (let i = 0; i <= N; i++) { const k = i / N; push(lerp(F[0], R[0], k), lerp(F[1] - RF, R[1] - RR, k) + sagU * 4 * k * (1 - k)); }
  const aEnd = lerp(Math.PI / 2, 0.15, derail);
  for (let i = 1; i <= 30; i++) { const A = -Math.PI / 2 + (aEnd + Math.PI / 2) * i / 30; push(R[0] + Math.cos(A) * RR, R[1] + Math.sin(A) * RR); }
  const S0 = pts[pts.length - 1], E0 = [F[0], F[1] + RF];
  for (let i = 1; i <= N; i++) { const k = i / N; push(lerp(S0[0], E0[0], k) + derail * 60 * Math.sin(k * 3.1), lerp(S0[1], E0[1], k) + sagL * 4 * k * (1 - k)); }
  for (let i = 1; i <= 20; i++) { const A = Math.PI / 2 + Math.PI * i / 20; push(F[0] + Math.cos(A) * RF, F[1] + Math.sin(A) * RF); }
  return pts;
}
function chain(pts, phase, col) {
  line(pts, P.INK, 16); line(pts, col, 9);
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const tot = L[L.length - 1]; let j = 1;
  for (let d = ((phase % 22) + 22) % 22; d < tot; d += 22) {
    while (j < L.length - 1 && L[j] < d) j++;
    const a = pts[j - 1], b = pts[j], k = (d - L[j - 1]) / Math.max(0.001, L[j] - L[j - 1]);
    x.save(); x.fillStyle = C(P.INK); x.beginPath(); x.arc(lerp(a[0], b[0], k), lerp(a[1], b[1], k), 4.5, 0, 7); x.fill(); x.restore();
  }
}
function wheel(R, rot, col) {
  cut(circ(R[0], R[1], WR), P.TYRE, 1, 5);
  cut(circ(R[0], R[1], WR - 40), P.CARD, 1, 4);
  for (let i = 0; i < 5; i++) { const A = rot + i / 5 * Math.PI * 2; x.save(); x.translate(R[0], R[1]); x.rotate(A); cut(() => { rr(30, -12, WR - 74, 24, 10); }, P.DARK, 1, 3); x.restore(); }
  for (let i = 0; i < 18; i++) { const A = rot + i / 18 * Math.PI * 2; line([[R[0] + Math.cos(A) * (WR - 4), R[1] + Math.sin(A) * (WR - 4)], [R[0] + Math.cos(A) * (WR - 22), R[1] + Math.sin(A) * (WR - 22)]], col, 5, 0.8); }
}
function swingarm(R, hit) {
  cut(() => { x.beginPath(); x.moveTo(F[0] - 40, F[1] - 30); x.lineTo(R[0] + 10, R[1] - 24); x.lineTo(R[0] + 10, R[1] + 24); x.lineTo(F[0] - 40, F[1] + 30); x.closePath(); }, mix(P.STEEL, P.RED, hit), 1, 5);
  cut(circ(F[0] - 40, F[1], 22), P.CARD, 1, 4);
}
function engine() {
  cut(() => { rr(70, 760, 250, 270, 30); }, [196, 188, 172], 1, 5);
  x.save(); x.font = FONT(26); x.fillStyle = C(P.INK, 0.5); x.textAlign = "center"; x.fillText("ENGINE", 170, 800); x.restore();
}
function star(X, Y, r, a, col) {
  if (a <= 0) return;
  cut(() => { x.beginPath(); for (let i = 0; i <= 16; i++) { const A = i / 16 * Math.PI * 2, rad = i % 2 ? r * 0.45 : r; i ? x.lineTo(X + Math.cos(A) * rad, Y + Math.sin(A) * rad) : x.moveTo(X + Math.cos(A) * rad, Y + Math.sin(A) * rad); } x.closePath(); }, col, a, 4);
}
function stand(R, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a;
  cut(() => { x.beginPath(); x.moveTo(R[0] - 30, R[1] + 26); x.lineTo(R[0] + 160, R[1] + 290); x.lineTo(R[0] + 200, R[1] + 290); x.lineTo(R[0] + 10, R[1] + 20); x.closePath(); }, P.ORANGE, 1, 4);
  cut(circ(R[0] + 180, R[1] + 300, 18), P.DARK, 1, 3);
  x.restore();
}
function ruler(X, Y0, a, band) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a;
  cut(() => { rr(X - 22, Y0 - 120, 44, 240, 4); }, [250, 220, 120], 1, 4);
  if (band > 0.01) { x.fillStyle = C(P.GREEN, 0.55 * band); x.fillRect(X - 20, Y0 - 30, 40, 60); }
  for (let i = -5; i <= 5; i++) line([[X - 22, Y0 + i * 22], [X - (i % 5 === 0 ? 2 : 10), Y0 + i * 22]], P.INK, 3);
  x.restore();
}
function finger(X, Y, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a;
  cut(() => { rr(X - 22, Y, 44, 210, 22); }, [236, 182, 140], 1, 4);
  cut(() => { rr(X - 14, Y + 6, 28, 30, 10); }, [250, 222, 200], 1, 3);
  x.restore();
}
function spanner(X, Y, rot, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(X, Y); x.rotate(rot);
  cut(() => { rr(-12, 20, 24, 170, 10); }, P.STEEL, 1, 4);
  cut(() => { x.beginPath(); x.arc(0, 0, 34, 0.9, Math.PI * 2 - 0.9 + Math.PI * 0.0); x.lineTo(0, 0); x.closePath(); }, P.STEEL, 1, 4);
  x.restore();
}
function stampX(X, Y, a) {
  if (a <= 0) return;
  x.save(); x.translate(X, Y); const s = 1.6 - 0.6 * back(0, 1, a); x.scale(s, s); x.globalAlpha = cl(a * 1.3);
  x.lineCap = "round"; x.strokeStyle = C(P.INK); x.lineWidth = 36; x.beginPath(); x.moveTo(-80, -80); x.lineTo(80, 80); x.moveTo(80, -80); x.lineTo(-80, 80); x.stroke();
  x.strokeStyle = C(P.RED); x.lineWidth = 24; x.stroke(); x.restore();
}
function check(X, Y, a) {
  if (a <= 0) return;
  x.save(); x.translate(X, Y); const s = 0.6 + 0.4 * back(0, 1, a); x.scale(s, s); x.globalAlpha = cl(a * 1.3);
  x.lineCap = "round"; x.lineJoin = "round"; x.beginPath(); x.moveTo(-70, 0); x.lineTo(-20, 50); x.lineTo(80, -60);
  x.strokeStyle = C(P.INK); x.lineWidth = 36; x.stroke(); x.strokeStyle = C(P.GREEN); x.lineWidth = 24; x.stroke(); x.restore();
}
const ZOOM = { s1: [540, 950, 1.0], s2: [480, 1000, 1.08], s3: [720, 1050, 1.1], s4: [600, 1050, 1.0], s5: [500, 1030, 1.12], s6: [720, 1000, 1.08], s7: [540, 950, 1.0], s8: [540, 950, 1.0] };

function frame(t) {
  const { id, u } = sceneOf(t);
  curU = u;
  const L = [];
  const tLock = AT("s3", "lock", 1, 0.6);
  let ph = 260 * Math.min(t, tLock);
  let sagL = 60, sagU = 6, derail = 0, hit = 0, bob = 0, lift = 0, axDX = 0, chainCol = P.STEEL, standA = 0, rulA = 0, band = 0, fing = 0, fingY = 0, span = 0, spanRot = 0, marks = 0;

  if (id === "s1") { sagL = lerp(60, 95, sm(1.0, 2.8, u)); chainCol = mix(P.STEEL, P.RED, sm(2.0, 2.8, u)); bob = 6 * Math.sin(t * 9); sagL += 10 * Math.sin(t * 11); }
  if (id === "s2") {
    const Hl = at("s2", "hangs", 1, 0.05), Sl = at("s2", "slaps", 1, 0.3), Bu = at("s2", "bump", 1, 0.8);
    chainCol = P.RED; bob = 10 * Math.sin(t * 9);
    const whip = sm(Sl - 0.2, Sl, u) * Math.max(0, Math.sin(t * 9));
    sagL = 95 - 150 * whip; hit = whip > 0.55 ? 1 : 0;
    L.push(() => tag("HANGS LOW", 510, TY, P.RED, sm(Hl - 0.1, Hl + 0.15, u) * (1 - sm(Sl - 0.25, Sl - 0.05, u)), 70));
    L.push(() => tag("SLAPS THE SWINGARM", 510, TY, P.RED, sm(Sl - 0.1, Sl + 0.15, u), 52));
    if (hit) L.push(() => star(500, 975 + bob, 46, 1, P.RED));
    void Bu;
  }
  if (id === "s3") {
    const Ju = at("s3", "jump", 1, 0.1), Lo = at("s3", "lock", 1, 0.6), Wh = at("s3", "wheel", 1, 0.85);
    chainCol = P.RED; derail = sm(Ju, Ju + 0.5, u); sagL = lerp(95, 160, derail); bob = 10 * Math.sin(t * 9) * (1 - sm(Lo, Lo + 0.3, u));
    L.push(() => tag("OFF THE SPROCKET", 510, TY, P.RED, sm(Ju - 0.1, Ju + 0.15, u) * (1 - sm(Lo - 0.25, Lo - 0.05, u)), 56));
    L.push(() => tag("REAR WHEEL LOCKS", 510, TY, P.RED, sm(Lo - 0.1, Lo + 0.15, u), 56));
    L.push(() => stampX(760, 960, sm(Wh - 0.05, Wh + 0.25, u)));
  }
  if (id === "s4" || id === "s5" || id === "s6" || id === "s7" || id === "s8") { standA = 1; lift = 30; sagL = 80; }
  if (id === "s4") {
    const Ch = at("s4", "check", 1, 0.15), Bi = at("s4", "bike", 1, 0.55), St = at("s4", "stand", 1, 0.8);
    standA = sm(Bi - 0.3, St, u); lift = 30 * sm(Bi, St + 0.2, u); chainCol = P.STEEL;
    L.push(() => tag("CHECK THE SLACK", 510, TY, P.GREEN, sm(Ch - 0.1, Ch + 0.15, u) * (1 - sm(Bi - 0.25, Bi - 0.05, u)), 58));
    L.push(() => tag("BIKE ON ITS STAND", 510, TY, P.GREEN, sm(Bi - 0.1, Bi + 0.15, u), 56));
  }
  if (id === "s5") {
    const Pu = at("s5", "push", 1, 0.02), Up = at("s5", "up", 1, 0.2), Mi = at("s5", "middle", 1, 0.5), Lw = at("s5", "lower", 1, 0.7);
    rulA = sm(Pu - 0.2, Pu + 0.2, u); fing = sm(Pu - 0.2, Pu + 0.1, u);
    const osc = Math.sin((u - Up) * 7) * sm(Up - 0.1, Up + 0.2, u);
    sagL = 80 - 55 * Math.max(0, osc) + 25 * Math.max(0, -osc); fingY = 0;
    L.push(() => tag("PUSH UP AND DOWN", 510, TY, P.GREEN, sm(Pu - 0.1, Pu + 0.15, u) * (1 - sm(Mi - 0.25, Mi - 0.05, u)), 56));
    L.push(() => tag("MIDDLE OF LOWER RUN", 510, TY, P.GREEN, sm(Mi - 0.1, Mi + 0.15, u), 50));
    void Lw;
  }
  if (id === "s6") {
    const Ad = at("s6", "adjust", 1, 0.02), Ma = at("s6", "manual", 1, 0.4), Ke = at("s6", "keep", 1, 0.55), St = at("s6", "straight", 1, 0.8);
    rulA = 1; span = sm(Ad - 0.2, Ad + 0.1, u) * (1 - sm(Ke, Ke + 0.3, u)); spanRot = -1.2 * sm(Ad, Ma, u);
    axDX = 26 * sm(Ad, Ma, u); sagL = lerp(80, 30, sm(Ad, Ma, u)); band = sm(Ma - 0.4, Ma, u); marks = sm(Ke - 0.1, Ke + 0.2, u); chainCol = mix(P.STEEL, P.GREEN, band);
    L.push(() => tag("SLACK PER MANUAL", 510, TY, P.GREEN, sm(Ad - 0.1, Ad + 0.15, u) * (1 - sm(Ke - 0.25, Ke - 0.05, u)), 56));
    L.push(() => tag("WHEEL STRAIGHT", 510, TY, P.GREEN, sm(Ke - 0.1, Ke + 0.15, u), 60));
    L.push(() => check(900, 1250, sm(St + 0.1, St + 0.4, u)));
  }
  if (id === "s7" || id === "s8") { axDX = 26; sagL = 30; chainCol = P.GREEN; rulA = 1; band = 1; marks = 1; }

  const R = [AX0[0] + axDX, AX0[1] + bob * 0.4 - lift], Fy = bob * 0.2 - lift * 0.4;
  const rot = ph / WR;

  const prev = IDS[Math.max(0, IDS.indexOf(id) - 1)], k = sm(0, 0.5, u + LEAD);
  const Z = ZOOM[id].map((v, i) => lerp(ZOOM[prev][i], v, k));
  x.setTransform(1, 0, 0, 1, 0, 0);
  page();
  x.setTransform(Z[2], 0, 0, Z[2], Z[0] * (1 - Z[2]), Z[1] * (1 - Z[2]));
  line([[60, AX0[1] + WR + 4], [1020, AX0[1] + WR + 4]], P.INK, 6);   // floor
  stand(R, standA);
  x.save(); x.translate(0, Fy);
  engine();
  wheel(R, rot, P.CARD);
  swingarm(R, hit);
  sprocket(R[0], R[1], RR, 38, rot, derail > 0.3 ? P.RED : [205, 200, 190]);
  sprocket(F[0], F[1], RF, 15, ph / RF, [205, 200, 190]);
  const pts = chainPts(R, sagU, sagL, derail);
  chain(pts, ph, chainCol);
  // adjuster marks on the swingarm end (both sides line up)
  if (marks > 0.01) { for (let i = 0; i < 4; i++) line([[R[0] - 60 + i * 14, R[1] - 34], [R[0] - 60 + i * 14, R[1] - 50]], P.GREEN, 5, marks); cut(() => { rr(R[0] - 70, R[1] - 92, 70, 36, 6); }, P.GREEN, marks, 3); x.save(); x.globalAlpha = marks; x.font = FONT(26); x.fillStyle = C(P.WHITE); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("L=R", R[0] - 35, R[1] - 73); x.restore(); }
  spanner(R[0] + 4, R[1], spanRot, span);
  const mid = pts[Math.floor(40 + 30 + 20)];   // middle of the lower run
  ruler(mid[0] - 70, F[1] + 100, rulA, band);
  finger(mid[0], mid[1] + 8, fing);
  x.restore();
  x.setTransform(1, 0, 0, 1, 0, 0);
  L.forEach((fn) => fn());

  if (id === "s1") {
    x.save(); const g = x.createLinearGradient(0, 230, 0, 620); g.addColorStop(0, C(P.PAPER, 0)); g.addColorStop(0.3, C(P.PAPER, 0.85)); g.addColorStop(0.8, C(P.PAPER, 0.85)); g.addColorStop(1, C(P.PAPER, 0));
    x.fillStyle = g; x.fillRect(0, 230, 1080, 390); x.restore();
    words(["NEVER RIDE ON A", "SAGGING CHAIN"], P.RED, 420, -0.6, 1, 150, Math.max(flash(u, at("s1", "never", 1, 0.3)), flash(u, at("s1", "sagging", 1, 0.7))));
  }
  if (id === "s7") {
    x.save(); x.fillStyle = C(P.PAPER, 0.93); x.fillRect(0, 0, 1080, 1920); x.restore();
    words(["CHECK THE SLACK."], P.ORANGE, 660, 0.0, 1, 150, flash(u, at("s7", "slack", 1, 0.25)));
    words(["SET BY MANUAL."], P.ORANGE, 900, at("s7", "set", 1, 0.4) - 0.05, 1, 150, flash(u, at("s7", "manual", 1, 0.8)));
  }
  if (id === "s8") {
    x.save(); x.fillStyle = C(P.PAPER, 0.96); x.fillRect(0, 0, 1080, 1920); x.restore();
    const [c1 = "DOWNLOAD", c2 = "APEX"] = BRAND.cta || [];
    words([c1], P.INK, 720, 0.1, 1, 130);
    words([c2], P.RED, 920, 0.25, 1, 170);
    if (BRAND.sub) tag(BRAND.sub, 510, 1110, P.GREEN, sm(0.5, 0.75, u), 50);
  }
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["chain-slack"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
