// bored-or-hungry (DoFast 29): reaching for a snack in your fast? never on autopilot - stop, ask "hungry or bored?".
// Helpers from reels 27/28 (same look). Voice am_fenrir 1.1 (rotation).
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

// kitchen: dark wall, a window (night 0 .. evening 1), counter line
function room(day, win = true) {
  const wall = mix([18, 20, 38], [60, 42, 44], day);
  x.fillStyle = `rgb(${wall})`; x.fillRect(0, 0, 1080, 1920);
  const WX = 90, WY = 560, WW = win ? 300 : 0, WH = 300;
  if (win) {
  const sky = x.createLinearGradient(0, WY, 0, WY + WH);
  sky.addColorStop(0, `rgb(${mix([8, 12, 40], [255, 150, 90], day)})`); sky.addColorStop(1, `rgb(${mix([30, 30, 80], [255, 210, 140], day)})`);
  x.globalAlpha = 0.55; x.fillStyle = sky; rr(WX, WY, WW, WH, 18); x.fill(); x.globalAlpha = 1;
  x.strokeStyle = "#0c0d16"; x.lineWidth = 12; rr(WX, WY, WW, WH, 18); x.stroke();
  x.beginPath(); x.moveTo(WX + WW / 2, WY); x.lineTo(WX + WW / 2, WY + WH); x.moveTo(WX, WY + WH / 2); x.lineTo(WX + WW, WY + WH / 2); x.stroke();
  }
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
function person(X, Y, k, col = ORG, slump = 0, reach = 0) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= cl(k * 2); x.translate(X, Y);
  x.shadowColor = col; x.shadowBlur = 22; x.strokeStyle = col; x.lineWidth = 9; x.lineCap = "round";
  x.beginPath(); x.arc(30 * slump, -90 + 26 * slump, 52, 0, TAU); x.stroke();
  x.beginPath(); x.moveTo(-110, 60); x.quadraticCurveTo(-100, -20 + 14 * slump, 0, -24 + 20 * slump); x.quadraticCurveTo(100, -20 + 14 * slump, 110, 60); x.stroke();
  if (reach > 0.01) { // arm reaching to the right
    x.beginPath(); x.moveTo(80, 0); x.lineTo(80 + 150 * reach, -10 - 30 * reach); x.stroke();
    x.beginPath(); x.arc(80 + 150 * reach, -10 - 30 * reach, 14, 0, TAU); x.stroke();
  }
  x.restore();
}
// empty plate (rim + well)
function dish(X, Y, k, sc = 1) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; x.translate(X, Y); x.scale(sc, sc);
  x.fillStyle = "#e9ecf2"; x.beginPath(); x.ellipse(0, 0, 230, 120, 0, 0, TAU); x.fill();
  x.fillStyle = "#c9ced8"; x.beginPath(); x.ellipse(0, 0, 170, 86, 0, 0, TAU); x.fill();
  x.restore();
}
function dinner(X, Y, k, sc = 1) {
  if (k <= 0.01) return;
  dish(X, Y, k, sc);
  x.save(); x.globalAlpha *= k; x.translate(X, Y); x.scale(sc, sc);
  x.fillStyle = "#b5703f"; rr(-130, -40, 120, 70, 22); x.fill(); x.fillStyle = "#8a4f2a"; rr(-118, -28, 96, 10, 5); x.fill(); rr(-118, -6, 96, 10, 5); x.fill();
  x.fillStyle = "#6bbf5a"; for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(30 + (i % 3) * 34, -34 + Math.floor(i / 3) * 34, 22, 0, TAU); x.fill(); }
  x.fillStyle = "#e26a4a"; x.beginPath(); x.arc(120, 20, 18, 0, TAU); x.fill();
  x.fillStyle = "#f3e2b3"; for (let i = 0; i < 5; i++) { x.beginPath(); x.ellipse(-60 + i * 26, 50, 22, 14, 0.3, 0, TAU); x.fill(); }
  x.restore();
}
// a bag of chips
function chips(X, Y, k, col = RED) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; x.translate(X, Y); x.rotate(-0.12);
  x.shadowColor = col; x.shadowBlur = 20; x.fillStyle = col; rr(-70, -95, 140, 190, 18); x.fill(); x.shadowBlur = 0;
  x.fillStyle = "#ffd84a"; x.beginPath(); x.arc(0, 0, 44, 0, TAU); x.fill();
  x.fillStyle = INK; x.font = FONT(34); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("CHIPS", 0, 2);
  x.restore();
}
function cross(X, Y, w, k, col = RED) {
  if (k <= 0.01) return;
  x.save(); x.strokeStyle = col; x.lineWidth = 14; x.lineCap = "round"; x.shadowColor = col; x.shadowBlur = 18;
  x.beginPath(); x.moveTo(X - w, Y - w * 0.6); x.lineTo(X - w + 2 * w * sm(0, 0.5, k), Y - w * 0.6 + 1.2 * w * sm(0, 0.5, k)); x.stroke();
  if (k > 0.5) { x.beginPath(); x.moveTo(X + w, Y - w * 0.6); x.lineTo(X + w - 2 * w * sm(0.5, 1, k), Y - w * 0.6 + 1.2 * w * sm(0.5, 1, k)); x.stroke(); }
  x.restore();
}
function meter(label, Y, lvl, col) {
  x.save();
  x.fillStyle = "#14131c"; rr(120, Y, 720, 70, 35); x.fill();
  const bw = Math.max(90, 720 * lvl), inside = bw > 330;
  x.shadowColor = col; x.shadowBlur = 22; x.fillStyle = col; rr(120, Y, bw, 70, 35); x.fill(); x.shadowBlur = 0;
  x.fillStyle = inside ? INK : LINE; x.font = FONT(36); x.textAlign = "left"; x.textBaseline = "middle"; x.fillText(label, inside ? 150 : 120 + bw + 24, Y + 37);
  x.restore();
}
function glass(X, Y, k, fill = 1) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k;
  x.fillStyle = "rgba(92,200,255,0.6)"; x.fillRect(X - 36, Y + 60 - 110 * fill, 72, 110 * fill);
  x.strokeStyle = LINE; x.lineWidth = 7; x.beginPath(); x.moveTo(X - 44, Y - 64); x.lineTo(X - 36, Y + 60); x.lineTo(X + 36, Y + 60); x.lineTo(X + 44, Y - 64); x.stroke();
  x.restore();
}

