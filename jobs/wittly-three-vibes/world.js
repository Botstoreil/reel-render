// wittly-three-vibes (Wittly reel 9, series C share challenge: "same text, three vibes" + the real vibe-switch screens).
// STYLE: RETRO RADIO TUNER - a warm radio face with a glowing tuning band; the red needle finds a station per vibe
// (FUNNY / CHILL / FLIRTY), static when you send "maybe". Different from reels 1-8 (chat UI, kinetic text, comic,
// corkboard, arcade, neon, chalkboard, game show). Same voice (af_heart 1.3) and brand card as 1-8.
// The replies spoken are OUR examples of the advice; the app appears only as its own screens in s6 (SAMPLE data).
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
const LIME = "#c8ff3d", VIOLET = "#b9a4ff", MINT = "#7ff0b8", PINK = "#ff8fbf", CYAN = "#8fe4ff", RED = "#ff4d5a", ORANGE = "#ffa040", YELLOW = "#ffd84a", WHITE = "#ffffff";
const CX = 480, TAU = Math.PI * 2;
const FONT = (px, w = 900) => `${w} ${px}px Inter, "Helvetica Neue", Arial, sans-serif`;

const load = (src) => { const im = new Image(); im.src = src; return [im, new Promise((res) => { if (im.complete && im.naturalWidth) res(); else { im.onload = res; im.onerror = res; } })]; };
const [FLIRTY_IMG, p1] = load("assets/flirty.png");
const [FUNNY_IMG, p2] = load("assets/funny.png");
const shotReady = Promise.all([p1, p2]);

const rr = (c, X, Y, w, h, r) => { c.beginPath(); c.moveTo(X + r, Y); c.arcTo(X + w, Y, X + w, Y + h, r); c.arcTo(X + w, Y + h, X, Y + h, r); c.arcTo(X, Y + h, X, Y, r); c.arcTo(X, Y, X + w, Y, r); c.closePath(); };

// ---- background (drawn once): deep purple room with a warm glow, speaker-grille dots, vignette
const ROOM = document.createElement("canvas"); ROOM.width = 1080; ROOM.height = 1920;
(() => {
  const b = ROOM.getContext("2d");
  const g = b.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, "#1d1233"); g.addColorStop(0.55, "#150d27"); g.addColorStop(1, "#0b0814");
  b.fillStyle = g; b.fillRect(0, 0, 1080, 1920);
  b.fillStyle = "rgba(185,164,255,0.07)";
  for (let Y = 30; Y < 1920; Y += 34) for (let X = (Y / 34) % 2 ? 30 : 47; X < 1080; X += 34) { b.beginPath(); b.arc(X, Y, 4, 0, TAU); b.fill(); }
  const w = b.createRadialGradient(480, 1040, 60, 480, 1040, 700); w.addColorStop(0, "rgba(255,170,80,0.16)"); w.addColorStop(1, "rgba(255,170,80,0)");
  b.fillStyle = w; b.fillRect(0, 0, 1080, 1920);
  const v = b.createRadialGradient(480, 800, 300, 480, 800, 1250); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,0.62)");
  b.fillStyle = v; b.fillRect(0, 0, 1080, 1920);
})();

// ---- text helpers (same as reel 8)
function txt(s, X, Y, px, color, maxW = 860, w = 900) {
  x.save(); x.font = FONT(px, w); const m = x.measureText(s).width; const sc = m > maxW ? maxW / m : 1;
  x.translate(X, Y); x.scale(sc, sc); x.fillStyle = color; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(s, 0, 0); x.restore();
}
function sign(s, X, Y, px, color, T, u, P = null, maxW = 860, alpha = 1) {
  if (u < T || alpha <= 0) return;
  let k = back(T, T + 0.25, u);
  if (P !== null) k *= 1 + 0.12 * Math.exp(-Math.pow((u - P - 0.1) / 0.12, 2));
  x.save(); x.translate(X, Y); x.scale(k, k); x.globalAlpha = cl((u - T) / 0.1) * alpha;
  x.shadowColor = color; x.shadowBlur = 28;
  txt(s, 0, 0, px, color, maxW);
  x.shadowBlur = 0; txt(s, 0, 0, px, color, maxW);
  x.restore();
}

