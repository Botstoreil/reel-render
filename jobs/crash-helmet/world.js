// crash-helmet (Apex 90, TikTok, NEVER) - X-RAY SCANNER style: dark teal scan room, a scan grid and a sweeping scan beam,
// the helmet in side view. Opaque it looks perfect; in x-ray the shell turns glassy and the EPS foam liner shows as a
// band of beads. s1: the helmet tumbles, hits the road (impact star). s2: a loupe sweeps the shell - no cracks.
// s3 red: x-ray on, the foam at the impact point is crushed thin, a second hit arrow goes straight through, red X.
// s4 green: the crashed helmet slides out, a new one slides in. s5: a hard drop on a tiled floor, same rule.
// s6: the maker's date label + "replace in time", tick. Time only from hf-seek.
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
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const sceneOf = (t) => { let id = IDS[0]; for (const k of IDS) if (t >= S[k][0]) id = k; return { id, u: t - S[id][0] - LEAD, d: S[id][1] }; };

const cv = document.getElementById("world");
const x = cv.getContext("2d");
const VIOLET = "#b98cff", RED = "#ff4d4d", GREEN = "#62ff9a", ORANGE = "#ffb13b", WHITE = "#f4f7fa", CYAN = "#5ee7ff", BG = "#06181c";
const TEAL = "#38d6c4";
const FONT = (px) => `900 ${px}px Inter, Arial, sans-serif`;
const MONO = (px) => `700 ${px}px "DejaVu Sans Mono", Menlo, monospace`;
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
  x.fillStyle = "rgba(6,24,28,0.94)"; rr(-w / 2, -h / 2, w, h, 8); x.fill();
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

// ---------- scan room ----------
function room(t, beam) {
  x.fillStyle = BG; x.fillRect(0, 0, 1080, 1920);
  x.save(); x.strokeStyle = "rgba(56,214,196,0.07)"; x.lineWidth = 2;
  for (let i = 0; i <= 27; i++) { x.beginPath(); x.moveTo(i * 40, 440); x.lineTo(i * 40, 1220); x.stroke(); }
  for (let i = 0; i <= 19; i++) { x.beginPath(); x.moveTo(0, 440 + i * 41); x.lineTo(1080, 440 + i * 41); x.stroke(); }
  // corner brackets of the scanner frame
  x.strokeStyle = rgba(TEAL, 0.6); x.lineWidth = 6;
  for (const [X, Y, sx, sy] of [[150, 470, 1, 1], [870, 470, -1, 1], [150, 1200, 1, -1], [870, 1200, -1, -1]]) { x.beginPath(); x.moveTo(X, Y + sy * 60); x.lineTo(X, Y); x.lineTo(X + sx * 60, Y); x.stroke(); }
  x.font = MONO(24); x.fillStyle = rgba(TEAL, 0.55); x.fillText("SCAN 01 - HELMET", 160, 1250 - 0);
  x.restore();
  if (beam > 0) {
    const Y = 470 + ((t * 0.55) % 1) * 730;
    x.save(); x.globalAlpha = beam; x.globalCompositeOperation = "lighter";
    const g = x.createLinearGradient(0, Y - 60, 0, Y + 6); g.addColorStop(0, "rgba(56,214,196,0)"); g.addColorStop(1, "rgba(56,214,196,0.35)");
    x.fillStyle = g; x.fillRect(150, Y - 60, 720, 66); x.fillStyle = TEAL; x.fillRect(150, Y, 720, 3);
    x.restore();
  }
}

