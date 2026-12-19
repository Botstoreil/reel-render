// speed-bump (Apex 80, TikTok, NEVER) - OSCILLOSCOPE style: an amber lab scope. Top: the bike in vector lines riding at a
// speed bump. Bottom: two live traces, FORK TRAVEL and HIT TO BARS, scrolling like a scope. s2-s3 red: front brake grabbed
// on top of the bump, the fork trace dives to the floor, the bump lands as a huge spike, the bars shake, red X. s4-s6
// green: brake early, release before the bump, the fork trace comes back to the middle, rider on the pegs with bent
// arms, the bump is a small smooth hump, tick. Time only from hf-seek.
const { S, W, LEAD, BRAND = {} } = window.__EV;
const IDS = Object.keys(S);
const at = (id, word, n = 1, fb = 0.5) => {
  const k = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
  const hits = (W[id] ? W[id].words : []).filter((w) => k(w.text).startsWith(k(word)));
  return hits[n - 1] ? hits[n - 1].start : S[id][1] * fb;
};
const AT = (id, word, n = 1, fb = 0.5) => S[id][0] + LEAD + at(id, word, n, fb);   // absolute time of a word
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const sm = (a, b, v) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const back = (a, b, v) => { const t = cl((v - a) / (b - a)); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const flash = (u, T) => Math.max(0, 1 - Math.abs(u - T) / 0.25);
const lerp = (a, b, k) => a + (b - a) * k;
const sceneOf = (t) => { let id = IDS[0]; for (const k of IDS) if (t >= S[k][0]) id = k; return { id, u: t - S[id][0] - LEAD, d: S[id][1] }; };

const cv = document.getElementById("world");
const x = cv.getContext("2d");
const RED = "#ff4d4d", GREEN = "#62ff9a", ORANGE = "#ffb13b", WHITE = "#fff6e6", AMBER = "#ffbf4a", BG = "#0c0904";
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
      x.shadowColor = color; x.shadowBlur = 20; x.fillStyle = flashK > 0.05 ? WHITE : color; x.fillText(p, 0, 0);
      x.restore();
      X += ws[i] + sp; wi++;
    });
    y += px * 1.06;
  });
  x.restore();
}
const TY = 320;
function tag(txt, X, Y, color, a, px = 56) {
  if (a <= 0) return;
  x.save(); x.font = FONT(px);
  const w = x.measureText(txt).width + 56, h = px * 1.6, s = 0.7 + 0.3 * back(0, 1, a);
  X = cl(X, 80 + w / 2, 925 - w / 2); Y = cl(Y, 290, 1360);
  x.translate(X, Y); x.scale(s, s); x.globalAlpha = Math.min(1, a * 1.5);
  x.fillStyle = "rgba(12,9,4,0.9)"; rr(-w / 2, -h / 2, w, h, 8); x.fill();
  x.shadowColor = color; x.shadowBlur = 16; x.strokeStyle = color; x.lineWidth = 5; rr(-w / 2, -h / 2, w, h, 8); x.stroke();
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = color; x.fillText(txt, 0, 3);
  x.restore();
}
function glow(pts, col, w = 6, a = 1, close = false) {
  x.save(); x.globalAlpha = a; x.lineCap = "round"; x.lineJoin = "round"; x.shadowColor = col; x.shadowBlur = 16; x.strokeStyle = col; x.lineWidth = w;
  x.beginPath(); pts.forEach(([X, Y], i) => (i ? x.lineTo(X, Y) : x.moveTo(X, Y))); if (close) x.closePath(); x.stroke(); x.restore();
}
function ring(X, Y, r, col, w = 6) { x.save(); x.shadowColor = col; x.shadowBlur = 16; x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.arc(X, Y, r, 0, Math.PI * 2); x.stroke(); x.restore(); }

