// first-week-3 (DoFast 21): story series "Maya's first week", Part 3/3 - day seven, consistency over records.
// Built on first-week-1's world (same room, dial, neon, Maya) so the series reads as one show.
// STYLE: NIGHT KITCHEN NEON - a dark kitchen at night (window + moon), neon labels, a 12-hour fasting dial that
// fills through the night, the fridge glowing at 10 pm, sunrise warms the room at the end. Maya is fictional.
// No app screens are drawn (Ofir 14.12). Voice af_heart 1.2, same brand card as reels 2-14. Time only from hf-seek.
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
const RED = "#ff3b47", GRN = "#2ee88a", VIO = "#8f6bff", ORG = "#ff9f1c", YEL = "#ffd84a", BLU = "#5cc8ff";
const CX = 480, TAU = Math.PI * 2;
const FONT = (px, w = 900) => `${w} ${px}px Inter, "Helvetica Neue", Arial, sans-serif`;

function rr(X, Y, w, h, r) {
  x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r);
  x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath();
}
const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));

// ---- the room: wall, window with moon (or sun), counter ----
function room(day) {
  const wall = mix([18, 20, 38], [70, 44, 40], day);
  x.fillStyle = `rgb(${wall})`; x.fillRect(0, 0, 1080, 1920);
  // window
  const WX = 640, WY = 150, WW = 330, WH = 380;
  const sky = x.createLinearGradient(0, WY, 0, WY + WH);
  sky.addColorStop(0, `rgb(${mix([8, 12, 40], [255, 150, 90], day)})`); sky.addColorStop(1, `rgb(${mix([30, 30, 80], [255, 210, 140], day)})`);
  x.fillStyle = sky; rr(WX, WY, WW, WH, 18); x.fill();
  x.save(); rr(WX, WY, WW, WH, 18); x.clip();
  if (day < 0.99) { x.globalAlpha = 1 - day; x.fillStyle = "#f3f0d8"; x.shadowColor = "#fff6c8"; x.shadowBlur = 40; x.beginPath(); x.arc(WX + 220, WY + 110, 46, 0, TAU); x.fill();
    x.shadowBlur = 0; x.fillStyle = `rgb(${mix([8, 12, 40], [255, 150, 90], day)})`; x.beginPath(); x.arc(WX + 240, WY + 96, 40, 0, TAU); x.fill(); x.globalAlpha = 1; }
  if (day > 0.01) { x.globalAlpha = day; x.fillStyle = "#ffd27a"; x.shadowColor = "#ffb347"; x.shadowBlur = 60; x.beginPath(); x.arc(WX + 120, WY + WH - 60 * day, 60, 0, TAU); x.fill(); x.shadowBlur = 0; x.globalAlpha = 1; }
  x.restore();
  x.strokeStyle = "#0c0d16"; x.lineWidth = 14; rr(WX, WY, WW, WH, 18); x.stroke();
  x.beginPath(); x.moveTo(WX + WW / 2, WY); x.lineTo(WX + WW / 2, WY + WH); x.moveTo(WX, WY + WH / 2); x.lineTo(WX + WW, WY + WH / 2); x.stroke();
  // counter
  x.fillStyle = `rgb(${mix([10, 11, 20], [40, 26, 24], day)})`; x.fillRect(0, 1250, 1080, 670);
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
// series badge, always top-left
function badge() {
  x.save(); x.fillStyle = YEL; rr(60, 90, 300, 74, 37); x.fill();
  x.fillStyle = INK; x.font = FONT(40); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("PART 3/3", 210, 129); x.restore();
}

// ---- the 12 h dial: 8 pm at the top, fills clockwise to 8 am ----
function dial(X, Y, R, fill, done, a = 1, MAX = 16) {
  if (a <= 0.01) return;
  x.save(); x.globalAlpha *= a; x.translate(X, Y);
  x.fillStyle = "#0e0d16"; x.beginPath(); x.arc(0, 0, R, 0, TAU); x.fill();
  const col = done ? GRN : VIO;
  x.shadowColor = col; x.shadowBlur = 26; x.strokeStyle = "#2c2a3c"; x.lineWidth = 34; x.beginPath(); x.arc(0, 0, R - 30, 0, TAU); x.stroke();
  x.strokeStyle = col; x.lineCap = "round"; x.beginPath(); x.arc(0, 0, R - 30, -Math.PI / 2, -Math.PI / 2 + TAU * Math.max(0.001, fill)); x.stroke(); x.shadowBlur = 0;
  x.fillStyle = LINE; x.font = FONT(R * 0.42); x.textAlign = "center"; x.textBaseline = "middle";
  x.fillText(`${Math.round(fill * MAX)}h`, 0, -8);
  x.font = FONT(R * 0.14, 800); x.fillStyle = "#a9aec0"; x.fillText(`OF ${MAX}`, 0, R * 0.3);
  if (done) { x.strokeStyle = GRN; x.lineWidth = 12; x.lineJoin = "round"; x.beginPath(); x.moveTo(R * 0.5, R * 0.55); x.lineTo(R * 0.62, R * 0.68); x.lineTo(R * 0.85, R * 0.38); x.stroke(); }
  x.restore();
}
// Maya: a simple neon outline figure (head + shoulders), sleeping = lying tilt
function maya(X, Y, k, tilt = 0, col = ORG) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= cl(k * 2); x.translate(X, Y); x.rotate(tilt);
  x.shadowColor = col; x.shadowBlur = 22; x.strokeStyle = col; x.lineWidth = 9; x.lineCap = "round";
  x.beginPath(); x.arc(0, -90, 52, 0, TAU); x.stroke();
  x.beginPath(); x.moveTo(-110, 60); x.quadraticCurveTo(-100, -20, 0, -24); x.quadraticCurveTo(100, -20, 110, 60); x.stroke();
  x.beginPath(); x.moveTo(-50, -112); x.quadraticCurveTo(0, -160, 56, -100); x.quadraticCurveTo(64, -60, 40, -40); x.stroke(); // hair
  x.restore();
}
function zzz(X, Y, u) {
  for (let i = 0; i < 3; i++) {
    const p = ((u * 0.6 + i / 3) % 1); x.save(); x.globalAlpha = Math.sin(p * Math.PI);
    x.fillStyle = BLU; x.font = FONT(50 + i * 14); x.fillText("Z", X + p * 80 + i * 30, Y - p * 160); x.restore();
  }
}
function fridge(X, Y, open, glow) {
  x.save();
  x.fillStyle = "#cfd3dc"; rr(X, Y, 260, 520, 18); x.fill();
  x.strokeStyle = "#8d93a2"; x.lineWidth = 6; x.beginPath(); x.moveTo(X, Y + 180); x.lineTo(X + 260, Y + 180); x.stroke();
  if (open > 0.01) {
    const g = x.createRadialGradient(X + 130, Y + 340, 20, X + 130, Y + 340, 420);
    g.addColorStop(0, `rgba(255,244,200,${0.55 * glow})`); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(X - 300, Y - 100, 860, 900);
    x.fillStyle = `rgb(${mix([60, 60, 70], [255, 248, 220], glow)})`; rr(X + 14, Y + 194, 232, 312, 10); x.fill();
    x.fillStyle = "#e26a4a"; rr(X + 40, Y + 250, 70, 50, 8); x.fill(); x.fillStyle = "#6bbf5a"; rr(X + 130, Y + 330, 90, 44, 8); x.fill(); x.fillStyle = "#f2c94c"; rr(X + 50, Y + 410, 60, 60, 30); x.fill();
    x.fillStyle = "#b8bdc8"; x.beginPath(); x.moveTo(X + 260, Y + 190); x.lineTo(X + 260 + 150 * open, Y + 170); x.lineTo(X + 260 + 150 * open, Y + 530); x.lineTo(X + 260, Y + 510); x.closePath(); x.fill();
  } else { x.fillStyle = "#8d93a2"; rr(X + 220, Y + 230, 14, 90, 7); x.fill(); }
  x.fillStyle = "#8d93a2"; rr(X + 220, Y + 60, 14, 80, 7); x.fill();
  x.restore();
}
function glass(X, Y, lvl, k) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= cl(k * 2);
  x.fillStyle = "rgba(92,200,255,0.55)"; const h = 170 * lvl; x.fillRect(X - 52, Y + 90 - h, 104, h);
  x.strokeStyle = LINE; x.lineWidth = 7; x.beginPath(); x.moveTo(X - 62, Y - 90); x.lineTo(X - 52, Y + 90); x.lineTo(X + 52, Y + 90); x.lineTo(X + 62, Y - 90); x.stroke();
  x.restore();
}

