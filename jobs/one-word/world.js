// one-word (DoFast 26): interaction reel "Your 2027 fasting goal in one word" - write it in the comments.
// Same night-kitchen neon look as reels 21-25 (helpers copied from which-one). No app screens, no numbers.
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

// fireworks in the window (deterministic from time)
function fireworks(WX, WY, WW, WH, t) {
  const cols = [YEL, VIO, GRN, ORG, BLU];
  for (let i = 0; i < 4; i++) {
    const per = 1.6 + i * 0.37, ph = ((t + i * 0.53) % per) / per;
    const fx = WX + 60 + ((i * 97) % (WW - 120)), fy = WY + 80 + ((i * 61) % (WH - 200));
    const R = 20 + 90 * Math.sqrt(ph), a = 1 - ph;
    x.save(); x.globalAlpha = a; x.strokeStyle = cols[i]; x.shadowColor = cols[i]; x.shadowBlur = 16; x.lineWidth = 4; x.lineCap = "round";
    for (let j = 0; j < 12; j++) { const g = j / 12 * TAU; x.beginPath(); x.moveTo(fx + Math.cos(g) * R * 0.55, fy + Math.sin(g) * R * 0.55); x.lineTo(fx + Math.cos(g) * R, fy + Math.sin(g) * R); x.stroke(); }
    x.restore();
  }
}
function room(t) {
  x.fillStyle = "rgb(18,20,38)"; x.fillRect(0, 0, 1080, 1920);
  const WX = 640, WY = 150, WW = 330, WH = 380;
  const sky = x.createLinearGradient(0, WY, 0, WY + WH);
  sky.addColorStop(0, "rgb(8,12,40)"); sky.addColorStop(1, "rgb(30,30,80)");
  x.fillStyle = sky; rr(WX, WY, WW, WH, 18); x.fill();
  x.save(); rr(WX, WY, WW, WH, 18); x.clip(); fireworks(WX, WY, WW, WH, t); x.restore();
  x.strokeStyle = "#0c0d16"; x.lineWidth = 14; rr(WX, WY, WW, WH, 18); x.stroke();
  x.beginPath(); x.moveTo(WX + WW / 2, WY); x.lineTo(WX + WW / 2, WY + WH); x.moveTo(WX, WY + WH / 2); x.lineTo(WX + WW, WY + WH / 2); x.stroke();
  x.fillStyle = "rgb(10,11,20)"; x.fillRect(0, 1250, 1080, 670);
  x.fillStyle = "rgb(40,42,64)"; x.fillRect(0, 1240, 1080, 22);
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
  x.globalAlpha *= cl(k * 1.2);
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
function cross(X, Y, w, k, col = RED) {
  if (k <= 0.01) return;
  x.save(); x.strokeStyle = col; x.lineWidth = 14; x.lineCap = "round"; x.shadowColor = col; x.shadowBlur = 18;
  x.beginPath(); x.moveTo(X - w, Y - w * 0.6); x.lineTo(X - w + 2 * w * sm(0, 0.5, k), Y - w * 0.6 + 1.2 * w * sm(0, 0.5, k)); x.stroke();
  if (k > 0.5) { x.beginPath(); x.moveTo(X + w, Y - w * 0.6); x.lineTo(X + w - 2 * w * sm(0.5, 1, k), Y - w * 0.6 + 1.2 * w * sm(0.5, 1, k)); x.stroke(); }
  x.restore();
}
// blank answer card with a blinking cursor, or a word typed into it (n letters shown)
function wordCard(X, Y, word, n, k, col, u) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; x.translate(X, Y);
  x.fillStyle = "#f7f4ea"; x.shadowColor = col; x.shadowBlur = 30; rr(-330, -110, 660, 220, 20); x.fill(); x.shadowBlur = 0;
  x.strokeStyle = col; x.lineWidth = 8; rr(-330, -110, 660, 220, 20); x.stroke();
  const shown = word.slice(0, n);
  x.font = FONT(96); x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = INK; x.fillText(shown, 0, 6, 600);
  const wpx = Math.min(x.measureText(shown).width, 600);
  if (Math.floor(u * 2.4) % 2 === 0) { x.fillStyle = col; x.fillRect(wpx / 2 + 10, -48, 10, 100); }
  x.fillStyle = "#c9c3b0"; x.fillRect(-260, 70, 520, 6);
  x.restore();
}
// bathroom scale with a crossed-out display
function scale(X, Y, k) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; x.translate(X, Y);
  x.fillStyle = "#d9dde6"; rr(-200, -150, 400, 300, 50); x.fill();
  x.fillStyle = "#8d93a2"; rr(-90, -110, 180, 80, 12); x.fill();
  x.fillStyle = "#1a1d26"; rr(-80, -102, 160, 64, 8); x.fill();
  x.fillStyle = RED; x.font = FONT(48); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("? ? ?", 0, -68);
  x.fillStyle = "#b9bfcb"; rr(-150, 0, 120, 110, 30); x.fill(); rr(30, 0, 120, 110, 30); x.fill();
  x.restore();
}
// a "new year's promise" paper that tears in two
function promise(X, Y, k, tear) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k;
  for (const side of [-1, 1]) {
    x.save(); x.translate(X + side * 40 * tear, Y + 60 * tear); x.rotate(side * 0.22 * tear);
    x.beginPath(); if (side < 0) x.rect(-250, -190, 250, 380); else x.rect(0, -190, 250, 380); x.clip();
    x.fillStyle = "#efe9d6"; rr(-240, -180, 480, 360, 10); x.fill();
    x.fillStyle = INK; x.font = FONT(40); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("MY BIG PROMISE", 0, -120);
    x.fillStyle = "#9aa0ac"; for (let i = 0; i < 5; i++) x.fillRect(-180, -50 + i * 50, 360 - (i % 2) * 90, 12);
    x.restore();
  }
  x.restore();
}
function calendar(X, Y, k) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; x.translate(X, Y);
  x.fillStyle = "#f7f4ea"; rr(-120, -110, 240, 220, 16); x.fill();
  x.fillStyle = RED; rr(-120, -110, 240, 70, 16); x.fill(); x.fillRect(-120, -60, 240, 20);
  x.fillStyle = "#ffffff"; x.font = FONT(44); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("FEB", 0, -72);
  x.fillStyle = "#c9c3b0"; for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) x.fillRect(-92 + c * 38, -20 + r * 40, 26, 24);
  x.restore();
}

