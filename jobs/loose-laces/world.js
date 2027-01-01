// loose-laces (Apex 99, TikTok) - NEON FLAT-VECTOR close-up, side view: a rider's sneaker on the foot peg, the gear lever
// above the toe. s1-s3 red: a loose lace loop hangs under the shoe, flaps while riding, wraps round the peg; at the stop
// the foot goes down, the lace snaps taut, the foot is held and the whole bike tips, red X. s4-s6 green: the loop pulls
// tight, the ends tuck into the shoe, the sneaker grows into an ankle boot, the foot goes down to the road freely, tick.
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
const sceneOf = (t) => { let id = IDS[0]; for (const k of IDS) if (t >= S[k][0]) id = k; return { id, u: t - S[id][0] - LEAD, d: S[id][1] }; };

const cv = document.getElementById("world");
const x = cv.getContext("2d");
const VIOLET = "#b98cff", RED = "#ff4d4d", GREEN = "#62ff9a", ORANGE = "#ffb13b", WHITE = "#f4f7fa", CYAN = "#5ee7ff", BG = "#140d26";
const LACE = "#f4f7fa";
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
  X = cl(X, 80 + w / 2, 925 - w / 2); Y = cl(Y, 290, 1200);
  x.translate(X, Y); x.scale(s, s); x.globalAlpha = Math.min(1, a * 1.5);
  x.fillStyle = "rgba(20,13,38,0.94)"; rr(-w / 2, -h / 2, w, h, 8); x.fill();
  x.shadowColor = color; x.shadowBlur = 16; x.strokeStyle = color; x.lineWidth = 5; rr(-w / 2, -h / 2, w, h, 8); x.stroke();
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = color; x.fillText(txt, 0, 3);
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
function ring(X, Y, r, col, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.strokeStyle = col; x.shadowColor = col; x.shadowBlur = 20; x.lineWidth = 8;
  x.beginPath(); x.arc(X, Y, r * (0.8 + 0.2 * back(0, 1, a)), 0, Math.PI * 2); x.stroke(); x.restore();
}