// ---- chat bubble, words appear on their spoken word. side "R" (you) or "L" (them)
function layout(tokens, px, maxW) {
  x.save(); x.font = FONT(px, 800); const sp = x.measureText(" ").width;
  const lines = [[]]; let lw = 0;
  for (const tk of tokens) {
    const w = x.measureText(tk).width;
    if (lw > 0 && lw + sp + w > maxW) { lines.push([]); lw = 0; }
    const cur = lines[lines.length - 1]; cur.push({ tk, w, x0: lw ? lw + sp : 0 }); lw = (lw ? lw + sp : 0) + w;
  }
  x.restore();
  return { lines, width: Math.max(...lines.map((l) => { const e = l[l.length - 1]; return e.x0 + e.w; })) };
}
function chatBubble(tokens, times, u, T0, Y, px, fill, ink, side = "R", label = null, alpha = 1) {
  if (u < T0 || alpha <= 0) return null;
  const L = layout(tokens, px, 640), lh = px * 1.3, padX = 44, padY = 32;
  const w = L.width + padX * 2, h = L.lines.length * lh + padY * 2;
  const X = side === "R" ? 880 - w : 90;
  const ax = side === "R" ? X + w : X;
  const k = back(T0, T0 + 0.25, u);
  x.save(); x.globalAlpha = alpha; x.translate(ax, Y + h); x.scale(k, k); x.translate(-ax, -(Y + h));
  if (label) { x.save(); x.font = FONT(34, 800); x.fillStyle = fill; x.textAlign = side === "R" ? "right" : "left"; x.fillText(label, side === "R" ? X + w - 10 : X + 10, Y - 22); x.restore(); }
  x.shadowColor = fill; x.shadowBlur = 30; x.fillStyle = fill; rr(x, X, Y, w, h, 40); x.fill(); x.shadowBlur = 0;
  x.beginPath();
  if (side === "R") { x.moveTo(X + w - 70, Y + h - 4); x.lineTo(X + w + 6, Y + h + 34); x.lineTo(X + w - 22, Y + h - 30); }
  else { x.moveTo(X + 70, Y + h - 4); x.lineTo(X - 6, Y + h + 34); x.lineTo(X + 22, Y + h - 30); }
  x.fill();
  x.font = FONT(px, 800); x.textBaseline = "middle"; x.textAlign = "left";
  if (times.length && u < times[0] - 0.02) {
    for (let d = 0; d < 3; d++) { const b = 0.5 + 0.5 * Math.sin(u * 9 - d * 0.9); x.fillStyle = ink; x.globalAlpha = alpha * (0.35 + 0.5 * b); x.beginPath(); x.arc(X + padX + 20 + d * 40, Y + padY + lh / 2 - 6 * b, 11, 0, TAU); x.fill(); }
    x.globalAlpha = alpha;
  }
  let i = 0;
  L.lines.forEach((line, li) => line.forEach((wd) => {
    const tt = times[i] ?? T0; const a = cl((u - tt + 0.02) / 0.1);
    const bx = X + padX + wd.x0, by = Y + padY + li * lh + lh / 2;
    if (a > 0) { x.save(); x.globalAlpha = alpha * a; x.fillStyle = ink; x.fillText(wd.tk, bx, by + (1 - a) * 8); x.restore(); }
    i++;
  }));
  x.restore();
  return { X, Y, w, h };
}

