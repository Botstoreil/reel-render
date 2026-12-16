// slope-park (Apex 75, TikTok, NEVER) - CHALKBOARD style: a physics-lesson board, a hill drawn in chalk, the bike in
// side view with its side stand, a gear dial and a gravity arrow. s2-s3 red: nose downhill in N, the bike rolls forward,
// the stand folds, the bike goes over, red X. s4-s6 green: nose uphill, dial clicks to 1, a lock on the rear wheel, the
// gravity arrow pulls back and nothing moves, the stand stays down, tick. Time only from hf-seek.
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
const RED = "#ff5a5f", GREEN = "#6dff9e", VIOLET = "#c9b6ff", ORANGE = "#ffb13b", WHITE = "#f4f6ef", BOARD = "#1d3a2f", WOOD = "#6b4524", CHALK = "rgba(244,246,239,0.9)";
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
      x.lineWidth = Math.max(12, px * 0.16); x.strokeStyle = BOARD; x.strokeText(p, 0, 0);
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
  x.strokeStyle = color; x.lineWidth = 6; x.setLineDash([14, 6]); rr(-w / 2, -h / 2, w, h, 18); x.stroke(); x.setLineDash([]);
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = color; x.fillText(txt, 0, 3);
  x.restore();
}

// ---------- board ----------
const A = Math.atan2(900 - 1330, 1010 - 70);            // slope angle (uphill to the right)
const OX = 540, OY = 1330 + (540 - 70) * Math.tan(A);   // a point on the slope line under the bike
function board() {
  x.fillStyle = WOOD; x.fillRect(0, 0, 1080, 1920);
  const g = x.createRadialGradient(540, 900, 100, 540, 900, 1100); g.addColorStop(0, "#24483a"); g.addColorStop(1, BOARD);
  x.fillStyle = g; x.fillRect(40, 220, 1000, 1480);
  x.fillStyle = "rgba(255,255,255,0.03)"; for (let i = 0; i < 40; i++) x.fillRect((i * 97) % 1000 + 40, (i * 211) % 1400 + 240, 180, 6);   // old smudges
  // the hill
  x.strokeStyle = CHALK; x.lineWidth = 8; x.lineCap = "round";
  for (const o of [0, 3]) { x.beginPath(); x.moveTo(70, 1330 + o); x.lineTo(1010, 900 + o); x.stroke(); }
  x.strokeStyle = "rgba(244,246,239,0.25)"; x.lineWidth = 4;
  for (let i = 0; i < 26; i++) { const X = 90 + i * 36, Y = 1330 + (X - 70) * Math.tan(A); x.beginPath(); x.moveTo(X, Y + 8); x.lineTo(X - 26, Y + 40); x.stroke(); }
  x.font = FONT(30); x.fillStyle = "rgba(244,246,239,0.55)"; x.textAlign = "left"; x.textBaseline = "top";
  x.fillText("UPHILL  >", 760, 1000); x.fillText("<  DOWNHILL", 90, 1400);
  x.fillText("LESSON: PARKING ON A SLOPE", 90, 1560);
}
function chalkLine(pts, col, w = 7) {
  x.strokeStyle = col; x.lineWidth = w; x.lineCap = "round"; x.lineJoin = "round";
  for (const o of [0, 2]) { x.beginPath(); pts.forEach(([X, Y], i) => (i ? x.lineTo(X + o, Y + o) : x.moveTo(X + o, Y + o))); x.stroke(); }
}
// bike in the slope frame: f = +1 faces uphill (right), -1 faces downhill. s = distance along slope. stand 0 down .. 1 folded.
function bike(s, f, col, stand, fall, lock) {
  x.save(); x.translate(OX, OY); x.rotate(A); x.translate(s, 0);
  // fall: pivot on the ground, bike squashes flat (lying on its side) and tips
  x.rotate(-0.15 * fall * f); x.scale(1, 1 - 0.62 * fall);
  x.scale(f * 1.3, 1.3);   // round 2: bike read as a stick chair at 1.0; bigger + filled body
  const R = 70;
  x.fillStyle = rgba(col.length === 7 ? col : WHITE, 0.28);
  x.beginPath(); x.moveTo(-30, -230); x.lineTo(30, -280); x.lineTo(95, -255); x.lineTo(80, -225); x.lineTo(-30, -225); x.closePath(); x.fill();    // tank
  x.beginPath(); x.moveTo(-40, -230); x.lineTo(-180, -235); x.lineTo(-210, -215); x.lineTo(-40, -215); x.closePath(); x.fill();                    // seat
  x.fillRect(-40, -200, 110, 80);                                                                                                                  // engine
  chalkLine([[-40, -200], [70, -200], [70, -120], [-40, -120], [-40, -200]], col, 5);
  for (const wx of [-150, 150]) { x.strokeStyle = col; x.lineWidth = 8; x.beginPath(); x.arc(wx, -R, R, 0, Math.PI * 2); x.stroke(); x.lineWidth = 4; x.beginPath(); x.arc(wx, -R, 14, 0, Math.PI * 2); x.stroke(); }
  chalkLine([[-150, -R], [-20, -150], [100, -220]], col);                     // swingarm + frame
  chalkLine([[-20, -150], [-40, -230], [100, -220]], col);
  chalkLine([[150, -R], [95, -250]], col);                                    // forks
  chalkLine([[95, -250], [70, -285], [130, -300]], col);                      // bars
  chalkLine([[-30, -230], [30, -280], [95, -255], [80, -225], [-30, -225]], col); // tank
  chalkLine([[-40, -230], [-180, -235], [-210, -215], [-40, -215]], col);    // seat + tail
  x.fillStyle = col; x.beginPath(); x.arc(135, -230, 14, 0, Math.PI * 2); x.fill();   // headlight = the nose
  // side stand, hinged at (-10,-120): down = to the ground pointing back, folded = up along the frame
  x.save(); x.translate(-10, -120); x.rotate(lerp(0.55, 1.45, stand)); chalkLine([[0, 0], [0, 140]], stand > 0.5 ? RED : ORANGE, 9); x.restore();
  if (lock > 0) {   // lock on the rear wheel
    x.save(); x.translate(-150, -R); x.scale(f, 1); x.globalAlpha = lock; x.strokeStyle = GREEN; x.lineWidth = 8;
    x.beginPath(); x.arc(0, -22, 20, Math.PI, 0); x.stroke(); x.fillStyle = GREEN; rr(-30, -22, 60, 46, 8); x.fill(); x.restore();
  }
  x.restore();
}
function gearDial(g, col, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(850, 560);
  x.strokeStyle = col; x.lineWidth = 8; x.beginPath(); x.arc(0, 0, 80, 0, Math.PI * 2); x.stroke();
  x.font = FONT(26); x.fillStyle = WHITE; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("GEAR", 0, -110);
  x.font = FONT(100); x.fillStyle = col; x.fillText(g, 0, 6); x.restore();
}
function gravity(a, dir, col) {   // dir -1: pull to downhill along the slope
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(OX, OY); x.rotate(A); x.translate(0, -480);
  chalkLine([[0, 0], [dir * 200, 0]], col, 10);
  x.fillStyle = col; x.beginPath(); x.moveTo(dir * 240, 0); x.lineTo(dir * 195, -26); x.lineTo(dir * 195, 26); x.closePath(); x.fill();
  x.restore();
}
function stampX(X, Y, a) {
  if (a <= 0) return;
  x.save(); x.translate(X, Y); const s = 1.6 - 0.6 * back(0, 1, a); x.scale(s, s); x.globalAlpha = cl(a * 1.3);
  x.strokeStyle = RED; x.lineWidth = 26; x.lineCap = "round";
  x.beginPath(); x.moveTo(-80, -80); x.lineTo(80, 80); x.moveTo(80, -80); x.lineTo(-80, 80); x.stroke(); x.restore();
}
function check(X, Y, a) {
  if (a <= 0) return;
  x.save(); x.translate(X, Y); const s = 0.6 + 0.4 * back(0, 1, a); x.scale(s, s); x.globalAlpha = cl(a * 1.3);
  x.strokeStyle = GREEN; x.lineWidth = 26; x.lineCap = "round"; x.lineJoin = "round";
  x.beginPath(); x.moveTo(-70, 0); x.lineTo(-20, 50); x.lineTo(80, -60); x.stroke(); x.restore();
}
function dust(a, s) {
  if (a <= 0) return;
  x.save(); x.translate(OX, OY); x.rotate(A); x.translate(s, 0); x.globalAlpha = a * 0.6; x.fillStyle = WHITE;
  for (let i = 0; i < 9; i++) { x.beginPath(); x.arc(-220 + i * 55, -10 - (i % 3) * 18, 14 + (i % 4) * 6, 0, Math.PI * 2); x.fill(); }
  x.restore();
}

