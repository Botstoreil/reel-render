// tired-ride (Apex 97, TikTok, NEVER) - COMIC BOOK style: cream paper with halftone dots, one big inked panel per beat,
// flat colours with thick black outlines, yellow caption boxes, onomatopoeia bursts.
// s1 a slumped rider on the bike at dusk, eyelids drooping, ZZZ. s2 a sleepy brain with a slow clock, then two stopping
// bars: RESTED short, TIRED long. s3 the car ahead brakes, a stopwatch "+1 SEC", the rider closes in: CRASH + red X.
// s4 green: off the bike, water bottle, walking around. s5 a route map with rest stops every 1-2 hours. s6 still yawning:
// bike parked, a taxi picks the rider up, tick. Time only from hf-seek.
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
const INK = "#141414", PAPER = "#f7ecd0", RED = "#e8322b", YEL = "#ffd23a", BLUE = "#2f6fdc", GREEN = "#22b357", SKIN = "#f2c39b",
  ORANGE = "#ff8a2a", PINK = "#ff9ec2", SKY = "#8fd3ff", GREY = "#9aa3ad", WHITE = "#ffffff";
const FONT = (px) => `900 ${px}px Inter, Arial, sans-serif`;
const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const rgba = (h, a) => { const [r, g, b] = hx(h); return `rgba(${r},${g},${b},${a})`; };

let curU = 0;
function words(lines, color, cy, t0, a = 1, maxPx = 150, flashK = 0, stroke = INK) {
  if (a <= 0) return;
  x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.textAlign = "center"; x.textBaseline = "middle"; x.lineJoin = "round"; x.shadowBlur = 0;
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
      x.lineWidth = Math.max(14, px * 0.18); x.strokeStyle = stroke; x.strokeText(q, 6, 8);   // offset ink shadow
      x.strokeText(q, 0, 0);
      x.fillStyle = flashK > 0.05 ? YEL : color; x.fillText(q, 0, 0);
      x.restore();
      X += ws[i] + sp; wi++;
    });
    y += px * 1.06;
  });
  x.restore();
}
const TY = 380;
function tag(txt, X, Y, color, a, px = 60, rot = -0.03) {       // comic caption box: flat fill, thick ink border, hard shadow
  if (a <= 0) return;
  x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.shadowBlur = 0; x.font = FONT(px);
  const w = x.measureText(txt).width + 70, h = px * 1.6, s = 0.7 + 0.3 * back(0, 1, a);
  X = cl(X, 70 + w / 2, 1010 - w / 2);
  x.translate(X, Y); x.rotate(rot); x.scale(s, s); x.globalAlpha = Math.min(1, a * 1.5);
  x.fillStyle = INK; x.fillRect(-w / 2 + 12, -h / 2 + 12, w, h);
  x.fillStyle = color; x.fillRect(-w / 2, -h / 2, w, h);
  x.strokeStyle = INK; x.lineWidth = 8; x.strokeRect(-w / 2, -h / 2, w, h);
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = color === YEL ? INK : WHITE;
  if (color !== YEL) { x.lineWidth = 8; x.lineJoin = "round"; x.strokeStyle = INK; x.strokeText(txt, 0, 4); }
  x.fillText(txt, 0, 4);
  x.restore();
}
function stampX(X, Y, a) {
  if (a <= 0) return;
  x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.translate(X, Y); const s = 1.6 - 0.6 * back(0, 1, a); x.scale(s, s); x.globalAlpha = cl(a * 1.3);
  x.lineCap = "round";
  x.strokeStyle = INK; x.lineWidth = 56; x.beginPath(); x.moveTo(-120, -120); x.lineTo(120, 120); x.moveTo(120, -120); x.lineTo(-120, 120); x.stroke();
  x.strokeStyle = RED; x.lineWidth = 36; x.stroke();
  x.restore();
}
function check(X, Y, a) {
  if (a <= 0) return;
  x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.translate(X, Y); const s = 0.6 + 0.4 * back(0, 1, a); x.scale(s, s); x.globalAlpha = cl(a * 1.3);
  x.lineCap = "round"; x.lineJoin = "round";
  x.beginPath(); x.moveTo(-90, 0); x.lineTo(-25, 66); x.lineTo(100, -80);
  x.strokeStyle = INK; x.lineWidth = 52; x.stroke(); x.strokeStyle = GREEN; x.lineWidth = 32; x.stroke();
  x.restore();
}
function burst(cx, cy, r, txt, a, fill = YEL, edge = RED, px = 92) {   // onomatopoeia star
  if (a <= 0) return;
  x.save(); x.translate(cx, cy); const s = 0.4 + 0.6 * back(0, 1, a); x.scale(s, s); x.rotate(-0.08); x.globalAlpha = cl(a * 1.4);
  x.beginPath();
  for (let i = 0; i < 28; i++) { const ang = (i * Math.PI) / 14, rr = i % 2 ? r * 0.66 : r * (1 + 0.08 * Math.sin(i * 3.1)); x.lineTo(Math.cos(ang) * rr * 1.25, Math.sin(ang) * rr); }
  x.closePath(); x.fillStyle = edge; x.fill(); x.lineWidth = 10; x.strokeStyle = INK; x.stroke();
  x.scale(0.78, 0.78); x.beginPath();
  for (let i = 0; i < 28; i++) { const ang = (i * Math.PI) / 14, rr = i % 2 ? r * 0.66 : r; x.lineTo(Math.cos(ang) * rr * 1.25, Math.sin(ang) * rr); }
  x.closePath(); x.fillStyle = fill; x.fill();
  x.scale(1 / 0.78, 1 / 0.78);
  x.font = FONT(px); x.textAlign = "center"; x.textBaseline = "middle"; x.lineJoin = "round";
  x.lineWidth = 14; x.strokeStyle = INK; x.strokeText(txt, 0, 4); x.fillStyle = RED === edge ? WHITE : INK; x.fillText(txt, 0, 4);
  x.restore();
}