// ---------------- reel 29 props ----------------
// fridge at (X, Y) top-left, 270 x 520; open 0..1 swings the door left and spills light
function fridge(X, Y, open, edge = LINE) {
  const FW = 270, FH = 520;
  x.save();
  // inside (seen when open)
  if (open > 0.01) {
    x.globalAlpha = open; x.shadowColor = "#fff4c8"; x.shadowBlur = 60 * open;
    x.fillStyle = "#fff2c4"; rr(X, Y, FW, FH, 16); x.fill(); x.shadowBlur = 0;
    x.fillStyle = "#d9c79a"; for (let i = 1; i < 4; i++) x.fillRect(X + 12, Y + i * 130, FW - 24, 8);
    chips(X + 90, Y + 205, 1, RED); x.fillStyle = "#6bbf5a"; x.beginPath(); x.arc(X + 200, Y + 225, 30, 0, TAU); x.fill();
    x.fillStyle = "#5cc8ff"; rr(X + 40, Y + 300, 50, 90, 10); x.fill(); x.fillStyle = "#f2c94c"; rr(X + 150, Y + 320, 80, 70, 10); x.fill();
    // light cone on the floor
    x.globalAlpha = 0.25 * open; x.fillStyle = "#fff2c4"; x.beginPath(); x.moveTo(X, Y + FH); x.lineTo(X + FW, Y + FH); x.lineTo(X + FW + 120, 1400); x.lineTo(X - 220, 1400); x.closePath(); x.fill();
    x.globalAlpha = 1;
  }
  // door (scales toward the left hinge)
  const dw = FW * (1 - 0.82 * open);
  x.fillStyle = "#cfd5e2"; rr(X - (FW - dw) * 0.5 * open, Y, dw, FH, 16); x.fill();
  x.strokeStyle = edge; x.lineWidth = 6; x.shadowColor = edge; x.shadowBlur = 16; rr(X - (FW - dw) * 0.5 * open, Y, dw, FH, 16); x.stroke(); x.shadowBlur = 0;
  x.fillStyle = "#8a93a8"; x.fillRect(X - (FW - dw) * 0.5 * open, Y + 170, dw, 6);
  if (open < 0.5) { x.fillStyle = "#5b6276"; rr(X + dw - 40, Y + 40, 14, 100, 7); x.fill(); rr(X + dw - 40, Y + 220, 14, 120, 7); x.fill(); }
  x.restore();
}
// thought bubble with a big "?" over a head at (X, Y)
function ask(X, Y, k, col = GRN, txt = "?") {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; const s = 0.6 + 0.4 * k; x.translate(X, Y); x.scale(s, s);
  x.fillStyle = "rgba(10,8,14,0.9)"; x.strokeStyle = col; x.lineWidth = 7; x.shadowColor = col; x.shadowBlur = 22;
  x.beginPath(); x.arc(0, 0, 90, 0, TAU); x.fill(); x.stroke();
  x.beginPath(); x.arc(-70, 110, 18, 0, TAU); x.fill(); x.stroke(); x.beginPath(); x.arc(-100, 150, 10, 0, TAU); x.fill(); x.stroke();
  x.shadowBlur = 0; x.fillStyle = col; x.font = FONT(120); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(txt, 0, 8);
  x.restore();
}
// tally marks for "every time"
function tally(X, Y, n, col) {
  x.save(); x.strokeStyle = col; x.lineWidth = 10; x.lineCap = "round"; x.shadowColor = col; x.shadowBlur = 14;
  for (let i = 0; i < n; i++) { x.beginPath(); x.moveTo(X + i * 38, Y - 40); x.lineTo(X + i * 38, Y + 40); x.stroke(); }
  x.restore();
}
// walking legs icon (do something else)
function walker(X, Y, k, ph) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; x.translate(X, Y); x.strokeStyle = GRN; x.lineWidth = 10; x.lineCap = "round"; x.shadowColor = GRN; x.shadowBlur = 18;
  const a = Math.sin(ph) * 0.5;
  x.beginPath(); x.arc(0, -120, 30, 0, TAU); x.stroke();
  x.beginPath(); x.moveTo(0, -90); x.lineTo(0, 0); x.stroke();
  x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.sin(a) * 70, 80); x.moveTo(0, 0); x.lineTo(-Math.sin(a) * 70, 80); x.stroke();
  x.beginPath(); x.moveTo(0, -60); x.lineTo(-Math.sin(a) * 55, -10); x.moveTo(0, -60); x.lineTo(Math.sin(a) * 55, -10); x.stroke();
  x.restore();
}

