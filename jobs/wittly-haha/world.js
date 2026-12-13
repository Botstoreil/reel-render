// wittly-haha (Wittly 02, series A: "she replied 'haha'. that's it.").
// STYLE: KINETIC TYPOGRAPHY - giant words slam in on the spoken word, stacked, on a dark field that
// changes tint per beat (red = wrong, violet/yellow = right). Wittly palette. The app's real Funny replies
// (demo data, "Your replies" screen) at s6. Time only from hf-seek.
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
const flash = (u, T) => Math.max(0, 1 - Math.abs(u - T) / 0.3);
const sceneOf = (t) => { let id = IDS[0]; for (const k of IDS) if (t >= S[k][0]) id = k; return { id, u: t - S[id][0] - LEAD, d: S[id][1] }; };

const cv = document.getElementById("world");
const x = cv.getContext("2d");

const BG = "#0b0814", CARD = "#1b1828";
const INK = "#ffffff", DIM = "#8f88a8";
const LIME = "#c8ff3d", VIOLET = "#a78bfa", CYAN = "#5fd4f0", RED = "#ff4b5c", ORANGE = "#ff7a00", YELLOW = "#ffc93a";
const CX = 500, TAU = Math.PI * 2;
const FONT = (px, w = 900) => `${w} ${px}px Inter, "Helvetica Neue", Arial, sans-serif`;

