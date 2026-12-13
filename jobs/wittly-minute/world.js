// wittly-minute (Wittly reel 4: your boss texts "got a minute?" Friday 9:40pm; Confident reply 1 from the real app).
// STYLE: CORKBOARD - a cork pinboard, sticky notes and index cards pinned on it, red string, rubber stamps
// (X / check), a pinned polaroid of the real app screen. Different from reel 1 (chat UI), 2 (kinetic), 3 (comic).
// Same voice (af_heart 1.3) and brand card as reels 1-3. Time only from hf-seek.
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

const CORK = "#b98a55", INK = "#1d1626", BG = "#120d22";
const LIME = "#c8ff3d", VIOLET = "#a78bfa", MINT = "#5ce6a8", PINK = "#ff8fc4", RED = "#e8394a", ORANGE = "#ff8a1f", YELLOW = "#ffe066", PAPER = "#fffaf0";
const CX = 480, TAU = Math.PI * 2;
const FONT = (px, w = 900) => `${w} ${px}px Inter, "Helvetica Neue", Arial, sans-serif`;
const HAND = (px) => `700 ${px}px "Marker Felt", "Comic Sans MS", "Chalkboard SE", Inter, sans-serif`;
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const SPECK = Array.from({ length: 900 }, () => [rnd() * 1080, rnd() * 1920, 1 + rnd() * 3.5, rnd()]);
const HOLES = Array.from({ length: 26 }, () => [rnd() * 1080, rnd() * 1920]);
const pop = (T, u) => back(T - 0.05, T + 0.25, u);

const SHOT = new Image(); SHOT.src = "assets/boss.png";
const shotReady = new Promise((res) => { if (SHOT.complete && SHOT.naturalWidth) res(); else { SHOT.onload = res; SHOT.onerror = res; } });

