// manhole-cover (Apex 91, TikTok, NEVER) - RAINY NIGHT CHASE CAM style: a low camera follows the rider down a wet
// street at night, sodium lamps, rain streaks, long glowing reflections on the asphalt, the bike seen from behind with
// its mirror image in the wet road. s1-s2 a steel cover comes up the lane and a grip meter shows it has far less grip.
// s3 red: the rider brakes on it, the brake light flares, the bike tips and slides out, skid streak, red X.
// s4 green: a new cover, the rider moves over early and steers around it on a green path. s5 rolls over it upright
// (a green vertical guide). s6 the road is painted with BRAKE zones before and after the cover and NO BRAKES on it.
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
const RED = "#ff4d4d", GREEN = "#62ff9a", ORANGE = "#ffb13b", WHITE = "#f4f7fa", CYAN = "#7fd8ff", BG = "#0b0f17", SODIUM = "#ffb347";
const FONT = (px) => `900 ${px}px Inter, Arial, sans-serif`;
function rr(X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const rgba = (h, a) => { const [r, g, b] = hx(h); return `rgba(${r},${g},${b},${a})`; };

let curU = 0;
function words(lines, color, cy, t0, a = 1, maxPx = 150, flashK = 0) {
  if (a <= 0) return;
  x.save(); x.textAlign = "center"; x.textBaseline = "middle"; x.lineJoin = "round";
  // word gap: the heavy font's space glyph is narrow and the thick stroke eats it ("MANHOLECOVER"), so force ~0.32em
  const sizes = lines.map((L) => { x.font = FONT(100); const n = L.split(" ").length - 1; const w = x.measureText(L).width + n * Math.max(0, 32 - x.measureText(" ").width); return Math.min(maxPx, (830 / w) * 100); });
  const tot = sizes.reduce((s, p) => s + p * 1.06, 0);
  let y = cy - tot / 2, wi = 0;
  lines.forEach((L, li) => {
    const px = sizes[li]; x.font = FONT(px);
    const parts = L.split(" "), sp = Math.max(x.measureText(" ").width, px * 0.32);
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
  x.fillStyle = "rgba(11,15,23,0.92)"; rr(-w / 2, -h / 2, w, h, 8); x.fill();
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

// ---------- the perspective street: lateral X (m), depth z (m), camera 2 m up ----------
// camera 4.2 m up and 1.6 m left of the lane, so the road ahead of the rider is never hidden behind him
const HY = 520, F = 580, ZB = 3.64, CH = 4.2, CXO = -1.6, BS = 0.74;   // horizon, focal, bike depth, cam height, cam x, bike scale
const sy = (z, h = 0) => HY + (F * (CH - h)) / z;
const sx = (X, z) => 540 + ((X - CXO) * F) / z;
const ROADW = 3.2;
function street(scroll) {
  // sky + glow
  const g = x.createLinearGradient(0, 0, 0, HY); g.addColorStop(0, "#05070d"); g.addColorStop(1, "#1a1626"); x.fillStyle = g; x.fillRect(0, 0, 1080, HY);
  // far buildings
  x.fillStyle = "#0e1019"; for (let i = 0; i < 14; i++) { const w = 60 + ((i * 37) % 70), h = 60 + ((i * 53) % 150); x.fillRect(i * 80 - 10, HY - h, w, h); }
  x.fillStyle = "rgba(255,190,110,0.35)"; for (let i = 0; i < 40; i++) x.fillRect((i * 131) % 1080, HY - 20 - ((i * 47) % 150), 6, 8);
  // ground
  const gg = x.createLinearGradient(0, HY, 0, 1920); gg.addColorStop(0, "#151822"); gg.addColorStop(1, "#06080c"); x.fillStyle = gg; x.fillRect(0, HY, 1080, 1920 - HY);
  // road surface
  x.fillStyle = "#1b1f29";
  x.beginPath(); x.moveTo(sx(-ROADW, 60), sy(60)); x.lineTo(sx(ROADW, 60), sy(60)); x.lineTo(sx(ROADW, 0.9), sy(0.9)); x.lineTo(sx(-ROADW, 0.9), sy(0.9)); x.closePath(); x.fill();
  // kerbs
  x.strokeStyle = "rgba(190,200,215,0.45)"; x.lineWidth = 5;
  [-ROADW, ROADW].forEach((X) => { x.beginPath(); x.moveTo(sx(X, 60), sy(60)); x.lineTo(sx(X, 0.9), sy(0.9)); x.stroke(); });
  // street lamps on the right, receding, with long wet reflections
  for (let k = 0; k < 7; k++) {
    const z = ((k * 9 - scroll) % 63 + 63) % 63 + 2.5;
    const X = 4.2, top = sy(z, 5.5), base = sy(z), px = sx(X, z);
    const a = cl(1.2 - z / 60);
    x.save(); x.globalAlpha = a;
    x.strokeStyle = "#2a2e3a"; x.lineWidth = Math.max(2, 60 / z); x.beginPath(); x.moveTo(px, base); x.lineTo(px, top); x.lineTo(px - 300 / z, top); x.stroke();
    const lx = px - 300 / z, r = Math.max(4, 160 / z);
    const lg = x.createRadialGradient(lx, top, 0, lx, top, r * 5); lg.addColorStop(0, rgba(SODIUM, 0.9)); lg.addColorStop(1, rgba(SODIUM, 0)); x.fillStyle = lg; x.beginPath(); x.arc(lx, top, r * 5, 0, Math.PI * 2); x.fill();
    // reflection streak on the road (sits on the wet asphalt, toward the camera)
    const rg = x.createLinearGradient(0, base, 0, base + 900 / z + 200); rg.addColorStop(0, rgba(SODIUM, 0.35)); rg.addColorStop(1, rgba(SODIUM, 0));
    x.fillStyle = rg; x.fillRect(sx(X - 1.6, z) - r * 0.6, base, r * 1.2, 900 / z + 200);
    x.restore();
  }
}
function centreDash(scroll) {
  x.fillStyle = "rgba(235,235,225,0.7)";
  for (let k = 0; k < 16; k++) {
    const z0 = ((k * 4 - scroll) % 64 + 64) % 64 + 2.0, z1 = z0 + 1.6;
    const X = -1.3; const w0 = (0.07 * F) / z0, w1 = (0.07 * F) / z1;
    x.beginPath(); x.moveTo(sx(X, z0) - w0, sy(z0)); x.lineTo(sx(X, z0) + w0, sy(z0)); x.lineTo(sx(X, z1) + w1, sy(z1)); x.lineTo(sx(X, z1) - w1, sy(z1)); x.closePath(); x.fill();
  }
}
// ground ellipse helper (X, z, radius in m)
function gEll(X, z, r) { const cx = sx(X, z), cy = sy(z), rx = (r * F) / z, ry = (r * F * CH) / (z * z); return { cx, cy, rx, ry: Math.max(2, ry) }; }
function cover(X, z, glow, col = CYAN) {
  if (z < 0.9 || z > 60) return;
  const e = gEll(X, z, 0.62);
  x.save();
  x.fillStyle = "#4b5563"; x.beginPath(); x.ellipse(e.cx, e.cy, e.rx, e.ry, 0, 0, Math.PI * 2); x.fill();
  // wet sheen + grid pattern
  x.clip();
  x.strokeStyle = "rgba(20,24,32,0.7)"; x.lineWidth = Math.max(1, 12 / z);
  for (let i = -6; i <= 6; i++) { x.beginPath(); x.moveTo(e.cx + (i / 6) * e.rx, e.cy - e.ry); x.lineTo(e.cx + (i / 6) * e.rx, e.cy + e.ry); x.stroke(); }
  for (let i = -4; i <= 4; i++) { x.beginPath(); x.moveTo(e.cx - e.rx, e.cy + (i / 4) * e.ry); x.lineTo(e.cx + e.rx, e.cy + (i / 4) * e.ry); x.stroke(); }
  const sh = x.createLinearGradient(e.cx - e.rx, e.cy - e.ry, e.cx + e.rx, e.cy + e.ry); sh.addColorStop(0, "rgba(255,255,255,0)"); sh.addColorStop(0.5, rgba(SODIUM, 0.45)); sh.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = sh; x.fillRect(e.cx - e.rx, e.cy - e.ry, e.rx * 2, e.ry * 2);
  x.restore();
  x.save(); x.strokeStyle = glow > 0 ? col : "#7b8494"; x.lineWidth = Math.max(2, 22 / z); if (glow > 0) { x.shadowColor = col; x.shadowBlur = 30 * glow; }
  x.beginPath(); x.ellipse(e.cx, e.cy, e.rx, e.ry, 0, 0, Math.PI * 2); x.stroke(); x.restore();
}
// the bike from behind; (X) lateral m, lean in radians (+ = right), brake light, alpha
function bike(X, lean, brake, slideRot = 0, mirror = false) {
  const bx = sx(X, ZB), by = sy(ZB);
  x.save(); x.translate(bx, by);
  if (mirror) { x.scale(1, -0.55); x.globalAlpha *= 0.28; }
  x.scale(BS, BS);
  x.rotate(lean + slideRot);
  // tyre
  x.fillStyle = "#07080b"; rr(-24, -150, 48, 150, 22); x.fill();
  // rear fender + plate
  x.fillStyle = "#1d2230"; rr(-46, -200, 92, 58, 14); x.fill();
  x.fillStyle = "#d6dbe3"; rr(-34, -150, 68, 26, 4); x.fill();
  // tail light
  x.fillStyle = brake ? "#ff2b2b" : "#7a1416"; if (brake) { x.shadowColor = "#ff2b2b"; x.shadowBlur = 50; }
  rr(-38, -214, 76, 20, 8); x.fill(); x.shadowBlur = 0;
  // seat + tank sides
  x.fillStyle = "#141821"; rr(-70, -272, 140, 70, 24); x.fill();
  // rider: legs, torso (jacket with a cyan stripe), arms, helmet
  x.fillStyle = "#232a3a"; rr(-96, -300, 50, 110, 20); x.fill(); rr(46, -300, 50, 110, 20); x.fill();
  x.fillStyle = "#2c3447"; x.beginPath(); x.moveTo(-80, -280); x.lineTo(80, -280); x.lineTo(62, -440); x.lineTo(-62, -440); x.closePath(); x.fill();
  x.fillStyle = rgba(CYAN, 0.8); x.fillRect(-64, -372, 128, 10);
  x.strokeStyle = "#2c3447"; x.lineWidth = 30; x.lineCap = "round";
  x.beginPath(); x.moveTo(-60, -420); x.lineTo(-122, -330); x.moveTo(60, -420); x.lineTo(122, -330); x.stroke();
  x.strokeStyle = "#0d0f14"; x.lineWidth = 10; x.beginPath(); x.moveTo(-150, -330); x.lineTo(150, -330); x.stroke();
  x.fillStyle = "#e9edf3"; x.beginPath(); x.arc(0, -490, 54, 0, Math.PI * 2); x.fill();
  x.fillStyle = "#c3cad6"; x.beginPath(); x.arc(0, -478, 54, 0.15 * Math.PI, 0.85 * Math.PI); x.fill();
  x.restore();
}
function rain(t) {
  x.save(); x.strokeStyle = "rgba(190,210,240,0.35)"; x.lineWidth = 2;
  for (let i = 0; i < 140; i++) {
    const sp = 1800 + (i % 7) * 140, X0 = (i * 97.3) % 1180 - 50, Y0 = ((i * 263.7 + t * sp) % 2100) - 100;
    x.beginPath(); x.moveTo(X0, Y0); x.lineTo(X0 - 10, Y0 + 46); x.stroke();
  }
  x.restore();
}
function spray(X, k, t) {     // water thrown off the sliding tyre
  if (k <= 0) return;
  const bx = sx(X, ZB), by = sy(ZB);
  x.save(); x.fillStyle = rgba(CYAN, 0.6 * k);
  for (let i = 0; i < 40; i++) { const a = -Math.PI * (0.1 + 0.8 * ((i * 0.618) % 1)), r = 40 + ((i * 53 + t * 900) % 220); x.beginPath(); x.arc(bx + Math.cos(a) * r, by + Math.sin(a) * r * 0.5, 4, 0, Math.PI * 2); x.fill(); }
  x.restore();
}
function zone(z0, z1, col, label, a) {      // a band painted across the lane, -1.6..1.6 m
  if (a <= 0 || z1 < 1) return;
  z0 = Math.max(z0, 1.0);
  x.save(); x.globalAlpha = a;
  x.fillStyle = rgba(col, 0.28); x.strokeStyle = col; x.lineWidth = 4; x.shadowColor = col; x.shadowBlur = 14;
  x.beginPath(); x.moveTo(sx(-1.0, z0), sy(z0)); x.lineTo(sx(1.4, z0), sy(z0)); x.lineTo(sx(1.4, z1), sy(z1)); x.lineTo(sx(-1.0, z1), sy(z1)); x.closePath(); x.fill(); x.stroke();
  const zm = (z0 + z1) / 2, px = Math.min(64, (0.5 * F) / zm);
  x.shadowBlur = 0; x.font = FONT(px); x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = col; x.lineWidth = 8; x.strokeStyle = BG;
  x.strokeText(label, sx(-0.45, zm), sy(zm)); x.fillText(label, sx(-0.45, zm), sy(zm));
  x.restore();
}
function gripPanel(a1, a2, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a;
  x.fillStyle = "rgba(11,15,23,0.9)"; rr(110, 200, 860, 270, 18); x.fill(); x.strokeStyle = "rgba(127,216,255,0.6)"; x.lineWidth = 4; rr(110, 200, 860, 270, 18); x.stroke();
  x.font = FONT(46); x.textBaseline = "middle"; x.textAlign = "left";
  x.fillStyle = WHITE; x.fillText("GRIP", 150, 250);
  x.fillStyle = "#a9b3c2"; x.font = FONT(38); x.fillText("WET ROAD", 150, 320); x.fillText("WET STEEL", 150, 410);
  x.fillStyle = "rgba(255,255,255,0.08)"; rr(420, 300, 510, 40, 20); x.fill(); rr(420, 390, 510, 40, 20); x.fill();
  x.fillStyle = GREEN; x.shadowColor = GREEN; x.shadowBlur = 16; rr(420, 300, 510 * 0.8 * a1 + 1, 40, 20); x.fill();
  x.fillStyle = RED; x.shadowColor = RED; rr(420, 390, 510 * 0.25 * a2 + 1, 40, 20); x.fill();
  x.restore();
}

function frame(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1;
  const L = [];
  let scroll = t * 6, cz = 40, cX = 0, cGlow = 0, cCol = CYAN, bX = 0.2, lean = 0, brake = false, slide = 0, sprayK = 0, skidA = 0;
  const zones = [];

  if (id === "s1") { cz = lerp(26, 14, sm(0, d, u)); cX = 0.2; cGlow = sm(at("s1", "manhole", 1, 0.8) - 0.1, at("s1", "manhole", 1, 0.8) + 0.2, u); }
  if (id === "s2") {
    const St = at("s2", "steel", 1, 0.05), Gr = at("s2", "grip", 1, 0.4), Ro = at("s2", "road", 1, 0.55), We = at("s2", "wet", 1, 0.9);
    cz = lerp(16, 9.5, sm(0, d, u)); cX = 0.2; cGlow = 1; cCol = RED;
    L.push(() => gripPanel(sm(Ro - 0.1, Ro + 0.4, u), sm(Gr - 0.1, Gr + 0.4, u), sm(St - 0.2, St + 0.1, u)));
    L.push(() => tag("WHEN IT'S WET", 540, 560, CYAN, sm(We - 0.2, We + 0.1, u), 46));
  }
  if (id === "s3") {
    const Br = at("s3", "brake", 1, 0.02), Le = at("s3", "lean", 1, 0.15), Sl = at("s3", "slide", 1, 0.5), Yo = at("s3", "you", 1, 0.9);
    cz = lerp(9.5, ZB, sm(-0.1, Sl - 0.05, u)); cX = 0.2; cGlow = 1; cCol = RED; brake = u > Br;
    lean = lerp(0, 0.18, sm(Le - 0.1, Le + 0.3, u)); slide = lerp(0, 1.05, sm(Sl - 0.05, Sl + 0.6, u)); bX = lerp(0.2, 0.75, sm(Sl, Sl + 0.9, u));
    scroll = S.s3[0] * 6 + lerp(0, 9, sm(0, Sl + 0.9, u)) ; sprayK = sm(Sl - 0.1, Sl + 0.2, u) * (1 - sm(Sl + 0.9, Sl + 1.3, u)); skidA = sm(Sl, Sl + 0.3, u);
    L.push(() => tag("BRAKE ON WET STEEL", 540, TY, RED, sm(Br - 0.15, Br + 0.1, u) * (1 - sm(Sl - 0.25, Sl - 0.05, u)), 54));
    L.push(() => tag("THE TYRE SLIDES OUT", 540, TY, RED, sm(Sl - 0.15, Sl + 0.1, u), 54));
    L.push(() => stampX(540, 560, sm(Yo, Yo + 0.3, u)));
  }
  if (id === "s4") {
    const Sp = at("s4", "spot", 1, 0.15), Ea = at("s4", "early", 1, 0.45), Stt = at("s4", "steer", 1, 0.65);
    cz = lerp(16, 2.0, sm(0, d + 0.2, u)); cX = 0.2; cGlow = sm(Sp - 0.1, Sp + 0.2, u); cCol = CYAN;
    bX = lerp(0.2, -1.0, sm(Ea - 0.1, Stt + 0.5, u)); lean = Math.sin(Math.PI * sm(Ea - 0.1, Stt + 0.5, u)) * -0.12;
    L.push(() => tag("SPOT IT EARLY", 540, TY, CYAN, sm(Sp - 0.15, Sp + 0.1, u) * (1 - sm(Stt - 0.25, Stt - 0.05, u)), 62));
    L.push(() => tag("STEER AROUND IT", 540, TY, GREEN, sm(Stt - 0.15, Stt + 0.1, u), 60));
    zones.push(() => greenPath(bX, -1.0, sm(Ea - 0.2, Ea + 0.3, u), cz));
  }
  if (id === "s5") {
    const Up = at("s5", "upright", 1, 0.5), Ro = at("s5", "roll", 1, 0.7);
    cz = lerp(12, ZB + 0.05, sm(0.2, at("s5", "roll", 1, 0.7) + 0.4, u)); cX = 0.2; cGlow = 1; cCol = CYAN; bX = 0.2;
    L.push(() => tag("KEEP IT UPRIGHT", 540, TY, GREEN, sm(Up - 0.15, Up + 0.1, u) * (1 - sm(Ro - 0.25, Ro - 0.05, u)), 60));
    L.push(() => tag("ROLL STRAIGHT OVER", 540, TY, GREEN, sm(Ro - 0.15, Ro + 0.1, u), 56));
    L.push(() => guide(0.2, sm(Up - 0.2, Up + 0.1, u)));
    L.push(() => check(860, 560, sm(d - 0.5, d - 0.2, u)));
  }
  if (id === "s6") {
    const Be = at("s6", "before", 1, 0.45), Af = at("s6", "after", 1, 0.85);
    cz = lerp(10.5, 9.5, sm(0, d, u)); cX = 0.2; cGlow = 1; cCol = RED; scroll = S.s6[0] * 6 + u * 1.5;
    zones.push(() => zone(cz + 0.6, cz + 5.5, GREEN, "BRAKE", sm(Af - 0.15, Af + 0.15, u)));
    zones.push(() => zone(ZB + 0.7, cz - 0.6, GREEN, "BRAKE", sm(Be - 0.15, Be + 0.15, u)));
    zones.push(() => zone(cz - 0.6, cz + 0.6, RED, "NO", sm(Be - 0.15, Be + 0.15, u)));
    L.push(() => tag("BEFORE IT, OR AFTER IT", 540, TY, GREEN, sm(Be - 0.15, Be + 0.1, u), 50));
  }
  if (id === "s7" || id === "s8") { cz = 30; }

  street(scroll);
  centreDash(scroll);
  zones.forEach((fn) => fn());
  if (skidA > 0) { x.save(); x.globalAlpha = skidA; x.strokeStyle = "rgba(0,0,0,0.6)"; x.lineWidth = 26; x.lineCap = "round"; x.beginPath(); x.moveTo(sx(0.2, 7), sy(7)); x.quadraticCurveTo(sx(0.4, ZB + 0.3), sy(ZB + 0.3), sx(bX, ZB), sy(ZB)); x.stroke(); x.restore(); }
  cover(cX, cz, cGlow, cCol);
  // mirror image in the wet road first, then the bike
  x.save(); bike(bX, lean, brake, slide, true); x.restore();
  bike(bX, lean, brake, slide);
  spray(bX, sprayK, t);
  rain(t);
  L.forEach((fn) => fn());
  void d;

  if (id === "s1") words(["NEVER BRAKE", "ON A WET", "MANHOLE COVER"], RED, 360, -0.6, 1, 120, Math.max(flash(u, at("s1", "never", 1, 0.3)), flash(u, at("s1", "manhole", 1, 0.85))));
  if (id === "s7") {
    x.save(); x.fillStyle = rgba(BG, 0.9); x.fillRect(0, 0, 1080, 1920); x.restore();
    words(["WET METAL?"], CYAN, 660, 0.0, 1, 150, flash(u, at("s7", "metal", 1, 0.2)));
    words(["UPRIGHT.", "NO BRAKES."], GREEN, 960, at("s7", "upright", 1, 0.4) - 0.05, 1, 150, flash(u, at("s7", "brakes", 1, 0.8)));
  }
  if (id === "s8") {
    x.save(); x.fillStyle = rgba(BG, 0.96); x.fillRect(0, 0, 1080, 1920); x.restore();
    const [c1 = "DOWNLOAD", c2 = "APEX"] = BRAND.cta || [];
    words([c1], WHITE, 720, 0.1, 1, 130);
    words([c2], RED, 920, 0.25, 1, 170);
    if (BRAND.sub) tag(BRAND.sub, 540, 1110, GREEN, sm(0.5, 0.75, u), 50);
  }
}
function greenPath(X0, X1, a, cz) {  // the line the rider takes: from where he is now, out to X1 before the cover, past it
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.strokeStyle = GREEN; x.shadowColor = GREEN; x.shadowBlur = 18; x.lineWidth = 12; x.setLineDash([26, 18]); x.lineCap = "round";
  x.beginPath();
  const zEnd = Math.max(ZB + 0.5, cz + 4);
  for (let i = 0; i <= 40; i++) { const z = lerp(ZB, zEnd, i / 40), X = lerp(X0, X1, sm(ZB, Math.max(ZB + 0.3, cz - 1.2), z)); const p = [sx(X, z), sy(z)]; if (i === 0) x.moveTo(p[0], p[1]); else x.lineTo(p[0], p[1]); }
  x.stroke(); x.restore();
}
function greenPathOld(X0, X1, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.strokeStyle = GREEN; x.shadowColor = GREEN; x.shadowBlur = 18; x.lineWidth = 12; x.setLineDash([26, 18]); x.lineCap = "round";
  x.beginPath();
  for (let i = 0; i <= 40; i++) { const z = lerp(ZB, 14, i / 40), k = sm(ZB + 0.4, ZB + 3.2, z); const X = lerp(X0, X1, k); const p = [sx(X, z), sy(z)]; if (i === 0) x.moveTo(p[0], p[1]); else x.lineTo(p[0], p[1]); }
  x.stroke(); x.restore();
}
function guide(X, a) {               // vertical "upright" line through the rider
  if (a <= 0) return;
  const bx = sx(X, ZB), by = sy(ZB);
  x.save(); x.globalAlpha = a; x.strokeStyle = GREEN; x.shadowColor = GREEN; x.shadowBlur = 18; x.lineWidth = 8; x.setLineDash([22, 14]);
  x.beginPath(); x.moveTo(bx, by + 20); x.lineTo(bx, by - 400); x.stroke();
  x.setLineDash([]); x.font = FONT(44); x.fillStyle = GREEN; x.textAlign = "right"; x.fillText("90°", bx - 24, by - 370);
  x.restore();
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["manhole-cover"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
