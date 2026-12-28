// packed-meal (DoFast 34): window opens at work - never leave your first meal to chance; pack it the night before
// (eggs, yogurt, leftovers). Helpers from reels 27-33 (same look). Voice af_bella 1.1.
// Times come only from assets/words.json via at(); time only from hf-seek.
const { S, W, LEAD, BRAND = {} } = window.__EV;
const IDS = Object.keys(S);
const at = (id, word, n = 1, fb = 0.3) => {
  const k = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
  const hits = W[id].words.filter((w) => k(w.text).startsWith(k(word)));
  return hits[n - 1] ? hits[n - 1].start : S[id][1] * fb;
};
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const sm = (a, b, v) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const sceneOf = (t) => { let id = IDS[0]; for (const k of IDS) if (t >= S[k][0]) id = k; return { id, u: t - S[id][0] - LEAD, d: S[id][1] }; };

const cv = document.getElementById("world");
const x = cv.getContext("2d");
const LINE = "#f4f6ff", INK = "#141821";
const RED = "#ff3b47", GRN = "#2ee88a", VIO = "#8f6bff", ORG = "#ff9f1c", YEL = "#ffd84a", BLU = "#5cc8ff", PNK = "#ff7ac8";
const CX = 480, TAU = Math.PI * 2;
const FONT = (px, w = 900) => `${w} ${px}px Inter, "Helvetica Neue", Arial, sans-serif`;

function rr(X, Y, w, h, r) {
  x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r);
  x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath();
}
const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));

function room(day) {
  const wall = mix([12, 14, 30], [60, 42, 44], day);
  x.fillStyle = `rgb(${wall})`; x.fillRect(0, 0, 1080, 1920);
  x.fillStyle = `rgb(${mix([8, 9, 18], [40, 26, 24], day)})`; x.fillRect(0, 1250, 1080, 670);
  x.fillStyle = `rgb(${mix([40, 42, 64], [120, 80, 64], day)})`; x.fillRect(0, 1240, 1080, 22);
  const v = x.createLinearGradient(0, 0, 0, 1920);
  v.addColorStop(0, "rgba(0,0,0,0.5)"); v.addColorStop(0.3, "rgba(0,0,0,0)"); v.addColorStop(0.8, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,0.6)");
  x.fillStyle = v; x.fillRect(0, 0, 1080, 1920);
}