function cork() {
  x.fillStyle = CORK; x.fillRect(0, 0, 1080, 1920);
  SPECK.forEach(([X, Y, r, p]) => { x.fillStyle = p > 0.55 ? "rgba(90,55,20,0.35)" : p > 0.25 ? "rgba(240,200,140,0.35)" : "rgba(60,35,10,0.5)"; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); });
  HOLES.forEach(([X, Y]) => { x.fillStyle = "rgba(40,22,5,0.45)"; x.beginPath(); x.arc(X, Y, 3, 0, TAU); x.fill(); });
  // wooden frame
  x.fillStyle = "#6b4423"; x.fillRect(0, 0, 1080, 40); x.fillRect(0, 1880, 1080, 40); x.fillRect(0, 0, 40, 1920); x.fillRect(1040, 0, 40, 1920);
  const v = x.createRadialGradient(540, 800, 450, 540, 800, 1250); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(30,15,0,0.45)");
  x.fillStyle = v; x.fillRect(0, 0, 1080, 1920);
}
const rr = (X, Y, w, h, r) => { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); };
function pin(X, Y, color = RED) {
  x.fillStyle = "rgba(0,0,0,0.3)"; x.beginPath(); x.arc(X + 6, Y + 8, 15, 0, TAU); x.fill();
  const g = x.createRadialGradient(X - 5, Y - 5, 2, X, Y, 16); g.addColorStop(0, "#fff"); g.addColorStop(0.35, color); g.addColorStop(1, "#5a0d14");
  x.fillStyle = g; x.beginPath(); x.arc(X, Y, 16, 0, TAU); x.fill();
}
// a pinned note centred at X,Y, size w*h, popping with k, tilt in degrees; body(w,h) draws inside (origin top-left)
function note(X, Y, w, h, k, tilt, color, body, pinColor = RED) {
  if (k <= 0.01) return;
  x.save(); x.translate(X, Y); x.rotate((tilt * Math.PI) / 180); x.scale(k, k); x.globalAlpha *= cl(k * 3);
  x.shadowColor = "rgba(30,15,0,0.45)"; x.shadowOffsetX = 8; x.shadowOffsetY = 14; x.shadowBlur = 16;
  x.fillStyle = color; x.fillRect(-w / 2, -h / 2, w, h);
  x.shadowColor = "rgba(0,0,0,0)"; x.shadowOffsetX = 0; x.shadowOffsetY = 0; x.shadowBlur = 0;
  // curled corner shade
  const g = x.createLinearGradient(w / 2 - 70, h / 2 - 70, w / 2, h / 2); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,0.12)");
  x.fillStyle = g; x.fillRect(-w / 2, -h / 2, w, h);
  x.save(); x.translate(-w / 2, -h / 2); body && body(w, h); x.restore();
  pin(0, -h / 2 + 8, pinColor);
  x.restore();
}
function txt(s, X, Y, px, color = INK, font = FONT, maxW = 2000, align = "center") {
  x.save(); x.font = font(px); const w = x.measureText(s).width; const sc = w > maxW ? maxW / w : 1;
  x.translate(X, Y); x.scale(sc, sc); x.fillStyle = color; x.textAlign = align; x.textBaseline = "middle"; x.fillText(s, 0, 0); x.restore();
}
// sticky with one or two lines of text
function sticky(lines, X, Y, w, h, T, u, tilt, color, px, fg = INK, font = FONT, pinColor = RED) {
  note(X, Y, w, h, pop(T, u), tilt, color, (W2, H2) => {
    const n = lines.length; lines.forEach((l, i) => txt(l, W2 / 2, H2 / 2 + 14 + (i - (n - 1) / 2) * px * 1.08, px, fg, font, W2 - 50));
  }, pinColor);
}
function stamp(kind, X, Y, R, T, u) {
  const k = sm(T, T + 0.12, u); if (k <= 0.01) return; const s = 1.6 - 0.6 * k;
  x.save(); x.translate(X, Y); x.rotate(-0.2); x.scale(s, s); x.globalAlpha = 0.88 * k;
  const c = kind === "x" ? RED : "#1fae5b";
  x.strokeStyle = c; x.lineWidth = 12; x.beginPath(); x.arc(0, 0, R, 0, TAU); x.stroke();
  x.lineWidth = 22; x.lineCap = "round"; x.beginPath();
  if (kind === "x") { x.moveTo(-R * 0.45, -R * 0.45); x.lineTo(R * 0.45, R * 0.45); x.moveTo(R * 0.45, -R * 0.45); x.lineTo(-R * 0.45, R * 0.45); }
  else { x.moveTo(-R * 0.45, 0); x.lineTo(-R * 0.1, R * 0.38); x.lineTo(R * 0.5, -R * 0.4); }
  x.stroke(); x.restore();
}
function string(a, b, k) {
  if (k <= 0.01) return; const mx = (a[0] + b[0]) / 2, my = Math.max(a[1], b[1]) + 60;
  x.save(); x.strokeStyle = RED; x.lineWidth = 5; x.setLineDash([2000 * k, 2000]); x.beginPath(); x.moveTo(a[0], a[1]); x.quadraticCurveTo(mx, my, b[0], b[1]); x.stroke(); x.restore();
}
// word-wrapped text revealed word by word (times[i] = when word i appears)
function typed(words, times, u, X, Y, maxW, px, color) {
  x.font = FONT(px, 800); x.textAlign = "left"; x.textBaseline = "top"; let cx = X, cy = Y;
  const sp = x.measureText(" ").width;
  words.forEach((w, i) => {
    const ww = x.measureText(w).width; if (cx + ww > X + maxW) { cx = X; cy += px * 1.25; }
    const a = sm(times[i] - 0.05, times[i] + 0.08, u); if (a > 0) { x.globalAlpha = a; x.fillStyle = color; x.fillText(w, cx, cy); x.globalAlpha = 1; }
    cx += ww + sp;
  });
}
// a simple text-bubble card (the incoming message)
function phoneCard(w, h, msgK, from = "Boss", msg = "got a minute?") {
  x.fillStyle = BG; rr(28, 60, w - 56, h - 90, 34); x.fill();
  txt(from, w / 2, 110, 38, "#fff", FONT, w - 120);
  txt("Fri 9:40 PM", w / 2, 152, 26, "rgba(255,255,255,0.55)", FONT);
  if (msgK > 0.01) { x.save(); x.globalAlpha = msgK; x.font = FONT(46, 800); const bw = x.measureText(msg).width + 70;
    x.fillStyle = "#3a3250"; rr(60, 210, bw, 92, 40); x.fill(); txt(msg, 60 + bw / 2, 257, 46, "#fff", (p) => FONT(p, 800)); x.restore(); }
}
function doodlePhone(X, Y, sweat, u) {
  x.save(); x.translate(X, Y); x.rotate(Math.sin(u * 40) * 0.05 * sweat);
  x.strokeStyle = INK; x.lineWidth = 9; x.lineJoin = "round"; rr(-70, -120, 140, 240, 24); x.stroke();
  x.beginPath(); x.arc(0, 92, 10, 0, TAU); x.stroke();
  x.fillStyle = "#3aa0ff"; [[95, -80], [120, -10], [-110, -40]].forEach(([a, b], i) => { const d = ((u * 1.6 + i * 0.33) % 1) * 50 * sweat; x.globalAlpha = sweat; x.beginPath(); x.moveTo(a, b - 22 + d); x.quadraticCurveTo(a + 16, b + 6 + d, a, b + 12 + d); x.quadraticCurveTo(a - 16, b + 6 + d, a, b - 22 + d); x.fill(); });
  x.restore();
}
function calendar(w, h, k) {
  txt("WEEKEND", w / 2, 82, 40, RED, FONT);
  ["SAT", "SUN"].forEach((d, i) => {
    const X0 = 40 + i * ((w - 80) / 2) + 10, cw = (w - 80) / 2 - 20;
    x.strokeStyle = INK; x.lineWidth = 5; x.strokeRect(X0, 120, cw, h - 160); txt(d, X0 + cw / 2, 160, 36, INK, FONT);
  });
  // unread badge grows
  const n = Math.max(1, Math.round(1 + 3 * k)); const R = 34 + 8 * k;
  x.fillStyle = RED; x.beginPath(); x.arc(w - 50, 70, R, 0, TAU); x.fill(); txt(String(n), w - 50, 72, 40, "#fff", FONT);
}
function ghost(X, Y, s, u) {
  x.save(); x.translate(X, Y + Math.sin(u * 4) * 10); x.scale(s, s);
  x.fillStyle = "#fff"; x.strokeStyle = INK; x.lineWidth = 7; x.beginPath(); x.moveTo(-60, 60); x.lineTo(-60, -10); x.arc(0, -10, 60, Math.PI, 0); x.lineTo(60, 60);
  for (let i = 0; i < 4; i++) x.quadraticCurveTo(60 - 15 - i * 30, 40, 60 - 30 - i * 30, 60);
  x.closePath(); x.fill(); x.stroke();
  x.fillStyle = INK; x.beginPath(); x.arc(-22, -10, 9, 0, TAU); x.arc(22, -10, 9, 0, TAU); x.fill(); x.restore();
}