// ---------- paper + panel ----------
const P = { x: 60, y: 520, w: 960, h: 1040 };
function paper() {
  x.fillStyle = PAPER; x.fillRect(0, 0, 1080, 1920);
  x.fillStyle = "rgba(232,50,43,0.10)";
  for (let gy = 0; gy < 1920; gy += 34) for (let gx = (gy / 34) % 2 ? 17 : 0; gx < 1080; gx += 34) { const r = 3 + 6 * Math.abs(Math.sin(gy / 700 + gx / 900)); x.beginPath(); x.arc(gx, gy, r, 0, 6.283); x.fill(); }
}
function panelOpen(u, bgTop, bgBot) {           // slam-in panel, returns after clip+fill (caller must restore twice)
  const k = back(-0.05, 0.22, u), s = 0.9 + 0.1 * k;
  x.save(); x.translate(540, P.y + P.h / 2); x.scale(s, s); x.rotate(-0.012 * (1 - k)); x.translate(-540, -(P.y + P.h / 2));
  x.fillStyle = INK; x.fillRect(P.x + 18, P.y + 18, P.w, P.h);
  x.save(); x.beginPath(); x.rect(P.x, P.y, P.w, P.h); x.clip();
  const g = x.createLinearGradient(0, P.y, 0, P.y + P.h); g.addColorStop(0, bgTop); g.addColorStop(1, bgBot); x.fillStyle = g; x.fillRect(P.x, P.y, P.w, P.h);
  // halftone inside the panel
  x.fillStyle = "rgba(0,0,0,0.07)";
  for (let gy = P.y; gy < P.y + P.h; gy += 26) for (let gx = P.x + ((gy / 26) % 2 ? 13 : 0); gx < P.x + P.w; gx += 26) { const r = 2 + 5 * ((gy - P.y) / P.h); x.beginPath(); x.arc(gx, gy, r, 0, 6.283); x.fill(); }
}
function panelClose() {
  x.restore();
  x.strokeStyle = INK; x.lineWidth = 14; x.strokeRect(P.x, P.y, P.w, P.h);
  x.restore();
}
function inkLine(pts, col, w) {
  x.save(); x.lineCap = "round"; x.lineJoin = "round";
  x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b)));
  x.strokeStyle = INK; x.lineWidth = w + 14; x.stroke(); x.strokeStyle = col; x.lineWidth = w; x.stroke(); x.restore();
}
function shape(fn, fill, lw = 9) { x.beginPath(); fn(); x.fillStyle = fill; x.fill(); x.lineWidth = lw; x.strokeStyle = INK; x.lineJoin = "round"; x.stroke(); }
function road(gy, scroll, col = "#4a4f57") {
  x.fillStyle = col; x.fillRect(P.x, gy, P.w, P.y + P.h - gy);
  x.strokeStyle = INK; x.lineWidth = 9; x.beginPath(); x.moveTo(P.x, gy); x.lineTo(P.x + P.w, gy); x.stroke();
  x.fillStyle = WHITE;
  for (let k = -2; k < 12; k++) { const gx = P.x + ((k * 200 - scroll) % 2000 + 2000) % 2000 - 200; x.fillRect(gx, gy + 70, 110, 16); }
}
function speedLines(a, y0, y1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.strokeStyle = "rgba(20,20,20,0.35)"; x.lineWidth = 5;
  for (let i = 0; i < 9; i++) { const yy = y0 + ((i * 97) % (y1 - y0)), xx = P.x + ((i * 233) % 400); x.beginPath(); x.moveTo(xx, yy); x.lineTo(xx + 160 + (i % 3) * 60, yy); x.stroke(); }
  x.restore();
}

