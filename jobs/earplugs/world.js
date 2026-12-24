// earplugs (Apex 86, TikTok, NEVER) - ACOUSTIC LAB style: a deep-navy sound lab, air drawn as flowing particle streaks
// round a helmet seen from the side (an x-ray outline shows the ear inside), an analog VU noise dial and a live
// loudness waveform strip. s2-s3 red: fast wind roar wraps the helmet, the waveform fills, the needle pins in the red,
// a battery drains, the ear flickers red, X. s4-s6 green: a close-up of two fingertips rolling a foam plug thin, a big ear
// pulled up and back, the plug slides in and swells to seal, then the helmet again: the roar band shrinks, a car's horn
// still reaches the ear, needle in the green, tick. Time only from hf-seek.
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
const VIOLET = "#b98cff", RED = "#ff4d5e", GREEN = "#62ff9a", ORANGE = "#ffb13b", WHITE = "#f2f5ff", BLUE = "#6fb6ff", BG = "#070b1c";
const SKIN = "#e8b08a", FOAM = "#ffcf4a";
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
  x.fillStyle = "rgba(7,11,28,0.92)"; rr(-w / 2, -h / 2, w, h, 40); x.fill();
  x.shadowColor = color; x.shadowBlur = 16; x.strokeStyle = color; x.lineWidth = 5; rr(-w / 2, -h / 2, w, h, 40); x.stroke();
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

function lab() {
  x.fillStyle = BG; x.fillRect(0, 0, 1080, 1920);
  const g = x.createRadialGradient(500, 720, 60, 500, 720, 900); g.addColorStop(0, "rgba(111,182,255,0.10)"); g.addColorStop(1, "rgba(0,0,0,0)");
  x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
  // acoustic foam wall: faint wedge grid
  x.save(); x.strokeStyle = "rgba(111,182,255,0.05)"; x.lineWidth = 2;
  for (let X = 0; X < 1080; X += 60) for (let Y = 420; Y < 1240; Y += 60) { x.beginPath(); x.moveTo(X, Y); x.lineTo(X + 30, Y + 30); x.lineTo(X + 60, Y); x.stroke(); }
  x.restore();
}

