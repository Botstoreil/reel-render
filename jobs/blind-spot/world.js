// blind-spot (Apex 95, TikTok, NEVER) - RETRO 8-BIT ARCADE style: a pixel-art top-down highway drawn on a 270x480
// canvas and scaled up 4x with no smoothing, scrolling lane dashes and pixel trees, CRT scanlines, pixel hearts for lives.
// A car in the middle lane, the rider in the right lane beside its back door. s2 a red BLIND SPOT zone and the green
// views of the car's mirrors that miss him. s3 the car signals and slides right into him: pixel crash, a heart lost, X.
// s4 green: he passes the car, then drops back into the mirror view. s5 a big mirror close-up with the driver's eyes.
// s6 a green escape lane beside him and a tick. Time only from hf-seek.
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
const off = document.createElement("canvas"); off.width = 270; off.height = 480;
const p = off.getContext("2d");
const RED = "#ff3b3b", GREEN = "#38e07b", ORANGE = "#ff9a2e", WHITE = "#ffffff", BG = "#0d0b1a", VIOLET = "#9b7bff";
const FONT = (px) => `900 ${px}px Inter, Arial, sans-serif`;
function rr(X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const rgba = (h, a) => { const [r, g, b] = hx(h); return `rgba(${r},${g},${b},${a})`; };

let curU = 0;
function words(lines, color, cy, t0, a = 1, maxPx = 150, flashK = 0, stroke = BG) {
  if (a <= 0) return;
  x.save(); x.textAlign = "center"; x.textBaseline = "middle"; x.lineJoin = "round";
  const sizes = lines.map((L) => { x.font = FONT(100); const n = L.split(" ").length - 1; return Math.min(maxPx, (830 / (x.measureText(L).width + n * 18)) * 100); });
  const tot = sizes.reduce((s, q) => s + q * 1.06, 0);
  let y = cy - tot / 2, wi = 0;
  lines.forEach((L, li) => {
    const px = sizes[li]; x.font = FONT(px);
    const parts = L.split(" "), sp = Math.max(x.measureText(" ").width, px * 0.32);
    const ws = parts.map((q) => x.measureText(q).width), full = ws.reduce((s, w) => s + w, 0) + sp * (parts.length - 1);
    let X = 540 - full / 2; const Y = y + px * 0.53;
    parts.forEach((q, i) => {
      const s0 = t0 + wi * 0.07, kk = back(s0, s0 + 0.3, curU), o = sm(s0, s0 + 0.1, curU);
      x.save(); x.translate(X + ws[i] / 2, Y + (1 - kk) * 30); x.scale(0.5 + 0.5 * kk, 0.5 + 0.5 * kk); x.globalAlpha = a * o;
      x.lineWidth = Math.max(12, px * 0.16); x.strokeStyle = stroke; x.strokeText(q, 0, 0);
      x.fillStyle = flashK > 0.05 ? "#ffffff" : color; x.fillText(q, 0, 0);
      x.restore();
      X += ws[i] + sp; wi++;
    });
    y += px * 1.06;
  });
  x.restore();
}
const TY = 300;
function tag(txt, X, Y, color, a, px = 56) {      // arcade banner: dark box, pixel-hard border
  if (a <= 0) return;
  x.save(); x.font = FONT(px);
  const w = x.measureText(txt).width + 60, h = px * 1.6, s = 0.7 + 0.3 * back(0, 1, a);
  X = cl(X, 80 + w / 2, 920 - w / 2);
  x.translate(X, Y); x.scale(s, s); x.globalAlpha = Math.min(1, a * 1.5);
  x.fillStyle = "rgba(8,6,20,0.92)"; x.fillRect(-w / 2, -h / 2, w, h);
  x.strokeStyle = color; x.lineWidth = 8; x.strokeRect(-w / 2, -h / 2, w, h);
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = color; x.fillText(txt, 0, 3);
  x.restore();
}
function stampX(X, Y, a) {
  if (a <= 0) return;
  x.save(); x.translate(X, Y); const s = 1.6 - 0.6 * back(0, 1, a); x.scale(s, s); x.globalAlpha = cl(a * 1.3);
  x.fillStyle = RED; for (let i = -5; i <= 5; i++) { x.fillRect(i * 16 - 12, i * 16 - 12, 24, 24); x.fillRect(i * 16 - 12, -i * 16 - 12, 24, 24); }
  x.restore();
}
function check(X, Y, a) {
  if (a <= 0) return;
  x.save(); x.translate(X, Y); const s = 0.6 + 0.4 * back(0, 1, a); x.scale(s, s); x.globalAlpha = cl(a * 1.3);
  x.fillStyle = GREEN; [[-64, 0], [-48, 16], [-32, 32], [-16, 48], [0, 32], [16, 16], [32, 0], [48, -16], [64, -32], [80, -48]].forEach(([a1, b1]) => x.fillRect(a1 - 12, b1 - 12, 24, 24));
  x.restore();
}

// ---------- pixel world (270 x 480) ----------
const L1 = 95, L2 = 135, L3 = 175;            // lane centres
function world(t, scroll) {
  p.fillStyle = "#1f6b3a"; p.fillRect(0, 0, 270, 480);
  for (let i = 0; i < 90; i++) { const gx = (i * 53) % 270, gy = ((i * 97 + scroll) % 520) - 20; p.fillStyle = i % 2 ? "#23794a" : "#1a5c33"; p.fillRect(gx, gy, 3, 3); }
  p.fillStyle = "#3a3d47"; p.fillRect(72, 0, 126, 480);
  p.fillStyle = "#e8e8e8"; p.fillRect(72, 0, 3, 480); p.fillRect(195, 0, 3, 480);
  p.fillStyle = "#f2d14b";
  for (let k = 0; k < 14; k++) { const y = ((k * 40 + scroll) % 560) - 40; p.fillRect(114, y, 2, 20); p.fillRect(154, y, 2, 20); }
  for (let k = 0; k < 6; k++) {                 // pixel trees on both sides
    const y = ((k * 95 + scroll) % 570) - 45;
    [28, 236].forEach((tx, s) => { const yy = y + s * 40; p.fillStyle = "#0f3d22"; p.fillRect(tx - 9, yy - 9, 18, 18); p.fillStyle = "#2f9a57"; p.fillRect(tx - 7, yy - 11, 14, 14); p.fillStyle = "#4cc276"; p.fillRect(tx - 4, yy - 9, 6, 6); });
  }
}
function car(cx, cy, col, sig, t, driver = true) {
  cx = Math.round(cx); cy = Math.round(cy);
  p.fillStyle = "#111"; [[-12, -15], [9, -15], [-12, 10], [9, 10]].forEach(([a1, b1]) => p.fillRect(cx + a1, cy + b1, 3, 8));
  p.fillStyle = col; p.fillRect(cx - 10, cy - 22, 20, 44);
  p.fillStyle = "rgba(0,0,0,0.25)"; p.fillRect(cx - 10, cy + 14, 20, 2);
  p.fillStyle = "#8fe3ff"; p.fillRect(cx - 8, cy - 14, 16, 6);
  p.fillStyle = "#5aa9c9"; p.fillRect(cx - 8, cy + 9, 16, 4);
  p.fillStyle = "rgba(255,255,255,0.18)"; p.fillRect(cx - 8, cy - 8, 16, 16);
  if (driver) { p.fillStyle = "#2a1d14"; p.fillRect(cx - 6, cy - 6, 4, 4); }
  p.fillStyle = col; p.fillRect(cx - 13, cy - 11, 3, 2); p.fillRect(cx + 10, cy - 11, 3, 2);   // mirrors
  p.fillStyle = "#fff6a8"; p.fillRect(cx - 9, cy - 23, 4, 2); p.fillRect(cx + 5, cy - 23, 4, 2);
  p.fillStyle = "#ff2a2a"; p.fillRect(cx - 9, cy + 21, 4, 2); p.fillRect(cx + 5, cy + 21, 4, 2);
  if (sig && Math.floor(t * 4) % 2 === 0) { p.fillStyle = ORANGE; p.fillRect(cx + 8, cy - 23, 3, 3); p.fillRect(cx + 8, cy + 20, 3, 3); }
}
function bike(cx, cy, rot = 0) {
  p.save(); p.translate(Math.round(cx), Math.round(cy)); p.rotate(rot);
  p.fillStyle = "#111"; p.fillRect(-2, -10, 4, 5); p.fillRect(-2, 5, 4, 5);
  p.fillStyle = "#3b82f6"; p.fillRect(-3, -5, 6, 10);
  p.fillStyle = "#1b2a4a"; p.fillRect(-5, -7, 10, 2);
  p.fillStyle = "#ffffff"; p.fillRect(-3, -3, 6, 6);
  p.fillStyle = "#222"; p.fillRect(-2, -3, 4, 2);
  p.restore();
}
function zone(poly, col, a) {
  if (a <= 0) return;
  p.save(); p.globalAlpha = a * (0.42 + 0.12 * Math.sin(curT * 8)); p.fillStyle = col;
  p.beginPath(); poly.forEach(([a1, b1], i) => (i ? p.lineTo(a1, b1) : p.moveTo(a1, b1))); p.closePath(); p.fill();
  p.globalAlpha = a; p.strokeStyle = col; p.lineWidth = 1; p.stroke(); p.restore();
}
function heart(X, Y, on) {
  x.fillStyle = on ? RED : "#3a3550";
  [[1, 0], [2, 0], [4, 0], [5, 0], [0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, 1], [0, 2], [1, 2], [2, 2], [3, 2], [4, 2], [5, 2], [6, 2], [1, 3], [2, 3], [3, 3], [4, 3], [5, 3], [2, 4], [3, 4], [4, 4], [3, 5]].forEach(([a1, b1]) => x.fillRect(X + a1 * 8, Y + b1 * 8, 8, 8));
}
function mirrorInset(a, rider) {    // big wing-mirror close-up with the driver's eyes
  if (a <= 0) return;
  x.save(); const s = 0.6 + 0.4 * back(0, 1, a); x.translate(520, 560); x.scale(0.8 * s, 0.8 * s); x.globalAlpha = cl(a * 1.4);
  x.strokeStyle = WHITE; x.lineWidth = 6; x.beginPath(); x.moveTo(-82, 125); x.lineTo(-82, 160); x.stroke();
  x.fillStyle = "#1c1c22"; rr(-310, -130, 620, 260, 70); x.fill();
  const g = x.createLinearGradient(0, -110, 0, 110); g.addColorStop(0, "#9fc4dc"); g.addColorStop(1, "#4c6d86");
  x.fillStyle = g; rr(-290, -110, 580, 220, 56); x.fill();
  // the driver's eyes in the glass
  x.fillStyle = "#e3a77f"; rr(-250, -80, 260, 120, 30); x.fill();
  [-180, -70].forEach((ex) => { x.fillStyle = "#fff"; x.beginPath(); x.ellipse(ex, -20, 36, 22, 0, 0, Math.PI * 2); x.fill(); x.fillStyle = "#2a1d14"; x.beginPath(); x.arc(ex + 8, -20, 14, 0, Math.PI * 2); x.fill(); });
  x.fillStyle = "#3a2516"; x.fillRect(-222, -62, 84, 12); x.fillRect(-110, -62, 84, 12);
  // the rider seen in the mirror
  if (rider > 0) { x.globalAlpha = cl(a * 1.4) * rider; x.fillStyle = "#3b82f6"; rr(120, -40, 70, 110, 16); x.fill(); x.fillStyle = "#fff"; x.beginPath(); x.arc(155, -60, 34, 0, Math.PI * 2); x.fill(); x.fillStyle = "#222"; rr(130, -70, 50, 18, 8); x.fill(); }
  x.restore();
}

let curT = 0;
function frame(t) {
  const { id, u, d } = sceneOf(t);
  curU = u; curT = t;
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.imageSmoothingEnabled = false;
  const L = [];
  const carY = 210;
  let carX = L2, sig = false, bx = L3, by = 238, brot = 0, blindA = 0, mirA = 0, crash = 0, lives = 3, escA = 0, inset = 0, insetRider = 0, bg = 0;

  if (id === "s1") { blindA = 0; }
  if (id === "s2") {
    const Be = at("s2", "behind", 1, 0.1), Mi = at("s2", "mirror", 1, 0.85), Dr = at("s2", "driver", 1, 0.5);
    blindA = sm(Be - 0.1, Be + 0.3, u); mirA = sm(Dr - 0.2, Dr + 0.2, u);
    L.push(() => tag("THE BLIND SPOT", 540, TY, RED, sm(Be - 0.1, Be + 0.15, u) * (1 - sm(Dr - 0.25, Dr - 0.05, u)), 62));
    L.push(() => tag("NOT IN ANY MIRROR", 540, TY, RED, sm(Dr - 0.1, Dr + 0.15, u), 58));
    void Mi;
  }
  if (id === "s3") {
    const Ch = at("s3", "change", 1, 0.15), In = at("s3", "into", 1, 0.75);
    blindA = 1 - sm(In, In + 0.3, u); mirA = 1 - sm(Ch, Ch + 0.4, u); sig = u < In;
    carX = lerp(L2, L3 - 22, sm(Ch + 0.2, In + 0.05, u));
    crash = sm(In - 0.02, In + 0.2, u);
    bx = L3 + 14 * crash; brot = 1.2 * crash; lives = crash > 0.5 ? 2 : 3;
    L.push(() => tag("LANE CHANGE", 540, TY, ORANGE, sm(Ch - 0.1, Ch + 0.15, u) * (1 - sm(In - 0.2, In, u)), 62));
    L.push(() => tag("RIGHT INTO YOU", 540, TY, RED, sm(In - 0.05, In + 0.15, u), 62));
    L.push(() => stampX(600, 900,sm(In + 0.1, In + 0.4, u)));
  }
  if (id >= "s4") { lives = 2; }
  if (id === "s4") {
    const St = at("s4", "stay", 1, 0.3), Pa = at("s4", "pass", 1, 0.5), Dr = at("s4", "drop", 1, 0.78);
    blindA = 0.6 * (1 - sm(Pa, Pa + 0.4, u));
    by = lerp(238, 160, sm(Pa - 0.1, Pa + 0.5, u)); by = lerp(by, 270, sm(Dr - 0.1, Dr + 0.45, u));
    mirA = sm(Dr, Dr + 0.3, u);
    L.push(() => tag("DON'T STAY THERE", 540, TY, GREEN, sm(St - 0.1, St + 0.15, u) * (1 - sm(Pa - 0.2, Pa, u)), 58));
    L.push(() => tag("PASS IT", 540, TY, GREEN, sm(Pa - 0.05, Pa + 0.15, u) * (1 - sm(Dr - 0.2, Dr, u)), 66));
    L.push(() => tag("OR DROP BACK", 540, TY, GREEN, sm(Dr - 0.05, Dr + 0.15, u), 62));
  }
  if (id === "s5") {
    const Ey = at("s5", "eyes", 1, 0.4), Th = at("s5", "they", 1, 0.7);
    by = 270; mirA = 1; inset = sm(0.0, 0.35, u); insetRider = sm(Th - 0.2, Th + 0.1, u);
    L.push(() => tag("SEE THEIR EYES?", 540, TY, GREEN, sm(Ey - 0.2, Ey + 0.05, u) * (1 - sm(Th - 0.25, Th - 0.05, u)), 62));
    L.push(() => tag("THEY SEE YOU", 540, TY, GREEN, sm(Th - 0.1, Th + 0.15, u), 66));
  }
  if (id === "s6") {
    const Ro = at("s6", "room", 1, 0.6), Aw = at("s6", "away", 1, 0.85);
    by = 270; mirA = 1; escA = sm(Ro - 0.2, Ro + 0.2, u);
    L.push(() => tag("WHERE THEY SEE YOU", 540, TY, GREEN, sm(0, 0.2, u) * (1 - sm(Ro - 0.25, Ro - 0.05, u)), 54));
    L.push(() => tag("ROOM TO GET AWAY", 540, TY, GREEN, sm(Ro - 0.1, Ro + 0.15, u), 58));
    L.push(() => check(820, 560, sm(Aw, Aw + 0.3, u)));
  }
  if (id >= "s7") { by = 270; mirA = 1; bg = 1; }

  // ---- draw the pixel world ----
  const scroll = t * 70;
  p.setTransform(1.6, 0, 0, 1.6, -120, -146);   // zoom in on the car and the rider
  world(t, scroll);
  car(L1, ((t * 26) % 620) - 60, "#d9d9d9", false, t, false);          // slower traffic in the left lane
  car(L1, ((t * 26 + 310) % 620) - 60, "#f0c03a", false, t, false);
  zone([[carX + 13, carY - 10], [carX + 30, carY + 95], [carX + 64, carY + 95], [carX + 64, carY + 90]], GREEN, mirA);
  zone([[carX - 13, carY - 10], [carX - 30, carY + 95], [carX - 50, carY + 95], [carX - 50, carY + 70]], GREEN, mirA * 0.8);
  zone([[carX + 20, carY + 2], [carX + 61, carY + 2], [carX + 61, carY + 52], [carX + 36, carY + 52]], RED, blindA);
  if (escA > 0) { p.save(); p.globalAlpha = escA; p.fillStyle = GREEN; for (let k = 0; k < 4; k++) { const yy = 270 - k * 14 - ((t * 30) % 14); p.fillRect(bx + 10, yy, 4, 4); p.fillRect(bx + 14, yy - 4, 4, 4); p.fillRect(bx + 18, yy, 4, 4); } p.restore(); }
  car(carX, carY, "#e2403a", sig, t);
  bike(bx, by + Math.sin(t * 3) * 0.6, brot);
  if (crash > 0) { p.save(); p.globalAlpha = crash * (1 - sm(d - 0.5, d, u) * 0); p.fillStyle = "#fff36b"; const c0 = [carX + 12, carY + 24]; [[0, -8], [6, -5], [8, 0], [6, 6], [0, 8], [-6, 6], [-8, 0], [-6, -5]].forEach(([a1, b1]) => p.fillRect(c0[0] + a1 * crash * 1.4 - 2, c0[1] + b1 * crash * 1.4 - 2, 4, 4)); p.restore(); }
  p.setTransform(1, 0, 0, 1, 0, 0);
  x.drawImage(off, 0, 0, 1080, 1920);
  // CRT scanlines
  x.fillStyle = "rgba(0,0,0,0.13)"; for (let y = 0; y < 1920; y += 8) x.fillRect(0, y, 1080, 3);
  if (crash > 0.05 && crash < 0.9) { x.fillStyle = `rgba(255,60,60,${0.25 * (1 - crash)})`; x.fillRect(0, 0, 1080, 1920); }
  for (let i = 0; i < 3; i++) if (id !== "s1") heart(70 + i * 66, 372, i < lives);
  mirrorInset(inset, insetRider);
  L.forEach((fn) => fn());

  if (id === "s1") words(["NEVER RIDE IN A", "CAR'S BLIND SPOT"], RED, 470, -0.6, 1, 150, Math.max(flash(u, at("s1", "never", 1, 0.3)), flash(u, at("s1", "blind", 1, 0.7))));
  if (id === "s7") {
    x.save(); x.fillStyle = rgba(BG, 0.9 * bg); x.fillRect(0, 0, 1080, 1920); x.restore();
    words(["CAN'T SEE", "THEIR MIRROR?"], ORANGE, 640, 0.0, 1, 150, flash(u, at("s7", "mirror", 1, 0.5)));
    words(["MOVE."], "#62ff9a", 940, at("s7", "move", 1, 0.75) - 0.05, 1, 190, flash(u, at("s7", "move", 1, 0.75) + 0.1));
  }
  if (id === "s8") {
    x.save(); x.fillStyle = rgba(BG, 0.96); x.fillRect(0, 0, 1080, 1920); x.restore();
    const [c1 = "DOWNLOAD", c2 = "APEX"] = BRAND.cta || [];
    words([c1], "#f4f7fa", 720, 0.1, 1, 130);
    words([c2], "#ff4d4d", 920, 0.25, 1, 170);
    if (BRAND.sub) tag(BRAND.sub, 540, 1110, GREEN, sm(0.5, 0.75, u), 50);
  }
  void VIOLET;
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["blind-spot"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