const WORDS = [["STEADY", GRN], ["CALMER", BLU], ["CONSISTENT", VIO], ["EARLIER", ORG], ["KINDER", YEL]];

function frame(t) {
  const { id, u } = sceneOf(t);
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, 1080, 1920);
  room(t);
  if (id === "s6") return cta(u);
  const z = 1 + 0.014 * Math.max(0, u); x.save(); x.translate(CX, 800); x.scale(z, z); x.translate(-CX, -800);

  if (id === "s1") {
    neon("YOUR 2027 GOAL", CX, 400, 96, YEL, -LEAD, u, 880, true);
    neon("IN ONE WORD", CX, 570, 80, LINE, Math.min(at("s1", "one") - 0.1, 0.35), u, 820);
    wordCard(CX, 880, "", 0, sm(0.2, 0.5, u), YEL, u);
    note("FASTING GOAL", CX, 1120, at("s1", "fasting") - 0.05, u, GRN, 52);
  }
  if (id === "s2") {
    const NU = at("s2", "number"), SC = at("s2", "scale"), WO = at("s2", "word"), LI = at("s2", "live");
    const out = sm(WO - 0.15, WO + 0.15, u);
    x.save(); x.globalAlpha = 1 - 0.65 * out;
    neon("NOT A NUMBER", CX, 360, 84, RED, NU - 0.1, u, 860, true);
    scale(CX, 700, sm(NU - 0.1, NU + 0.2, u));
    cross(CX, 700, 190, sm(SC, SC + 0.4, u));
    x.restore();
    neon("A WORD", CX, 1000, 96, GRN, WO - 0.05, u, 820, true);
    note("YOU CAN LIVE BY", CX, 1160, LI - 0.1, u, GRN, 56);
  }
  if (id === "s3") {
    neon("PICK ONE", CX, 330, 84, YEL, -LEAD, u, 820, true);
    const keys = ["steady", "calmer", "consistent", "earlier", "kinder"];
    WORDS.forEach(([w, col], i) => {
      const T = at("s3", keys[i]) - 0.08;
      const live = i === WORDS.length - 1 ? true : u < at("s3", keys[i + 1]) - 0.08;
      x.save(); if (!live) x.globalAlpha = 0.55;
      neon(w, CX, 480 + i * 160, live ? 96 : 76, col, T, u, 820, live);
      x.restore();
    });
  }
  if (id === "s4") {
    const EA = at("s4", "easier"), KE = at("s4", "keep"), PR = at("s4", "promise"), BR = at("s4", "break"), FE = at("s4", "february");
    neon("ONE WORD", CX, 330, 88, GRN, -LEAD, u, 820, true);
    note("EASIER TO KEEP", CX, 470, EA - 0.05, u, GRN, 56);
    promise(CX, 760, sm(PR - 0.25, PR + 0.05, u), sm(BR, BR + 0.35, u));
    calendar(800, 1065, sm(FE - 0.15, FE + 0.1, u));
    neon("BROKEN BY FEBRUARY", 340, 1065, 62, RED, FE - 0.05, u, 560, true);
  }
  if (id === "s5") {
    const WR = at("s5", "write"), CO = at("s5", "comments"), RE = at("s5", "read");
    neon("WRITE YOURS", CX, 340, 92, YEL, WR - 0.1, u, 860, true);
    // comment bubble with the word being typed
    const n = Math.floor(cl((u - WR) / 0.12, 0, 6));
    wordCard(CX, 680, "STEADY", n, sm(WR - 0.1, WR + 0.15, u), GRN, u);
    neon("IN THE COMMENTS", CX, 940, 72, LINE, CO - 0.1, u, 860);
    note("WE READ EVERY ONE", CX, 1120, RE - 0.1, u, GRN, 56);
  }
  x.restore();
}

// brand card (same text as reels 2-25): DOWNLOAD / DOFAST, LINK IN BIO
function cta(u) {
  const [c1 = "DOWNLOAD", c2 = "DOFAST"] = BRAND.cta || [];
  const T0 = -LEAD;
  const br = 1 + 0.015 * Math.sin(u * 3); x.save(); x.translate(CX, 800); x.scale(br, br); x.translate(-CX, -800);
  neon("YOUR WORD FOR 2027?", CX, 420, 64, YEL, T0, u, 820);
  neon(c1, CX, 640, 104, LINE, T0, u);
  neon(c2, CX, 830, 160, GRN, T0 + 0.15, u, 820, true);
  if (BRAND.sub) neon(BRAND.sub, CX, 1010, 62, YEL, T0 + 0.35, u);
  note("COMMENT ONE WORD", CX, 1140, 0.5, u, LINE, 40);
  x.restore();
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["clipboard"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