// ---------- the physics model (absolute time, so the scope can draw its own history) ----------
let M = null;
function model() {
  if (M) return M;
  M = {
    w0: S.s1[0], wBrake: AT("s2", "grab", 1, 0.45), wBump: AT("s3", "kicks", 1, 0.6), wEnd: S.s4[0],
    r0: S.s4[0], rSlow: AT("s4", "slow", 1, 0.4), rRel: AT("s5", "let", 1, 0.1), rBump: AT("s6", "roll", 1, 0.15) + 0.45, rEnd: S.s7[0],
  };
  return M;
}
const wrong = (t) => t < model().wEnd;
function dive(t) {   // 0 = fork at rest, 1 = bottomed out
  const m = model();
  if (wrong(t)) { const b = sm(m.wBrake, m.wBrake + 0.3, t); const after = t > m.wBump ? Math.exp(-(t - m.wBump) * 2.5) : 1; return b * (0.2 + 0.8 * after) * (t > m.wBump + 1.6 ? 0.2 : 1); }
  return 0.75 * sm(m.rSlow, m.rSlow + 0.35, t) * (1 - sm(m.rRel, m.rRel + 0.45, t));
}
function hit(t) {    // shock into the bars, signed for the trace
  const m = model();
  if (wrong(t)) { if (t < m.wBump) return 0; const k = t - m.wBump; return Math.exp(-k * 3.2) * Math.sin(k * 26) * 1.0; }
  const k = t - m.rBump; return 0.2 * Math.exp(-(k * k) / 0.03);
}
function bumpX(t) {   // screen x of the bump centre: starts right, reaches the front wheel (x 560) at the bump time
  const m = model();
  const [t0, t1] = wrong(t) ? [m.w0, m.wBump] : [m.r0, m.rBump];
  return 560 + (1010 - 560) * (t1 - t) / (t1 - t0);
}