// ---------- characters ----------
function wheel(cx, cy, r, rot) {
  shape(() => x.arc(cx, cy, r, 0, 6.283), "#2a2a2a", 9);
  shape(() => x.arc(cx, cy, r * 0.62, 0, 6.283), "#c9ced6", 7);
  x.save(); x.strokeStyle = INK; x.lineWidth = 6;
  for (let i = 0; i < 5; i++) { const a = rot + (i * 2 * Math.PI) / 5; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * r * 0.6, cy + Math.sin(a) * r * 0.6); x.stroke(); }
  x.restore();
  shape(() => x.arc(cx, cy, r * 0.16, 0, 6.283), "#555", 6);
}
function eye(ex, ey, r, open) {                  // open 0..1; the lid comes down from the top
  shape(() => x.arc(ex, ey, r, 0, 6.283), WHITE, 5);
  x.fillStyle = INK; x.beginPath(); x.arc(ex + r * 0.25, ey + r * 0.15, r * 0.42, 0, 6.283); x.fill();
  const lidY = ey - r + 2 * r * (1 - open);
  x.save(); x.beginPath(); x.arc(ex, ey, r, 0, 6.283); x.clip(); x.fillStyle = SKIN; x.fillRect(ex - r - 2, ey - r - 2, 2 * r + 4, lidY - (ey - r) + 2); x.restore();
  x.strokeStyle = INK; x.lineWidth = 6; x.beginPath(); x.moveTo(ex - r, lidY); x.lineTo(ex + r, lidY); x.stroke();
  x.lineWidth = 4; x.beginPath(); x.arc(ex, ey + r * 1.35, r * 0.8, 0.3, 2.8); x.stroke();      // eye bag
}
// motorcycle + rider, side view facing right. local ground y=0. o: {rot, slump, eyeOpen, rider:true}
function moto(cx, gy, s, o = {}) {
  const { rot = 0, slump = 0, eyeOpen = 1, rider = true, brake = 0 } = o;
  x.save(); x.translate(cx, gy); x.scale(s, s);
  inkLine([[-200, -105], [-60, -160]], "#3a3a3a", 18);                      // swing arm
  wheel(-200, -105, 105, rot); wheel(200, -105, 105, rot);
  inkLine([[200, -105], [140, -330]], "#c9ced6", 18);                       // fork
  shape(() => x.roundRect(-90, -235, 180, 115, 18), "#3a3a3a");             // engine
  shape(() => { x.moveTo(-250, -250); x.lineTo(-200, -275); x.lineTo(-160, -250); x.lineTo(-200, -228); x.closePath(); }, RED);   // tail
  shape(() => { x.moveTo(-205, -262); x.quadraticCurveTo(-120, -290, -40, -270); x.lineTo(-40, -238); x.lineTo(-200, -236); x.closePath(); }, INK, 6);   // seat
  shape(() => { x.moveTo(-50, -250); x.quadraticCurveTo(10, -340, 120, -318); x.lineTo(150, -290); x.quadraticCurveTo(100, -232, -40, -228); x.closePath(); }, RED);   // tank
  x.fillStyle = "rgba(255,255,255,0.55)"; x.beginPath(); x.ellipse(40, -300, 40, 10, -0.25, 0, 6.283); x.fill();
  shape(() => { x.moveTo(-220, -255); x.lineTo(-262, -262); x.lineTo(-262, -240); x.closePath(); }, brake > 0.5 ? "#ff2222" : "#ff8888", 5);
  shape(() => x.arc(178, -300, 26, 0, 6.283), YEL, 7);                        // headlight
  inkLine([[140, -330], [110, -380]], "#c9ced6", 12);                         // bars
  if (rider) {
    const hip = [-110, -275], sh = [lerp(-10, 40, slump), lerp(-470, -420, slump)], hd = [sh[0] + lerp(40, 85, slump), sh[1] + lerp(-78, -40, slump)];
    inkLine([hip, [20, -205], [-10, -115]], "#26314d", 44);                   // leg
    inkLine([hip, sh], BLUE, 64);                                             // torso
    inkLine([sh, [lerp(80, 95, slump), lerp(-380, -360, slump)], [110, -378]], BLUE, 34);   // arm
    shape(() => x.arc(110, -378, 18, 0, 6.283), INK, 4);                     // glove
    // helmet + face
    shape(() => x.arc(hd[0], hd[1], 66, 0, 6.283), WHITE);
    x.save(); x.beginPath(); x.arc(hd[0], hd[1], 61, 0, 6.283); x.clip(); x.fillStyle = RED; x.fillRect(hd[0] - 70, hd[1] - 20, 140, 18); x.restore();
    shape(() => { x.moveTo(hd[0] + 10, hd[1] - 26); x.lineTo(hd[0] + 64, hd[1] - 26); x.quadraticCurveTo(hd[0] + 74, hd[1] + 20, hd[0] + 46, hd[1] + 44); x.lineTo(hd[0] + 10, hd[1] + 40); x.closePath(); }, SKIN, 7);
    eye(hd[0] + 40, hd[1] - 4, 15, eyeOpen);
    x.strokeStyle = INK; x.lineWidth = 5; x.beginPath(); x.arc(hd[0] + 44, hd[1] + 34, 9, Math.PI * 1.1, Math.PI * 1.9); x.stroke();   // tired mouth
  }
  x.restore();
}
function bottle(bx, by, s) {
  x.save(); x.translate(bx, by); x.scale(s, s);
  shape(() => x.roundRect(-22, -70, 44, 110, 12), "#7fd8ff", 6);
  shape(() => x.rect(-12, -92, 24, 22), BLUE, 5);
  x.fillStyle = "rgba(255,255,255,0.7)"; x.fillRect(-12, -54, 8, 70);
  x.restore();
}
// standing person (helmet off), facing right. o: {walk, drink, yawn, eyeOpen}
function person(cx, gy, s, o = {}) {
  const { walk = 0, drink = 0, yawn = 0, eyeOpen = 1, wave = 0 } = o;
  x.save(); x.translate(cx, gy); x.scale(s, s);
  const sw = Math.sin(walk) * 0.42 * (walk ? 1 : 0), hip = [0, -250];
  const leg = (a) => [hip, [Math.sin(a) * 70, -125], [Math.sin(a) * 110 + 18, 0]];
  inkLine(leg(-sw), "#1f2840", 40); inkLine(leg(sw), "#26314d", 40);
  shape(() => x.roundRect(Math.sin(-sw) * 110 - 10, -22, 70, 26, 10), INK, 4); shape(() => x.roundRect(Math.sin(sw) * 110 - 10, -22, 70, 26, 10), INK, 4);
  const sh = [6, -480];
  inkLine([hip, sh], BLUE, 74);
  // back arm swings, front arm drinks or hangs
  inkLine([sh, [-40 + Math.sin(walk) * 30, -380], [-30 + Math.sin(walk) * 60, -290]], "#2559b8", 30);
  const hand = drink > 0 ? [lerp(60, 95, drink), lerp(-300, -560, drink)] : wave > 0 ? [lerp(60, 120, wave), lerp(-300, -620, wave)] : [50 - Math.sin(walk) * 50, -292];
  inkLine([sh, [lerp(70, 110, Math.max(drink, wave)), lerp(-380, -470, Math.max(drink, wave))], hand], BLUE, 30);
  if (drink > 0) bottle(hand[0] + 6, hand[1] - 6, 1.0);
  shape(() => x.arc(hand[0], hand[1], 18, 0, 6.283), SKIN, 5);
  // head
  const hd = [14, -580];
  shape(() => x.arc(hd[0], hd[1], 70, 0, 6.283), SKIN);
  shape(() => { x.arc(hd[0], hd[1], 70, Math.PI * 1.05, Math.PI * 1.95); x.quadraticCurveTo(hd[0] + 20, hd[1] - 40, hd[0] - 66, hd[1] - 10); x.closePath(); }, "#5b3a22", 7);   // hair
  eye(hd[0] + 36, hd[1] - 8, 16, eyeOpen);
  if (yawn > 0) { shape(() => x.ellipse(hd[0] + 40, hd[1] + 34, 14 + 6 * yawn, 10 + 22 * yawn, 0, 0, 6.283), "#6b1414", 6); }
  else { x.strokeStyle = INK; x.lineWidth = 5; x.beginPath(); x.moveTo(hd[0] + 30, hd[1] + 34); x.lineTo(hd[0] + 56, hd[1] + 30); x.stroke(); }
  x.restore();
}
function car(cx, gy, s, col, o = {}) {           // side view, facing right; brake lights at the back (left)
  const { taxi = false, brake = 0, rot = 0 } = o;
  x.save(); x.translate(cx, gy); x.scale(s, s);
  shape(() => x.roundRect(-150, -270, 270, 120, 40), col);
  shape(() => x.roundRect(-128, -252, 108, 84, 14), SKY, 6); shape(() => x.roundRect(-4, -252, 104, 84, 14), SKY, 6);
  shape(() => x.roundRect(-240, -175, 480, 120, 34), col);
  x.strokeStyle = INK; x.lineWidth = 6; x.beginPath(); x.moveTo(-10, -170); x.lineTo(-10, -70); x.stroke();
  shape(() => x.roundRect(-240, -150, 30, 40, 8), brake > 0.5 ? "#ff1d1d" : "#a33", 6);
  if (brake > 0.5) { x.save(); x.fillStyle = "rgba(255,40,40,0.35)"; x.beginPath(); x.arc(-250, -130, 70, 0, 6.283); x.fill(); x.restore(); }
  shape(() => x.roundRect(210, -150, 30, 36, 8), YEL, 6);
  wheel(-140, -55, 58, rot); wheel(140, -55, 58, rot);
  if (taxi) {
    shape(() => x.roundRect(-60, -320, 130, 50, 10), YEL, 6);
    x.font = FONT(36); x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = INK; x.fillText("TAXI", 5, -293);
    x.fillStyle = INK; for (let i = 0; i < 8; i++) if (i % 2) x.fillRect(-240 + i * 60, -110, 60, 22);
  }
  x.restore();
}
function zzz(cx, cy, a, t) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.textAlign = "center"; x.textBaseline = "middle"; x.lineJoin = "round";
  for (let i = 0; i < 3; i++) { const ph = (t * 0.8 + i / 3) % 1, px = 54 + i * 22;
    x.font = FONT(px); x.globalAlpha = a * Math.sin(ph * Math.PI); const zx = cx + i * 58 + Math.sin(ph * 6) * 10, zy = cy - i * 70 - ph * 40;
    x.lineWidth = 12; x.strokeStyle = INK; x.strokeText("Z", zx, zy); x.fillStyle = WHITE; x.fillText("Z", zx, zy); }
  x.restore();
}
function clockFace(cx, cy, r, ang, col = WHITE) {
  shape(() => x.arc(cx, cy, r, 0, 6.283), col, 10);
  x.strokeStyle = INK; x.lineWidth = 6; for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; x.beginPath(); x.moveTo(cx + Math.cos(a) * r * 0.78, cy + Math.sin(a) * r * 0.78); x.lineTo(cx + Math.cos(a) * r * 0.9, cy + Math.sin(a) * r * 0.9); x.stroke(); }
  x.lineCap = "round"; x.lineWidth = 12; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(ang) * r * 0.7, cy + Math.sin(ang) * r * 0.7); x.stroke();
  x.lineWidth = 9; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(ang / 12 - 1.2) * r * 0.45, cy + Math.sin(ang / 12 - 1.2) * r * 0.45); x.stroke();
  x.fillStyle = INK; x.beginPath(); x.arc(cx, cy, 12, 0, 6.283); x.fill();
}
function stopwatch(cx, cy, r, frac, a, label) {
  if (a <= 0) return;
  x.save(); x.translate(cx, cy); const s = 0.5 + 0.5 * back(0, 1, a); x.scale(s, s); x.globalAlpha = cl(a * 1.5);
  shape(() => x.roundRect(-22, -r - 44, 44, 34, 8), "#c9ced6", 6);
  shape(() => x.arc(0, 0, r, 0, 6.283), WHITE, 10);
  x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, r * 0.86, -Math.PI / 2, -Math.PI / 2 + frac * 6.283); x.closePath(); x.fillStyle = rgba(RED, 0.85); x.fill();
  x.strokeStyle = INK; x.lineWidth = 10; x.lineCap = "round"; const ang = -Math.PI / 2 + frac * 6.283; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(ang) * r * 0.8, Math.sin(ang) * r * 0.8); x.stroke();
  if (label) { x.font = FONT(52); x.textAlign = "center"; x.textBaseline = "middle"; x.lineJoin = "round"; x.lineWidth = 12; x.strokeStyle = INK; x.strokeText(label, 0, r + 56); x.fillStyle = YEL; x.fillText(label, 0, r + 56); }
  x.restore();
}
function brain(cx, cy, s, eyeOpen, t) {
  x.save(); x.translate(cx, cy); x.scale(s, s); x.rotate(Math.sin(t * 1.6) * 0.04);
  shape(() => { const bumps = [[-120, -40, 80], [-50, -95, 80], [50, -95, 80], [120, -40, 80], [110, 50, 70], [0, 70, 80], [-110, 50, 70]]; bumps.forEach(([a, b, r]) => { x.moveTo(a + r, b); x.arc(a, b, r, 0, 6.283); }); }, PINK, 9);
  x.fillStyle = PINK; x.beginPath(); x.ellipse(0, -10, 170, 110, 0, 0, 6.283); x.fill();
  x.strokeStyle = "#c2557f"; x.lineWidth = 8; x.lineCap = "round";
  [[-130, -60, -60, -20], [-20, -120, 20, -60], [60, -50, 130, 0], [-90, 60, -20, 30], [40, 60, 100, 40]].forEach(([a, b, c, d]) => { x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo((a + c) / 2 + 20, (b + d) / 2 - 30, c, d); x.stroke(); });
  x.save(); x.scale(1, 1); eye(-50, 10, 26, eyeOpen); eye(50, 10, 26, eyeOpen); x.restore();
  x.restore();
}
function bar(x0, y, len, h, col, label, a) {
  if (a <= 0) return;
  shape(() => x.rect(x0, y - h / 2, Math.max(2, len), h), col, 8);
  x.save(); x.font = FONT(46); x.textAlign = "left"; x.textBaseline = "middle"; x.lineJoin = "round"; x.lineWidth = 10; x.strokeStyle = INK; x.strokeText(label, x0 + 6, y - h / 2 - 40); x.fillStyle = WHITE; x.fillText(label, x0 + 6, y - h / 2 - 40); x.restore();
}
// s5 route map
const ROUTE = [[170, 1200], [300, 1130], [640, 1120], [860, 1030], [760, 930], [330, 900], [210, 790], [420, 700], [780, 690], [880, 600]];
const SEG = []; let RLEN = 0; for (let i = 1; i < ROUTE.length; i++) { const L = Math.hypot(ROUTE[i][0] - ROUTE[i - 1][0], ROUTE[i][1] - ROUTE[i - 1][1]); SEG.push(L); RLEN += L; }
function routeAt(f) { let d = cl(f) * RLEN; for (let i = 0; i < SEG.length; i++) { if (d <= SEG[i]) { const k = d / SEG[i]; return [lerp(ROUTE[i][0], ROUTE[i + 1][0], k), lerp(ROUTE[i][1], ROUTE[i + 1][1], k)]; } d -= SEG[i]; } return ROUTE[ROUTE.length - 1]; }
function pin(px, py, a, txt) {
  if (a <= 0) return;
  x.save(); x.translate(px, py); const s = 0.4 + 0.6 * back(0, 1, a); x.scale(s, s);
  shape(() => { x.moveTo(0, 0); x.quadraticCurveTo(-56, -70, -56, -110); x.arc(0, -110, 56, Math.PI, 0); x.quadraticCurveTo(56, -70, 0, 0); }, GREEN, 8);
  // coffee cup inside
  shape(() => x.roundRect(-24, -130, 40, 40, 6), WHITE, 5); x.strokeStyle = INK; x.lineWidth = 5; x.beginPath(); x.arc(20, -110, 10, -1.4, 1.4); x.stroke();
  if (txt) { x.font = FONT(44); x.textAlign = "center"; x.textBaseline = "middle"; x.lineJoin = "round"; x.lineWidth = 10; x.strokeStyle = INK; x.strokeText(txt, 0, -200); x.fillStyle = WHITE; x.fillText(txt, 0, -200); }
  x.restore();
}

