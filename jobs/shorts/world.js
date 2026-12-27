// shorts (Apex 94, TikTok, NEVER) - FASHION LOOKBOOK / PAPER DOLL style: a warm cream magazine page with paper grain,
// a big pastel circle behind one flat-illustrated rider standing front-on, "LOOK 01 / LOOK 02" headers, sticker labels
// with thin leader lines, outfit pieces that snap on like a paper doll. s1-s3 red: helmet and jacket but bare legs in
// shorts; a hot exhaust pipe slides in, heat waves, a burn mark on the calf; then he tips over and slides along a
// strip of road, scrape lines on the legs, red X. s4 green: riding pants slide down over the legs, knee armour pops on.
// s5 a mesh pattern and cool air streaks flowing through the legs. s6 boots rise over the ankles, tick.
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
const RED = "#e2403a", GREEN = "#1f9d5c", ORANGE = "#f08a24", WHITE = "#fffaf2", INK = "#1d1b19", CREAM = "#f4e9d8", CYAN = "#2bb3d9", BG = "#1d1b19";
const FONT = (px) => `900 ${px}px Inter, Arial, sans-serif`;
const SERIF = (px) => `italic 700 ${px}px Georgia, "Times New Roman", serif`;
function rr(X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const rgba = (h, a) => { const [r, g, b] = hx(h); return `rgba(${r},${g},${b},${a})`; };

let curU = 0;
function words(lines, color, cy, t0, a = 1, maxPx = 150, flashK = 0, stroke = BG) {
  if (a <= 0) return;
  x.save(); x.textAlign = "center"; x.textBaseline = "middle"; x.lineJoin = "round";
  const sizes = lines.map((L) => { x.font = FONT(100); return Math.min(maxPx, (830 / x.measureText(L).width) * 100); });
  const tot = sizes.reduce((s, p) => s + p * 1.06, 0);
  let y = cy - tot / 2, wi = 0;
  lines.forEach((L, li) => {
    const px = sizes[li]; x.font = FONT(px);
    const parts = L.split(" "), sp = x.measureText(" ").width;
    const ws = parts.map((p) => x.measureText(p).width), full = ws.reduce((s, w) => s + w, 0) + sp * (parts.length - 1);
    let X = 540 - full / 2; const Y = y + px * 0.53;
    parts.forEach((p, i) => {
      const s0 = t0 + wi * 0.07, kk = back(s0, s0 + 0.3, curU), o = sm(s0, s0 + 0.1, curU);
      x.save(); x.translate(X + ws[i] / 2, Y + (1 - kk) * 30); x.scale(0.5 + 0.5 * kk, 0.5 + 0.5 * kk); x.globalAlpha = a * o;
      x.lineWidth = Math.max(12, px * 0.16); x.strokeStyle = stroke; x.strokeText(p, 0, 0);
      x.fillStyle = flashK > 0.05 ? "#ffffff" : color; x.fillText(p, 0, 0);
      x.restore();
      X += ws[i] + sp; wi++;
    });
    y += px * 1.06;
  });
  x.restore();
}
const TY = 300;
function tag(txt, X, Y, color, a, px = 56) {      // a paper sticker: cream card, coloured border + text, slight tilt
  if (a <= 0) return;
  x.save(); x.font = FONT(px);
  const w = x.measureText(txt).width + 56, h = px * 1.6, s = 0.7 + 0.3 * back(0, 1, a);
  X = cl(X, 80 + w / 2, 1000 - w / 2);
  x.translate(X, Y); x.rotate(-0.025); x.scale(s, s); x.globalAlpha = Math.min(1, a * 1.5);
  x.fillStyle = "rgba(0,0,0,0.18)"; rr(-w / 2 + 8, -h / 2 + 10, w, h, 10); x.fill();
  x.fillStyle = WHITE; rr(-w / 2, -h / 2, w, h, 10); x.fill();
  x.strokeStyle = color; x.lineWidth = 6; rr(-w / 2, -h / 2, w, h, 10); x.stroke();
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = color; x.fillText(txt, 0, 3);
  x.restore();
}
function stampX(X, Y, a) {
  if (a <= 0) return;
  x.save(); x.translate(X, Y); const s = 1.6 - 0.6 * back(0, 1, a); x.scale(s, s); x.globalAlpha = cl(a * 1.3);
  x.strokeStyle = RED; x.lineWidth = 28; x.lineCap = "round";
  x.beginPath(); x.moveTo(-80, -80); x.lineTo(80, 80); x.moveTo(80, -80); x.lineTo(-80, 80); x.stroke(); x.restore();
}
function check(X, Y, a) {
  if (a <= 0) return;
  x.save(); x.translate(X, Y); const s = 0.6 + 0.4 * back(0, 1, a); x.scale(s, s); x.globalAlpha = cl(a * 1.3);
  x.strokeStyle = GREEN; x.lineWidth = 28; x.lineCap = "round"; x.lineJoin = "round";
  x.beginPath(); x.moveTo(-70, 0); x.lineTo(-20, 50); x.lineTo(80, -60); x.stroke(); x.restore();
}
function label(txt, ax, ay, lx, ly, col, a) {      // leader line from a point on the figure to a small label
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.strokeStyle = INK; x.lineWidth = 3; x.beginPath(); x.moveTo(ax, ay); x.lineTo(lx - 10, ly); x.stroke();
  x.fillStyle = INK; x.beginPath(); x.arc(ax, ay, 7, 0, Math.PI * 2); x.fill();
  x.font = FONT(40); x.textAlign = "left"; x.textBaseline = "middle"; x.fillStyle = col; x.fillText(txt, lx, ly); x.restore();
}

// ---------- the page ----------
function page(look, col) {
  x.fillStyle = CREAM; x.fillRect(0, 0, 1080, 1920);
  x.fillStyle = "rgba(120,90,50,0.05)"; for (let i = 0; i < 500; i++) x.fillRect((i * 211.7) % 1080, (i * 389.3) % 1920, 3, 3);
  x.fillStyle = look === 1 ? "#f6c9b3" : "#c9e6d2"; x.beginPath(); x.arc(540, 880, 360, 0, Math.PI * 2); x.fill();
  x.strokeStyle = INK; x.lineWidth = 3; x.beginPath(); x.moveTo(70, 190); x.lineTo(1010, 190); x.stroke();
  x.font = SERIF(46); x.fillStyle = INK; x.textBaseline = "alphabetic"; x.textAlign = "left"; x.fillText(look === 1 ? "Look 01" : "Look 02", 70, 170);
  x.font = FONT(30); x.textAlign = "right"; x.fillStyle = col; x.fillText(look === 1 ? "THE WRONG WAY" : "THE RIGHT WAY", 1010, 166);
  x.font = FONT(26); x.fillStyle = "rgba(29,27,25,0.55)"; x.textAlign = "left"; x.fillText("RIDE WEAR  /  SUMMER", 70, 1480); x.textAlign = "right"; x.fillText("APEX", 1010, 1480);
  x.strokeStyle = INK; x.lineWidth = 3; x.beginPath(); x.moveTo(70, 1450); x.lineTo(1010, 1450); x.stroke();
}
// the rider, feet at (0,0), front view. o = {pants, armour, mesh, boots, burn, scrape}
const SKIN = "#e3a77f", JACKET = "#2f3a4f", PANTS = "#2a2e36";
function figure(o, t) {
  x.save(); x.lineCap = "round"; x.lineJoin = "round";
  // soft shadow on the page
  x.fillStyle = "rgba(0,0,0,0.12)"; x.beginPath(); x.ellipse(0, 4, 130, 18, 0, 0, Math.PI * 2); x.fill();
  // legs (skin)
  x.fillStyle = SKIN; rr(-72, -250, 60, 222, 24); x.fill(); rr(12, -250, 60, 222, 24); x.fill();
  x.strokeStyle = "rgba(120,60,30,0.25)"; x.lineWidth = 3; x.beginPath(); x.arc(-42, -130, 14, 0.2, Math.PI - 0.2); x.arc(42, -130, 14, 0.2, Math.PI - 0.2); x.stroke();
  // burn mark + scrapes on bare skin
  if (o.burn > 0) { x.save(); x.globalAlpha = o.burn; x.fillStyle = "#d2413a"; x.beginPath(); x.ellipse(-58, -88, 16, 26, 0, 0, Math.PI * 2); x.fill(); x.fillStyle = "#f07a62"; x.beginPath(); x.ellipse(-58, -88, 8, 14, 0, 0, Math.PI * 2); x.fill(); x.restore(); }
  if (o.scrape > 0) { x.save(); x.globalAlpha = o.scrape; x.strokeStyle = "#cc4a3e"; x.lineWidth = 4; for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(20 + (i % 2) * 12, -210 + i * 26); x.lineTo(64, -200 + i * 26); x.stroke(); } x.restore(); }
  // low shoes
  x.fillStyle = "#f8f8f6"; rr(-80, -34, 74, 34, 12); x.fill(); rr(6, -34, 74, 34, 12); x.fill();
  x.strokeStyle = "#c9c9c4"; x.lineWidth = 3; rr(-80, -34, 74, 34, 12); x.stroke(); rr(6, -34, 74, 34, 12); x.stroke();
  // shorts
  x.fillStyle = "#d6a04a"; rr(-84, -345, 168, 112, 16); x.fill(); x.strokeStyle = "rgba(0,0,0,0.15)"; x.beginPath(); x.moveTo(0, -300); x.lineTo(0, -235); x.stroke();
  // riding pants slide down from the hips (paper-doll)
  if (o.pants > 0) {
    const h = 316 * o.pants;
    x.fillStyle = PANTS; rr(-84, -345, 168, Math.min(h, 120), 16); x.fill();
    rr(-76, -345, 68, h, 22); x.fill(); rr(8, -345, 68, h, 22); x.fill();
    x.strokeStyle = "rgba(255,255,255,0.12)"; x.lineWidth = 3; x.beginPath(); x.moveTo(-42, -330); x.lineTo(-42, -345 + h); x.moveTo(42, -330); x.lineTo(42, -345 + h); x.stroke();
    if (o.mesh > 0) { x.save(); x.globalAlpha = o.mesh; x.fillStyle = "rgba(255,255,255,0.35)"; for (let yy = -330; yy < -345 + h - 10; yy += 14) for (let xx = -70; xx < 72; xx += 14) { if (Math.abs(xx) < 8) continue; x.fillRect(xx, yy, 4, 4); } x.restore(); }
  }
  if (o.armour > 0) {
    [-1, 1].forEach((s) => { x.save(); x.translate(s * 42, -135); const k = back(0, 1, o.armour); x.scale(k, k); x.fillStyle = "#59627a"; rr(-30, -34, 60, 68, 18); x.fill(); x.strokeStyle = "#8a93aa"; x.lineWidth = 4; x.beginPath(); x.moveTo(-18, -10); x.lineTo(18, -10); x.moveTo(-18, 10); x.lineTo(18, 10); x.stroke(); x.restore(); });
  }
  if (o.boots > 0) {
    const h = 124 * o.boots;
    x.fillStyle = "#16171b"; rr(-82, -h - 4, 78, h + 6, 12); x.fill(); rr(4, -h - 4, 78, h + 6, 12); x.fill();
    x.strokeStyle = "#5b5f69"; x.lineWidth = 5; x.beginPath(); x.moveTo(-76, -h * 0.6); x.lineTo(-10, -h * 0.6); x.moveTo(10, -h * 0.6); x.lineTo(76, -h * 0.6); x.stroke();
  }
  // jacket torso + arms + gloves
  x.fillStyle = JACKET; x.beginPath(); x.moveTo(-98, -530); x.lineTo(98, -530); x.lineTo(84, -330); x.lineTo(-84, -330); x.closePath(); x.fill();
  x.strokeStyle = "#f0b23c"; x.lineWidth = 8; x.beginPath(); x.moveTo(-92, -470); x.lineTo(92, -470); x.stroke();
  x.strokeStyle = "rgba(255,255,255,0.3)"; x.lineWidth = 3; x.beginPath(); x.moveTo(0, -520); x.lineTo(0, -335); x.stroke();
  x.strokeStyle = JACKET; x.lineWidth = 46; x.beginPath(); x.moveTo(-100, -515); x.lineTo(-122, -330); x.moveTo(100, -515); x.lineTo(122, -330); x.stroke();
  x.fillStyle = "#1b1c20"; x.beginPath(); x.arc(-124, -318, 25, 0, Math.PI * 2); x.arc(124, -318, 25, 0, Math.PI * 2); x.fill();
  // helmet
  x.fillStyle = "#e7e3da"; x.beginPath(); x.arc(0, -592, 62, 0, Math.PI * 2); x.fill();
  x.fillStyle = "#24262c"; rr(-44, -612, 88, 32, 14); x.fill();
  x.fillStyle = "rgba(255,255,255,0.4)"; rr(-34, -606, 30, 8, 4); x.fill();
  x.fillStyle = "#e2403a"; x.fillRect(-6, -654, 12, 40);
  x.restore();
  void t;
}
function exhaust(X1, a, heat, t) {     // a pipe that slides in from the left up to x = X1, at calf height
  if (a <= 0) return;
  const Y = 1110;
  x.save(); x.globalAlpha = a;
  const g = x.createLinearGradient(0, Y - 34, 0, Y + 34); g.addColorStop(0, "#c9ccd2"); g.addColorStop(0.5, "#8d929c"); g.addColorStop(1, "#5d626b");
  x.fillStyle = g; rr(X1 - 380, Y - 34, 380, 68, 34); x.fill();
  if (heat > 0) {
    const h = x.createLinearGradient(X1 - 380, 0, X1, 0); h.addColorStop(0, rgba(ORANGE, 0)); h.addColorStop(1, rgba("#ff4a1c", 0.85 * heat));
    x.fillStyle = h; rr(X1 - 380, Y - 34, 380, 68, 34); x.fill();
    x.strokeStyle = rgba(ORANGE, 0.8 * heat); x.lineWidth = 5;
    for (let i = 0; i < 5; i++) { const bx = X1 - 330 + i * 70; x.beginPath(); for (let k = 0; k <= 20; k++) { const yy = Y - 50 - k * 6; const xx = bx + Math.sin(k * 0.7 + t * 9 + i) * 8; if (k === 0) x.moveTo(xx, yy); else x.lineTo(xx, yy); } x.stroke(); }
  }
  x.restore();
}
function road(a, t) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.fillStyle = "#4a4d53"; x.fillRect(0, 1170, 1080, 110);
  x.fillStyle = "#f2f2ee"; for (let i = 0; i < 7; i++) { const X = ((i * 200 - t * 900) % 1400 + 1400) % 1400 - 200; x.fillRect(X, 1222, 110, 10); }
  x.restore();
}
function airflow(a, t) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.strokeStyle = CYAN; x.lineWidth = 6; x.lineCap = "round";
  for (let i = 0; i < 6; i++) {
    const y = 900 + i * 45, ph = (t * 1.4 + i * 0.37) % 1, X0 = lerp(160, 920, ph);
    x.beginPath(); for (let k = 0; k <= 12; k++) { const xx = X0 - 140 + k * 12, yy = y + Math.sin(k * 0.8 + i) * 6; if (k === 0) x.moveTo(xx, yy); else x.lineTo(xx, yy); } x.stroke();
  }
  x.restore();
}