// ---- the radio: wooden-dark body, glowing tuning band, three stations, a red needle at position nx (px)
const ST = [["FUNNY", 260, YELLOW], ["CHILL", 480, MINT], ["FLIRTY", 700, PINK]];
function radio(t, nx, noise = 0, lit = -1, alpha = 1, Y0 = 930) {
  if (alpha <= 0) return;
  x.save(); x.globalAlpha = alpha;
  // body
  x.fillStyle = "#2a1a12"; rr(x, 80, Y0, 800, 250, 46); x.fill();
  x.strokeStyle = "#6b4630"; x.lineWidth = 6; rr(x, 80, Y0, 800, 250, 46); x.stroke();
  // glass band
  const gy = Y0 + 34, gh = 140;
  const band = x.createLinearGradient(0, gy, 0, gy + gh); band.addColorStop(0, "#fff1c9"); band.addColorStop(1, "#f2c879");
  x.fillStyle = band; rr(x, 120, gy, 720, gh, 22); x.fill();
  // tick scale
  x.strokeStyle = "#5a3a1a"; x.lineWidth = 3;
  for (let X = 150; X <= 810; X += 22) { const big = (X - 150) % 110 === 0; x.beginPath(); x.moveTo(X, gy + 14); x.lineTo(X, gy + (big ? 46 : 32)); x.stroke(); }
  // stations
  ST.forEach(([name, X, col], i) => {
    const on = i === lit;
    x.save();
    if (on) { x.shadowColor = col; x.shadowBlur = 26; x.fillStyle = col; rr(x, X - 92, gy + 66, 184, 60, 30); x.fill(); x.shadowBlur = 0; }
    txt(name, X, gy + 97, 44, on ? BG2 : "#7a5530", 170);
    x.restore();
  });
  // static: jagged red lines over the glass
  if (noise > 0) {
    x.save(); x.globalAlpha = alpha * noise; x.strokeStyle = RED; x.lineWidth = 4;
    for (let r = 0; r < 3; r++) { x.beginPath(); for (let X = 126; X <= 834; X += 12) { const yy = gy + 30 + r * 40 + 14 * Math.sin(X * 0.37 + t * 41 + r * 2) * Math.sin(X * 0.11 + t * 17); X === 126 ? x.moveTo(X, yy) : x.lineTo(X, yy); } x.stroke(); }
    x.restore();
  }
  // needle
  x.save(); x.shadowColor = RED; x.shadowBlur = 18; x.fillStyle = RED; x.fillRect(nx - 5, gy - 8, 10, 66); x.beginPath(); x.moveTo(nx - 14, gy + 56); x.lineTo(nx + 14, gy + 56); x.lineTo(nx, gy + 68); x.fill(); x.restore();
  // knobs
  for (const kx of [150, 810]) {
    x.save(); x.translate(kx, Y0 + 214); x.rotate(nx * 0.02 + (kx > 500 ? 1 : 0));
    x.fillStyle = "#1a100b"; x.beginPath(); x.arc(0, 0, 22, 0, TAU); x.fill();
    x.fillStyle = "#c59a6a"; x.fillRect(-3, -20, 6, 14); x.restore();
  }
  x.restore();
}

const times = (id, i0, n) => W[id].words.slice(i0, i0 + n).map((w) => w.start);
const FUN = "Busy is my full time job. But Friday works.".split(" ");
const CHILL = "Yeah, what's the plan?".split(" ");
const FLIRT = "All yours. You pick the spot.".split(" ");
const lerp = (a, b, p) => a + (b - a) * p;

