// motogp-squat (Apex 66, TikTok, MotoGP explainer M6) - SIDE-VIEW LAUNCH with a SUSPENSION CUTAWAY: a generic race
// bike and rider seen from the side on a start grid under a start-light gantry. s2 a red bike at normal height flips up
// into a wheelie, s3 a cutaway ring on the rear shock as the device lowers the back, s4 the centre-of-mass dot drops below
// its old height, s5 the launch: ground scrolls, a long green FORWARD arrow and a short UP arrow, s6 the rider leans
// forward over the tank and the dot moves forward. Generic bike and rider only, no logos. Time only from hf-seek.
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
const TY = 380;
function tag(txt, X, Y, color, a, px = 56) {
  if (a <= 0) return;
  x.save(); x.font = FONT(px);
  const w = x.measureText(txt).width + 56, h = px * 1.6, s = 0.7 + 0.3 * back(0, 1, a);
  X = cl(X, 80 + w / 2, 925 - w / 2); Y = cl(Y, 300, 1360);
  x.translate(X, Y); x.scale(s, s); x.globalAlpha = Math.min(1, a * 1.5);
  x.fillStyle = "rgba(5,11,24,0.92)"; rr(-w / 2, -h / 2, w, h, 14); x.fill();
  glow(color, 20, () => { x.strokeStyle = color; x.lineWidth = 5; rr(-w / 2, -h / 2, w, h, 14); x.stroke(); });
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = color; x.fillText(txt, 0, 3);
  x.restore();
}
function vec(X, Y, dx, dy, c, a, w = 14) {
  if (a <= 0) return;
  const L = Math.hypot(dx, dy); if (L < 2) return;
  const ux = dx / L, uy = dy / L, ex = X + dx, ey = Y + dy, hs = Math.min(40, L * 0.5);
  x.save(); x.globalAlpha = a; x.strokeStyle = c; x.fillStyle = c; x.lineWidth = w; x.lineCap = "round"; x.shadowColor = c; x.shadowBlur = 18;
  x.beginPath(); x.moveTo(X, Y); x.lineTo(ex - ux * hs * 0.6, ey - uy * hs * 0.6); x.stroke();
  x.beginPath(); x.moveTo(ex, ey); x.lineTo(ex - ux * hs - uy * hs * 0.6, ey - uy * hs + ux * hs * 0.6); x.lineTo(ex - ux * hs + uy * hs * 0.6, ey - uy * hs - ux * hs * 0.6); x.closePath(); x.fill();
  x.restore();
}

// ---------- set: start grid + light gantry ----------
const GY = 1160, RX = 260;   // ground line, rear tyre contact point on screen
function set(t, scroll, lightsOn) {
  x.fillStyle = "#030a16"; x.fillRect(0, 0, 1080, 1920);
  x.strokeStyle = "rgba(111,216,255,0.05)"; x.lineWidth = 2;
  for (let X = 0; X <= 1080; X += 60) { x.beginPath(); x.moveTo(X, 0); x.lineTo(X, 1920); x.stroke(); }
  for (let Y = 0; Y <= 1920; Y += 60) { x.beginPath(); x.moveTo(0, Y); x.lineTo(1080, Y); x.stroke(); }
  x.fillStyle = "#0b1626"; x.fillRect(0, GY, 1080, 1920 - GY);
  glow(CYAN, 16, () => { x.strokeStyle = rgba(CYAN, 0.8); x.lineWidth = 5; x.beginPath(); x.moveTo(0, GY); x.lineTo(1080, GY); x.stroke(); });
  // grid box stripes scroll left as the bike moves
  x.fillStyle = rgba(WHITE, 0.35);
  for (let i = -1; i < 9; i++) { const X = ((i * 160 - scroll) % 1280 + 1280) % 1280 - 100; x.fillRect(X, GY + 22, 80, 10); }
  // light gantry
  const LY = 610;
  x.fillStyle = "#0e1a2c"; rr(250, LY - 55, 560, 110, 20); x.fill();
  x.strokeStyle = rgba(CYAN, 0.5); x.lineWidth = 3; rr(250, LY - 55, 560, 110, 20); x.stroke();
  for (let i = 0; i < 5; i++) { const X = 310 + i * 110, on = lightsOn;
    if (on > 0) glow(RED, 30, () => { x.fillStyle = mix("#2a1018", RED, on); x.beginPath(); x.arc(X, LY, 34, 0, Math.PI * 2); x.fill(); });
    else { x.fillStyle = "#2a1018"; x.beginPath(); x.arc(X, LY, 34, 0, Math.PI * 2); x.fill(); } }
  x.font = FONT(26); x.fillStyle = rgba(CYAN, 0.55); x.textAlign = "left"; x.textBaseline = "top"; x.fillText("SIDE VIEW  /  START", 90, 1182);
}