// ---------- drawing ----------
const RY = 950, RW = [380, 940], FW0 = 560, WR = 64;   // road line, rear wheel, front wheel x, wheel radius
const BH = 34, BW = 70;
const bumpH = (dx) => (Math.abs(dx) < BW ? BH * Math.pow(Math.cos((dx / BW) * Math.PI / 2), 2) : 0);
function scope(t) {
  x.fillStyle = BG; x.fillRect(0, 0, 1080, 1920);
  const g = x.createRadialGradient(540, 900, 100, 540, 900, 1100); g.addColorStop(0, "rgba(255,170,60,0.10)"); g.addColorStop(1, "rgba(0,0,0,0)");
  x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
  x.strokeStyle = "rgba(255,191,74,0.07)"; x.lineWidth = 2;
  for (let X = 60; X <= 1020; X += 80) { x.beginPath(); x.moveTo(X, 600); x.lineTo(X, 1400); x.stroke(); }
  for (let Y = 600; Y <= 1400; Y += 80) { x.beginPath(); x.moveTo(60, Y); x.lineTo(1020, Y); x.stroke(); }
  x.strokeStyle = rgba(AMBER, 0.5); x.lineWidth = 4; rr(50, 590, 980, 820, 24); x.stroke();
  x.font = FONT(24); x.fillStyle = rgba(AMBER, 0.6); x.textAlign = "left"; x.textBaseline = "top";
  x.font = FONT(28); x.fillText("CH1  FORK TRAVEL", 80, 1000); x.fillText("CH2  HIT TO BARS", 80, 1125);
  x.textAlign = "right"; x.fillText(`T+${t.toFixed(1)}s`, 1000, 610);
}
function road(t, sp) {
  const bx = bumpX(t);
  const pts = []; for (let X = 60; X <= 1020; X += 8) pts.push([X, RY - bumpH(X - bx)]);
  glow(pts, AMBER, 6);
  x.save(); x.strokeStyle = rgba(AMBER, 0.35); x.lineWidth = 5; const off = (t * sp) % 120;
  for (let X = 1020 - off; X > 60; X -= 120) { x.beginPath(); x.moveTo(X, RY + 26); x.lineTo(Math.max(60, X - 60), RY + 26); x.stroke(); }
  x.restore();
  // striped bump paint
  if (bx > 80 && bx < 1000) { x.save(); x.fillStyle = rgba(AMBER, 0.5); for (let i = -2; i <= 2; i++) { const X = bx + i * 26; x.fillRect(X - 6, RY - bumpH(X - bx) + 2, 12, 8); } x.restore(); }
}
function bike(t, col, dv, shake, stand, soft) {
  const bx = bumpX(t);
  const fy = RY - bumpH(FW0 - bx) - WR, ry = RY - bumpH(RW[0] - bx) - WR;
  const sy = Math.sin(t * 60) * 10 * shake, sx = Math.cos(t * 47) * 6 * shake;
  const pitch = Math.atan2(fy - ry, FW0 - RW[0]) + 0.10 * dv;   // fork dive tips the nose down
  for (const [X, Y] of [[RW[0], ry], [FW0, fy]]) { ring(X, Y, WR, col, 14); ring(X, Y, WR - 20, col, 4); ring(X, Y, 10, col, 4); }   // fat tyres + discs
  x.save(); x.translate(RW[0], ry); x.rotate(pitch);
  const L = FW0 - RW[0];
  x.save(); x.fillStyle = rgba(col.length === 7 ? col : AMBER, 0.14);
  rr(45, -78, 105, 70, 12); x.fill(); x.restore();
  glow([[45, -78], [150, -78], [150, -8], [45, -8]], col, 6, 1, true);                   // engine block
  glow([[0, 0], [60, -40]], col, 8);                                                     // swingarm
  glow([[80, -8], [20, 20], [-60, 0]], col, 7);                                          // exhaust under the tail
  x.save(); x.fillStyle = rgba(col.length === 7 ? col : AMBER, 0.18);
  x.beginPath(); x.moveTo(40, -85); x.lineTo(70, -130); x.lineTo(150, -138); x.lineTo(172, -96); x.lineTo(150, -80); x.closePath(); x.fill(); x.restore();
  glow([[40, -85], [70, -130], [150, -138], [172, -96], [150, -80]], col, 6, 1, true);   // tank
  glow([[-60, -92], [40, -96]], col, 12);                                                // seat
  glow([[-60, -92], [-80, -110], [-10, -100]], col, 6);                                  // tail
  glow([[L, 0], [L - 52, -150 + 40 * dv]], col, 9);                                      // fork, shorter when diving
  glow([[L - 52, -150 + 40 * dv], [L - 70, -175 + 40 * dv]], col, 7);                    // bars
  ring(L - 30, -120 + 30 * dv, 16, col, 6);                                              // headlight
  // rider: hips, back, head, arms; stand = weight on the pegs, soft = bent arms
  const hip = [70, -110 - 50 * stand], peg = [80, -30], bars = [L - 70 + sx, -175 + 40 * dv + sy];
  const sho = [hip[0] + 95 + 30 * dv, hip[1] - 120 + 25 * dv + 10 * stand];
  glow([peg, [hip[0] + 40, hip[1] + 45 + 20 * stand], hip], col, 7);
  glow([hip, sho], col, 8);
  x.save(); x.fillStyle = rgba(col.length === 7 ? col : AMBER, 0.25); x.beginPath(); x.arc(sho[0] + 20, sho[1] - 50, 34, 0, Math.PI * 2); x.fill(); x.restore();
  ring(sho[0] + 20, sho[1] - 50, 34, col, 7);                                           // helmet
  glow([[sho[0] + 30, sho[1] - 62], [sho[0] + 54, sho[1] - 48]], col, 6);              // visor
  const mid = [(sho[0] + bars[0]) / 2, (sho[1] + bars[1]) / 2 + 34 * soft];
  glow([sho, mid, bars], col, 6);
  x.restore();
}
function traces(t, col) {
  const T0 = t - 3.2, N = 160, p1 = [], p2 = [];
  for (let i = 0; i <= N; i++) {
    const tau = T0 + (i / N) * 3.2; if (tau < 0 || (t >= model().r0 && tau < model().r0)) continue;   // right-way trace starts clean
    const X = 80 + (i / N) * 920;
    p1.push([X, 1050 + dive(tau) * 60]);
    p2.push([X, 1195 - hit(tau) * 62]);
  }
  x.save(); x.strokeStyle = rgba(AMBER, 0.2); x.lineWidth = 2; x.setLineDash([8, 8]);
  x.beginPath(); x.moveTo(80, 1050); x.lineTo(1000, 1050); x.moveTo(80, 1195); x.lineTo(1000, 1195); x.stroke(); x.restore();
  glow(p1, col, 5); glow(p2, col, 5);
  const last1 = p1[p1.length - 1], last2 = p2[p2.length - 1];
  if (last1) { x.save(); x.fillStyle = WHITE; x.shadowColor = col; x.shadowBlur = 20; x.beginPath(); x.arc(...last1, 9, 0, Math.PI * 2); x.fill(); x.beginPath(); x.arc(...last2, 9, 0, Math.PI * 2); x.fill(); x.restore(); }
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
function brakeLamp(on, col, a) {   // BRAKE indicator on the scope
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(880, 680);
  x.fillStyle = on ? col : "rgba(255,191,74,0.12)"; x.shadowColor = col; x.shadowBlur = on ? 30 : 0; x.beginPath(); x.arc(0, 0, 26, 0, Math.PI * 2); x.fill();
  x.shadowBlur = 0; x.font = FONT(28); x.fillStyle = on ? col : rgba(AMBER, 0.5); x.textAlign = "right"; x.textBaseline = "middle"; x.fillText("BRAKE", -42, 2); x.restore();
}

function frame(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  const m = model(), L = [];
  let col = AMBER, trCol = AMBER, shake = 0, stand = 0, soft = 0, sp = 420, brakeOn = false, lampA = 1;
  const dv = dive(t);

  if (id === "s1") { lampA = sm(0.5, 0.8, u); }
  if (id === "s2") {
    const La = at("s2", "late", 1, 0.3), Gr = at("s2", "grab", 1, 0.45);
    brakeOn = u > Gr; col = u > Gr ? RED : AMBER; trCol = col;
    L.push(() => tag("SEEN IT LATE", 510, TY, RED, sm(La - 0.1, La + 0.15, u) * (1 - sm(Gr - 0.25, Gr - 0.05, u)), 64));
    L.push(() => tag("FRONT BRAKE ON THE BUMP", 510, TY, RED, sm(Gr - 0.1, Gr + 0.15, u), 46));
  }
  if (id === "s3") {
    const Fo = at("s3", "fork", 1, 0.15), Ki = at("s3", "kicks", 1, 0.6);
    brakeOn = true; col = RED; trCol = RED; sp = 300;
    shake = u > Ki ? Math.exp(-(u - Ki) * 2.2) : 0;
    L.push(() => tag("FORK SQUEEZED DOWN", 510, TY, RED, sm(Fo - 0.1, Fo + 0.15, u) * (1 - sm(Ki - 0.25, Ki - 0.05, u)), 54));
    L.push(() => tag("HARD KICK INTO THE BARS", 510, TY, RED, sm(Ki - 0.1, Ki + 0.15, u), 46));
    L.push(() => stampX(700, 760, sm(Ki + 0.35, Ki + 0.65, u)));
  }
  if (id === "s4" || id === "s5" || id === "s6") { col = GREEN; trCol = GREEN; }
  if (id === "s4") {
    const Sl = at("s4", "slow", 1, 0.4);
    brakeOn = u > Sl; sp = lerp(420, 250, sm(Sl, d, u));
    L.push(() => tag("SLOW DOWN BEFORE IT", 510, TY, GREEN, sm(Sl - 0.1, Sl + 0.15, u), 52));
  }
  if (id === "s5") {
    const Le = at("s5", "let", 1, 0.1), Re = at("s5", "reach", 1, 0.8);
    brakeOn = u < Le; sp = 250; stand = 0.5 * sm(Re - 0.4, Re, u);
    L.push(() => tag("BRAKES OFF", 510, TY, GREEN, sm(Le - 0.1, Le + 0.15, u) * (1 - sm(Re - 0.25, Re - 0.05, u)), 70));
    L.push(() => tag("JUST BEFORE THE BUMP", 510, TY, GREEN, sm(Re - 0.1, Re + 0.15, u), 50));
  }
  if (id === "s6") {
    const Ro = at("s6", "roll", 1, 0.15), So = at("s6", "soft", 1, 0.5), Pe = at("s6", "pegs", 1, 0.85);
    sp = 250; stand = lerp(0.5, 1, sm(0, 0.3, u)); soft = sm(So - 0.2, So + 0.1, u);
    L.push(() => tag("ROLL OVER UPRIGHT", 510, TY, GREEN, sm(Ro - 0.1, Ro + 0.15, u) * (1 - sm(So - 0.25, So - 0.05, u)), 56));
    L.push(() => tag("SOFT ARMS", 510, TY, GREEN, sm(So - 0.1, So + 0.15, u) * (1 - sm(Pe - 0.35, Pe - 0.15, u)), 70));
    L.push(() => tag("WEIGHT ON THE PEGS", 510, TY, GREEN, sm(Pe - 0.3, Pe, u), 54));
    L.push(() => check(780, 790, sm(Pe + 0.15, Pe + 0.45, u)));
  }
  if (id === "s7" || id === "s8") { col = GREEN; trCol = GREEN; stand = 1; soft = 1; }

  scope(t);
  road(t, sp);
  bike(t, col, dv, shake, stand, soft);
  traces(t, trCol);
  brakeLamp(brakeOn, id >= "s4" ? GREEN : RED, lampA);
  L.forEach((fn) => fn());
  void m;

  if (id === "s1") words(["NEVER BRAKE", "ON THE BUMP"], RED, 420, -0.6, 1, 150, Math.max(flash(u, at("s1", "never", 1, 0.45)), flash(u, at("s1", "brakes", 1, 0.85))));
  if (id === "s7") {
    x.save(); x.fillStyle = rgba(BG, 0.9); x.fillRect(0, 0, 1080, 1920); x.restore();
    words(["BRAKE BEFORE."], ORANGE, 660, 0.0, 1, 170, flash(u, at("s7", "before", 1, 0.3)));
    words(["ROLL OVER."], ORANGE, 900, at("s7", "roll", 1, 0.55) - 0.05, 1, 170, flash(u, at("s7", "over", 1, 0.85)));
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
window.__hf.buildReady["speed-bump"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
