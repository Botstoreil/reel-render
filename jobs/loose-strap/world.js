// loose-strap (Apex 79, TikTok, NEVER) - PAPER CUTOUT style: kraft-paper backdrop, the bike in side view cut from flat
// coloured card with paper drop shadows, moving at 12 fps like stop-motion. A bag is strapped on the seat. s2-s3 red: a
// loose strap end flaps down beside the rear wheel, gets pulled into the chain and wraps the sprocket, the wheel stops,
// skid, red X. s4-s6 green: straps cinch tight, the end rolls up and tucks under the strap clear of the wheel, a stopwatch
// "+ few min" and a tug check, tick. Time only from hf-seek.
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
const hash = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

const cv = document.getElementById("world");
const x = cv.getContext("2d");
const RED = "#e8434f", GREEN = "#2fb36b", ORANGE = "#f08a24", WHITE = "#fffaf0", INK = "#2a1d12", KRAFT = "#d8b98a";
const TEAL = "#2f5d6e", BAG = "#4f6f95", STRAP = "#f2c14e", TYRE = "#232323";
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
      x.save(); x.translate(X + ws[i] / 2, Y + (1 - kk) * 30); x.rotate((hash(wi + li * 7) - 0.5) * 0.06); x.scale(0.5 + 0.5 * kk, 0.5 + 0.5 * kk); x.globalAlpha = a * o;
      x.shadowColor = "rgba(0,0,0,0.3)"; x.shadowOffsetX = 5; x.shadowOffsetY = 7;
      x.lineWidth = Math.max(14, px * 0.2); x.strokeStyle = WHITE; x.strokeText(p, 0, 0);
      x.shadowColor = "transparent"; x.fillStyle = flashK > 0.05 ? INK : color; x.fillText(p, 0, 0);
      x.restore();
      X += ws[i] + sp; wi++;
    });
    y += px * 1.06;
  });
  x.restore();
}
const TY = 330;
function tag(txt, X, Y, color, a, px = 56) {   // a paper label held on with two bits of tape
  if (a <= 0) return;
  x.save(); x.font = FONT(px);
  const w = x.measureText(txt).width + 60, h = px * 1.7, s = 0.7 + 0.3 * back(0, 1, a);
  X = cl(X, 80 + w / 2, 925 - w / 2); Y = cl(Y, 300, 1360);
  x.translate(X, Y); x.rotate(-0.025); x.scale(s, s); x.globalAlpha = Math.min(1, a * 1.5);
  x.shadowColor = "rgba(0,0,0,0.28)"; x.shadowOffsetX = 5; x.shadowOffsetY = 8; x.shadowBlur = 3;
  x.fillStyle = WHITE; x.fillRect(-w / 2, -h / 2, w, h); x.shadowColor = "transparent";
  x.fillStyle = color; x.fillRect(-w / 2, -h / 2, 14, h);
  x.fillStyle = "rgba(255,240,190,0.75)"; x.save(); x.translate(-w / 2 + 10, -h / 2); x.rotate(-0.6); x.fillRect(-30, -12, 70, 26); x.restore();
  x.save(); x.translate(w / 2 - 10, -h / 2); x.rotate(0.6); x.fillRect(-40, -12, 70, 26); x.restore();
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = color; x.fillText(txt, 7, 4);
  x.restore();
}

// paper fill: flat colour + drop shadow + a light cut edge
function paper(path, col, edge = true) {
  x.save(); x.shadowColor = "rgba(40,20,0,0.32)"; x.shadowOffsetX = 6; x.shadowOffsetY = 9; x.shadowBlur = 4;
  path(); x.fillStyle = col; x.fill(); x.shadowColor = "transparent";
  if (edge) { x.strokeStyle = "rgba(255,255,255,0.35)"; x.lineWidth = 3; path(); x.stroke(); }
  x.restore();
}
const poly = (pts) => () => { x.beginPath(); pts.forEach(([X, Y], i) => (i ? x.lineTo(X, Y) : x.moveTo(X, Y))); x.closePath(); };
const circ = (X, Y, r) => () => { x.beginPath(); x.arc(X, Y, r, 0, Math.PI * 2); };

