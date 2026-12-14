// wittly-rate-my-reply (Wittly reel 8, series C share challenge: "Rate this text 1 to 10" + the real Reply Score screen).
// STYLE: GAME SHOW - dark purple stage, a chasing light-bulb marquee, sweeping spotlights and three judges' score
// paddles that flip (?, NO, YES). Different from reels 1-7 (chat UI, kinetic text, comic, corkboard, arcade, neon,
// chalkboard). Same voice (af_heart 1.3) and brand card as 1-7. Real app screen in s4 (Reply Score, SAMPLE data).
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

const SHOT = new Image(); SHOT.src = "assets/score.png";
const shotReady = new Promise((res) => { if (SHOT.complete && SHOT.naturalWidth) res(); else { SHOT.onload = res; SHOT.onerror = res; } });

const rr = (c, X, Y, w, h, r) => { c.beginPath(); c.moveTo(X + r, Y); c.arcTo(X + w, Y, X + w, Y + h, r); c.arcTo(X + w, Y + h, X, Y + h, r); c.arcTo(X, Y + h, X, Y, r); c.arcTo(X, Y, X + w, Y, r); c.closePath(); };

// ---- stage background (drawn once): purple gradient, floor glow, vignette
const STAGE = document.createElement("canvas"); STAGE.width = 1080; STAGE.height = 1920;
(() => {
  const b = STAGE.getContext("2d");
  const g = b.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, "#1c1236"); g.addColorStop(0.6, "#140c28"); g.addColorStop(1, "#0b0814");
  b.fillStyle = g; b.fillRect(0, 0, 1080, 1920);
  // curtain folds
  for (let i = 0; i < 18; i++) { const X = i * 60; const cg = b.createLinearGradient(X, 0, X + 60, 0); cg.addColorStop(0, "rgba(120,60,200,0.00)"); cg.addColorStop(0.5, "rgba(120,60,200,0.07)"); cg.addColorStop(1, "rgba(120,60,200,0.00)"); b.fillStyle = cg; b.fillRect(X, 0, 60, 1920); }
  const fl = b.createRadialGradient(480, 1250, 40, 480, 1250, 620); fl.addColorStop(0, "rgba(185,164,255,0.22)"); fl.addColorStop(1, "rgba(185,164,255,0)");
  b.fillStyle = fl; b.fillRect(0, 0, 1080, 1920);
  const v = b.createRadialGradient(480, 800, 300, 480, 800, 1250); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,0.6)");
  b.fillStyle = v; b.fillRect(0, 0, 1080, 1920);
})();

function stage(t) {
  x.drawImage(STAGE, 0, 0);
  // two sweeping spotlights
  for (const [ox, ph] of [[120, 0], [840, 1.7]]) {
    const ang = 0.35 * Math.sin(t * 0.9 + ph) + (ox < 480 ? 0.25 : -0.25);
    x.save(); x.translate(ox, 60); x.rotate(ang);
    const sg = x.createLinearGradient(0, 0, 0, 1500); sg.addColorStop(0, "rgba(255,240,200,0.20)"); sg.addColorStop(1, "rgba(255,240,200,0)");
    x.fillStyle = sg; x.beginPath(); x.moveTo(-20, 0); x.lineTo(20, 0); x.lineTo(260, 1500); x.lineTo(-260, 1500); x.closePath(); x.fill(); x.restore();
  }
  // chasing bulb marquee around the frame
  const bulbs = [];
  for (let X = 60; X <= 1020; X += 64) { bulbs.push([X, 58]); }
  for (let Y = 122; Y <= 1860; Y += 64) bulbs.push([1022, Y]);
  for (let X = 958; X >= 60; X -= 64) bulbs.push([X, 1862]);
  for (let Y = 1798; Y >= 122; Y -= 64) bulbs.push([58, Y]);
  const step = Math.floor(t * 8);
  bulbs.forEach(([X, Y], i) => {
    const on = (i + step) % 3 === 0;
    x.fillStyle = on ? YELLOW : "#5a4320";
    if (on) { x.shadowColor = YELLOW; x.shadowBlur = 22; }
    x.beginPath(); x.arc(X, Y, 11, 0, TAU); x.fill(); x.shadowBlur = 0;
  });
}

