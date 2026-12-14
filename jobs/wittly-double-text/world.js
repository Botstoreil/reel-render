// wittly-double-text (Wittly reel 6, series B NEVER: never send four texts in a row when they haven't answered).
// STYLE: NEON SIGNS - glowing neon tube lettering and outlined neon chat bubbles on a dark purple brick wall, signs
// flicker on when they enter. Different from reel 1 (chat UI), 2 (kinetic text), 3 (comic), 4 (corkboard), 5 (arcade).
// Same voice (af_heart 1.3) and brand card as reels 1-5. Real app screen in s6 (vibe chips, SAMPLE data).
const { S, W, LEAD, BRAND = {} } = window.__EV;
const IDS = Object.keys(S);
const at = (id, word, n = 1) => {
  const k = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
  const hits = W[id].words.filter((w) => k(w.text).startsWith(k(word)));
  if (!hits[n - 1]) throw new Error(`no word ${id}/${word}#${n}`);
  return hits[n - 1].start;
};
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const sm = (a, b, v) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const back = (a, b, v) => { const t = cl((v - a) / (b - a)); const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const sceneOf = (t) => { let id = IDS[0]; for (const k of IDS) if (t >= S[k][0]) id = k; return { id, u: t - S[id][0] - LEAD, d: S[id][1] }; };

const cv = document.getElementById("world");
const x = cv.getContext("2d");

const BG = "#120d22", BG2 = "#0b0814";
const LIME = "#c8ff3d", VIOLET = "#a78bfa", MINT = "#5ce6a8", PINK = "#ff5fa0", CYAN = "#5ad8ff", RED = "#ff3b4e", ORANGE = "#ff8a1f";
const CX = 480, TAU = Math.PI * 2;
const FONT = (px, w = 900) => `${w} ${px}px Inter, "Helvetica Neue", Arial, sans-serif`;

const SHOT = new Image(); SHOT.src = "assets/vibes.png";
const shotReady = new Promise((res) => { if (SHOT.complete && SHOT.naturalWidth) res(); else { SHOT.onload = res; SHOT.onerror = res; } });

const rr = (X, Y, w, h, r) => { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); };

function wall() {
  x.fillStyle = BG2; x.fillRect(0, 0, 1080, 1920);
  for (let r = 0; r < 33; r++) for (let c = -1; c < 8; c++) {
    const X = c * 160 + (r % 2 ? 80 : 0), Y = r * 60;
    const v = ((r * 7 + c * 13) % 5) * 3;
    x.fillStyle = `rgb(${30 + v},${20 + v},${44 + v})`; x.fillRect(X + 4, Y + 4, 152, 52);
  }
  const g = x.createRadialGradient(480, 760, 200, 480, 760, 1250); g.addColorStop(0, "rgba(40,20,70,0.15)"); g.addColorStop(1, "rgba(0,0,0,0.75)");
  x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
}
// flicker on: deterministic stutter in the first 0.35 s after T
const flick = (T, u) => { if (u < T) return 0; const d = u - T; if (d > 0.35) return 1; return [1, 0.2, 1, 0.1, 1, 0.5, 1][Math.floor(d / 0.05)] ?? 1; };
function neon(s, X, Y, px, color, T, u, maxW = 860, pulseAt = null) {
  const a = flick(T, u); if (a <= 0) return;
  x.save(); x.font = FONT(px, 800); const w = x.measureText(s).width; let sc = w > maxW ? maxW / w : 1;
  if (pulseAt !== null) sc *= 1 + 0.1 * Math.exp(-Math.pow((u - pulseAt - 0.1) / 0.12, 2));
  x.translate(X, Y); x.scale(sc, sc); x.globalAlpha = a; x.textAlign = "center"; x.textBaseline = "middle";
  x.shadowColor = color; x.shadowBlur = 45; x.fillStyle = color; x.fillText(s, 0, 0);
  x.shadowBlur = 14; x.fillText(s, 0, 0);
  x.shadowBlur = 0; x.fillStyle = "rgba(255,255,255,0.55)"; x.fillText(s, 0, 0);
  x.restore();
}
// neon outlined bubble; side "R" = you (cyan), "L" = them (pink)
function bubble(s, side, Y, color, T, u, px = 50) {
  const k = back(T - 0.03, T + 0.2, u); if (k <= 0.01) return;
  x.save(); x.font = FONT(px, 700); const w = x.measureText(s).width + 70, h = px * 1.25 + 40;
  const X = side === "L" ? 110 : 850 - w; const ox = side === "L" ? X : X + w;
  x.translate(ox, Y); x.scale(k, k); x.translate(-ox, -Y); x.globalAlpha = cl(k * 3);
  x.fillStyle = "rgba(10,6,20,0.7)"; rr(X, Y, w, h, 34); x.fill();
  x.shadowColor = color; x.shadowBlur = 30; x.strokeStyle = color; x.lineWidth = 7; rr(X, Y, w, h, 34); x.stroke();
  x.shadowBlur = 0; x.fillStyle = "#fff"; x.textAlign = "left"; x.textBaseline = "middle"; x.fillText(s, X + 35, Y + h / 2 + 2);
  x.restore();
}
function clock(X, Y, R, spin, T, u, color = VIOLET) {
  const a = flick(T, u); if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.shadowColor = color; x.shadowBlur = 30; x.strokeStyle = color; x.lineWidth = 9; x.lineCap = "round";
  x.beginPath(); x.arc(X, Y, R, 0, TAU); x.stroke();
  x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.sin(spin) * R * 0.75, Y - Math.cos(spin) * R * 0.75); x.stroke();
  x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.sin(spin / 12) * R * 0.5, Y - Math.cos(spin / 12) * R * 0.5); x.stroke();
  x.restore();
}
const MSGS = ["did you watch ep 3?", "hello?", "??", "ok nvm"];