function rr(X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
function circ(X, Y, r) { x.beginPath(); x.arc(X, Y, r, 0, TAU); }
function fill(path, color) { path(); x.fillStyle = color; x.fill(); }
function glow(path, color, blur = 40, a = 0.5) { x.save(); x.shadowColor = color; x.shadowBlur = blur; x.globalAlpha *= a; fill(path, color); x.restore(); }
function text(txt, X, Y, px, color = INK, w = 900, align = "center") {
  x.save(); x.font = FONT(px, w); x.textAlign = align; x.textBaseline = "middle"; x.fillStyle = color; x.fillText(txt, X, Y); x.restore();
}

// field: dark page with a slow-moving tinted glow (tint per beat)
function page(t, tint) {
  x.fillStyle = BG; x.fillRect(0, 0, 1080, 1920);
  const gx = CX + Math.sin(t * 0.7) * 120, gy = 760 + Math.cos(t * 0.5) * 90;
  const gr = x.createRadialGradient(gx, gy, 60, gx, gy, 1100);
  gr.addColorStop(0, tint); gr.addColorStop(1, "rgba(0,0,0,0)");
  x.fillStyle = gr; x.fillRect(0, 0, 1080, 1920);
}

// SLAM: one kinetic word block. Lands on time T (seconds in line), scale 1.9 -> 1 with overshoot,
// a small tilt, a short shake after it lands. opts: bg (marker colour), fg, px, tilt, maxW
function slam(txt, Y, T, u, opts = {}) {
  const { bg = null, fg = INK, px = 130, tilt = 0, maxW = 840, X = CX } = opts;
  const k = cl((u - (T - 0.08)) / 0.2);
  if (k <= 0) return;
  x.save(); x.font = FONT(px, 900);
  let size = px; const w0 = x.measureText(txt).width; if (w0 > maxW) size = px * maxW / w0;
  x.font = FONT(size, 900);
  const w = x.measureText(txt).width;
  const s = 1 + 0.9 * (1 - back(0, 1, k));
  const sh = Math.max(0, 1 - (u - T) / 0.25) * (u > T ? 1 : 0);
  x.translate(X + Math.sin(u * 70) * 8 * sh, Y + Math.cos(u * 60) * 6 * sh);
  x.rotate(tilt * Math.PI / 180); x.scale(s, s); const A0 = x.globalAlpha; x.globalAlpha = A0 * cl(k * 2.5);
  if (bg) { fill(() => rr(-w / 2 - 34, -size * 0.62, w + 68, size * 1.24, 26), bg); const f = flash(u, T); if (f > 0.02) { x.globalAlpha = A0 * f * 0.45; fill(() => rr(-w / 2 - 34, -size * 0.62, w + 68, size * 1.24, 26), "#fff"); x.globalAlpha = A0 * cl(k * 2.5); } }
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = fg; x.fillText(txt, 0, size * 0.04);
  x.restore();
}
// title pill (the hook, on screen from frame 0)
function pill(txt, Y, color, a, fg = "#fff", px = 58) {
  if (a <= 0.01) return;
  x.save(); x.font = FONT(px, 900); const w = x.measureText(txt).width + 70, h = px * 1.6;
  x.globalAlpha = cl(a * 2); x.translate(CX, Y); const s = back(0, 1, a); x.scale(s, s);
  fill(() => rr(-w / 2, -h / 2, w, h, h / 2), color);
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = fg; x.fillText(txt, 0, 3); x.restore();
}
function badge(kind, X, Y, r, a, color) {
  if (a <= 0.01) return;
  x.save(); x.translate(X, Y); const s = back(0, 1, a); x.scale(s, s); x.globalAlpha = cl(a * 2);
  glow(() => circ(0, 0, r), color, 30, 0.6); fill(() => circ(0, 0, r), color);
  x.strokeStyle = "#fff"; x.lineWidth = r * 0.22; x.lineCap = "round"; x.lineJoin = "round"; x.beginPath();
  if (kind === "x") { const q = r * 0.38; x.moveTo(-q, -q); x.lineTo(q, q); x.moveTo(q, -q); x.lineTo(-q, q); }
  else { x.moveTo(-r * 0.42, 0); x.lineTo(-r * 0.12, r * 0.3); x.lineTo(r * 0.45, -r * 0.32); }
  x.stroke(); x.restore();
}
// small label like the app's "FUNNY - REPLY 1" (yellow = the app's Funny vibe)
function label(txt, Y, a, color = YELLOW) {
  if (a <= 0.01) return;
  x.save(); x.globalAlpha = cl(a * 2);
  fill(() => { x.beginPath(); x.rect(110, Y - 30, 12, 60); }, color);
  text(txt, 150, Y, 44, color, 900, "left"); x.restore();
}
// heartbeat line that flattens (the chat dies)
function pulseLine(Y, u, dieT, color) {
  x.save(); x.strokeStyle = color; x.lineWidth = 9; x.lineJoin = "round"; x.lineCap = "round";
  glow(() => { x.beginPath(); x.rect(0, 0, 0, 0); }, color, 0, 0);
  x.shadowColor = color; x.shadowBlur = 24;
  const dead = sm(dieT - 0.15, dieT + 0.1, u), head = 120 + ((u * 900) % 840);
  x.beginPath();
  for (let X = 120; X <= 920; X += 6) {
    const ph = (X - head + 840) % 840;
    let y = 0;
    if (ph > 760 && ph < 830) { const q = (ph - 760) / 70; y = Math.sin(q * TAU) * 110 * (q < 0.5 ? 1 : 0.6); }
    y *= (1 - dead);
    X === 120 ? x.moveTo(X, Y - y) : x.lineTo(X, Y - y);
  }
  x.stroke(); x.restore();
}
function frameAround(X, Y, w, h, a) { // a gold picture frame drawn on the word
  if (a <= 0.01) return;
  x.save(); x.globalAlpha = cl(a * 2); const s = 0.8 + 0.2 * back(0, 1, a);
  x.translate(X, Y); x.scale(s, s); x.rotate(-0.03);
  x.strokeStyle = "#d9a441"; x.lineWidth = 26; x.strokeRect(-w / 2, -h / 2, w, h);
  x.strokeStyle = "#f6d27a"; x.lineWidth = 6; x.strokeRect(-w / 2 + 16, -h / 2 + 16, w - 32, h - 32);
  x.restore();
}

const SHOT = new Image(); SHOT.src = "assets/dry.png";
const shotReady = new Promise((res) => { if (SHOT.complete && SHOT.naturalWidth) res(); else { SHOT.onload = res; SHOT.onerror = res; } });

function frame(t) {
  const { id, u } = sceneOf(t);
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, 1080, 1920);
  const wrong = id === "s1" || id === "s2" || id === "s3";
  page(t, wrong ? "rgba(255,75,92,0.20)" : id === "s7" ? "rgba(255,122,0,0.18)" : id === "s8" ? "rgba(200,255,61,0.14)" : "rgba(167,139,250,0.24)");
  if (id === "s8") return cta(u);
  // slow push on the whole stack so no beat sits still
  x.save(); const z = 1 + 0.018 * Math.max(0, u); x.translate(CX, 760); x.scale(z, z); x.translate(-CX, -760);

  if (id === "s1") {
    const HA = at("s1", "haha"), TH = at("s1", "that's");
    pill("WHEN SHE SAYS “haha”", 330, RED, sm(-LEAD, 0.2, u));
    slam("YOU:", 465, at("s1", "you"), u, { px: 70, fg: DIM });
    slam("TRIED HER", 560, at("s1", "tried"), u, { px: 120, tilt: -2 });
    slam("RAMEN PICK", 685, at("s1", "ramen"), u, { px: 120, fg: CYAN, tilt: 1 });
    slam("SHE:", 805, at("s1", "she", 2), u, { px: 70, fg: DIM });
    slam("“haha”", 935, HA, u, { px: 170, bg: RED, tilt: -3 });
    slam("THAT'S IT.", 1110, TH, u, { px: 100, fg: RED, tilt: 2 });
  }
  if (id === "s2") {
    const D = at("s2", "don't"), SE = at("s2", "send"), HA = at("s2", "haha"), B = at("s2", "back");
    slam("DON'T", 440, D, u, { px: 200, fg: RED, tilt: -2 });
    slam("SEND", 640, SE, u, { px: 170 });
    slam("“haha”", 840, HA, u, { px: 170, bg: RED, tilt: 2 });
    slam("BACK.", 1040, B, u, { px: 170 });
    badge("x", 830, 780, 60, sm(HA + 0.1, HA + 0.35, u), RED);
  }
  if (id === "s3") {
    const TW = at("s3", "two"), C = at("s3", "chat"), DE = at("s3", "dead");
    slam("“haha”", 420, -0.2, u, { px: 110, bg: CYAN, fg: BG, tilt: -4, X: 360 });
    slam("“haha”", 560, TW + 0.05, u, { px: 110, bg: RED, tilt: 3, X: 640 });
    pulseLine(800, u, DE, RED);
    slam("CHAT:", 930, C, u, { px: 110, fg: DIM });
    slam("DEAD.", 1085, DE, u, { px: 150, bg: RED, tilt: -5 });
  }
  if (id === "s4") {
    const P = at("s4", "play"), WH = at("s4", "whole"), HA = at("s4", "haha"), FR = at("s4", "frame");
    slam("PLAY WITH IT", 340, P, u, { px: 110, bg: VIOLET, fg: BG, tilt: -2 });
    label("FUNNY · REPLY 1", 520, sm(WH - 0.3, WH, u));
    slam("A WHOLE", 630, WH, u, { px: 120 });
    slam("“haha”.", 840, HA, u, { px: 170, fg: YELLOW });
    frameAround(CX, 840, 680, 240, sm(FR - 0.05, FR + 0.25, u));
    slam("I WILL FRAME IT.", 1060, FR, u, { px: 100, tilt: 1 });
  }
  if (id === "s5") {
    const O = at("s5", "or"), BA = at("s5", "ball"), R = at("s5", "rate"), TE = at("s5", "ten"), PI = at("s5", "picking"), NX = at("s5", "next");
    // header leaves when the reply starts
    x.save(); x.globalAlpha = 1 - sm(R - 0.1, R + 0.2, u);
    slam("OR HAND HER", 420, O, u, { px: 120 });
    slam("THE BALL", 590, BA, u, { px: 150, bg: LIME, fg: BG, tilt: 2 });
    x.restore();
    label("FUNNY · REPLY 3", 340, sm(R - 0.1, R + 0.2, u));
    slam("RATE IT", 500, R + 0.05, u, { px: 140 });
    slam("OUT OF 10", 660, TE - 0.15, u, { px: 150, fg: YELLOW, tilt: -2 });
    slam("OR I AM PICKING", 850, PI, u, { px: 100 });
    slam("THE NEXT PLACE.", 990, NX, u, { px: 100, bg: VIOLET, fg: BG, tilt: 1 });
    badge("v", 840, 1130, 56, sm(NX + 0.2, NX + 0.45, u), "#2bd47a");
  }
  if (id === "s6") {
    const TH = at("s6", "three"), V = at("s6", "vibe");
    const k = sm(-LEAD, 0.3, u), h = 700 + 30 * u, w = h * (1290 / 2796), X = CX - w / 2, Y = 480 - (h - 700) * 0.3;
    x.save(); x.globalAlpha = k; x.translate(0, (1 - k) * 140);
    glow(() => rr(X - 14, Y - 14, w + 28, h + 28, 60), YELLOW, 60, 0.35);
    fill(() => rr(X - 14, Y - 14, w + 28, h + 28, 60), "#000");
    x.save(); rr(X, Y, w, h, 48); x.clip(); if (SHOT.naturalWidth) x.drawImage(SHOT, X, Y, w, h); x.restore();
    x.restore();
    slam("WITTLY WRITES", 330, at("s6", "wittly"), u, { px: 100 });
    slam("3 REPLIES", 870, TH, u, { px: 110, bg: LIME, fg: BG, tilt: -3, X: 350 });
    slam("6 VIBES", 1060, V, u, { px: 110, bg: YELLOW, fg: BG, tilt: 3, X: 680 });
  }
  if (id === "s7") {
    const D = at("s7", "don't"), G = at("s7", "give");
    slam("DON'T MIRROR", 640, D, u, { px: 120, bg: ORANGE, tilt: -2 });
    slam("GIVE HER MORE", 860, G, u, { px: 120, bg: ORANGE, tilt: 2 });
  }
  x.restore();
}