// ---- text: centred, fitted to maxW, optional pop-in at T and pulse at P
function txt(s, X, Y, px, color, maxW = 860, w = 900) {
  x.save(); x.font = FONT(px, w); const m = x.measureText(s).width; const sc = m > maxW ? maxW / m : 1;
  x.translate(X, Y); x.scale(sc, sc); x.fillStyle = color; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(s, 0, 0); x.restore();
}
function sign(s, X, Y, px, color, T, u, P = null, maxW = 860) {
  if (u < T) return;
  let k = back(T, T + 0.25, u);
  if (P !== null) k *= 1 + 0.12 * Math.exp(-Math.pow((u - P - 0.1) / 0.12, 2));
  x.save(); x.translate(X, Y); x.scale(k, k); x.globalAlpha = cl((u - T) / 0.1);
  x.shadowColor = color; x.shadowBlur = 28;
  txt(s, 0, 0, px, color, maxW);
  x.shadowBlur = 0; txt(s, 0, 0, px, color, maxW);
  x.restore();
}

// ---- chat bubble with words appearing on their spoken word. Returns the word boxes (for circling).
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
function chatBubble(tokens, times, u, T0, Y, px, fill, ink, label) {
  if (u < T0) return [];
  const L = layout(tokens, px, 660), lh = px * 1.3, padX = 46, padY = 34;
  const w = L.width + padX * 2, h = L.lines.length * lh + padY * 2;
  const X = 880 - w;
  const k = back(T0, T0 + 0.25, u);
  x.save(); x.translate(X + w, Y + h); x.scale(k, k); x.translate(-(X + w), -(Y + h));
  if (label) { x.save(); x.font = FONT(36, 800); x.fillStyle = fill; x.textAlign = "right"; x.fillText(label, X + w - 10, Y - 22); x.restore(); }
  x.shadowColor = fill; x.shadowBlur = 30; x.fillStyle = fill; rr(x, X, Y, w, h, 40); x.fill(); x.shadowBlur = 0;
  x.beginPath(); x.moveTo(X + w - 70, Y + h - 4); x.lineTo(X + w + 6, Y + h + 34); x.lineTo(X + w - 22, Y + h - 30); x.fill();
  x.font = FONT(px, 800); x.textBaseline = "middle"; x.textAlign = "left";
  if (times.length && u < times[0] - 0.02) { // typing dots until the first word
    for (let d = 0; d < 3; d++) { const b = 0.5 + 0.5 * Math.sin(u * 9 - d * 0.9); x.fillStyle = ink; x.globalAlpha = 0.35 + 0.5 * b; x.beginPath(); x.arc(X + padX + 20 + d * 40, Y + padY + lh / 2 - 6 * b, 11, 0, TAU); x.fill(); }
    x.globalAlpha = 1;
  }
  const boxes = []; let i = 0;
  L.lines.forEach((line, li) => line.forEach((wd) => {
    const tt = times[i] ?? T0; const a = cl((u - tt + 0.02) / 0.1);
    const bx = X + padX + wd.x0, by = Y + padY + li * lh + lh / 2;
    if (a > 0) { x.save(); x.globalAlpha = a; x.fillStyle = ink; x.fillText(wd.tk, bx, by + (1 - a) * 8); x.restore(); }
    boxes.push({ x: bx, y: by, w: wd.w, h: lh }); i++;
  }));
  x.restore();
  return boxes;
}
// red/green rounded marker around a run of word boxes (per line), drawn on progressively
function circle(boxes, color, p) {
  if (p <= 0 || !boxes.length) return;
  const rows = new Map(); for (const b of boxes) { const r = rows.get(b.y) || []; r.push(b); rows.set(b.y, r); }
  x.save(); x.strokeStyle = color; x.lineWidth = 9; x.lineCap = "round"; x.shadowColor = color; x.shadowBlur = 16;
  for (const r of rows.values()) {
    const X0 = r[0].x - 14, X1 = r[r.length - 1].x + r[r.length - 1].w + 14, Y0 = r[0].y - r[0].h / 2 + 4, H = r[0].h - 8;
    const len = 2 * (X1 - X0 + H); x.setLineDash([len * p, len * 2]); rr(x, X0, Y0, X1 - X0, H, H / 2); x.stroke();
  }
  x.restore();
}