const flash = (u, T) => 1 + 0.14 * Math.exp(-Math.pow((u - T - 0.12) / 0.12, 2));
const buzz = (u, T) => { const p = (u - T) / 0.28; if (p <= 0) return 0; if (p >= 1) return 1; return [0.9, 0.2, 1, 0.4, 1][Math.floor(p * 5)]; };
function neon(txt, X, Y, px, col, T, u, maxW = 780, solid = false) {
  const k = buzz(u, T); if (k <= 0.01) return;
  x.save(); x.font = FONT(px); const w = x.measureText(txt).width; const s = w + 80 > maxW ? maxW / (w + 80) : 1;
  x.translate(X, Y); const f = flash(u, T); x.scale(s * f, s * f);
  const W2 = w / 2 + 40, H2 = px * 0.72;
  x.globalAlpha = cl(k * 1.2);
  x.fillStyle = solid ? col : "rgba(10,8,14,0.88)"; rr(-W2, -H2, W2 * 2, H2 * 2, 22); x.fill();
  x.shadowColor = col; x.shadowBlur = 30 * k; x.strokeStyle = col; x.lineWidth = 6; rr(-W2, -H2, W2 * 2, H2 * 2, 22); x.stroke();
  x.fillStyle = solid ? INK : col; x.textAlign = "center"; x.textBaseline = "middle"; x.shadowBlur = solid ? 0 : 26 * k;
  x.fillText(txt, 0, px * 0.05);
  if (!solid) { x.shadowBlur = 0; x.globalAlpha *= 0.55; x.fillStyle = "#ffffff"; x.fillText(txt, 0, px * 0.05); }
  x.restore();
}
function note(txt, X, Y, T, u, color = LINE, px = 36) {
  const k = sm(T, T + 0.25, u); if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; x.font = FONT(px, 800); x.textAlign = "center"; x.textBaseline = "middle";
  const w = Math.min(x.measureText(txt).width, 820);
  x.fillStyle = "rgba(8,8,12,0.85)"; rr(X - w / 2 - 20, Y - px * 0.8, w + 40, px * 1.6, 12); x.fill();
  x.fillStyle = color; x.fillText(txt, X, Y, 820); x.restore();
}
function pill(txt, col) {
  x.save(); x.fillStyle = col; x.shadowColor = col; x.shadowBlur = 18; rr(CX - 220, 262, 440, 74, 37); x.fill(); x.shadowBlur = 0;
  x.fillStyle = INK; x.font = FONT(44); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(txt, CX, 301); x.restore();
}
function person(X, Y, k, col = ORG, slump = 0, sc = 1) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= cl(k * 2); x.translate(X, Y); x.scale(sc, sc);
  x.shadowColor = col; x.shadowBlur = 22; x.strokeStyle = col; x.lineWidth = 9; x.lineCap = "round";
  x.beginPath(); x.arc(30 * slump, -90 + 26 * slump, 52, 0, TAU); x.stroke();
  x.beginPath(); x.moveTo(-110, 60); x.quadraticCurveTo(-100, -20 + 14 * slump, 0, -24 + 20 * slump); x.quadraticCurveTo(100, -20 + 14 * slump, 110, 60); x.stroke();
  x.restore();
}
function stamp(txt, X, Y, T, u, col = RED) {
  const k = sm(T, T + 0.2, u); if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; x.translate(X, Y); x.rotate(-0.14); const s = 1.6 - 0.6 * k; x.scale(s, s);
  x.font = FONT(72); const w = x.measureText(txt).width / 2 + 40;
  x.strokeStyle = col; x.lineWidth = 10; x.shadowColor = col; x.shadowBlur = 20; rr(-w, -58, 2 * w, 116, 14); x.stroke();
  x.fillStyle = col; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(txt, 0, 6); x.restore();
}
function dayBar(Y, a, b, col, k = 1, label = "", meals = [0.55, 0.8], sleep = true) {
  if (k <= 0.01) return;
  const X0 = 120, BW = 720;
  x.save(); x.globalAlpha *= k;
  x.fillStyle = "#14131c"; rr(X0, Y, BW, 80, 40); x.fill();
  if (sleep) { x.fillStyle = "rgba(92,200,255,0.25)"; rr(X0, Y, BW * 0.3, 80, 40); x.fill();
    x.fillStyle = BLU; x.beginPath(); x.arc(X0 + 60, Y + 40, 22, 0, TAU); x.fill(); x.fillStyle = "#14131c"; x.beginPath(); x.arc(X0 + 70, Y + 32, 20, 0, TAU); x.fill(); }
  if (b > a) { x.shadowColor = col; x.shadowBlur = 20; x.fillStyle = col; x.globalAlpha *= 0.85; rr(X0 + BW * a, Y + 12, Math.max(30, BW * (b - a)), 56, 28); x.fill(); x.globalAlpha /= 0.85; x.shadowBlur = 0; }
  x.fillStyle = YEL; for (const m of meals) { x.beginPath(); x.arc(X0 + BW * m, Y + 40, 16, 0, TAU); x.fill(); }
  if (label) { x.fillStyle = col; x.font = FONT(34); x.textAlign = "left"; x.textBaseline = "middle"; x.fillText(label, X0, Y - 34); }
  x.restore();
}
function moon(X, Y, k, R = 60) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; x.fillStyle = BLU; x.shadowColor = BLU; x.shadowBlur = 40;
  x.beginPath(); x.arc(X, Y, R, 0, TAU); x.fill(); x.shadowBlur = 0;
  x.globalCompositeOperation = "destination-out"; x.beginPath(); x.arc(X + R * 0.45, Y - R * 0.3, R * 0.85, 0, TAU); x.fill();
  x.restore();
}

