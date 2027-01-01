// push-bike (Apex 101, TikTok) - X-RAY style like pick-up (78): dark scanner screen, rider as a glowing skeleton, bike
// seen from the FRONT so its lean is visible. s1-s3 red: rider stands far with straight arms, the bike leans away,
// the centre of gravity crosses the balance line, CONTROL meter drains, the bike falls away, red X. s4-s6 green: stand
// close, lean the bike onto the hip, both hands on the bars, finger on the front brake lever, small steps, flat ground.
// Time only from hf-seek.
const { S, W, LEAD, BRAND = {} } = window.__EV;
const IDS = Object.keys(S);
const at = (id, word, n = 1, fb = 0.5) => {
  const k = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
  const hits = (W[id] ? W[id].words : []).filter((w) => k(w.text).startsWith(k(word)));
  return hits[n - 1] ? hits[n - 1].start : S[id][1] * fb;
};
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const sm = (a, b, v) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const back = (a, b, v) => { const t = cl((v - a) / (b - a)); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const flash = (u, T) => Math.max(0, 1 - Math.abs(u - T) / 0.25);
const lerp = (a, b, k) => a + (b - a) * k;
const lerp2 = (A, B, k) => [lerp(A[0], B[0], k), lerp(A[1], B[1], k)];
const sceneOf = (t) => { let id = IDS[0]; for (const k of IDS) if (t >= S[k][0]) id = k; return { id, u: t - S[id][0] - LEAD, d: S[id][1] }; };

const cv = document.getElementById("world");
const x = cv.getContext("2d");
const RED = "#ff4d5a", GREEN = "#5dffa0", ORANGE = "#ffb13b", WHITE = "#eefaff", CYAN = "#7fe8ff", BG = "#030a13";
const FONT = (px) => `900 ${px}px Inter, Arial, sans-serif`;
function rr(X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const rgba = (h, a) => { const [r, g, b] = hx(h); return `rgba(${r},${g},${b},${a})`; };

let curU = 0;
function words(lines, color, cy, t0, a = 1, maxPx = 150, flashK = 0) {
  if (a <= 0) return;
  x.save(); x.textAlign = "center"; x.textBaseline = "middle"; x.lineJoin = "round";
  const sizes = lines.map((L) => { x.font = FONT(100); const n = L.split(" ").length - 1; return Math.min(maxPx, (830 / (x.measureText(L).width + n * 18)) * 100); });
  const tot = sizes.reduce((s, p) => s + p * 1.06, 0);
  let y = cy - tot / 2, wi = 0;
  lines.forEach((L, li) => {
    const px = sizes[li]; x.font = FONT(px);
    const parts = L.split(" "), sp = Math.max(x.measureText(" ").width, px * 0.32);
    const ws = parts.map((p) => x.measureText(p).width), full = ws.reduce((s, w) => s + w, 0) + sp * (parts.length - 1);
    let X = 510 - full / 2; const Y = y + px * 0.53;
    parts.forEach((p, i) => {
      const s0 = t0 + wi * 0.07, kk = back(s0, s0 + 0.3, curU), o = sm(s0, s0 + 0.1, curU);
      x.save(); x.translate(X + ws[i] / 2, Y + (1 - kk) * 30); x.scale(0.5 + 0.5 * kk, 0.5 + 0.5 * kk); x.globalAlpha = a * o;
      x.lineWidth = Math.max(12, px * 0.16); x.strokeStyle = BG; x.strokeText(p, 0, 0);
      x.fillStyle = flashK > 0.05 ? WHITE : color; x.fillText(p, 0, 0);
      x.restore();
      X += ws[i] + sp; wi++;
    });
    y += px * 1.06;
  });
  x.restore();
}
const TY = 330;
function tag(txt, X, Y, color, a, px = 56) {
  if (a <= 0) return;
  x.save(); x.font = FONT(px);
  const w = x.measureText(txt).width + 56, h = px * 1.6, s = 0.7 + 0.3 * back(0, 1, a);
  X = cl(X, 80 + w / 2, 925 - w / 2); Y = cl(Y, 300, 1200);
  x.translate(X, Y); x.scale(s, s); x.globalAlpha = Math.min(1, a * 1.5);
  x.fillStyle = "rgba(3,10,19,0.85)"; rr(-w / 2, -h / 2, w, h, 12); x.fill();
  x.strokeStyle = color; x.lineWidth = 5; rr(-w / 2, -h / 2, w, h, 12); x.stroke();
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = color; x.fillText(txt, 0, 3);
  x.restore();
}

// ---------- scanner screen ----------
const GY = 1200, PX = 516, BS = 0.85, FALL = 1.25;   // ground line, bike left tyre corner, bike scale, lying angle
function screen(t) {
  x.fillStyle = BG; x.fillRect(0, 0, 1080, 1920);
  const g = x.createRadialGradient(540, 900, 80, 540, 900, 1000); g.addColorStop(0, "rgba(40,110,160,0.28)"); g.addColorStop(1, "rgba(0,0,0,0)");
  x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
  x.strokeStyle = "rgba(127,232,255,0.06)"; x.lineWidth = 2;
  for (let X = 0; X <= 1080; X += 60) { x.beginPath(); x.moveTo(X, 220); x.lineTo(X, 1500); x.stroke(); }
  for (let Y = 220; Y <= 1500; Y += 60) { x.beginPath(); x.moveTo(0, Y); x.lineTo(1080, Y); x.stroke(); }
  const sy = 220 + ((t * 260) % 1280);
  const sg = x.createLinearGradient(0, sy - 60, 0, sy); sg.addColorStop(0, "rgba(127,232,255,0)"); sg.addColorStop(1, "rgba(127,232,255,0.16)");
  x.fillStyle = sg; x.fillRect(0, sy - 60, 1080, 60);
  x.strokeStyle = "rgba(127,232,255,0.35)"; x.lineWidth = 4;
  for (const [X, Y, a, b] of [[60, 240, 1, 1], [1020, 240, -1, 1], [60, 1480, 1, -1], [1020, 1480, -1, -1]]) {
    x.beginPath(); x.moveTo(X, Y + b * 60); x.lineTo(X, Y); x.lineTo(X + a * 60, Y); x.stroke();
  }
  x.font = FONT(26); x.fillStyle = "rgba(127,232,255,0.55)"; x.textAlign = "left"; x.textBaseline = "top";
  x.fillText("X-RAY  /  PUSHING A BIKE", 90, 1440);
}
function ground(col, walk, t) {
  x.fillStyle = "#06121d"; x.fillRect(0, GY, 1080, 300);
  if (walk > 0) {   // dashes sliding toward the viewer = walking forward
    x.save(); x.globalAlpha = walk; x.strokeStyle = rgba(col, 0.5); x.lineWidth = 5;
    for (let i = 0; i < 6; i++) { const k = ((t * 0.6 + i / 6) % 1), Y = GY + 14 + k * k * 220, w = 60 + k * 160;
      for (const cx of [230, 850]) { x.beginPath(); x.moveTo(cx - w / 2, Y); x.lineTo(cx + w / 2, Y); x.stroke(); } }
    x.restore();
  }
  x.save(); x.shadowColor = col; x.shadowBlur = 16; x.strokeStyle = col; x.lineWidth = 5;
  x.beginPath(); x.moveTo(0, GY); x.lineTo(1080, GY); x.stroke(); x.restore();
}
function glowLine(pts, col, w = 6, a = 1) {
  x.save(); x.globalAlpha = a; x.lineCap = "round"; x.lineJoin = "round";
  x.shadowColor = col; x.shadowBlur = 18; x.strokeStyle = col; x.lineWidth = w;
  x.beginPath(); pts.forEach(([X, Y], i) => (i ? x.lineTo(X, Y) : x.moveTo(X, Y))); x.stroke(); x.restore();
}
function dashed(A, B, col, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.setLineDash([18, 14]); x.strokeStyle = col; x.lineWidth = 4; x.shadowColor = col; x.shadowBlur = 10;
  x.beginPath(); x.moveTo(...A); x.lineTo(...B); x.stroke(); x.restore();
}

// ---------- bike, front view; local origin = tyre bottom centre, up = -y. Leaning right (th>0) pivots on the right
// tyre corner, leaning left (th<0) on the left corner, so the tyre never sinks into the ground. ----------
const pivot = (th) => (th >= 0 ? [PX + 56 * BS, -28] : [PX, 28]);
const bw = (th, lx, ly) => { const [pxx, off] = pivot(th), X = lx + off, c = Math.cos(th), s = Math.sin(th); return [pxx + BS * (X * c - ly * s), GY + BS * (X * s + ly * c)]; };
function bike(th, col, brakeA) {
  const [pxx, off] = pivot(th);
  x.save(); x.translate(pxx, GY); x.rotate(th); x.scale(BS, BS); x.translate(off, 0);
  x.lineJoin = "round"; x.lineCap = "round";
  const fillA = rgba(col, 0.12);
  x.shadowColor = col; x.shadowBlur = 14; x.strokeStyle = col; x.lineWidth = 6;
  for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * 140, -420); x.lineTo(s * 165, -500); x.stroke(); x.beginPath(); x.ellipse(s * 175, -515, 30, 20, 0, 0, Math.PI * 2); x.fillStyle = fillA; x.fill(); x.stroke(); }
  x.fillStyle = "rgba(127,232,255,0.18)"; rr(-28, -150, 56, 150, 26); x.fill(); x.lineWidth = 7; x.stroke();
  x.lineWidth = 8; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * 42, -95); x.lineTo(s * 36, -340); x.stroke(); }
  x.beginPath(); x.moveTo(-40, -160); x.quadraticCurveTo(0, -185, 40, -160); x.stroke();
  x.fillStyle = fillA; rr(-120, -270, 240, 105, 20); x.fill(); x.lineWidth = 6; x.stroke();
  for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * 120, -150); x.lineTo(s * 165, -150); x.stroke(); }
  x.fillStyle = fillA; rr(-100, -395, 200, 100, 40); x.fill(); x.stroke();
  x.fillStyle = rgba(WHITE, 0.25); x.beginPath(); x.arc(0, -330, 42, 0, Math.PI * 2); x.fill(); x.lineWidth = 7; x.stroke();
  x.lineWidth = 9; x.beginPath(); x.moveTo(-185, -420); x.lineTo(185, -420); x.stroke();
  x.beginPath(); x.moveTo(0, -372); x.lineTo(0, -420); x.stroke();
  x.lineWidth = 20; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * 150, -420); x.lineTo(s * 188, -420); x.stroke(); }
  // front brake lever (rider's right = screen right, the bike faces us)
  const lc = brakeA > 0.05 ? GREEN : col;
  x.strokeStyle = lc; x.shadowColor = lc; x.shadowBlur = 14 + 30 * brakeA; x.lineWidth = 7 + 5 * brakeA;
  x.beginPath(); x.moveTo(138, -412); x.quadraticCurveTo(175, -398, 205, -392); x.stroke();
  x.restore();
}