function frame(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1;
  const L = [];
  const o = { pants: 0, armour: 0, mesh: 0, boots: 0, burn: 0, scrape: 0 };
  let look = 1, lookCol = RED, fall = 0, slideX = 0, pipeA = 0, pipeX = 0, heat = 0, roadA = 0, air = 0;

  if (id === "s2") {
    const Ex = at("s2", "exhaust", 1, 0.1), Ho = at("s2", "hot", 1, 0.35), Bu = at("s2", "burn", 1, 0.6);
    pipeA = 1; pipeX = lerp(-20, 470, sm(Ex - 0.2, Ex + 0.4, u)); heat = sm(Ho - 0.2, Ho + 0.3, u); o.burn = sm(Bu, Bu + 0.3, u);
    L.push(() => tag("THE EXHAUST IS HOT", 540, TY, ORANGE, sm(Ho - 0.2, Ho + 0.05, u) * (1 - sm(Bu - 0.25, Bu - 0.05, u)), 56));
    L.push(() => tag("BURNS BARE SKIN", 540, TY, RED, sm(Bu - 0.15, Bu + 0.1, u), 62));
  }
  if (id === "s3") {
    const Sl = at("s3", "slide", 1, 0.25), Sc = at("s3", "scrapes", 1, 0.55), Of = at("s3", "off", 1, 0.9);
    o.burn = 1; roadA = sm(0, 0.3, u); fall = sm(Sl - 0.2, Sl + 0.3, u); slideX = lerp(0, 220, sm(Sl, d, u)); o.scrape = sm(Sc - 0.1, Sc + 0.3, u);
    L.push(() => tag("IF YOU SLIDE...", 540, TY, RED, sm(Sl - 0.25, Sl, u) * (1 - sm(Sc - 0.25, Sc - 0.05, u)), 60));
    L.push(() => tag("THE ROAD SCRAPES SKIN", 540, TY, RED, sm(Sc - 0.15, Sc + 0.1, u), 52));
    L.push(() => stampX(540, 560, sm(Of, Of + 0.3, u)));
  }
  if (id >= "s4") { look = 2; lookCol = GREEN; }
  if (id === "s4") {
    const Pa = at("s4", "pants", 1, 0.35), Ar = at("s4", "armour", 1, 0.65), Kn = at("s4", "knees", 1, 0.85);
    o.pants = sm(Pa - 0.25, Pa + 0.35, u); o.armour = sm(Kn - 0.25, Kn + 0.15, u);
    L.push(() => tag("RIDING PANTS", 540, TY, GREEN, sm(Pa - 0.15, Pa + 0.1, u), 62));
    L.push(() => label("KNEE ARMOUR", 582, 1065, 720, 1000, GREEN, sm(Ar - 0.1, Ar + 0.2, u)));
  }
  if (id >= "s5") { o.pants = 1; o.armour = 1; }
  if (id === "s5") {
    const Me = at("s5", "mesh", 1, 0.05), Ai = at("s5", "air", 1, 0.3), Co = at("s5", "cool", 1, 0.7);
    o.mesh = sm(Me - 0.1, Me + 0.3, u); air = sm(Ai - 0.2, Ai + 0.2, u);
    L.push(() => tag("MESH LETS AIR THROUGH", 540, TY, CYAN, sm(Me - 0.15, Me + 0.1, u) * (1 - sm(Co - 0.25, Co - 0.05, u)), 52));
    L.push(() => tag("STAY COOL", 540, TY, GREEN, sm(Co - 0.15, Co + 0.1, u), 66));
  }
  if (id === "s6") {
    const Bo = at("s6", "boots", 1, 0.15), An = at("s6", "ankles", 1, 0.5), Ri = at("s6", "ride", 1, 0.9);
    o.mesh = 1; o.boots = sm(Bo - 0.1, Bo + 0.35, u);
    L.push(() => tag("BOOTS OVER THE ANKLES", 540, TY, GREEN, sm(Bo - 0.15, Bo + 0.1, u), 52));
    L.push(() => label("ANKLE COVERED", 584, 1120, 720, 1170, GREEN, sm(An - 0.1, An + 0.2, u)));
    L.push(() => check(880, 640, sm(Ri, Ri + 0.3, u)));
  }

  page(look, lookCol);
  road(roadA, t);
  exhaust(pipeX, pipeA, heat, t);
  // the figure: stands at (540, 1200); in s3 it tips over around the feet and slides right
  x.save();
  x.translate(lerp(540, 330, fall) + slideX, lerp(1200, 1190, fall));
  x.rotate(fall * 1.42); x.scale(lerp(1, 0.78, fall), lerp(1, 0.78, fall));
  figure(o, t);
  x.restore();
  if (fall > 0.5) { x.save(); x.globalAlpha = (fall - 0.5) * 2 * (1 - sm(d - 0.6, d, u)); x.strokeStyle = INK; x.lineWidth = 5; for (let i = 0; i < 4; i++) { const X = 260 + slideX - i * 30; x.beginPath(); x.moveTo(X - 120, 1120 + i * 18); x.lineTo(X - 30, 1120 + i * 18); x.stroke(); } x.restore(); }
  airflow(air, t);
  if (id === "s1") L.push(() => { x.save(); const k = sm(0.5, 0.9, u); x.globalAlpha = k; x.translate(880, 640); x.rotate(t * 0.6); x.fillStyle = "#ffcc33"; x.beginPath(); x.arc(0, 0, 48, 0, Math.PI * 2); x.fill(); x.strokeStyle = "#ffcc33"; x.lineWidth = 9; x.lineCap = "round"; for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; x.beginPath(); x.moveTo(Math.cos(a) * 64, Math.sin(a) * 64); x.lineTo(Math.cos(a) * 88, Math.sin(a) * 88); x.stroke(); } x.restore(); label("BARE LEGS", 498, 1060, 720, 1000, RED, k); });
  L.forEach((fn) => fn());
  void d;

  if (id === "s1") words(["NEVER RIDE", "IN SHORTS"], RED, 380, -0.6, 1, 160, Math.max(flash(u, at("s1", "never", 1, 0.3)), flash(u, at("s1", "shorts", 1, 0.5))));
  if (id === "s7") {
    x.save(); x.fillStyle = rgba(BG, 0.92); x.fillRect(0, 0, 1080, 1920); x.restore();
    words(["HOT DAY?"], ORANGE, 660, 0.0, 1, 160, flash(u, at("s7", "day", 1, 0.3)));
    words(["COVER", "YOUR LEGS."], "#62ff9a", 940, at("s7", "cover", 1, 0.5) - 0.05, 1, 160, flash(u, at("s7", "legs", 1, 0.8)));
  }
  if (id === "s8") {
    x.save(); x.fillStyle = rgba(BG, 0.96); x.fillRect(0, 0, 1080, 1920); x.restore();
    const [c1 = "DOWNLOAD", c2 = "APEX"] = BRAND.cta || [];
    words([c1], "#f4f7fa", 720, 0.1, 1, 130);
    words([c2], "#ff4d4d", 920, 0.25, 1, 170);
    if (BRAND.sub) tag(BRAND.sub, 540, 1110, GREEN, sm(0.5, 0.75, u), 50);
  }
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["shorts"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
