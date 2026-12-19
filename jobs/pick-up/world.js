// pick-up (Apex 78, TikTok, NEVER) - X-RAY style: a dark scanner screen, the rider drawn as a glowing skeleton, the bike
// seen from the front lying on its side. s2-s3 red: bent over at the waist, arms pull the bars, the lower spine flares red,
// a BACK LOAD meter fills, the bike drops back, red X. s4-s6 green: in gear, back to the seat, squat, hands on bar and
// frame, the legs glow green and walk the bike up in small steps backwards, the meter stays low, tick. Time only from hf-seek.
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
const sceneOf = (t) => { let id = IDS[0]; for (const k of IDS) if (t >= S[k][0]) id = k; return { id, u: t - S[id][0] - LEAD, d: S[id][1] }; };

const cv = document.getElementById("world");
const x = cv.getContext("2d");
const RED = "#ff4d5a", GREEN = "#5dffa0", VIOLET = "#c9b6ff", ORANGE = "#ffb13b", WHITE = "#eefaff", CYAN = "#7fe8ff", BG = "#030a13";
const FONT = (px) => `900 ${px}px Inter, Arial, sans-serif`;
function rr(X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const rgba = (h, a) => { const [r, g, b] = hx(h); return `rgba(${r},${g},${b},${a})`; };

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
  X = cl(X, 80 + w / 2, 925 - w / 2); Y = cl(Y, 300, 1360);
  x.translate(X, Y); x.scale(s, s); x.globalAlpha = Math.min(1, a * 1.5);
  x.fillStyle = "rgba(3,10,19,0.85)"; rr(-w / 2, -h / 2, w, h, 12); x.fill();
  x.strokeStyle = color; x.lineWidth = 5; rr(-w / 2, -h / 2, w, h, 12); x.stroke();
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = color; x.fillText(txt, 0, 3);
  x.restore();
}

// ---------- scanner screen ----------
const GY = 1290, PX = 760, BS = 1.15, TH0 = -1.22;   // ground line, bike pivot (left tyre corner), bike scale, lying angle
function screen(t) {
  x.fillStyle = BG; x.fillRect(0, 0, 1080, 1920);
  const g = x.createRadialGradient(540, 950, 80, 540, 950, 1000); g.addColorStop(0, "rgba(40,110,160,0.28)"); g.addColorStop(1, "rgba(0,0,0,0)");
  x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
  x.strokeStyle = "rgba(127,232,255,0.06)"; x.lineWidth = 2;
  for (let X = 0; X <= 1080; X += 60) { x.beginPath(); x.moveTo(X, 220); x.lineTo(X, 1500); x.stroke(); }
  for (let Y = 220; Y <= 1500; Y += 60) { x.beginPath(); x.moveTo(0, Y); x.lineTo(1080, Y); x.stroke(); }
  const sy = 220 + ((t * 260) % 1280);                                   // scan line
  const sg = x.createLinearGradient(0, sy - 60, 0, sy); sg.addColorStop(0, "rgba(127,232,255,0)"); sg.addColorStop(1, "rgba(127,232,255,0.16)");
  x.fillStyle = sg; x.fillRect(0, sy - 60, 1080, 60);
  x.strokeStyle = "rgba(127,232,255,0.35)"; x.lineWidth = 4;              // corner brackets
  for (const [X, Y, a, b] of [[60, 240, 1, 1], [1020, 240, -1, 1], [60, 1480, 1, -1], [1020, 1480, -1, -1]]) {
    x.beginPath(); x.moveTo(X, Y + b * 60); x.lineTo(X, Y); x.lineTo(X + a * 60, Y); x.stroke();
  }
  x.font = FONT(26); x.fillStyle = "rgba(127,232,255,0.55)"; x.textAlign = "left"; x.textBaseline = "top";
  x.fillText("X-RAY  /  LIFTING A DROPPED BIKE", 90, 1430);
}
function ground() {
  x.fillStyle = "#06121d"; x.fillRect(0, GY, 1080, 210);
  x.save(); x.shadowColor = CYAN; x.shadowBlur = 16; x.strokeStyle = CYAN; x.lineWidth = 5;
  x.beginPath(); x.moveTo(0, GY); x.lineTo(1080, GY); x.stroke(); x.restore();
}
function glowLine(pts, col, w = 6, a = 1) {
  x.save(); x.globalAlpha = a; x.lineCap = "round"; x.lineJoin = "round";
  x.shadowColor = col; x.shadowBlur = 18; x.strokeStyle = col; x.lineWidth = w;
  x.beginPath(); pts.forEach(([X, Y], i) => (i ? x.lineTo(X, Y) : x.moveTo(X, Y))); x.stroke(); x.restore();
}

