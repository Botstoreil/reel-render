// wittly-show (Wittly 39): Ari hooked on your show tip -> 'told you.' keeps score; share the fun + keep it going. Comic world (as wittly-thanks).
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
const A0 = (u) => sm(-LEAD - 0.12, -LEAD + 0.12, u); // scene base: already half-popped on the first frame
const sceneOf =(t) => { let id = IDS[0]; for (const q of IDS) if (t >= S[q][0]) id = q; return { id, u: t - S[id][0] - LEAD }; };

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
    // a word shows a little before it is said, so the bubble is never empty on the first frame of the scene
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

// ---- this reel: wittly-show (Wittly 39) ----
// Ari started the show you recommended; "told you." sounds like keeping score. Share the fun + keep it going.
// Fictional chat (Ari). s6 = the app's real import screen (demo chat, "2 masked").
const SHOT = new Image(); SHOT.src = "assets/import.png";
const shotReady = new Promise((res) => { if (SHOT.complete && SHOT.naturalWidth) res(); else { SHOT.onload = res; SHOT.onerror = res; } });
// a message from Ari (left side): avatar A + grey bubble with a name tag (local coords, left edge X, top Y).
function them(txt, X, Y, a, px = 60, bg = "#ece7f5", tag = true) {
  if (a <= 0.01) return;
  x.save(); x.translate(X, Y); const s = 0.8 + 0.2 * back(0, 1, a); x.scale(s, s); x.globalAlpha *= cl(a * 2.5);
  x.font = FONT(px, 900); const w = x.measureText(txt).width + 80, h = px * 1.3 + (tag ? 80 : 44);
  fill(() => circ(0, h - 40, 40), YELLOW); ink(() => circ(0, h - 40, 40), 5); text("A", 0, h - 38, 40, INKC, 900);
  fill(() => rr(60 + 8, 8, w, h, 36), "#000"); fill(() => rr(60, 0, w, h, 36), bg); ink(() => rr(60, 0, w, h, 36), 6);
  if (tag) text("ARI", 96, 36, 30, "#5a5468", 900, "left");
  text(txt, 100, (tag ? 46 : 22) + px * 0.75, px, INKC, 900, "left");
  x.restore();
}
// Ari's two messages stacked (top Y).
function ari(X, Y, a, px = 36) {
  them(M1, X, Y, a, px);
  them(M2, X, Y + px * 1.3 + 100, a, px + 14, "#ece7f5", false);
}
function mine(txt, X, Y, a, bg = "#ffd0d5", px = 50, tilt = 0) {
  if (a <= 0.01) return;
  x.save(); pop(X, Y, a, tilt); x.font = FONT(px, 900); const w = x.measureText(txt).width + 70, h = px * 1.7;
  fill(() => rr(-w / 2 + 7, -h / 2 + 7, w, h, h / 2.4), "#000"); fill(() => rr(-w / 2, -h / 2, w, h, h / 2.4), bg); ink(() => rr(-w / 2, -h / 2, w, h, h / 2.4), 6);
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = INKC; x.fillText(txt, 0, 3);
  x.restore();
}
// Ari's face (centre X, Y, radius R). mood: 1 = big smile, 0 = flat, -1 = sad. Short black hair + beanie.
function face(X, Y, R, a, mood = 0, tilt = 0) {
  if (a <= 0.01) return;
  x.save(); pop(X, Y, a, tilt);
  fill(() => circ(0, R * 0.05, R), "#c98d63"); ink(() => circ(0, R * 0.05, R), 7);
  // beanie: a dome over the top + a rolled band
  const cap = () => { x.moveTo(-R * 0.98, -R * 0.2); x.quadraticCurveTo(-R * 0.95, -R * 1.25, 0, -R * 1.22); x.quadraticCurveTo(R * 0.95, -R * 1.25, R * 0.98, -R * 0.2); x.closePath(); };
  fill(cap, VIOLET); ink(cap, 6);
  fill(() => rr(-R * 1.02, -R * 0.42, R * 2.04, R * 0.3, R * 0.12), "#7c5ce0"); ink(() => rr(-R * 1.02, -R * 0.42, R * 2.04, R * 0.3, R * 0.12), 5);
  fill(() => circ(0, -R * 1.25, R * 0.16), PINK); ink(() => circ(0, -R * 1.25, R * 0.16), 4);
  const ey = R * 0.14, ex = R * 0.33;
  x.strokeStyle = INKC; x.lineCap = "round";
  if (mood > 0.5) {
    x.lineWidth = R * 0.08; x.beginPath(); x.arc(-ex, ey + R * 0.04, R * 0.11, 1.1 * Math.PI, 1.9 * Math.PI); x.moveTo(ex + R * 0.11 * Math.cos(1.1 * Math.PI), ey + R * 0.04 + R * 0.11 * Math.sin(1.1 * Math.PI)); x.arc(ex, ey + R * 0.04, R * 0.11, 1.1 * Math.PI, 1.9 * Math.PI); x.stroke();
  } else { fill(() => circ(-ex, ey, R * 0.09), INKC); fill(() => circ(ex, ey, R * 0.09), INKC); }
  x.lineWidth = R * 0.07; x.beginPath();
  if (mood > 0.5) x.arc(0, R * 0.34, R * 0.3, 0.12 * Math.PI, 0.88 * Math.PI);
  else if (mood < -0.5) x.arc(0, R * 0.78, R * 0.24, 1.2 * Math.PI, 1.8 * Math.PI);
  else { x.moveTo(-R * 0.18, R * 0.58); x.lineTo(R * 0.18, R * 0.58); }
  x.stroke();
  x.restore();
}
// a TV with a play button and "EP 4" (centre X, Y, width R*2).
function tv(X, Y, R, a, tilt = 0, label = "EP 4") {
  if (a <= 0.01) return;
  x.save(); pop(X, Y, a, tilt);
  const w = R * 2, h = R * 1.25;
  x.strokeStyle = INKC; x.lineWidth = 8; x.lineCap = "round"; x.beginPath(); x.moveTo(-R * 0.3, -h / 2 - R * 0.35); x.lineTo(0, -h / 2); x.lineTo(R * 0.3, -h / 2 - R * 0.35); x.stroke();
  fill(() => rr(-w / 2 + 8, -h / 2 + 8, w, h, 26), "#000"); fill(() => rr(-w / 2, -h / 2, w, h, 26), "#2a2240"); ink(() => rr(-w / 2, -h / 2, w, h, 26), 7);
  fill(() => rr(-w / 2 + 22, -h / 2 + 22, w - 44, h - 44, 16), CYAN);
  const tri = () => { x.moveTo(-R * 0.18, -R * 0.24); x.lineTo(R * 0.28, 0); x.lineTo(-R * 0.18, R * 0.24); x.closePath(); };
  fill(tri, "#fff"); ink(tri, 6);
  fill(() => rr(w / 2 - R * 0.75, h / 2 - R * 0.48, R * 0.6, R * 0.32, 10), YELLOW); ink(() => rr(w / 2 - R * 0.75, h / 2 - R * 0.48, R * 0.6, R * 0.32, 10), 5);
  text(label, w / 2 - R * 0.45, h / 2 - R * 0.31, R * 0.17, INKC, 900);
  x.restore();
}
// a scoreboard "YOU 1 - ARI 0" (centre X, Y, width R*2).
function scoreboard(X, Y, R, a, tilt = 0) {
  if (a <= 0.01) return;
  x.save(); pop(X, Y, a, tilt);
  const w = R * 2, h = R * 0.9;
  fill(() => rr(-w / 2 + 8, -h / 2 + 8, w, h, 20), "#000"); fill(() => rr(-w / 2, -h / 2, w, h, 20), "#1d1733"); ink(() => rr(-w / 2, -h / 2, w, h, 20), 7);
  text("YOU", -R * 0.5, -h * 0.22, R * 0.2, "#fff", 900); text("ARI", R * 0.5, -h * 0.22, R * 0.2, "#fff", 900);
  text("1", -R * 0.5, h * 0.18, R * 0.38, LIME, 900); text("0", R * 0.5, h * 0.18, R * 0.38, RED, 900);
  x.strokeStyle = "#5a5468"; x.lineWidth = 5; x.beginPath(); x.moveTo(0, -h * 0.35); x.lineTo(0, h * 0.35); x.stroke();
  x.restore();
}
function shotScene(u) {
  const CH = at("s6", "wittly"), TH = at("s6", "three");
  const a = sm(-LEAD, 0.3, u), h = 760 + 30 * u, w = h * (1290 / 2796);
  panel(CX - w / 2 - 30, 380, w + 60, h + 60, a, (pw, ph) => {
    fill(() => x.rect(0, 0, pw, ph), "#000");
    x.save(); rr(30, 30, w, h, 30); x.clip(); if (SHOT.naturalWidth) x.drawImage(SHOT, 30, 30, w, h); x.restore();
  }, { tilt: -2 });
  nbox("SCREENSHOT THE CHAT", CX, 310, A0(u), LIME, INKC, 50);
  burst("MASKED", 770, 640, 110, sm(CH - 0.05, CH + 0.15, u), MINT, INKC, 64, 8);
  burst("3 REPLIES", 230, 1000, 115, sm(TH - 0.05, TH + 0.15, u), LIME, INKC, 54, -10);
}

