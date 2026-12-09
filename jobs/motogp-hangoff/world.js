// motogp-hangoff (Apex 62, TikTok, MotoGP explainer M2) - FRONT X-RAY style: a generic race bike and rider seen
// head-on as a glowing cyan x-ray on a scan grid, a bright centre-of-mass dot (rider + bike) with its line to the tyre.
// s2 the rider slides off the seat and drops the knee, s3 the dot, s4 body inside moves the dot inside, s5 a red ghost
// (no hang-off) against the green bike (hang-off): same dot line, the green bike stands more upright with a wider
// contact patch, s6 the knee slider touching the ground as a gauge. Generic bike and rider only. Time only from hf-seek.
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
const D2R = Math.PI / 180;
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
function vec(X, Y, dx, dy, c, a, w = 12) {
  if (a <= 0) return;
  const L = Math.hypot(dx, dy); if (L < 2) return;
  const ux = dx / L, uy = dy / L, ex = X + dx, ey = Y + dy, hs = Math.min(34, L * 0.5);
  x.save(); x.globalAlpha = a; x.strokeStyle = c; x.fillStyle = c; x.lineWidth = w; x.lineCap = "round"; x.shadowColor = c; x.shadowBlur = 18;
  x.beginPath(); x.moveTo(X, Y); x.lineTo(ex - ux * hs * 0.6, ey - uy * hs * 0.6); x.stroke();
  x.beginPath(); x.moveTo(ex, ey); x.lineTo(ex - ux * hs - uy * hs * 0.6, ey - uy * hs + ux * hs * 0.6); x.lineTo(ex - ux * hs + uy * hs * 0.6, ey - uy * hs - ux * hs * 0.6); x.closePath(); x.fill();
  x.restore();
}

// ---------- x-ray backdrop ----------
const GY = 1150;           // ground line
function scan(t) {
  x.fillStyle = "#020914"; x.fillRect(0, 0, 1080, 1920);
  x.strokeStyle = "rgba(111,216,255,0.06)"; x.lineWidth = 2;
  for (let X = 0; X <= 1080; X += 48) { x.beginPath(); x.moveTo(X, 0); x.lineTo(X, 1920); x.stroke(); }
  for (let Y = 0; Y <= 1920; Y += 48) { x.beginPath(); x.moveTo(0, Y); x.lineTo(1080, Y); x.stroke(); }
  const sy = 200 + ((t * 420) % 1100);        // sweeping scan bar
  const g = x.createLinearGradient(0, sy - 60, 0, sy + 6);
  g.addColorStop(0, "rgba(111,216,255,0)"); g.addColorStop(1, "rgba(111,216,255,0.12)");
  x.fillStyle = g; x.fillRect(0, sy - 60, 1080, 66);
  x.fillStyle = "#0b1626"; x.fillRect(0, GY, 1080, 1920 - GY);
  glow(CYAN, 16, () => { x.strokeStyle = rgba(CYAN, 0.8); x.lineWidth = 5; x.beginPath(); x.moveTo(0, GY); x.lineTo(1080, GY); x.stroke(); });
  x.font = FONT(26); x.fillStyle = rgba(CYAN, 0.6); x.textAlign = "left"; x.textBaseline = "top"; x.fillText("FRONT VIEW  /  X-RAY", 90, 1172);
}

// ---------- bike + rider, front view, pivot = tyre contact; screen-right = inside of the corner ----------
const CPX = 370, SC = 1.3;
const RW = 0.35;                                   // rider share of the total mass
const riderCom = (h) => [130 * h, -400 + 30 * h];
const bikeCom = [0, -250];
function comLocal(h) { const r = riderCom(h); return [RW * r[0] + (1 - RW) * bikeCom[0], RW * r[1] + (1 - RW) * bikeCom[1]]; }
const toScreen = (lx, ly, lean) => [CPX + SC * (lx * Math.cos(lean) - ly * Math.sin(lean)), GY + SC * (lx * Math.sin(lean) + ly * Math.cos(lean))];
// bike lean needed so the mass line sits at angle phi
function leanFor(phi, h) { const c = comLocal(h); return phi - Math.atan2(c[0], -c[1]); }