// ---------------- reel 33 props ----------------
// a thermometer; lvl 0..1 fills the red column
function thermo(X, Y, k, lvl, col = RED, sc = 1) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; x.translate(X, Y); x.scale(sc, sc);
  x.strokeStyle = LINE; x.lineWidth = 8; x.shadowColor = col; x.shadowBlur = 18;
  rr(-24, -220, 48, 220, 24); x.stroke(); x.beginPath(); x.arc(0, 30, 44, 0, TAU); x.stroke();
  x.shadowBlur = 0; x.fillStyle = col; x.beginPath(); x.arc(0, 30, 32, 0, TAU); x.fill();
  const h = 20 + 180 * cl(lvl); rr(-12, 10 - h, 24, h, 12); x.fill();
  x.restore();
}
// a bed seen from the side with someone lying in it (head on the pillow, blanket)
function bed(X, Y, k, col = BLU, cover = 1, sc = 1) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; x.translate(X, Y); x.scale(sc, sc);
  x.strokeStyle = col; x.lineWidth = 10; x.lineCap = "round"; x.shadowColor = col; x.shadowBlur = 18;
  x.beginPath(); x.moveTo(-260, -120); x.lineTo(-260, 90); x.moveTo(260, -40); x.lineTo(260, 90); x.moveTo(-260, 40); x.lineTo(260, 40); x.stroke();
  x.shadowBlur = 0; x.fillStyle = LINE; rr(-245, -40, 110, 40, 18); x.fill();
  x.strokeStyle = ORG; x.lineWidth = 9; x.beginPath(); x.arc(-180, -72, 40, 0, TAU); x.stroke();
  x.fillStyle = col; x.globalAlpha *= 0.85; rr(-150, -58 + 10 * (1 - cover), 395, 98, 40); x.fill();
  x.restore();
}
// a glass of water
function glass(X, Y, k, lvl = 0.7, col = BLU, crossed = 0) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; x.translate(X, Y);
  x.fillStyle = col; x.globalAlpha *= 0.75; x.beginPath(); const h = 150 * lvl;
  x.moveTo(-52 + 8 * (1 - lvl), -h); x.lineTo(52 - 8 * (1 - lvl), -h); x.lineTo(44, 0); x.lineTo(-44, 0); x.closePath(); x.fill(); x.globalAlpha /= 0.75;
  x.strokeStyle = LINE; x.lineWidth = 8; x.lineJoin = "round"; x.beginPath(); x.moveTo(-60, -170); x.lineTo(-44, 0); x.lineTo(44, 0); x.lineTo(60, -170); x.stroke();
  x.restore();
  if (crossed > 0.01) cross(X, Y - 85, 95, crossed);
}
// a bowl of soup with steam
function bowl(X, Y, k, u = 0, crossed = 0) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; x.translate(X, Y);
  x.fillStyle = ORG; x.beginPath(); x.ellipse(0, -60, 100, 20, 0, 0, TAU); x.fill();
  x.strokeStyle = LINE; x.lineWidth = 9; x.beginPath(); x.moveTo(-110, -60); x.quadraticCurveTo(-100, 20, 0, 20); x.quadraticCurveTo(100, 20, 110, -60); x.closePath(); x.stroke();
  x.strokeStyle = "rgba(244,246,255,0.6)"; x.lineWidth = 6; x.lineCap = "round";
  for (let i = -1; i <= 1; i++) { x.beginPath(); for (let j = 0; j <= 10; j++) { const yy = -90 - j * 9; const xx = i * 40 + 10 * Math.sin(j * 0.8 + u * 4 + i); j ? x.lineTo(xx, yy) : x.moveTo(xx, yy); } x.stroke(); }
  x.restore();
  if (crossed > 0.01) cross(X, Y - 50, 110, crossed);
}
function cross(X, Y, r, k, col = RED) {
  x.save(); x.globalAlpha *= k; x.strokeStyle = col; x.lineWidth = 14; x.lineCap = "round"; x.shadowColor = col; x.shadowBlur = 20;
  x.beginPath(); x.moveTo(X - r, Y - r); x.lineTo(X - r + 2 * r * k, Y - r + 2 * r * k); x.moveTo(X + r, Y - r); x.lineTo(X + r - 2 * r * k, Y - r + 2 * r * k); x.stroke(); x.restore();
}
// a fasting timer ring: p = progress, paused shows two bars instead of a play state
function timer(X, Y, R, p, col, k = 1, paused = 0) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; x.translate(X, Y);
  x.fillStyle = "#0d0e16"; x.beginPath(); x.arc(0, 0, R, 0, TAU); x.fill();
  x.strokeStyle = "#2a2b3a"; x.lineWidth = 22; x.beginPath(); x.arc(0, 0, R - 14, 0, TAU); x.stroke();
  x.strokeStyle = col; x.shadowColor = col; x.shadowBlur = 24; x.lineCap = "round";
  x.beginPath(); x.arc(0, 0, R - 14, -Math.PI / 2, -Math.PI / 2 + TAU * cl(p, 0.02, 1)); x.stroke(); x.shadowBlur = 0;
  if (paused > 0.01) { x.globalAlpha *= paused; x.fillStyle = col; rr(-R * 0.3, -R * 0.36, R * 0.2, R * 0.72, 10); x.fill(); rr(R * 0.1, -R * 0.36, R * 0.2, R * 0.72, 10); x.fill(); }
  x.restore();
}
// a medical cross sign
function medCross(X, Y, k, col = LINE, s = 1) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; x.translate(X, Y); x.scale(s, s);
  x.fillStyle = "#0d0e16"; x.strokeStyle = col; x.lineWidth = 8; x.shadowColor = col; x.shadowBlur = 24; rr(-110, -110, 220, 220, 34); x.fill(); x.stroke();
  x.shadowBlur = 0; x.fillStyle = RED; rr(-24, -72, 48, 144, 8); x.fill(); rr(-72, -24, 144, 48, 8); x.fill();
  x.restore();
}

