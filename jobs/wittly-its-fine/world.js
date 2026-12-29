// wittly-its-fine (Wittly 21): a friend says sorry - "It's fine." (when it's not) vs honest + kind, then close it.
// STYLE: the Wittly comic world (same as wittly-hbd / wittly-vent / wittly-good-news): cream panels, ink borders,
// halftone, bubbles, bursts. s6 = the app's real import screen (demo chat, "2 masked"). Time only from hf-seek.
// All chats fictional (Noa).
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
// a message from Noa (left side): avatar N + grey bubble with a name tag, one or more lines (left edge X, top Y).
function noa(lines, X, Y, a, px = 60, bg = "#ece7f5", scale = 1) {
  if (a <= 0.01) return;
  if (typeof lines === "string") lines = [lines];
  x.save(); x.translate(X, Y); x.scale(scale, scale); const s = 0.8 + 0.2 * back(0, 1, a); x.scale(s, s); x.globalAlpha *= cl(a * 2.5);
  x.font = FONT(px, 900); const w = Math.max(...lines.map((l) => x.measureText(l).width)) + 80, lh = px * 1.2, h = lines.length * lh + 80;
  fill(() => circ(0, h - 40, 40), PINK); ink(() => circ(0, h - 40, 40), 5); text("N", 0, h - 38, 40, INKC, 900);
  fill(() => rr(60 + 8, 8, w, h, 36), "#000"); fill(() => rr(60, 0, w, h, 36), bg); ink(() => rr(60, 0, w, h, 36), 6);
  text("NOA", 96, 36, 30, "#5a5468", 900, "left");
  lines.forEach((l, i) => text(l, 100, 52 + lh * (i + 0.5), px, INKC, 900, "left"));
  x.restore();
}
// a small chat bubble from YOU (right side) with fixed text (centre X,Y)
function mine(txt, X, Y, a, bg = "#ffd0d5", px = 50, tilt = 0) {
  if (a <= 0.01) return;
  x.save(); pop(X, Y, a, tilt); x.font = FONT(px, 900); const w = x.measureText(txt).width + 70, h = px * 1.7;
  fill(() => rr(-w / 2 + 7, -h / 2 + 7, w, h, h / 2.4), "#000"); fill(() => rr(-w / 2, -h / 2, w, h, h / 2.4), bg); ink(() => rr(-w / 2, -h / 2, w, h, h / 2.4), 6);
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = INKC; x.fillText(txt, 0, 3); x.restore();
}
// the feeling you bottled up: a jar labelled IT'S FINE that fills red, then cracks (centre X, bottom Y)
function jar(X, Y, fillLv, crack) {
  const w = 300, h = 380;
  x.save(); x.translate(X, Y);
  fill(() => rr(-w / 2 + 10, -h + 10, w, h, 40), "#000");
  fill(() => rr(-w / 2, -h, w, h, 40), "#f3fbff");
  x.save(); rr(-w / 2, -h, w, h, 40); x.clip();
  const lv = h * cl(fillLv); fill(() => x.rect(-w / 2, -lv, w, lv), RED);
  fill(() => x.rect(-w / 2, -lv, w, 14), "#ff8a95");
  x.restore();
  ink(() => rr(-w / 2, -h, w, h, 40), 8);
  fill(() => rr(-w / 2 - 20, -h - 60, w + 40, 70, 16), VIOLET); ink(() => rr(-w / 2 - 20, -h - 60, w + 40, 70, 16), 7);
  fill(() => x.rect(-w / 2 + 30, -h / 2 - 50, w - 60, 100), YELLOW); ink(() => x.rect(-w / 2 + 30, -h / 2 - 50, w - 60, 100), 6);
  text("IT'S FINE", 0, -h / 2 + 2, 50, INKC, 900);
  if (crack > 0.01) {
    x.globalAlpha *= cl(crack * 2); x.strokeStyle = INKC; x.lineWidth = 8; x.lineCap = "round"; x.beginPath();
    x.moveTo(-60, -h); x.lineTo(-20, -h + 90); x.lineTo(-70, -h + 160); x.lineTo(-10, -h + 250);
    x.moveTo(80, -h + 20); x.lineTo(40, -h + 110); x.lineTo(95, -h + 190);
    x.stroke();
  }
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

const SORRY = ["So sorry I missed", "your party!!"];
function frame(t) {
  const { id, u } = sceneOf(t);
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, 1080, 1920);
  const wrong = id === "s2" || id === "s3";
  page(t, wrong ? "rgba(255,75,92,0.18)" : id === "s1" ? "rgba(255,217,58,0.16)" : id === "s7" ? "rgba(255,122,0,0.18)" : id === "s8" ? "rgba(200,255,61,0.12)" : "rgba(92,230,168,0.18)");
  if (id === "s8") return cta(u);
  x.save(); const z = 1 + 0.016 * Math.max(0, u); x.translate(CX, 760); x.scale(z, z); x.translate(-CX, -760);
  if (id === "s1") {
    const SO = at("s1", "sorry"), PA = at("s1", "party");
    pill("SHE SAYS SORRY", 300, ORANGE, sm(-LEAD, 0.2, u));
    panel(90, 480, 820, 440, sm(-LEAD, -LEAD + 0.12, u), (w, h) => {
      noa(SORRY, 90, 100, sm(-LEAD + 0.05, 0.3, u), 62);
    });
    burst("OOF.", 760, 1010, 105, sm(PA - 0.05, PA + 0.15, u), YELLOW, INKC, 70, 8);
  }
  if (id === "s2") {
    const D = at("s2", "don't"), FI = at("s2", "fine"), NO = at("s2", "not");
    nbox("DON'T REPLY:", CX, 320, sm(D - 0.1, D + 0.1, u), RED, "#fff", 60);
    panel(90, 400, 820, 640, sm(-LEAD, -LEAD + 0.12, u), (w, h) => {
      noa(SORRY, 110, 70, 1, 52);
      mine("it's fine.", 560, 450, sm(FI - 0.25, FI, u), "#ffd0d5", 72);
    });
    badge("x", 230, 1130, 64, sm(NO - 0.05, NO + 0.2, u), RED);
    burst("IT'S NOT.", 760, 1130, 110, sm(NO - 0.05, NO + 0.15, u), CYAN, INKC, 64, 8);
  }
  if (id === "s3") {
    const ST = at("s3", "stays"), CO = at("s3", "comes"), LA = at("s3", "later");
    nbox("IT STAYS WITH YOU", CX, 320, sm(ST - 0.15, ST + 0.05, u), YELLOW, INKC, 56);
    panel(90, 400, 820, 680, sm(-LEAD, -LEAD + 0.12, u), (w, h) => {
      jar(250, 600, 0.15 + 0.8 * sm(ST, CO, u), sm(CO - 0.05, CO + 0.15, u));
      mine("and ANOTHER", 590, 150, sm(LA - 0.2, LA + 0.05, u), "#ffd0d5", 50, 3);
      mine("thing...", 620, 260, sm(LA - 0.1, LA + 0.15, u), "#ffd0d5", 50, -2);
    });
    burst("BOOM.", 760, 1150, 115, sm(LA - 0.05, LA + 0.15, u), RED, "#fff", 72, 8);
  }
  if (id === "s4") {
    const HO = at("s4", "honest"), TH = at("s4", "thanks"), THE = at("s4", "there");
    nbox("HONEST + KIND", CX, 300, sm(HO - 0.15, HO + 0.05, u), MINT, INKC, 60);
    noa(SORRY, 150, 390, sm(-LEAD, 0.1, u), 56);
    burst("BE REAL", 760, 1110, 95, sm(HO - 0.05, HO + 0.15, u) * (1 - sm(TH - 0.1, TH + 0.1, u)), YELLOW, INKC, 60, 8);
    bubble(quote("s4", 4), 110, 640, 820, u, { a: sm(TH - 0.25, TH, u), color: CYAN, label: "YOU", tail: "right", px: 64 });
    const ra = sm(THE + 0.1, THE + 0.35, u);
    if (ra > 0.01) {
      x.save(); pop(420, 1095, ra, -3);
      fill(() => circ(-250, 0, 40), PINK); ink(() => circ(-250, 0, 40), 5); text("N", -250, 2, 38, INKC, 900);
      fill(() => rr(-195, -50, 500, 100, 40), "#c9f7dd"); ink(() => rr(-195, -50, 500, 100, 40), 6);
      text("missed you too!!", 55, 3, 48, INKC, 900);
      x.restore();
      badge("ok", 840, 1095, 60, ra, MINT);
    }
  }
  if (id === "s5") {
    const CL = at("s5", "close"), GO = at("s5", "good"), CF = at("s5", "coffee"), WE = at("s5", "week");
    nbox("THEN CLOSE IT", CX, 300, sm(CL - 0.15, CL + 0.05, u), LIME, INKC, 84, -3);
    noa("missed you too!!", 130, 400, sm(-LEAD, 0.1, u), 50, "#c9f7dd");
    mine("We're good.", CX + 60, 620, sm(GO - 0.2, GO + 0.05, u), CYAN, 70, -2);
    mine("Coffee this week?", CX + 20, 790, sm(CF - 0.2, CF + 0.05, u), CYAN, 70, 2);
    const ra = sm(WE + 0.15, WE + 0.4, u);
    if (ra > 0.01) {
      x.save(); pop(400, 990, ra, 3);
      fill(() => circ(-200, 0, 40), PINK); ink(() => circ(-200, 0, 40), 5); text("N", -200, 2, 38, INKC, 900);
      fill(() => rr(-145, -50, 420, 100, 40), "#ece7f5"); ink(() => rr(-145, -50, 420, 100, 40), 6);
      text("YES. my treat!", 65, 3, 46, INKC, 900);
      x.restore();
    }
  }
  if (id === "s6") shotScene(u);
  if (id === "s7") {
    const SA = at("s7", "say"), FE = at("s7", "feel"), KE = at("s7", "keep");
    nbox("SAY HOW", CX, 620, sm(SA - 0.1, SA + 0.1, u), ORANGE, "#fff", 120, -3);
    nbox("YOU FEEL.", CX, 850, sm(FE - 0.25, FE, u), ORANGE, "#fff", 120, 2);
    pill("KEEP THE FRIEND", 1060, VIOLET, sm(KE - 0.2, KE + 0.05, u), "#0b0814", 54);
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
  x.save(); x.globalAlpha = k1; text(c1, CX, 740 + (1 - k1) * 30, 120, "#fff", 900); x.restore();
  x.save(); x.globalAlpha = k2; x.font = FONT(110, 900); const w = Math.min(880, x.measureText(c2).width + 60);
  fill(() => rr(CX - w / 2, 800 + (1 - k2) * 30, w, 160, 40), LIME);
  const px = Math.min(110, ((w - 60) / x.measureText(c2).width) * 110);
  text(c2, CX, 884 + (1 - k2) * 30, px, "#0b0814", 900); x.restore();
  if (BRAND.sub) pill(BRAND.sub, 1060, VIOLET, sm(0.4, 0.7, u), "#0b0814", 44);
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["wittly-its-fine-comic"] = shotReady.then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