function figure(lean, h, opts = {}) {
  const { line = CYAN, fill = "rgba(111,216,255,0.12)", ghost = false, slider = 0 } = opts;
  x.save(); x.translate(CPX, GY); x.rotate(lean); x.scale(SC, SC);
  x.globalAlpha = ghost ? 0.55 : 1;
  x.lineJoin = "round"; x.lineCap = "round";
  const sh = (f) => { if (!ghost) { x.fillStyle = fill; f(); x.fill(); } x.strokeStyle = line; x.lineWidth = ghost ? 5 : 6; f(); x.stroke(); };
  x.shadowColor = line; x.shadowBlur = ghost ? 6 : 16;
  sh(() => rr(-34, -210, 68, 212, 32));                                                            // front tyre
  x.beginPath(); x.moveTo(-46, -190); x.lineTo(-40, -330); x.moveTo(46, -190); x.lineTo(40, -330); x.stroke(); // fork legs
  sh(() => { x.beginPath(); x.moveTo(-100, -300); x.lineTo(100, -300); x.lineTo(70, -420); x.lineTo(-70, -420); x.closePath(); }); // fairing nose
  sh(() => { x.beginPath(); x.moveTo(-56, -420); x.lineTo(56, -420); x.lineTo(36, -470); x.lineTo(-36, -470); x.closePath(); });   // screen
  x.beginPath(); x.moveTo(-140, -350); x.lineTo(140, -350); x.stroke();                            // bars
  // rider: helmet, torso, hips slide inside (+x), inside knee out and down
  const hel = [60 * h, -510 + 40 * h], hip = [130 * h, -380 + 20 * h];
  const knee = [hip[0] + 60 + 40 * h, -260 + 30 * h], foot = [hip[0] + 30, -250];
  sh(() => { x.beginPath(); x.moveTo(hel[0] - 70, hel[1] + 50); x.lineTo(hel[0] + 70, hel[1] + 50); x.lineTo(hip[0] + 60, hip[1]); x.lineTo(hip[0] - 60, hip[1]); x.closePath(); }); // torso
  sh(() => { x.beginPath(); x.arc(hel[0], hel[1], 46, 0, Math.PI * 2); });                        // helmet
  x.lineWidth = ghost ? 5 : 15; x.strokeStyle = line;
  x.beginPath(); x.moveTo(hel[0] - 60, hel[1] + 60); x.lineTo(-130, -350); x.moveTo(hel[0] + 60, hel[1] + 60); x.lineTo(130, -350); x.stroke(); // arms
  x.beginPath(); x.moveTo(hip[0] + 40, hip[1]); x.lineTo(knee[0], knee[1]); x.lineTo(foot[0], foot[1]); x.stroke();             // inside leg
  x.beginPath(); x.moveTo(hip[0] - 40, hip[1]); x.lineTo(-90, -280); x.lineTo(-60, -230); x.stroke();                          // outside leg tucked
  if (!ghost) glow(ORANGE, 14 + 30 * slider, () => { x.fillStyle = ORANGE; x.beginPath(); x.arc(knee[0] + 14, knee[1], 18 + 8 * slider, 0, Math.PI * 2); x.fill(); });
  x.restore();
  return toScreen(knee[0] + 14, knee[1] + 18, lean);
}
function dot(lean, h, a, c = ORANGE, lineA = 0) {
  if (a <= 0) return;
  const m = comLocal(h), p = toScreen(m[0], m[1], lean);
  if (lineA > 0) { x.save(); x.globalAlpha = lineA; x.strokeStyle = WHITE; x.lineWidth = 6; x.setLineDash([18, 12]); x.beginPath(); x.moveTo(CPX, GY); x.lineTo(CPX + (p[0] - CPX) * 1.6, GY + (p[1] - GY) * 1.6); x.stroke(); x.restore(); }
  x.save(); x.globalAlpha = a;
  glow(c, 40, () => { x.fillStyle = c; x.beginPath(); x.arc(p[0], p[1], 26, 0, Math.PI * 2); x.fill(); });
  x.fillStyle = WHITE; x.beginPath(); x.arc(p[0], p[1], 10, 0, Math.PI * 2); x.fill();
  x.restore();
  return p;
}
function patch(lean, wide, c, a) {
  if (a <= 0) return;
  const w = wide ? 120 : 50, cx = CPX + 40 * Math.sin(lean);
  glow(c, 24, () => { x.globalAlpha = a; x.fillStyle = c; rr(cx - w / 2, GY - 7, w, 14, 7); x.fill(); x.globalAlpha = 1; });
}