function frame(t) {
  const { id, u } = sceneOf(t);
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, 1080, 1920);
  const day = { s1: 0.4, s2: 0.3, s3: 0.2, s4: 0.6, s5: 0.7, s6: 0.6, s7: 0.4, s8: 0.5 }[id];
  room(day, id === "s1" || id === "s2" || id === "s4");
  if (id === "s8") return cta(u);
  if (id === "s2" || id === "s3") pill("THE WRONG WAY", RED);
  if (id === "s4" || id === "s5" || id === "s6") pill("THE RIGHT WAY", GRN);
  const z = 1 + 0.014 * Math.max(0, u); x.save(); x.translate(CX, 800); x.scale(z, z); x.translate(-CX, -800);

  if (id === "s1") {
    const SN = at("s1", "snack"), NE = at("s1", "never"), AU = at("s1", "autopilot");
    neon("BORED OR HUNGRY?", CX, 330, 88, YEL, -LEAD, u, 880, true);
    neon("NEVER SNACK ON AUTOPILOT", CX, 470, 72, RED, NE - 0.1, u, 880, true);
    fridge(600, 690, 0.6 * sm(SN - 0.2, SN + 0.4, u), RED);
    person(330, 1000, 1, ORG, 0, sm(0, SN + 0.3, u));
    note("AUTOPILOT", 330, 1160, AU - 0.05, u, RED, 52);
  }
  if (id === "s2") {
    const OP = at("s2", "open"), EV = at("s2", "every"), BO = at("s2", "bored");
    // the door opens on "open", shuts, and opens again on "every" and "bored"
    const o = Math.max(sm(OP - 0.1, OP + 0.2, u) * (1 - sm(OP + 0.45, OP + 0.65, u)), sm(EV - 0.1, EV + 0.15, u) * (1 - sm(EV + 0.4, EV + 0.55, u)), sm(BO - 0.1, BO + 0.2, u));
    neon("BORED? FRIDGE.", CX, 440, 90, RED, OP - 0.15, u, 860, true);
    fridge(600, 590, o, RED);
    person(330, 960, 1, RED, 0.3, o);
    const n = (u >= OP ? 1 : 0) + (u >= EV ? 1 : 0) + (u >= BO ? 1 : 0);
    note("EVERY TIME", 260, 1170, EV - 0.05, u, LINE, 46);
    tally(450, 1170, n, RED);
  }
  if (id === "s3") {
    const HA = at("s3", "habit"), EN = at("s3", "ends"), RE = at("s3", "real");
    neon("OUT OF HABIT", CX, 440, 90, RED, HA - 0.25, u, 860, true);
    chips(690, 720, 1, RED);
    person(290, 760, 1, RED, 0.2, 0.6);
    neon("FAST OVER", CX, 930, 70, RED, EN - 0.1, u, 860, true);
    meter("REAL HUNGER", 1030, 0.08 + 0.03 * Math.sin(u * 3), RED);
    note("ALMOST NONE", CX, 1170, RE - 0.05, u, LINE, 44);
  }
  if (id === "s4") {
    const ST = at("s4", "stop"), QU = at("s4", "question"), AS = at("s4", "ask");
    neon("STOP FOR A MOMENT", CX, 440, 80, GRN, ST - 0.1, u, 880, true);
    fridge(600, 640, 0, GRN);
    person(330, 980, 1, GRN, 0, 1 - sm(ST - 0.1, ST + 0.4, u));
    ask(370, 690, sm(AS - 0.1, QU + 0.1, u), GRN);
    note("ONE QUESTION", 330, 1160, QU - 0.05, u, GRN, 50);
  }
  if (id === "s5") {
    const HU = at("s5", "hungry"), BO = at("s5", "bored"), DR = at("s5", "drink"), SO = at("s5", "something");
    neon("HUNGRY", 240, 440, 84, VIO, HU - 0.1, u, 420, true);
    neon("OR BORED?", 700, 440, 84, YEL, BO - 0.15, u, 420, true);
    person(CX, 700, 1, GRN);
    ask(CX + 150, 560, sm(HU - 0.2, HU + 0.1, u) * (1 - sm(DR - 0.3, DR, u)), YEL);
    glass(250, 920, sm(DR - 0.15, DR + 0.15, u), sm(DR, DR + 0.8, u));
    note("SOME WATER", 250, 1080, DR, u, BLU, 46);
    walker(720, 930, sm(SO - 0.2, SO + 0.1, u), u * 7);
    note("SOMETHING ELSE", 720, 1080, SO - 0.05, u, GRN, 46);
  }
  if (id === "s6") {
    const RE = at("s6", "real"), FI = at("s6", "fine"), GU = at("s6", "guilt");
    neon("STILL HUNGRY?", CX, 440, 90, GRN, RE - 0.15, u, 860, true);
    meter("REAL HUNGER", 570, 0.55 + 0.25 * sm(RE, RE + 1, u), GRN);
    dinner(CX, 810, sm(FI - 0.25, FI + 0.1, u), 1.0);
    note("IT'S FINE TO EAT", CX, 990, FI - 0.05, u, GRN, 52);
    neon("NO GUILT", CX, 1110, 70, GRN, GU - 0.1, u, 860, true);
  }
  if (id === "s7") {
    neon("HUNGRY? EAT.", CX, 560, 96, ORG, -LEAD, u, 880, true);
    neon("BORED? MOVE.", CX, 740, 96, ORG, at("s7", "bored") - 0.15, u, 880, true);
    fridge(345, 880, 0, ORG);
  }
  x.restore();
}

// brand card (same text as reels 2-28): DOWNLOAD / DOFAST, LINK IN BIO, disclaimer
function cta(u) {
  const [c1 = "DOWNLOAD", c2 = "DOFAST"] = BRAND.cta || [];
  const T0 = -LEAD;
  const br = 1 + 0.015 * Math.sin(u * 3); x.save(); x.translate(CX, 800); x.scale(br, br); x.translate(-CX, -800);
  const G = at("s8", "general");
  neon("CHECK BEFORE YOU SNACK", CX, 420, 60, YEL, T0, u, 820);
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
