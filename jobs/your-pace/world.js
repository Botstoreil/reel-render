// your-pace (DoFast 30): never compare your fast to a stranger's online - start from your own day, grow slowly.
// Helpers from reels 27-29 (same look). Voice bm_george 1.1 (rotation).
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
const RED = "#ff3b47", GRN = "#2ee88a", VIO = "#8f6bff", ORG = "#ff9f1c", YEL = "#ffd84a", BLU = "#5cc8ff";
const CX = 480, TAU = Math.PI * 2;
const FONT = (px, w = 900) => `${w} ${px}px Inter, "Helvetica Neue", Arial, sans-serif`;

function rr(X, Y, w, h, r) {
  x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r);
  x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath();
}
const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));

function room(day) {
  const wall = mix([18, 20, 38], [60, 42, 44], day);
  x.fillStyle = `rgb(${wall})`; x.fillRect(0, 0, 1080, 1920);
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
function cross(X, Y, w, k, col = RED) {
  if (k <= 0.01) return;
  x.save(); x.strokeStyle = col; x.lineWidth = 14; x.lineCap = "round"; x.shadowColor = col; x.shadowBlur = 18;
  x.beginPath(); x.moveTo(X - w, Y - w * 0.6); x.lineTo(X - w + 2 * w * sm(0, 0.5, k), Y - w * 0.6 + 1.2 * w * sm(0, 0.5, k)); x.stroke();
  if (k > 0.5) { x.beginPath(); x.moveTo(X + w, Y - w * 0.6); x.lineTo(X + w - 2 * w * sm(0.5, 1, k), Y - w * 0.6 + 1.2 * w * sm(0.5, 1, k)); x.stroke(); }
  x.restore();
}

// ---------------- reel 30 props ----------------
// a phone showing a stranger's post: avatar, "LONG FAST CHALLENGE", a long red bar and hearts
function phone(X, Y, k, col = RED, scroll = 0, sc = 1) {
  if (k <= 0.01) return;
  const PW = 330, PH = 560;
  x.save(); x.globalAlpha *= k; x.translate(X, Y); x.scale(sc, sc);
  x.fillStyle = "#0b0c12"; rr(-PW / 2, -PH / 2, PW, PH, 40); x.fill();
  x.strokeStyle = col; x.lineWidth = 8; x.shadowColor = col; x.shadowBlur = 22; rr(-PW / 2, -PH / 2, PW, PH, 40); x.stroke(); x.shadowBlur = 0;
  x.save(); rr(-PW / 2 + 16, -PH / 2 + 40, PW - 32, PH - 80, 20); x.clip();
  x.fillStyle = "#1b1d2a"; x.fillRect(-PW / 2, -PH / 2, PW, PH);
  x.translate(0, -scroll);
  for (let i = 0; i < 3; i++) {
    const oy = -PH / 2 + 60 + i * 300;
    x.fillStyle = "#c9a3ff"; x.beginPath(); x.arc(-PW / 2 + 60, oy + 26, 24, 0, TAU); x.fill();
    x.fillStyle = "#8a90a8"; rr(-PW / 2 + 96, oy + 14, 130, 22, 8); x.fill();
    x.fillStyle = "#2a2d40"; rr(-PW / 2 + 30, oy + 64, PW - 60, 190, 16); x.fill();
    x.fillStyle = RED; rr(-PW / 2 + 50, oy + 190, PW - 100, 30, 15); x.fill();
    x.fillStyle = LINE; x.font = FONT(30); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("LONG FAST", 0, oy + 110); x.fillText("CHALLENGE", 0, oy + 148);
    x.fillStyle = "#ff5a8a"; for (let h = 0; h < 3; h++) { x.beginPath(); x.arc(-PW / 2 + 50 + h * 40, oy + 274, 12, 0, TAU); x.fill(); }
  }
  x.restore(); x.restore();
}
// a 24h day bar: sleep zone (moon), meal ticks, and a fasting bar from a to b (0..1 of the day)
function dayBar(Y, a, b, col, k = 1, label = "", meals = true, sleep = true) {
  if (k <= 0.01) return;
  const X0 = 120, BW = 720;
  x.save(); x.globalAlpha *= k;
  x.fillStyle = "#14131c"; rr(X0, Y, BW, 80, 40); x.fill();
  if (sleep) { x.fillStyle = "rgba(92,200,255,0.25)"; rr(X0, Y, BW * 0.3, 80, 40); x.fill();
    x.fillStyle = BLU; x.beginPath(); x.arc(X0 + 60, Y + 40, 22, 0, TAU); x.fill(); x.fillStyle = "#14131c"; x.beginPath(); x.arc(X0 + 70, Y + 32, 20, 0, TAU); x.fill(); }
  if (b > a) { x.shadowColor = col; x.shadowBlur = 20; x.fillStyle = col; x.globalAlpha *= 0.85; rr(X0 + BW * a, Y + 12, Math.max(30, BW * (b - a)), 56, 28); x.fill(); x.globalAlpha /= 0.85; x.shadowBlur = 0; }
  if (meals) { x.fillStyle = YEL; for (const m of [0.55, 0.8]) { x.beginPath(); x.arc(X0 + BW * m, Y + 40, 16, 0, TAU); x.fill(); } }
  if (label) { x.fillStyle = col; x.font = FONT(34); x.textAlign = "left"; x.textBaseline = "middle"; x.fillText(label, X0, Y - 34); }
  x.restore();
}
// sun low in the afternoon
function sun(X, Y, k) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; x.fillStyle = ORG; x.shadowColor = ORG; x.shadowBlur = 40;
  x.beginPath(); x.arc(X, Y, 60, 0, TAU); x.fill(); x.restore();
}
function stamp(txt, X, Y, T, u, col = RED) {
  const k = sm(T, T + 0.2, u); if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; x.translate(X, Y); x.rotate(-0.14); const s = 1.6 - 0.6 * k; x.scale(s, s);
  x.strokeStyle = col; x.lineWidth = 10; x.shadowColor = col; x.shadowBlur = 20; rr(-170, -60, 340, 120, 14); x.stroke();
  x.fillStyle = col; x.font = FONT(80); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(txt, 0, 6); x.restore();
}