// ---------- skeleton (side view, faces the bike) ----------
const LS = 150, LT = 150, LB = 195, LU = 135, LF = 135, HR = 38;
function ik(a, b, L1, L2, bend) {
  let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy);
  const dm = (L1 + L2) * 0.995; if (d > dm) { dx *= dm / d; dy *= dm / d; d = dm; }
  const base = Math.atan2(dy, dx), al = Math.acos(cl((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
  const j = [a[0] + L1 * Math.cos(base + bend * al), a[1] + L1 * Math.sin(base + bend * al)];
  return [j, [a[0] + dx, a[1] + dy]];
}
function pose(f, ankX, hipT, ba, hands) {
  const a1 = [ankX[0], GY - 8], a2 = [ankX[1], GY - 8];
  const [k1, h1] = ik(a1, hipT, LS, LT, f);
  const hip = h1;
  const [k2] = ik(a2, hip, LS, LT, f);
  const sho = [hip[0] + f * LB * Math.sin(ba), hip[1] - LB * Math.cos(ba)];
  const hb = ba * 0.85, head = [sho[0] + f * (HR + 22) * Math.sin(hb), sho[1] - (HR + 22) * Math.cos(hb)];
  const arms = hands.map((h) => ik(sho, h, LU, LF, f));
  return { f, a1, a2, k1, k2, hip, sho, head, arms, ba };
}
function bone(p, q, col, w = 9) {
  glowLine([p, q], col, w);
  x.save(); x.fillStyle = col; x.shadowColor = col; x.shadowBlur = 12;
  for (const P of [p, q]) { x.beginPath(); x.arc(P[0], P[1], w * 0.85, 0, Math.PI * 2); x.fill(); } x.restore();
}
function flesh(P) {
  x.save(); x.strokeStyle = "rgba(127,200,255,0.10)"; x.lineCap = "round"; x.lineJoin = "round";
  x.lineWidth = 62; x.beginPath(); x.moveTo(...P.a1); x.lineTo(...P.k1); x.lineTo(...P.hip); x.stroke();
  x.lineWidth = 92; x.beginPath(); x.moveTo(...P.hip); x.lineTo(...P.sho); x.stroke();
  x.lineWidth = 44; for (const [e, h] of P.arms) { x.beginPath(); x.moveTo(...P.sho); x.lineTo(...e); x.lineTo(...h); x.stroke(); }
  x.fillStyle = "rgba(127,200,255,0.10)"; x.beginPath(); x.arc(P.head[0], P.head[1], HR + 14, 0, Math.PI * 2); x.fill();
  x.restore();
}
function skeleton(P, legCol, armCol, hipCol) {
  const dim = "rgba(127,232,255,0.45)";
  bone(P.a2, P.k2, dim, 7); bone(P.k2, P.hip, dim, 7); glowLine([P.a2, [P.a2[0] + P.f * 46, P.a2[1] + 4]], dim, 7);
  bone(P.sho, P.arms[1][0], armCol === CYAN ? dim : armCol, 6); bone(P.arms[1][0], P.arms[1][1], armCol === CYAN ? dim : armCol, 6);
  flesh(P);
  x.save(); x.translate(...P.hip); x.rotate(P.f * P.ba * 0.6); x.strokeStyle = hipCol; x.shadowColor = hipCol; x.shadowBlur = hipCol === CYAN ? 14 : 34; x.lineWidth = hipCol === CYAN ? 6 : 10;
  x.beginPath(); x.ellipse(0, -6, 34, 24, 0, 0, Math.PI * 2); x.stroke(); x.restore();
  const n = 11, dx = P.sho[0] - P.hip[0], dy = P.sho[1] - P.hip[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
  for (let i = 0; i < n; i++) {
    const k = (i + 0.5) / n, bow = Math.sin(k * Math.PI * 2) * 8 * P.f;
    x.save(); x.translate(P.hip[0] + dx * k + nx * bow, P.hip[1] + dy * k + ny * bow); x.rotate(Math.atan2(dy, dx)); x.shadowColor = CYAN; x.shadowBlur = 14;
    x.fillStyle = CYAN; rr(-7, -13, 14, 26, 5); x.fill(); x.restore();
  }
  x.save(); x.strokeStyle = "rgba(127,232,255,0.6)"; x.lineWidth = 4; x.shadowColor = CYAN; x.shadowBlur = 8;
  for (let i = 0; i < 4; i++) {
    const k = 0.58 + i * 0.1, X = P.hip[0] + dx * k, Y = P.hip[1] + dy * k;
    x.beginPath(); x.ellipse(X - nx * 18 * P.f, Y - ny * 18 * P.f, 40 - i * 3, 12, Math.atan2(dy, dx) + Math.PI / 2, 0, Math.PI * 2); x.stroke();
  }
  x.restore();
  x.save(); x.translate(...P.head); x.strokeStyle = CYAN; x.shadowColor = CYAN; x.shadowBlur = 16; x.lineWidth = 6;
  x.beginPath(); x.arc(0, 0, HR, 0, Math.PI * 2); x.stroke();
  x.fillStyle = CYAN; x.beginPath(); x.arc(P.f * 14, -4, 7, 0, Math.PI * 2); x.fill();
  x.beginPath(); x.moveTo(P.f * 8, HR - 6); x.lineTo(P.f * 30, HR + 4); x.stroke(); x.restore();
  bone(P.a1, P.k1, legCol, 10); bone(P.k1, P.hip, legCol, 11); glowLine([P.a1, [P.a1[0] + P.f * 50, P.a1[1] + 4]], legCol, 9);
  bone(P.sho, P.arms[0][0], armCol, 8); bone(P.arms[0][0], P.arms[0][1], armCol, 8);
}

function meter(v, col, a) {   // CONTROL
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; const X = 90, Y = 520, w = 560, h = 34;
  x.font = FONT(30); x.fillStyle = WHITE; x.textAlign = "left"; x.textBaseline = "middle"; x.fillText("CONTROL", X, Y - 36);
  x.strokeStyle = rgba(WHITE, 0.6); x.lineWidth = 4; rr(X, Y, w, h, 10); x.stroke();
  x.fillStyle = col; x.shadowColor = col; x.shadowBlur = 18; rr(X + 5, Y + 5, Math.max(10, (w - 10) * v), h - 10, 6); x.fill();
  x.restore();
}
function stampX(X, Y, a) {
  if (a <= 0) return;
  x.save(); x.translate(X, Y); const s = 1.6 - 0.6 * back(0, 1, a); x.scale(s, s); x.globalAlpha = cl(a * 1.3);
  x.strokeStyle = RED; x.shadowColor = RED; x.shadowBlur = 24; x.lineWidth = 26; x.lineCap = "round";
  x.beginPath(); x.moveTo(-80, -80); x.lineTo(80, 80); x.moveTo(80, -80); x.lineTo(-80, 80); x.stroke(); x.restore();
}
function check(X, Y, a) {
  if (a <= 0) return;
  x.save(); x.translate(X, Y); const s = 0.6 + 0.4 * back(0, 1, a); x.scale(s, s); x.globalAlpha = cl(a * 1.3);
  x.strokeStyle = GREEN; x.shadowColor = GREEN; x.shadowBlur = 24; x.lineWidth = 26; x.lineCap = "round"; x.lineJoin = "round";
  x.beginPath(); x.moveTo(-70, 0); x.lineTo(-20, 50); x.lineTo(80, -60); x.stroke(); x.restore();
}
function cog(th, col, a) {   // centre of gravity dot on the tank + the balance line over the tyre corner it tips on
  if (a <= 0) return;
  const C = bw(th, 0, -280), pv = [pivot(th)[0], GY];
  dashed([pv[0], GY], [pv[0], GY - 520], rgba(WHITE, 0.8), a * 0.8);
  x.save(); x.globalAlpha = a; x.fillStyle = col; x.shadowColor = col; x.shadowBlur = 30;
  x.beginPath(); x.arc(C[0], C[1], 20, 0, Math.PI * 2); x.fill();
  x.strokeStyle = col; x.lineWidth = 5; x.beginPath(); x.arc(C[0], C[1], 34, 0, Math.PI * 2); x.stroke(); x.restore();
}
function arrow(A, B, col, a) {
  if (a <= 0) return;
  const ang = Math.atan2(B[1] - A[1], B[0] - A[0]);
  glowLine([A, B], col, 9, a);
  glowLine([[B[0] - 34 * Math.cos(ang - 0.5), B[1] - 34 * Math.sin(ang - 0.5)], B, [B[0] - 34 * Math.cos(ang + 0.5), B[1] - 34 * Math.sin(ang + 0.5)]], col, 9, a);
}

// ---------- the two ways ----------
const FAR_HIP = [100, GY - 300], CLOSE_HIP = [385, GY - 300];
function farPose(th, release, reach) {   // stands far left, arms straight out to the left grip and the bar
  const grips = [bw(Math.min(th, 0.3), -165, -420), bw(Math.min(th, 0.3), -95, -420)];
  const rest = [[FAR_HIP[0] + 60, FAR_HIP[1] + 40], [FAR_HIP[0] + 45, FAR_HIP[1] + 30]];
  const H = grips.map((g, i) => lerp2(g, rest[i], release));
  return pose(1, [FAR_HIP[0] - 15, FAR_HIP[0] + 20], FAR_HIP, 0.3 + 0.12 * reach, H);
}
function closePose(th, hipX, hands2, step) {   // close beside the tank, near hand on the left grip, far hand on the right grip
  const hip = [hipX, GY - 300];
  const near = bw(th, -165, -420), far = bw(th, 168, -420);
  const rest = [hip[0] + 60, hip[1] + 40];
  const H = [near, lerp2(lerp2(rest, near, 0.4), far, hands2)];
  return pose(1, [hipX - 15 + step, hipX + 20 - step], hip, 0.12, H);
}

function frame(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  const L = [];
  let th = 0, P = null, bikeCol = CYAN, legCol = CYAN, armCol = CYAN, hipCol = CYAN, brakeA = 0;
  let ctl = 1, ctlCol = RED, ctlA = 0, cogA = 0, cogCol = RED, walk = 0, gcol = CYAN;

  if (id === "s1") {
    const Le = at("s1", "leans", 1, 0.55), Ho = at("s1", "hold", 1, 0.85);
    th = 0.1 * sm(Le - 0.1, Ho, u) + 0.012 * Math.sin(u * 9) * sm(Le, Ho, u);
    P = farPose(th, 0, 0); bikeCol = sm(Le, Ho, u) > 0.5 ? RED : CYAN;
  }
  if (id === "s2") {
    const Ti = at("s2", "tips", 1, 0.15), Up = at("s2", "upright", 1, 0.3), We = at("s2", "weight", 1, 0.55), Gr = at("s2", "ground", 1, 0.85);
    const tip = sm(Ti - 0.2, We, u), fallK = cl((u - We) / Math.max(0.3, Gr - We + 0.15));
    th = 0.1 + 0.2 * tip + (FALL - 0.3) * fallK * fallK;
    P = farPose(th, sm(0.32, 0.6, th), tip); bikeCol = RED;
    cogA = sm(Ti - 0.2, Ti + 0.1, u) * (1 - sm(Gr, Gr + 0.3, u)); ctlA = 1; ctl = lerp(0.45, 0, sm(Ti, Gr, u));
    L.push(() => tag("PAST UPRIGHT", 510, TY, RED, sm(Up - 0.2, Up + 0.05, u) * (1 - sm(We - 0.25, We - 0.05, u)), 64));
    L.push(() => tag("THE WEIGHT WINS", 510, TY, RED, sm(We - 0.1, We + 0.15, u), 58));
  }
  if (id === "s3") {
    const Ar = at("s3", "arms", 1, 0.05), Fa = at("s3", "far", 1, 0.45), Do = at("s3", "down", 1, 0.7);
    const fallK = cl((u - Do + 0.1) / 0.55);
    th = 0.12 + 0.18 * sm(Fa, Do, u) + (FALL - 0.3) * fallK * fallK;
    P = farPose(th, sm(0.32, 0.6, th), 1); bikeCol = RED; armCol = u > Ar - 0.15 ? RED : CYAN;
    ctlA = 1; ctl = lerp(0.35, 0, sm(Fa, Do + 0.3, u)); cogA = sm(Fa - 0.2, Fa, u) * (1 - sm(Do + 0.3, Do + 0.5, u));
    L.push(() => tag("ARMS STRAIGHT", 510, TY, RED, sm(Ar - 0.15, Ar + 0.1, u) * (1 - sm(Fa - 0.3, Fa - 0.1, u)), 62));
    L.push(() => tag("TOO FAR AWAY", 510, TY, RED, sm(Fa - 0.15, Fa + 0.1, u) * (1 - sm(Do + 0.2, Do + 0.4, u)), 62));
    const gA = sm(Fa - 0.15, Fa + 0.1, u) * (1 - sm(Do, Do + 0.2, u));
    if (gA > 0) { L.push(() => { arrow([FAR_HIP[0] + 60, FAR_HIP[1] - 60], [bw(th, -100, -300)[0] - 20, FAR_HIP[1] - 60], RED, gA); }); }
    L.push(() => stampX(780, 760, sm(Do + 0.45, Do + 0.75, u)));
    L.push(() => tag("DOWN IT GOES", 510, TY, RED, sm(Do + 0.25, Do + 0.45, u), 62));
  }
  if (id === "s4" || id === "s5" || id === "s6") { bikeCol = GREEN; ctlCol = GREEN; ctlA = 1; gcol = CYAN; }
  if (id === "s4") {
    const St = at("s4", "stand", 1, 0.2), Cl = at("s4", "close", 1, 0.3), Le = at("s4", "lean", 1, 0.55), Hi = at("s4", "hip", 1, 0.9);
    const move = sm(St - 0.2, Cl + 0.35, u), lean = sm(Le - 0.1, Hi, u);
    th = -0.14 * lean;
    P = closePose(th, lerp(FAR_HIP[0], CLOSE_HIP[0], move), 0, Math.sin(u * 10) * 16 * (move > 0.02 && move < 0.98 ? 1 : 0));
    legCol = move > 0.02 && move < 0.98 ? GREEN : CYAN; hipCol = lean > 0.6 ? GREEN : CYAN;
    ctl = lerp(0.3, 0.75, lean); cogA = sm(Le - 0.1, Le + 0.2, u); cogCol = GREEN;
    L.push(() => tag("STAND CLOSE", 510, TY, GREEN, sm(St - 0.1, St + 0.15, u) * (1 - sm(Le - 0.25, Le - 0.05, u)), 66));
    L.push(() => tag("LEAN IT ONTO YOUR HIP", 510, TY, GREEN, sm(Le - 0.1, Le + 0.15, u), 50));
    L.push(() => arrow(bw(th, 0, -280), [CLOSE_HIP[0] + 50, CLOSE_HIP[1] - 10], GREEN, sm(Hi - 0.2, Hi + 0.1, u)));
  }
  if (id === "s5") {
    const Bo = at("s5", "both", 1, 0.05), Fi = at("s5", "finger", 1, 0.45), Br = at("s5", "brake", 1, 0.7);
    th = -0.14; hipCol = GREEN;
    P = closePose(th, CLOSE_HIP[0], sm(Bo - 0.1, Bo + 0.4, u), 0);
    armCol = u > Bo - 0.1 ? GREEN : CYAN; brakeA = sm(Fi - 0.1, Br, u) * (0.75 + 0.25 * Math.sin(u * 14));
    ctl = lerp(0.75, 0.95, sm(Bo, Br, u)); cogA = 1; cogCol = GREEN;
    L.push(() => tag("BOTH HANDS", 510, TY, GREEN, sm(Bo - 0.1, Bo + 0.15, u) * (1 - sm(Fi - 0.25, Fi - 0.05, u)), 66));
    L.push(() => tag("FINGER ON THE FRONT BRAKE", 510, TY, GREEN, sm(Fi - 0.1, Fi + 0.15, u), 46));
    L.push(() => { const B = bw(th, 190, -395); x.save(); x.globalAlpha = brakeA; x.strokeStyle = GREEN; x.shadowColor = GREEN; x.shadowBlur = 20; x.lineWidth = 6;
      x.beginPath(); x.arc(B[0], B[1], 54, 0, Math.PI * 2); x.stroke(); x.restore(); });
  }
  if (id === "s6") {
    const Wa = at("s6", "walk", 1, 0.05), Fl = at("s6", "flat", 1, 0.55), Wh = at("s6", "when", 1, 0.85);
    th = -0.14; hipCol = GREEN; armCol = GREEN; ctl = 0.95; cogA = 0.6; cogCol = GREEN;
    walk = sm(Wa - 0.1, Wa + 0.3, u);
    P = closePose(th + 0.01 * Math.sin(u * 5), CLOSE_HIP[0], 1, Math.sin(u * 5) * 16 * walk);
    legCol = walk > 0.3 ? GREEN : CYAN; gcol = u > Fl - 0.1 ? GREEN : CYAN;
    L.push(() => tag("WALK SLOWLY", 510, TY, GREEN, sm(Wa - 0.1, Wa + 0.15, u) * (1 - sm(Fl - 0.25, Fl - 0.05, u)), 66));
    L.push(() => tag("FLAT GROUND", 510, TY, GREEN, sm(Fl - 0.1, Fl + 0.15, u), 66));
    L.push(() => check(800, 760, sm(Wh, Wh + 0.3, u)));
  }
  if (id === "s7" || id === "s8") { th = -0.14; P = closePose(th, CLOSE_HIP[0], 1, 0); bikeCol = GREEN; legCol = GREEN; armCol = GREEN; hipCol = GREEN; }

  screen(t);
  if (P) skeleton(P, legCol, armCol, hipCol);
  bike(th, bikeCol, brakeA);
  // the near hand is drawn again on top of the bar, so it reads as holding it
  if (P) { bone(P.arms[0][0], P.arms[0][1], armCol, 8); x.save(); x.fillStyle = armCol; x.shadowColor = armCol; x.shadowBlur = 16; x.beginPath(); x.arc(...P.arms[0][1], 14, 0, Math.PI * 2); x.fill(); x.restore(); }
  ground(gcol, walk, t);
  cog(th, cogCol, cogA);
  meter(ctl, ctlCol, ctlA);
  L.forEach((fn) => fn());

  if (id === "s1") words(["LEANS AWAY?", "YOU CAN'T HOLD IT"], RED, 400, -0.6, 1, 150, Math.max(flash(u, at("s1", "away", 1, 0.6)), flash(u, at("s1", "hold", 1, 0.85))));
  if (id === "s7") {
    x.save(); x.fillStyle = rgba(BG, 0.9); x.fillRect(0, 0, 1080, 1920); x.restore();
    words(["LEAN IT IN."], ORANGE, 700, 0.0, 1, 170, flash(u, at("s7", "lean", 1, 0.2)));
    words(["THEN PUSH."], ORANGE, 960, at("s7", "then", 1, 0.55) - 0.05, 1, 170, flash(u, at("s7", "push", 1, 0.85)));
  }
  if (id === "s8") {
    x.save(); x.fillStyle = rgba(BG, 0.95); x.fillRect(0, 0, 1080, 1920); x.restore();
    const [c1 = "DOWNLOAD", c2 = "APEX"] = BRAND.cta || [];
    words([c1], WHITE, 720, 0.1, 1, 130);
    words([c2], RED, 920, 0.25, 1, 170);
    if (BRAND.sub) tag(BRAND.sub, 510, 1110, GREEN, sm(0.5, 0.75, u), 50);
  }
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["push-bike"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