// ---------- set ----------
const GY = 1250, RW = [300, 1110], FW = [800, 1110], R = 135, SPR = [300, 1110], SR = 58, FS = [480, 1085], FR = 24;
function backdrop(road) {
  x.fillStyle = KRAFT; x.fillRect(0, 0, 1080, 1920);
  for (let i = 0; i < 260; i++) { x.fillStyle = i % 3 ? "rgba(120,80,30,0.10)" : "rgba(255,255,255,0.14)"; x.fillRect(hash(i) * 1080, hash(i + 99) * 1920, 3 + hash(i + 7) * 16, 2); }
  paper(poly([[0, GY], [1080, GY], [1080, 1500], [0, 1500]]), "#5a5550", false);
  x.fillStyle = WHITE; for (let i = 0; i < 9; i++) { const X = i * 160 - (((road % 160) + 160) % 160); x.fillRect(X, GY + 120, 90, 16); }
  x.font = FONT(26); x.fillStyle = "rgba(42,29,18,0.6)"; x.textAlign = "left"; x.textBaseline = "top";
  x.fillText("CUT-OUT CLASS: CARRYING LUGGAGE", 90, 1440);
}
function wheel(c, ang) {
  paper(circ(c[0], c[1], R), TYRE, false);
  paper(circ(c[0], c[1], R - 34), "#8d8d8d", false);
  x.save(); x.translate(...c); x.rotate(ang); x.fillStyle = "#3a3a3a";
  for (let i = 0; i < 5; i++) { x.save(); x.rotate((i / 5) * Math.PI * 2); x.fillRect(-7, 0, 14, R - 38); x.restore(); }
  x.fillStyle = "#c9c9c9"; x.beginPath(); x.arc(0, 0, 18, 0, Math.PI * 2); x.fill(); x.restore();
}
function sprocket(ang, col) {
  x.save(); x.translate(...SPR); x.rotate(ang); x.fillStyle = col;
  x.beginPath(); for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2, r = i % 2 ? SR : SR + 9; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fill();
  x.fillStyle = "#555"; x.beginPath(); x.arc(0, 0, 20, 0, Math.PI * 2); x.fill(); x.restore();
  // chain: top and bottom runs + front sprocket
  x.save(); x.strokeStyle = "#6f6f6f"; x.lineWidth = 9; x.setLineDash([10, 5]);
  x.beginPath(); x.moveTo(SPR[0], SPR[1] - SR - 4); x.lineTo(FS[0], FS[1] - FR - 4); x.moveTo(SPR[0], SPR[1] + SR + 4); x.lineTo(FS[0], FS[1] + FR + 4); x.stroke();
  x.setLineDash([]); x.fillStyle = "#777"; x.beginPath(); x.arc(FS[0], FS[1], FR + 4, 0, Math.PI * 2); x.fill(); x.restore();
}
function bikeBody(squeeze) {
  paper(poly([[300, 1098], [480, 1072], [480, 1100], [300, 1124]]), "#3d3d3d");                     // swingarm
  paper(() => rr(450, 930, 170, 150, 18), "#4a4a4a");                                               // engine
  paper(poly([[790, 1110], [805, 1105], [742, 830], [726, 836]]), "#9a9a9a");                       // fork
  paper(poly([[150, 850], [235, 845], [250, 905], [175, 895]]), TEAL);                              // tail
  x.fillStyle = RED; x.fillRect(146, 858, 16, 26);                                                   // tail light
  paper(poly([[430, 905], [560, 815], [705, 815], [735, 905]]), TEAL);                              // tank + frame
  paper(poly([[205, 862], [450, 862], [470, 895], [215, 895]]), "#1c1c1c");                         // seat
  paper(poly([[715, 832], [700, 785], [770, 772], [774, 786], [716, 795], [728, 830]]), "#1c1c1c"); // bars
  paper(circ(772, 880, 26), "#fff3b0");                                                              // headlight
  // bag on the back of the seat (squeezed a little when the straps are tight)
  const top = 735 + squeeze * 14;
  paper(() => rr(212, top, 226, 862 - top, 20), BAG);
  x.strokeStyle = "rgba(255,255,255,0.35)"; x.lineWidth = 4; x.beginPath(); x.moveTo(225, top + 40); x.lineTo(425, top + 40); x.stroke();
}
function straps(squeeze, col) {
  const top = 735 + squeeze * 14;
  for (const X of [262, 382]) paper(() => rr(X, top - 8, 24, 912 - top, 4), col);
  paper(() => rr(374, 860, 40, 30, 5), "#b0b0b0");    // buckle on the right strap
}
// the loose end: hangs from the buckle, flaps backwards in the wind; pull>0 wraps it round the sprocket; tuck>0 rolls it up
function looseEnd(tq, len, amp, pull, tuck, col, a = 1) {
  if (a <= 0) return;
  const A = [394, 888], N = 14, pts = [A];
  if (pull > 0) {
    const T = [SPR[0] + 40, SPR[1] - SR - 6];
    for (let i = 1; i <= 8; i++) pts.push([lerp(A[0], T[0], i / 8), lerp(A[1], T[1], i / 8)]);
    const span = pull * Math.PI * 1.7;
    for (let i = 1; i <= 16; i++) { const an = -Math.PI / 2 + 0.6 + (i / 16) * span; pts.push([SPR[0] + Math.cos(an) * (SR + 8), SPR[1] + Math.sin(an) * (SR + 8)]); }
  } else {
    const L = len * (1 - 0.85 * tuck), seg = L / N;
    let P = A;
    for (let i = 1; i <= N; i++) {
      const k = i / N, an = Math.PI / 2 + 0.45 * k + amp * Math.sin(tq * 11 - i * 0.7) * k;
      const tucked = [A[0] - 6, A[1] - 120 * k * tuck];
      const nx = P[0] + Math.cos(an) * seg, ny = P[1] + Math.sin(an) * seg;
      P = [lerp(nx, tucked[0], tuck), lerp(ny, tucked[1], tuck)]; pts.push(P);
    }
  }
  x.save(); x.globalAlpha = a; x.lineCap = "round"; x.lineJoin = "round";
  x.shadowColor = "rgba(40,20,0,0.32)"; x.shadowOffsetX = 5; x.shadowOffsetY = 7; x.shadowBlur = 3;
  x.strokeStyle = col; x.lineWidth = 30; x.beginPath(); pts.forEach(([X, Y], i) => (i ? x.lineTo(X, Y) : x.moveTo(X, Y))); x.stroke();
  x.shadowColor = "transparent"; x.strokeStyle = STRAP; x.lineWidth = 18; x.stroke(); x.restore();
}
function skid(a, len) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.fillStyle = "#151515"; x.fillRect(RW[0] - len, GY - 10, len, 14);
  x.fillStyle = WHITE; for (let i = 0; i < 6; i++) { const r = 18 + hash(i) * 22; x.globalAlpha = a * 0.8; x.beginPath(); x.arc(RW[0] - 60 - i * 45, GY - 30 - hash(i + 3) * 50, r, 0, Math.PI * 2); x.fill(); }
  x.restore();
}
function stampX(X, Y, a) {
  if (a <= 0) return;
  x.save(); x.translate(X, Y); const s = 1.6 - 0.6 * back(0, 1, a); x.scale(s, s); x.globalAlpha = cl(a * 1.3);
  x.shadowColor = "rgba(0,0,0,0.3)"; x.shadowOffsetX = 6; x.shadowOffsetY = 8;
  x.strokeStyle = RED; x.lineWidth = 30; x.lineCap = "round";
  x.beginPath(); x.moveTo(-80, -80); x.lineTo(80, 80); x.moveTo(80, -80); x.lineTo(-80, 80); x.stroke(); x.restore();
}
function check(X, Y, a) {
  if (a <= 0) return;
  x.save(); x.translate(X, Y); const s = 0.6 + 0.4 * back(0, 1, a); x.scale(s, s); x.globalAlpha = cl(a * 1.3);
  x.shadowColor = "rgba(0,0,0,0.3)"; x.shadowOffsetX = 6; x.shadowOffsetY = 8;
  x.strokeStyle = GREEN; x.lineWidth = 30; x.lineCap = "round"; x.lineJoin = "round";
  x.beginPath(); x.moveTo(-70, 0); x.lineTo(-20, 50); x.lineTo(80, -60); x.stroke(); x.restore();
}
function ring(X, Y, r, col, a) {   // highlight circle around a part
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.strokeStyle = col; x.lineWidth = 10; x.setLineDash([22, 12]);
  x.beginPath(); x.arc(X, Y, r * (0.9 + 0.1 * back(0, 1, a)), 0, Math.PI * 2); x.stroke(); x.restore();
}
function arrowUp(X, Y, a, col) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.fillStyle = col; x.translate(X, Y);
  x.beginPath(); x.moveTo(0, -40); x.lineTo(26, -6); x.lineTo(9, -6); x.lineTo(9, 30); x.lineTo(-9, 30); x.lineTo(-9, -6); x.lineTo(-26, -6); x.closePath(); x.fill(); x.restore();
}
function stopwatch(X, Y, a, k) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(X, Y); x.scale(0.7 + 0.3 * back(0, 1, a), 0.7 + 0.3 * back(0, 1, a));
  paper(circ(0, 0, 80), WHITE); x.fillStyle = INK; x.fillRect(-14, -104, 28, 22);
  x.strokeStyle = GREEN; x.lineWidth = 14; x.beginPath(); x.arc(0, 0, 60, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 1.6); x.stroke();
  x.font = FONT(30); x.fillStyle = INK; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("+ MIN", 0, 4); x.restore();
}
function hand(X, Y, a) {   // a cut-out hand tugging the strap
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(X, Y);
  paper(() => rr(-10, -150, 60, 150, 26), "#e8b48c");
  paper(() => rr(-40, -40, 80, 70, 26), "#e8b48c");
  x.restore();
}