function frame(t) {
  const { id, u } = sceneOf(t);
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, 1080, 1920);
  wall();
  if (id === "s8") return cta(u);
  x.save(); const z = 1 + 0.016 * Math.max(0, u); x.translate(CX, 760); x.scale(z, z); x.translate(-CX, -760);

  if (id === "s1") {
    const AN = at("s1", "answered"), NE = at("s1", "never"), FO = at("s1", "four"), RO = at("s1", "row");
    neon("NEVER SEND", CX, 300, 120, RED, Math.min(NE, 0.2), u, 820, NE);
    neon("4 TEXTS IN A ROW", CX, 440, 96, RED, Math.min(FO, 0.4), u, 840, FO);
    bubble(MSGS[0], "R", 620, CYAN, -LEAD, u);
    neon("NO ANSWER", 300, 775, 44, VIOLET, AN, u, 400);
    bubble(MSGS[1], "R", 830, CYAN, NE, u);
    bubble(MSGS[2], "R", 945, CYAN, FO, u);
    void RO;
  }
  if (id === "s2") {
    const AX = at("s2", "anxious"), NT = at("s2", "not");
    MSGS.forEach((m, i) => bubble(m, "R", 300 + i * 115, CYAN, i < 3 ? -1 : 0.05, u));
    neon("4", 190, 520, 220, RED, -LEAD, u, 300);
    neon("ANXIOUS,", CX, 900, 120, RED, AX, u, 820, AX);
    neon("NOT FUN", CX, 1060, 120, RED, NT, u, 820);
  }
  if (id === "s3") {
    const HO = at("s3", "homework"), WA = at("s3", "wait"), LO = at("s3", "longer");
    bubble("4 new messages", "L", 300, PINK, -LEAD, u, 46);
    neon("REPLYING =", CX, 520, 90, PINK, 0.1, u, 820);
    neon("HOMEWORK", CX, 660, 140, RED, HO - 0.05, u, 860, HO);
    clock(CX, 900, 105, u * 9 * sm(WA - 0.1, WA + 0.2, u), WA - 0.1, u, VIOLET);
    neon("THEY WAIT LONGER", CX, 1100, 84, VIOLET, Math.min(WA, LO) - 0.05, u, 840);
  }
  if (id === "s4") {
    const ON = at("s4", "one"), LE = at("s4", "let"), BR = at("s4", "breathe");
    neon("ONE GOOD TEXT", CX, 520, 104, MINT, ON - 0.05, u, 860, ON);
    // the one message, breathing once "breathe" is said
    const br = 1 + 0.05 * Math.sin((u - BR) * 7) * sm(BR - 0.1, BR + 0.1, u);
    x.save(); x.translate(850, 720); x.scale(br, br); x.translate(-850, -720);
    bubble("did you finish ep 3? that ending??", "R", 660, CYAN, Math.min(ON + 0.2, 0.5), u, 40);
    x.restore();
    neon("DELIVERED", 720, 800, 36, VIOLET, 0.9, u, 300);
    neon("THEN", CX, 920, 80, VIOLET, LE - 0.15, u, 400);
    neon("LET IT BREATHE", CX, 1060, 104, MINT, LE, u, 860, BR);
  }
  if (id === "s5") {
    const BU = at("s5", "busy"), NO = at("s5", "not"), GI = at("s5", "give");
    neon("BUSY,", CX, 330, 120, MINT, Math.min(BU, 0.15), u, 820);
    neon("NOT GONE", CX, 480, 120, MINT, NO, u, 860, NO);
    clock(CX, 760, 130, u * 14, -LEAD, u, VIOLET);
    neon("GIVE IT A DAY", CX, 1060, 110, VIOLET, GI, u, 860, GI);
  }
  if (id === "s6") {
    const TH = at("s6", "three"), VI = at("s6", "vibe");
    neon("WITTLY WRITES 3", CX, 280, 90, LIME, -LEAD, u, 860, TH);
    const SY0 = 180, SY1 = 2000, SW = 1290;
    const ph = 780, pw = ph * SW / (SY1 - SY0);
    const k = back(-LEAD, 0.25, u); const X0 = CX - pw / 2, Y0 = 395;
    x.save(); x.translate(CX, Y0 + ph / 2); x.scale(k, k); x.translate(-CX, -(Y0 + ph / 2));
    x.shadowColor = LIME; x.shadowBlur = 40; x.strokeStyle = LIME; x.lineWidth = 10; rr(X0 - 14, Y0 - 14, pw + 28, ph + 28, 30); x.stroke(); x.shadowBlur = 0;
    x.fillStyle = "#000"; x.fillRect(X0, Y0, pw, ph); if (SHOT.naturalWidth) x.drawImage(SHOT, 0, SY0, SW, SY1 - SY0, X0, Y0, pw, ph);
    x.restore();
    const vk = sm(VI - 0.1, VI + 0.1, u), sc = ph / (SY1 - SY0);
    if (vk > 0) { x.save(); x.globalAlpha = vk; x.shadowColor = PINK; x.shadowBlur = 25; x.strokeStyle = PINK; x.lineWidth = 9; x.strokeRect(X0 + 4, Y0 + (320 - SY0) * sc, pw - 8, (640 - 320) * sc); x.restore(); }
    neon("YOUR VIBE", 860, 520, 52, PINK, VI - 0.1, u, 150);
  }
  if (id === "s7") {
    const TH = at("s7", "then");
    neon("ONE TEXT.", CX, 620, 150, ORANGE, -LEAD, u, 860);
    neon("THEN WAIT.", CX, 840, 150, ORANGE, TH - 0.1, u, 860, TH);
  }
  x.restore();
}