function frame(t) {
  const { id, u } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.shadowBlur = 0;
  paper();
  const L = [];
  const GY = 1215;

  if (id === "s1") {
    panelOpen(u + 0.5, "#ff9b54", "#7b4bb8");
    x.fillStyle = "#ffd46b"; x.beginPath(); x.arc(820, 980, 110, 0, 6.283); x.fill();            // setting sun
    x.fillStyle = "#3d2a5c"; for (let i = 0; i < 6; i++) x.fillRect(60 + i * 170, 880 + (i % 3) * 60, 130, 400);   // skyline
    road(GY, t * 520);
    speedLines(0.8, 1000, 1180);
    const sl = sm(0.2, 1.4, u), eo = lerp(0.85, 0.15, sm(0.6, 2.2, u)) + 0.25 * flash(u, 1.6) * 0;
    moto(480, GY, 0.95, { rot: t * 9, slump: sl, eyeOpen: eo });
    zzz(700, 640, sm(1.3, 1.7, u), t);
    panelClose();
    words(["NEVER RIDE WHEN", "YOU'RE TIRED"], RED, 330, -0.6, 1, 128, Math.max(flash(u, at("s1", "never", 1, 0.4)), flash(u, at("s1", "exhausted", 1, 0.8))));
  }
  if (id === "s2") {
    const Re = at("s2", "reacts", 1, 0.25), Mo = at("s2", "more", 1, 0.65), St = at("s2", "stop", 1, 0.85);
    panelOpen(u, "#bfe8ff", "#e9f7ff");
    const bs = lerp(1.25, 0.95, sm(Mo - 0.4, Mo, u)), by = lerp(860, 700, sm(Mo - 0.4, Mo, u));
    brain(400, by, bs, 0.3, t);
    const ca = sm(Re - 0.15, Re + 0.2, u);
    if (ca > 0) { x.save(); x.globalAlpha = ca; clockFace(780, by - 30, 110 * bs, -Math.PI / 2 + cl(u - Re) * 1.2); x.restore(); }
    const ba = sm(Mo - 0.3, Mo, u);
    if (ba > 0) {
      x.save(); x.globalAlpha = ba;
      road(GY, 0, "#5a5f66");
      const gR = sm(Mo - 0.1, Mo + 0.5, u), gT = sm(Mo + 0.05, St + 0.4, u);
      bar(110, 960, 330 * gR, 56, GREEN, "RESTED", 1);
      bar(110, 1110, 820 * gT, 56, RED, "TIRED", 1);
      x.restore();
    }
    panelClose();
    L.push(() => tag("REACTS LATER", 540, TY, YEL, sm(Re - 0.1, Re + 0.15, u) * (1 - sm(Mo - 0.3, Mo - 0.1, u)), 68));
    L.push(() => tag("MORE ROAD TO STOP", 540, TY, RED, sm(Mo - 0.05, Mo + 0.15, u), 60));
  }
  if (id === "s3") {
    const Sl = at("s3", "slow", 1, 0.06), Wr = at("s3", "wrong", 1, 0.33), Av = at("s3", "avoid", 1, 0.75);
    panelOpen(u, "#ffe07a", "#ffb24a");
    const hit = u >= Av, tm = hit ? Av : u;
    road(GY, (S.s3[0] + tm) * 420);
    speedLines(hit ? 0 : 0.8, 800, 1150);
    const brk = u > Sl - 0.1 ? 1 : 0;
    const shake = hit ? Math.sin(u * 70) * 16 * (1 - sm(Av, Av + 0.5, u)) : 0;
    car(830 + shake, GY, 0.95, BLUE, { brake: brk, rot: brk ? 0 : t * 8 });
    const rx = lerp(150, 372, sm(Wr - 0.3, Av, tm));
    x.save(); x.translate(rx + 260, GY); x.rotate(hit ? -0.12 * back(Av, Av + 0.3, u) : 0); x.translate(-(rx + 260), -GY);
    moto(rx, GY, 0.85, { rot: tm * 9, slump: 0.7, eyeOpen: lerp(0.35, 0.2, sm(0, 1, u)) + (hit ? 0.8 : 0) });
    x.restore();
    stopwatch(650, 670, 90, sm(Sl, Sl + 1.0, u), sm(Sl - 0.1, Sl + 0.2, u) * (1 - sm(Av - 0.2, Av, u)), "+1 SEC");
    burst(600, 900, 210, "CRASH!", sm(Av, Av + 0.25, u));
    panelClose();
    L.push(() => tag("ONE SLOW SECOND", 540, TY, YEL, sm(Sl - 0.1, Sl + 0.15, u) * (1 - sm(Av - 0.3, Av - 0.1, u)), 64));
    L.push(() => tag("TOO LATE", 540, TY, RED, sm(Av - 0.05, Av + 0.15, u), 72));
    L.push(() => stampX(840, 700, sm(Av + 0.3, Av + 0.6, u)));
    const f = flash(u, Av + 0.05); if (f > 0) L.push(() => { x.fillStyle = `rgba(255,255,255,${0.5 * f})`; x.fillRect(0, 0, 1080, 1920); });
  }
  if (id === "s4") {
    const Br = at("s4", "break", 1, 0.22), Dr = at("s4", "drink", 1, 0.55), Wa = at("s4", "walk", 1, 0.78);
    panelOpen(u, "#bff0c8", "#e8fbe9");
    x.fillStyle = "#7cc47f"; x.fillRect(P.x, GY, P.w, 200); x.strokeStyle = INK; x.lineWidth = 9; x.beginPath(); x.moveTo(P.x, GY); x.lineTo(P.x + P.w, GY); x.stroke();
    // a tree and a bench: a rest stop
    shape(() => x.rect(905, 800, 40, 415), "#8a5a33", 8); shape(() => x.arc(925, 750, 120, 0, 6.283), GREEN, 9);
    moto(300, GY, 0.72, { rider: false });
    shape(() => x.rect(160, 1075, 18, 140), "#555", 5);                   // kickstand-ish post + P sign
    shape(() => x.roundRect(110, 955, 118, 118, 16), BLUE, 8);
    x.font = FONT(90); x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = WHITE; x.fillText("P", 169, 1019);
    const wk = u > Wa - 0.1 ? (u - Wa + 0.1) * 9 : 0, px = 700 + (wk ? Math.sin(wk * 0.25) * 60 : 0);
    person(px, GY, 0.85, { walk: wk, drink: sm(Dr - 0.15, Dr + 0.25, u) * (1 - sm(Wa - 0.2, Wa, u)), eyeOpen: lerp(0.5, 1, sm(Dr, Dr + 0.6, u)) });
    panelClose();
    L.push(() => tag("TAKE A BREAK", 540, TY, GREEN, sm(Br - 0.1, Br + 0.15, u) * (1 - sm(Dr - 0.25, Dr - 0.05, u)), 70));
    L.push(() => tag("DRINK WATER", 540, TY, BLUE, sm(Dr - 0.05, Dr + 0.15, u) * (1 - sm(Wa - 0.25, Wa - 0.05, u)), 70));
    L.push(() => tag("WALK AROUND", 540, TY, GREEN, sm(Wa - 0.05, Wa + 0.15, u), 70));
  }
  if (id === "s5") {
    const Lo = at("s5", "long", 1, 0.08), Ev = at("s5", "every", 1, 0.42), Re = at("s5", "rest", 1, 0.85);
    panelOpen(u, "#d9f2c4", "#c4e6a8");
    // blocks of map
    x.fillStyle = "rgba(255,255,255,0.45)"; [[120, 560, 220, 160], [700, 760, 240, 150], [140, 1000, 160, 120], [520, 1300, 300, 120], [470, 560, 170, 110]].forEach(([a, b, c, d]) => x.fillRect(a, b, c, d));
    x.save(); x.lineCap = "round"; x.lineJoin = "round"; x.beginPath(); ROUTE.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b)));
    x.strokeStyle = INK; x.lineWidth = 58; x.stroke(); x.strokeStyle = "#f2f2f2"; x.lineWidth = 42; x.stroke();
    x.setLineDash([26, 22]); x.strokeStyle = ORANGE; x.lineWidth = 8; x.stroke(); x.restore();
    const f = sm(Lo, S.s5[1] - LEAD - 0.1, u);
    const stops = [0.36, 0.7];
    stops.forEach((sf, i) => { const [px, py] = routeAt(sf); pin(px, py, sm(Ev + i * 0.35 - 0.1, Ev + i * 0.35 + 0.15, u), i === 0 ? "1-2 H" : "1-2 H"); });
    const [rx, ry] = routeAt(f);
    shape(() => x.arc(rx, ry, 46, 0, 6.283), RED, 9);
    x.fillStyle = WHITE; x.font = FONT(36); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("YOU", rx, ry + 2);
    shape(() => { x.arc(880, 600, 40, 0, 6.283); }, YEL, 8);           // destination flag dot
    panelClose();
    L.push(() => tag("LONG TRIP?", 540, TY, YEL, sm(Lo - 0.1, Lo + 0.15, u) * (1 - sm(Ev - 0.3, Ev - 0.1, u)), 72));
    L.push(() => tag("STOP EVERY 1-2 HOURS", 540, TY, GREEN, sm(Ev - 0.05, Ev + 0.15, u), 58));
    L.push(() => check(840, 1390, sm(Re, Re + 0.3, u)));
  }
  if (id === "s6") {
    const Ya = at("s6", "yawning", 1, 0.1), Le = at("s6", "leave", 1, 0.3), An = at("s6", "another", 1, 0.75), Wy = at("s6", "way", 1, 0.9);
    panelOpen(u, "#2a2f5c", "#5a4b8c");
    x.fillStyle = "#fff6c0"; x.beginPath(); x.arc(860, 640, 60, 0, 6.283); x.fill(); x.fillStyle = "#2a2f5c"; x.beginPath(); x.arc(885, 625, 55, 0, 6.283); x.fill();   // moon
    road(GY, 0);
    moto(290, GY, 0.72, { rider: false });
    const pa = 1 - sm(Wy - 0.2, Wy + 0.1, u);
    if (pa > 0) { x.save(); x.globalAlpha = pa; person(700, GY, 0.85, { yawn: sm(Ya - 0.1, Ya + 0.2, u) * (1 - sm(Le + 0.3, Le + 0.6, u)), eyeOpen: 0.3, wave: sm(An - 0.2, An + 0.15, u) }); x.restore(); }
    const tx = lerp(1400, 700, sm(An - 0.1, Wy + 0.1, u));
    if (u > An - 0.2) car(tx, GY, 0.9, YEL, { taxi: true, rot: t * 8 });
    // key leaves the bike at "leave"
    const ka = sm(Le - 0.1, Le + 0.2, u) * (1 - sm(An - 0.2, An, u));
    const pk = sm(Le - 0.1, Le + 0.25, u);
    if (pk > 0) { x.save(); x.translate(150, 1000); const s2 = 0.4 + 0.6 * back(0, 1, pk); x.scale(s2, s2); shape(() => x.rect(-9, 0, 18, 215), "#888", 5); shape(() => x.roundRect(-62, -124, 124, 124, 16), BLUE, 8);
      x.font = FONT(96); x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = WHITE; x.fillText("P", 0, -58); x.restore(); }
    if (ka > 0) { x.save(); x.globalAlpha = ka; x.translate(420, 860); shape(() => { x.arc(0, -30, 34, Math.PI, 0); x.lineTo(34, -30); x.lineTo(22, -30); x.arc(0, -30, 22, 0, Math.PI, true); x.closePath(); }, "#c9ced6", 6); shape(() => x.roundRect(-48, -32, 96, 80, 12), YEL, 8); x.restore(); }
    panelClose();
    L.push(() => tag("STILL YAWNING?", 540, TY, YEL, sm(Ya - 0.2, Ya + 0.1, u) * (1 - sm(Le - 0.25, Le - 0.05, u)), 68));
    L.push(() => tag("LEAVE THE BIKE", 540, TY, RED, sm(Le - 0.05, Le + 0.15, u) * (1 - sm(An - 0.25, An - 0.05, u)), 66));
    L.push(() => tag("GET HOME ANOTHER WAY", 540, TY, GREEN, sm(An - 0.05, An + 0.15, u), 54));
    L.push(() => check(860, 760, sm(Wy + 0.05, Wy + 0.35, u)));
  }
  L.forEach((fn) => fn());

  if (id === "s7") {
    panelOpen(u, YEL, YEL); panelClose();
    words(["TIRED?"], WHITE, 820, 0.0, 1, 190, flash(u, at("s7", "tired", 1, 0.1)));
    words(["DON'T RIDE."], RED, 1160, at("s7", "don't", 1, 0.3) - 0.05, 1, 170, flash(u, at("s7", "ride", 1, 0.6) + 0.1));
  }
  if (id === "s8") {
    const [c1 = "DOWNLOAD", c2 = "APEX"] = BRAND.cta || [];
    words([c1], WHITE, 720, 0.1, 1, 140);
    words([c2], RED, 930, 0.25, 1, 190);
    if (BRAND.sub) tag(BRAND.sub, 540, 1140, YEL, sm(0.5, 0.75, u), 54);
  }
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["tired-ride"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