// ---------------- reel 34 props ----------------
// a work desk with a laptop
function desk(X, Y, k) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; x.translate(X, Y);
  x.strokeStyle = VIO; x.lineWidth = 12; x.lineCap = "round"; x.shadowColor = VIO; x.shadowBlur = 18;
  x.beginPath(); x.moveTo(-320, 0); x.lineTo(320, 0); x.moveTo(-280, 0); x.lineTo(-280, 170); x.moveTo(280, 0); x.lineTo(280, 170); x.stroke();
  x.shadowBlur = 0; x.strokeStyle = LINE; x.lineWidth = 8; rr(-250, -150, 180, 120, 10); x.stroke();
  x.beginPath(); x.moveTo(-280, -10); x.lineTo(-40, -10); x.stroke();
  x.restore();
}
// a snack shelf: pastry and candy bars; reach 0..1 lights it up
function shelf(X, Y, k, reach) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; x.translate(X, Y);
  x.strokeStyle = RED; x.lineWidth = 9; x.shadowColor = RED; x.shadowBlur = 14 + 20 * reach; rr(-150, -260, 300, 300, 16); x.stroke();
  x.beginPath(); x.moveTo(-150, -110); x.lineTo(150, -110); x.stroke(); x.restore();
  pastry(X - 60, Y - 150, k, 0.5); candy(X + 60, Y - 150, k, 0.5); candy(X - 60, Y - 10, k, 0.5); pastry(X + 60, Y - 10, k, 0.5);
}
function pastry(X, Y, k, s = 1) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; x.translate(X, Y); x.scale(s, s);
  x.fillStyle = "#d9954a"; x.strokeStyle = "#8a5a2a"; x.lineWidth = 6;
  x.beginPath(); x.moveTo(-110, 20); x.quadraticCurveTo(-60, -80, 0, -70); x.quadraticCurveTo(60, -80, 110, 20); x.quadraticCurveTo(0, 50, -110, 20); x.fill(); x.stroke();
  for (const dx of [-50, 0, 50]) { x.beginPath(); x.moveTo(dx - 10, -50); x.quadraticCurveTo(dx + 10, -10, dx, 25); x.stroke(); }
  x.restore();
}
function candy(X, Y, k, s = 1) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; x.translate(X, Y); x.scale(s, s); x.rotate(-0.2);
  x.fillStyle = PNK; rr(-120, -40, 240, 80, 14); x.fill();
  x.fillStyle = "#5a2a1a"; rr(-80, -26, 160, 52, 8); x.fill();
  x.fillStyle = PNK; x.beginPath(); x.moveTo(-120, -40); x.lineTo(-150, -55); x.lineTo(-150, 55); x.lineTo(-120, 40); x.fill();
  x.beginPath(); x.moveTo(120, -40); x.lineTo(150, -55); x.lineTo(150, 55); x.lineTo(120, 40); x.fill();
  x.restore();
}
// a lunch box; fill 0..1 puts food in, then the lid closes at fill 1
function lunchBox(X, Y, k, fill, col = GRN, s = 1) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; x.translate(X, Y); x.scale(s, s);
  x.strokeStyle = col; x.lineWidth = 12; x.shadowColor = col; x.shadowBlur = 22; rr(-210, -110, 420, 220, 30); x.stroke(); x.shadowBlur = 0;
  x.lineWidth = 6; x.beginPath(); x.moveTo(30, -100); x.lineTo(30, 100); x.stroke();
  const f1 = sm(0, 0.35, fill), f2 = sm(0.3, 0.65, fill), f3 = sm(0.6, 0.9, fill);
  if (f1 > 0.01) { x.globalAlpha *= f1; x.fillStyle = LINE; x.beginPath(); x.ellipse(-110, -20, 50, 38, 0, 0, TAU); x.fill(); x.fillStyle = YEL; x.beginPath(); x.arc(-110, -20, 20, 0, TAU); x.fill(); x.globalAlpha /= f1; }
  if (f2 > 0.01) { x.globalAlpha *= f2; x.fillStyle = GRN; for (const [dx, dy] of [[-150, 60], [-100, 70], [-60, 55]]) { x.beginPath(); x.arc(dx, dy, 22, 0, TAU); x.fill(); } x.globalAlpha /= f2; }
  if (f3 > 0.01) { x.globalAlpha *= f3; x.fillStyle = ORG; rr(60, -70, 120, 140, 16); x.fill(); x.globalAlpha /= f3; }
  const lid = sm(0.9, 1, fill);
  if (lid > 0.01) { x.globalAlpha *= lid; x.fillStyle = col; x.globalAlpha *= 0.35; rr(-210, -110, 420, 220, 30); x.fill(); }
  x.restore();
}
function eggs(X, Y, k) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; x.translate(X, Y);
  for (const dx of [-45, 45]) { x.fillStyle = LINE; x.beginPath(); x.ellipse(dx, 0, 40, 52, 0, 0, TAU); x.fill(); x.fillStyle = YEL; x.beginPath(); x.arc(dx, 6, 20, 0, TAU); x.fill(); }
  x.restore();
}
function cup(X, Y, k) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; x.translate(X, Y);
  x.fillStyle = LINE; x.beginPath(); x.moveTo(-70, -60); x.lineTo(70, -60); x.lineTo(55, 60); x.lineTo(-55, 60); x.closePath(); x.fill();
  x.fillStyle = BLU; rr(-75, -75, 150, 22, 8); x.fill(); x.fillStyle = PNK; x.beginPath(); x.arc(0, 0, 18, 0, TAU); x.fill();
  x.restore();
}
function box(X, Y, k) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; x.translate(X, Y);
  x.strokeStyle = LINE; x.lineWidth = 8; rr(-90, -55, 180, 110, 18); x.stroke();
  x.fillStyle = ORG; rr(-75, -40, 80, 80, 10); x.fill(); x.fillStyle = GRN; for (const [dx, dy] of [[35, -15], [55, 20], [25, 25]]) { x.beginPath(); x.arc(dx, dy, 16, 0, TAU); x.fill(); }
  x.restore();
}

