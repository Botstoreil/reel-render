// wittly-why-no-answer (Wittly reel 7, series B NEVER: never ask "why didn't you answer?", what to send instead).
// STYLE: CHALKBOARD - dark slate board with eraser smudges and a wood frame, everything hand-written in chalk that
// writes on left to right, chalk doodles (gavel, dog in a raincoat, checkmark). Different from reel 1 (chat UI),
// 2 (kinetic text), 3 (comic), 4 (corkboard), 5 (arcade), 6 (neon). Same voice (af_heart 1.3) and brand card as 1-6.
// Real app screen in s6 (vibe chips, SAMPLE data).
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
const CHALK = "#f2f0e6", LIME = "#c8ff3d", VIOLET = "#b9a4ff", MINT = "#7ff0b8", PINK = "#ff8fbf", CYAN = "#8fe4ff", RED = "#ff5a5f", ORANGE = "#ffa040", YELLOW = "#ffe066";
const CX = 480, TAU = Math.PI * 2;
const FONT = (px, w = 900) => `${w} ${px}px Inter, "Helvetica Neue", Arial, sans-serif`;
const HAND = (px) => `700 ${px}px "Marker Felt", "Chalkboard SE", "Comic Sans MS", Inter, sans-serif`;

const SHOT = new Image(); SHOT.src = "assets/vibes.png";
const shotReady = new Promise((res) => { if (SHOT.complete && SHOT.naturalWidth) res(); else { SHOT.onload = res; SHOT.onerror = res; } });

const rr = (c, X, Y, w, h, r) => { c.beginPath(); c.moveTo(X + r, Y); c.arcTo(X + w, Y, X + w, Y + h, r); c.arcTo(X + w, Y + h, X, Y + h, r); c.arcTo(X, Y + h, X, Y, r); c.arcTo(X, Y, X + w, Y, r); c.closePath(); };
// deterministic random
const rng = (seed) => { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
const hash = (str) => { let h = 2166136261; for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619); return h >>> 0; };

// ---- the board (drawn once)
const BOARD = document.createElement("canvas"); BOARD.width = 1080; BOARD.height = 1920;
(() => {
  const b = BOARD.getContext("2d");
  const g = b.createLinearGradient(0, 0, 1080, 1920); g.addColorStop(0, "#26352e"); g.addColorStop(1, "#1a2621");
  b.fillStyle = g; b.fillRect(0, 0, 1080, 1920);
  const r = rng(7);
  for (let i = 0; i < 34; i++) { // eraser smudges
    const X = r() * 1080, Y = r() * 1920, w = 160 + r() * 360, h = 50 + r() * 120;
    b.save(); b.translate(X, Y); b.rotate((r() - 0.5) * 0.5); b.scale(1, h / w);
    const sg = b.createRadialGradient(0, 0, 0, 0, 0, w / 2); sg.addColorStop(0, `rgba(230,235,225,${0.03 + r() * 0.04})`); sg.addColorStop(1, "rgba(230,235,225,0)");
    b.fillStyle = sg; b.beginPath(); b.arc(0, 0, w / 2, 0, TAU); b.fill(); b.restore();
  }
  for (let i = 0; i < 9000; i++) { b.fillStyle = `rgba(255,255,255,${r() * 0.05})`; b.fillRect(r() * 1080, r() * 1920, 2, 2); }
  const v = b.createRadialGradient(480, 800, 300, 480, 800, 1300); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,0.55)");
  b.fillStyle = v; b.fillRect(0, 0, 1080, 1920);
  // wood frame
  const wood = (X, Y, w, h) => { const wg = b.createLinearGradient(X, Y, X + (w < h ? w : 0), Y + (w < h ? 0 : h)); wg.addColorStop(0, "#7a4f2c"); wg.addColorStop(0.5, "#9a6a3e"); wg.addColorStop(1, "#5e3a1e"); b.fillStyle = wg; b.fillRect(X, Y, w, h); };
  wood(0, 0, 1080, 34); wood(0, 1886, 1080, 34); wood(0, 0, 34, 1920); wood(1046, 0, 34, 1920);
})();

