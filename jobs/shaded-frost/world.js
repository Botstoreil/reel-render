// shaded-frost (Apex 72, TikTok, NEVER) - THERMAL CAMERA style: dark HUD, a left-hand bend seen from above in false
// colour, sunlit tarmac glows amber, the strip in the shade of trees glows icy blue with frost sparkles. s2-s3 red bike
// leans in at usual speed, hits the blue strip, front slides out, red X. s4-s6 green bike: scan beam finds the shade,
// slows before it (speed bar), crosses upright. Time only from hf-seek.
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
const RED = "#ff3b4a", GREEN = "#2fe08a", VIOLET = "#9a7bff", ORANGE = "#ff9a1f", WHITE = "#ffffff", BG = "#070b14", ICE = "#5cc8ff", AMBER = "#ffb23d";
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
      x.lineWidth = Math.max(12, px * 0.16); x.strokeStyle = "#000"; x.strokeText(p, 0, 0);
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
  x.shadowColor = color; x.shadowBlur = 30;
  x.fillStyle = rgba(BG, 0.85); rr(-w / 2, -h / 2, w, h, 12); x.fill();
  x.shadowBlur = 0; x.strokeStyle = color; x.lineWidth = 6; rr(-w / 2, -h / 2, w, h, 12); x.stroke();
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = color; x.fillText(txt, 0, 3);
  x.restore();
}