function frame(t) {
  const { id, u } = sceneOf(t);
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.setLineDash([]); x.clearRect(0, 0, 1080, 1920);
  if (id === "s8") return cta(u);
  x.drawImage(ROOM, 0, 0);
  x.save(); const z = 1 + 0.012 * Math.max(0, u); x.translate(CX, 760); x.scale(z, z); x.translate(-CX, -760);

  if (id === "s1") {
    const SA = at("s1", "same"), TH = at("s1", "three"), CO = at("s1", "comment"), SE = at("s1", "send");
    sign("SAME TEXT", CX, 320, 130, RED, Math.min(SA, 0.05), u, SA, 800);
    sign("3 VIBES", CX, 520, 190, YELLOW, TH - 0.05, u, at("s1", "vibes"));
    sign("COMMENT 1, 2 OR 3", CX, 720, 72, VIOLET, CO - 0.05, u, SE, 800);
    // needle sweeps across all three stations
    const nx = 480 + 250 * Math.sin(u * 2.6);
    const lit = ST.findIndex(([, X]) => Math.abs(nx - X) < 50);
    radio(t, nx, 0, lit, cl((u + LEAD) / 0.25));
  }
  if (id === "s2") {
    const AR = at("s2", "around"), MA = at("s2", "maybe");
    sign("THEY TEXT:", CX, 290, 64, VIOLET, -LEAD, u);
    chatBubble(["Around", "Friday?"], times("s2", 2, 2), u, AR - 0.25, 370, 62, CYAN, BG2, "L", "THEM");
    chatBubble(["maybe."], [MA], u, MA - 0.3, 600, 66, RED, WHITE, "R", "YOU");
    radio(t, 130, sm(MA, MA + 0.2, u), -1);
  }
  if (id === "s3") {
    const KI = at("s3", "kills"), PL = at("s3", "plan"), PI = at("s3", "pick");
    const fade = 1 - sm(PI - 0.2, PI, u);
    chatBubble(["Around", "Friday?"], [-1, -1], u, -1, 370, 62, CYAN, BG2, "L", "THEM", fade);
    chatBubble(["maybe."], [-1], u, -1, 600, 66, RED, WHITE, "R", "YOU", fade);
    sign("KILLS THE PLAN", CX, 820, 104, RED, KI - 0.05, u, PL, 800, fade);
    if (u > KI - 0.05 && u < PI) { const f = Math.exp(-Math.pow((u - KI - 0.05) / 0.08, 2)); x.fillStyle = `rgba(255,77,90,${0.18 * f})`; x.fillRect(0, 0, 1080, 1920); }
    sign("PICK A VIBE", CX, 560, 140, VIOLET, PI, u, at("s3", "vibe"), 800);
    const nx = lerp(130, 260, sm(PI, PI + 0.5, u));
    radio(t, nx, 1 - sm(PI - 0.1, PI + 0.1, u), -1);
  }
  if (id === "s4") {
    const FU = at("s4", "funny"), BU = at("s4", "busy");
    sign("1  FUNNY", CX, 300, 130, YELLOW, Math.min(FU - 0.1, 0.1), u, FU);
    chatBubble(["Around", "Friday?"], [-1, -1], u, -1, 400, 46, CYAN, BG2, "L");
    chatBubble(FUN, times("s4", 2, 9), u, BU - 0.3, 540, 58, YELLOW, BG2, "R");
    radio(t, 260, 0, u > FU - 0.1 ? 0 : -1);
  }
  if (id === "s5") {
    const CH = at("s5", "chill"), YE = at("s5", "yeah"), TH = at("s5", "three"), FL = at("s5", "flirty"), AL = at("s5", "all");
    const sw = sm(TH - 0.05, TH + 0.15, u);
    sign("2  CHILL", CX, 300, 130, MINT, -LEAD, u, CH, 860, 1 - sw);
    sign("3  FLIRTY", CX, 300, 130, PINK, TH - 0.05, u, FL);
    chatBubble(["Around", "Friday?"], [-1, -1], u, -1, 400, 46, CYAN, BG2, "L");
    chatBubble(CHILL, times("s5", 2, 4), u, YE - 0.3, 560, 62, MINT, BG2, "R", null, 1 - sw);
    chatBubble(FLIRT, times("s5", 8, 6), u, AL - 0.3, 560, 62, PINK, BG2, "R");
    const nx = lerp(260, 480, sm(-0.1, CH, u)) + (700 - 480) * sm(TH, TH + 0.35, u);
    radio(t, nx, 0, u > TH + 0.2 ? 2 : u > CH - 0.1 ? 1 : -1);
  }
  if (id === "s6") {
    const TA = at("s6", "tap"), SWt = at("s6", "switches");
    sign("ONE TAP", CX, 290, 110, LIME, -LEAD, u, TA);
    // the real screens (322x700), shown at ~1.17x: Flirty, tap on the Funny chip, switches to Funny
    const sh = 820, swd = sh * 322 / 700, pk = (0.6 + 0.4 * back(-LEAD, 0.3, u)) * (1 + 0.03 * sm(0, 1.8, u));
    const X0 = CX - swd / 2, Y0 = 380, sc = sh / 700;
    x.save(); x.translate(CX, Y0 + 200); x.scale(pk, pk); x.translate(-CX, -(Y0 + 200));
    x.shadowColor = LIME; x.shadowBlur = 40; x.fillStyle = "#000"; rr(x, X0 - 14, Y0 - 14, swd + 28, sh + 28, 34); x.fill(); x.shadowBlur = 0;
    x.save(); rr(x, X0, Y0, swd, sh, 24); x.clip();
    if (FLIRTY_IMG.naturalWidth) x.drawImage(FLIRTY_IMG, X0, Y0, swd, sh);
    const m = sm(SWt - 0.05, SWt + 0.12, u);
    if (m > 0 && FUNNY_IMG.naturalWidth) { x.globalAlpha = m; x.drawImage(FUNNY_IMG, X0, Y0, swd, sh); x.globalAlpha = 1; }
    x.restore();
    // tap ripple on the Funny chip (crop coords ~143,102)
    const tx = X0 + 143 * sc, ty = Y0 + 102 * sc;
    if (u > TA - 0.05) { const p = cl((u - TA + 0.05) / 0.45); x.save(); x.strokeStyle = LIME; x.lineWidth = 8 * (1 - p) + 2; x.globalAlpha = 1 - p; x.beginPath(); x.arc(tx, ty, 20 + 70 * p, 0, TAU); x.stroke(); x.fillStyle = LIME; x.globalAlpha = 0.6 * (1 - p); x.beginPath(); x.arc(tx, ty, 22, 0, TAU); x.fill(); x.restore(); }
    x.restore();
    sign("SAMPLE", 830, 1180, 30, VIOLET, 0.2, u, null, 200);
  }
  if (id === "s7") {
    radio(t, 700, 0, 2, 0.5);
    x.fillStyle = "rgba(11,8,20,0.55)"; x.fillRect(0, 0, 1080, 1920);
    sign("PICK A VIBE", CX, 640, 130, ORANGE, -LEAD, u, at("s7", "vibe"));
    sign("NOT A MAYBE", CX, 840, 130, ORANGE, at("s7", "not") - 0.1, u, at("s7", "maybe"));
  }
  x.restore();
}

