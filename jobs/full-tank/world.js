// full-tank (Apex 100, TikTok) - built from refuel-engine (88), HOT AFTERNOON flat-vector style: orange sky, a big sun,
// the bike in side view at the pump with the tank as a cutaway. s1-s3 red: fuel filled into the neck, the sun heats the
// tank, a thermometer climbs, the fuel expands up the neck, drops seep out by the cap onto the engine and the seat, red X.
// s4-s6 green: fuel stops at the first click (CLICK burst, STOP line), a bracket marks the space left to expand, the cap
// closes, a sunny parking day: the level rises a little and stays below the line, tick. No fire. Time only from hf-seek.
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
const VIOLET = "#b98cff", RED = "#ff4d4d", GREEN = "#62ff9a", ORANGE = "#ffb13b", WHITE = "#f4f7fa", CYAN = "#5ee7ff", BG = "#140d26";
const PINK = "#ff5fd2", FUEL = "#ffcf3b";
const FONT = (px) => `900 ${px}px Inter, Arial, sans-serif`;
const MONO = (px) => `700 ${px}px "DejaVu Sans Mono", Menlo, monospace`;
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
  X = cl(X, 80 + w / 2, 925 - w / 2); Y = cl(Y, 290, 1360);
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

// ---------- the station ----------
const GY = 1420;
function station(sunK, t) {
  const g = x.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, "#2a1240"); g.addColorStop(0.45, "#a2406a"); g.addColorStop(0.7, "#e08a4a"); g.addColorStop(1, "#3a1c2a");
  x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
  // the sun (brighter + rays when sunK is high)
  x.save(); x.translate(850, 720);
  const sg = x.createRadialGradient(0, 0, 20, 0, 0, 260); sg.addColorStop(0, `rgba(255,220,120,${0.35 + 0.4 * sunK})`); sg.addColorStop(1, "rgba(255,160,60,0)");
  x.fillStyle = sg; x.beginPath(); x.arc(0, 0, 260, 0, Math.PI * 2); x.fill();
  x.fillStyle = "#ffd36b"; x.shadowColor = "#ffb13b"; x.shadowBlur = 40; x.beginPath(); x.arc(0, 0, 78, 0, Math.PI * 2); x.fill();
  x.strokeStyle = "#ffd36b"; x.lineWidth = 8; x.lineCap = "round"; x.globalAlpha = 0.3 + 0.7 * sunK;
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + t * 0.3, r0 = 100, r1 = 130 + 14 * Math.sin(t * 5 + i); x.beginPath(); x.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); x.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); x.stroke(); }
  x.restore();
  // ground
  x.fillStyle = "#3a2030"; x.fillRect(0, GY, 1080, 700);
  x.strokeStyle = rgba(CYAN, 0.5); x.lineWidth = 4; x.beginPath(); x.moveTo(0, GY); x.lineTo(1080, GY); x.stroke();
  x.save(); x.strokeStyle = "rgba(255,255,255,0.08)"; x.lineWidth = 3; for (let i = 0; i < 8; i++) { x.beginPath(); x.moveTo(i * 160 - 40, GY + 40); x.lineTo(i * 160 + 40, GY + 40); x.stroke(); } x.restore();
}
function pump(col) {
  x.save(); x.fillStyle = "#24163f"; x.strokeStyle = col; x.lineWidth = 5; x.shadowColor = col; x.shadowBlur = 14;
  rr(60, 820, 150, GY - 820, 14); x.fill(); x.stroke();
  x.fillStyle = "#0a0716"; rr(80, 860, 110, 80, 8); x.fill(); x.stroke();
  x.font = MONO(30); x.fillStyle = col; x.shadowBlur = 8; x.textAlign = "center"; x.fillText("FUEL", 135, 912);
  x.restore();
}
// bike side view. jit = engine shake offset. tankCx etc. returned for others.
const TX0 = 420, TX1 = 680, TY0 = 930, TY1 = 1050, NX = 560, NY0 = 892, CAPY = 880;
const EX0 = 470, EX1 = 640, EY0 = 1075, EY1 = 1195;
function bike(col, jit, standK, level, capOpen, engCol) {
  x.save(); x.translate(jit, -Math.abs(jit) * 0.5);
  x.lineWidth = 6; x.strokeStyle = col; x.shadowColor = col; x.shadowBlur = 12; x.lineCap = "round"; x.lineJoin = "round";
  // wheels
  for (const X of [330, 800]) { x.fillStyle = "#0c0818"; x.beginPath(); x.arc(X, GY - 125, 125, 0, Math.PI * 2); x.fill(); x.stroke(); x.beginPath(); x.arc(X, GY - 125, 40, 0, Math.PI * 2); x.stroke(); }
  // frame, fork, bars, seat, tail
  x.beginPath(); x.moveTo(330, GY - 125); x.lineTo(470, 1130); x.lineTo(690, 1100); x.lineTo(800, GY - 125); x.stroke();
  x.beginPath(); x.moveTo(690, 1100); x.lineTo(740, 900); x.lineTo(700, 860); x.moveTo(740, 900); x.lineTo(790, 880); x.stroke();
  x.fillStyle = "#24163f"; rr(260, 960, 170, 44, 18); x.fill(); x.stroke();
  x.beginPath(); x.moveTo(260, 990); x.lineTo(200, 970); x.stroke();
  // exhaust
  x.beginPath(); x.moveTo(520, 1195); x.lineTo(330, 1250); x.lineTo(220, 1236); x.stroke();
  // engine block
  x.fillStyle = "#2b1a49"; x.strokeStyle = engCol; x.shadowColor = engCol; rr(EX0, EY0, EX1 - EX0, EY1 - EY0, 14); x.fill(); x.stroke();
  x.strokeStyle = rgba(WHITE, 0.25); x.shadowBlur = 0; x.lineWidth = 3; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(EX0 + 20, EY0 + 20 + i * 20); x.lineTo(EX1 - 20, EY0 + 20 + i * 20); x.stroke(); }
  // tank cutaway
  x.lineWidth = 6; x.strokeStyle = col; x.shadowColor = col; x.shadowBlur = 12;
  x.fillStyle = "#0c0818"; rr(TX0, TY0, TX1 - TX0, TY1 - TY0, 40); x.fill();
  x.save(); rr(TX0, TY0, TX1 - TX0, TY1 - TY0, 40); x.clip();
  const lvY = lerp(TY1, TY0 - 2, Math.min(1, level)); const fg = x.createLinearGradient(0, lvY, 0, TY1); fg.addColorStop(0, FUEL); fg.addColorStop(1, "#c98a10");
  x.fillStyle = fg; x.shadowBlur = 0; x.fillRect(TX0, lvY + Math.sin(curU * 6) * 2, TX1 - TX0, TY1 - lvY + 4);
  x.restore();
  rr(TX0, TY0, TX1 - TX0, TY1 - TY0, 40); x.stroke();
  // filler neck + cap
  x.fillStyle = "#0c0818"; x.fillRect(NX - 24, NY0, 48, TY0 - NY0 + 4);
  if (level > 1) { const nY = lerp(TY0 + 6, NY0 - 4, cl((level - 1) / 0.6)); x.save(); x.fillStyle = FUEL; x.shadowBlur = 0; x.fillRect(NX - 21, nY + Math.sin(curU * 6) * 2, 42, TY0 + 8 - nY); x.restore(); }
  x.strokeRect(NX - 24, NY0, 48, TY0 - NY0 + 4);
  x.save(); x.translate(NX + 26, CAPY + 8); x.rotate(-capOpen * 1.9); x.fillStyle = "#3a2463"; rr(-56, -12, 60, 20, 6); x.fill(); x.stroke(); x.restore();
  // side stand: pivot under the frame, swings down to the ground
  x.save(); x.translate(545, 1198); x.rotate(lerp(-1.3, 0.22, standK)); x.lineWidth = 12; x.strokeStyle = standK > 0.02 ? ORANGE : col; x.shadowColor = x.strokeStyle;
  x.beginPath(); x.moveTo(0, 0); x.lineTo(0, (GY - 1198) / Math.cos(0.22) - 4); x.stroke(); x.fillStyle = x.strokeStyle; x.beginPath(); x.arc(0, 0, 10, 0, Math.PI * 2); x.fill(); x.restore();
  x.restore();
}
function heat(t, k) {
  if (k <= 0) return;
  x.save(); x.strokeStyle = ORANGE; x.lineWidth = 5; x.shadowColor = ORANGE; x.shadowBlur = 14;
  for (let i = 0; i < 3; i++) { const ph = (t * 0.8 + i / 3) % 1; x.globalAlpha = k * Math.sin(ph * Math.PI);
    const X = 500 + i * 55, Y = EY0 - 20 - ph * 60;
    x.beginPath(); for (let j = 0; j <= 10; j++) { const yy = Y - j * 8; const xx = X + Math.sin(j * 0.9 + t * 8) * 10; j ? x.lineTo(xx, yy) : x.moveTo(xx, yy); } x.stroke(); }
  x.restore();
}
function exhaust(t, k) {
  if (k <= 0) return;
  x.save();
  for (let i = 0; i < 6; i++) { const ph = (t * 1.3 + i / 6) % 1; x.globalAlpha = k * 0.35 * (1 - ph); x.fillStyle = "#cbbff0";
    x.beginPath(); x.arc(200 - ph * 120, 1230 - ph * 70, 16 + ph * 40, 0, Math.PI * 2); x.fill(); }
  x.restore();
}
function vapour(t, k) {
  if (k <= 0) return;
  x.save();
  for (let i = 0; i < 14; i++) { const ph = (t * 0.7 + hash(i)) % 1; x.globalAlpha = k * 0.5 * Math.sin(ph * Math.PI);
    x.strokeStyle = "#9ef0c8"; x.lineWidth = 4; const X = NX + (hash(i + 2) - 0.5) * 60 + Math.sin(ph * 8 + i) * 30, Y = NY0 - 10 - ph * 260;
    x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + 20, Y - 20, X, Y - 40); x.stroke(); }
  x.restore();
}
function nozzle(k, col) {   // pump hose to a nozzle in the neck (k = 0 hanging, 1 in the neck)
  const NXp = lerp(210, NX + 6, k), NYp = lerp(980, NY0 - 50, k);
  x.save(); x.strokeStyle = "#3a2a5e"; x.lineWidth = 14; x.beginPath(); x.moveTo(210, 960); x.quadraticCurveTo(lerp(230, 330, k), lerp(1150, 1050, k), NXp - 60, NYp); x.stroke();
  x.translate(NXp, NYp); x.rotate(lerp(1.2, 0.6, k)); x.fillStyle = "#24163f"; x.strokeStyle = col; x.lineWidth = 5; x.shadowColor = col; x.shadowBlur = 12;
  rr(-70, -22, 80, 44, 10); x.fill(); x.stroke(); x.fillRect(8, -8, 54, 16); x.strokeRect(8, -8, 54, 16);
  x.restore();
}
function spill(t, k, onEngine) {
  if (k <= 0) return;
  x.save(); x.fillStyle = FUEL; x.shadowColor = FUEL; x.shadowBlur = 14;
  const Y = lerp(TY0 - 4, EY0 + 6, sm(0, 1, k)), X = TX1 - 30;
  if (k < 1) { x.beginPath(); x.ellipse(X, Y, 10, 15, 0, 0, Math.PI * 2); x.fill(); }
  x.globalAlpha = 0.85; x.beginPath(); x.ellipse(TX1 - 40, TY0 + 2, 34, 8, 0, 0, Math.PI * 2); x.fill();
  if (onEngine > 0) { x.globalAlpha = onEngine; x.beginPath(); x.ellipse(EX1 - 30, EY0 + 4, 30, 8, 0, 0, Math.PI * 2); x.fill(); }
  x.restore();
}
function flame(t, k) {
  if (k <= 0) return;
  x.save(); x.globalCompositeOperation = "lighter"; x.translate(EX1 - 30, EY0);
  for (let i = 0; i < 3; i++) { const c = [RED, ORANGE, "#fff1a6"][i], h = (170 - i * 45) * k * (0.9 + 0.15 * Math.sin(t * 20 + i)), w = (70 - i * 18) * k;
    x.fillStyle = c; x.shadowColor = c; x.shadowBlur = 30; x.beginPath(); x.moveTo(-w, 0); x.quadraticCurveTo(-w * 0.9, -h * 0.6, Math.sin(t * 11 + i) * 14, -h); x.quadraticCurveTo(w * 0.9, -h * 0.6, w, 0); x.closePath(); x.fill(); }
  x.restore();
}
function keyIcon(off, a) {   // ignition: ON -> OFF
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(820, 760);
  x.fillStyle = "#0c0818"; x.strokeStyle = off > 0.5 ? GREEN : RED; x.lineWidth = 6; x.shadowColor = x.strokeStyle; x.shadowBlur = 16;
  x.beginPath(); x.arc(0, 0, 70, 0, Math.PI * 2); x.fill(); x.stroke();
  x.font = FONT(26); x.fillStyle = WHITE; x.shadowBlur = 0; x.textAlign = "center"; x.fillText("ON", 48, -48); x.fillText("OFF", -48, -48);
  x.rotate(lerp(0.8, -0.8, off)); x.fillStyle = WHITE; rr(-8, -56, 16, 70, 6); x.fill(); x.beginPath(); x.arc(0, 30, 22, 0, Math.PI * 2); x.fill();
  x.restore();
}
function stopLine(a, col) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.strokeStyle = col; x.lineWidth = 5; x.setLineDash([14, 10]); x.shadowColor = col; x.shadowBlur = 12;
  const Y = TY0 + 26; x.beginPath(); x.moveTo(TX0 - 30, Y); x.lineTo(TX1 + 30, Y); x.stroke(); x.setLineDash([]);
  x.font = FONT(32); x.fillStyle = col; x.textAlign = "left"; x.fillText("STOP", TX1 + 40, Y + 11);
  x.restore();
}
function rag(k, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(lerp(TX1 + 40, TX1 - 90, k), TY0 + 4 + Math.sin(curU * 16) * 4);
  x.fillStyle = "rgba(98,255,154,0.3)"; x.strokeStyle = GREEN; x.lineWidth = 4; x.shadowColor = GREEN; x.shadowBlur = 14;
  x.beginPath(); x.moveTo(-60, -30); x.quadraticCurveTo(0, -46, 60, -26); x.lineTo(54, 26); x.quadraticCurveTo(0, 40, -58, 24); x.closePath(); x.fill(); x.stroke();
  x.restore();
}