// ---------- set: road below, bike parts, the foot ----------
const GY = 1180;                       // road line (the caption pill sits at ~1240-1340)
const PEG = [520, 905], LEVP = [585, 820], LEVT = [745, 812];   // peg centre, gear lever pivot and toe knob
function road(t, speed, col) {
  const g = x.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, "#0b0820"); g.addColorStop(0.55, "#24124a"); g.addColorStop(1, "#120a22");
  x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
  x.fillStyle = "#1a1030"; x.fillRect(0, GY, 1080, 740);
  x.save(); x.strokeStyle = rgba(col, 0.55); x.lineWidth = 5; x.shadowColor = col; x.shadowBlur = 10; x.beginPath(); x.moveTo(0, GY); x.lineTo(1080, GY); x.stroke(); x.restore();
  x.save(); x.strokeStyle = "rgba(255,255,255,0.25)"; x.lineWidth = 8;
  const off = (t * speed * 900) % 240;
  for (let i = -1; i < 6; i++) { const X = 1080 - (i * 240 + off); x.beginPath(); x.moveTo(X, GY + 60); x.lineTo(X - 110, GY + 60); x.stroke(); }
  x.restore();
}
function bikeParts(col, t, riding) {
  x.save(); x.lineCap = "round"; x.lineJoin = "round"; x.strokeStyle = col; x.shadowColor = col; x.shadowBlur = 12; x.lineWidth = 8;
  // frame rail + engine case edge behind the foot
  x.fillStyle = "#2b1a49"; rr(560, 930, 480, 150, 30); x.fill(); x.stroke();
  x.strokeStyle = rgba(WHITE, 0.2); x.lineWidth = 3; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(600, 960 + i * 30); x.lineTo(1010, 960 + i * 30); x.stroke(); }
  x.strokeStyle = col; x.lineWidth = 8;
  // rear wheel edge at the left, spinning spokes
  x.fillStyle = "#0c0818"; x.beginPath(); x.arc(40, 1010, 170, 0, Math.PI * 2); x.fill(); x.stroke();
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + t * riding * 9; x.beginPath(); x.moveTo(40, 1010); x.lineTo(40 + Math.cos(a) * 150, 1010 + Math.sin(a) * 150); x.stroke(); }
  // peg bracket + peg (seen end-on, knurled)
  x.beginPath(); x.moveTo(PEG[0] + 40, PEG[1]); x.lineTo(640, 960); x.stroke();
  x.fillStyle = "#3a2463"; rr(PEG[0] - 62, PEG[1] - 20, 124, 40, 18); x.fill(); x.stroke();
  x.strokeStyle = rgba(WHITE, 0.35); x.lineWidth = 3; for (let i = -3; i <= 3; i++) { x.beginPath(); x.moveTo(PEG[0] + i * 16, PEG[1] - 14); x.lineTo(PEG[0] + i * 16, PEG[1] + 14); x.stroke(); }
  x.restore();
}
function lever(col) {
  x.save(); x.lineCap = "round"; x.strokeStyle = col; x.shadowColor = col; x.shadowBlur = 12; x.lineWidth = 12;
  x.beginPath(); x.moveTo(...LEVP); x.lineTo(...LEVT); x.stroke();
  x.lineWidth = 8; x.fillStyle = "#3a2463"; rr(LEVT[0] - 10, LEVT[1] - 8, 56, 26, 12); x.fill(); x.stroke();
  x.fillStyle = col; x.beginPath(); x.arc(...LEVP, 12, 0, Math.PI * 2); x.fill();
  x.restore();
}
// foot in local coords: sole on the peg top at y = 0, heel at x = -130, toe at x = +200. boot = 0 sneaker .. 1 ankle boot
function foot(col, boot, tilt, dx, dy) {
  x.save(); x.translate(PEG[0] + dx, PEG[1] - 20 + dy); x.rotate(tilt);
  x.lineJoin = "round"; x.lineCap = "round";
  // leg / trouser going up out of frame
  x.fillStyle = "#2a2f4a"; x.strokeStyle = rgba(WHITE, 0.25); x.lineWidth = 4;
  x.beginPath(); x.moveTo(-120, -150); x.lineTo(-10, -150); x.lineTo(-60, -900); x.lineTo(-210, -900); x.closePath(); x.fill(); x.stroke();
  // shoe
  const top = lerp(-150, -300, boot);
  x.fillStyle = boot > 0.5 ? "#2a1a16" : "#e8e4f2"; x.strokeStyle = col; x.shadowColor = col; x.shadowBlur = 14; x.lineWidth = 7;
  x.beginPath(); x.moveTo(-135, 0); x.lineTo(190, 0); x.quadraticCurveTo(225, -10, 215, -48); x.quadraticCurveTo(160, -70, 60, -95);
  x.lineTo(-20, top + 10); x.lineTo(-130, top); x.quadraticCurveTo(-150, -70, -135, 0); x.closePath(); x.fill(); x.stroke();
  // sole
  x.fillStyle = boot > 0.5 ? "#111" : "#cfc8e0"; x.shadowBlur = 0; rr(-140, -8, 360, 22, 10); x.fill();
  // eyelets + criss-cross laces along the top
  x.strokeStyle = boot > 0.5 ? "#c9a27a" : "#6a5a9a"; x.lineWidth = 5;
  for (let i = 0; i < 4; i++) { const A = [60 - i * 24, -95 + i * 16 - 10], B = [40 - i * 24, -80 + i * 16 - 30]; x.beginPath(); x.moveTo(...A); x.lineTo(B[0] - 20, B[1] + 14); x.stroke(); }
  x.restore();
}
const footPt = (lx, ly, tilt, dx, dy) => { const c = Math.cos(tilt), s = Math.sin(tilt); return [PEG[0] + dx + lx * c - ly * s, PEG[1] - 20 + dy + lx * s + ly * c]; };
// the loose lace: from the knot at the shoe top, a loop hanging down; wrap = 0 free, 1 wrapped round the peg
function lace(t, col, loose, flap, wrap, tilt, dx, dy, taut) {
  if (loose <= 0.01) return;
  const K = footPt(-10, -70, tilt, dx, dy);
  x.save(); x.strokeStyle = col; x.shadowColor = col; x.shadowBlur = 12; x.lineWidth = 7; x.lineCap = "round";
  const sw = Math.sin(t * 14) * 40 * flap;
  if (taut > 0.01) {   // caught: a straight tight line from the knot to the peg
    x.beginPath(); x.moveTo(...K); x.lineTo(PEG[0] - 30, PEG[1] + 18); x.stroke();
    x.beginPath(); x.arc(PEG[0], PEG[1], 34, 0, Math.PI * 2); x.stroke();
  } else {
    const hang = 170 * loose;
    const tip1 = [lerp(K[0] - 30 + sw, PEG[0] - 20, wrap), lerp(K[1] + hang, PEG[1] + 30, wrap)];
    const tip2 = [lerp(K[0] + 30 + sw * 0.7, PEG[0] + 20, wrap), lerp(K[1] + hang * 0.85, PEG[1] + 30, wrap)];
    x.beginPath(); x.moveTo(...K); x.quadraticCurveTo(K[0] - 70 + sw, K[1] + hang * 0.6, tip1[0], tip1[1]); x.stroke();
    x.beginPath(); x.moveTo(...K); x.quadraticCurveTo(K[0] + 60 + sw * 0.7, K[1] + hang * 0.5, tip2[0], tip2[1]); x.stroke();
    if (wrap > 0.6) { x.globalAlpha = (wrap - 0.6) / 0.4; x.beginPath(); x.ellipse(PEG[0], PEG[1], 70, 30, 0, 0, Math.PI * 2); x.stroke(); }
  }
  x.restore();
}