// ---------- bike, local frame: origin = rear tyre contact, +x forward, -y up ----------
// drop 0..1 lowers the back of the chassis (sheared about the front axle); fwd 0..1 = rider leans over the tank
const WB = 440, WR = 92;
const sh = (px, py, drop) => [px, py + 80 * drop * cl(1 - px / WB, 0, 1.2)];   // round 2: 46 px read as no change
function riderPts(drop, fwd) {
  return { hel: sh(lerp(250, 375, fwd), lerp(-420, -350, fwd), drop), hip: sh(lerp(190, 235, fwd), -268, drop), knee: sh(290, -205, drop), peg: sh(230, -150, drop), bar: sh(390, -320, drop) };
}
function comLocal(drop, fwd) {
  const b = sh(230, -185, drop), r = riderPts(drop, fwd), rc = [(r.hel[0] + r.hip[0] * 2) / 3, (r.hel[1] + r.hip[1] * 2) / 3];
  return [0.7 * b[0] + 0.3 * rc[0], 0.7 * b[1] + 0.3 * rc[1]];
}
const toScreen = (p, pitch) => [RX + p[0] * Math.cos(-pitch) - p[1] * Math.sin(-pitch), GY + p[0] * Math.sin(-pitch) + p[1] * Math.cos(-pitch)];
function bike(pitch, drop, fwd, line, opts = {}) {
  const { ghost = false, shockRing = 0, wheelSpin = 0 } = opts;
  x.save(); x.translate(RX, GY); x.rotate(-pitch);
  x.globalAlpha = ghost ? 0.45 : 1; x.lineJoin = "round"; x.lineCap = "round";
  x.shadowColor = line; x.shadowBlur = ghost ? 6 : 16; x.strokeStyle = line; x.lineWidth = 6;
  const P = (px, py) => sh(px, py, drop);
  // wheels (axles fixed), spokes spin
  for (const cx of [0, WB]) { x.beginPath(); x.arc(cx, -WR, WR, 0, Math.PI * 2); x.stroke();
    for (let k = 0; k < 3; k++) { const a = wheelSpin + k * Math.PI / 3; x.beginPath(); x.moveTo(cx - Math.cos(a) * 60, -WR - Math.sin(a) * 60); x.lineTo(cx + Math.cos(a) * 60, -WR + Math.sin(a) * 60); x.stroke(); } }
  // swingarm from rear axle to pivot, fork from front axle to headstock
  const piv = P(160, -165), hs = P(385, -300);
  x.lineWidth = 10; x.beginPath(); x.moveTo(0, -WR); x.lineTo(piv[0], piv[1]); x.stroke();
  x.beginPath(); x.moveTo(WB, -WR); x.lineTo(hs[0], hs[1]); x.stroke();
  // body: tail, seat, tank, fairing
  const body = [P(-30, -245), P(150, -255), P(240, -300), P(385, -320), P(470, -250), P(420, -175), P(160, -165), P(60, -215)];
  x.fillStyle = ghost ? "rgba(0,0,0,0)" : rgba(line, 0.16); x.lineWidth = 6;
  x.beginPath(); body.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); x.closePath(); if (!ghost) x.fill(); x.stroke();
  // rear shock (spring zig-zag) from swingarm to the seat
  const s0 = [70, -WR - 25 + (piv[1] + 165) * 0.45], s1 = P(130, -240);
  x.lineWidth = 5; x.strokeStyle = shockRing > 0 ? mix(line, ORANGE, shockRing) : line; x.beginPath(); x.moveTo(s0[0], s0[1]);
  for (let i = 1; i <= 8; i++) { const k = i / 8; x.lineTo(lerp(s0[0], s1[0], k) + (i % 2 ? 14 : -14), lerp(s0[1], s1[1], k)); } x.stroke();
  // rider
  const r = riderPts(drop, fwd); x.strokeStyle = line;
  x.lineWidth = ghost ? 6 : 22; x.beginPath(); x.moveTo(r.hip[0], r.hip[1]); x.lineTo(r.hel[0] - 20, r.hel[1] + 40); x.stroke(); // torso
  x.lineWidth = ghost ? 5 : 13; x.beginPath(); x.moveTo(r.hel[0] - 10, r.hel[1] + 50); x.lineTo(r.bar[0], r.bar[1]); x.stroke();  // arm
  x.beginPath(); x.moveTo(r.hip[0], r.hip[1]); x.lineTo(r.knee[0], r.knee[1]); x.lineTo(r.peg[0], r.peg[1]); x.stroke();            // leg
  x.fillStyle = ghost ? "rgba(0,0,0,0)" : INK; x.lineWidth = 6; x.beginPath(); x.arc(r.hel[0], r.hel[1], 36, 0, Math.PI * 2); if (!ghost) x.fill(); x.stroke();
  x.restore();
  if (shockRing > 0) { const c = toScreen([100, -175 + 23 * drop], pitch);
    glow(ORANGE, 24, () => { x.globalAlpha = shockRing; x.strokeStyle = ORANGE; x.lineWidth = 7; x.beginPath(); x.arc(c[0], c[1], 110, 0, Math.PI * 2); x.stroke(); x.globalAlpha = 1; }); }
}
function dot(drop, fwd, pitch, a, refA = 0) {
  if (a <= 0) return;
  const p = toScreen(comLocal(drop, fwd), pitch);
  if (refA > 0) { const p0 = toScreen(comLocal(0, 0), 0); x.save(); x.globalAlpha = refA; x.strokeStyle = RED; x.lineWidth = 5; x.setLineDash([16, 12]);
    x.beginPath(); x.moveTo(p0[0] - 140, p0[1]); x.lineTo(p0[0] + 140, p0[1]); x.stroke(); x.setLineDash([]); x.beginPath(); x.arc(p0[0], p0[1], 24, 0, Math.PI * 2); x.stroke(); x.restore(); }
  x.save(); x.globalAlpha = a;
  glow(ORANGE, 40, () => { x.fillStyle = ORANGE; x.beginPath(); x.arc(p[0], p[1], 24, 0, Math.PI * 2); x.fill(); });
  x.fillStyle = WHITE; x.beginPath(); x.arc(p[0], p[1], 9, 0, Math.PI * 2); x.fill();
  x.restore();
  return p;
}