function frame(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  const tq = Math.floor(t * 12) / 12, j = (hash(Math.floor(t * 12)) - 0.5) * 3;
  const L = [];
  let speed = 1, locked = -1, len = 230, amp = 0.55, pull = 0, tuck = 0, squeeze = 0, endCol = RED, strapCol = STRAP, skA = 0, skL = 0, tilt = 0, endA = 1;

  if (id === "s1") { endCol = RED; }
  if (id === "s2") {
    const Fi = at("s2", "fine", 1, 0.3), Lo = at("s2", "loose", 1, 0.55), Fl = at("s2", "flaps", 1, 0.75);
    L.push(() => tag("BAG LOOKS FINE", 510, TY, INK, sm(Fi - 0.1, Fi + 0.15, u) * (1 - sm(Lo - 0.25, Lo - 0.05, u)), 60));
    L.push(() => tag("LOOSE END", 510, TY, RED, sm(Lo - 0.1, Lo + 0.15, u) * (1 - sm(Fl - 0.25, Fl - 0.05, u)), 68));
    L.push(() => tag("FLAPPING BY THE WHEEL", 510, TY, RED, sm(Fl - 0.1, Fl + 0.15, u), 50));
    L.push(() => ring(380, 1010, 130, RED, sm(Lo - 0.1, Lo + 0.2, u)));
    amp = lerp(0.4, 0.75, sm(Fl - 0.2, Fl + 0.2, u));
  }
  if (id === "s3") {
    const Pu = at("s3", "pulled", 1, 0.2), Ch = at("s3", "chain", 1, 0.45), Lk = at("s3", "locks", 1, 0.85);
    pull = sm(Pu - 0.1, Ch + 0.3, u);
    if (u > Lk) locked = 1;
    speed = u > Lk ? 0 : 1;
    skA = sm(Lk, Lk + 0.1, u); skL = 260 * sm(Lk, Lk + 0.6, u); tilt = 0.03 * sm(Lk, Lk + 0.3, u);
    L.push(() => tag("PULLED INTO THE CHAIN", 510, TY, RED, sm(Pu - 0.1, Pu + 0.15, u) * (1 - sm(Lk - 0.25, Lk - 0.05, u)), 50));
    L.push(() => tag("REAR WHEEL LOCKS", 510, TY, RED, sm(Lk - 0.1, Lk + 0.15, u), 56));
    L.push(() => ring(SPR[0], SPR[1], 100, RED, sm(Ch - 0.1, Ch + 0.2, u)));
    L.push(() => stampX(560, 620, sm(Lk + 0.15, Lk + 0.45, u)));
  }
  if (id === "s4" || id === "s5" || id === "s6") { endCol = GREEN; }
  if (id === "s4") {
    const Pu = at("s4", "pull", 1, 0.35), Ti = at("s4", "tight", 1, 0.6);
    squeeze = sm(Pu, Ti + 0.2, u); strapCol = u > Ti ? "#7ed99c" : STRAP;
    L.push(() => tag("PULL EVERY STRAP TIGHT", 510, TY, GREEN, sm(Pu - 0.1, Pu + 0.15, u), 50));
    L.push(() => { const k = sm(Pu, Ti + 0.2, u) * (1 - sm(Ti + 0.4, Ti + 0.7, u)); arrowUp(274, 700 - 30 * k, k, GREEN); arrowUp(394, 700 - 30 * k, k, GREEN); });
  }
  if (id === "s5") {
    const Ti = at("s5", "tie", 1, 0.1), Tu = at("s5", "tuck", 1, 0.25), Fa = at("s5", "far", 1, 0.6);
    squeeze = 1; strapCol = "#7ed99c"; tuck = sm(Ti, Tu + 0.5, u); amp = 0.5 * (1 - tuck);
    L.push(() => tag("TIE OR TUCK THE ENDS", 510, TY, GREEN, sm(Ti - 0.1, Ti + 0.15, u) * (1 - sm(Fa - 0.25, Fa - 0.05, u)), 52));
    L.push(() => tag("CLEAR OF WHEEL + CHAIN", 510, TY, GREEN, sm(Fa - 0.1, Fa + 0.15, u), 48));
    L.push(() => ring(SPR[0], SPR[1], 100, GREEN, sm(Fa - 0.1, Fa + 0.2, u)));
    L.push(() => ring(392, 820, 80, GREEN, sm(Tu, Tu + 0.3, u) * (1 - sm(Fa - 0.2, Fa, u))));
  }
  if (id === "s6") {
    const Fe = at("s6", "few", 1, 0.25), St = at("s6", "stop", 1, 0.5), Ch = at("s6", "check", 1, 0.75);
    squeeze = 1; strapCol = "#7ed99c"; tuck = 1;
    speed = 1 - sm(St - 0.2, St + 0.3, u);
    L.push(() => tag("AFTER A FEW MINUTES", 510, TY, GREEN, sm(Fe - 0.25, Fe, u) * (1 - sm(Ch - 0.25, Ch - 0.05, u)), 52));
    L.push(() => tag("CHECK AGAIN", 510, TY, GREEN, sm(Ch - 0.1, Ch + 0.15, u), 68));
    L.push(() => stopwatch(850, 560, sm(Fe - 0.3, Fe, u), sm(Fe, St, u)));
    L.push(() => hand(392 + 4 * Math.sin(u * 30) * sm(Ch, Ch + 0.2, u), 760, sm(Ch - 0.1, Ch + 0.2, u)));
    L.push(() => check(640, 620, sm(Ch + 0.4, Ch + 0.7, u)));
  }
  if (id === "s7" || id === "s8") { squeeze = 1; strapCol = "#7ed99c"; tuck = 1; speed = 0; endCol = GREEN; }

  // motion: road + wheels; on lock, freeze at the lock time
  // s1-s3 riding (frozen once the wheel locks), s4-s5 parked while strapping, s6 riding again until "stop"
  let runT = tq;
  if (locked > 0) runT = S.s3[0] + LEAD + at("s3", "locks", 1, 0.85);
  if (id === "s4" || id === "s5" || id === "s7" || id === "s8") runT = S.s4[0];
  if (id === "s6") runT = S.s4[0] + Math.max(0, Math.min(tq, S.s6[0] + LEAD + at("s6", "stop", 1, 0.5)) - S.s6[0]);
  const road = runT * 520;
  const wAng = road / R;

  backdrop(road);
  skid(skA, skL);
  x.save(); x.translate(j, j * 0.6); x.translate(RW[0], GY); x.rotate(-tilt); x.translate(-RW[0], -GY);
  wheel(RW, wAng); wheel(FW, wAng);
  sprocket(wAng, "#8a8a8a");
  bikeBody(squeeze);
  straps(squeeze, strapCol);
  looseEnd(tq, len, amp, pull, tuck, endCol, endA);
  x.restore();
  L.forEach((fn) => fn());
  void speed;

  if (id === "s1") words(["NEVER LEAVE", "A STRAP LOOSE"], RED, 440, -0.6, 1, 150, Math.max(flash(u, at("s1", "never", 1, 0.5)), flash(u, at("s1", "loose", 1, 0.9))));
  if (id === "s7") {
    x.save(); x.fillStyle = rgba(KRAFT, 0.94); x.fillRect(0, 0, 1080, 1920); x.restore();
    words(["STRAPS", "TIGHT."], ORANGE, 640, 0.0, 1, 190, flash(u, at("s7", "tight", 1, 0.3)));
    words(["ENDS", "TUCKED."], ORANGE, 1020, at("s7", "ends", 1, 0.55) - 0.05, 1, 190, flash(u, at("s7", "tucked", 1, 0.85)));
  }
  if (id === "s8") {
    x.save(); x.fillStyle = rgba(KRAFT, 0.97); x.fillRect(0, 0, 1080, 1920); x.restore();
    const [c1 = "DOWNLOAD", c2 = "APEX"] = BRAND.cta || [];
    words([c1], INK, 720, 0.1, 1, 130);
    words([c2], RED, 920, 0.25, 1, 170);
    if (BRAND.sub) tag(BRAND.sub, 510, 1110, GREEN, sm(0.5, 0.75, u), 50);
  }
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["loose-strap"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
