// one-drink (Apex 98, TikTok, NEVER) - PHONE APP / GAUGE UI style: dark app screens on a navy grid, rounded neon cards,
// dials and meters, chat bubbles, a ride-home app.
// s1 a group chat "DRINKS TONIGHT?" + a beer glass filling, "JUST ONE". s2 a REACTION dial swings into red, then the
// screen blurs: JUDGEMENT meter drops. s3 a lean gauge: the bike (seen from behind) wobbles side to side into the red, X.
// s4 green plan card: "RIDING TONIGHT" toggle on, menu: beer struck out, water + soda ticked. s5 ride-home map: the bike
// parks with a lock, a taxi drives to HOME. s6 morning: sun, "PICK UP BIKE 9:00" reminder, CLEAR HEAD meter full, tick.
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
const BG = "#070b18", CARD = "#121a33", CARD2 = "#1b2547", LINE = "#2c3a6b", RED = "#ff3b4e", GREEN = "#2ee87a", VIO = "#9b6bff",
  YEL = "#ffd23a", ORANGE = "#ff8a2a", CYAN = "#44d7ff", WHITE = "#ffffff", MUTE = "#7f8bb3", AMBER = "#ffb02e";
const FONT = (px, w = 900) => `${w} ${px}px Inter, Arial, sans-serif`;

let curU = 0;
function words(lines, color, cy, t0, a = 1, maxPx = 150, flashK = 0) {
  if (a <= 0) return;
  x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.textAlign = "center"; x.textBaseline = "middle"; x.lineJoin = "round";
  const sizes = lines.map((L) => { x.font = FONT(100); const n = L.split(" ").length - 1; return Math.min(maxPx, (800 / (x.measureText(L).width + n * 18)) * 100); });
  const tot = sizes.reduce((s, q) => s + q * 1.06, 0);
  let y = cy - tot / 2, wi = 0;
  lines.forEach((L, li) => {
    const px = sizes[li]; x.font = FONT(px);
    const parts = L.split(" "), sp = Math.max(x.measureText(" ").width, px * 0.32);
    const ws = parts.map((q) => x.measureText(q).width), full = ws.reduce((s, w) => s + w, 0) + sp * (parts.length - 1);
    let X = 510 - full / 2; const Y = y + px * 0.53;
    parts.forEach((q, i) => {
      const s0 = t0 + wi * 0.07, kk = back(s0, s0 + 0.3, curU), o = sm(s0, s0 + 0.1, curU);
      x.save(); x.translate(X + ws[i] / 2, Y + (1 - kk) * 30); x.scale(0.5 + 0.5 * kk, 0.5 + 0.5 * kk); x.globalAlpha = a * o;
      x.shadowColor = flashK > 0.05 ? YEL : color; x.shadowBlur = 30;
      x.lineWidth = Math.max(12, px * 0.14); x.strokeStyle = "#000"; x.strokeText(q, 0, 0);
      x.fillStyle = flashK > 0.05 ? YEL : color; x.fillText(q, 0, 0);
      x.restore();
      X += ws[i] + sp; wi++;
    });
    y += px * 1.06;
  });
  x.restore();
}
const TY = 380;
function tag(txt, X, Y, color, a, px = 60) {       // app pill: rounded, neon border, glow
  if (a <= 0) return;
  x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.font = FONT(px);
  const w = x.measureText(txt).width + 80, h = px * 1.7, s = 0.7 + 0.3 * back(0, 1, a);
  X = cl(X, 60 + w / 2, 930 - w / 2);
  x.translate(X, Y); x.scale(s, s); x.globalAlpha = Math.min(1, a * 1.5);
  x.shadowColor = color; x.shadowBlur = 40;
  x.fillStyle = color; x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, h / 2); x.fill();
  x.shadowBlur = 0;
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = color === YEL || color === GREEN || color === AMBER ? "#07101f" : WHITE;
  x.fillText(txt, 0, 4);
  x.restore();
}
function stampX(X, Y, a) {
  if (a <= 0) return;
  x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.translate(X, Y); const s = 1.6 - 0.6 * back(0, 1, a); x.scale(s, s); x.globalAlpha = cl(a * 1.3);
  x.lineCap = "round"; x.shadowColor = RED; x.shadowBlur = 40;
  x.strokeStyle = RED; x.lineWidth = 40; x.beginPath(); x.moveTo(-110, -110); x.lineTo(110, 110); x.moveTo(110, -110); x.lineTo(-110, 110); x.stroke();
  x.restore();
}
function check(X, Y, a, r = 1) {
  if (a <= 0) return;
  x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.translate(X, Y); const s = (0.6 + 0.4 * back(0, 1, a)) * r; x.scale(s, s); x.globalAlpha = cl(a * 1.3);
  x.shadowColor = GREEN; x.shadowBlur = 30; x.fillStyle = GREEN; x.beginPath(); x.arc(0, 0, 90, 0, 6.283); x.fill(); x.shadowBlur = 0;
  x.lineCap = "round"; x.lineJoin = "round"; x.strokeStyle = "#07101f"; x.lineWidth = 26;
  x.beginPath(); x.moveTo(-42, 2); x.lineTo(-10, 36); x.lineTo(48, -34); x.stroke();
  x.restore();
}
function rr(X, Y, w, h, r, fill, stroke, lw = 4) { x.beginPath(); x.roundRect(X, Y, w, h, r); if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.strokeStyle = stroke; x.lineWidth = lw; x.stroke(); } }
function txt(s, X, Y, px, col, align = "center", w = 900) { x.font = FONT(px, w); x.textAlign = align; x.textBaseline = "middle"; x.fillStyle = col; x.fillText(s, X, Y); }