// ---------- helmet scene ----------
const HX = 500, HY = 720, HR = 210;
function wind(t, loud, col) {   // particle streaks flowing right -> left round the helmet; loud = 0..1
  if (loud <= 0) return;
  x.save(); x.lineCap = "round";
  const N = Math.round(40 + 70 * loud);
  for (let i = 0; i < N; i++) {
    const lane = (hash(i) - 0.5) * 2;                    // -1..1 vertical lane
    const sp = (900 + 900 * loud) * (0.7 + 0.6 * hash(i + 3));
    const ph = ((t * sp / 1300) + hash(i + 7)) % 1;
    const X = 1050 - ph * 1100;
    // deflect round the helmet circle
    const dx = X - HX, base = HY + lane * 430;
    let Y = base; const r2 = dx * dx + (base - HY) * (base - HY);
    if (r2 < (HR + 80) * (HR + 80)) { const push = (HR + 80) - Math.sqrt(r2); Y += Math.sign(base - HY || 1) * push; }
    // turbulence behind the helmet (left side)
    if (X < HX - HR * 0.6) Y += Math.sin(t * 22 + i) * 26 * loud * sm(HX - HR * 0.6, HX - HR * 1.8, X);
    if (Y < 430 || Y > 1010) continue;
    const L = 40 + 90 * loud;
    x.globalAlpha = (0.25 + 0.6 * hash(i + 9)) * Math.min(1, loud * 1.5); x.strokeStyle = col; x.lineWidth = 3 + 3 * loud; x.shadowColor = col; x.shadowBlur = 8;
    x.beginPath(); x.moveTo(X, Y); x.lineTo(X + L, Y); x.stroke();
  }
  x.restore();
}
function helmet(col, earCol, earA, plug) {
  x.save();
  // shell (rider faces right)
  x.fillStyle = "#151b34"; x.strokeStyle = col; x.lineWidth = 8; x.shadowColor = col; x.shadowBlur = 16;
  x.beginPath(); x.moveTo(HX - HR, HY + 40); x.arc(HX, HY, HR, Math.PI * 0.95, Math.PI * 0.1, false);
  x.lineTo(HX + HR * 0.92, HY + HR * 0.55); x.lineTo(HX + HR * 0.55, HY + HR * 0.95); x.lineTo(HX - HR * 0.55, HY + HR * 0.95); x.closePath(); x.fill(); x.stroke();
  // visor
  x.fillStyle = rgba(BLUE, 0.25); x.beginPath(); x.moveTo(HX + HR * 0.3, HY - HR * 0.45); x.quadraticCurveTo(HX + HR * 1.05, HY - HR * 0.4, HX + HR * 0.98, HY + HR * 0.15); x.lineTo(HX + HR * 0.35, HY + HR * 0.12); x.closePath(); x.fill(); x.stroke();
  x.shadowBlur = 0;
  // x-ray ear inside
  x.globalAlpha = earA; x.setLineDash([10, 8]); x.strokeStyle = earCol; x.lineWidth = 6;
  x.beginPath(); x.ellipse(HX - 40, HY + 30, 34, 56, 0.15, 0, Math.PI * 2); x.stroke(); x.setLineDash([]);
  x.beginPath(); x.arc(HX - 40, HY + 34, 12, 0, Math.PI * 2); x.fillStyle = earCol; x.fill();
  if (plug) { x.fillStyle = FOAM; x.beginPath(); x.ellipse(HX - 40, HY + 34, 14, 14, 0, 0, Math.PI * 2); x.fill(); }
  x.restore();
}
function waveStrip(t, amp, col, a) {   // loudness waveform strip under the helmet
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; const Y = 1050;
  x.strokeStyle = rgba(col, 0.25); x.lineWidth = 2; x.beginPath(); x.moveTo(100, Y); x.lineTo(600, Y); x.stroke();
  x.strokeStyle = col; x.lineWidth = 4; x.shadowColor = col; x.shadowBlur = 12; x.beginPath();
  for (let X = 100; X <= 600; X += 4) { const k = X * 0.09 - t * 30; const v = (Math.sin(k) * 0.6 + Math.sin(k * 2.3 + 1) * 0.3 + Math.sin(k * 5.1) * 0.25 * hash(Math.floor(X / 8))) * amp * 60; X === 100 ? x.moveTo(X, Y + v) : x.lineTo(X, Y + v); }
  x.stroke(); x.font = FONT(24); x.fillStyle = rgba(col, 0.8); x.shadowBlur = 0; x.textAlign = "left"; x.fillText("NOISE AT THE EAR", 100, Y - 64 * Math.max(0.6, amp) - 10);
  x.restore();
}
function vu(level, a) {   // analog dial, level 0..1, no numbers
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; const CX = 760, CY = 1200, R = 110;
  x.fillStyle = "#0d1430"; x.beginPath(); x.arc(CX, CY, R + 18, Math.PI, 0); x.closePath(); x.fill();
  const zones = [[0, 0.55, GREEN], [0.55, 0.75, ORANGE], [0.75, 1, RED]];
  for (const [a0, a1, c] of zones) { x.strokeStyle = c; x.lineWidth = 14; x.beginPath(); x.arc(CX, CY, R, Math.PI + a0 * Math.PI, Math.PI + a1 * Math.PI); x.stroke(); }
  const ang = Math.PI + cl(level) * Math.PI;
  x.strokeStyle = WHITE; x.lineWidth = 6; x.shadowColor = WHITE; x.shadowBlur = 10; x.beginPath(); x.moveTo(CX, CY); x.lineTo(CX + Math.cos(ang) * (R - 10), CY + Math.sin(ang) * (R - 10)); x.stroke();
  x.fillStyle = WHITE; x.beginPath(); x.arc(CX, CY, 10, 0, Math.PI * 2); x.fill();
  x.restore();
}
function battery(k, a) {   // rider energy draining
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(110, 420);
  x.strokeStyle = RED; x.lineWidth = 6; x.shadowColor = RED; x.shadowBlur = 12; rr(0, 0, 150, 70, 10); x.stroke(); x.fillStyle = RED; x.fillRect(150, 22, 12, 26);
  x.fillRect(10, 10, 130 * (1 - 0.85 * k), 50); x.restore();
}
function car(t, a) {   // a car behind, horn arcs reaching the ear
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; const X = 120, Y = 930;
  x.strokeStyle = GREEN; x.lineWidth = 6; x.shadowColor = GREEN; x.shadowBlur = 12; x.fillStyle = "#0d1a22";
  x.beginPath(); x.moveTo(X - 60, Y); x.lineTo(X - 60, Y - 40); x.lineTo(X - 20, Y - 75); x.lineTo(X + 50, Y - 75); x.lineTo(X + 80, Y - 40); x.lineTo(X + 90, Y); x.closePath(); x.fill(); x.stroke();
  x.beginPath(); x.arc(X - 30, Y + 4, 16, 0, Math.PI * 2); x.arc(X + 60, Y + 4, 16, 0, Math.PI * 2); x.stroke();
  for (let i = 0; i < 3; i++) { const ph = (t * 1.6 + i / 3) % 1; x.globalAlpha = a * (1 - ph); x.beginPath(); x.arc(X + 90, Y - 40, 30 + ph * 170, -0.9, -0.1); x.stroke(); }
  x.restore();
}