// ---------- bike, front view; local origin = tyre bottom centre, up = -y ----------
const bw = (th, lx, ly) => { const X = lx + 28, c = Math.cos(th), s = Math.sin(th); return [PX + BS * (X * c - ly * s), GY + BS * (X * s + ly * c)]; };
function bike(th, col) {
  x.save(); x.translate(PX, GY); x.rotate(th); x.scale(BS, BS); x.translate(28, 0);
  x.lineJoin = "round"; x.lineCap = "round";
  const fillA = rgba(col, 0.12);
  // mirrors
  x.shadowColor = col; x.shadowBlur = 14; x.strokeStyle = col; x.lineWidth = 6;
  for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * 140, -420); x.lineTo(s * 165, -500); x.stroke(); x.beginPath(); x.ellipse(s * 175, -515, 30, 20, 0, 0, Math.PI * 2); x.fillStyle = fillA; x.fill(); x.stroke(); }
  // tyre
  x.fillStyle = "rgba(127,232,255,0.18)"; rr(-28, -150, 56, 150, 26); x.fill(); x.lineWidth = 7; x.stroke();
  // fork legs + fender
  x.lineWidth = 8; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * 42, -95); x.lineTo(s * 36, -340); x.stroke(); }
  x.beginPath(); x.moveTo(-40, -160); x.quadraticCurveTo(0, -185, 40, -160); x.stroke();
  // engine (wider, behind) + footpegs
  x.fillStyle = fillA; rr(-120, -270, 240, 105, 20); x.fill(); x.lineWidth = 6; x.stroke();
  for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * 120, -150); x.lineTo(s * 165, -150); x.stroke(); }
  // tank
  x.fillStyle = fillA; rr(-100, -395, 200, 100, 40); x.fill(); x.stroke();
  // headlight
  x.fillStyle = rgba(WHITE, 0.25); x.beginPath(); x.arc(0, -330, 42, 0, Math.PI * 2); x.fill(); x.lineWidth = 7; x.stroke();
  // bars + grips
  x.lineWidth = 9; x.beginPath(); x.moveTo(-185, -420); x.lineTo(185, -420); x.stroke();
  x.beginPath(); x.moveTo(0, -372); x.lineTo(0, -420); x.stroke();
  x.lineWidth = 20; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * 150, -420); x.lineTo(s * 188, -420); x.stroke(); }
  x.restore();
}