function frame(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  const L = [];
  let col = VIOLET, laceCol = LACE, loose = 1, flap = 0, wrap = 0, taut = 0, boot = 0, riding = 0, speed = 0;
  let tilt = 0, dx = 0, dy = 0, bikeTilt = 0, roadCol = CYAN;

  if (id === "s1") {
    const Tr = at("s1", "trap", 1, 0.5);
    riding = 0.6; speed = 0.6; flap = 0.5;
    L.push(() => ring(PEG[0] - 20, PEG[1] + 60, 130, RED, sm(Tr - 0.2, Tr + 0.1, u)));
  }
  if (id === "s2") {
    const Wr = at("s2", "wraps", 1, 0.1), Pe = at("s2", "peg", 1, 0.45), Le = at("s2", "lever", 1, 0.75);
    riding = 1; speed = 1; col = RED; laceCol = RED; flap = 1 - sm(Pe - 0.3, Pe + 0.1, u); wrap = sm(Pe - 0.35, Pe + 0.1, u);
    L.push(() => tag("IT FLAPS", 510, TY, RED, sm(Wr - 0.3, Wr, u) * (1 - sm(Pe - 0.35, Pe - 0.15, u)), 70));
    L.push(() => tag("WRAPS THE PEG", 510, TY, RED, sm(Pe - 0.15, Pe + 0.1, u) * (1 - sm(Le - 0.3, Le - 0.1, u)), 66));
    L.push(() => tag("OR THE GEAR LEVER", 510, TY, RED, sm(Le - 0.15, Le + 0.1, u), 58));
    L.push(() => ring(LEVT[0], LEVT[1], 70, RED, sm(Le - 0.1, Le + 0.2, u)));
  }
  if (id === "s3") {
    const St = at("s3", "stop", 1, 0.1), Fo = at("s3", "foot", 1, 0.4), Ti = at("s3", "tips", 1, 0.8);
    col = RED; laceCol = RED; wrap = 1;
    riding = 1 - sm(0, St + 0.3, u); speed = riding;
    const go = sm(Fo - 0.2, Fo + 0.15, u);                      // the foot tries to go down ...
    const held = sm(Fo + 0.1, Fo + 0.3, u);                      // ... and the lace snaps taut
    dx = -40 * go; dy = 90 * go - 30 * held; tilt = -0.15 * go; taut = held;
    bikeTilt = -0.32 * sm(Ti - 0.3, Ti + 0.3, u);
    L.push(() => tag("FOOT DOWN...", 510, TY, RED, sm(Fo - 0.3, Fo - 0.1, u) * (1 - sm(Fo + 0.15, Fo + 0.3, u)), 70));
    L.push(() => tag("IT'S STUCK", 510, TY, RED, sm(Fo + 0.2, Fo + 0.4, u) * (1 - sm(Ti - 0.2, Ti, u)), 76));
    L.push(() => tag("THE BIKE TIPS", 510, TY, RED, sm(Ti - 0.15, Ti + 0.1, u), 70));
    L.push(() => stampX(820, 700, sm(Ti + 0.3, Ti + 0.6, u)));
  }
  if (id >= "s4") { col = GREEN; laceCol = GREEN; roadCol = GREEN; }
  if (id === "s4") {
    const Ti = at("s4", "tight", 1, 0.35), Tu = at("s4", "tuck", 1, 0.6);
    loose = lerp(1, 0.35, sm(Ti - 0.2, Ti + 0.3, u)) * (1 - sm(Tu, Tu + 0.6, u));
    L.push(() => tag("TIE THEM TIGHT", 510, TY, GREEN, sm(Ti - 0.15, Ti + 0.1, u) * (1 - sm(Tu - 0.25, Tu - 0.05, u)), 66));
    L.push(() => tag("TUCK THE ENDS IN", 510, TY, GREEN, sm(Tu - 0.15, Tu + 0.1, u), 62));
    L.push(() => ring(...footPt(-10, -80, 0, 0, 0), 80, GREEN, sm(Tu + 0.3, Tu + 0.6, u)));
  }
  if (id === "s5") {
    const Bo = at("s5", "boots", 1, 0.3), An = at("s5", "ankles", 1, 0.8);
    loose = 0; boot = sm(Bo - 0.1, Bo + 0.4, u);
    L.push(() => tag("BOOTS", 510, TY, GREEN, sm(Bo - 0.15, Bo + 0.1, u) * (1 - sm(An - 0.3, An - 0.1, u)), 76));
    L.push(() => tag("OVER THE ANKLE", 510, TY, GREEN, sm(An - 0.2, An + 0.05, u), 64));
    L.push(() => ring(...footPt(-80, -240, 0, 0, 0), 90, GREEN, sm(An - 0.1, An + 0.2, u)));
  }
  if (id === "s6") {
    const Ch = at("s6", "check", 1, 0.1), Ev = at("s6", "every", 1, 0.75);
    loose = 0; boot = 1;
    const go = sm(Ch + 0.4, Ev, u); dx = -120 * go; dy = 240 * go; tilt = -0.1 * go;
    L.push(() => tag("CHECK YOUR FEET", 510, TY, GREEN, sm(Ch - 0.15, Ch + 0.1, u) * (1 - sm(Ev - 0.3, Ev - 0.1, u)), 64));
    L.push(() => tag("FOOT DOWN, FREE", 510, TY, GREEN, sm(Ev - 0.2, Ev + 0.05, u), 64));
    L.push(() => check(820, 700, sm(Ev + 0.2, Ev + 0.5, u)));
  }
  if (id === "s7" || id === "s8") { loose = 0; boot = 1; }

  road(t, speed, roadCol);
  x.save(); x.translate(PEG[0], GY); x.rotate(bikeTilt); x.translate(-PEG[0], -GY);
  bikeParts(col, t, riding);
  foot(col, boot, tilt, dx, dy);
  lever(col);
  lace(t, laceCol, loose, flap, wrap, tilt, dx, dy, taut);
  x.restore();
  L.forEach((fn) => fn());
  void d;

  if (id === "s1") words(["A LOOSE LACE CAN", "TRAP YOUR FOOT"], RED, 400, -0.6, 1, 140, Math.max(flash(u, at("s1", "loose", 1, 0.2)), flash(u, at("s1", "trap", 1, 0.5))));
  if (id === "s7") {
    x.save(); x.fillStyle = rgba(BG, 0.92); x.fillRect(0, 0, 1080, 1920); x.restore();
    words(["LACES IN."], ORANGE, 660, 0.0, 1, 170, flash(u, at("s7", "in", 1, 0.3)));
    words(["THEN RIDE."], ORANGE, 900, at("s7", "then", 1, 0.5) - 0.05, 1, 170, flash(u, at("s7", "ride", 1, 0.85)));
  }
  if (id === "s8") {
    x.save(); x.fillStyle = rgba(BG, 0.96); x.fillRect(0, 0, 1080, 1920); x.restore();
    const [c1 = "DOWNLOAD", c2 = "APEX"] = BRAND.cta || [];
    words([c1], WHITE, 720, 0.1, 1, 130);
    words([c2], RED, 920, 0.25, 1, 170);
    if (BRAND.sub) tag(BRAND.sub, 510, 1110, GREEN, sm(0.5, 0.75, u), 50);
  }
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["loose-laces"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