function frame_refuel_old(t) { // refuel-engine story, kept for reference, never called
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  const L = [];
  let col = VIOLET, eng = 1, standK = 0, level = 0.25, capOpen = 1, engCol = ORANGE, heatK = 0.6, exK = 1, vapK = 0, noz = 0.8;
  let spillK = 0, onEng = 0, flameK = 0, keyA = 0, keyOff = 0, stopA = 0, ragA = 0, ragK = 0, pumpCol = PINK;

  if (id === "s1") { noz = sm(0.3, 1.2, u) * 0.9; heatK = 0.4; L.push(() => tag("ENGINE RUNNING", 510, 760, RED, sm(2.0, 2.3, u), 50)); }
  if (id === "s2") {
    const Ho = at("s2", "hot", 1, 0.2), Va = at("s2", "vapour", 1, 0.55), Op = at("s2", "open", 1, 0.8);
    col = RED; engCol = RED; noz = 0.9; heatK = sm(Ho - 0.2, Ho + 0.2, u); vapK = sm(Va - 0.2, Va + 0.3, u); level = lerp(0.25, 0.5, sm(0, d, u));
    L.push(() => tag("HOT ENGINE", 510, TY, RED, sm(Ho - 0.15, Ho + 0.1, u) * (1 - sm(Va - 0.25, Va - 0.05, u)), 68));
    L.push(() => tag("FUEL VAPOUR", 510, TY, RED, sm(Va - 0.15, Va + 0.1, u), 68));
    void Op;
  }
  if (id === "s3") {
    const Sp = at("s3", "spill", 1, 0.15), Ho = at("s3", "hot", 1, 0.35), Fi = at("s3", "fire", 1, 0.85);
    col = RED; engCol = RED; noz = 0.9; heatK = 1; vapK = 1; level = 0.5;
    spillK = sm(Sp - 0.1, Ho + 0.2, u); onEng = sm(Ho, Ho + 0.3, u); flameK = sm(Fi - 0.5, Fi, u);
    L.push(() => tag("ONE SPILL", 510, TY, RED, sm(Sp - 0.15, Sp + 0.1, u) * (1 - sm(Fi - 0.45, Fi - 0.25, u)), 70));
    L.push(() => tag("IT CAN CATCH FIRE", 510, TY, RED, sm(Fi - 0.35, Fi - 0.1, u), 58));
    L.push(() => stampX(820, 820, sm(Fi + 0.4, Fi + 0.7, u)));
  }
  if (id >= "s4") { col = GREEN; pumpCol = CYAN; }
  if (id === "s4") {
    const Of = at("s4", "off", 1, 0.4), St = at("s4", "stand", 1, 0.85);
    noz = 0; level = 0.25; engCol = u > Of ? GREEN : ORANGE;
    keyA = sm(0, 0.3, u); keyOff = sm(Of - 0.3, Of, u); eng = 1 - keyOff; heatK = 0.5 * (1 - keyOff); exK = eng; standK = sm(St - 0.4, St + 0.1, u);
    L.push(() => tag("ENGINE OFF", 510, TY, GREEN, sm(Of - 0.3, Of, u) * (1 - sm(St - 0.45, St - 0.25, u)), 70));
    L.push(() => tag("BIKE ON ITS STAND", 510, TY, GREEN, sm(St - 0.35, St - 0.1, u), 60));
  }
  if (id >= "s5") { eng = 0; exK = 0; heatK = 0; standK = 1; engCol = GREEN; keyA = 0; }
  if (id === "s5") {
    const Sl = at("s5", "slowly", 1, 0.2), Sto = at("s5", "stop", 1, 0.45), Ne = at("s5", "neck", 1, 0.8);
    noz = sm(0, 0.4, u); level = lerp(0.25, 0.78, sm(Sl, Ne, u)); stopA = sm(Sto - 0.3, Sto, u);
    L.push(() => tag("FILL SLOWLY", 510, TY, GREEN, sm(Sl - 0.15, Sl + 0.1, u) * (1 - sm(Sto - 0.25, Sto - 0.05, u)), 68));
    L.push(() => tag("STOP BELOW THE NECK", 510, TY, GREEN, sm(Sto - 0.15, Sto + 0.1, u), 54));
  }
  if (id === "s6") {
    const Wi = at("s6", "wipe", 1, 0.1), Ca = at("s6", "cap", 1, 0.45), Th = at("s6", "then", 1, 0.65), Sa = at("s6", "start", 1, 0.8);
    noz = 1 - sm(0, 0.4, u); level = 0.78; stopA = 1 - sm(0, 0.4, u);
    spillK = 1 * (1 - sm(Wi + 0.2, Wi + 0.8, u)); ragA = sm(Wi - 0.2, Wi, u) * (1 - sm(Ca - 0.2, Ca, u)); ragK = sm(Wi, Wi + 0.8, u);
    capOpen = 1 - sm(Ca - 0.1, Ca + 0.3, u); eng = sm(Sa, Sa + 0.2, u); exK = eng;
    L.push(() => tag("WIPE UP THE SPILL", 510, TY, GREEN, sm(Wi - 0.15, Wi + 0.1, u) * (1 - sm(Ca - 0.25, Ca - 0.05, u)), 58));
    L.push(() => tag("CLOSE THE CAP", 510, TY, GREEN, sm(Ca - 0.15, Ca + 0.1, u) * (1 - sm(Th - 0.25, Th - 0.05, u)), 66));
    L.push(() => tag("THEN START", 510, TY, GREEN, sm(Th - 0.15, Th + 0.1, u), 70));
    L.push(() => check(840, 800, sm(Sa + 0.3, Sa + 0.6, u)));
  }
  if (id === "s7" || id === "s8") { capOpen = 0; level = 0.78; }
  if (id === "s1" || id === "s2" || id === "s3") { capOpen = 1; }
  if (id === "s4" || id === "s5") { capOpen = 1; }

  const jit = eng > 0.05 ? Math.sin(t * 90) * 3 * eng : 0;
  // the template's caption pill sits at y ~1240-1340: lift the whole set 130 px so the stand and wheels stay visible
  x.fillStyle = "#120a22"; x.fillRect(0, 0, 1080, 1920);
  x.save(); x.translate(0, -130);
  station();
  pump(pumpCol);
  exhaust(t, exK);
  bike(col, jit, standK, level, capOpen, engCol);
  heat(t, heatK);
  spill(t, spillK, onEng);
  flame(t, flameK);
  nozzle(noz, pumpCol);
  vapour(t, vapK);
  rag(ragK, ragA);
  stopLine(stopA, GREEN);
  x.restore();
  keyIcon(keyOff, keyA);
  L.forEach((fn) => fn());
  void d;

  if (id === "s1") words(["NEVER REFUEL WITH", "THE ENGINE ON"], RED, 370, -0.6, 1, 120, Math.max(flash(u, at("s1", "never", 1, 0.3)), flash(u, at("s1", "running", 1, 0.9))));
  if (id === "s7") {
    x.save(); x.fillStyle = rgba(BG, 0.92); x.fillRect(0, 0, 1080, 1920); x.restore();
    words(["ENGINE OFF."], ORANGE, 660, 0.0, 1, 150, flash(u, at("s7", "off", 1, 0.3)));
    words(["THEN FILL UP."], ORANGE, 900, at("s7", "then", 1, 0.5) - 0.05, 1, 150, flash(u, at("s7", "up", 1, 0.85)));
  }
  if (id === "s8") {
    x.save(); x.fillStyle = rgba(BG, 0.96); x.fillRect(0, 0, 1080, 1920); x.restore();
    const [c1 = "DOWNLOAD", c2 = "APEX"] = BRAND.cta || [];
    words([c1], WHITE, 720, 0.1, 1, 130);
    words([c2], RED, 920, 0.25, 1, 170);
    if (BRAND.sub) tag(BRAND.sub, 510, 1110, GREEN, sm(0.5, 0.75, u), 50);
  }
}