// ---------- background + app screen ----------
const P = { x: 90, y: 470, w: 840, h: 760 };
function bg(t) {
  const g = x.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, "#0a1030"); g.addColorStop(1, BG); x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
  x.fillStyle = "rgba(90,120,255,0.10)";
  for (let gy = 20; gy < 1920; gy += 48) for (let gx = 20; gx < 1080; gx += 48) { x.beginPath(); x.arc(gx, gy, 2.4, 0, 6.283); x.fill(); }
}
function screenOpen(u, title, accent) {           // slide-up app screen; caller must screenClose()
  const k = back(-0.05, 0.25, u), dy = (1 - k) * 60;
  x.save(); x.translate(0, dy); x.globalAlpha = cl(0.3 + k);
  x.shadowColor = accent; x.shadowBlur = 50; rr(P.x, P.y, P.w, P.h, 48, CARD); x.shadowBlur = 0;
  rr(P.x, P.y, P.w, P.h, 48, null, accent, 5);
  x.save(); x.beginPath(); x.roundRect(P.x, P.y, P.w, P.h, 48); x.clip();
  rr(P.x, P.y, P.w, 96, 0, CARD2);
  x.fillStyle = accent; x.beginPath(); x.arc(P.x + 60, P.y + 48, 14, 0, 6.283); x.fill();
  txt(title, P.x + 92, P.y + 50, 40, WHITE, "left", 800);
  x.fillStyle = MUTE; for (let i = 0; i < 3; i++) x.fillRect(P.x + P.w - 120 + i * 26, P.y + 60 - i * 9, 16, 12 + i * 9);   // signal bars
}
function screenClose() { x.restore(); x.restore(); }