// ---------- skeleton ----------
const LS = 150, LT = 150, LB = 195, LU = 112, LF = 108, HR = 38;
function ik(a, b, L1, L2, bend) {
  let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy);
  const dm = (L1 + L2) * 0.995; if (d > dm) { dx *= dm / d; dy *= dm / d; d = dm; }
  const base = Math.atan2(dy, dx), al = Math.acos(cl((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
  const j = [a[0] + L1 * Math.cos(base + bend * al), a[1] + L1 * Math.sin(base + bend * al)];
  return [j, [a[0] + dx, a[1] + dy]];
}
// f facing (+1 right), ank ankle x pair, hipT wanted hip, ba trunk lean (rad, forward), hands = two targets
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
function flesh(P) {   // soft body around the bones, like tissue on a scan
  x.save(); x.strokeStyle = "rgba(127,200,255,0.10)"; x.lineCap = "round"; x.lineJoin = "round";
  x.lineWidth = 62; x.beginPath(); x.moveTo(...P.a1); x.lineTo(...P.k1); x.lineTo(...P.hip); x.stroke();
  x.lineWidth = 92; x.beginPath(); x.moveTo(...P.hip); x.lineTo(...P.sho); x.stroke();
  x.lineWidth = 44; for (const [e, h] of P.arms) { x.beginPath(); x.moveTo(...P.sho); x.lineTo(...e); x.lineTo(...h); x.stroke(); }
  x.fillStyle = "rgba(127,200,255,0.10)"; x.beginPath(); x.arc(P.head[0], P.head[1], HR + 14, 0, Math.PI * 2); x.fill();
  x.restore();
}
function skeleton(P, legCol, spineCol, strain, t) {
  const dim = "rgba(127,232,255,0.45)";
  // far leg + far arm first, dimmer
  bone(P.a2, P.k2, dim, 7); bone(P.k2, P.hip, dim, 7); glowLine([P.a2, [P.a2[0] + P.f * 46, P.a2[1] + 4]], dim, 7);
  bone(P.sho, P.arms[1][0], dim, 6); bone(P.arms[1][0], P.arms[1][1], dim, 6);
  flesh(P);
  // pelvis
  x.save(); x.translate(...P.hip); x.rotate(P.f * P.ba * 0.6); x.strokeStyle = CYAN; x.shadowColor = CYAN; x.shadowBlur = 14; x.lineWidth = 6;
  x.beginPath(); x.ellipse(0, -6, 34, 24, 0, 0, Math.PI * 2); x.stroke(); x.restore();
  // spine: 11 vertebrae with a small S-curve
  const n = 11, dx = P.sho[0] - P.hip[0], dy = P.sho[1] - P.hip[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
  for (let i = 0; i < n; i++) {
    const k = (i + 0.5) / n, bow = Math.sin(k * Math.PI * 2) * 8 * P.f;
    const X = P.hip[0] + dx * k + nx * bow, Y = P.hip[1] + dy * k + ny * bow;
    const low = i < 4, hot = low ? strain : 0;
    const col = hot > 0.05 ? RED : spineCol;
    x.save(); x.translate(X, Y); x.rotate(Math.atan2(dy, dx)); x.shadowColor = col; x.shadowBlur = 14 + 30 * hot;
    x.fillStyle = col; rr(-7, -13, 14, 26, 5); x.fill(); x.restore();
  }
  if (strain > 0.05) {   // pain flare on the lower back
    const k = 0.2, C = [P.hip[0] + dx * k, P.hip[1] + dy * k], pul = 0.75 + 0.25 * Math.sin(t * 22);
    x.save(); x.translate(...C); x.globalAlpha = strain; x.strokeStyle = RED; x.shadowColor = RED; x.shadowBlur = 30; x.lineWidth = 7; x.lineCap = "round";
    for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2, r0 = 34, r1 = (70 + (i % 2) * 34) * pul; x.beginPath(); x.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); x.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); x.stroke(); }
    const rg = x.createRadialGradient(0, 0, 0, 0, 0, 90); rg.addColorStop(0, rgba(RED, 0.55)); rg.addColorStop(1, rgba(RED, 0));
    x.fillStyle = rg; x.beginPath(); x.arc(0, 0, 90, 0, Math.PI * 2); x.fill(); x.restore();
  }
  // ribs
  x.save(); x.strokeStyle = "rgba(127,232,255,0.6)"; x.lineWidth = 4; x.shadowColor = CYAN; x.shadowBlur = 8;
  for (let i = 0; i < 4; i++) {
    const k = 0.58 + i * 0.1, X = P.hip[0] + dx * k, Y = P.hip[1] + dy * k;
    x.beginPath(); x.ellipse(X - nx * 18 * P.f, Y - ny * 18 * P.f, 40 - i * 3, 12, Math.atan2(dy, dx) + Math.PI / 2, 0, Math.PI * 2); x.stroke();
  }
  x.restore();
  // skull
  x.save(); x.translate(...P.head); x.strokeStyle = CYAN; x.shadowColor = CYAN; x.shadowBlur = 16; x.lineWidth = 6;
  x.beginPath(); x.arc(0, 0, HR, 0, Math.PI * 2); x.stroke();
  x.fillStyle = CYAN; x.beginPath(); x.arc(P.f * 14, -4, 7, 0, Math.PI * 2); x.fill();
  x.beginPath(); x.moveTo(P.f * 8, HR - 6); x.lineTo(P.f * 30, HR + 4); x.stroke(); x.restore();
  // near leg + foot, near arm
  bone(P.a1, P.k1, legCol, 10); bone(P.k1, P.hip, legCol, 11); glowLine([P.a1, [P.a1[0] + P.f * 50, P.a1[1] + 4]], legCol, 9);
  bone(P.sho, P.arms[0][0], CYAN, 8); bone(P.arms[0][0], P.arms[0][1], CYAN, 8);
}

