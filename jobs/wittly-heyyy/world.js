// wittly-heyyy (Wittly 01, series A: "he ghosted a week, now texts heyyy").
// STYLE: CHAT UI - Wittly palette (near-black purple, lime accent, violet vibe), a generic chat thread
// (no messenger logos), the app's real reply cards and the real "Your replies" screen (demo data).
// Time only from hf-seek.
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
const lerp = (a, b, k) => a + (b - a) * k;
const sceneOf = (t) => { let id = IDS[0]; for (const k of IDS) if (t >= S[k][0]) id = k; return { id, u: t - S[id][0] - LEAD, d: S[id][1] }; };

const cv = document.getElementById("world");
const x = cv.getContext("2d");

// ===================== STYLE KIT: CHAT UI (Wittly palette) =====================
const BG = "#0b0814", PANEL = "#15121f", CARD = "#1b1828", LINE = "#2c2740";
const INK = "#ffffff", DIM = "#8f88a8";
const LIME = "#c8ff3d", VIOLET = "#a78bfa", CYAN = "#5fd4f0", PINK = "#ff7ab8", RED = "#ff4b5c", ORANGE = "#ff7a00", YELLOW = "#ffd84d";
const CX = 500, TAU = Math.PI * 2;
const FONT = (px, w = 800) => `${w} ${px}px Inter, "Helvetica Neue", Arial, sans-serif`;