// ---------- the bend: cubic bezier from bottom, curving up and to the left ----------
const P0 = [640, 1520], P1 = [660, 1020], P2 = [600, 760], P3 = [170, 600];
function bz(t) {
  const m = 1 - t;
  const X = m * m * m * P0[0] + 3 * m * m * t * P1[0] + 3 * m * t * t * P2[0] + t * t * t * P3[0];
  const Y = m * m * m * P0[1] + 3 * m * m * t * P1[1] + 3 * m * t * t * P2[1] + t * t * t * P3[1];
  const dx = 3 * m * m * (P1[0] - P0[0]) + 6 * m * t * (P2[0] - P1[0]) + 3 * t * t * (P3[0] - P2[0]);
  const dy = 3 * m * m * (P1[1] - P0[1]) + 6 * m * t * (P2[1] - P1[1]) + 3 * t * t * (P3[1] - P2[1]);
  const L = Math.hypot(dx, dy) || 1;
  return [X, Y, Math.atan2(dy, dx), -dy / L, dx / L];       // x, y, heading, normal (points right of travel... outward of a left bend)
}
const SH0 = 0.42, SH1 = 0.70;                                  // the shaded stretch
function roadPath() { x.beginPath(); x.moveTo(P0[0], P0[1]); x.bezierCurveTo(P1[0], P1[1], P2[0], P2[1], P3[0], P3[1]); }
function shadePoly(grow = 0) {
  x.beginPath();
  for (let i = 0; i <= 20; i++) { const t = lerp(SH0, SH1, i / 20), b = bz(t); x.lineTo(b[0] - b[3] * (150 + grow), b[1] - b[4] * (150 + grow)); }
  for (let i = 20; i >= 0; i--) { const t = lerp(SH0, SH1, i / 20), b = bz(t); x.lineTo(b[0] + b[3] * (330 + grow), b[1] + b[4] * (330 + grow)); }
  x.closePath();
}
function trees() {
  for (const [t, o, r] of [[0.46, 270, 62], [0.56, 300, 78], [0.66, 265, 58]]) {
    const b = bz(t), X = b[0] + b[3] * o, Y = b[1] + b[4] * o;
    x.fillStyle = "#16301f"; x.beginPath(); x.arc(X, Y, r, 0, Math.PI * 2); x.fill();
    x.strokeStyle = "#2c5b3a"; x.lineWidth = 6; x.stroke();
    x.fillStyle = "#24472f"; x.beginPath(); x.arc(X - r * 0.25, Y - r * 0.25, r * 0.45, 0, Math.PI * 2); x.fill();
  }
}
function scene(t, iceA, scanA) {
  x.fillStyle = BG; x.fillRect(0, 0, 1080, 1920);
  // false-colour ground
  const g = x.createRadialGradient(780, 1300, 100, 600, 1000, 1100); g.addColorStop(0, "#3a1d0c"); g.addColorStop(1, "#140c18");
  x.fillStyle = g; x.fillRect(0, 440, 1080, 1100);
  // sunlit road
  x.lineCap = "round"; roadPath(); x.strokeStyle = "#8a4a12"; x.lineWidth = 200; x.stroke();
  roadPath(); x.strokeStyle = AMBER; x.globalAlpha = 0.55; x.lineWidth = 170; x.stroke(); x.globalAlpha = 1;
  // shade: cold blue, clipped
  x.save(); shadePoly(); x.clip();
  x.fillStyle = "#081a33"; x.fillRect(0, 0, 1080, 1920);
  roadPath(); x.strokeStyle = "#0f3e6e"; x.lineWidth = 200; x.stroke();
  roadPath(); x.strokeStyle = ICE; x.globalAlpha = 0.35 + 0.35 * iceA; x.lineWidth = 170; x.stroke(); x.globalAlpha = 1;
  // frost sparkles
  if (iceA > 0) {
    x.fillStyle = WHITE;
    for (let i = 0; i < 70; i++) {
      const tt = lerp(SH0, SH1, ((i * 37) % 100) / 100), b = bz(tt), o = ((i * 53) % 160) - 80;
      const tw = 0.5 + 0.5 * Math.sin(t * 6 + i);
      x.globalAlpha = iceA * tw; x.fillRect(b[0] + b[3] * o - 3, b[1] + b[4] * o - 3, 6, 6);
    }
    x.globalAlpha = 1;
  }
  x.restore();
  // centre line
  x.setLineDash([30, 26]); roadPath(); x.strokeStyle = rgba(WHITE, 0.6); x.lineWidth = 6; x.stroke(); x.setLineDash([]);
  trees();
  // scan outline of the shade
  if (scanA > 0) {
    x.save(); x.globalAlpha = scanA; x.setLineDash([22, 14]); x.lineDashOffset = -t * 60; shadePoly(10); x.strokeStyle = VIOLET; x.lineWidth = 8; x.stroke(); x.restore();
  }
  // HUD
  x.strokeStyle = rgba(WHITE, 0.5); x.lineWidth = 5;
  for (const [X, Y, sx, sy] of [[90, 470, 1, 1], [930, 470, -1, 1], [90, 1530, 1, -1], [930, 1530, -1, -1]]) { x.beginPath(); x.moveTo(X, Y + sy * 50); x.lineTo(X, Y); x.lineTo(X + sx * 50, Y); x.stroke(); }
  x.font = FONT(26); x.fillStyle = rgba(WHITE, 0.6); x.textAlign = "left"; x.textBaseline = "top";
  x.fillText("THERMAL  ROAD VIEW", 110, 1550);
  x.fillStyle = (Math.floor(t * 2) % 2) ? RED : rgba(RED, 0.3); x.beginPath(); x.arc(870, 1567, 10, 0, Math.PI * 2); x.fill();
  // legend
  x.fillStyle = AMBER; x.fillRect(110, 1600, 40, 26); x.fillStyle = rgba(WHITE, 0.75); x.fillText("SUN = DRY", 165, 1598);
  x.fillStyle = ICE; x.fillRect(450, 1600, 40, 26); x.fillStyle = rgba(WHITE, 0.75); x.fillText("SHADE = COLD", 505, 1598);
}
function bike(X, Y, head, c, lean = 0) {
  x.save(); x.translate(X, Y); x.rotate(head); x.scale(1.5, 1.5);
  x.shadowColor = c; x.shadowBlur = 25;
  x.fillStyle = "#111"; rr(26, -7, 30, 14, 6); x.fill(); rr(-58, -8, 32, 16, 6); x.fill();
  x.fillStyle = c; x.beginPath(); x.moveTo(36, 0); x.lineTo(14, -18); x.lineTo(-38, -15); x.lineTo(-46, 0); x.lineTo(-38, 15); x.lineTo(14, 18); x.closePath(); x.fill();
  x.shadowBlur = 0; x.strokeStyle = "#000"; x.lineWidth = 4; x.stroke();
  x.strokeStyle = "#000"; x.lineWidth = 6; x.beginPath(); x.moveTo(30, -26); x.lineTo(30, 26); x.stroke();
  x.fillStyle = WHITE; x.beginPath(); x.arc(-6, lean * 14, 12, 0, Math.PI * 2); x.fill();     // rider body shifts with lean
  x.restore();
}
function stampX(X, Y, a) {
  if (a <= 0) return;
  x.save(); x.translate(X, Y); const s = 1.6 - 0.6 * back(0, 1, a); x.scale(s, s); x.globalAlpha = cl(a * 1.3);
  x.shadowColor = RED; x.shadowBlur = 30; x.strokeStyle = RED; x.lineWidth = 26; x.lineCap = "round";
  x.beginPath(); x.moveTo(-80, -80); x.lineTo(80, 80); x.moveTo(80, -80); x.lineTo(-80, 80); x.stroke();
  x.restore();
}
function check(X, Y, a) {
  if (a <= 0) return;
  x.save(); x.translate(X, Y); const s = 0.6 + 0.4 * back(0, 1, a); x.scale(s, s); x.globalAlpha = cl(a * 1.3);
  x.shadowColor = GREEN; x.shadowBlur = 30; x.strokeStyle = GREEN; x.lineWidth = 26; x.lineCap = "round"; x.lineJoin = "round";
  x.beginPath(); x.moveTo(-70, 0); x.lineTo(-20, 50); x.lineTo(80, -60); x.stroke(); x.restore();
}
function speedBar(v, c, a) {   // v 0..1
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.font = FONT(26); x.fillStyle = rgba(WHITE, 0.8); x.textAlign = "left"; x.textBaseline = "bottom";
  x.fillText("SPEED", 110, 1430); x.fillStyle = rgba(WHITE, 0.15); rr(110, 1440, 420, 30, 12); x.fill();
  x.fillStyle = c; rr(110, 1440, Math.max(30, 420 * v), 30, 12); x.fill(); x.restore();
}