// ---- chalk text: rendered once per string into a cache with dust holes, written on left to right
const CACHE = new Map();
function chalkImg(s, px, color, hand) {
  const key = s + "|" + px + "|" + color + "|" + hand;
  if (CACHE.has(key)) return CACHE.get(key);
  const c = document.createElement("canvas"); const o = c.getContext("2d");
  o.font = hand ? HAND(px) : FONT(px, 900); const w = Math.ceil(o.measureText(s).width) + 40, h = Math.ceil(px * 1.5);
  c.width = w; c.height = h; o.font = hand ? HAND(px) : FONT(px, 900);
  o.textAlign = "left"; o.textBaseline = "middle"; o.fillStyle = color; o.shadowColor = color; o.shadowBlur = px * 0.08;
  o.globalAlpha = 0.92; o.fillText(s, 20, h / 2);
  o.globalAlpha = 0.35; o.fillText(s, 22, h / 2 - 1.5);
  o.shadowBlur = 0; o.globalAlpha = 1; o.globalCompositeOperation = "destination-out";
  const r = rng(hash(key)); const n = Math.floor(w * h / 90);
  for (let i = 0; i < n; i++) { o.globalAlpha = 0.3 + r() * 0.7; const d = 1 + r() * 2.5; o.fillRect(r() * w, r() * h, d, d); }
  const out = { c, w, h, tw: w - 40 }; CACHE.set(key, out); return out;
}
// write chalk text centred on X,Y starting at T; it writes on over `dur` seconds
function chalk(s, X, Y, px, color, T, u, maxW = 860, pulseAt = null, dur = 0.3, hand = false) {
  if (u < T) return;
  const im = chalkImg(s, px, color, hand); let sc = im.tw > maxW ? maxW / im.tw : 1;
  if (pulseAt !== null) sc *= 1 + 0.1 * Math.exp(-Math.pow((u - pulseAt - 0.1) / 0.12, 2));
  const p = dur <= 0 ? 1 : cl((u - T) / dur); const rw = 20 + im.tw * p + (p >= 1 ? 20 : 0);
  x.save(); x.translate(X, Y); x.scale(sc, sc);
  x.drawImage(im.c, 0, 0, rw, im.h, -im.w / 2, -im.h / 2, rw, im.h);
  x.restore();
}
// a chalk line/path drawn on progressively (p 0..1); len = rough path length
function chalkPath(path, color, lw, p, len = 1200) {
  if (p <= 0) return;
  x.save(); x.lineCap = "round"; x.lineJoin = "round"; x.strokeStyle = color; x.lineWidth = lw;
  x.setLineDash([len * p, len * 2]);
  x.shadowColor = color; x.shadowBlur = 6; x.globalAlpha = 0.85; x.beginPath(); path(); x.stroke();
  x.shadowBlur = 0; x.globalAlpha = 0.35; x.translate(2, -1.5); x.beginPath(); path(); x.stroke();
  x.beginPath();
  x.restore();
}
// chalk speech bubble; side "R" = you (cyan), "L" = them (pink)
function bubble(s, side, Y, color, T, u, px = 46, textColor = CHALK) {
  if (u < T) return;
  x.save(); x.font = HAND(px); const w = Math.min(820, x.measureText(s).width + 80), h = px * 1.3 + 44;
  const X = side === "L" ? 90 : 870 - w;
  const p = sm(T, T + 0.2, u);
  chalkPath(() => { rr(x, X, Y, w, h, 34); x.moveTo(side === "L" ? X + 40 : X + w - 40, Y + h); x.lineTo(side === "L" ? X + 18 : X + w - 18, Y + h + 30); x.lineTo(side === "L" ? X + 70 : X + w - 70, Y + h - 2); }, color, 6, p, 2 * (w + h) + 120);
  x.restore();
  chalk(s, X + w / 2, Y + h / 2 + 2, px, textColor, T + 0.08, u, w - 50, null, 0.3, true);
}

const ASK = "why didn't you answer??";