function txt(s, X, Y, px, color, maxW = 2000) {
  x.save(); x.font = FONT(px); const w = x.measureText(s).width; const sc = w > maxW ? maxW / w : 1;
  x.translate(X, Y); x.scale(sc, sc); x.fillStyle = color; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(s, 0, 0); x.restore();
}
// s8 brand card (same as reels 1-5): wittly wordmark, FOLLOW / @WITTLYCHAT, APP COMING SOON. Text only.
function cta(u) {
  x.fillStyle = BG; x.fillRect(0, 0, 1080, 1920);
  const [c1 = "FOLLOW", c2 = "@WITTLYCHAT"] = BRAND.cta || [];
  const k0 = back(0, 0.35, u);
  const br = 1 + 0.02 * Math.sin(u * 3); x.save(); x.translate(CX, 800); x.scale(br, br); x.translate(-CX, -800);
  x.save(); x.translate(CX, 520); x.scale(k0, k0); txt("wittly", 0, 0, 130, LIME); x.restore();
  const k1 = sm(0.1, 0.35, u), k2 = sm(0.25, 0.5, u);
  x.save(); x.globalAlpha = k1; txt(c1, CX, 740 + (1 - k1) * 30, 120, "#fff"); x.restore();
  x.save(); x.globalAlpha = k2; x.font = FONT(110); const w = Math.min(880, x.measureText(c2).width + 60);
  x.fillStyle = LIME; rr(CX - w / 2, 800 + (1 - k2) * 30, w, 160, 40); x.fill();
  txt(c2, CX, 884 + (1 - k2) * 30, 110, BG2, w - 60); x.restore();
  if (BRAND.sub) { const k3 = sm(0.4, 0.7, u); x.save(); x.globalAlpha = k3; x.font = FONT(44); const sw = x.measureText(BRAND.sub).width + 70;
    x.fillStyle = VIOLET; rr(CX - sw / 2, 1020, sw, 80, 40); x.fill(); txt(BRAND.sub, CX, 1062, 44, BG2); x.restore(); }
  x.restore();
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["wittly-neon"] = shotReady.then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
