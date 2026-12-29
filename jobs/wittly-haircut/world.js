// wittly-haircut (Wittly 27): a friend sends a new-haircut selfie - "nice." (one word sounds like you hate it) vs
// name one thing you love + ask about it. STYLE: the Wittly comic world (same as wittly-wyd).
// s6 = the app's real import screen (demo chat, "2 masked"). Time only from hf-seek. Fictional chat (Nia).
const { S, W, LEAD, BRAND = {} } = window.__EV;
const IDS = Object.keys(S);
const k = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
const at = (id, word, n = 1) => {
  const hits = W[id].words.filter((w) => k(w.text).startsWith(k(word)));
  if (!hits[n - 1]) throw new Error(`no word ${id}/${word}#${n}`);
  return hits[n - 1].start;
};
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const sm = (a, b, v) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const back = (a, b, v) => { const t = cl((v - a) / (b - a)); const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const sceneOf = (t) => { let id = IDS[0]; for (const q of IDS) if (t >= S[q][0]) id = q; return { id, u: t - S[id][0] - LEAD }; };

const cv = document.getElementById("world");
const x = cv.getContext("2d");

const BG = "#120d22", PAPER = "#fff3dc", INKC = "#14101f";
const LIME = "#c8ff3d", VIOLET = "#a78bfa", MINT = "#5ce6a8", PINK = "#ff7ab8", CYAN = "#5fd4f0", RED = "#ff4b5c", ORANGE = "#ff7a00", YELLOW = "#ffd93a";
const CX = 500, TAU = Math.PI * 2;
const FONT = (px, w = 900, it = false) => `${it ? "italic " : ""}${w} ${px}px Inter, "Helvetica Neue", Arial, sans-serif`;

function rr(X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
function circ(X, Y, r) { x.beginPath(); x.arc(X, Y, r, 0, TAU); }
function fill(path, color) { x.beginPath(); path(); x.fillStyle = color; x.fill(); }
function ink(path, lw = 10) { x.beginPath(); path(); x.strokeStyle = INKC; x.lineWidth = lw; x.lineJoin = "round"; x.stroke(); }
function text(txt, X, Y, px, color = INKC, w = 900, align = "center", it = false) {
  x.save(); x.font = FONT(px, w, it); x.textAlign = align; x.textBaseline = "middle"; x.fillStyle = color; x.fillText(txt, X, Y); x.restore();
}
function pop(X, Y, a, tilt = 0) { x.translate(X, Y); x.rotate(tilt * Math.PI / 180); const s = back(0, 1, a); x.scale(s, s); x.globalAlpha *= cl(a * 2.5); }

function page(t, tint) {
  x.fillStyle = BG; x.fillRect(0, 0, 1080, 1920);
  const gr = x.createRadialGradient(CX, 760, 80, CX, 760, 1100);
  gr.addColorStop(0, tint); gr.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = gr; x.fillRect(0, 0, 1080, 1920);
  x.save(); x.fillStyle = "rgba(167,139,250,0.16)";
  for (let Y = 0; Y < 1920; Y += 34) for (let X = (Y / 34) % 2 ? 17 : 0; X < 1080; X += 34) {
    const d = Math.hypot(X - CX, Y - 800) / 1000; const r = cl(d - 0.35) * 11;
    if (r > 0.6) { circ(X, Y, r); x.fill(); }
  }
  x.restore();
}
function panel(X, Y, w, h, a, body, opts = {}) {
  if (a <= 0.01) return;
  const { paper = PAPER, dots = "rgba(20,16,31,0.08)", tilt = 0 } = opts;
  x.save(); x.translate(X + w / 2, Y + h / 2); x.rotate(tilt * Math.PI / 180); const s = 0.85 + 0.15 * back(0, 1, a); x.scale(s, s); x.globalAlpha *= cl(a * 2.5); x.translate(-w / 2, -h / 2);
  fill(() => x.rect(14, 14, w, h), "#000");
  fill(() => x.rect(0, 0, w, h), paper);
  x.save(); x.beginPath(); x.rect(0, 0, w, h); x.clip();
  x.fillStyle = dots; for (let yy = 10; yy < h; yy += 22) for (let xx = (yy / 22) % 2 ? 21 : 10; xx < w; xx += 22) { circ(xx, yy, 4); x.fill(); }
  body(w, h);
  x.restore();
  ink(() => x.rect(0, 0, w, h), 10);
  x.restore();
}
function nbox(txt, X, Y, a, bg = YELLOW, fg = INKC, px = 52, tilt = -2) {
  if (a <= 0.01) return;
  x.save(); x.font = FONT(px, 900, true); const w = x.measureText(txt).width + 56, h = px * 1.55;
  pop(X, Y, a, tilt);
  fill(() => x.rect(-w / 2 + 8, -h / 2 + 8, w, h), "#000"); fill(() => x.rect(-w / 2, -h / 2, w, h), bg); ink(() => x.rect(-w / 2, -h / 2, w, h), 7);
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = fg; x.fillText(txt, 0, 3); x.restore();
}
function burst(txt, X, Y, r, a, color = YELLOW, fg = INKC, px = 60, tilt = -8) {
  if (a <= 0.01) return;
  x.save(); pop(X, Y, a, tilt);
  const star = (R) => { x.beginPath(); for (let i = 0; i < 28; i++) { const ang = i / 28 * TAU, rad = i % 2 ? R * 0.72 : R; x.lineTo(Math.cos(ang) * rad * 1.35, Math.sin(ang) * rad); } x.closePath(); };
  fill(() => { x.save(); x.translate(8, 8); star(r); x.restore(); }, "#000"); fill(() => star(r), color); ink(() => star(r), 7);
  x.font = FONT(px, 900, true); const tw = x.measureText(txt).width; const s = Math.min(1, (r * 1.75) / tw); x.scale(s, s);
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = fg; x.fillText(txt, 0, 4); x.restore();
}
function bubble(words, X, Y, w, u, opts = {}) {
  const { px = 58, color = MINT, fg = INKC, tail = "left", a = 1, label = null } = opts;
  if (a <= 0.01) return;
  x.save(); x.font = FONT(px, 900);
  const lines = [[]]; let lw = 0; const maxW = w - 90, sp = x.measureText(" ").width;
  for (const wd of words) {
    const t = wd.text.replace(/["“”]/g, ""); const ww = x.measureText(t).width;
    if (lw + ww > maxW && lines[lines.length - 1].length) { lines.push([]); lw = 0; }
    lines[lines.length - 1].push({ t, ww, start: wd.start, x: lw }); lw += ww + sp;
  }
  const lh = px * 1.22, top = label ? 70 : 40, h = top + lines.length * lh + 40;
  x.translate(X, Y); const s = 0.8 + 0.2 * back(0, 1, a); x.scale(s, s); x.globalAlpha *= cl(a * 2.5);
  const path = () => { rr(0, 0, w, h, 46); const tx = tail === "left" ? 90 : w - 90, d = tail === "left" ? -1 : 1; x.moveTo(tx - 40 * d, h - 2); x.lineTo(tx + 10 * d, h + 60); x.lineTo(tx + 50 * d, h - 2); };
  fill(() => { x.save(); x.translate(9, 9); path(); x.restore(); }, "#000"); fill(path, color); ink(path, 8);
  fill(() => x.rect(tail === "left" ? 52 : w - 128, h - 14, 76, 20), color);
  if (label) { x.save(); x.font = FONT(34, 900); x.fillStyle = INKC; x.globalAlpha *= 0.75; x.fillText(label, 45, 46); x.restore(); }
  x.textBaseline = "middle";
  lines.forEach((ln, i) => ln.forEach((wd) => {
    const q = sm(wd.start - 0.06, wd.start + 0.08, u); if (q <= 0) return;
    x.save(); x.globalAlpha *= q; x.fillStyle = fg; x.fillText(wd.t, 45 + wd.x, top + lh * (i + 0.5) + (1 - q) * 12); x.restore();
  }));
  x.restore();
  return h;
}
function badge(kind, X, Y, r, a, color) {
  if (a <= 0.01) return;
  x.save(); pop(X, Y, a); fill(() => circ(5, 5, r), "#000"); fill(() => circ(0, 0, r), color); ink(() => circ(0, 0, r), 6);
  x.strokeStyle = "#fff"; x.lineWidth = r * 0.24; x.lineCap = "round"; x.lineJoin = "round"; x.beginPath();
  if (kind === "x") { const q = r * 0.38; x.moveTo(-q, -q); x.lineTo(q, q); x.moveTo(q, -q); x.lineTo(-q, q); }
  else { x.moveTo(-r * 0.42, 0); x.lineTo(-r * 0.12, r * 0.3); x.lineTo(r * 0.45, -r * 0.32); }
  x.stroke(); x.restore();
}
function pill(txt, Y, color, a, fg = "#fff", px = 56) {
  if (a <= 0.01) return;
  x.save(); x.font = FONT(px, 900); const w = Math.min(900, x.measureText(txt).width + 70), h = px * 1.6;
  x.translate(CX, Y); const s = back(0, 1, a); x.scale(s, s); x.globalAlpha *= cl(a * 2);
  fill(() => rr(-w / 2 + 7, -h / 2 + 7, w, h, h / 2), "#000"); fill(() => rr(-w / 2, -h / 2, w, h, h / 2), color); ink(() => rr(-w / 2, -h / 2, w, h, h / 2), 6);
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = fg; x.fillText(txt, 0, 3); x.restore();
}
const quote = (id, from, to) => W[id].words.slice(from, to);

// ---- this reel ----
const SHOT = new Image(); SHOT.src = "assets/import.png";
const shotReady = new Promise((res) => { if (SHOT.complete && SHOT.naturalWidth) res(); else { SHOT.onload = res; SHOT.onerror = res; } });
const HAIR = "#3b2417", SKIN = "#f2c29b";
// a message from Nia (left side): avatar N + grey bubble with a name tag (local coords, left edge X, top Y).
function nia(txt, X, Y, a, px = 60, bg = "#ece7f5") {
  if (a <= 0.01) return;
  x.save(); x.translate(X, Y); const s = 0.8 + 0.2 * back(0, 1, a); x.scale(s, s); x.globalAlpha *= cl(a * 2.5);
  x.font = FONT(px, 900); const w = x.measureText(txt).width + 80, h = px * 1.3 + 80;
  fill(() => circ(0, h - 40, 40), PINK); ink(() => circ(0, h - 40, 40), 5); text("N", 0, h - 38, 40, INKC, 900);
  fill(() => rr(60 + 8, 8, w, h, 36), "#000"); fill(() => rr(60, 0, w, h, 36), bg); ink(() => rr(60, 0, w, h, 36), 6);
  text("NIA", 96, 36, 30, "#5a5468", 900, "left");
  text(txt, 100, 46 + px * 0.75, px, INKC, 900, "left");
  x.restore();
}
// a small chat bubble from YOU (right side) with fixed text (centre X,Y)
function mine(txt, X, Y, a, bg = "#ffd0d5", px = 50, tilt = 0) {
  if (a <= 0.01) return;
  x.save(); pop(X, Y, a, tilt); x.font = FONT(px, 900); const w = x.measureText(txt).width + 70, h = px * 1.7;
  fill(() => rr(-w / 2 + 7, -h / 2 + 7, w, h, h / 2.4), "#000"); fill(() => rr(-w / 2, -h / 2, w, h, h / 2.4), bg); ink(() => rr(-w / 2, -h / 2, w, h, h / 2.4), 6);
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = INKC; x.fillText(txt, 0, 3);
  x.restore();
}
// a selfie photo card (centre X, Y, side S): cartoon face with a fresh cut and bangs.
// mood: 1 = big smile, 0 = flat, -1 = sad. ring = 0..1 lime ring around the bangs.
function selfie(X, Y, Sz, a, mood = 1, ring = 0, tilt = 0) {
  if (a <= 0.01) return;
  x.save(); pop(X, Y, a, tilt);
  const h = Sz / 2;
  fill(() => rr(-h + 10, -h + 10, Sz, Sz, 30), "#000");
  fill(() => rr(-h, -h, Sz, Sz, 30), "#ffc4dd");
  x.save(); rr(-h, -h, Sz, Sz, 30); x.clip();
  // sparkles in the background: it is a fresh cut
  for (const [sx, sy] of [[-0.36, -0.34], [0.36, -0.28], [0.38, 0.12]]) {
    x.save(); x.translate(sx * Sz, sy * Sz); x.fillStyle = "#fff"; x.beginPath();
    for (let i = 0; i < 8; i++) { const ang = i / 8 * TAU, rad = i % 2 ? Sz * 0.015 : Sz * 0.05; x.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad); }
    x.closePath(); x.fill(); x.restore();
  }
  fill(() => x.ellipse(0, 0.04 * Sz, 0.3 * Sz, 0.36 * Sz, 0, 0, TAU), HAIR); // hair behind (a bob)
  fill(() => x.ellipse(0, 0.58 * Sz, 0.42 * Sz, 0.24 * Sz, 0, 0, TAU), VIOLET); ink(() => x.ellipse(0, 0.58 * Sz, 0.42 * Sz, 0.24 * Sz, 0, 0, TAU), 5);
  fill(() => x.rect(-0.07 * Sz, 0.2 * Sz, 0.14 * Sz, 0.16 * Sz), SKIN);
  fill(() => x.ellipse(0, 0.02 * Sz, 0.21 * Sz, 0.25 * Sz, 0, 0, TAU), SKIN); ink(() => x.ellipse(0, 0.02 * Sz, 0.21 * Sz, 0.25 * Sz, 0, 0, TAU), 5);
  // bangs: a block across the forehead with a jagged straight-cut edge
  x.beginPath(); x.moveTo(-0.25 * Sz, -0.06 * Sz); x.quadraticCurveTo(-0.24 * Sz, -0.3 * Sz, 0, -0.29 * Sz); x.quadraticCurveTo(0.24 * Sz, -0.3 * Sz, 0.25 * Sz, -0.06 * Sz);
  for (let i = 0; i <= 8; i++) x.lineTo(0.25 * Sz - i * 0.0625 * Sz, (i % 2 ? -0.1 : -0.07) * Sz);
  x.closePath(); x.fillStyle = HAIR; x.fill();
  // eyes and mouth
  fill(() => circ(-0.08 * Sz, 0.02 * Sz, 0.022 * Sz), INKC); fill(() => circ(0.08 * Sz, 0.02 * Sz, 0.022 * Sz), INKC);
  fill(() => circ(-0.14 * Sz, 0.1 * Sz, 0.03 * Sz), "rgba(255,90,120,0.35)"); fill(() => circ(0.14 * Sz, 0.1 * Sz, 0.03 * Sz), "rgba(255,90,120,0.35)");
  x.strokeStyle = INKC; x.lineWidth = Sz * 0.018; x.lineCap = "round"; x.beginPath();
  if (mood > 0.5) x.arc(0, 0.1 * Sz, 0.07 * Sz, 0.15 * Math.PI, 0.85 * Math.PI);
  else if (mood < -0.5) x.arc(0, 0.19 * Sz, 0.06 * Sz, 1.2 * Math.PI, 1.8 * Math.PI);
  else { x.moveTo(-0.05 * Sz, 0.15 * Sz); x.lineTo(0.05 * Sz, 0.15 * Sz); }
  x.stroke();
  x.restore();
  ink(() => rr(-h, -h, Sz, Sz, 30), 7);
  if (ring > 0.01) {
    x.save(); x.globalAlpha *= cl(ring * 2); x.strokeStyle = LIME; x.lineWidth = 14; x.beginPath();
    x.ellipse(0, -0.17 * Sz, 0.33 * Sz * (0.7 + 0.3 * back(0, 1, ring)), 0.17 * Sz * (0.7 + 0.3 * back(0, 1, ring)), 0, 0, TAU); x.stroke(); x.restore();
  }
  x.restore();
}
// typing dots that fade out (centre X, Y), k = 0..1 how far it has gone quiet
function dots(X, Y, a, k) {
  if (a <= 0.01) return;
  x.save(); pop(X, Y, a); x.globalAlpha *= 1 - 0.85 * k;
  fill(() => { x.save(); x.translate(7, 7); rr(-130, -55, 260, 110, 55); x.restore(); }, "#000");
  fill(() => rr(-130, -55, 260, 110, 55), "#ece7f5"); ink(() => rr(-130, -55, 260, 110, 55), 6);
  for (let i = 0; i < 3; i++) fill(() => circ(-60 + i * 60, 0, 18), "#8a8498");
  x.restore();
}
function shotScene(u) {
  const CH = at("s6", "wittly"), TH = at("s6", "three");
  const a = sm(-LEAD, 0.3, u), h = 760 + 30 * u, w = h * (1290 / 2796);
  panel(CX - w / 2 - 30, 380, w + 60, h + 60, a, (pw, ph) => {
    fill(() => x.rect(0, 0, pw, ph), "#000");
    x.save(); rr(30, 30, w, h, 30); x.clip(); if (SHOT.naturalWidth) x.drawImage(SHOT, 30, 30, w, h); x.restore();
  }, { tilt: -2 });
  nbox("SCREENSHOT THE CHAT", CX, 310, sm(-LEAD, 0.1, u), LIME, INKC, 50);
  burst("MASKED", 770, 640, 110, sm(CH - 0.05, CH + 0.15, u), MINT, INKC, 64, 8);
  burst("3 REPLIES", 230, 1000, 115, sm(TH - 0.05, TH + 0.15, u), LIME, INKC, 54, -10);
}

function frame(t) {
  const { id, u } = sceneOf(t);
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, 1080, 1920);
  const wrong = id === "s2" || id === "s3";
  page(t, wrong ? "rgba(255,75,92,0.18)" : id === "s1" ? "rgba(255,217,58,0.16)" : id === "s7" ? "rgba(255,122,0,0.18)" : id === "s8" ? "rgba(200,255,61,0.12)" : "rgba(92,230,168,0.18)");
  if (id === "s8") return cta(u);
  x.save(); const z = 1 + 0.016 * Math.max(0, u); x.translate(CX, 760); x.scale(z, z); x.translate(-CX, -760);
  if (id === "s1") {
    const SE = at("s1", "selfie"), NE = at("s1", "new"), TH = at("s1", "thoughts");
    pill("NEW MESSAGE", 300, ORANGE, sm(-LEAD, 0.2, u));
    panel(90, 400, 820, 820, sm(-LEAD, -LEAD + 0.12, u), (w, h) => {
      text("TODAY 2:14 PM", w / 2, 55, 38, "#8a8498", 900);
      // the selfie arrives first (from the first frame), then the two texts on their words
      fill(() => circ(90, 410, 40), PINK); ink(() => circ(90, 410, 40), 5); text("N", 90, 412, 40, INKC, 900);
      selfie(330, 270, 300, sm(-LEAD, Math.min(SE, 0.2), u), 1, 0, -2);
      nia("new haircut!!", 90, 450, sm(NE - 0.3, NE - 0.05, u), 60);
      nia("thoughts?", 90, 630, sm(TH - 0.3, TH - 0.05, u), 70);
    });
    burst("NEW HAIR!", 740, 560, 100, sm(SE - 0.05, SE + 0.15, u), YELLOW, INKC, 64, 8);
  }
  if (id === "s2") {
    const D = at("s2", "don't"), NI = at("s2", "nice");
    nbox("DON'T SEND THIS", CX, 320, sm(D - 0.1, D + 0.1, u), RED, "#fff", 60);
    selfie(260, 560, 220, sm(-LEAD, 0.1, u), 1, 0, -3);
    nia("thoughts?", 420, 500, sm(-LEAD, 0.1, u), 54);
    bubble(quote("s2", 2), 330, 800, 500, u, { a: sm(-LEAD, 0.1, u), color: "#ffd0d5", label: "YOU", tail: "right", px: 100 });
    badge("x", 280, 1100, 64, sm(NI + 0.25, NI + 0.45, u), RED);
  }
  if (id === "s3") {
    const ON = at("s3", "one"), SO = at("s3", "sounds"), HA = at("s3", "hate");
    mine("nice.", 760, 360, sm(-LEAD, 0.1, u), "#ffd0d5", 80, 2);
    burst("1 WORD", 260, 380, 95, sm(ON - 0.05, ON + 0.2, u), YELLOW, INKC, 60, -8);
    // Nia's face drops while her typing dots stop
    const sad = sm(SO - 0.2, SO + 0.2, u);
    selfie(CX, 760, 380, sm(-LEAD, 0.1, u), sad > 0.5 ? -1 : 1, 0, 2);
    dots(CX, 1040, sm(-LEAD, 0.15, u) * (1 - sm(SO + 0.1, SO + 0.5, u)), sm(ON, SO + 0.3, u));
    nbox("oh... ok.", CX, 1040, sm(SO + 0.1, SO + 0.4, u), "#ece7f5", INKC, 54, -2);
    burst("HATE IT?", 790, 590, 120, sm(HA - 0.1, HA + 0.15, u), RED, "#fff", 66, 6);
  }
  if (id === "s4") {
    const NA = at("s4", "name"), BA = at("s4", "bangs"), SU = at("s4", "suit"), TB = at("s4", "the");
    nbox("NAME ONE THING YOU LOVE", CX, 300, sm(NA - 0.1, Math.min(NA + 0.1, 0.15), u), MINT, INKC, 54);
    selfie(300, 560, 300, sm(-LEAD, 0.1, u), 1, sm(BA - 0.1, BA + 0.2, u), -3);
    nia("thoughts?", 520, 470, sm(-LEAD, 0.1, u), 50);
    bubble(quote("s4", 5), 110, 780, 820, u, { a: sm(-LEAD, Math.min(TB, 0.2), u), color: CYAN, label: "YOU", tail: "right", px: 70 });
    burst("SPECIFIC.", 830, 760, 90, sm(SU - 0.05, SU + 0.15, u), LIME, INKC, 60, 8);
  }
  if (id === "s5") {
    const AS = at("s5", "ask"), WH = at("s5", "where"), DO = at("s5", "done");
    nbox("ASK ABOUT IT", CX, 300, sm(-LEAD, Math.min(AS + 0.1, 0.15), u), YELLOW, INKC, 76, -3);
    mine("The bangs really suit you!", CX, 460, sm(-LEAD, 0.1, u), CYAN, 50, 2);
    mine("where did you get it done?", CX, 640, sm(WH - 0.15, WH + 0.05, u), CYAN, 56, -3);
    const ra = sm(DO - 0.05, DO + 0.15, u);
    if (ra > 0.01) {
      x.save(); pop(470, 850, ra, 3);
      fill(() => circ(-250, 0, 40), PINK); ink(() => circ(-250, 0, 40), 5); text("N", -250, 2, 38, INKC, 900);
      fill(() => rr(-195, -50, 520, 100, 40), "#c9f7dd"); ink(() => rr(-195, -50, 520, 100, 40), 6);
      text("omg thank you!!", 65, 3, 50, INKC, 900);
      x.restore();
      badge("ok", 880, 850, 56, ra, MINT);
    }
    // Nia waits (flat face) from the first frame, then lights up when she answers
    selfie(290, 1050, 220, sm(-LEAD, 0.1, u), ra > 0.5 ? 1 : 0, 0, -4);
    burst("MADE HER DAY!", 710, 1050, 140, sm(DO + 0.1, DO + 0.3, u), LIME, INKC, 50, 6);
  }
  if (id === "s6") shotScene(u);
  if (id === "s7") {
    const BE = at("s7", "be"), WH = at("s7", "what"), FE = at("s7", "feels");
    nbox("BE SPECIFIC.", CX, 560, sm(BE - 0.2, BE, u), ORANGE, "#fff", 120, -3);
    nbox("THAT'S WHAT", CX, 760, sm(WH - 0.25, WH, u), ORANGE, "#fff", 110, 2);
    nbox("FEELS REAL.", CX, 960, sm(FE - 0.25, FE, u), ORANGE, "#fff", 120, -2);
  }
  x.restore();
}
// s8 brand card: wittly wordmark, FOLLOW / @WITTLYCHAT, APP COMING SOON. Text only.
function cta(u) {
  const [c1 = "FOLLOW", c2 = "@WITTLYCHAT"] = BRAND.cta || [];
  u += 0.25; // the card is already on screen in the first frame of s8
  const k0 = back(0, 0.35, u);
  const br = 1 + 0.02 * Math.sin(u * 3); x.translate(CX, 800); x.scale(br, br); x.translate(-CX, -800);
  x.save(); x.translate(CX, 520); x.scale(k0, k0); text("wittly", 0, 0, 130, LIME, 900); x.restore();
  const k1 = sm(0.1, 0.35, u), k2 = sm(0.25, 0.5, u);
  x.save(); x.globalAlpha = k1; text(c1, CX, 740 + (1 - k1) * 30, 120, "#fff", 900); x.restore();
  x.save(); x.globalAlpha = k2; x.font = FONT(110, 900); const w = Math.min(880, x.measureText(c2).width + 60);
  fill(() => rr(CX - w / 2, 800 + (1 - k2) * 30, w, 160, 40), LIME);
  const px = Math.min(110, ((w - 60) / x.measureText(c2).width) * 110);
  text(c2, CX, 884 + (1 - k2) * 30, px, "#0b0814", 900); x.restore();
  if (BRAND.sub) pill(BRAND.sub, 1060, VIOLET, sm(0.4, 0.7, u), "#0b0814", 44);
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["wittly-haircut-comic"] = shotReady.then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