function meter(v, col, a) {   // BACK LOAD
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; const X = 90, Y = 1350, w = 560, h = 34;
  x.font = FONT(30); x.fillStyle = WHITE; x.textAlign = "left"; x.textBaseline = "middle"; x.fillText("BACK LOAD", X, Y - 36);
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
function gearDial(g, col, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(880, 560);
  x.strokeStyle = col; x.shadowColor = col; x.shadowBlur = 16; x.lineWidth = 8; x.beginPath(); x.arc(0, 0, 70, 0, Math.PI * 2); x.stroke();
  x.shadowBlur = 0; x.font = FONT(26); x.fillStyle = WHITE; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("GEAR", 0, -100);
  x.font = FONT(90); x.fillStyle = col; x.fillText(g, 0, 6); x.restore();
}

// ---------- the two ways ----------
function wrongPose(bend, th) {   // stands left of the bars, faces the bike (right), bends at the waist
  const hands = [bw(th, 180, -420), bw(th, -20, -360)];
  const relaxed = [[150, GY - 520], [170, GY - 520]];
  const H = [lerp(relaxed[0][0], hands[0][0], sm(0.3, 0.8, bend)), lerp(relaxed[0][1], hands[0][1], sm(0.3, 0.8, bend))];
  const H2 = [lerp(relaxed[1][0], hands[1][0], sm(0.3, 0.8, bend)), lerp(relaxed[1][1], hands[1][1], sm(0.3, 0.8, bend))];
  return pose(1, [120, 150], [130, GY - 330], lerp(0.08, 1.28, bend), [H, H2]);
}
function rightPose(squat, k, walkPh, grab) {   // back to the seat, faces left, walks backwards as the bike comes up
  const th = TH0 * (1 - k), seat = bw(th, 0, -330);
  const hipY = lerp(GY - 300, Math.max(GY - 296, seat[1] + 20), squat);
  const hipX = seat[0] - 46;
  const step = Math.sin(walkPh) * 22;
  const hands = [bw(th, 180, -420), bw(th, -40, -280)];
  const rest = [[hipX + 30, hipY + 40], [hipX + 10, hipY + 30]];
  const g = sm(0, 1, grab);
  const H = hands.map((h, i) => [lerp(rest[i][0], h[0], g), lerp(rest[i][1], h[1], g)]);
  return { th, P: pose(-1, [hipX - 50 + step, hipX - 50 - step], [hipX, hipY], lerp(0.06, 0.32, squat), H) };
}

function frame(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  const L = [];
  let th = TH0, P = null, bikeCol = CYAN, legCol = CYAN, spineCol = CYAN, strain = 0, load = 0, loadCol = RED, loadA = 0, gear = "", gA = 0;

  if (id === "s1") { P = wrongPose(0, TH0); }
  if (id === "s2") {
    const Be = at("s2", "bend", 1, 0.2), Gr = at("s2", "grab", 1, 0.45), Pu = at("s2", "pull", 1, 0.7);
    const bend = sm(Be - 0.2, Gr + 0.1, u);
    th = TH0 + 0.16 * sm(Pu, d, u);
    P = wrongPose(bend, th); spineCol = ORANGE; bikeCol = RED; loadA = sm(Be - 0.2, Be + 0.2, u); load = 0.15 + 0.55 * sm(Be, d, u);
    L.push(() => tag("BENT OVER", 510, TY, RED, sm(Be - 0.1, Be + 0.15, u) * (1 - sm(Pu - 0.25, Pu - 0.05, u)), 66));
    L.push(() => tag("ARMS PULL", 510, TY, RED, sm(Pu - 0.1, Pu + 0.15, u), 66));
  }
  if (id === "s3") {
    const Ba = at("s3", "back", 1, 0.15), We = at("s3", "weight", 1, 0.4), Gi = at("s3", "gives", 1, 0.85);
    const drop = sm(Gi - 0.1, Gi + 0.25, u);
    th = TH0 + 0.16 * (1 - drop) + 0.02 * Math.sin(u * 18) * (1 - drop);
    P = wrongPose(1 + 0.12 * drop, th); spineCol = ORANGE; bikeCol = RED;
    strain = sm(Ba - 0.15, Ba + 0.1, u); loadA = 1; load = lerp(0.7, 1, sm(Ba, We + 0.3, u));
    L.push(() => tag("LOWER BACK", 510, TY, RED, sm(Ba - 0.1, Ba + 0.15, u) * (1 - sm(We - 0.25, We - 0.05, u)), 66));
    L.push(() => tag("ALL THE WEIGHT", 510, TY, RED, sm(We - 0.1, We + 0.15, u) * (1 - sm(Gi - 0.25, Gi - 0.05, u)), 62));
    L.push(() => tag("BIKE DROPS BACK", 510, TY, RED, sm(Gi - 0.1, Gi + 0.15, u), 58));
    L.push(() => stampX(330, 760, sm(Gi + 0.15, Gi + 0.45, u)));
  }
  if (id === "s4" || id === "s5" || id === "s6") { bikeCol = GREEN; loadCol = GREEN; loadA = 1; load = 0.18; gA = 1; gear = "1"; }
  if (id === "s4") {
    const Ge = at("s4", "gear", 1, 0.25), Se = at("s4", "seat", 1, 0.7), Sq = at("s4", "squat", 1, 0.85);
    gear = u > Ge ? "1" : "N"; gA = sm(Ge - 0.3, Ge, u);
    const R = rightPose(sm(Sq - 0.2, Sq + 0.4, u), 0, 0, 0); th = R.th; P = R.P; loadA = sm(Sq, Sq + 0.3, u);
    L.push(() => tag("IN GEAR", 510, TY, GREEN, sm(Ge - 0.1, Ge + 0.15, u) * (1 - sm(Se - 0.35, Se - 0.15, u)), 70));
    L.push(() => tag("BACK TO THE SEAT", 510, TY, GREEN, sm(Se - 0.3, Se, u) * (1 - sm(Sq - 0.25, Sq - 0.05, u)), 58));
    L.push(() => tag("SQUAT LOW", 510, TY, GREEN, sm(Sq - 0.1, Sq + 0.15, u), 70));
  }
  if (id === "s5") {
    const Gr = at("s5", "grab", 1, 0.1), Fr = at("s5", "frame", 1, 0.35), Wa = at("s5", "walk", 1, 0.55), Le = at("s5", "legs", 1, 0.85);
    const k = 0.45 * sm(Wa, d + 0.3, u);
    const R = rightPose(1, k, (u - Wa) * 7 * (u > Wa ? 1 : 0), sm(Gr - 0.1, Fr + 0.1, u)); th = R.th; P = R.P;
    legCol = u > Wa - 0.1 ? GREEN : CYAN; spineCol = GREEN; load = 0.2;
    L.push(() => tag("BAR + FRAME", 510, TY, GREEN, sm(Gr - 0.1, Gr + 0.15, u) * (1 - sm(Wa - 0.25, Wa - 0.05, u)), 66));
    L.push(() => tag("LEGS DO THE WORK", 510, TY, GREEN, sm(Wa - 0.1, Wa + 0.15, u), 56));
  }
  if (id === "s6") {
    const Sm = at("s6", "small", 1, 0.1), St = at("s6", "stands", 1, 0.75);
    const k = lerp(0.45, 1, sm(0, St + 0.2, u));
    const R = rightPose(1, k, u * 7 * (1 - sm(St, St + 0.3, u)), 1); th = R.th; P = R.P;
    legCol = GREEN; spineCol = GREEN; load = 0.2;
    L.push(() => tag("SMALL STEPS BACK", 510, TY, GREEN, sm(Sm - 0.1, Sm + 0.15, u) * (1 - sm(St - 0.25, St - 0.05, u)), 56));
    L.push(() => tag("BACK ON ITS WHEELS", 510, TY, GREEN, sm(St - 0.1, St + 0.15, u), 54));
    L.push(() => check(560, 640, sm(St + 0.1, St + 0.4, u)));
  }
  if (id === "s7" || id === "s8") { const R = rightPose(1, 1, 0, 1); th = R.th; P = R.P; bikeCol = GREEN; legCol = GREEN; spineCol = GREEN; }

  screen(t);
  bike(th, bikeCol);
  if (P) skeleton(P, legCol, spineCol, strain, t);
  ground();
  meter(load, loadCol, loadA);
  gearDial(gear, gear === "1" ? GREEN : ORANGE, gA);
  L.forEach((fn) => fn());

  if (id === "s1") words(["NEVER LIFT", "WITH YOUR BACK"], RED, 420, -0.6, 1, 150, Math.max(flash(u, at("s1", "never", 1, 0.4)), flash(u, at("s1", "back", 1, 0.85))));
  if (id === "s7") {
    x.save(); x.fillStyle = rgba(BG, 0.9); x.fillRect(0, 0, 1080, 1920); x.restore();
    words(["BACK TO", "THE SEAT."], ORANGE, 640, 0.0, 1, 170, flash(u, at("s7", "seat", 1, 0.3)));
    words(["LIFT WITH", "YOUR LEGS."], ORANGE, 1010, at("s7", "lift", 1, 0.55) - 0.05, 1, 160, flash(u, at("s7", "legs", 1, 0.85)));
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
window.__hf.buildReady["pick-up"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