// ===== full-tank story =====
function thermo(k, col, a) {   // thermometer by the sun, k = 0 cool .. 1 hot
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(960, 900);
  x.fillStyle = "#0c0818"; x.strokeStyle = col; x.lineWidth = 6; x.shadowColor = col; x.shadowBlur = 14;
  rr(-20, -200, 40, 200, 20); x.fill(); x.stroke(); x.beginPath(); x.arc(0, 20, 36, 0, Math.PI * 2); x.fill(); x.stroke();
  const c = k > 0.5 ? RED : ORANGE; x.fillStyle = c; x.shadowColor = c;
  x.beginPath(); x.arc(0, 20, 24, 0, Math.PI * 2); x.fill(); const h = lerp(30, 180, k); rr(-9, -h, 18, h + 10, 9); x.fill();
  x.restore();
}
function drip(t, k, seatK) {   // drops out of the cap: down the tank side onto the engine; a puddle on the seat
  if (k <= 0 && seatK <= 0) return;
  x.save(); x.fillStyle = FUEL; x.shadowColor = FUEL; x.shadowBlur = 14;
  if (k > 0) {
    x.beginPath(); x.ellipse(NX + 40, NY0 + 4, 30 * cl(k * 3), 8, 0, 0, Math.PI * 2); x.fill();
    for (let i = 0; i < 3; i++) { const ph = (t * 0.9 + i / 3) % 1; x.globalAlpha = k * (1 - ph * 0.3);
      const X = lerp(NX + 60, EX1 - 40, ph), Y = lerp(NY0 + 10, EY0, ph * ph); x.beginPath(); x.ellipse(X, Y, 9, 14, 0, 0, Math.PI * 2); x.fill(); }
    x.globalAlpha = k; x.beginPath(); x.ellipse(EX1 - 40, EY0 + 4, 40 * k, 9, 0, 0, Math.PI * 2); x.fill();
  }
  if (seatK > 0) { x.globalAlpha = seatK; x.beginPath(); x.ellipse(350, 962, 60 * seatK, 9, 0, 0, Math.PI * 2); x.fill();
    const ph = (t * 1.1) % 1; x.beginPath(); x.ellipse(lerp(TX0 + 10, 420, ph), lerp(TY0 + 10, 955, ph), 8, 12, 0, 0, Math.PI * 2); x.fill(); }
  x.restore();
}
function expandArrows(t, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.strokeStyle = WHITE; x.lineWidth = 6; x.lineCap = "round"; x.shadowColor = WHITE; x.shadowBlur = 10;
  for (const X of [TX0 + 60, (TX0 + TX1) / 2, TX1 - 60]) { const o = ((t * 1.2) % 1) * 20; const Y = TY1 - 30 - o;
    x.beginPath(); x.moveTo(X, Y); x.lineTo(X, Y - 50); x.moveTo(X - 14, Y - 36); x.lineTo(X, Y - 50); x.lineTo(X + 14, Y - 36); x.stroke(); }
  x.restore();
}
function clickBurst(a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a * 1.5); x.translate(NX - 160, NY0 - 110); const s = 0.6 + 0.4 * back(0, 1, a); x.scale(s, s);
  x.strokeStyle = GREEN; x.shadowColor = GREEN; x.shadowBlur = 16; x.lineWidth = 7; x.lineCap = "round";
  for (let i = 0; i < 8; i++) { const an = i / 8 * Math.PI * 2; x.beginPath(); x.moveTo(Math.cos(an) * 70, Math.sin(an) * 50); x.lineTo(Math.cos(an) * 100, Math.sin(an) * 72); x.stroke(); }
  x.font = FONT(48); x.fillStyle = GREEN; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("CLICK", 0, 2);
  x.restore();
}
function spaceBracket(a) {
  if (a <= 0) return;
  const Y0 = TY0 + 2, Y1 = TY0 + 26 + 4;
  x.save(); x.globalAlpha = a; x.strokeStyle = GREEN; x.lineWidth = 5; x.shadowColor = GREEN; x.shadowBlur = 12;
  x.beginPath(); x.moveTo(TX0 - 20, Y0 - 30); x.lineTo(TX0 - 40, Y0 - 30); x.lineTo(TX0 - 40, Y1 + 20); x.lineTo(TX0 - 20, Y1 + 20); x.stroke();
  x.restore();
}
function frame(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  const L = [];
  let col = VIOLET, level = 0.6, capOpen = 1, noz = 0, sunK = 0.4, hot = 0.2, thA = 0, thCol = ORANGE, arrowsA = 0;
  let dripK = 0, seatK = 0, stopA = 0, clickA = 0, brA = 0, pumpCol = PINK, engCol = ORANGE;

  if (id === "s1") {
    const To = at("s1", "top", 1, 0.3), Su = at("s1", "sun", 1, 0.6), Ov = at("s1", "overflow", 1, 0.85);
    noz = 1 - sm(To + 0.5, To + 1.0, u); level = lerp(0.8, 1.35, sm(-0.3, To + 0.3, u));
    sunK = sm(Su - 0.2, Su + 0.3, u) * 0.8 + 0.2; col = u > Su ? RED : VIOLET;
    dripK = 0.35 * sm(Ov - 0.1, Ov + 0.3, u);
    L.push(() => tag("FILLED TO THE TOP", 510, 760, RED, sm(To, To + 0.25, u) * (1 - sm(Su - 0.25, Su - 0.05, u)), 50));
  }
  if (id === "s2") {
    const Ex = at("s2", "expands", 1, 0.2), Wa = at("s2", "warms", 1, 0.4), No = at("s2", "room", 1, 0.75);
    col = RED; sunK = 1; thA = 1; hot = lerp(0.3, 1, sm(0, Wa + 0.6, u)); thCol = RED; arrowsA = sm(Ex - 0.2, Ex + 0.1, u);
    level = lerp(1.35, 1.6, sm(Ex, No + 0.3, u));
    L.push(() => tag("FUEL EXPANDS IN HEAT", 510, TY, RED, sm(Ex - 0.15, Ex + 0.1, u) * (1 - sm(No - 0.25, No - 0.05, u)), 54));
    L.push(() => tag("NO ROOM LEFT", 510, TY, RED, sm(No - 0.15, No + 0.1, u), 68));
  }
  if (id === "s3") {
    const Se = at("s3", "seeps", 1, 0.1), En = at("s3", "engine", 1, 0.55), Sea = at("s3", "seat", 1, 0.85);
    col = RED; sunK = 1; thA = 1; hot = 1; thCol = RED; level = 1.6; engCol = RED;
    dripK = sm(Se - 0.2, En, u); seatK = sm(Sea - 0.3, Sea + 0.2, u);
    L.push(() => tag("SEEPS OUT BY THE CAP", 510, TY, RED, sm(Se - 0.15, Se + 0.1, u) * (1 - sm(En - 0.25, En - 0.05, u)), 54));
    L.push(() => tag("ONTO A HOT ENGINE", 510, TY, RED, sm(En - 0.15, En + 0.1, u) * (1 - sm(Sea - 0.25, Sea - 0.05, u)), 58));
    L.push(() => tag("AND YOUR SEAT", 510, TY, RED, sm(Sea - 0.15, Sea + 0.1, u), 66));
    L.push(() => stampX(820, 820, sm(Sea + 0.3, Sea + 0.6, u)));
  }
  if (id >= "s4") { col = GREEN; pumpCol = CYAN; engCol = GREEN; }
  if (id === "s4") {
    const Fi = at("s4", "first", 1, 0.45), Cl = at("s4", "click", 1, 0.65);
    noz = sm(0, 0.3, u); level = lerp(0.5, 0.78, sm(0.1, Cl, u)); stopA = sm(Fi - 0.3, Fi, u); clickA = sm(Cl - 0.05, Cl + 0.25, u);
    L.push(() => tag("STOP AT THE FIRST CLICK", 510, TY, GREEN, sm(Fi - 0.2, Fi + 0.05, u), 52));
  }
  if (id === "s5") {
    const Sp = at("s5", "space", 1, 0.3), Ca = at("s5", "cap", 1, 0.7);
    noz = 1 - sm(0, 0.4, u); level = 0.78; stopA = 1 - sm(Ca - 0.3, Ca, u); brA = sm(Sp - 0.3, Sp, u);
    capOpen = 1 - sm(Ca - 0.1, Ca + 0.3, u);
    L.push(() => tag("SPACE TO EXPAND", 510, TY, GREEN, sm(Sp - 0.15, Sp + 0.1, u) * (1 - sm(Ca - 0.25, Ca - 0.05, u)), 62));
    L.push(() => tag("CAP CLOSED FIRMLY", 510, TY, GREEN, sm(Ca - 0.15, Ca + 0.1, u), 58));
  }
  if (id === "s6") {
    const Pa = at("s6", "parking", 1, 0.1), Le = at("s6", "less", 1, 0.8);
    capOpen = 0; sunK = 1; thA = 1; hot = lerp(0.3, 1, sm(Pa, Pa + 1.2, u)); thCol = ORANGE;
    level = lerp(0.62, 0.72, sm(Pa + 0.3, d, u)); arrowsA = 0.6 * sm(Pa + 0.3, Pa + 0.6, u); stopA = 1;
    L.push(() => tag("SUN ALL DAY?", 510, TY, ORANGE, sm(Pa - 0.15, Pa + 0.1, u) * (1 - sm(Le - 0.5, Le - 0.3, u)), 66));
    L.push(() => tag("A LITTLE LESS FULL", 510, TY, GREEN, sm(Le - 0.4, Le - 0.15, u), 58));
    L.push(() => check(840, 800, sm(Le + 0.2, Le + 0.5, u)));
  }
  if (id === "s7" || id === "s8") { capOpen = 0; level = 0.7; }

  x.fillStyle = "#3a1c2a"; x.fillRect(0, 0, 1080, 1920);
  x.save(); x.translate(0, -130);
  station(sunK, t);
  pump(pumpCol);
  bike(col, 0, 1, level, capOpen, engCol);
  heat(t, hot > 0.5 ? (hot - 0.5) * 2 : 0);
  drip(t, dripK, seatK);
  nozzle(noz, pumpCol);
  expandArrows(t, arrowsA);
  stopLine(stopA, GREEN);
  spaceBracket(brA);
  clickBurst(clickA);
  x.restore();
  thermo(hot, thCol, thA);
  L.forEach((fn) => fn());
  void d;

  if (id === "s1") words(["FULL TO THE TOP?", "THE SUN CAN SPILL IT"], RED, 370, -0.6, 1, 120, Math.max(flash(u, at("s1", "top", 1, 0.3)), flash(u, at("s1", "overflow", 1, 0.85))));
  if (id === "s7") {
    x.save(); x.fillStyle = rgba(BG, 0.92); x.fillRect(0, 0, 1080, 1920); x.restore();
    words(["FIRST CLICK."], ORANGE, 660, 0.0, 1, 150, flash(u, at("s7", "click", 1, 0.3)));
    words(["THEN STOP."], ORANGE, 900, at("s7", "then", 1, 0.5) - 0.05, 1, 150, flash(u, at("s7", "stop", 1, 0.85)));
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
window.__hf.buildReady["full-tank"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