function frame(t) {
  const { id, u } = sceneOf(t);
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.setLineDash([]); x.clearRect(0, 0, 1080, 1920);
  x.drawImage(BOARD, 0, 0);
  if (id === "s8") return cta(u);
  x.save(); const z = 1 + 0.014 * Math.max(0, u); x.translate(CX, 760); x.scale(z, z); x.translate(-CX, -760);

  if (id === "s1") {
    const NE = at("s1", "never"), WH = at("s1", "why"), AN = at("s1", "answer");
    chalk("NEVER ASK", CX, 290, 130, RED, Math.min(NE, 0.15), u, 820, NE, 0.25);
    chalk("\"WHY DIDN'T YOU ANSWER?\"", CX, 420, 76, RED, Math.min(WH, 0.45), u, 780, AN, 0.3);
    bubble("tacos saturday?", "R", 600, CYAN, -LEAD, u, 50);
    chalk("delivered · yesterday", 660, 760, 34, VIOLET, 0.2, u, 400, null, 0.3, true);
    // the bad text gets written as it is said
    bubble(ASK, "R", 850, RED, WH - 0.05, u, 50, RED);
  }
  if (id === "s2") {
    const CO = at("s2", "court"), NO = at("s2", "not");
    bubble(ASK, "R", 250, RED, -LEAD, u, 44, RED);
    chalk("COURT SUMMONS", CX, 500, 110, RED, CO - 0.05, u, 860, CO, 0.3);
    // gavel slams on "court"
    const hit = sm(CO - 0.12, CO + 0.02, u), a = 0.75 * (1 - hit) + (u < CO - 0.12 ? 0.05 * Math.sin(u * 6) : 0);
    x.save(); x.translate(640, 760); x.rotate(a);
    chalkPath(() => { x.moveTo(0, 0); x.lineTo(-230, 0); x.moveTo(0, -12); x.lineTo(-230, -12); }, YELLOW, 9, 1, 600);
    chalkPath(() => { rr(x, -290, -80, 90, 150, 18); }, YELLOW, 9, 1, 600);
    x.restore();
    chalkPath(() => { rr(x, 250, 836, 230, 44, 10); }, YELLOW, 8, 1, 600);
    const ik = cl(1 - (u - CO) / 0.45); if (u > CO && ik > 0) {
      x.save(); x.globalAlpha = ik; chalkPath(() => { for (const [dx, dy] of [[-150, -40], [-170, 20], [150, -40], [170, 20]]) { x.moveTo(365 + dx * 0.75, 830 + dy * 0.5); x.lineTo(365 + dx, 830 + dy); } }, CHALK, 7, 1, 900); x.restore();
    }
    chalk("NOT A TEXT.", CX, 1060, 110, RED, NO - 0.05, u, 860, null, 0.3);
  }
  if (id === "s3") {
    const DE = at("s3", "defend"), SO = at("s3", "so"), QU = at("s3", "quiet");
    chalk("NOW THEY HAVE TO", CX, 290, 70, CHALK, -LEAD, u, 800, null, 0.3);
    chalk("DEFEND THEMSELVES", CX, 410, 100, RED, DE - 0.05, u, 860, DE, 0.35);
    bubble("i was at work ok and", "L", 560, PINK, 0.25, u, 48);
    // the defensive draft gets scribbled out on "quiet"
    chalkPath(() => { x.moveTo(110, 610); for (let i = 0; i < 9; i++) x.lineTo(150 + i * 62, i % 2 ? 690 : 600); }, RED, 10, sm(QU - 0.08, QU + 0.2, u), 1100);
    chalk("draft deleted", 330, 770, 38, VIOLET, QU + 0.05, u, 400, null, 0.25, true);
    chalk("SO THEY GO QUIET", CX, 960, 96, VIOLET, SO - 0.05, u, 860, QU, 0.35);
  }
  if (id === "s4") {
    const SE = at("s4", "send"), NE = at("s4", "new"), EA = at("s4", "easy");
    chalk("INSTEAD:", CX, 300, 84, CHALK, Math.min(0, -LEAD + 0.05), u, 800, null, 0.25);
    chalk("SEND SOMETHING NEW", CX, 450, 96, MINT, SE - 0.05, u, 860, NE, 0.35);
    chalk("+ EASY TO ANSWER", CX, 590, 96, MINT, EA - 0.1, u, 860, EA, 0.3);
    chalkPath(() => { x.moveTo(330, 860); x.lineTo(440, 970); x.lineTo(660, 720); }, MINT, 26, sm(EA + 0.15, EA + 0.45, u), 500);
  }
  if (id === "s5") {
    const DO = at("s5", "dog"), RA = at("s5", "raincoat"), TH = at("s5", "thought"), YO = at("s5", "you");
    bubble("saw a dog in a tiny raincoat", "R", 280, CYAN, 0.15, u, 44);
    bubble("thought of you", "R", 430, CYAN, TH - 0.05, u, 44);
    // dog doodle: head on "dog", raincoat on "raincoat", rain after it
    const DX = 470, DY = 760;
    chalkPath(() => { x.arc(DX, DY, 62, 0, TAU); }, CHALK, 8, sm(DO - 0.05, DO + 0.2, u), 400);
    chalkPath(() => { x.ellipse(DX - 62, DY + 5, 20, 44, 0.3, 0, TAU); x.moveTo(DX + 82, DY + 5); x.ellipse(DX + 62, DY + 5, 20, 44, -0.3, 0, TAU); }, CHALK, 7, sm(DO + 0.05, DO + 0.3, u), 600);
    if (u > DO + 0.15) { x.save(); x.fillStyle = CHALK; for (const ex of [-22, 22]) { x.beginPath(); x.arc(DX + ex, DY - 8, 7, 0, TAU); x.fill(); } x.beginPath(); x.arc(DX, DY + 18, 10, 0, TAU); x.fill(); x.restore(); }
    chalkPath(() => { x.moveTo(DX - 70, DY + 60); x.lineTo(DX - 110, DY + 230); x.lineTo(DX + 110, DY + 230); x.lineTo(DX + 70, DY + 60); x.closePath(); x.moveTo(DX - 60, DY - 40); x.quadraticCurveTo(DX, DY - 110, DX + 60, DY - 40); }, YELLOW, 10, sm(RA - 0.05, RA + 0.35, u), 900);
    chalkPath(() => { for (const lx of [DX - 70, DX - 30, DX + 30, DX + 70]) { x.moveTo(lx, DY + 232); x.lineTo(lx, DY + 280); } }, CHALK, 8, sm(RA + 0.1, RA + 0.3, u), 300);
    chalkPath(() => { const r = rng(3); for (let i = 0; i < 12; i++) { const X = 230 + r() * 500, Y = 600 + r() * 360; if (Math.abs(X - DX) < 150 && Y > DY - 100) continue; x.moveTo(X, Y); x.lineTo(X - 10, Y + 36); } }, CYAN, 5, sm(RA + 0.2, RA + 0.5, u), 700);
    bubble("WAIT. SHOW ME", "L", 1090, PINK, Math.min(YO, TH + 0.3), u, 50);
  }
  if (id === "s6") {
    const TH = at("s6", "three"), VI = at("s6", "vibe");
    chalk("WITTLY WRITES 3", CX, 280, 92, LIME, -LEAD, u, 860, TH, 0.25);
    const SY0 = 180, SY1 = 2000, SW = 1290;
    const ph = 780, pw = ph * SW / (SY1 - SY0);
    const k = back(-LEAD, 0.25, u); const X0 = CX - pw / 2, Y0 = 395;
    x.save(); x.translate(CX, Y0 + ph / 2); x.scale(k, k); x.translate(-CX, -(Y0 + ph / 2));
    x.fillStyle = "#000"; x.fillRect(X0, Y0, pw, ph); if (SHOT.naturalWidth) x.drawImage(SHOT, 0, SY0, SW, SY1 - SY0, X0, Y0, pw, ph);
    chalkPath(() => { rr(x, X0 - 16, Y0 - 16, pw + 32, ph + 32, 26); }, LIME, 9, 1, 4000);
    x.restore();
    const sc = ph / (SY1 - SY0);
    chalkPath(() => { rr(x, X0 + 4, Y0 + (320 - SY0) * sc, pw - 8, (640 - 320) * sc, 14); }, PINK, 8, sm(VI - 0.1, VI + 0.2, u), 1600);
    chalk("YOUR VIBE", 862, 520, 46, PINK, VI - 0.1, u, 150, null, 0.25, true);
  }
  if (id === "s7") {
    const JU = at("s7", "just"), FU = at("s7", "fun");
    chalk("NO BLAME.", CX, 620, 150, ORANGE, -LEAD, u, 860, null, 0.25);
    chalk("JUST FUN.", CX, 840, 150, ORANGE, JU - 0.1, u, 860, FU, 0.3);
  }
  x.restore();
}