function frame(t) {
  const { id, u } = sceneOf(t);
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, 1080, 1920);
  const day = { s1: 0.3, s2: 0.3, s3: 0.7, s4: 0.5, s5: 0.5, s6: 0.5, s7: 0.4, s8: 0.5 }[id];
  room(day);
  if (id === "s8") return cta(u);
  if (id === "s2" || id === "s3") pill("THE WRONG WAY", RED);
  if (id === "s4" || id === "s5" || id === "s6") pill("THE RIGHT WAY", GRN);
  const z = 1 + 0.014 * Math.max(0, u); x.save(); x.translate(CX, 800); x.scale(z, z); x.translate(-CX, -800);

  if (id === "s1") {
    const ON = at("s1", "online"), NE = at("s1", "never"), CO = at("s1", "compare");
    neon("NEVER COMPARE", CX, 330, 96, RED, -LEAD, u, 880, true);
    neon("YOUR FAST", CX, 470, 84, YEL, NE - 0.1, u, 880, true);
    phone(640, 860, sm(-LEAD, ON, u), RED, 80 * sm(ON, ON + 2, u));
    person(300, 960, 1, ORG);
    note("A STRANGER'S FAST", 640, 1190, CO - 0.05, u, RED, 40);
  }
  if (id === "s2") {
    const CP = at("s2", "copy"), LO = at("s2", "long"), FI = at("s2", "first");
    neon("COPY A STRANGER", CX, 440, 84, RED, CP - 0.15, u, 860, true);
    phone(270, 735, 1, RED, 0, 0.78);
    person(700, 780, 1, RED, 0, 0.9);
    dayBar(1050, 0.1, 0.1 + 0.85 * sm(LO - 0.1, LO + 1.0, u), RED, 1, "THEIR LONG FAST", false, false);
    note("YOUR FIRST WEEK", CX, 1185, FI - 0.05, u, LINE, 44);
  }
  if (id === "s3") {
    const AF = at("s3", "afternoon"), AW = at("s3", "awful"), QU = at("s3", "quit");
    neon("THE AFTERNOON", CX, 440, 84, RED, AF - 0.25, u, 860, true);
    sun(780, 620, sm(AF - 0.2, AF + 0.4, u));
    person(CX, 820, 1, RED, sm(AW - 0.2, AW + 0.4, u));
    note("FEEL AWFUL", CX, 990, AW - 0.05, u, RED, 50);
    stamp("I QUIT", CX, 1140, QU - 0.05, u, RED);
  }
  if (id === "s4") {
    const OW = at("s4", "own"), SL = at("s4", "sleep"), ME = at("s4", "meals");
    neon("START FROM YOUR DAY", CX, 440, 76, GRN, OW - 0.15, u, 880, true);
    person(CX, 700, 1, GRN);
    dayBar(900, 0, 0, GRN, 1, "YOUR DAY", sm(ME - 0.2, ME, u) > 0.5, sm(SL - 0.2, SL, u) > 0.5);
    note("SLEEP", 260, 1080, SL - 0.05, u, BLU, 44);
    note("MEALS", 640, 1080, ME - 0.05, u, YEL, 44);
  }
  if (id === "s5") {
    const KE = at("s5", "keep"), ST = at("s5", "stretch"), GO = at("s5", "good");
    neon("A WINDOW YOU CAN KEEP", CX, 440, 70, GRN, -LEAD, u, 880, true);
    const grow = 0.08 * sm(ST, ST + 1.2, u);
    dayBar(720, 0.1, 0.42 + grow, GRN, 1, "YOUR FAST", true, true);
    note("STRETCH IT SLOWLY", CX, 930, ST - 0.05, u, GRN, 50);
    note("ONLY IF IT FEELS GOOD", CX, 1060, GO - 0.4, u, VIO, 44);
    note("YOURS, NOT THEIRS", CX, 1180, KE - 0.05, u, LINE, 40);
  }
  if (id === "s6") {
    const TH = at("s6", "theirs"), YO = at("s6", "yours"), FI = at("s6", "fit");
    neon("THEIRS", CX, 440, 84, VIO, TH - 0.2, u, 860, true);
    dayBar(560, 0.05, 0.9, VIO, sm(-LEAD, TH, u), "", false, false);
    neon("YOURS", CX, 780, 84, GRN, YO - 0.15, u, 860, true);
    dayBar(900, 0.1, 0.5, GRN, sm(YO - 0.1, YO + 0.2, u), "", true, true);
    note("FITS YOUR LIFE", CX, 1110, FI - 0.05, u, GRN, 52);
  }
  if (id === "s7") {
    neon("YOUR DAY.", CX, 560, 110, ORG, -LEAD, u, 880, true);
    neon("YOUR PACE.", CX, 740, 110, ORG, at("s7", "pace") - 0.2, u, 880, true);
    dayBar(900, 0.1, 0.5, ORG, 1, "", true, true);
  }
  x.restore();
}

// brand card (same text as reels 2-29): DOWNLOAD / DOFAST, LINK IN BIO, disclaimer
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
