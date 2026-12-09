// motogp-wings (Apex 63, TikTok, MotoGP explainer M3) - WIND TUNNEL style: a generic race bike in side profile inside
// a dark wind tunnel, white-cyan smoke streamlines flowing past it. s2-s3 no wings: throttle open, the front wheel lifts,
// the power arrow points at the sky, the rider backs off. s4 the wings pop on: the streamlines behind them bend up and a
// big downforce arrow pushes the nose down. s5 full throttle, front stays down, power arrow forward. s6 a road bike with
// no wings and a throttle dial that rolls on smoothly. Generic bike only, no logos. Time only from hf-seek.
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
function vec(X, Y, dx, dy, c, a, w = 16) {
  if (a <= 0) return;
  const L = Math.hypot(dx, dy); if (L < 2) return;
  const ux = dx / L, uy = dy / L, ex = X + dx, ey = Y + dy, hs = Math.min(46, L * 0.5);
  x.save(); x.globalAlpha = a; x.strokeStyle = c; x.fillStyle = c; x.lineWidth = w; x.lineCap = "round"; x.shadowColor = c; x.shadowBlur = 20;
  x.beginPath(); x.moveTo(X, Y); x.lineTo(ex - ux * hs * 0.6, ey - uy * hs * 0.6); x.stroke();
  x.beginPath(); x.moveTo(ex, ey); x.lineTo(ex - ux * hs - uy * hs * 0.6, ey - uy * hs + ux * hs * 0.6); x.lineTo(ex - ux * hs + uy * hs * 0.6, ey - uy * hs - ux * hs * 0.6); x.closePath(); x.fill();
  x.restore();
}