function frame(t) {
  const { id, u } = sceneOf(t);
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, 1080, 1920);
  const day = { s1: 0.2, s2: 0.25, s3: 0.1, s4: 0.5, s5: 0.6, s6: 0.4, s7: 0.5, s8: 0.5 }[id];
  room(day);
  if (id === "s8") return cta(u);
  if (id === "s2" || id === "s3") pill("THE WRONG WAY", RED);
  if (id === "s4" || id === "s5" || id === "s6") pill("THE RIGHT WAY", GRN);
  const z = 1 + 0.014 * Math.max(0, u); x.save(); x.translate(CX, 800); x.scale(z, z); x.translate(-CX, -800);

  if (id === "s1") {
    const WI = at("s1", "window"), WO = at("s1", "work"), NE = at("s1", "never"), CH = at("s1", "chance");
    neon("NEVER LEAVE YOUR", CX, 330, 100, RED, -LEAD, u, 880, true);
    neon("FIRST MEAL TO CHANCE", CX, 480, 80, YEL, NE - 0.1, u, 880, true);
    desk(CX, 1000, sm(WO - 0.4, WO, u));
    timer(CX, 760, 110, 0.6 + 0.4 * sm(WI, CH, u), ORG, sm(WI - 0.3, WI, u));
    note("WINDOW OPENS AT WORK", CX, 620, WI - 0.05, u, ORG, 38);
    stamp("NO PLAN?", CX, 1170, CH - 0.1, u, RED);
  }
  if (id === "s2") {
    const TI = at("s2", "timer"), EN = at("s2", "ends"), GR = at("s2", "grab"), CL = at("s2", "closest");
    neon("TIMER ENDS...", CX, 440, 90, RED, TI - 0.2, u, 860, true);
    timer(260, 720, 110, 1, GRN, sm(TI - 0.3, TI, u));
    note("OPEN!", 260, 870, EN - 0.05, u, GRN, 40);
    const reach = sm(GR - 0.2, GR + 0.5, u);
    person(560 + 80 * reach, 880, 1, RED, 0.1, 0.9);
    shelf(720, 1130, sm(GR - 0.5, GR, u), reach);
    note("WHATEVER IS CLOSEST", CX, 1210, CL - 0.05, u, RED, 40);
  }
  if (id === "s3") {
    const PA = at("s3", "pastry"), CA = at("s3", "candy"), SO = at("s3", "soon"), HU = at("s3", "hungry");
    neon("QUICK SNACK", CX, 440, 90, RED, -LEAD, u, 860, true);
    pastry(300, 780, sm(PA - 0.3, PA, u));
    candy(660, 780, sm(CA - 0.3, CA, u));
    person(CX, 1100, sm(SO - 0.6, SO - 0.2, u), RED, 0.5 * sm(HU - 0.2, HU + 0.4, u), 0.8);
    stamp("HUNGRY AGAIN", CX, 960, HU - 0.05, u, RED);
  }
  if (id === "s4") {
    const PA = at("s4", "pack"), NI = at("s4", "night"), BE = at("s4", "before");
    neon("PACK IT TONIGHT", CX, 440, 90, GRN, PA - 0.2, u, 860, true);
    moon(760, 640, sm(NI - 0.4, NI, u), 60);
    lunchBox(CX, 930, 1, sm(PA, PA + 0.8, u), GRN);
    note("THE NIGHT BEFORE", CX, 1170, BE - 0.1, u, BLU, 48);
  }
  if (id === "s5") {
    const SO = at("s5", "something"), EG = at("s5", "eggs"), YO = at("s5", "yogurt"), LE = at("s5", "leftovers");
    neon("SOMETHING REAL", CX, 440, 90, GRN, SO - 0.2, u, 860, true);
    eggs(220, 830, sm(EG - 0.3, EG, u));
    note("EGGS", 220, 950, EG - 0.05, u, YEL, 38);
    cup(CX, 830, sm(YO - 0.3, YO, u));
    note("YOGURT", CX, 950, YO - 0.05, u, LINE, 38);
    box(760, 830, sm(LE - 0.3, LE, u));
    note("LEFTOVERS", 760, 950, LE - 0.05, u, ORG, 38);
  }
  if (id === "s6") {
    const WI = at("s6", "window"), OP = at("s6", "opens"), WA = at("s6", "waiting");
    neon("WINDOW OPENS", CX, 440, 90, GRN, WI - 0.2, u, 860, true);
    timer(260, 720, 110, sm(-LEAD, OP, u), GRN, 1);
    desk(CX, 1060, 1);
    lunchBox(CX + 40, 960, sm(OP - 0.3, OP, u), 1, GRN, 0.7);
    stamp("READY", CX + 40, 1180, WA - 0.05, u, GRN);
  }
  if (id === "s7") {
    const PL = at("s7", "plan"), FI = at("s7", "first"), BI = at("s7", "bite");
    neon("PLAN", CX, 560, 120, GRN, PL - 0.15, u, 880, true);
    neon("THE FIRST BITE.", CX, 740, 100, ORG, FI - 0.15, u, 880, true);
    lunchBox(CX, 1080, sm(BI - 0.3, BI, u), 1, ORG, 0.8);
  }
  x.restore();
}

// brand card (same text as reels 2-32): DOWNLOAD / DOFAST, LINK IN BIO, disclaimer
function cta(u) {
  const [c1 = "DOWNLOAD", c2 = "DOFAST"] = BRAND.cta || [];
  const T0 = -LEAD;
  const br = 1 + 0.015 * Math.sin(u * 3); x.save(); x.translate(CX, 800); x.scale(br, br); x.translate(-CX, -800);
  const G = at("s8", "general");
  neon("SET YOUR OWN WINDOW", CX, 420, 60, YEL, T0, u, 820);
  neon(c1, CX, 640, 104, LINE, T0, u);
  neon(c2, CX, 830, 160, GRN, T0 + 0.15, u, 820, true);
  if (BRAND.sub) neon(BRAND.sub, CX, 1010, 62, YEL, T0 + 0.35, u);
  note("GENERAL INFO, NOT MEDICAL ADVICE.", CX, 1140, G, u, LINE, 32);
  x.restore();
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["clipboard"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