// s8 brand card (same as reels 1-8): wittly wordmark, FOLLOW / @WITTLYCHAT, APP COMING SOON. Text only.
function cta(u) {
  x.fillStyle = BG; x.fillRect(0, 0, 1080, 1920);
  const [c1 = "FOLLOW", c2 = "@WITTLYCHAT"] = BRAND.cta || [];
  const k0 = back(0, 0.35, u);
  const br = 1 + 0.02 * Math.sin(u * 3); x.save(); x.translate(CX, 800); x.scale(br, br); x.translate(-CX, -800);
  x.save(); x.translate(CX, 520); x.scale(k0, k0); txt("wittly", 0, 0, 130, LIME, 2000); x.restore();
  const k1 = sm(0.1, 0.35, u), k2 = sm(0.25, 0.5, u);
  x.save(); x.globalAlpha = k1; txt(c1, CX, 740 + (1 - k1) * 30, 120, "#fff", 2000); x.restore();
  x.save(); x.globalAlpha = k2; x.font = FONT(110); const w = Math.min(880, x.measureText(c2).width + 60);
  x.fillStyle = LIME; rr(x, CX - w / 2, 800 + (1 - k2) * 30, w, 160, 40); x.fill();
  txt(c2, CX, 884 + (1 - k2) * 30, 110, BG2, w - 60); x.restore();
  if (BRAND.sub) { const k3 = sm(0.4, 0.7, u); x.save(); x.globalAlpha = k3; x.font = FONT(44); const sw = x.measureText(BRAND.sub).width + 70;
    x.fillStyle = VIOLET; rr(x, CX - sw / 2, 1020, sw, 80, 40); x.fill(); txt(BRAND.sub, CX, 1062, 44, BG2, 2000); x.restore(); }
  x.restore();
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["wittly-radio"] = shotReady.then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