// ---------- wind tunnel ----------
const GY = 1080, P0 = [250, GY];            // ground line, rear tyre contact (pitch pivot)
function tunnel() {
  const g = x.createLinearGradient(0, 300, 0, GY);
  g.addColorStop(0, "#030713"); g.addColorStop(1, "#0b1430");
  x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
  // tunnel ribs
  x.strokeStyle = "rgba(111,216,255,0.08)"; x.lineWidth = 3;
  for (let X = 40; X < 1080; X += 120) { x.beginPath(); x.moveTo(X, 300); x.lineTo(X, GY); x.stroke(); }
  x.fillStyle = "#0a0f1c"; x.fillRect(0, GY, 1080, 1920 - GY);
  glow(CYAN, 14, () => { x.strokeStyle = rgba(CYAN, 0.7); x.lineWidth = 4; x.beginPath(); x.moveTo(0, GY); x.lineTo(1080, GY); x.stroke(); });
  // rolling road marks
  x.fillStyle = rgba(WHITE, 0.25);
  for (let i = 0; i < 12; i++) x.fillRect(((i * 120 - curT * 900) % 1440 + 1440) % 1440 - 180, GY + 24, 60, 8);
}
let curT = 0;
// local bike coords: origin = rear contact, +x forward (right), up = -y
const toS = (lx, ly, pitch) => [P0[0] + lx * Math.cos(pitch) - ly * Math.sin(pitch), P0[1] + lx * Math.sin(pitch) + ly * Math.cos(pitch)];
const WING = [395, -215];                   // wing position on the fairing
function wheel(cx, cy, c) {
  x.fillStyle = "#0b0d12"; x.beginPath(); x.arc(cx, cy, 82, 0, Math.PI * 2); x.fill();
  x.strokeStyle = "#4a556c"; x.lineWidth = 8; x.beginPath(); x.arc(cx, cy, 58, 0, Math.PI * 2); x.stroke();
  x.strokeStyle = c; x.lineWidth = 5;
  for (let i = 0; i < 5; i++) { const a = curT * 14 + (i * Math.PI * 2) / 5; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * 54, cy + Math.sin(a) * 54); x.stroke(); }
}
function bike(pitch, wings, kind, outline) {
  x.save(); x.translate(P0[0], P0[1]); x.rotate(pitch);
  const body = kind === "road" ? "#8f7cf0" : "#dfe7f7";
  wheel(0, -82, kind === "road" ? VIOLET : CYAN); wheel(330, -82, kind === "road" ? VIOLET : CYAN);
  x.strokeStyle = "#5a6680"; x.lineWidth = 16; x.lineCap = "round";
  x.beginPath(); x.moveTo(0, -82); x.lineTo(130, -150); x.stroke();                           // swingarm
  x.lineWidth = 12; x.beginPath(); x.moveTo(330, -82); x.lineTo(295, -270); x.stroke();        // fork
  x.fillStyle = "#2b3346"; rr(120, -200, 150, 80, 20); x.fill();                                // engine
  x.fillStyle = body; x.beginPath();                                                             // fairing + tail
  if (kind === "road") { x.moveTo(40, -230); x.lineTo(60, -270); x.lineTo(180, -260); x.lineTo(270, -300); x.lineTo(330, -280); x.lineTo(345, -210); x.lineTo(270, -170); x.lineTo(150, -190); }
  else { x.moveTo(30, -235); x.lineTo(50, -280); x.lineTo(170, -255); x.lineTo(260, -300); x.lineTo(360, -265); x.lineTo(410, -205); x.lineTo(360, -140); x.lineTo(250, -130); x.lineTo(150, -200); }
  x.closePath(); x.fill();
  x.fillStyle = "rgba(111,216,255,0.45)"; x.beginPath(); x.moveTo(275, -300); x.lineTo(320, -345); x.lineTo(350, -275); x.closePath(); x.fill(); // screen
  // rider tucked in
  x.fillStyle = "#3d475f"; x.beginPath(); x.moveTo(110, -270); x.lineTo(240, -330); x.lineTo(270, -305); x.lineTo(150, -245); x.closePath(); x.fill(); // back
  x.strokeStyle = "#3d475f"; x.lineWidth = 26; x.beginPath(); x.moveTo(140, -255); x.lineTo(205, -200); x.lineTo(160, -160); x.stroke();          // leg
  x.lineWidth = 20; x.beginPath(); x.moveTo(235, -320); x.lineTo(290, -275); x.stroke();                                                         // arm
  x.fillStyle = "#f4f7ff"; x.beginPath(); x.arc(262, -345, 36, 0, Math.PI * 2); x.fill();                                                        // helmet
  x.fillStyle = "#11141c"; x.fillRect(272, -355, 28, 12);
  if (wings > 0) {                                                                              // two stacked winglets
    const s = back(0, 1, wings);
    glow(GREEN, 26, () => { x.fillStyle = GREEN;
      for (const dy of [0, 42]) { x.save(); x.translate(WING[0], WING[1] + dy); x.scale(s, s); x.rotate(-0.22);
        x.beginPath(); x.moveTo(-70, 0); x.quadraticCurveTo(-10, 16, 40, 6); x.quadraticCurveTo(-10, -4, -70, 0); x.closePath(); x.fill(); x.restore(); } });
  }
  if (outline) glow(outline, 22, () => { x.strokeStyle = outline; x.lineWidth = 5; rr(-110, -400, 560, 420, 40); x.stroke(); });
  x.restore();
}
// smoke streamlines: flow right -> left, bend over the bike, and up behind the wings when they work
function smoke(pitch, wingK, a = 1) {
  const wp = toS(WING[0], WING[1] + 20, pitch);
  for (let i = 0; i < 13; i++) {
    const y0 = 470 + i * 46, near = Math.abs(y0 - wp[1]) < 70;
    const c = near && wingK > 0.05 ? mix(CYAN, GREEN, wingK) : CYAN;
    x.save(); x.globalAlpha = a * (near ? 0.9 : 0.45); x.strokeStyle = c; x.lineWidth = near ? 5 : 3; x.setLineDash([60, 26]); x.lineDashOffset = curT * 900 + i * 17;
    if (near && wingK > 0.05) { x.shadowColor = GREEN; x.shadowBlur = 14 * wingK; }
    x.beginPath();
    for (let X = 1080; X >= 0; X -= 12) {
      const bump = y0 > 640 ? 150 * Math.exp(-Math.pow((X - 480) / 220, 2)) * cl((y0 - 640) / 300, 0, 1) : 40 * Math.exp(-Math.pow((X - 480) / 260, 2));
      const lift = near ? wingK * 130 * sm(wp[0] + 30, wp[0] - 160, X) : 0;
      const Y = Math.min(y0 - bump - lift, GY - 20);
      X === 1080 ? x.moveTo(X, Y) : x.lineTo(X, Y);
    }
    x.stroke(); x.restore();
  }
}
function throttle(k, c, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a;
  const X0 = 110, Y0 = 520, Wd = 520;
  x.fillStyle = "rgba(5,11,24,0.9)"; rr(X0 - 16, Y0 - 16, Wd + 32, 74, 16); x.fill();
  glow(c, 16, () => { x.fillStyle = c; rr(X0, Y0, Wd * k, 42, 10); x.fill(); });
  x.font = FONT(30); x.fillStyle = WHITE; x.textAlign = "left"; x.textBaseline = "middle"; x.fillText("THROTTLE", X0 + Wd + 40, Y0 + 22);
  x.restore();
}
// s6: throttle dial, smooth roll-on curve
function dial(k, a) {
  if (a <= 0) return;
  const cx = 760, cy = 690, R0 = 120;
  x.save(); x.globalAlpha = a;
  x.fillStyle = "rgba(5,11,24,0.92)"; x.beginPath(); x.arc(cx, cy, R0 + 30, 0, Math.PI * 2); x.fill();
  x.strokeStyle = rgba(WHITE, 0.3); x.lineWidth = 18; x.beginPath(); x.arc(cx, cy, R0, Math.PI * 0.75, Math.PI * 2.25); x.stroke();
  glow(GREEN, 18, () => { x.strokeStyle = GREEN; x.lineWidth = 18; x.beginPath(); x.arc(cx, cy, R0, Math.PI * 0.75, Math.PI * 0.75 + Math.PI * 1.5 * k); x.stroke(); });
  const an = Math.PI * 0.75 + Math.PI * 1.5 * k;
  x.strokeStyle = WHITE; x.lineWidth = 8; x.lineCap = "round"; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(an) * (R0 - 26), cy + Math.sin(an) * (R0 - 26)); x.stroke();
  x.font = FONT(28); x.fillStyle = WHITE; x.textAlign = "center"; x.fillText("RIGHT HAND", cx, cy + R0 + 64);
  x.restore();
}