// helmet in its own frame: dome centre (0,0), r 230, facing right
const R0 = 230, TH = 0.25 * Math.PI * 5;   // impact angle = 225 deg (upper-left / back of the head)
function shellPath() {
  x.beginPath();
  x.arc(0, 0, R0, Math.PI, 2 * Math.PI);
  x.lineTo(R0 + 20, 120); x.quadraticCurveTo(R0 + 10, 230, 150, 240); x.lineTo(20, 240);
  x.lineTo(-170, 200); x.quadraticCurveTo(-R0 - 10, 150, -R0, 0); x.closePath();
}
function helmet(cx, cy, rot, o) {
  const { col = WHITE, xray = 0, crush = 0, crushCol = RED, alpha = 1, gloss = 0, label = 0 } = o;
  if (alpha <= 0) return;
  x.save(); x.globalAlpha = alpha; x.translate(cx, cy); x.rotate(rot);
  // solid shell
  shellPath();
  const g = x.createLinearGradient(-R0, -R0, R0, R0); g.addColorStop(0, "#2a3e45"); g.addColorStop(1, "#13252a");
  x.globalAlpha = alpha * (1 - 0.8 * xray); x.fillStyle = g; x.fill();
  x.globalAlpha = alpha;
  // foam liner band (visible in x-ray): inner radius grows where crushed
  if (xray > 0) {
    x.save(); x.globalAlpha = alpha * xray;
    const rin = (th) => R0 - 70 + crush * 36 * Math.exp(-Math.pow((th - TH) / 0.32, 2));
    x.beginPath(); const N = 80;
    for (let i = 0; i <= N; i++) { const th = Math.PI + (i / N) * Math.PI; const r = R0 - 16; const X = Math.cos(th) * r, Y = Math.sin(th) * r; i ? x.lineTo(X, Y) : x.moveTo(X, Y); }
    for (let i = N; i >= 0; i--) { const th = Math.PI + (i / N) * Math.PI; const r = rin(th); x.lineTo(Math.cos(th) * r, Math.sin(th) * r); }
    x.closePath(); x.fillStyle = rgba(TEAL, 0.22); x.fill(); x.strokeStyle = TEAL; x.lineWidth = 3; x.stroke();
    // beads
    for (let i = 0; i < 120; i++) {
      const th = Math.PI + hash(i) * Math.PI, ri = rin(th), r = lerp(ri + 6, R0 - 22, hash(i + 7));
      const near = Math.exp(-Math.pow((th - TH) / 0.28, 2)) * crush;
      x.fillStyle = near > 0.3 ? crushCol : rgba(TEAL, 0.8); x.beginPath(); x.arc(Math.cos(th) * r, Math.sin(th) * r, near > 0.3 ? 4 : 6, 0, Math.PI * 2); x.fill();
    }
    if (crush > 0.05) {   // the crushed patch: a solid red slab where the beads were squashed flat
      x.globalAlpha = alpha * xray * crush; x.strokeStyle = crushCol; x.lineWidth = 26; x.shadowColor = crushCol; x.shadowBlur = 28; x.lineCap = "round";
      x.beginPath(); x.arc(0, 0, R0 - 30, TH - 0.32, TH + 0.32); x.stroke();
      x.lineWidth = 4; x.shadowBlur = 0; x.strokeStyle = WHITE; x.setLineDash([8, 8]); x.beginPath(); x.arc(0, 0, R0 - 70, TH - 0.32, TH + 0.32); x.stroke(); x.setLineDash([]);
    }
    x.restore();
  }
  // outline + visor
  shellPath(); x.strokeStyle = col; x.lineWidth = 7; x.shadowColor = col; x.shadowBlur = 16; x.stroke(); x.shadowBlur = 0;
  x.fillStyle = rgba("#0b0f12", 1 - 0.6 * xray); x.strokeStyle = col; x.lineWidth = 5;
  x.beginPath(); x.moveTo(70, -30); x.lineTo(R0 + 8, -30); x.quadraticCurveTo(R0 + 22, 40, R0 + 16, 110); x.lineTo(80, 110); x.quadraticCurveTo(50, 40, 70, -30); x.closePath(); x.fill(); x.stroke();
  if (gloss > 0) { x.globalAlpha = alpha * gloss * (1 - xray); x.strokeStyle = "rgba(255,255,255,0.7)"; x.lineWidth = 10; x.lineCap = "round"; x.beginPath(); x.arc(0, 0, R0 - 30, 1.15 * Math.PI, 1.45 * Math.PI); x.stroke(); x.globalAlpha = alpha; }
  if (label > 0) {   // maker's date sticker on the chin
    x.globalAlpha = alpha * label; x.fillStyle = "#f4f7fa"; rr(-120, 140, 170, 70, 8); x.fill();
    x.fillStyle = "#06181c"; x.font = MONO(22); x.fillText("MFG DATE", -108, 168); x.font = FONT(28); x.fillText("03 / 2021", -108, 200);
  }
  x.restore();
}
function impactStar(X, Y, a, col) {
  if (a <= 0) return;
  x.save(); x.translate(X, Y); x.globalAlpha = a; x.strokeStyle = col; x.shadowColor = col; x.shadowBlur = 24; x.lineWidth = 8; x.lineCap = "round";
  for (let i = 0; i < 10; i++) { const an = (i / 10) * Math.PI * 2, r0 = 30, r1 = 30 + 70 * a * (0.6 + 0.4 * hash(i)); x.beginPath(); x.moveTo(Math.cos(an) * r0, Math.sin(an) * r0); x.lineTo(Math.cos(an) * r1, Math.sin(an) * r1); x.stroke(); }
  x.restore();
}
function ground(kind, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; const Y = 1150;
  if (kind === "road") { x.fillStyle = "#1b2326"; x.fillRect(0, Y, 1080, 120); x.strokeStyle = "rgba(240,240,220,0.7)"; x.lineWidth = 8; x.setLineDash([60, 40]); x.beginPath(); x.moveTo(0, Y + 60); x.lineTo(1080, Y + 60); x.stroke(); }
  else { x.fillStyle = "#24323a"; x.fillRect(0, Y, 1080, 120); x.strokeStyle = "rgba(255,255,255,0.25)"; x.lineWidth = 3; for (let i = 0; i < 10; i++) { x.beginPath(); x.moveTo(i * 120, Y); x.lineTo(i * 120 - 60, Y + 120); x.stroke(); } x.beginPath(); x.moveTo(0, Y); x.lineTo(1080, Y); x.stroke(); }
  x.restore();
}
function loupe(t, a) {
  if (a <= 0) return;
  const an = Math.PI + ((t * 0.5) % 1) * Math.PI, X = 520 + Math.cos(an) * 250, Y = 840 + Math.sin(an) * 250;
  x.save(); x.globalAlpha = a; x.strokeStyle = CYAN; x.shadowColor = CYAN; x.shadowBlur = 18; x.lineWidth = 8;
  x.beginPath(); x.arc(X, Y, 70, 0, Math.PI * 2); x.stroke(); x.beginPath(); x.moveTo(X + 50, Y + 50); x.lineTo(X + 110, Y + 110); x.lineWidth = 16; x.stroke();
  x.restore();
}
function hitArrow(k, a) {   // a second blow toward the crushed spot (passes through)
  if (a <= 0) return;
  const tx = 520 + Math.cos(TH) * (R0 - 40), ty = 840 + Math.sin(TH) * (R0 - 40);
  const sx = tx - 260, sy = ty - 260, ex = lerp(sx, tx + 120, k), ey = lerp(sy, ty + 120, k);
  x.save(); x.globalAlpha = a; x.strokeStyle = RED; x.fillStyle = RED; x.shadowColor = RED; x.shadowBlur = 18; x.lineWidth = 14; x.lineCap = "round";
  x.beginPath(); x.moveTo(sx, sy); x.lineTo(ex, ey); x.stroke();
  x.translate(ex, ey); x.rotate(Math.PI / 4); x.beginPath(); x.moveTo(30, 0); x.lineTo(-20, -24); x.lineTo(-20, 24); x.closePath(); x.fill();
  x.restore();
}
function clockIcon(t, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(820, 600); x.strokeStyle = ORANGE; x.shadowColor = ORANGE; x.shadowBlur = 16; x.lineWidth = 7;
  x.beginPath(); x.arc(0, 0, 62, 0, Math.PI * 2); x.stroke(); x.lineCap = "round";
  x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -40); x.stroke(); x.save(); x.rotate(t * 3); x.beginPath(); x.moveTo(0, 0); x.lineTo(46, 0); x.stroke(); x.restore();
  x.restore();
}