const REPLY = "Off for the night. First thing Monday works, or send me the topic and I will be ready.".split(" ");

function frame(t) {
  const { id, u } = sceneOf(t);
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, 1080, 1920);
  if (id === "s8") return cta(u);
  cork();
  x.save(); const z = 1 + 0.018 * Math.max(0, u); x.translate(CX, 760); x.scale(z, z); x.translate(-CX, -760);

  if (id === "s1") {
    const NI = at("s1", "nine"), BO = at("s1", "boss"), MI = at("s1", "minute");
    string([760, 250], [330, 318], sm(NI, NI + 0.4, u));
    sticky(["FRI", "9:40 PM"], 760, 360, 300, 240, Math.min(NI, 0.1), u, 6, YELLOW, 66, INK, HAND);
    note(330, 520, 460, 420, pop(-LEAD, u), -4, PAPER, (w, h) => phoneCard(w, h, sm(-LEAD + 0.1, 0.2, u)), "#2f6fe0");
    sticky(["YOUR BOSS:"], CX, 860, 620, 140, -LEAD + 0.05, u, -2, PINK, 84);
    const f = 1 + 0.12 * Math.exp(-Math.pow((u - MI - 0.12) / 0.12, 2));
    x.save(); x.translate(CX, 1030); x.scale(f, f); x.translate(-CX, -1030);
    sticky(["“GOT A MINUTE?”"], CX, 1030, 760, 170, -LEAD + 0.15, u, 2, LIME, 96); x.restore();
    void BO;
  }
  if (id === "s2") {
    const PA = at("s2", "panic"), CA = at("s2", "call"), SW = at("s2", "sweat");
    sticky(["DON'T"], CX, 300, 360, 120, -LEAD, u, -3, RED, 80, "#fff");
    note(CX, 640, 520, 480, pop(-LEAD + 0.05, u), 3, PAPER, (w, h) => { doodlePhone(w / 2, h / 2 + 20, sm(PA - 0.1, PA + 0.2, u), u); txt("CALLING BOSS...", w / 2, h - 50, 36, INK, FONT); });
    sticky(["PANIC-CALL", "BACK"], 300, 1010, 420, 220, CA, u, -4, YELLOW, 66);
    sticky(["IN A SWEAT"], 700, 1060, 380, 140, SW, u, 5, PINK, 58);
    stamp("x", 720, 560, 110, PA + 0.1, u);
  }
  if (id === "s3") {
    const GH = at("s3", "ghost"), WE = at("s3", "weekend");
    sticky(["DON'T GHOST IT"], CX, 300, 720, 140, -LEAD, u, 2, RED, 80, "#fff");
    note(CX, 680, 640, 470, pop(-LEAD + 0.05, u), -2, PAPER, (w, h) => { calendar(w, h, sm(WE - 0.2, WE + 0.6, u)); });
    const gk = pop(GH, u); if (gk > 0.01) { x.save(); x.globalAlpha = cl(gk * 2); ghost(CX, 760, 1.1 * gk, u); x.restore(); }
    sticky(["ALL WEEKEND"], CX, 1050, 560, 140, WE, u, -3, YELLOW, 76);
    stamp("x", 780, 520, 100, WE + 0.2, u);
  }
  if (id === "s4") {
    const TR = at("s4", "try"); const ws = W.s4.words;
    const times = REPLY.map((_, i) => (ws[i + 1] ? ws[i + 1].start : 99));
    sticky(["TRY THIS:"], 300, 300, 400, 130, Math.min(TR, 0.05), u, -3, MINT, 76);
    note(CX, 700, 820, 580, pop(-LEAD + 0.05, u), 1, BG, (w, h) => {
      txt("CONFIDENT · REPLY 1", 60, 70, 36, VIOLET, FONT, 700, "left");
      typed(REPLY, times, u, 60, 125, w - 110, 68, "#fff");
    }, "#7c5cff");
    stamp("ok", 790, 1070, 80, times[REPLY.length - 1] + 0.15, u);
  }
  if (id === "s5") {
    const CA = at("s5", "calm"), CL = at("s5", "clear"), HE = at("s5", "still");
    string([290, 338], [690, 528], sm(CL, CL + 0.3, u)); string([690, 528], [400, 768], sm(HE, HE + 0.3, u));
    sticky(["CALM"], 290, 430, 380, 200, CA, u, -5, MINT, 90);
    sticky(["CLEAR"], 690, 620, 380, 200, CL, u, 4, YELLOW, 90);
    sticky(["STILL", "HELPFUL"], 400, 900, 480, 280, HE, u, -2, VIOLET, 90, INK);
  }
  if (id === "s6") {
    const TH = at("s6", "three"), VI = at("s6", "vibe");
    const ph = 760, pw = ph * (1290 / 2796);
    note(CX, 700, pw + 60, ph + 130, pop(-LEAD, u), -3, PAPER, (w, h) => {
      x.fillStyle = "#000"; x.fillRect(30, 30, pw, ph); if (SHOT.naturalWidth) x.drawImage(SHOT, 30, 30, pw, ph);
      txt("wittly", w / 2, h - 50, 40, INK, HAND);
    }, "#2f6fe0");
    sticky(["WITTLY WRITES 3"], CX, 290, 660, 130, -LEAD, u, 2, LIME, 76);
    sticky(["3 REPLIES"], 200, 820, 300, 170, TH, u, -8, MINT, 58);
    sticky(["YOUR", "VIBE"], 770, 960, 280, 220, VI - 0.1, u, 7, PINK, 64);
  }
  if (id === "s7") {
    const P = at("s7", "pro");
    sticky(["STAY CALM."], CX, 620, 760, 220, -LEAD, u, -3, ORANGE, 120, "#fff");
    sticky(["STAY PRO."], CX, 900, 700, 220, P - 0.1, u, 3, ORANGE, 120, "#fff");
  }
  x.restore();
}