function frame(t) {
  const { id, u, d } = sceneOf(t);
  curU = u; curT = t;
  x.setTransform(1, 0, 0, 1, 0, 0);
  tunnel();
  const L = [];
  let pitch = 0, wings = 1, wingK = 0, kind = "race", outline = null, thr = null, thrC = RED;

  if (id === "s1") { wings = 1; wingK = 0.4 + 0.3 * flash(u, at("s1", "wings")); }
  if (id === "s2") {
    const Op = at("s2", "open"), Fr = at("s2", "front"), Li = at("s2", "lift");
    wings = 0; outline = RED; thr = sm(Op - 0.1, Op + 0.5, u);
    pitch = -14 * D2R * sm(Fr - 0.1, Li + 0.3, u);
    L.push(() => tag("NO WINGS", 510, TY, RED, sm(-0.1, 0.15, u) * (1 - sm(Op - 0.25, Op - 0.05, u))));
    L.push(() => tag("THROTTLE OPEN", 510, TY, RED, sm(Op - 0.1, Op + 0.15, u) * (1 - sm(Fr - 0.25, Fr - 0.05, u))));
    L.push(() => tag("FRONT WHEEL LIFTS", 510, TY, RED, sm(Fr - 0.1, Fr + 0.15, u)));
  }
  if (id === "s3") {
    const Wa = at("s3", "wastes"), Ba = at("s3", "back"), Of = at("s3", "off");
    wings = 0; outline = RED;
    pitch = -14 * D2R * (1 - sm(Ba, Of + 0.3, u));
    thr = 1 - 0.65 * sm(Ba - 0.1, Of + 0.2, u);
    L.push(() => { const c = toS(200, -200, pitch); vec(c[0], c[1], 200 * Math.cos(pitch - 0.9), 200 * Math.sin(pitch - 0.9), RED, sm(Wa - 0.2, Wa + 0.1, u) * (1 - sm(Ba, Ba + 0.3, u))); });
    L.push(() => tag("WASTES POWER", 510, TY, RED, sm(Wa - 0.1, Wa + 0.15, u) * (1 - sm(Ba - 0.25, Ba - 0.05, u))));
    L.push(() => tag("RIDER BACKS OFF", 510, TY, RED, sm(Ba - 0.1, Ba + 0.15, u)));
  }
  if (id === "s4") {
    const Ai = at("s4", "air"), Wi = at("s4", "wings"), Up = at("s4", "up"), Do = at("s4", "down");
    wings = sm(Wi - 0.3, Wi + 0.1, u); wingK = sm(Ai - 0.2, Up + 0.2, u);
    L.push(() => { const wp = toS(WING[0] - 60, WING[1] + 20, 0); vec(wp[0], wp[1] - 30, 0, -110, GREEN, sm(Up - 0.3, Up, u) * 0.9, 12); });
    L.push(() => { const wp = toS(WING[0] - 20, WING[1] - 150, 0); vec(wp[0], wp[1] - 60, 0, 190, VIOLET, sm(Do - 0.5, Do - 0.1, u), 22); });
    L.push(() => tag("WATCH THE AIR", 510, TY, GREEN, sm(-0.1, 0.15, u) * (1 - sm(Wi - 0.25, Wi - 0.05, u))));
    L.push(() => tag("WINGS PUSH AIR UP", 510, TY, GREEN, sm(Wi - 0.1, Wi + 0.15, u) * (1 - sm(Do - 0.6, Do - 0.4, u))));
    L.push(() => tag("AIR PUSHES BIKE DOWN", 510, TY, VIOLET, sm(Do - 0.5, Do - 0.25, u)));
  }
  if (id === "s5") {
    const Dn = at("s5", "downforce"), Gr = at("s5", "ground"), Po = at("s5", "power");
    wingK = 1; thr = sm(0, 0.5, u); thrC = GREEN;
    L.push(() => { const wp = toS(WING[0] - 20, WING[1] - 150, 0); vec(wp[0], wp[1] - 60, 0, 190, VIOLET, 1 - sm(Po - 0.2, Po + 0.2, u) * 0.5, 22); });
    L.push(() => { const c = toS(200, -200, 0); vec(c[0] + 160, c[1] + 40, 250 * sm(Po - 0.2, Po + 0.3, u), 0, GREEN, sm(Po - 0.2, Po, u), 22); });
    L.push(() => tag("DOWNFORCE", 510, TY, VIOLET, sm(Dn - 0.1, Dn + 0.15, u) * (1 - sm(Gr - 0.45, Gr - 0.25, u))));
    L.push(() => tag("FRONT STAYS DOWN", 510, TY, GREEN, sm(Gr - 0.35, Gr - 0.1, u) * (1 - sm(Po - 0.25, Po - 0.05, u))));
    L.push(() => tag("POWER GOES FORWARD", 510, TY, GREEN, sm(Po - 0.1, Po + 0.15, u)));
  }
  if (id === "s6") {
    const Ro = at("s6", "road"), Ha = at("s6", "hand"), Jo = at("s6", "job");
    kind = "road"; wings = 0;
    L.push(() => dial(sm(Ha - 0.1, Jo + 0.4, u) * 0.85, sm(Ha - 0.3, Ha, u)));
    L.push(() => tag("ROAD BIKE: NO WINGS", 510, TY, VIOLET, sm(Ro - 0.1, Ro + 0.15, u) * (1 - sm(Ha - 0.6, Ha - 0.4, u))));
    L.push(() => tag("YOUR RIGHT HAND", 510, TY, GREEN, sm(Ha - 0.5, Ha - 0.25, u)));
  }
  if (id === "s7" || id === "s8") { kind = "road"; wings = 0; }

  smoke(pitch, wingK, kind === "road" ? 0.6 : 1);
  bike(pitch, wings, kind, outline);
  if (thr !== null) throttle(thr, thrC, 1);
  L.forEach((f) => f());

  if (id === "s1") words(["WHY DO BIKES", "HAVE WINGS?"], RED, 400, -0.6, 1, 160, Math.max(flash(u, at("s1", "bikes")), flash(u, at("s1", "wings"))));
  if (id === "s7") {
    x.save(); x.fillStyle = "rgba(5,11,24,0.8)"; x.fillRect(0, 0, 1080, 1920); x.restore();
    words(["FRONT LIFTING?", "ROLL ON SMOOTHLY."], ORANGE, 660, 0.0, 1, 140, flash(u, at("s7", "smoothly")));
    words(["DON'T SNAP IT."], ORANGE, 960, at("s7", "don't") - 0.05, 1, 140, flash(u, at("s7", "snap")));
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
window.__hf.buildReady["motogp-wings"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