function frame(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  let pitch = 0, drop = 0, fwd = 0, line = CYAN, lights = 1, scroll = 0, spin = 0, ring = 0, dotA = 0, refA = 0;
  const L = [];

  if (id === "s1") { drop = sm(at("s1", "sink") - 0.2, at("s1", "back") + 0.3, u); }
  if (id === "s2") {
    const Li = at("s2", "lights"), Ho = at("s2", "horsepower"), Fl = at("s2", "flip"), Wh = at("s2", "wheelie");
    line = RED; drop = 1 - sm(0, 0.35, u); lights = 1 - sm(Fl - 0.35, Fl - 0.2, u);
    const go = sm(Fl - 0.25, Wh + 0.4, u); pitch = 28 * D2R * go; scroll = 260 * go * go; spin = 6 * go;
    L.push(() => tag("START LIGHTS", 510, TY, WHITE, sm(Li - 0.2, Li + 0.1, u) * (1 - sm(Ho - 0.25, Ho - 0.05, u))));
    L.push(() => tag("300 HP", 510, TY, ORANGE, sm(Ho - 0.1, Ho + 0.15, u) * (1 - sm(Fl - 0.25, Fl - 0.05, u)), 72));
    L.push(() => tag("FRONT FLIPS UP", 510, TY, RED, sm(Fl - 0.1, Fl + 0.15, u)));
    L.push(() => { const a = sm(Fl, Fl + 0.3, u); if (a <= 0) return; x.save(); x.globalAlpha = a; x.strokeStyle = RED; x.lineWidth = 10; x.lineCap = "round"; x.shadowColor = RED; x.shadowBlur = 16;
      x.beginPath(); x.arc(RX, GY, 560, -Math.PI * 0.02, -Math.PI * 0.2, true); x.stroke(); x.restore();
      vec(RX + 560 * Math.cos(-Math.PI * 0.17), GY + 560 * Math.sin(-Math.PI * 0.17), -26, -40, RED, a); });
  }
  if (id === "s3") {
    const Wa = at("s3", "watch"), De = at("s3", "device"), Lo = at("s3", "lowers"), Be = at("s3", "before");
    drop = sm(Lo - 0.1, Lo + 0.8, u); ring = sm(Wa, Wa + 0.4, u);
    L.push(() => tag("THE REAR", 510, TY, ORANGE, sm(Wa - 0.1, Wa + 0.15, u) * (1 - sm(De - 0.25, De - 0.05, u))));
    L.push(() => tag("A DEVICE LOWERS IT", 510, TY, ORANGE, sm(De - 0.1, De + 0.15, u) * (1 - sm(Be - 0.25, Be - 0.05, u))));
    L.push(() => tag("BEFORE THE START", 510, TY, VIOLET, sm(Be - 0.1, Be + 0.15, u)));
    L.push(() => { const a = sm(Lo, Lo + 0.3, u) * (1 - sm(Be + 0.3, Be + 0.6, u)); const c = toScreen([-20, -260], 0); vec(c[0] - 60, c[1] - 120, 0, 90, ORANGE, a); });
    // round 2: the old tail height as a red dashed line, so the drop reads
    L.push(() => { const a = sm(Lo - 0.2, Lo + 0.2, u); if (a <= 0) return; const y0 = GY - 245; x.save(); x.globalAlpha = a; x.strokeStyle = RED; x.lineWidth = 5; x.setLineDash([16, 12]);
      x.beginPath(); x.moveTo(RX - 90, y0); x.lineTo(RX + 230, y0); x.stroke(); x.setLineDash([]); x.font = FONT(30); x.fillStyle = RED; x.textAlign = "left"; x.textBaseline = "bottom"; x.fillText("NORMAL HEIGHT", RX - 90, y0 - 10); x.restore(); });
  }
  if (id === "s4") {
    const Lb = at("s4", "lower"), Ce = at("s4", "center"), Le = at("s4", "less");
    drop = 1; dotA = back(Lb - 0.2, Lb + 0.15, u); refA = sm(Ce - 0.3, Ce, u); line = GREEN;
    L.push(() => tag("LOWER BIKE", 510, TY, GREEN, sm(Lb - 0.1, Lb + 0.15, u) * (1 - sm(Ce - 0.25, Ce - 0.05, u))));
    L.push(() => tag("LOWER CENTER OF MASS", 510, TY, GREEN, sm(Ce - 0.1, Ce + 0.15, u) * (1 - sm(Le - 0.25, Le - 0.05, u)), 50));
    L.push(() => tag("LESS WHEELIE", 510, TY, GREEN, sm(Le - 0.1, Le + 0.15, u)));
  }
  if (id === "s5") {
    const Po = at("s5", "power"), Fo = at("s5", "forward"), Li = at("s5", "lifting");
    drop = 1; line = GREEN; lights = 0; const go = cl(u / d); scroll = 900 * go * go + 200 * go; spin = 30 * go * go; pitch = 3 * D2R * sm(0, 0.6, u); dotA = 1;
    // round 2: arrows sit in front of / above the bike, not inside its body
    L.push(() => { const ff = toScreen([500, -200], pitch); vec(ff[0] + 10, ff[1], 190 * sm(Fo - 0.4, Fo + 0.2, u), 0, GREEN, sm(Fo - 0.4, Fo - 0.1, u), 22);
      const fw = toScreen([WB, -WR * 2 - 40], pitch); vec(fw[0], fw[1], 0, -60 * sm(Li - 0.3, Li + 0.2, u), RED, sm(Li - 0.3, Li, u), 12); });
    L.push(() => tag("MORE POWER", 510, TY, GREEN, sm(Po - 0.1, Po + 0.15, u) * (1 - sm(Fo - 0.25, Fo - 0.05, u))));
    L.push(() => tag("GOES FORWARD", 510, TY, GREEN, sm(Fo - 0.1, Fo + 0.15, u) * (1 - sm(Li - 0.25, Li - 0.05, u))));
    L.push(() => tag("NOT INTO THE AIR", 510, TY, RED, sm(Li - 0.1, Li + 0.15, u)));
  }
  if (id === "s6") {
    const Le = at("s6", "leaning"), Ta = at("s6", "tank"), Sa = at("s6", "same");
    drop = 0; line = VIOLET; lights = 0; fwd = sm(Le - 0.1, Ta + 0.2, u); dotA = 1; refA = sm(Le, Le + 0.3, u) * 0.8;
    L.push(() => tag("YOUR BIKE", 510, TY, VIOLET, sm(-0.3, 0, u) * (1 - sm(Le - 0.25, Le - 0.05, u))));
    L.push(() => tag("LEAN OVER THE TANK", 510, TY, GREEN, sm(Le - 0.1, Le + 0.15, u) * (1 - sm(Sa - 0.25, Sa - 0.05, u)), 52));
    L.push(() => tag("SAME EFFECT", 510, TY, GREEN, sm(Sa - 0.1, Sa + 0.15, u)));
    L.push(() => { const p0 = toScreen(comLocal(0, 0), 0), p1 = toScreen(comLocal(0, fwd), 0); vec(p0[0], p0[1] + 50, Math.max(0, p1[0] - p0[0]) * 3, 0, GREEN, fwd, 10); });
  }
  if (id === "s7" || id === "s8") { drop = 0; fwd = 1; line = GREEN; lights = 0; }

  set(t, scroll, lights);
  bike(pitch, drop, fwd, line, { ring, shockRing: ring, wheelSpin: spin });
  if (dotA > 0) dot(drop, fwd, pitch, dotA, refA);
  L.forEach((f) => f());

  if (id === "s1") words(["WHY DOES", "THE BACK SINK?"], RED, 390, -0.6, 1, 160, Math.max(flash(u, at("s1", "sink")), flash(u, at("s1", "back"))));
  if (id === "s7") {
    x.save(); x.fillStyle = "rgba(5,11,24,0.82)"; x.fillRect(0, 0, 1080, 1920); x.restore();
    words(["HARD START?"], ORANGE, 600, 0.0, 1, 150, flash(u, at("s7", "start")));
    words(["BODY FORWARD,", "THROTTLE SMOOTH."], ORANGE, 930, at("s7", "body") - 0.05, 1, 140, flash(u, at("s7", "smooth")));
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
window.__hf.buildReady["motogp-squat"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