const PHI = 52 * D2R;   // the mass line angle the corner needs (same speed, same corner)

function frame(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  scan(t);
  const L = [];
  let h = 0, lean = 0, line = CYAN, dotA = 0, lineA = 0, slider = 0, ghost = null, pWide = null;

  if (id === "s1") {
    h = 0.5 + 0.5 * sm(0.4, at("s1", "hang") + 0.4, u);
    lean = lerp(10, 28, sm(0, d, u)) * D2R;
  }
  if (id === "s2") {
    const Sl = at("s2", "slides"), Ch = at("s2", "cheek"), Dr = at("s2", "drops"), Kn = at("s2", "knee");
    h = sm(Sl - 0.1, Ch + 0.4, u); lean = lerp(4, 10, sm(Dr, Kn + 0.3, u)) * D2R; line = RED;
    L.push(() => tag("CHEEK OFF THE SEAT", 510, TY, RED, sm(Sl - 0.1, Sl + 0.15, u) * (1 - sm(Dr - 0.25, Dr - 0.05, u))));
    L.push(() => tag("KNEE OUT", 510, TY, RED, sm(Dr - 0.1, Dr + 0.15, u)));
  }
  if (id === "s3") {
    const Do = at("s3", "dot"), Ce = at("s3", "center"), Ri = at("s3", "rider");
    h = 0; lean = 10 * D2R; line = RED; dotA = back(Do - 0.2, Do + 0.15, u);
    L.push(() => tag("CENTER OF MASS", 510, TY, RED, sm(Ce - 0.1, Ce + 0.15, u) * (1 - sm(Ri - 0.25, Ri - 0.05, u))));
    L.push(() => tag("RIDER + BIKE", 510, TY, RED, sm(Ri - 0.1, Ri + 0.15, u)));
  }
  if (id === "s4") {
    const Bo = at("s4", "body"), Mo = at("s4", "moves"), In = at("s4", "inside", 2);
    h = sm(Bo - 0.1, Mo + 0.2, u); lean = 10 * D2R; line = GREEN; dotA = 1; lineA = 0;
    L.push(() => { const p0 = toScreen(comLocal(0)[0], comLocal(0)[1], lean); x.save(); x.globalAlpha = 0.5; x.strokeStyle = RED; x.lineWidth = 4; x.beginPath(); x.arc(p0[0], p0[1], 26, 0, Math.PI * 2); x.stroke(); x.restore();
      vec(p0[0] + 30, p0[1] - 60, 120, 0, GREEN, sm(Mo - 0.1, Mo + 0.2, u)); });
    L.push(() => tag("BODY INSIDE", 510, TY, GREEN, sm(Bo - 0.1, Bo + 0.15, u) * (1 - sm(Mo - 0.25, Mo - 0.05, u))));
    L.push(() => tag("DOT INSIDE", 510, TY, VIOLET, sm(Mo - 0.1, Mo + 0.15, u)));
    void In;
  }
  if (id === "s5") {
    const Up = at("s5", "upright"), Sa = at("s5", "same"), Ty = at("s5", "tyre");
    const k = sm(0, 0.6, u);
    h = 1; lean = lerp(10 * D2R, leanFor(PHI, 1), k); line = GREEN; dotA = 1; lineA = k;
    ghost = { lean: lerp(10 * D2R, leanFor(PHI, 0), k), h: 0, a: sm(0.2, 0.6, u) };
    pWide = sm(Ty - 0.2, Ty + 0.1, u);
    L.push(() => { const ax = (ln, c, a) => { x.save(); x.globalAlpha = a; x.strokeStyle = c; x.lineWidth = 7; x.shadowColor = c; x.shadowBlur = 14;
        x.beginPath(); x.moveTo(CPX, GY); x.lineTo(CPX + 720 * Math.sin(ln), GY - 720 * Math.cos(ln)); x.stroke(); x.restore(); };
      const a = sm(Up - 0.3, Up, u); ax(ghost.lean, RED, ghost.a * 0.9); ax(lean, GREEN, a);
      if (a > 0) glow(GREEN, 16, () => { x.globalAlpha = a; x.strokeStyle = GREEN; x.lineWidth = 12; x.beginPath(); x.arc(CPX, GY, 640, -Math.PI / 2 + lean, -Math.PI / 2 + ghost.lean); x.stroke(); x.globalAlpha = 1; }); });
    L.push(() => tag("MORE UPRIGHT", 510, TY, GREEN, sm(Up - 0.1, Up + 0.15, u) * (1 - sm(Sa - 0.25, Sa - 0.05, u))));
    L.push(() => tag("SAME SPEED", 510, TY, VIOLET, sm(Sa - 0.1, Sa + 0.15, u) * (1 - sm(Ty - 0.35, Ty - 0.15, u))));
    L.push(() => tag("MORE TYRE ON ROAD", 510, TY, GREEN, sm(Ty - 0.25, Ty, u)));
  }
  if (id === "s6") {
    const Kn = at("s6", "knee"), Cl = at("s6", "close"), Gr = at("s6", "ground");
    h = 1; lean = lerp(leanFor(PHI, 1), leanFor(PHI + 3 * D2R, 1), sm(Cl - 0.4, Gr + 0.2, u)); line = VIOLET; slider = sm(Gr - 0.2, Gr + 0.1, u);
    L.push(() => tag("KNEE SLIDER", 510, TY, VIOLET, sm(Kn - 0.1, Kn + 0.15, u) * (1 - sm(Cl - 0.25, Cl - 0.05, u))));
    L.push(() => tag("A GROUND GAUGE", 510, TY, GREEN, sm(Cl - 0.1, Cl + 0.15, u)));
  }
  if (id === "s7" || id === "s8") { h = 1; lean = leanFor(PHI, 1); line = GREEN; dotA = 1; }

  // round 3: the red no-hang-off reference is only its lean line + narrow patch (a full ghost rider tangled with the green one)
  const kneeP = figure(lean, h, { line, slider });
  if (ghost && ghost.a > 0) patch(ghost.lean, false, RED, ghost.a * 0.8);
  if (pWide !== null) patch(lean, true, GREEN, pWide);
  if (slider > 0) {
    const kx = kneeP[0], ky = Math.min(GY - 4, kneeP[1]);
    for (let i = 0; i < 12; i++) { const a = Math.PI + 0.2 + i * 0.12, Ln = 18 + ((i * 31) % 40);
      glow(ORANGE, 12, () => { x.strokeStyle = rgba(ORANGE, slider); x.lineWidth = 4; x.beginPath(); x.moveTo(kx, ky); x.lineTo(kx + Math.cos(a) * Ln, ky + Math.sin(a) * Ln * 0.4); x.stroke(); }); }
  }
  if (dotA > 0) dot(lean, h, dotA, ORANGE, lineA);
  L.forEach((f) => f());

  if (id === "s1") words(["WHY DO THEY", "HANG OFF?"], RED, 400, -0.6, 1, 160, Math.max(flash(u, at("s1", "hang")), flash(u, at("s1", "off"))));
  if (id === "s7") {
    x.save(); x.fillStyle = "rgba(5,11,24,0.8)"; x.fillRect(0, 0, 1080, 1920); x.restore();
    words(["MOVE YOUR BODY,", "BIKE LEANS LESS."], ORANGE, 640, 0.0, 1, 140, flash(u, at("s7", "less")));
    words(["SAME ON THE STREET,", "JUST SMALLER."], ORANGE, 990, at("s7", "same") - 0.05, 1, 130, flash(u, at("s7", "smaller")));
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
window.__hf.buildReady["motogp-hangoff"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