// ---------- icons ----------
function glass(cx, cy, s, kind, fill, a = 1) {    // kind: beer | water ; fill 0..1
  x.save(); x.translate(cx, cy); x.scale(s, s); x.globalAlpha *= a;
  const liq = kind === "beer" ? AMBER : "#7fd8ff";
  x.save(); x.beginPath(); x.moveTo(-70, -110); x.lineTo(70, -110); x.lineTo(55, 110); x.lineTo(-55, 110); x.closePath(); x.clip();
  x.fillStyle = "rgba(255,255,255,0.08)"; x.fillRect(-80, -120, 160, 240);
  const ly = lerp(110, -80, fill); x.fillStyle = liq; x.fillRect(-80, ly, 160, 240);
  if (kind === "beer" && fill > 0.05) { x.fillStyle = "#fff6e0"; x.beginPath(); for (let i = -3; i <= 3; i++) x.arc(i * 22, ly - 6, 22, 0, 6.283); x.fill(); }
  x.fillStyle = "rgba(255,255,255,0.35)"; x.fillRect(-48, -90, 12, 180);
  x.restore();
  x.strokeStyle = WHITE; x.lineWidth = 8; x.lineJoin = "round"; x.beginPath(); x.moveTo(-70, -110); x.lineTo(-55, 110); x.lineTo(55, 110); x.lineTo(70, -110); x.stroke();
  if (kind === "beer") { x.beginPath(); x.moveTo(68, -60); x.quadraticCurveTo(130, -50, 120, 10); x.quadraticCurveTo(112, 60, 60, 55); x.stroke(); }
  x.restore();
}
function can(cx, cy, s, a = 1) {
  x.save(); x.translate(cx, cy); x.scale(s, s); x.globalAlpha *= a;
  rr(-55, -105, 110, 210, 22, "#e84a8a", WHITE, 7);
  rr(-40, -120, 80, 20, 8, "#c9ced6");
  x.fillStyle = WHITE; x.beginPath(); x.moveTo(-55, -10); x.quadraticCurveTo(0, -50, 55, -10); x.lineTo(55, 20); x.quadraticCurveTo(0, -20, -55, 20); x.closePath(); x.fill();
  x.restore();
}
function bikeSide(cx, cy, s, col, rot = 0) {          // neon line motorcycle, side view facing right
  x.save(); x.translate(cx, cy); x.scale(s, s); x.lineCap = "round"; x.lineJoin = "round";
  x.shadowColor = col; x.shadowBlur = 18; x.strokeStyle = col; x.lineWidth = 12;
  [[-120, 0], [120, 0]].forEach(([wx, wy]) => { x.beginPath(); x.arc(wx, wy, 62, 0, 6.283); x.stroke(); x.beginPath(); x.arc(wx, wy, 14, 0, 6.283); x.stroke();
    for (let i = 0; i < 3; i++) { const a2 = rot + i * 2.094; x.beginPath(); x.moveTo(wx, wy); x.lineTo(wx + Math.cos(a2) * 50, wy + Math.sin(a2) * 50); x.stroke(); } });
  x.beginPath(); x.moveTo(-120, 0); x.lineTo(-20, -70); x.lineTo(60, -70); x.lineTo(120, 0); x.stroke();      // frame
  x.beginPath(); x.moveTo(120, 0); x.lineTo(80, -140); x.lineTo(50, -165); x.stroke();                         // fork + bars
  x.fillStyle = col; x.beginPath(); x.moveTo(-30, -78); x.quadraticCurveTo(20, -140, 80, -118); x.lineTo(70, -80); x.closePath(); x.fill();   // tank
  x.beginPath(); x.moveTo(-150, -86); x.lineTo(-30, -92); x.lineTo(-30, -74); x.lineTo(-140, -70); x.closePath(); x.fill();   // seat
  x.fillStyle = YEL; x.beginPath(); x.arc(96, -110, 14, 0, 6.283); x.fill();
  x.restore();
}
function bikeRear(cx, cy, s, ang, col) {               // bike + rider seen from behind, tilting by ang (rad) about the tyre contact
  x.save(); x.translate(cx, cy); x.rotate(ang); x.scale(s, s); x.lineCap = "round"; x.lineJoin = "round";
  x.shadowColor = col; x.shadowBlur = 20;
  rr(-34, -150, 68, 150, 30, "#2a2f45", col, 8);                                  // rear tyre
  rr(-80, -250, 160, 100, 26, CARD2, col, 8);                                     // seat/tail
  x.fillStyle = RED; x.fillRect(-50, -232, 100, 22);                              // tail light
  x.strokeStyle = col; x.lineWidth = 16; x.beginPath(); x.moveTo(-190, -400); x.lineTo(190, -400); x.stroke();     // bars
  rr(-95, -470, 190, 230, 60, "#3550b8", col, 8);                                 // rider back
  x.beginPath(); x.moveTo(-90, -440); x.lineTo(-180, -400); x.moveTo(90, -440); x.lineTo(180, -400); x.strokeStyle = "#3550b8"; x.lineWidth = 34; x.stroke();
  x.fillStyle = WHITE; x.beginPath(); x.arc(0, -545, 80, 0, 6.283); x.fill(); x.strokeStyle = col; x.lineWidth = 8; x.stroke();   // helmet
  x.fillStyle = RED; x.fillRect(-80, -560, 160, 18);
  x.restore();
}
function taxi(cx, cy, s, rot) {                         // flat side view car facing right
  x.save(); x.translate(cx, cy); x.scale(s, s);
  rr(-110, -120, 190, 70, 26, YEL); rr(-90, -108, 70, 46, 10, "#9fd8ff"); rr(-10, -108, 70, 46, 10, "#9fd8ff");
  rr(-160, -70, 320, 70, 24, YEL);
  rr(-40, -150, 80, 30, 8, "#07101f"); txt("TAXI", 0, -134, 22, YEL);
  x.fillStyle = "#07101f"; for (let i = 0; i < 8; i++) if (i % 2) x.fillRect(-160 + i * 40, -40, 40, 14);
  [[-95, 0], [95, 0]].forEach(([wx, wy]) => { x.fillStyle = "#1a1a1a"; x.beginPath(); x.arc(wx, wy, 34, 0, 6.283); x.fill(); x.fillStyle = "#c9ced6"; x.beginPath(); x.arc(wx, wy, 14, 0, 6.283); x.fill();
    x.strokeStyle = "#1a1a1a"; x.lineWidth = 5; x.beginPath(); x.moveTo(wx, wy); x.lineTo(wx + Math.cos(rot) * 14, wy + Math.sin(rot) * 14); x.stroke(); });
  x.restore();
}
function lock(cx, cy, s, col, a) {
  if (a <= 0) return;
  x.save(); x.translate(cx, cy); const k = 0.5 + 0.5 * back(0, 1, a); x.scale(s * k, s * k); x.globalAlpha *= cl(a * 1.4);
  x.shadowColor = col; x.shadowBlur = 24;
  x.strokeStyle = col; x.lineWidth = 16; x.beginPath(); x.arc(0, -40, 36, Math.PI, 0); x.lineTo(36, -10); x.moveTo(-36, -10); x.lineTo(-36, -40); x.stroke();
  rr(-58, -14, 116, 90, 18, col); x.fillStyle = "#07101f"; x.beginPath(); x.arc(0, 26, 12, 0, 6.283); x.fill();
  x.restore();
}
function dial(cx, cy, r, val, label, a = 1) {       // half-circle dial; val 0 (green, left) .. 1 (red, right)
  x.save(); x.globalAlpha *= a; x.lineCap = "butt";
  const segs = [[GREEN, 0, 0.4], [YEL, 0.4, 0.65], [RED, 0.65, 1]];
  segs.forEach(([c, a0, a1]) => { x.strokeStyle = c; x.lineWidth = 46; x.shadowColor = c; x.shadowBlur = 20; x.beginPath(); x.arc(cx, cy, r, Math.PI + a0 * Math.PI, Math.PI + a1 * Math.PI); x.stroke(); });
  x.shadowBlur = 0;
  const ang = Math.PI + cl(val) * Math.PI;
  x.strokeStyle = WHITE; x.lineWidth = 16; x.lineCap = "round"; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(ang) * (r - 40), cy + Math.sin(ang) * (r - 40)); x.stroke();
  x.fillStyle = WHITE; x.beginPath(); x.arc(cx, cy, 24, 0, 6.283); x.fill();
  txt("FAST", cx - r + 10, cy + 60, 34, GREEN); txt("SLOW", cx + r - 10, cy + 60, 34, RED);
  if (label) txt(label, cx, cy + 130, 50, WHITE);
  x.restore();
}
function meter(X, Y, w, h, val, col, label) {
  rr(X, Y, w, h, h / 2, "#0b1124", LINE, 4);
  x.save(); x.shadowColor = col; x.shadowBlur = 24; rr(X + 6, Y + 6, Math.max(h - 12, (w - 12) * cl(val)), h - 12, (h - 12) / 2, col); x.restore();
  if (label) txt(label, X, Y - 40, 40, WHITE, "left", 800);
}
function bubble(X, Y, s, who, col, a, right = false) {
  if (a <= 0) return;
  x.save(); x.font = FONT(50, 800);
  const w = x.measureText(s).width + 70, h = 100;
  const bx = right ? X - w : X, k = 0.6 + 0.4 * back(0, 1, a);
  x.translate(bx + (right ? w : 0), Y + h / 2); x.scale(k, k); x.translate(-(bx + (right ? w : 0)), -(Y + h / 2)); x.globalAlpha *= cl(a * 1.5);
  rr(bx, Y, w, h, 34, col);
  txt(s, bx + w / 2, Y + h / 2 + 3, 50, col === WHITE || col === GREEN ? "#07101f" : WHITE, "center", 800);
  if (who) txt(who, bx + (right ? w - 10 : 10), Y - 26, 30, MUTE, right ? "right" : "left", 700);
  x.restore();
}
function avatar(X, Y, r, col, ch) { x.fillStyle = col; x.beginPath(); x.arc(X, Y, r, 0, 6.283); x.fill(); txt(ch, X, Y + 3, r, "#07101f"); }