// s8 brand card (same as reels 1-3): wittly wordmark, FOLLOW / @WITTLYCHAT, APP COMING SOON. Text only.
function cta(u) {
  x.fillStyle = BG; x.fillRect(0, 0, 1080, 1920);
  const [c1 = "FOLLOW", c2 = "@WITTLYCHAT"] = BRAND.cta || [];
  const k0 = back(0, 0.35, u);
  const br = 1 + 0.02 * Math.sin(u * 3); x.save(); x.translate(CX, 800); x.scale(br, br); x.translate(-CX, -800);
  x.save(); x.translate(CX, 520); x.scale(k0, k0); txt("wittly", 0, 0, 130, LIME, FONT); x.restore();
  const k1 = sm(0.1, 0.35, u), k2 = sm(0.25, 0.5, u);
  x.save(); x.globalAlpha = k1; txt(c1, CX, 740 + (1 - k1) * 30, 120, "#fff", FONT); x.restore();
  x.save(); x.globalAlpha = k2; x.font = FONT(110); const w = Math.min(880, x.measureText(c2).width + 60);
  x.fillStyle = LIME; rr(CX - w / 2, 800 + (1 - k2) * 30, w, 160, 40); x.fill();
  txt(c2, CX, 884 + (1 - k2) * 30, 110, "#0b0814", FONT, w - 60); x.restore();
  if (BRAND.sub) { const k3 = sm(0.4, 0.7, u); x.save(); x.globalAlpha = k3; x.font = FONT(44); const sw = x.measureText(BRAND.sub).width + 70;
    x.fillStyle = VIOLET; rr(CX - sw / 2, 1020, sw, 80, 40); x.fill(); txt(BRAND.sub, CX, 1062, 44, "#0b0814", FONT); x.restore(); }
  x.restore();
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["wittly-minute-cork"] = shotReady.then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