function frame(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  let p = 0, col = RED, iceA = 0.4, scanA = 0, off = [0, 0], spin = 0, lean = 0, spd = 0.85, spdA = 0, spdC = RED;
  const L = [];

  if (id === "s1") { p = lerp(0, 0.14, cl(u / d)); }
  if (id === "s2") {
    const Dr = at("s2", "dry", 1, 0.2), Le = at("s2", "lean", 1, 0.55), Us = at("s2", "usual", 1, 0.75);
    p = lerp(0.14, 0.42, cl(u / d)); lean = sm(Le - 0.2, Le + 0.3, u); spdA = sm(Us - 0.3, Us, u);
    L.push(() => tag("DRY IN THE SUN", 510, TY, AMBER, sm(Dr - 0.1, Dr + 0.15, u) * (1 - sm(Us - 0.25, Us - 0.05, u)), 60));
    L.push(() => tag("USUAL SPEED", 510, TY, RED, sm(Us - 0.1, Us + 0.15, u), 60));
  }
  if (id === "s3") {
    const Sh = at("s3", "shade", 1, 0.2), Ic = at("s3", "icy", 1, 0.5), Fr = at("s3", "front", 1, 0.7), Sl = at("s3", "slides", 1, 0.8);
    iceA = 0.4 + 0.6 * sm(Sh - 0.2, Ic + 0.2, u); lean = 1; spdA = 1;
    const k = sm(Fr - 0.15, Sl + 0.5, u);
    p = 0.42 + 0.1 * sm(0, Fr, u) + 0.03 * k;
    const b = bz(p); off = [b[3] * 190 * k, b[4] * 190 * k]; spin = 1.3 * k;
    L.push(() => tag("DAMP + ICY", 510, TY, ICE, sm(Ic - 0.25, Ic, u) * (1 - sm(Fr - 0.25, Fr - 0.05, u)), 64));
    L.push(() => tag("FRONT SLIDES OUT", 510, TY, RED, sm(Fr - 0.1, Fr + 0.15, u), 58));
    L.push(() => { const B = bz(p); stampX(B[0] + off[0], B[1] + off[1], sm(Sl, Sl + 0.3, u)); });
  }
  if (id === "s4" || id === "s5" || id === "s6") { col = GREEN; spdC = GREEN; }
  if (id === "s4") {
    const Lo = at("s4", "look", 1, 0.2), Tr = at("s4", "trees", 1, 0.5), Wa = at("s4", "walls", 1, 0.65), Br = at("s4", "bridges", 1, 0.85);
    p = lerp(0, 0.18, cl(u / d)); scanA = sm(Lo, Lo + 0.4, u); spd = 0.7; spdA = 1;
    L.push(() => tag("LOOK FOR SHADOWS", 510, TY, VIOLET, sm(Lo - 0.1, Lo + 0.15, u) * (1 - sm(Tr - 0.25, Tr - 0.05, u)), 56));
    L.push(() => tag("TREES", 510, TY, VIOLET, sm(Tr - 0.1, Tr + 0.1, u) * (1 - sm(Wa - 0.2, Wa - 0.05, u)), 70));
    L.push(() => tag("WALLS", 510, TY, VIOLET, sm(Wa - 0.1, Wa + 0.1, u) * (1 - sm(Br - 0.2, Br - 0.05, u)), 70));
    L.push(() => tag("BRIDGES", 510, TY, VIOLET, sm(Br - 0.1, Br + 0.1, u), 70));
    L.push(() => { // scan beam from the bike to the shade
      const a = scanA; if (a <= 0) return; const B = bz(p), T = bz(0.55);
      x.save(); x.globalAlpha = a * 0.35; x.fillStyle = VIOLET; x.beginPath(); x.moveTo(B[0], B[1]);
      x.lineTo(T[0] - T[3] * 170, T[1] - T[4] * 170); x.lineTo(T[0] + T[3] * 330, T[1] + T[4] * 330); x.closePath(); x.fill(); x.restore();
    });
  }
  if (id === "s5") {
    const Sl = at("s5", "slow", 1, 0.1), Up = at("s5", "upright", 1, 0.85);
    p = lerp(0.18, 0.42, sm(0, d, u) * 0.8 + 0.2 * cl(u / d)); scanA = 1; spd = lerp(0.7, 0.3, sm(Sl, Sl + 0.9, u)); spdA = 1;
    L.push(() => tag("SLOW DOWN BEFORE", 510, TY, GREEN, sm(Sl - 0.1, Sl + 0.15, u) * (1 - sm(Up - 0.3, Up - 0.05, u)), 56));
    L.push(() => tag("BIKE UPRIGHT", 510, TY, GREEN, sm(Up - 0.1, Up + 0.15, u), 62));
  }
  if (id === "s6") {
    const Br = at("s6", "braking", 1, 0.35), St = at("s6", "steering", 1, 0.75);
    p = lerp(0.42, 0.98, cl(u / d)); scanA = 1 - sm(d - 0.4, d, u); spd = 0.3; spdA = 1; iceA = 0.8;
    L.push(() => tag("NO HARD BRAKING", 510, TY, GREEN, sm(Br - 0.25, Br, u) * (1 - sm(St - 0.25, St - 0.05, u)), 58));
    L.push(() => tag("NO SHARP STEERING", 510, TY, GREEN, sm(St - 0.1, St + 0.15, u), 54));
    L.push(() => { const B = bz(0.98); check(B[0] + 60, B[1] - 150, sm(d - 0.8, d - 0.4, u)); });
  }
  if (id === "s7" || id === "s8") { col = GREEN; p = 0.98; }

  scene(t, iceA, scanA);
  const B = bz(p);
  bike(B[0] + off[0], B[1] + off[1], B[2] + spin, col, lean);
  speedBar(spd, spdC, spdA);
  L.forEach((f) => f());

  if (id === "s1") words(["NEVER TRUST A", "SHADED BEND"], RED, 360, -0.6, 1, 150, Math.max(flash(u, at("s1", "never", 1, 0.4)), flash(u, at("s1", "shady", 1, 0.7))));
  if (id === "s7") {
    x.save(); x.fillStyle = rgba(BG, 0.9); x.fillRect(0, 0, 1080, 1920); x.restore();
    words(["SUN DRIES THE ROAD."], ORANGE, 660, 0.0, 1, 150, flash(u, at("s7", "dries", 1, 0.3)));
    words(["SHADE DOESN'T."], ORANGE, 900, at("s7", "shade", 1, 0.55) - 0.05, 1, 160, flash(u, at("s7", "doesn", 1, 0.8)));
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
window.__hf.buildReady["shaded-frost"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
