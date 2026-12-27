// dark-gear (Apex 93, TikTok, NEVER) - NIGHT DASHCAM style: we watch through a car's dashcam at night (timestamp, REC,
// speed readout, fisheye vignette, sensor noise, the car's own low beams on the road). An oncoming rider in the other
// lane. s1-s3 red: dressed all in black, only one small headlight shows; a red dashed outline reveals where the body
// really is ("NOT YOU"), then "HOW FAR? HOW FAST?" question marks, red X. s4 green: reflective strips appear on the
// jacket, the helmet and the tank bag as they are named. s5 our beams swing onto him and the strips flare white, a
// green outline traces his shape and a bracket his size. s6 a fluoro vest with silver bands. Time only from hf-seek.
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
const RED = "#ff4d4d", GREEN = "#62ff9a", ORANGE = "#ffb13b", WHITE = "#f4f7fa", FLUO = "#d8ff3a", BG = "#07080b";
const FONT = (px) => `900 ${px}px Inter, Arial, sans-serif`;
const MONO = (px) => `700 ${px}px "JetBrains Mono", Menlo, monospace`;
function rr(X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const rgba = (h, a) => { const [r, g, b] = hx(h); return `rgba(${r},${g},${b},${a})`; };
const mix = (h1, h2, k) => { const a = hx(h1), b = hx(h2); return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], k))).join(",")})`; };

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
    let X = 540 - full / 2; const Y = y + px * 0.53;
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
const TY = 300;
function tag(txt, X, Y, color, a, px = 56) {
  if (a <= 0) return;
  x.save(); x.font = FONT(px);
  const w = x.measureText(txt).width + 56, h = px * 1.6, s = 0.7 + 0.3 * back(0, 1, a);
  X = cl(X, 80 + w / 2, 1000 - w / 2);
  x.translate(X, Y); x.scale(s, s); x.globalAlpha = Math.min(1, a * 1.5);
  x.fillStyle = "rgba(7,8,11,0.92)"; rr(-w / 2, -h / 2, w, h, 8); x.fill();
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

// ---------- dashcam perspective: camera 1.3 m up, lateral X (m), depth z (m) ----------
const HY = 660, F = 700, CH = 1.3;
const sy = (z, h = 0) => HY + (F * (CH - h)) / z;
const sx = (X, z) => 540 + (X * F) / z;
const RX = -1.15;                          // the rider's lane position
function street(scroll, beam) {
  x.fillStyle = "#04050a"; x.fillRect(0, 0, 1080, HY);
  // far skyline + a few dim lamps
  x.fillStyle = "#0a0b12"; for (let i = 0; i < 12; i++) { const w = 70 + ((i * 41) % 60), h = 40 + ((i * 67) % 130); x.fillRect(i * 92 - 10, HY - h, w, h); }
  x.fillStyle = "rgba(255,200,120,0.25)"; for (let i = 0; i < 26; i++) x.fillRect((i * 149) % 1080, HY - 14 - ((i * 59) % 120), 5, 7);
  x.fillStyle = "#08090d"; x.fillRect(0, HY, 1080, 1920 - HY);
  // asphalt band
  x.fillStyle = "#0d0f14";
  x.beginPath(); x.moveTo(sx(-4, 80), sy(80)); x.lineTo(sx(3.4, 80), sy(80)); x.lineTo(sx(3.4, 1), sy(1)); x.lineTo(sx(-4, 1), sy(1)); x.closePath(); x.fill();
  // our low beams: two cones on the road, swung by `beam` (0 = straight, 1 = onto the rider's lane)
  const bx = lerp(0.6, RX + 0.1, beam);
  x.save(); x.globalCompositeOperation = "lighter";
  [-0.55, 0.55].forEach((o) => {
    const g = x.createLinearGradient(0, 1500, 0, sy(26)); g.addColorStop(0, "rgba(255,240,210,0.22)"); g.addColorStop(1, "rgba(255,240,210,0)");
    x.fillStyle = g; x.beginPath(); x.moveTo(540 + o * 380, 1560); x.lineTo(sx(bx - 1.6 + o, 24), sy(24)); x.lineTo(sx(bx + 1.6 + o, 24), sy(24)); x.lineTo(540 + o * 380 + 260 * Math.sign(o), 1560); x.closePath(); x.fill();
  });
  x.restore();
  // lane marks
  x.fillStyle = "rgba(200,200,190,0.35)";
  for (let k = 0; k < 14; k++) { const z0 = ((k * 5 - scroll) % 70 + 70) % 70 + 2.2, z1 = z0 + 2; const w0 = (0.07 * F) / z0, w1 = (0.07 * F) / z1; x.beginPath(); x.moveTo(sx(-0.1, z0) - w0, sy(z0)); x.lineTo(sx(-0.1, z0) + w0, sy(z0)); x.lineTo(sx(-0.1, z1) + w1, sy(z1)); x.lineTo(sx(-0.1, z1) - w1, sy(z1)); x.closePath(); x.fill(); }
  x.strokeStyle = "rgba(200,200,190,0.25)"; x.lineWidth = 4;
  [-4, 3.4].forEach((X) => { x.beginPath(); x.moveTo(sx(X, 80), sy(80)); x.lineTo(sx(X, 1.2), sy(1.2)); x.stroke(); });
}
// oncoming rider seen from the front; lit = how much light falls on him (0..1); strips = {jacket, helmet, bag} 0..1
function rider(z, lit, strips, vest, outline) {
  const k = F / z, X0 = sx(RX, z), Y0 = sy(z);
  const P = (mx, my) => [X0 + mx * k, Y0 + my * k];
  const gear = vest > 0 ? mix(mix("#0b0c10", "#30333b", lit), FLUO, vest * (0.55 + 0.45 * lit)) : mix("#0b0c10", "#30333b", lit);
  const dark = mix("#090a0d", "#22242a", lit);
  x.save(); x.lineCap = "round"; x.lineJoin = "round";
  // wheel + fork
  x.fillStyle = dark; let [a, b] = P(-0.06, -0.62); x.fillRect(a, b, 0.12 * k, 0.62 * k);
  x.strokeStyle = dark; x.lineWidth = 0.05 * k; x.beginPath(); x.moveTo(...P(-0.1, -0.3)); x.lineTo(...P(-0.1, -0.88)); x.moveTo(...P(0.1, -0.3)); x.lineTo(...P(0.1, -0.88)); x.stroke();
  // knees
  x.fillStyle = dark; [-1, 1].forEach((s) => { x.beginPath(); x.ellipse(...P(s * 0.24, -0.72), 0.09 * k, 0.16 * k, 0, 0, Math.PI * 2); x.fill(); });
  // torso
  x.fillStyle = gear; x.beginPath(); x.moveTo(...P(-0.26, -1.56)); x.lineTo(...P(0.26, -1.56)); x.lineTo(...P(0.19, -1.02)); x.lineTo(...P(-0.19, -1.02)); x.closePath(); x.fill();
  // arms
  x.strokeStyle = gear; x.lineWidth = 0.11 * k;
  x.beginPath(); x.moveTo(...P(-0.24, -1.5)); x.lineTo(...P(-0.37, -1.04)); x.moveTo(...P(0.24, -1.5)); x.lineTo(...P(0.37, -1.04)); x.stroke();
  // bars, mirrors, tank bag
  x.strokeStyle = dark; x.lineWidth = 0.035 * k; x.beginPath(); x.moveTo(...P(-0.4, -1.0)); x.lineTo(...P(0.4, -1.0)); x.stroke();
  x.fillStyle = dark; [-1, 1].forEach((s) => { x.beginPath(); x.ellipse(...P(s * 0.45, -1.14), 0.06 * k, 0.04 * k, 0, 0, Math.PI * 2); x.fill(); });
  x.fillStyle = dark; [a, b] = P(-0.14, -1.1); x.fillRect(a, b, 0.28 * k, 0.11 * k);
  // helmet
  x.fillStyle = gear === dark ? mix("#0b0c10", "#30333b", lit) : mix("#0b0c10", "#30333b", lit); x.beginPath(); x.arc(...P(0, -1.74), 0.145 * k, 0, Math.PI * 2); x.fill();
  x.fillStyle = mix("#050608", "#111318", lit); x.beginPath(); x.ellipse(...P(0, -1.74), 0.1 * k, 0.05 * k, 0, 0, Math.PI * 2); x.fill();
  // reflective strips: dull grey when not lit, white flare when lit
  const strip = (pts, a) => {
    if (a <= 0) return;
    const fl = lit;
    x.save(); x.globalAlpha = a; x.strokeStyle = mix("#5b5f68", "#ffffff", fl); x.lineWidth = 0.05 * k;
    if (fl > 0.1) { x.shadowColor = "#ffffff"; x.shadowBlur = 40 * fl; }
    x.beginPath(); x.moveTo(...P(pts[0], pts[1])); x.lineTo(...P(pts[2], pts[3])); x.stroke(); x.restore();
  };
  strip([-0.24, -1.32, 0.24, -1.32], strips.jacket); strip([-0.32, -1.24, -0.27, -1.36], strips.jacket); strip([0.27, -1.36, 0.32, -1.24], strips.jacket);
  strip([-0.13, -1.86, 0.13, -1.86], strips.helmet);
  strip([-0.12, -1.045, 0.12, -1.045], strips.bag);
  if (vest > 0) { strip([-0.22, -1.42, 0.22, -1.42], vest); strip([-0.2, -1.2, 0.2, -1.2], vest); }
  // headlight: always on, small
  const [hx_, hy_] = P(0, -0.88);
  const g = x.createRadialGradient(hx_, hy_, 0, hx_, hy_, 0.5 * k); g.addColorStop(0, "rgba(255,250,225,0.95)"); g.addColorStop(0.12, "rgba(255,245,210,0.6)"); g.addColorStop(1, "rgba(255,245,210,0)");
  x.fillStyle = g; x.beginPath(); x.arc(hx_, hy_, 0.5 * k, 0, Math.PI * 2); x.fill();
  x.fillStyle = "#fffbe8"; x.beginPath(); x.arc(hx_, hy_, 0.07 * k, 0, Math.PI * 2); x.fill();
  // outline of the body (red = where he really is, green = what the strips now show)
  if (outline && outline.a > 0) {
    x.save(); x.globalAlpha = outline.a; x.strokeStyle = outline.col; x.shadowColor = outline.col; x.shadowBlur = 14; x.lineWidth = 5; x.setLineDash([14, 10]);
    x.beginPath(); x.arc(...P(0, -1.74), 0.17 * k, 0, Math.PI * 2); x.stroke();
    x.beginPath(); x.moveTo(...P(-0.3, -1.58)); x.lineTo(...P(0.3, -1.58)); x.lineTo(...P(0.44, -1.0)); x.lineTo(...P(0.3, -0.5)); x.lineTo(...P(0.1, 0)); x.lineTo(...P(-0.1, 0)); x.lineTo(...P(-0.3, -0.5)); x.lineTo(...P(-0.44, -1.0)); x.closePath(); x.stroke();
    x.restore();
  }
  x.restore();
  return { X0, Y0, k };
}
function hud(t, kmh) {
  x.save();
  // fisheye vignette
  const g = x.createRadialGradient(540, 860, 300, 540, 860, 1150); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,0.85)"); x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
  // sensor noise
  x.fillStyle = "rgba(255,255,255,0.05)"; const seed = Math.floor(t * 24);
  for (let i = 0; i < 260; i++) { const r = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453; const fx = r - Math.floor(r), r2 = Math.sin(i * 4.1 + seed * 9.7) * 9631.7; const fy = r2 - Math.floor(r2); x.fillRect(fx * 1080, fy * 1920, 2, 2); }
  x.font = MONO(34); x.textBaseline = "middle"; x.fillStyle = "rgba(255,255,255,0.85)"; x.textAlign = "left";
  const s = 7 + Math.floor(t); x.fillText(`2026/12/27  21:14:${String(s % 60).padStart(2, "0")}`, 70, 150);
  if (Math.floor(t * 2) % 2 === 0) { x.fillStyle = "#ff3b3b"; x.beginPath(); x.arc(84, 206, 11, 0, Math.PI * 2); x.fill(); }
  x.fillStyle = "rgba(255,255,255,0.85)"; x.fillText("REC  FRONT CAM", 104, 208);
  x.textAlign = "right"; x.fillText(`${kmh} KM/H`, 1010, 1470); x.textAlign = "left"; x.fillText("1080P", 70, 1470);
  // car hood at the bottom
  x.fillStyle = "#050507"; x.beginPath(); x.moveTo(0, 1600); x.quadraticCurveTo(540, 1500, 1080, 1600); x.lineTo(1080, 1920); x.lineTo(0, 1920); x.closePath(); x.fill();
  x.restore();
}
function qmark(X, Y, a, px) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.font = FONT(px); x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = ORANGE; x.shadowColor = ORANGE; x.shadowBlur = 16; x.fillText("?", X, Y); x.restore();
}

function frame(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1;
  const L = [];
  let z = 26, lit = 0.04, beam = 0, strips = { jacket: 0, helmet: 0, bag: 0 }, vest = 0, outline = null, kmh = 38, ra = 1;

  if (id === "s1") { z = lerp(30, 18, sm(0, d, u)); }
  if (id === "s2") {
    const Me = at("s2", "melts", 1, 0.3), Li = at("s2", "light", 1, 0.65), No = at("s2", "not", 1, 0.85);
    z = lerp(18, 8.5, sm(0, d, u));
    L.push(() => tag("BLACK MELTS INTO DARK", 540, TY, RED, sm(Me - 0.15, Me + 0.1, u) * (1 - sm(Li - 0.25, Li - 0.05, u)), 52));
    L.push(() => tag("DRIVERS SEE A LIGHT...", 540, TY, ORANGE, sm(Li - 0.15, Li + 0.1, u) * (1 - sm(No - 0.15, No, u)), 52));
    L.push(() => tag("...BUT NOT YOU", 540, TY, RED, sm(No - 0.1, No + 0.15, u), 62));
    outline = { a: sm(No - 0.05, No + 0.2, u), col: RED };
  }
  if (id === "s3") {
    const Mi = at("s3", "miss", 1, 0.35), Mj = at("s3", "misjudge", 1, 0.7), Tr = at("s3", "traffic", 1, 0.9);
    z = lerp(8.5, 6.0, sm(0, d, u)); outline = { a: 0.0, col: RED };
    L.push(() => tag("EASY TO MISS", 540, TY, RED, sm(Mi - 0.2, Mi + 0.05, u) * (1 - sm(Mj - 0.25, Mj - 0.05, u)), 62));
    L.push(() => tag("HOW FAR? HOW FAST?", 540, TY, ORANGE, sm(Mj - 0.15, Mj + 0.1, u), 56));
    L.push(() => stampX(540, 500, sm(Tr + 0.2, Tr + 0.5, u)));
    L.push((R) => { qmark(R.X0 + 120, R.Y0 - 0.88 * R.k - 60, sm(Mj - 0.1, Mj + 0.2, u), 90); qmark(R.X0 - 110, R.Y0 - 0.88 * R.k + 20, sm(Mj + 0.1, Mj + 0.4, u), 70); });
  }
  if (id >= "s4" && id <= "s6") { kmh = 30; }
  if (id === "s4") {
    const Ja = at("s4", "jacket", 1, 0.55), He = at("s4", "helmet", 1, 0.75), Ba = at("s4", "bag", 1, 0.92), Re = at("s4", "reflective", 1, 0.3);
    z = lerp(6.0, 5.0, sm(0, d, u)); lit = 0.15;
    strips = { jacket: sm(Ja - 0.1, Ja + 0.15, u), helmet: sm(He - 0.1, He + 0.15, u), bag: sm(Ba - 0.1, Ba + 0.15, u) };
    L.push(() => tag("ADD REFLECTIVE STRIPS", 540, TY, GREEN, sm(Re - 0.15, Re + 0.1, u), 52));
    L.push((R) => { lbl("JACKET", R.X0 + 0.5 * R.k, R.Y0 - 1.32 * R.k, strips.jacket); lbl("HELMET", R.X0 + 0.5 * R.k, R.Y0 - 1.86 * R.k, strips.helmet); lbl("BAG", R.X0 + 0.5 * R.k, R.Y0 - 1.05 * R.k, strips.bag); });
  }
  if (id >= "s5" && id <= "s6") strips = { jacket: 1, helmet: 1, bag: 1 };
  if (id === "s5") {
    const He = at("s5", "headlights", 1, 0.25), Sh = at("s5", "shine", 1, 0.45), Sa = at("s5", "shape", 1, 0.75), Si = at("s5", "size", 1, 0.92);
    z = lerp(5.0, 4.2, sm(0, d, u)); beam = sm(He - 0.3, Sh, u); lit = lerp(0.15, 1, sm(He, Sh + 0.1, u));
    outline = { a: sm(Sa - 0.15, Sa + 0.15, u), col: GREEN };
    L.push(() => tag("THEY SHINE BRIGHT", 540, TY, WHITE, sm(Sh - 0.2, Sh + 0.05, u) * (1 - sm(Sa - 0.3, Sa - 0.1, u)), 58));
    L.push(() => tag("SHAPE + SIZE", 540, TY, GREEN, sm(Sa - 0.15, Sa + 0.1, u), 62));
    L.push((R) => sizeBracket(R, sm(Si - 0.15, Si + 0.15, u)));
  }
  if (id === "s6") {
    const Ve = at("s6", "vest", 1, 0.4), Se = at("s6", "seen", 1, 0.9);
    z = lerp(4.2, 3.8, sm(0, d, u)); beam = 1; lit = 1; vest = sm(Ve - 0.2, Ve + 0.2, u);
    L.push(() => tag("BRIGHT REFLECTIVE VEST", 540, TY, FLUO, sm(Ve - 0.15, Ve + 0.1, u), 50));
    L.push(() => check(880, 500, sm(Se, Se + 0.3, u)));
  }
  if (id === "s7" || id === "s8") { z = 30; ra = 0; }

  street(t * 9, beam);
  let R = { X0: 0, Y0: 0, k: 1 };
  if (ra > 0) R = rider(z, lit, strips, vest, outline);
  hud(t, kmh);
  L.forEach((fn) => fn(R));
  void d;

  if (id === "s1") words(["NEVER RIDE", "AT NIGHT", "IN ALL BLACK"], RED, 380, -0.6, 1, 135, Math.max(flash(u, at("s1", "never", 1, 0.3)), flash(u, at("s1", "black", 1, 0.9))));
  if (id === "s7") {
    x.save(); x.fillStyle = rgba(BG, 0.9); x.fillRect(0, 0, 1080, 1920); x.restore();
    words(["NIGHT RIDE?"], WHITE, 660, 0.0, 1, 150, flash(u, at("s7", "ride", 1, 0.3)));
    words(["BE SEEN."], FLUO, 900, at("s7", "be", 1, 0.5) - 0.05, 1, 170, flash(u, at("s7", "seen", 1, 0.8)));
  }
  if (id === "s8") {
    x.save(); x.fillStyle = rgba(BG, 0.96); x.fillRect(0, 0, 1080, 1920); x.restore();
    const [c1 = "DOWNLOAD", c2 = "APEX"] = BRAND.cta || [];
    words([c1], WHITE, 720, 0.1, 1, 130);
    words([c2], RED, 920, 0.25, 1, 170);
    if (BRAND.sub) tag(BRAND.sub, 540, 1110, GREEN, sm(0.5, 0.75, u), 50);
  }
}
function lbl(txt, X, Y, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.strokeStyle = GREEN; x.lineWidth = 4; x.beginPath(); x.moveTo(X - 40, Y); x.lineTo(X + 30, Y); x.stroke();
  x.font = FONT(40); x.textAlign = "left"; x.textBaseline = "middle"; x.fillStyle = GREEN; x.lineWidth = 8; x.strokeStyle = BG; x.strokeText(txt, X + 40, Y); x.fillText(txt, X + 40, Y); x.restore();
}
function sizeBracket(R, a) {
  if (a <= 0) return;
  const X = R.X0 + 0.62 * R.k, y0 = R.Y0 - 1.92 * R.k, y1 = R.Y0;
  x.save(); x.globalAlpha = a; x.strokeStyle = GREEN; x.shadowColor = GREEN; x.shadowBlur = 12; x.lineWidth = 6;
  x.beginPath(); x.moveTo(X - 20, y0); x.lineTo(X, y0); x.lineTo(X, y1); x.lineTo(X - 20, y1); x.stroke();
  x.beginPath(); x.moveTo(R.X0 - 0.45 * R.k, y1 + 30); x.lineTo(R.X0 + 0.45 * R.k, y1 + 30); x.stroke();
  x.restore();
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["dark-gear"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