function frame(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  let s = 0, f = -1, col = RED, stand = 0, fall = 0, lock = 0, gear = "N", gA = 0, grA = 0, grC = RED, dustA = 0;
  const L = [];

  if (id === "s1") { gA = 0; }
  if (id === "s2") {
    const No = at("s2", "nose", 1, 0.15), Ne = at("s2", "neutral", 1, 0.5), Si = at("s2", "side", 1, 0.8);
    gA = 1;
    L.push(() => tag("NOSE DOWNHILL", 510, TY, RED, sm(No - 0.1, No + 0.15, u) * (1 - sm(Ne - 0.25, Ne - 0.05, u)), 60));
    L.push(() => tag("NEUTRAL", 510, TY, RED, sm(Ne - 0.1, Ne + 0.15, u) * (1 - sm(Si - 0.25, Si - 0.05, u)), 70));
    L.push(() => tag("SIDE STAND", 510, TY, ORANGE, sm(Si - 0.1, Si + 0.15, u), 66));
  }
  if (id === "s3") {
    const Ro = at("s3", "rolls", 1, 0.15), Fo = at("s3", "folds", 1, 0.5), Fa = at("s3", "falls", 1, 0.8);
    gA = 1; grA = sm(Ro - 0.3, Ro, u);
    s = -120 * sm(Ro - 0.1, Fa, u); stand = sm(Fo - 0.3, Fo + 0.1, u); fall = sm(Fa - 0.3, Fa + 0.2, u); dustA = sm(Fa, Fa + 0.2, u) * (1 - sm(Fa + 0.6, Fa + 1.2, u));
    L.push(() => tag("ROLLS FORWARD", 510, TY, RED, sm(Ro - 0.1, Ro + 0.15, u) * (1 - sm(Fo - 0.25, Fo - 0.05, u)), 60));
    L.push(() => tag("STAND FOLDS", 510, TY, RED, sm(Fo - 0.1, Fo + 0.15, u) * (1 - sm(Fa - 0.25, Fa - 0.05, u)), 64));
    L.push(() => tag("BIKE FALLS OVER", 510, TY, RED, sm(Fa - 0.1, Fa + 0.15, u), 58));
    L.push(() => stampX(OX - 120 * Math.cos(A), OY - 120 * Math.sin(A) - 200, sm(Fa + 0.1, Fa + 0.4, u)));
  }
  if (id === "s4" || id === "s5" || id === "s6") { col = GREEN; f = 1; grC = VIOLET; }
  if (id === "s4") {
    const Fr = at("s4", "front", 1, 0.5), Up = at("s4", "uphill", 1, 0.85);
    gA = 1;
    L.push(() => tag("FRONT WHEEL", 510, TY, GREEN, sm(Fr - 0.1, Fr + 0.15, u) * (1 - sm(Up - 0.25, Up - 0.05, u)), 64));
    L.push(() => tag("FACING UPHILL", 510, TY, GREEN, sm(Up - 0.1, Up + 0.15, u), 62));
  }
  if (id === "s5") {
    const Fi = at("s5", "first", 1, 0.2), Ro = at("s5", "roll", 1, 0.8);
    gA = 1; gear = u > Fi ? "1" : "N"; lock = sm(Fi, Fi + 0.3, u); grA = sm(Ro - 0.4, Ro, u);
    L.push(() => tag("FIRST GEAR", 510, TY, GREEN, sm(Fi - 0.1, Fi + 0.15, u) * (1 - sm(Ro - 0.35, Ro - 0.15, u)), 66));
    L.push(() => tag("CAN'T ROLL BACK", 510, TY, GREEN, sm(Ro - 0.3, Ro, u), 58));
  }
  if (id === "s6") {
    const Ca = at("s6", "can't", 1, 0.4), Sd = at("s6", "stays", 1, 0.8);
    gA = 1; gear = "1"; lock = 1; grA = 1 - sm(d - 0.5, d, u);
    s = 4 * Math.sin(u * 30) * (1 - sm(0, 0.6, u));      // a tiny nudge back, then held
    L.push(() => tag("IN GEAR = HELD", 510, TY, GREEN, sm(-0.1, 0.15, u) * (1 - sm(Sd - 0.25, Sd - 0.05, u)), 60));
    L.push(() => tag("STAND STAYS DOWN", 510, TY, GREEN, sm(Sd - 0.1, Sd + 0.15, u), 56));
    L.push(() => check(820, 640 + 0, 0));
    L.push(() => check(OX + 60, OY - 520, sm(Sd + 0.2, Sd + 0.5, u)));
    void Ca;
  }
  if (id === "s7" || id === "s8") { col = GREEN; f = 1; gear = "1"; lock = 1; gA = 1; }

  board();
  gravity(grA, -1, grC);
  bike(s, f, col, stand, fall, lock);
  dust(dustA, s);
  gearDial(gear, gear === "1" ? GREEN : RED, gA);
  L.forEach((fn) => fn());

  if (id === "s1") words(["NEVER PARK", "NOSE DOWNHILL"], RED, 420, -0.6, 1, 150, Math.max(flash(u, at("s1", "never", 1, 0.4)), flash(u, at("s1", "downhill", 1, 0.85))));
  if (id === "s7") {
    x.save(); x.fillStyle = rgba(BOARD, 0.9); x.fillRect(0, 0, 1080, 1920); x.restore();
    words(["NOSE UP."], ORANGE, 660, 0.0, 1, 170, flash(u, at("s7", "up", 1, 0.3)));
    words(["FIRST GEAR."], ORANGE, 900, at("s7", "first", 1, 0.55) - 0.05, 1, 160, flash(u, at("s7", "gear", 1, 0.8)));
  }
  if (id === "s8") {
    x.save(); x.fillStyle = rgba(BOARD, 0.95); x.fillRect(0, 0, 1080, 1920); x.restore();
    const [c1 = "DOWNLOAD", c2 = "APEX"] = BRAND.cta || [];
    words([c1], WHITE, 720, 0.1, 1, 130);
    words([c2], RED, 920, 0.25, 1, 170);
    if (BRAND.sub) tag(BRAND.sub, 510, 1110, GREEN, sm(0.5, 0.75, u), 50);
  }
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["slope-park"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