const HC = [520, 840];
function frame(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  const L = [];
  let hx0 = HC[0], hy0 = HC[1], rot = 0, col = WHITE, xray = 0, crush = 0, crushCol = RED, gloss = 0.6, label = 0, ha = 1;
  let beam = 0, roadA = 0, floorA = 0, starA = 0, starX = 0, starY = 0, starC = RED, loupeA = 0, arrowA = 0, arrowK = 0;
  let h2 = null, clockA = 0;

  if (id === "s1") {
    const Hi = at("s1", "hit", 1, 0.15) + 0.15;     // contact on "hit"
    roadA = 1 - sm(Hi + 1.2, Hi + 1.8, u);
    const k = cl(u / Hi);
    const restY = 1150 - R0;                        // the impact point touches the road
    hx0 = lerp(260, 470, k); hy0 = u < Hi ? lerp(760, restY, k * k) : restY - 50 * Math.sin(sm(Hi, Hi + 0.5, u) * Math.PI) * (1 - sm(Hi, Hi + 0.5, u));
    rot = u < Hi ? lerp(0.6, -2.36, k) : -2.36;
    // after the bounce the helmet lifts into the scanner frame
    const up = sm(Hi + 1.0, Hi + 2.0, u); hx0 = lerp(hx0, HC[0], up); hy0 = lerp(hy0, HC[1], up); rot = lerp(rot, 0, up);
    starA = flash(u, Hi) > 0 ? sm(Hi - 0.05, Hi, u) * (1 - sm(Hi + 0.15, Hi + 0.6, u)) : 0; starX = hx0; starY = 1150;
  }
  if (id === "s2") {
    const Pe = at("s2", "perfect", 1, 0.3), Cr = at("s2", "crack", 1, 0.65);
    gloss = 1; loupeA = sm(0, 0.4, u);
    L.push(() => tag("LOOKS PERFECT", 510, TY, CYAN, sm(Pe - 0.15, Pe + 0.1, u) * (1 - sm(Cr - 0.25, Cr - 0.05, u)), 66));
    L.push(() => tag("NO CRACKS OUTSIDE", 510, TY, CYAN, sm(Cr - 0.15, Cr + 0.1, u), 58));
  }
  if (id === "s3") {
    const Fo = at("s3", "foam", 1, 0.1), Cu = at("s3", "crushed", 1, 0.25), Ag = at("s3", "won't", 1, 0.75), Ag2 = at("s3", "again", 1, 0.9);
    beam = 1; xray = sm(0, Fo + 0.2, u); crush = sm(Cu - 0.1, Cu + 0.5, u); col = u > Cu ? RED : WHITE;
    arrowA = sm(Ag - 0.3, Ag - 0.1, u); arrowK = sm(Ag - 0.1, Ag2 + 0.1, u);
    L.push(() => tag("FOAM INSIDE: CRUSHED", 510, TY, RED, sm(Cu - 0.2, Cu + 0.05, u) * (1 - sm(Ag - 0.35, Ag - 0.15, u)), 52));
    L.push(() => tag("WON'T WORK AGAIN", 510, TY, RED, sm(Ag - 0.25, Ag, u), 60));
    L.push(() => stampX(780, 640, sm(Ag2 + 0.2, Ag2 + 0.5, u)));
  }
  if (id >= "s4") { col = GREEN; }
  if (id === "s4") {
    const Re = at("s4", "replace", 1, 0.25), An = at("s4", "any", 1, 0.6);
    const out = sm(Re - 0.1, Re + 0.6, u);
    hx0 = lerp(HC[0], -400, out); xray = 1; crush = 1; col = RED; beam = 1;
    h2 = { x: lerp(1480, HC[0], out), col: GREEN };
    L.push(() => tag("REPLACE THE HELMET", 510, TY, GREEN, sm(Re - 0.15, Re + 0.1, u) * (1 - sm(An - 0.25, An - 0.05, u)), 56));
    L.push(() => tag("AFTER ANY CRASH HIT", 510, TY, GREEN, sm(An - 0.15, An + 0.1, u), 56));
  }
  if (id === "s5") {
    const Dr = at("s5", "drop", 1, 0.25) + 0.1, Ev = at("s5", "even", 1, 0.65), Fi = at("s5", "fine", 1, 0.9);
    floorA = sm(0, 0.3, u) * (1 - sm(Fi + 0.1, Fi + 0.4, u));
    const k = sm(0, Dr, u), restY = 1150 - 240;   // chin edge (y 240) meets the floor
    hy0 = u < Dr ? lerp(560, restY, k * k) : restY; rot = 0; gloss = 1;
    const up = sm(Fi, Fi + 0.4, u); hy0 = lerp(hy0, HC[1], up);
    starA = sm(Dr - 0.05, Dr, u) * (1 - sm(Dr + 0.15, Dr + 0.6, u)); starX = 560; starY = 1150; starC = VIOLET;
    L.push(() => tag("HARD DROP? SAME RULE", 510, TY, VIOLET, sm(Dr - 0.4, Dr - 0.1, u) * (1 - sm(Ev - 0.25, Ev - 0.05, u)), 54));
    L.push(() => tag("EVEN IF IT LOOKS FINE", 510, TY, GREEN, sm(Ev - 0.15, Ev + 0.1, u), 52));
  }
  if (id === "s6") {
    const As = at("s6", "ask", 1, 0.05), Ho = at("s6", "how", 1, 0.3), Re = at("s6", "replace", 1, 0.7), Ti = at("s6", "time", 1, 0.95);
    label = sm(As, Ho, u); clockA = sm(Ho - 0.1, Ho + 0.2, u); gloss = 1;
    L.push(() => tag("ASK THE MAKER", 510, TY, ORANGE, sm(As - 0.15, As + 0.1, u) * (1 - sm(Re - 0.25, Re - 0.05, u)), 66));
    L.push(() => tag("REPLACE IT IN TIME", 510, TY, GREEN, sm(Re - 0.15, Re + 0.1, u), 58));
    L.push(() => check(820, 1080, sm(Ti, Ti + 0.3, u)));
  }
  if (id === "s7" || id === "s8") { ha = 0.4; }

  room(t, beam);
  ground("road", roadA);
  ground("floor", floorA);
  helmet(hx0, hy0, rot, { col, xray, crush, crushCol, alpha: ha, gloss, label });
  if (h2) helmet(h2.x, HC[1], 0, { col: h2.col, gloss: 1 });
  impactStar(starX, starY, starA, starC);
  loupe(t, loupeA);
  hitArrow(arrowK, arrowA);
  clockIcon(t, clockA);
  L.forEach((fn) => fn());
  void d;

  if (id === "s1") words(["NEVER KEEP A HELMET", "AFTER A CRASH"], RED, 370, -0.6, 1, 115, Math.max(flash(u, at("s1", "never", 1, 0.3)), flash(u, at("s1", "crash", 1, 0.9))));
  if (id === "s7") {
    x.save(); x.fillStyle = rgba(BG, 0.92); x.fillRect(0, 0, 1080, 1920); x.restore();
    words(["CRASHED HELMET?"], ORANGE, 660, 0.0, 1, 150, flash(u, at("s7", "helmet", 1, 0.3)));
    words(["REPLACE IT."], ORANGE, 900, at("s7", "replace", 1, 0.5) - 0.05, 1, 150, flash(u, at("s7", "it", 1, 0.85)));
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
window.__hf.buildReady["crash-helmet"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