const M1 = "started the show you told me about", M2 = "HOOKED!!";
function frame(t) {
  const { id, u } = sceneOf(t);
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, 1080, 1920);
  const wrong = id === "s2" || id === "s3";
  page(t, wrong ? "rgba(255,75,92,0.18)" : id === "s1" ? "rgba(95,212,240,0.18)" : id === "s7" ? "rgba(255,122,0,0.18)" : id === "s8" ? "rgba(200,255,61,0.12)" : "rgba(92,230,168,0.18)");
  if (id === "s8") return cta(u);
  x.save(); const z = 1 + 0.016 * Math.max(0, u); x.translate(CX, 760); x.scale(z, z); x.translate(-CX, -760);
  if (id === "s1") {
    const ST = at("s1", "started"), HO = at("s1", "hooked");
    nbox("THEY TOOK YOUR TIP", CX, 300, A0(u), CYAN, INKC, 70, -2);
    panel(90, 420, 820, 720, A0(u), (w, h) => {
      text("FROM: ARI  ·  9:15 PM", w / 2, 55, 38, "#8a8498", 900);
      face(w / 2, 280, 115, A0(u), 1);
      them(M1, 30, 450, A0(u) * (0.6 + 0.4 * sm(ST - 0.25, ST, u)), 31);
      them(M2, 30, 590, sm(HO - 0.2, HO, u), 46, "#ece7f5", false);
    });
    burst("HOOKED!", 790, 1130, 110, sm(HO - 0.05, HO + 0.15, u), YELLOW, INKC, 56, 8);
  }
  if (id === "s2") {
    const DO = at("s2", "don't"), TO = at("s2", "told");
    nbox("DON'T SEND THIS", CX, 300, A0(u), RED, "#fff", 66, -2);
    ari(60, 380, A0(u), 34);
    const jp = 1 + 0.14 * Math.sin(Math.PI * sm(TO - 0.05, TO + 0.3, u));
    x.save(); x.translate(CX, 830); x.scale(jp, jp); x.translate(-CX, -830);
    mine("told you.", CX, 830, A0(u) * (0.5 + 0.5 * sm(DO - 0.2, DO + 0.1, u)), "#ffd0d5", 120, -3);
    x.restore();
    burst("SMUG.", 300, 1100, 105, sm(TO - 0.05, TO + 0.15, u), CYAN, INKC, 64, -8);
    badge("x", 760, 1100, 70, sm(TO + 0.1, TO + 0.35, u), RED);
  }
  if (id === "s3") {
    const TW = at("s3", "two"), SC = at("s3", "score");
    nbox("KEEPING SCORE", CX, 300, A0(u), RED, "#fff", 74, -2);
    ari(60, 380, A0(u), 34);
    mine("told you.", 720, 700, A0(u), "#ffd0d5", 56, 2);
    const tw = sm(TW - 0.1, TW + 0.15, u);
    if (tw > 0.01) { x.save(); x.globalAlpha *= tw; text("2 WORDS", 720, 785, 40, "#ffd0d5", 900); x.restore(); }
    scoreboard(300, 1050, 170, sm(SC - 0.35, SC - 0.05, u), -5);
    face(790, 1060, 120, A0(u), u < SC - 0.2 ? 0 : -1, 3);
    burst("AWKWARD.", 520, 1290, 110, sm(SC - 0.05, SC + 0.15, u), VIOLET, INKC, 56, -6);
  }
  if (id === "s4") {
    const SH = at("s4", "share"), YE = at("s4", "yes"), FO = at("s4", "four");
    nbox("SHARE THE FUN", CX, 300, sm(-LEAD, Math.min(SH + 0.1, 0.15), u), MINT, INKC, 72);
    tv(CX, 600, 170, A0(u), -4, "EP 4");
    bubble(quote("s4", 3), 110, 860, 820, u, { a: sm(YE - 0.15, YE + 0.05, u), color: CYAN, label: "YOU", tail: "right", px: 66 });
    burst("HYPE!", 840, 470, 80, sm(YE - 0.05, YE + 0.15, u), LIME, INKC, 60, 8);
    burst("EP 4!", 180, 480, 76, sm(FO - 0.05, FO + 0.15, u), YELLOW, INKC, 60, -8);
  }
  if (id === "s5") {
    const TH = at("s5", "then"), TE = at("s5", "text"), TR = at("s5", "there");
    nbox("THEN ADD THIS", CX, 300, A0(u), YELLOW, INKC, 70, -3);
    mine("YES! Wait till episode four.", CX, 430, A0(u), CYAN, 44, 1);
    mine("Text me when you get there!", CX, 580, A0(u) * (0.6 + 0.4 * sm(TH, TE, u)), CYAN, 54, -2);
    tv(770, 1040, 120, A0(u), 6, "EP 4");
    const ra = sm(TR + 0.05, TR + 0.25, u);
    if (ra > 0.01) {
      x.save(); pop(470, 790, ra, -2);
      fill(() => circ(-330, 0, 40), YELLOW); ink(() => circ(-330, 0, 40), 5); text("A", -330, 2, 38, INKC, 900);
      fill(() => rr(-275, -50, 560, 100, 40), "#c9f7dd"); ink(() => rr(-275, -50, 560, 100, 40), 6);
      text("omg deal. no spoilers", 5, 3, 40, INKC, 900);
      x.restore();
      badge("ok", 870, 790, 56, ra, MINT);
    }
    face(290, 1060, 115, A0(u), 1, -4);
  }
  if (id === "s6") shotScene(u);
  if (id === "s7") {
    const SH = at("s7", "share"), KE = at("s7", "keep");
    nbox("SHARE THE FUN.", CX, 640, sm(SH - 0.25, SH, u), ORANGE, "#fff", 92, -3);
    nbox("KEEP IT GOING.", CX, 880, sm(KE - 0.25, KE, u), LIME, INKC, 96, 2);
  }
  x.restore();
}
// s8 brand card: wittly wordmark, FOLLOW / @WITTLYCHAT, APP COMING SOON. Text only.
function cta(u) {
  const [c1 = "FOLLOW", c2 = "@WITTLYCHAT"] = BRAND.cta || [];
  u += 0.25;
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
window.__hf.buildReady["wittly-show-comic"] = shotReady.then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