// ---- three judges' paddles; face(i) = [text, color]; flips at F[i]
function paddles(u, rise, faces, F) {
  if (rise <= 0) return;
  const xs = [230, 480, 730];
  xs.forEach((X, i) => {
    const Y = 1060 + (1 - rise) * 90 + 8 * Math.sin(u * 3 + i * 1.3);
    x.save(); x.globalAlpha = cl(rise * 1.3); x.translate(X, Y); x.rotate(0.06 * Math.sin(u * 2.2 + i));
    x.fillStyle = "#6b4a2a"; x.fillRect(-11, 80, 22, 95); // stick (ends above the caption band)
    const f = F[i]; let sx = 1, face = faces[i][0];
    if (f !== null && f !== undefined) { const d = u - f; if (d < -0.09) face = faces[i][0]; else face = faces[i][1]; sx = Math.abs(Math.cos(cl((d + 0.09) / 0.18) * Math.PI)); sx = Math.max(sx, 0.04); }
    const [s, col] = face;
    x.scale(sx, 1);
    x.shadowColor = col; x.shadowBlur = 30; x.fillStyle = "#fff"; x.beginPath(); x.arc(0, 0, 100, 0, TAU); x.fill(); x.shadowBlur = 0;
    x.lineWidth = 12; x.strokeStyle = col; x.beginPath(); x.arc(0, 0, 92, 0, TAU); x.stroke();
    txt(s, 0, 6, s.length > 2 ? 64 : 92, col, 150);
    x.restore();
  });
}

// voice word times of one scene from index i0 (for the typing bubbles)
const times = (id, i0, n) => W[id].words.slice(i0, i0 + n).map((w) => w.start);
const DRAFT = "hey whats up wanna hang out sometime maybe if youre not busy".split(" ");
const REWRITE = "Hey you. Drinks this week? I will even let you pick the place.".split(" ");
const Q = ["?", YELLOW], NO = ["NO", RED], YES = ["YES", MINT];