// s8 brand card: wittly wordmark, FOLLOW / @WITTLYCHAT, APP COMING SOON. Text only.
function cta(u) {
  const [c1 = "FOLLOW", c2 = "@WITTLYCHAT"] = BRAND.cta || [];
  const k0 = back(0, 0.35, u);
  const br = 1 + 0.02 * Math.sin(u * 3); x.translate(CX, 800); x.scale(br, br); x.translate(-CX, -800);
  x.save(); x.translate(CX, 520); x.scale(k0, k0); text("wittly", 0, 0, 130, LIME, 900); x.restore();
  const k1 = sm(0.1, 0.35, u), k2 = sm(0.25, 0.5, u);
  x.save(); x.globalAlpha = k1; text(c1, CX, 740 + (1 - k1) * 30, 120, INK, 900); x.restore();
  x.save(); x.globalAlpha = k2; x.font = FONT(110, 900); const w = Math.min(880, x.measureText(c2).width + 60);
  glow(() => rr(CX - w / 2, 800 + (1 - k2) * 30, w, 160, 40), LIME, 50, 0.4);
  fill(() => rr(CX - w / 2, 800 + (1 - k2) * 30, w, 160, 40), LIME);
  const px = Math.min(110, ((w - 60) / x.measureText(c2).width) * 110);
  text(c2, CX, 884 + (1 - k2) * 30, px, "#0b0814", 900); x.restore();
  if (BRAND.sub) pill(BRAND.sub, 1060, VIOLET, sm(0.4, 0.7, u), "#0b0814", 44);
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["wittly-haha-kinetic"] = shotReady.then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