function txt(s, X, Y, px, color, maxW = 2000) {
  x.save(); x.font = FONT(px); const w = x.measureText(s).width; const sc = w > maxW ? maxW / w : 1;
  x.translate(X, Y); x.scale(sc, sc); x.fillStyle = color; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(s, 0, 0); x.restore();
}
// s8 brand card (same as reels 1-6): wittly wordmark, FOLLOW / @WITTLYCHAT, APP COMING SOON. Text only.
function cta(u) {
  x.fillStyle = BG; x.fillRect(0, 0, 1080, 1920);
  const [c1 = "FOLLOW", c2 = "@WITTLYCHAT"] = BRAND.cta || [];
  const k0 = back(0, 0.35, u);
  const br = 1 + 0.02 * Math.sin(u * 3); x.save(); x.translate(CX, 800); x.scale(br, br); x.translate(-CX, -800);
  x.save(); x.translate(CX, 520); x.scale(k0, k0); txt("wittly", 0, 0, 130, LIME); x.restore();
  const k1 = sm(0.1, 0.35, u), k2 = sm(0.25, 0.5, u);
  x.save(); x.globalAlpha = k1; txt(c1, CX, 740 + (1 - k1) * 30, 120, "#fff"); x.restore();
  x.save(); x.globalAlpha = k2; x.font = FONT(110); const w = Math.min(880, x.measureText(c2).width + 60);
  x.fillStyle = LIME; rr(x, CX - w / 2, 800 + (1 - k2) * 30, w, 160, 40); x.fill();
  txt(c2, CX, 884 + (1 - k2) * 30, 110, BG2, w - 60); x.restore();
  if (BRAND.sub) { const k3 = sm(0.4, 0.7, u); x.save(); x.globalAlpha = k3; x.font = FONT(44); const sw = x.measureText(BRAND.sub).width + 70;
    x.fillStyle = VIOLET; rr(x, CX - sw / 2, 1020, sw, 80, 40); x.fill(); txt(BRAND.sub, CX, 1062, 44, BG2); x.restore(); }
  x.restore();
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["wittly-chalk"] = shotReady.then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