function rr(X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
function circ(X, Y, r) { x.beginPath(); x.arc(X, Y, r, 0, TAU); }
function fill(path, color) { path(); x.fillStyle = color; x.fill(); }
function glow(path, color, blur = 40, a = 0.5) { x.save(); x.shadowColor = color; x.shadowBlur = blur; x.globalAlpha *= a; fill(path, color); x.restore(); }
function text(txt, X, Y, px, color = INK, w = 800, align = "center") {
  x.save(); x.font = FONT(px, w); x.textAlign = align; x.textBaseline = "middle"; x.fillStyle = color; x.fillText(txt, X, Y); x.restore();
}
function wrap(txt, maxW, px, w = 800) {
  x.save(); x.font = FONT(px, w);
  const out = []; let cur = "";
  for (const word of txt.split(" ")) { const t = cur ? cur + " " + word : word; if (x.measureText(t).width > maxW && cur) { out.push(cur); cur = word; } else cur = t; }
  if (cur) out.push(cur); x.restore(); return out;
}
function page(t) {
  x.fillStyle = BG; x.fillRect(0, 0, 1080, 1920);
  const gr = x.createRadialGradient(CX, 300 + Math.sin(t * 0.6) * 40, 80, CX, 400, 1200);
  gr.addColorStop(0, "rgba(120,80,220,0.22)"); gr.addColorStop(1, "rgba(0,0,0,0)");
  x.fillStyle = gr; x.fillRect(0, 0, 1080, 1920);
}
// headline: word by word pop; last line on a coloured marker
function headline(lines, color, cy, u, flashK = 0, maxPx = 104) {
  x.save(); x.textAlign = "left"; x.textBaseline = "middle";
  const sizes = lines.map((L) => { x.font = FONT(100, 900); return Math.min(maxPx, (820 / x.measureText(L).width) * 100); });
  const tot = sizes.reduce((s, p) => s + p * 1.2, 0);
  let y = cy - tot / 2, wi = 0;
  lines.forEach((L, li) => {
    const px = sizes[li]; x.font = FONT(px, 900);
    const Y = y + px * 0.6, full = x.measureText(L).width, X0 = CX - full / 2;
    const accent = li === lines.length - 1;
    if (accent) {
      const k = sm(0.1, 0.4, u);
      x.save(); rr(X0 - 18, Y - px * 0.56, (full + 36) * k, px * 1.12, 20); x.fillStyle = color; x.globalAlpha = 0.95; x.fill();
      if (flashK > 0.02) { x.globalAlpha = flashK * 0.4; x.fillStyle = "#fff"; x.fill(); }
      x.restore();
    }
    const parts = L.split(" "), sp = x.measureText(" ").width;
    let X = X0;
    parts.forEach((p) => {
      const tt = wi * 0.05 - 0.05, o = sm(tt, tt + 0.14, u), dy = (1 - back(tt, tt + 0.28, u)) * 36;
      x.save(); x.globalAlpha = o; x.font = FONT(px, 900); x.fillStyle = accent && color !== LIME ? "#fff" : accent ? "#0b0814" : INK; x.fillText(p, X, Y + dy); x.restore();
      X += x.measureText(p).width + sp; wi++;
    });
    y += px * 1.2;
  });
  x.restore();
}
function chip(txt, X, Y, bg, fg, a, px = 40) {
  if (a <= 0.01) return;
  x.save(); x.font = FONT(px, 900); const w = x.measureText(txt).width + px * 1.3, h = px * 1.7;
  const s = back(0, 1, a); x.translate(X, Y); x.scale(s, s); x.globalAlpha = cl(a * 2);
  fill(() => rr(-w / 2, -h / 2, w, h, h / 2), bg);
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = fg; x.fillText(txt, 0, 3);
  x.restore();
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
// chat bubble: side "in" (left, cyan) or "out" (right); a = appear 0..1
function bubble(txt, side, Y, a, color, fg = "#0b0814", px = 48) {
  if (a <= 0.01) return 0;
  const lines = wrap(txt, 560, px, 700), lh = px * 1.25;
  x.save(); x.font = FONT(px, 700);
  const w = Math.max(...lines.map((l) => x.measureText(l).width)) + 64, h = lines.length * lh + 44;
  const X = side === "in" ? 130 : 900 - w;
  const s = back(0, 1, a), ox = side === "in" ? X : X + w;
  x.translate(ox, Y + h); x.scale(s, s); x.translate(-ox, -(Y + h)); x.globalAlpha = cl(a * 2);
  fill(() => rr(X, Y, w, h, 36), color);
  x.textAlign = "left"; x.textBaseline = "middle"; x.fillStyle = fg;
  lines.forEach((l, i) => x.fillText(l, X + 32, Y + 22 + lh * (i + 0.5)));
  x.restore();
  return h;
}
function thread(u, a = 1) { // the chat panel + header with a fictional contact
  x.save(); x.globalAlpha *= a;
  fill(() => rr(80, 560, 840, 660, 48), PANEL);
  x.strokeStyle = LINE; x.lineWidth = 3; rr(80, 560, 840, 660, 48); x.stroke();
  fill(() => circ(160, 630, 38), "#3a2f63"); text("J", 160, 632, 40, VIOLET, 900);
  text("Jordan", 222, 620, 40, INK, 800, "left"); text("last seen 7 days ago", 222, 662, 28, DIM, 600, "left");
  x.strokeStyle = LINE; x.beginPath(); x.moveTo(80, 705); x.lineTo(920, 705); x.stroke();
  x.restore();
}
function typing(X, Y, u, a) {
  if (a <= 0.01) return;
  x.save(); x.globalAlpha *= a; fill(() => rr(X, Y, 150, 80, 40), "#2a2540");
  for (let i = 0; i < 3; i++) fill(() => circ(X + 42 + i * 33, Y + 40 + Math.sin(u * 9 - i) * 6, 10), DIM);
  x.restore();
}
// app reply card (as in the real "Your replies" screen)
function replyCard(label, txt, Y, a, accent, copyK = 0, dx = 0) {
  if (a <= 0.01) return;
  const lines = wrap(txt, 680, 50, 800), h = 130 + lines.length * 64 + 120;
  const tt = window.__hfT || 0;
  x.save(); x.globalAlpha *= cl(a * 1.5); x.translate((1 - a) * 160 + dx, Math.sin(tt * 1.6) * 10);
  const zs = 1 + 0.025 * Math.sin(tt * 0.9); x.translate(500, Y + 200); x.scale(zs, zs); x.translate(-500, -(Y + 200));
  glow(() => rr(90, Y, 820, h, 44), accent, 50, 0.25);
  fill(() => rr(90, Y, 820, h, 44), CARD);
  x.save(); rr(90, Y, 820, h, 44); x.clip(); fill(() => { x.beginPath(); x.rect(90, Y, 14, h); }, accent); x.restore();
  text(label, 140, Y + 64, 30, accent, 900, "left");
  lines.forEach((l, i) => text(l, 140, Y + 130 + i * 64, 50, INK, 800, "left"));
  const by = Y + 130 + lines.length * 64 + 20, press = 1 - 0.06 * Math.sin(Math.PI * cl(copyK * 2));
  x.save(); x.translate(140 + 260, by + 40); x.scale(press, press);
  fill(() => rr(-260, -40, 520, 80, 40), copyK > 0.5 ? LIME : accent);
  text(copyK > 0.5 ? "Copied" : "Copy", 0, 2, 38, "#0b0814", 900);
  x.restore();
  x.restore();
}
const SHOT = new Image(); SHOT.src = "assets/ghost.png";
const shotReady = new Promise((res) => { if (SHOT.complete && SHOT.naturalWidth) res(); else { SHOT.onload = res; SHOT.onerror = res; } });

// ===================== scenes =====================
function frame(t) {
  const { id, u } = sceneOf(t);
  window.__hfT = t;
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, 1080, 1920);
  page(t);
  if (id === "s8") return cta(u);
  const H = 380;

  if (id === "s1" || id === "s2" || id === "s3") {
    const a = id === "s1" ? sm(-LEAD, 0.25, u) : 1;
    x.save(); x.translate(0, (1 - a) * 120); thread(u, a); x.restore();
    // the gap: a week of silence
    let NOW, TX;
    if (id === "s1") { NOW = at("s1", "now"); TX = at("s1", "texts"); }
    const gapA = id === "s1" ? sm(at("s1", "week") - 0.2, at("s1", "week") + 0.1, u) : 1;
    let strike = 0;
    if (id === "s3") strike = sm(at("s3", "never") - 0.1, at("s3", "never") + 0.25, u);
    if (gapA > 0.01) {
      x.save(); x.globalAlpha = gapA * (1 - strike * 0.6);
      text("— 7 DAYS LATER —", CX + 20, 750, 30, DIM, 800);
      x.restore();
    }
    if (id === "s1") {
      typing(130, 800, u, sm(NOW - 0.6, NOW - 0.4, u) * (1 - sm(NOW - 0.05, NOW + 0.05, u)));
      bubble("heyyy", "in", 800, sm(NOW - 0.05, NOW + 0.25, u), CYAN);
      bubble("sorry been so busy lately", "in", 900, sm(TX - 0.05, TX + 0.25, u), CYAN);
    } else {
      bubble("heyyy", "in", 800, 1, CYAN);
      bubble("sorry been so busy lately", "in", 900, 1, CYAN);
    }
    if (id === "s2") {
      const J = at("s2", "jump"), G = at("s2", "god");
      bubble("omg hi!!!", "out", 1050, sm(J - 0.1, J + 0.2, u), RED, "#fff");
      badge("x", 860, 1040, 46, sm(G - 0.05, G + 0.25, u), RED);
    }
    if (id === "s3") {
      const k = 1 - 0.5 * strike;
      x.save(); x.globalAlpha = k; bubble("omg hi!!!", "out", 1050, 1, RED, "#fff"); x.restore();
      // strike through the "7 days" marker: the week gets erased
      x.save(); x.strokeStyle = RED; x.lineWidth = 8; x.lineCap = "round"; x.beginPath(); x.moveTo(290, 750); x.lineTo(290 + 460 * strike, 750); x.stroke(); x.restore();
    }
    if (id === "s1") headline(["HE GHOSTED A WEEK.", "NOW: “heyyy”"], RED, H, u, flash(u, NOW));
    if (id === "s2") headline(["DON'T JUMP BACK", "“OMG HI!!”"], RED, H, u, flash(u, at("s2", "god")));
    if (id === "s3") headline(["LIKE THE WEEK", "NEVER HAPPENED"], RED, H, u, flash(u, at("s3", "never")));
  }

  if (id === "s4") {
    const T = at("s4", "try"), N = at("s4", "notice");
    bubble("heyyy", "in", 560, sm(-0.3, 0, u) * 0.9, CYAN, "#0b0814", 40);
    replyCard("CONFIDENT · REPLY 1", "Busy looks good on you. Took you a week to notice I was missing though.", 690, sm(T - 0.1, T + 0.3, u), VIOLET, sm(N + 0.6, N + 0.8, u));
    headline(["TRY THIS:", "STAY CONFIDENT"], VIOLET, H, u, flash(u, T));
  }
  if (id === "s5") {
    const L = at("s5", "light"), F = at("s5", "filed");
    bubble("heyyy", "in", 560, 0.9, CYAN, "#0b0814", 40);
    replyCard("CONFIDENT · REPLY 1", "Busy looks good on you. Took you a week to notice I was missing though.", 690, 1 - sm(-0.1, 0.25, u), VIOLET, 1);
    replyCard("CONFIDENT · REPLY 2", "Hey stranger. I almost filed a missing person report.", 690, sm(0.05, 0.4, u), VIOLET, sm(F + 0.7, F + 0.9, u));
    headline(["OR KEEP IT", "LIGHT"], LIME, H, u, flash(u, L));
  }
  if (id === "s6") {
    const TH = at("s6", "three"), V = at("s6", "vibe");
    // the real app screen (demo data) in a rounded phone frame, slow push
    const k = sm(-LEAD, 0.3, u), z = 1 + 0.04 * u;
    const h = 640 * z, w = h * (1290 / 2796), X = CX - w / 2, Y = 540 - (h - 640) * 0.3;
    x.save(); x.globalAlpha = k; x.translate(0, (1 - k) * 100);
    glow(() => rr(X - 14, Y - 14, w + 28, h + 28, 60), VIOLET, 60, 0.35);
    fill(() => rr(X - 14, Y - 14, w + 28, h + 28, 60), "#000");
    x.save(); rr(X, Y, w, h, 48); x.clip(); if (SHOT.naturalWidth) x.drawImage(SHOT, X, Y, w, h); x.restore();
    x.restore();
    chip("3 REPLIES", CX - 300, 900, LIME, "#0b0814", sm(TH - 0.1, TH + 0.2, u), 40);
    chip("6 VIBES", CX + 300, 1000, VIOLET, "#0b0814", sm(V - 0.1, V + 0.2, u), 40);
    headline(["WITTLY WRITES", "3 REPLIES"], LIME, H, u, flash(u, TH));
  }
  if (id === "s7") {
    const C = at("s7", "chase"), ST = at("s7", "stay");
    x.save(); x.globalAlpha = 0.5; bubble("heyyy", "in", 1060 + Math.sin(u * 2) * 8, 1, CYAN); x.restore();
    const big = (L, Y, T, col) => { const k = back(T - 0.1, T + 0.2, u); if (k <= 0.01) return; x.save(); x.translate(CX, Y); x.scale(k, k); x.font = FONT(120, 900); const w = x.measureText(L).width + 70; fill(() => rr(-w / 2, -80, w, 160, 34), col); text(L, 0, 4, 120, "#fff", 900); x.restore(); };
    big("DON'T CHASE", 700, C - 0.25, ORANGE);
    big("STAY COOL", 900, ST - 0.1, ORANGE);
  }
}

// s8 brand card: wittly wordmark, FOLLOW / @WITTLYCHAT, APP COMING SOON. Text only.
function cta(u) {
  const [c1 = "FOLLOW", c2 = "@WITTLYCHAT"] = BRAND.cta || [];
  const k0 = back(0, 0.35, u);
  x.save(); x.translate(CX, 520); x.scale(k0, k0); text("wittly", 0, 0, 130, LIME, 900); x.restore();
  const k1 = sm(0.1, 0.35, u), k2 = sm(0.25, 0.5, u);
  x.save(); x.globalAlpha = k1; text(c1, CX, 740 + (1 - k1) * 30, 120, INK, 900); x.restore();
  x.save(); x.globalAlpha = k2; x.font = FONT(110, 900); const w = Math.min(880, x.measureText(c2).width + 60);
  glow(() => rr(CX - w / 2, 800 + (1 - k2) * 30, w, 160, 40), LIME, 50, 0.4);
  fill(() => rr(CX - w / 2, 800 + (1 - k2) * 30, w, 160, 40), LIME);
  const px = Math.min(110, ((w - 60) / x.measureText(c2).width) * 110);
  text(c2, CX, 884 + (1 - k2) * 30, px, "#0b0814", 900); x.restore();
  if (BRAND.sub) chip(BRAND.sub, CX, 1060, VIOLET, "#0b0814", sm(0.4, 0.7, u), 44);
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["wittly-heyyy-chat"] = shotReady.then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
