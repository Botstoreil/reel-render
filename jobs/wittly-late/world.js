// wittly-late (Wittly 34): "running 20 min late, sorry!" -> "ugh. again?" makes the night tense;
// keep it easy + offer to order his coffee. STYLE: the Wittly comic world (same as wittly-idk). Time only from hf-seek.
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

// ---- this reel: wittly-late (Wittly 34) ----
// Kai is running late; "ugh. again?" makes him stress and the night starts tense. Keep it easy + offer his coffee.
// Fictional chat (Kai). s6 = the app's real import screen (demo chat, "2 masked").
const SHOT = new Image(); SHOT.src = "assets/import.png";
const shotReady = new Promise((res) => { if (SHOT.complete && SHOT.naturalWidth) res(); else { SHOT.onload = res; SHOT.onerror = res; } });
// a message from Kai (left side): avatar K + grey bubble with a name tag (local coords, left edge X, top Y).
function nia(txt, X, Y, a, px = 60, bg = "#ece7f5") {
  if (a <= 0.01) return;
  x.save(); x.translate(X, Y); const s = 0.8 + 0.2 * back(0, 1, a); x.scale(s, s); x.globalAlpha *= cl(a * 2.5);
  x.font = FONT(px, 900); const w = x.measureText(txt).width + 80, h = px * 1.3 + 80;
  fill(() => circ(0, h - 40, 40), VIOLET); ink(() => circ(0, h - 40, 40), 5); text("K", 0, h - 38, 40, INKC, 900);
  fill(() => rr(60 + 8, 8, w, h, 36), "#000"); fill(() => rr(60, 0, w, h, 36), bg); ink(() => rr(60, 0, w, h, 36), 6);
  text("KAI", 96, 36, 30, "#5a5468", 900, "left");
  text(txt, 100, 46 + px * 0.75, px, INKC, 900, "left");
  x.restore();
}
function mine(txt, X, Y, a, bg = "#ffd0d5", px = 50, tilt = 0) {
  if (a <= 0.01) return;
  x.save(); pop(X, Y, a, tilt); x.font = FONT(px, 900); const w = x.measureText(txt).width + 70, h = px * 1.7;
  fill(() => rr(-w / 2 + 7, -h / 2 + 7, w, h, h / 2.4), "#000"); fill(() => rr(-w / 2, -h / 2, w, h, h / 2.4), bg); ink(() => rr(-w / 2, -h / 2, w, h, h / 2.4), 6);
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = INKC; x.fillText(txt, 0, 3);
  x.restore();
}
// Kai's face (centre X, Y, radius R). mood: 1 = smile, 0 = flat, -1 = worried. sweat = 0..1. Short spiky hair.
function face(X, Y, R, a, mood = 0, sweat = 0, tilt = 0) {
  if (a <= 0.01) return;
  x.save(); pop(X, Y, a, tilt);
  fill(() => circ(8, 8, R), "#000");
  fill(() => circ(0, 0, R), "#e2a878"); ink(() => circ(0, 0, R), 7);
  x.fillStyle = "#1e1a2e"; x.beginPath(); x.moveTo(-R * 0.95, -R * 0.3);
  for (let i = 0; i <= 8; i++) { const ang = Math.PI * (1.08 + i * 0.105); const rad = i % 2 ? R * 1.18 : R * 1.0; x.lineTo(Math.cos(ang) * rad, -R * 0.08 + Math.sin(ang) * rad); }
  x.quadraticCurveTo(R * 0.1, -R * 0.55, -R * 0.95, -R * 0.3); x.fill();
  ink(() => x.arc(0, 0, R, Math.PI * 1.08, Math.PI * 1.92), 7);
  const ey = -R * 0.02, ex = R * 0.32, er = R * 0.09;
  fill(() => circ(-ex, ey, er), INKC); fill(() => circ(ex, ey, er), INKC);
  x.strokeStyle = INKC; x.lineWidth = R * 0.07; x.lineCap = "round";
  if (mood < -0.5) {
    x.beginPath(); x.moveTo(-ex - R * 0.16, ey - R * 0.2); x.lineTo(-ex + R * 0.14, ey - R * 0.3);
    x.moveTo(ex + R * 0.16, ey - R * 0.2); x.lineTo(ex - R * 0.14, ey - R * 0.3); x.stroke();
  }
  fill(() => circ(-R * 0.55, R * 0.25, R * 0.12), "rgba(255,90,120,0.35)"); fill(() => circ(R * 0.55, R * 0.25, R * 0.12), "rgba(255,90,120,0.35)");
  x.beginPath();
  if (mood > 0.5) x.arc(0, R * 0.2, R * 0.3, 0.15 * Math.PI, 0.85 * Math.PI);
  else if (mood < -0.5) { x.moveTo(-R * 0.25, R * 0.48); x.quadraticCurveTo(-R * 0.12, R * 0.36, 0, R * 0.46); x.quadraticCurveTo(R * 0.12, R * 0.56, R * 0.25, R * 0.44); }
  else { x.moveTo(-R * 0.2, R * 0.42); x.lineTo(R * 0.2, R * 0.42); }
  x.stroke();
  if (sweat > 0.01) {
    x.save(); x.globalAlpha *= cl(sweat * 2); x.translate(R * 0.82, -R * 0.35 + sweat * R * 0.15);
    x.beginPath(); x.moveTo(0, -R * 0.22); x.quadraticCurveTo(R * 0.16, 0, 0, R * 0.1); x.quadraticCurveTo(-R * 0.16, 0, 0, -R * 0.22);
    x.fillStyle = CYAN; x.fill(); x.lineWidth = 4; x.strokeStyle = INKC; x.stroke(); x.restore();
  }
  x.restore();
}
// a taco: yellow half-moon shell with lettuce, tomato and meat (centre X, Y, size R).
function taco(X, Y, R, a, tilt = -8) {
  if (a <= 0.01) return;
  x.save(); pop(X, Y, a, tilt);
  fill(() => { x.save(); x.translate(8, 8); x.arc(0, 0, R, Math.PI, 0); x.closePath(); x.restore(); }, "#000");
  for (let i = 0; i < 7; i++) fill(() => circ(-R * 0.75 + i * R * 0.25, -R * 0.08, R * 0.16), i % 2 ? "#5cc35a" : "#7a4a2a");
  for (let i = 0; i < 3; i++) fill(() => circ(-R * 0.45 + i * R * 0.45, -R * 0.2, R * 0.11), RED);
  fill(() => { x.arc(0, 0, R, Math.PI, 0); x.closePath(); }, "#f5c242"); ink(() => { x.arc(0, 0, R, Math.PI, 0); x.closePath(); }, 7);
  x.fillStyle = "rgba(160,100,20,0.35)"; for (let i = 0; i < 5; i++) { circ(-R * 0.5 + i * R * 0.25, -R * 0.45 + (i % 2) * R * 0.15, R * 0.05); x.fill(); }
  x.restore();
}
// a ramen bowl: red bowl, noodles, egg half, steam (centre X, Y, size R).
function ramen(X, Y, R, a, u = 0, tilt = 6) {
  if (a <= 0.01) return;
  x.save(); pop(X, Y, a, tilt);
  x.strokeStyle = "rgba(255,255,255,0.7)"; x.lineWidth = 8; x.lineCap = "round";
  for (let i = 0; i < 3; i++) { const sx = -R * 0.4 + i * R * 0.4, o = Math.sin(u * 4 + i) * 10; x.beginPath(); x.moveTo(sx, -R * 0.35); x.bezierCurveTo(sx + 25 + o, -R * 0.6, sx - 25 - o, -R * 0.8, sx + o, -R * 1.05); x.stroke(); }
  fill(() => x.ellipse(0, 0, R * 1.05, R * 0.25, 0, 0, TAU), "#f3e1b0");
  x.strokeStyle = "#e7b94a"; x.lineWidth = 7;
  for (let i = 0; i < 4; i++) { x.beginPath(); for (let j = 0; j <= 10; j++) { const xx = -R * 0.8 + j * R * 0.16; x.lineTo(xx, -R * 0.02 + Math.sin(j * 1.4 + i) * 7 + i * 6 - 10); } x.stroke(); }
  fill(() => circ(R * 0.45, -R * 0.05, R * 0.2), "#fff"); fill(() => circ(R * 0.45, -R * 0.05, R * 0.1), "#ffb020");
  fill(() => { x.save(); x.translate(8, 8); x.moveTo(-R * 1.1, 0); x.quadraticCurveTo(0, R * 1.45, R * 1.1, 0); x.closePath(); x.restore(); }, "#000");
  fill(() => { x.moveTo(-R * 1.1, 0); x.quadraticCurveTo(0, R * 1.45, R * 1.1, 0); x.closePath(); }, RED);
  ink(() => { x.moveTo(-R * 1.1, 0); x.quadraticCurveTo(0, R * 1.45, R * 1.1, 0); x.closePath(); }, 7);
  x.strokeStyle = "#fff"; x.lineWidth = 6; x.beginPath(); x.moveTo(-R * 0.5, R * 0.35); x.lineTo(R * 0.5, R * 0.35); x.stroke();
  x.strokeStyle = "#8a5a2a"; x.lineWidth = 10; x.beginPath(); x.moveTo(R * 0.2, -R * 0.1); x.lineTo(R * 1.2, -R * 0.9); x.moveTo(R * 0.35, -R * 0.05); x.lineTo(R * 1.35, -R * 0.8); x.stroke();
  x.restore();
}
// a cafe table for two: round top, one leg, two chairs, a RESERVED card that pops on (centre X, Y, size R).
function table(X, Y, R, a, card = 0) {
  if (a <= 0.01) return;
  x.save(); pop(X, Y, a, 0);
  for (const s of [-1, 1]) { fill(() => rr(s * R * 1.15 - R * 0.22, -R * 0.55, R * 0.44, R * 1.25, 18), "#000"); fill(() => rr(s * R * 1.15 - R * 0.25, -R * 0.6, R * 0.44, R * 1.25, 18), VIOLET); ink(() => rr(s * R * 1.15 - R * 0.25, -R * 0.6, R * 0.44, R * 1.25, 18), 6); }
  fill(() => x.rect(-R * 0.08, 0, R * 0.16, R * 0.75), "#5a3a22"); ink(() => x.rect(-R * 0.08, 0, R * 0.16, R * 0.75), 6);
  fill(() => x.ellipse(0, R * 0.78, R * 0.45, R * 0.1, 0, 0, TAU), "#5a3a22"); ink(() => x.ellipse(0, R * 0.78, R * 0.45, R * 0.1, 0, 0, TAU), 6);
  fill(() => x.ellipse(8, 8, R, R * 0.28, 0, 0, TAU), "#000");
  fill(() => x.ellipse(0, 0, R, R * 0.28, 0, 0, TAU), "#c98a4b"); ink(() => x.ellipse(0, 0, R, R * 0.28, 0, 0, TAU), 7);
  if (card > 0.01) {
    x.save(); x.translate(0, -R * 0.22); const s = back(0, 1, card); x.scale(s, s); x.globalAlpha *= cl(card * 2.5);
    fill(() => { x.moveTo(-R * 0.42, R * 0.12); x.lineTo(-R * 0.3, -R * 0.32); x.lineTo(R * 0.3, -R * 0.32); x.lineTo(R * 0.42, R * 0.12); x.closePath(); }, "#fff");
    ink(() => { x.moveTo(-R * 0.42, R * 0.12); x.lineTo(-R * 0.3, -R * 0.32); x.lineTo(R * 0.3, -R * 0.32); x.lineTo(R * 0.42, R * 0.12); x.closePath(); }, 5);
    text("RESERVED", 0, -R * 0.1, R * 0.13, INKC, 900); x.restore();
  }
  x.restore();
}
// a takeaway coffee cup with a lime sleeve and steam (centre X, Y, size R).
function coffee(X, Y, R, a, u = 0, tilt = 6) {
  if (a <= 0.01) return;
  x.save(); pop(X, Y, a, tilt);
  x.strokeStyle = "rgba(255,255,255,0.75)"; x.lineWidth = 8; x.lineCap = "round";
  for (let i = 0; i < 2; i++) { const sx = -R * 0.2 + i * R * 0.4, o = Math.sin(u * 4 + i) * 10; x.beginPath(); x.moveTo(sx, -R * 1.05); x.bezierCurveTo(sx + 25 + o, -R * 1.3, sx - 25 - o, -R * 1.5, sx + o, -R * 1.75); x.stroke(); }
  const cup = () => { x.moveTo(-R * 0.6, -R * 0.75); x.lineTo(R * 0.6, -R * 0.75); x.lineTo(R * 0.45, R); x.lineTo(-R * 0.45, R); x.closePath(); };
  fill(() => { x.save(); x.translate(8, 8); cup(); x.restore(); }, "#000"); fill(cup, "#fff"); ink(cup, 7);
  fill(() => rr(-R * 0.7, -R * 1.0, R * 1.4, R * 0.3, 10), "#3a2a40"); ink(() => rr(-R * 0.7, -R * 1.0, R * 1.4, R * 0.3, 10), 6);
  const sl = () => { x.moveTo(-R * 0.56, -R * 0.2); x.lineTo(R * 0.56, -R * 0.2); x.lineTo(R * 0.5, R * 0.45); x.lineTo(-R * 0.5, R * 0.45); x.closePath(); };
  fill(sl, LIME); ink(sl, 6);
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

function frame(t) {
  const { id, u } = sceneOf(t);
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, 1080, 1920);
  const wrong = id === "s2" || id === "s3";
  page(t, wrong ? "rgba(255,75,92,0.18)" : id === "s1" ? "rgba(255,217,58,0.16)" : id === "s7" ? "rgba(255,122,0,0.18)" : id === "s8" ? "rgba(200,255,61,0.12)" : "rgba(92,230,168,0.18)");
  if (id === "s8") return cta(u);
  x.save(); const z = 1 + 0.016 * Math.max(0, u); x.translate(CX, 760); x.scale(z, z); x.translate(-CX, -760);
  if (id === "s1") {
    const RU = at("s1", "running"), TW = at("s1", "twenty"), SO = at("s1", "sorry");
    nbox("RUNNING LATE", CX, 300, A0(u), YELLOW, INKC, 76, -2);
    panel(90, 420, 820, 740, A0(u), (w, h) => {
      text("FROM: KAI  ·  6:52 PM", w / 2, 55, 38, "#8a8498", 900);
      face(w / 2, 260, 115, A0(u), 0, sm(SO - 0.2, SO + 0.2, u));
      nia("running 20 min late", 60, 430, A0(u) * (0.6 + 0.4 * sm(RU - 0.25, RU, u)), 50);
      nia("sorry!!", 60, 590, sm(SO - 0.25, SO, u), 50);
    });
    burst("20 MIN!", 800, 1150, 105, sm(TW - 0.05, TW + 0.15, u), YELLOW, INKC, 62, 8);
  }
  if (id === "s2") {
    const DO = at("s2", "don't"), AG = at("s2", "again");
    nbox("DON'T SEND THIS", CX, 300, A0(u), RED, "#fff", 66, -2);
    nia("running 20 min late", 110, 410, A0(u), 40);
    const jp = 1 + 0.14 * Math.sin(Math.PI * sm(AG - 0.05, AG + 0.3, u));
    x.save(); x.translate(CX, 760); x.scale(jp, jp); x.translate(-CX, -760);
    mine("ugh. again?", CX, 760, A0(u) * (0.5 + 0.5 * sm(DO - 0.2, DO + 0.1, u)), "#ffd0d5", 96, -3);
    x.restore();
    burst("HARSH.", 300, 1050, 105, sm(AG - 0.05, AG + 0.15, u), YELLOW, INKC, 60, -8);
    badge("x", 760, 1050, 70, sm(AG + 0.1, AG + 0.35, u), RED);
  }
  if (id === "s3") {
    const ST = at("s3", "stressed"), RU = at("s3", "rushing"), TE = at("s3", "tense");
    nbox("GUILT TRIP", CX, 300, A0(u), RED, "#fff", 72, -2);
    // the guilt lands: your "ugh. again?" on top, his panicked apologies stack under it
    mine("ugh. again?", 660, 450, A0(u), "#ffd0d5", 48, 2);
    nia("so sorry!! i know", 110, 540, sm(ST - 0.3, ST - 0.05, u), 40);
    nia("running!! almost there", 110, 680, sm(RU - 0.3, RU - 0.05, u), 40);
    face(760, 960, 140, A0(u), -1, sm(ST - 0.2, TE + 0.3, u), 3);
    burst("TENSE.", 300, 990, 115, sm(TE - 0.05, TE + 0.15, u), RED, "#fff", 64, -8);
  }
  if (id === "s4") {
    const KE = at("s4", "keep"), GR = at("s4", "grab"), TA = at("s4", "table"), NO = at("s4", "no");
    nbox("KEEP IT EASY", CX, 300, sm(-LEAD, Math.min(KE + 0.1, 0.15), u), MINT, INKC, 70);
    table(CX, 620, 170, A0(u), sm(TA - 0.1, TA + 0.1, u));
    bubble(quote("s4", 3), 110, 860, 820, u, { a: A0(u), color: CYAN, label: "YOU", tail: "right", px: 70 });
    burst("BREATHE.", 220, 470, 78, sm(KE + 0.1, KE + 0.3, u) * (1 - sm(NO - 0.1, NO + 0.1, u)), MINT, INKC, 50, -8);
    burst("CALM.", 840, 470, 72, sm(TA + 0.05, TA + 0.25, u), LIME, INKC, 56, 8);
  }
  if (id === "s5") {
    const WA = at("s5", "want"), CO = at("s5", "coffee");
    nbox("THEN ADD THIS", CX, 300, A0(u), YELLOW, INKC, 70, -3);
    mine("No stress! I'll grab us a table.", CX, 430, A0(u), CYAN, 40, 1);
    mine("Want me to order", 620, 560, sm(WA - 0.2, WA + 0.02, u), CYAN, 58, -2);
    mine("your coffee?", 680, 680, sm(CO - 0.35, CO - 0.1, u), CYAN, 58, 2);
    coffee(210, 650, 95, sm(CO - 0.15, CO + 0.05, u), u, -8);
    const ra = sm(CO + 0.05, CO + 0.22, u);
    if (ra > 0.01) {
      x.save(); pop(470, 860, ra, -2);
      fill(() => circ(-300, 0, 40), VIOLET); ink(() => circ(-300, 0, 40), 5); text("K", -300, 2, 38, INKC, 900);
      fill(() => rr(-245, -50, 500, 100, 40), "#c9f7dd"); ink(() => rr(-245, -50, 500, 100, 40), 6);
      text("yes!! you're the best", 5, 3, 46, INKC, 900);
      x.restore();
      badge("ok", 840, 860, 56, ra, MINT);
    }
    face(290, 1100, 115, A0(u), sm(CO - 0.1, CO + 0.1, u) > 0.5 ? 1 : 0, 0, -4);
    burst("NIGHT SAVED!", 730, 1100, 120, sm(CO + 0.1, CO + 0.3, u), LIME, INKC, 54, 6);
  }
  if (id === "s6") shotScene(u);
  if (id === "s7") {
    const EA = at("s7", "easy"), BE = at("s7", "better");
    nbox("EASY REPLY.", CX, 640, sm(EA - 0.25, EA, u), ORANGE, "#fff", 96, -3);
    nbox("BETTER NIGHT.", CX, 880, sm(BE - 0.25, BE, u), LIME, INKC, 96, 2);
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
window.__hf.buildReady["wittly-late-comic"] = shotReady.then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