// ---------- close-ups ----------
function fingers(k, a) {   // two fingertips rolling the plug; k = how thin it is (0 fat -> 1 thin)
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; const CX = 500, CY = 720;
  const roll = Math.sin(curU * 9) * 30;
  const pw = lerp(110, 60, k), pl = lerp(190, 230, k);
  // plug
  x.save(); x.translate(CX, CY); x.fillStyle = FOAM; x.shadowColor = FOAM; x.shadowBlur = 16; rr(-pl / 2, -pw / 2, pl, pw, pw / 2); x.fill();
  x.shadowBlur = 0; x.fillStyle = "rgba(0,0,0,0.12)"; for (let i = 0; i < 26; i++) x.fillRect(-pl / 2 + 10 + hash(i) * (pl - 20), -pw / 2 + 6 + hash(i + 5) * (pw - 12), 4, 4);
  x.restore();
  // thumb from below, finger from above, sliding opposite ways
  for (const [s, off] of [[-1, roll], [1, -roll]]) {
    x.save(); x.translate(CX + off, CY + s * (pw / 2 + 130)); x.fillStyle = SKIN; x.strokeStyle = GREEN; x.lineWidth = 5;
    rr(-120, -130, 240, 260, 110); x.fill(); x.stroke();
    x.fillStyle = "rgba(255,240,230,0.7)"; rr(-60, s > 0 ? -120 : 40, 120, 80, 36); x.fill();   // nail
    x.restore();
  }
  // arrows showing the roll
  x.strokeStyle = GREEN; x.lineWidth = 6; x.shadowColor = GREEN; x.shadowBlur = 10;
  x.beginPath(); x.moveTo(CX - 330, CY); x.lineTo(CX - 230, CY); x.moveTo(CX - 250, CY - 18); x.lineTo(CX - 230, CY); x.lineTo(CX - 250, CY + 18);
  x.moveTo(CX + 330, CY); x.lineTo(CX + 230, CY); x.moveTo(CX + 250, CY - 18); x.lineTo(CX + 230, CY); x.lineTo(CX + 250, CY + 18); x.stroke();
  x.restore();
}
function bigEar(pull, ins, grow, a) {   // pull 0..1 (ear lifted up and back), ins 0..1 plug travel, grow 0..1 swell
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; const CX = 480 - 20 * pull, CY = 740 - 30 * pull;
  // side of the head
  x.fillStyle = "#c48a66"; x.fillRect(0, 430, 1080, 640);
  x.save(); x.translate(CX, CY); x.rotate(-0.15 * pull);
  x.fillStyle = SKIN; x.strokeStyle = GREEN; x.lineWidth = 6;
  x.beginPath(); x.moveTo(-40, -230); x.bezierCurveTo(150, -260, 200, -40, 110, 60); x.bezierCurveTo(70, 120, 90, 200, 10, 230); x.bezierCurveTo(-60, 250, -90, 180, -70, 140);
  x.bezierCurveTo(-140, 60, -150, -200, -40, -230); x.closePath(); x.fill(); x.stroke();
  x.strokeStyle = "rgba(150,80,60,0.8)"; x.lineWidth = 8;
  x.beginPath(); x.moveTo(-10, -170); x.bezierCurveTo(100, -180, 110, -40, 60, 20); x.stroke();
  x.restore();
  // canal opening
  const ox = CX - 10, oy = CY + 10;
  x.fillStyle = "#3a1e16"; x.beginPath(); x.ellipse(ox, oy, 34, 44, 0.2, 0, Math.PI * 2); x.fill();
  // pull arrow (up and back = up-left)
  if (pull > 0.02) { x.strokeStyle = GREEN; x.lineWidth = 10; x.shadowColor = GREEN; x.shadowBlur = 14; x.globalAlpha = a * pull;
    x.beginPath(); x.moveTo(CX + 60, CY - 230); x.lineTo(CX - 70, CY - 330); x.moveTo(CX - 30, CY - 340); x.lineTo(CX - 70, CY - 330); x.lineTo(CX - 60, CY - 290); x.stroke(); x.globalAlpha = a; x.shadowBlur = 0; }
  // plug sliding in from the right
  if (ins > 0) {
    const px = lerp(880, ox + 10, ins), pw = lerp(44, 88, grow);
    x.fillStyle = FOAM; x.shadowColor = FOAM; x.shadowBlur = 14; rr(px - 20, oy - pw / 2, 180, pw, pw / 2); x.fill();
    if (grow > 0.05) { x.strokeStyle = GREEN; x.lineWidth = 5; x.globalAlpha = a * (1 - grow * 0.5);
      for (let i = 0; i < 2; i++) { x.beginPath(); x.ellipse(ox + 10, oy, 50 + 30 * grow + i * 22, 60 + 30 * grow + i * 22, 0.2, 0, Math.PI * 2); x.stroke(); } }
  }
  x.restore();
}