function frame(t) {
  const { id, u } = sceneOf(t);
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.setLineDash([]); x.clearRect(0, 0, 1080, 1920);
  if (id === "s8") return cta(u);
  stage(t);
  x.save(); const z = 1 + 0.012 * Math.max(0, u); x.translate(CX, 760); x.scale(z, z); x.translate(-CX, -760);

  if (id === "s1") {
    const RA = at("s1", "rate"), ON = at("s1", "one"), CO = at("s1", "comment");
    sign("RATE THIS TEXT", CX, 320, 128, RED, Math.min(RA, 0.1), u, RA, 760);
    sign("1 TO 10", CX, 540, 210, YELLOW, ON - 0.05, u, at("s1", "ten"));
    sign("COMMENT YOUR #", CX, 760, 80, VIOLET, CO - 0.05, u, at("s1", "number"));
    paddles(u, back(-LEAD, 0.35, u), [[Q, Q], [Q, Q], [Q, Q]], [null, null, null]);
  }
  if (id === "s2") {
    sign("THE TEXT:", CX, 300, 70, VIOLET, -LEAD, u);
    chatBubble(DRAFT, times("s2", 0, 12), u, -LEAD, 400, 58, CYAN, BG2);
    paddles(u, 1, [[Q, Q], [Q, Q], [Q, Q]], [null, null, null]);
  }
  if (id === "s3") {
    const TH = at("s3", "three"), WA = at("s3", "ways"), OU = at("s3", "out"), AS = at("s3", "asking"), NOw = at("s3", "no");
    const B = chatBubble(DRAFT, DRAFT.map(() => -1), u, -1, 400, 58, CYAN, BG2);
    circle(B.slice(6, 7), RED, sm(TH - 0.05, TH + 0.15, u));
    circle(B.slice(7, 8), RED, sm(WA - 0.05, WA + 0.15, u));
    circle(B.slice(8, 12), RED, sm(OU - 0.05, OU + 0.2, u));
    sign("3 WAYS OUT", CX, 862, 116, RED, TH - 0.05, u, OU, 780);
    paddles(u, 1, [[Q, NO], [Q, NO], [Q, NO]], [AS, AS + 0.12, AS + 0.24]);
    if (u > NOw - 0.05) { const f = Math.exp(-Math.pow((u - NOw - 0.05) / 0.08, 2)); x.fillStyle = `rgba(255,77,90,${0.18 * f})`; x.fillRect(0, 0, 1080, 1920); }
  }
  if (id === "s4") {
    const RE = at("s4", "reply"), N = at("s4", "38");
    sign("REPLY SCORE", CX, 290, 96, LIME, Math.min(RE - 0.1, 0.2), u, RE);
    // the real screen (322x700): shown at 1.17x, slow push in
    const sh = 820, sw = sh * 322 / 700, pk = (0.6 + 0.4 * back(-LEAD, 0.3, u)) * (1 + 0.04 * sm(0, 2.6, u));
    const X0 = CX - sw / 2, Y0 = 370;
    x.save(); x.translate(CX, Y0 + 190); x.scale(pk, pk); x.translate(-CX, -(Y0 + 190));
    x.shadowColor = LIME; x.shadowBlur = 40; x.fillStyle = "#000"; rr(x, X0 - 14, Y0 - 14, sw + 28, sh + 28, 34); x.fill(); x.shadowBlur = 0;
    x.save(); rr(x, X0, Y0, sw, sh, 24); x.clip(); if (SHOT.naturalWidth) x.drawImage(SHOT, X0, Y0, sw, sh); x.restore();
    // ring around the score, on "38"
    const sc = sh / 700, rx = X0 + 165 * sc, ry = Y0 + 168 * sc;
    if (u > N - 0.1) { const p = sm(N - 0.1, N + 0.2, u); x.save(); x.strokeStyle = ORANGE; x.lineWidth = 10; x.shadowColor = ORANGE; x.shadowBlur = 24; x.beginPath(); x.arc(rx, ry, 108 * sc * (1 + 0.15 * (1 - p)), -Math.PI / 2, -Math.PI / 2 + TAU * p); x.stroke(); x.restore(); }
    x.restore();
    sign("SAMPLE", 830, 1170, 30, VIOLET, 0.2, u, null, 200);
  }
  if (id === "s5") {
    const RW = at("s5", "rewrite"), PI = at("s5", "pick");
    sign("WITTLY REWRITE", CX, 290, 96, LIME, -LEAD, u, RW, 800);
    chatBubble(REWRITE, times("s5", 2, 13), u, 0.1, 380, 58, LIME, BG2);
    paddles(u, sm(-0.05, 0.35, u), [[Q, YES], [Q, YES], [Q, YES]], [PI, PI + 0.12, PI + 0.24]);
  }
  if (id === "s6") {
    const ON = at("s6", "one"), PL = at("s6", "plan"), EA = at("s6", "easy"), YE = at("s6", "yes");
    sign("WITTLY REWRITE", CX, 290, 96, LIME, -1, u, null, 800);
    const B = chatBubble(REWRITE, REWRITE.map(() => -1), u, -1, 380, 58, LIME, BG2);
    circle(B.slice(2, 5), "#2f8a3a", sm(PL - 0.05, PL + 0.25, u));
    sign("ONE PLAN.", CX, 778, 104, MINT, ON - 0.05, u, PL);
    sign("EASY YES.", CX, 888, 104, VIOLET, EA - 0.05, u, YE);
    paddles(u, 1, [[YES, YES], [YES, YES], [YES, YES]], [null, null, null]);
  }
  if (id === "s7") {
    const MA = at("s7", "make"), PL = at("s7", "plan");
    x.fillStyle = "rgba(11,8,20,0.55)"; x.fillRect(0, 0, 1080, 1920);
    sign("SKIP THE MAYBES", CX, 640, 120, ORANGE, -LEAD, u, at("s7", "maybes"));
    sign("MAKE A PLAN", CX, 840, 140, ORANGE, MA - 0.1, u, PL);
  }
  x.restore();
}

// s8 brand card (same as reels 1-7): wittly wordmark, FOLLOW / @WITTLYCHAT, APP COMING SOON. Text only.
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
window.__hf.buildReady["wittly-gameshow"] = shotReady.then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