function frame(t) {
  const { id, u } = sceneOf(t);
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, 1080, 1920);
  const day = id === "s1" ? 0.3 : id === "s3" ? 0.2 : id === "s4" ? 0.5 + 0.4 * sm(0, 1.2, u) : id === "s7" ? 1 : 0.8;
  room(day);
  if (id === "s7" && u >= at("s7", "do") - 0.1) return cta(u);
  badge();
  const z = 1 + 0.014 * Math.max(0, u); x.save(); x.translate(CX, 800); x.scale(z, z); x.translate(-CX, -800);

  if (id === "s1") {
    maya(CX, 1080, sm(-LEAD, 0.2, u), 0, GRN);
    neon("DAY 7: WHAT CHANGED", CX, 400, 82, GRN, -LEAD, u, 860, true);
    neon("MAYA'S FIRST WEEK", CX, 540, 64, ORG, Math.min(at("s1", "first"), 0.4), u);
    neon("PART 3", CX, 720, 110, YEL, at("s1", "part") - 0.05, u, 820, true);
  }
  if (id === "s2") {
    const SX = at("s2", "push"), TH = at("s2", "thirteen"), FT = at("s2", "fourteen");
    // the 16 h jump from Part 2, struck through
    const k16 = sm(SX - 0.05, SX + 0.2, u);
    neon("16h AGAIN?", CX, 340, 90, RED, SX - 0.05, u, 820, true);
    if (k16 > 0.01) { x.save(); x.globalAlpha = k16; x.strokeStyle = LINE; x.lineWidth = 12; x.lineCap = "round";
      x.beginPath(); x.moveTo(CX - 260, 370); x.lineTo(CX - 260 + 520 * sm(SX + 0.3, SX + 0.6, u), 310); x.stroke(); x.restore(); }
    const f = u < FT ? 13 / 16 : 13 / 16 + (1 / 16) * sm(FT, FT + 0.5, u);
    dial(CX, 860, 210, f, u >= FT + 0.5, sm(-LEAD, 0.2, u));
    if (u < FT - 0.05) neon("STAYED AT 13h", CX, 1160, 70, GRN, TH - 0.05, u, 820);
    neon("THEN 14h", CX, 1160, 80, GRN, FT - 0.05, u, 820, true);
  }
  if (id === "s3") {
    const NU = at("s3", "number"), SN = at("s3", "snacking"), AU = at("s3", "automatic");
    neon("NOT A NUMBER", CX, 330, 96, YEL, NU - 0.05, u, 820, true);
    fridge(600, 600, 0, 0);
    maya(330, 1000, 1, 0, ORG);
    note("LATE-NIGHT SNACKING", CX, 560, SN - 0.05, u, RED, 50);
    const ks = sm(SN + 0.3, SN + 0.6, u);
    if (ks > 0.01) { x.save(); x.strokeStyle = RED; x.lineWidth = 10; x.lineCap = "round"; x.beginPath(); x.moveTo(CX - 270, 560); x.lineTo(CX - 270 + 540 * ks, 560); x.stroke(); x.restore(); }
    neon("NOT AUTOMATIC ANYMORE", CX, 1185, 66, GRN, AU - 0.05, u, 860, true);
  }
  if (id === "s4") {
    const MO = at("s4", "mornings"), KN = at("s4", "knew");
    neon("CALMER MORNINGS", CX, 360, 86, GRN, MO - 0.05, u, 860, true);
    maya(360, 1080, 1, 0, GRN);
    glass(700, 1100, 0.8, sm(MO + 0.2, MO + 0.5, u));
    neon("SHE KNEW WHEN", CX, 560, 72, LINE, KN - 0.05, u);
    neon("SHE'D EAT NEXT", CX, 690, 72, LINE, KN + 0.4, u);
  }
  if (id === "s5") {
    const SV = at("s5", "seven"), PA = at("s5", "pace");
    neon("7 DAYS IN A ROW", CX, 380, 90, GRN, SV - 0.05, u, 860, true);
    for (let i = 0; i < 7; i++) {
      const T = SV + i * 0.11, k = sm(T, T + 0.15, u);
      const X = 67 + i * 118, Y = 640;
      x.save(); x.fillStyle = "#14131c"; rr(X, Y, 108, 150, 16); x.fill();
      if (k > 0.01) { x.globalAlpha = k; x.shadowColor = GRN; x.shadowBlur = 24; x.fillStyle = GRN; rr(X, Y, 108, 150, 16); x.fill(); x.shadowBlur = 0;
        x.strokeStyle = INK; x.lineWidth = 9; x.lineJoin = "round"; x.beginPath(); x.moveTo(X + 30, Y + 98); x.lineTo(X + 48, Y + 118); x.lineTo(X + 80, Y + 78); x.stroke(); }
      x.globalAlpha = 1; x.fillStyle = k > 0.5 ? INK : "#8a8f9c"; x.font = FONT(38); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(`D${i + 1}`, X + 54, Y + 40);
      x.restore();
    }
    neon("AT A PACE SHE CAN KEEP", CX, 1000, 62, YEL, PA - 0.05, u, 860);
  }
  if (id === "s6") {
    const FI = at("s6", "fifteen"), OR = at("s6", "or"), BO = at("s6", "body");
    maya(CX, 1100, 1, 0, GRN);
    neon("NEXT WEEK: 15h?", CX, 360, 88, VIO, FI - 0.3, u, 860, true);
    neon("OR NOT.", CX, 530, 90, LINE, OR - 0.05, u);
    note("HER BODY DECIDES", CX, 720, BO - 0.1, u, GRN, 56);
  }
  if (id === "s7") {
    neon("THAT'S MAYA'S WEEK", CX, 560, 80, GRN, -LEAD, u, 860, true);
    neon("YOURS IS NEXT", CX, 740, 90, YEL, at("s7", "yours") - 0.05, u, 820);
  }
  if (false) {
  if (id === "s2") {
    const J = at("s2", "jumps");
    neon("DAY 3", CX, 340, 110, YEL, -LEAD, u, 820, true);
    neon("FEELS GOOD", CX, 490, 76, GRN, at("s2", "feels") - 0.05, u);
    const f = 12 / 16 + (4 / 16) * sm(J, J + 0.9, u);
    dial(CX, 870, 200, f, false, sm(-LEAD, 0.3, u));
    neon("12h \u2192 16h", CX, 1160, 80, RED, J - 0.05, u, 820, true);
  }
  if (id === "s3") {
    const HD = at("s3", "headache"), SH = at("s3", "short"), FO = at("s3", "focus");
    const j = Math.sin(u * 40) * 4;
    maya(CX + j, 950, 1, 0, RED);
    neon("HOUR 14", CX, 360, 110, RED, -LEAD, u, 820, true);
    note("HEADACHE", 250, 700, HD - 0.05, u, RED, 50);
    note("SHORT TEMPER", 740, 700, SH - 0.05, u, RED, 50);
    note("NO FOCUS", CX, 1160, FO - 0.05, u, RED, 50);
  }
  if (id === "s4") {
    const WN = at("s4", "wasn't"), JU = at("s4", "jumping");
    neon("NOT THE FASTING", CX, 420, 80, LINE, Math.min(WN, 0.5), u);
    neon("THE MISTAKE:", CX, 640, 90, ORG, JU - 0.5, u, 820, true);
    neon("JUMPING TOO FAST", CX, 820, 88, RED, JU - 0.05, u, 860, true);
  }
  if (id === "s5") {
    const BK = at("s5", "back"), AD = at("s5", "adds");
    neon("BACK TO 13 HOURS", CX, 360, 80, GRN, BK - 0.05, u, 860, true);
    neon("+1 HOUR EVERY FEW DAYS", CX, 500, 64, VIO, AD - 0.05, u, 860);
    // a staircase 13 -> 16, one step lights per beat after "adds"
    for (let i = 0; i < 4; i++) {
      const T = i === 0 ? BK : AD + 0.15 + (i - 1) * 0.35, k = sm(T, T + 0.2, u);
      const X = 200 + i * 150, h = 160 + i * 110, Y = 1200 - h;
      x.save(); x.fillStyle = "#14131c"; rr(X, Y, 130, h, 14); x.fill();
      if (k > 0.01) { x.globalAlpha = k; x.shadowColor = GRN; x.shadowBlur = 26; x.fillStyle = i ? VIO : GRN; rr(X, Y, 130, h, 14); x.fill(); x.shadowBlur = 0; }
      x.globalAlpha = 1; x.fillStyle = k > 0.5 ? INK : "#8a8f9c"; x.font = FONT(52); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(`${13 + i}h`, X + 65, Y + 50);
      x.restore();
    }
  }
  if (id === "s6") {
    const UN = at("s6", "unwell"), EA = at("s6", "eats"), WO = at("s6", "worth");
    maya(CX, 1050, 1, 0, ORG);
    neon("FEEL UNWELL?", CX, 380, 96, RED, UN - 0.1, u, 820, true);
    neon("EAT.", CX, 560, 130, GRN, EA - 0.05, u, 820, true);
    note("NO FAST IS WORTH IT", CX, 1170, WO - 0.1, u, YEL, 46);
  }
  if (id === "s7") {
    neon("PART 3", CX, 560, 140, YEL, -LEAD, u, 820, true);
    neon("DAY 7", CX, 740, 100, LINE, at("s7", "day") - 0.05, u);
    note("FOLLOW SO YOU DON'T MISS IT", CX, 920, 0.3, u, ORG, 42);
  }
  } // end of Part 2 scenes kept for reference (never runs)
  x.restore();
}

// brand card (same text as reels 2-14): DOWNLOAD / DOFAST, LINK IN BIO, disclaimer
function cta(u) {
  const [c1 = "DOWNLOAD", c2 = "DOFAST"] = BRAND.cta || [];
  const T0 = at("s7", "do") - 0.1;
  const br = 1 + 0.015 * Math.sin(u * 3); x.save(); x.translate(CX, 800); x.scale(br, br); x.translate(-CX, -800);
  const G = at("s7", "general");
  neon("START YOUR WEEK", CX, 420, 64, YEL, T0, u, 820);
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