function frame(t) {
  const { id, u } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  const L = [];
  let loud = 0.55, wcol = BLUE, hcol = BLUE, earCol = BLUE, earA = 0.6, plug = false, amp = 0.5, scol = BLUE, level = 0.5, helmA = 1;
  let batA = 0, batK = 0, carA = 0, fingA = 0, thin = 0, earBigA = 0, pull = 0, ins = 0, grow = 0;

  if (id === "s1") { loud = 0.55 + 0.25 * sm(0.8, 2.6, u); level = loud; amp = loud; }
  if (id === "s2") {
    const Wi = at("s2", "wind", 1, 0.25), Ro = at("s2", "roars", 1, 0.3), Ho = at("s2", "hours", 1, 0.85);
    loud = lerp(0.8, 1, sm(Wi - 0.2, Ro, u)); wcol = u > Wi ? RED : BLUE; scol = wcol; amp = loud; level = 0.6 + 0.38 * sm(Wi, Ro + 0.3, u);
    L.push(() => tag("WIND ROAR", 510, TY, RED, sm(Ro - 0.15, Ro + 0.1, u) * (1 - sm(Ho - 0.3, Ho - 0.1, u)), 70));
    L.push(() => tag("FOR HOURS", 510, TY, RED, sm(Ho - 0.15, Ho + 0.1, u), 70));
  }
  if (id === "s3") {
    const No = at("s3", "noise", 1, 0.1), We = at("s3", "wears", 1, 0.2), Da = at("s3", "damage", 1, 0.65);
    loud = 1; wcol = RED; hcol = RED; scol = RED; amp = 1; level = 0.97 + 0.02 * Math.sin(u * 40); earCol = RED; earA = 0.6 + 0.4 * Math.abs(Math.sin(u * 10));
    batA = sm(We - 0.2, We, u) * (1 - sm(Da - 0.3, Da, u)); batK = sm(We, Da - 0.3, u);
    L.push(() => tag("WEARS YOU OUT", 510, TY, RED, sm(We - 0.15, We + 0.1, u) * (1 - sm(Da - 0.25, Da - 0.05, u)), 64));
    L.push(() => tag("CAN DAMAGE HEARING", 510, TY, RED, sm(Da - 0.15, Da + 0.1, u), 54));
    L.push(() => stampX(780, 540, sm(Da + 0.4, Da + 0.7, u)));
    void No;
  }
  if (id === "s4") {
    const Ro = at("s4", "roll", 1, 0.15), Th = at("s4", "thin", 1, 0.5), Fi = at("s4", "fingers", 1, 0.8);
    helmA = 1 - sm(0, 0.3, u); loud = 0.6 * helmA; fingA = sm(0.1, 0.4, u); thin = sm(Ro, Fi, u);
    L.push(() => tag("ROLL IT THIN", 510, TY, GREEN, sm(Th - 0.3, Th, u), 70));
    void Fi;
  }
  if (id === "s5") {
    const Pu = at("s5", "pull", 1, 0.05), Sl = at("s5", "slide", 1, 0.37), Ho = at("s5", "hold", 1, 0.57), Ex = at("s5", "expands", 1, 0.8);
    helmA = 0; earBigA = sm(-0.05, 0.2, u); pull = sm(Pu + 0.1, Pu + 0.5, u); ins = sm(Sl - 0.1, Sl + 0.4, u); grow = sm(Ho, Ex + 0.5, u);
    L.push(() => tag("EAR UP AND BACK", 510, TY, GREEN, sm(Pu - 0.1, Pu + 0.15, u) * (1 - sm(Sl - 0.25, Sl - 0.05, u)), 60));
    L.push(() => tag("SLIDE IT IN", 510, TY, GREEN, sm(Sl - 0.15, Sl + 0.1, u) * (1 - sm(Ho - 0.25, Ho - 0.05, u)), 70));
    L.push(() => tag("HOLD WHILE IT SWELLS", 510, TY, GREEN, sm(Ho - 0.15, Ho + 0.1, u), 50));
  }
  if (id === "s6") {
    const Tr = at("s6", "traffic", 1, 0.3), Wo = at("s6", "without", 1, 0.55);
    helmA = 1; loud = 0.3; wcol = GREEN; hcol = GREEN; scol = GREEN; earCol = GREEN; earA = 0.9; plug = true; amp = 0.28; level = 0.35;
    carA = sm(Tr - 0.3, Tr, u);
    L.push(() => tag("STILL HEAR TRAFFIC", 510, TY, GREEN, sm(Tr - 0.15, Tr + 0.1, u) * (1 - sm(Wo - 0.25, Wo - 0.05, u)), 56));
    L.push(() => tag("WITHOUT THE ROAR", 510, TY, GREEN, sm(Wo - 0.15, Wo + 0.1, u), 60));
    L.push(() => check(800, 540, sm(Wo + 0.4, Wo + 0.7, u)));
  }
  if (id === "s7" || id === "s8") { loud = 0.3; wcol = GREEN; hcol = GREEN; scol = GREEN; earCol = GREEN; plug = true; amp = 0.28; level = 0.35; }

  lab();
  if (helmA > 0) {
    x.save(); x.globalAlpha = helmA;
    wind(t, loud, wcol); helmet(hcol, earCol, earA, plug); car(t, carA);
    x.restore();
    waveStrip(t, amp, scol, helmA); vu(level, helmA);
  }
  battery(batK, batA);
  fingers(thin, fingA * (id === "s4" ? 1 : 0));
  bigEar(pull, ins, grow, earBigA * (id === "s5" ? 1 : 0));
  L.forEach((fn) => fn());

  if (id === "s1") words(["NEVER RIDE LONG", "WITHOUT EARPLUGS"], RED, 370, -0.4, 1, 120, Math.max(flash(u, at("s1", "never", 1, 0.3)), flash(u, at("s1", "earplugs", 1, 0.8))));
  if (id === "s7") {
    x.save(); x.fillStyle = rgba(BG, 0.9); x.fillRect(0, 0, 1080, 1920); x.restore();
    words(["PROTECT YOUR EARS."], ORANGE, 660, 0.0, 1, 140, flash(u, at("s7", "ears", 1, 0.35)));
    words(["WEAR EARPLUGS."], ORANGE, 900, at("s7", "wear", 1, 0.5) - 0.05, 1, 150, flash(u, at("s7", "earplugs", 1, 0.65)));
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
window.__hf.buildReady["earplugs"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