function frame(t) {
  const { id, u } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.shadowBlur = 0; x.filter = "none";
  bg(t);
  const L = [];

  if (id === "s1") {
    const Fr = at("s1", "friends", 1, 0.2), On = at("s1", "one", 1, 0.75), Dr = at("s1", "drink", 1, 0.85);
    screenOpen(u + 0.5, "FRIENDS", VIO);
    avatar(150, 640, 40, ORANGE, "D"); avatar(150, 800, 40, CYAN, "M");
    bubble(210, 600, "DRINKS TONIGHT?", "DANA", "#2b3870", sm(Fr - 0.3, Fr - 0.05, u));
    bubble(210, 760, "JUST ONE!", "MAX", "#2b3870", sm(On - 0.35, On - 0.1, u));
    const ga = sm(On - 0.2, On + 0.1, u);
    if (ga > 0) glass(700, 1010, 1.05 * (0.6 + 0.4 * back(0, 1, ga)), "beer", sm(On - 0.1, Dr + 0.4, u), ga);
    bikeSide(300, 1120, 0.85, RED, 0);
    screenClose();
    words(["NEVER RIDE AFTER", "A DRINK"], RED, 300, -0.6, 1, 128, Math.max(flash(u, at("s1", "never", 1, 0.4)), flash(u, Dr)));
  }
  if (id === "s2") {
    const Sl = at("s2", "slows", 1, 0.15), Re = at("s2", "reactions", 1, 0.35), Bl = at("s2", "blurs", 1, 0.6), Ju = at("s2", "judgement", 1, 0.8);
    screenOpen(u, "RIDER CHECK", RED);
    const v = lerp(0.12, 0.92, sm(Sl - 0.1, Re + 0.5, u)) + 0.03 * Math.sin(t * 13);
    const blur = sm(Bl - 0.1, Bl + 0.3, u);
    x.filter = blur > 0.02 ? `blur(${(blur * 9).toFixed(1)}px)` : "none";
    dial(510, 870, 250, v, "REACTION TIME");
    meter(200, 1100, 620, 64, lerp(0.95, 0.18, sm(Bl, Ju + 0.6, u)), lerp(0, 1, sm(Bl, Ju + 0.4, u)) > 0.5 ? RED : GREEN, "JUDGEMENT");
    if (blur > 0.05) { x.filter = "none"; x.globalAlpha = 0.25 * blur; x.drawImage(cv, 0, 0, 1080, 1920, 24, 0, 1080, 1920); x.globalAlpha = 1; }   // double vision ghost
    x.filter = "none";
    screenClose();
    L.push(() => tag("SLOWER REACTIONS", 510, TY, RED, sm(Sl - 0.1, Sl + 0.15, u) * (1 - sm(Bl - 0.3, Bl - 0.1, u)), 60));
    L.push(() => tag("BLURRED JUDGEMENT", 510, TY, RED, sm(Bl - 0.05, Bl + 0.15, u), 58));
  }
  if (id === "s3") {
    const Tw = at("s3", "two", 1, 0.12), Th = at("s3", "throws", 1, 0.38), Ba = at("s3", "balance", 1, 0.7);
    screenOpen(u, "LEAN ANGLE", RED);
    // lean arc gauge
    x.save(); x.lineCap = "butt";
    [[RED, -1.0, -0.5], [GREEN, -0.5, 0.5], [RED, 0.5, 1.0]].forEach(([c, a0, a1]) => { x.strokeStyle = c; x.globalAlpha = 0.55; x.lineWidth = 30; x.beginPath(); x.arc(510, 1180, 560, -Math.PI / 2 + a0 * 0.6, -Math.PI / 2 + a1 * 0.6); x.stroke(); });
    x.restore();
    const amp = lerp(0.04, 0.34, sm(Th - 0.2, Ba + 0.3, u)), ang = amp * Math.sin(u * 5.2);
    const fall = u > Ba + 0.2 ? 0.25 * sm(Ba + 0.2, Ba + 0.6, u) : 0;
    bikeRear(510, 1170, 0.95, ang + fall, Math.abs(ang) > 0.17 || fall > 0 ? RED : CYAN);
    x.save(); x.strokeStyle = WHITE; x.lineWidth = 8; x.translate(510, 1180); x.rotate(ang + fall); x.beginPath(); x.moveTo(0, -620); x.lineTo(0, -680); x.stroke(); x.restore();
    screenClose();
    L.push(() => tag("ON TWO WHEELS", 510, TY, RED, sm(Tw - 0.15, Tw + 0.1, u) * (1 - sm(Th + 0.2, Th + 0.4, u)), 62));
    L.push(() => tag("BALANCE OFF", 510, TY, RED, sm(Th + 0.25, Th + 0.45, u), 66));
    L.push(() => stampX(780, 700, sm(Ba + 0.25, Ba + 0.55, u)));
  }
  if (id === "s4") {
    const De = at("s4", "decide", 1, 0.12), Go = at("s4", "out", 1, 0.45), Wa = at("s4", "water", 1, 0.5), So = at("s4", "soda", 1, 0.66), Ri = at("s4", "ride", 1, 0.88);
    screenOpen(u, "TONIGHT'S PLAN", GREEN);
    // toggle row
    const on = sm(De + 0.1, De + 0.4, u);
    rr(140, 600, 740, 130, 30, CARD2);
    bikeSide(250, 690, 0.33, GREEN, 0);
    txt("RIDING TONIGHT", 340, 665, 46, WHITE, "left", 800);
    rr(700, 630, 140, 70, 35, on > 0.5 ? GREEN : "#3a4466"); x.fillStyle = WHITE; x.beginPath(); x.arc(lerp(735, 805, on), 665, 28, 0, 6.283); x.fill();
    // menu
    const ma = sm(Go - 0.1, Go + 0.2, u);
    x.save(); x.globalAlpha = ma;
    glass(240, 960, 0.75, "beer", 0.8, 1);
    const sx = sm(Go + 0.05, Go + 0.3, u);
    if (sx > 0) { x.save(); x.strokeStyle = RED; x.lineWidth = 18; x.lineCap = "round"; x.shadowColor = RED; x.shadowBlur = 20; x.beginPath(); x.moveTo(150, 870); x.lineTo(150 + 190 * sx, 870 + 200 * sx); x.stroke(); x.restore(); }
    glass(520, 960, 0.75 * (1 + 0.12 * flash(u, Wa)), "water", 0.75, sm(Wa - 0.2, Wa, u) * 0.6 + 0.4);
    can(770, 960, 0.8 * (1 + 0.12 * flash(u, So)), sm(So - 0.2, So, u) * 0.6 + 0.4);
    x.restore();
    screenClose();
    L.push(() => check(580, 1090, sm(Wa, Wa + 0.25, u), 0.55));
    L.push(() => check(830, 1090, sm(So, So + 0.25, u), 0.55));
    L.push(() => tag("DECIDE BEFORE", 510, TY, GREEN, sm(De - 0.1, De + 0.15, u) * (1 - sm(Wa - 0.25, Wa - 0.05, u)), 66));
    L.push(() => tag("WATER OR SODA", 510, TY, GREEN, sm(Wa - 0.05, Wa + 0.15, u), 66));
  }
  if (id === "s5") {
    const Le = at("s5", "leave", 1, 0.3), Ta = at("s5", "taxi", 1, 0.75), Ho = at("s5", "home", 1, 0.85);
    screenOpen(u, "RIDE HOME", VIO);
    // map blocks + route
    x.fillStyle = "#18224a"; [[130, 590, 220, 150], [400, 590, 200, 110], [660, 600, 220, 220], [130, 800, 160, 140], [460, 760, 160, 180]].forEach(([a, b, c, d]) => { x.beginPath(); x.roundRect(a, b, c, d, 18); x.fill(); });
    const RY = 1000;
    x.strokeStyle = "#3a4a85"; x.lineWidth = 70; x.lineCap = "round"; x.beginPath(); x.moveTo(140, RY); x.lineTo(880, RY); x.stroke();
    x.setLineDash([30, 24]); x.strokeStyle = VIO; x.lineWidth = 8; x.beginPath(); x.moveTo(140, RY); x.lineTo(880, RY); x.stroke(); x.setLineDash([]);
    // home pin
    x.save(); x.translate(820, 960); x.fillStyle = GREEN; x.shadowColor = GREEN; x.shadowBlur = 24; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(-50, -60, -50, -95); x.arc(0, -95, 50, Math.PI, 0); x.quadraticCurveTo(50, -60, 0, 0); x.fill(); x.restore();
    txt("HOME", 820, 870, 36, WHITE);
    // parked bike + lock
    bikeSide(260, 1180, 0.55, lerp(0, 1, sm(Le - 0.1, Le + 0.2, u)) > 0.5 ? VIO : RED, 0);
    lock(380, 1080, 0.7, VIO, sm(Le + 0.05, Le + 0.35, u));
    txt("P", 150, 1100, 70, VIO);
    // taxi drives to home
    const tx = lerp(-150, 700, sm(Ta - 0.2, Ho + 0.4, u));
    if (u > Ta - 0.3) taxi(tx, RY + 10, 0.75, t * 9);
    screenClose();
    L.push(() => tag("LEAVE THE BIKE", 510, TY, VIO, sm(Le - 0.1, Le + 0.15, u) * (1 - sm(Ta - 0.3, Ta - 0.1, u)), 64));
    L.push(() => tag("TAKE A TAXI HOME", 510, TY, GREEN, sm(Ta - 0.05, Ta + 0.15, u), 58));
  }
  if (id === "s6") {
    const To = at("s6", "tomorrow", 1, 0.3), He = at("s6", "head", 1, 0.7), Cl = at("s6", "clear", 1, 0.85);
    screenOpen(u, "TOMORROW", GREEN);
    // sunrise
    const sr = sm(-0.1, To + 0.3, u);
    x.save(); x.beginPath(); x.rect(P.x, P.y + 96, P.w, 360); x.clip();
    const sg = x.createLinearGradient(0, P.y + 96, 0, P.y + 456); sg.addColorStop(0, "#2b5fb8"); sg.addColorStop(1, "#ffb26b"); x.fillStyle = sg; x.globalAlpha = 0.5 + 0.5 * sr; x.fillRect(P.x, P.y + 96, P.w, 360);
    x.globalAlpha = 1; x.fillStyle = YEL; x.shadowColor = YEL; x.shadowBlur = 50; x.beginPath(); x.arc(700, lerp(1000, 820, sr), 90, 0, 6.283); x.fill();
    x.restore();
    // reminder notification
    const na = sm(To - 0.1, To + 0.2, u);
    if (na > 0) { x.save(); x.globalAlpha = cl(na * 1.4); x.translate(0, (1 - back(0, 1, na)) * -60);
      rr(130, 640, 760, 150, 34, "rgba(255,255,255,0.95)"); bikeSide(220, 735, 0.28, "#13a85a", 0);
      txt("PICK UP BIKE", 300, 690, 46, "#07101f", "left", 900); txt("9:00", 300, 748, 40, "#3a4466", "left", 800); x.restore(); }
    meter(200, 1090, 620, 64, sm(He - 0.3, Cl + 0.3, u), GREEN, "CLEAR HEAD");
    screenClose();
    L.push(() => tag("TOMORROW", 510, TY, GREEN, sm(To - 0.1, To + 0.15, u) * (1 - sm(He - 0.3, He - 0.1, u)), 70));
    L.push(() => tag("HEAD CLEAR", 510, TY, GREEN, sm(He - 0.05, He + 0.15, u), 70));
    L.push(() => check(800, 980, sm(Cl + 0.05, Cl + 0.35, u), 0.8));
  }
  L.forEach((fn) => fn());

  if (id === "s7") {
    screenOpen(u, "APEX", ORANGE); screenClose();
    words(["DRINKING?"], ORANGE, 760, 0.0, 1, 170, flash(u, at("s7", "drinking", 1, 0.1)));
    words(["DON'T RIDE."], ORANGE, 1010, at("s7", "don't", 1, 0.3) - 0.05, 1, 170, flash(u, at("s7", "ride", 1, 0.6) + 0.1));
  }
  if (id === "s8") {
    const [c1 = "DOWNLOAD", c2 = "APEX"] = BRAND.cta || [];
    words([c1], WHITE, 720, 0.1, 1, 140);
    words([c2], RED, 930, 0.25, 1, 190);
    if (BRAND.sub) tag(BRAND.sub, 510, 1140, YEL, sm(0.5, 0.75, u), 54);
  }
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["one-drink"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
