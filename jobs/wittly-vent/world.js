// wittly-vent (Wittly 19): a friend's long vent message - "that sucks" + subject change vs reply to one detail.
// STYLE: the Wittly comic world (same as wittly-hbd / wittly-ex-saw): cream panels, ink borders, halftone, bubbles, bursts.
// s6 = the app's real import screen (demo chat, "2 masked"). Time only from hf-seek.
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
// line widths of the friend's long message (drawn as grey text lines, no real words)
const LINES = [0.92, 0.8, 0.95, 0.7, 0.88, 0.97, 0.6, 0.85, 0.9, 0.75, 0.93, 0.68, 0.86, 0.95, 0.72, 0.9, 0.82, 0.97, 0.64, 0.5];
// the friend's long vent bubble: avatar S + a tall bubble whose text lines appear one by one (local coords)
function vent(X, Y, w, nShown, a, lh = 30, n = 20) {
  if (a <= 0.01) return;
  x.save(); x.globalAlpha *= cl(a * 2.5);
  fill(() => circ(X - 50, Y + 30, 32), PINK); ink(() => circ(X - 50, Y + 30, 32), 5); text("S", X - 50, Y + 32, 30, INKC, 900);
  const h = 70 + n * lh;
  fill(() => rr(X + 8, Y + 8, w, h, 34), "#000"); fill(() => rr(X, Y, w, h, 34), "#ece7f5"); ink(() => rr(X, Y, w, h, 34), 6);
  text("SAM", X + 34, Y + 34, 30, "#5a5468", 900, "left");
  for (let i = 0; i < n; i++) {
    const q = cl(nShown - i); if (q <= 0) break;
    x.save(); x.globalAlpha *= q; fill(() => rr(X + 34, Y + 62 + i * lh, (w - 68) * LINES[i], lh * 0.45, lh * 0.22), "#9d96ad"); x.restore();
  }
  x.restore();
}
// a small chat bubble from YOU (right side) with fixed text (local coords, centre X,Y)
function mine(txt, X, Y, a, bg = "#ffd0d5", px = 50, tilt = 0) {
  if (a <= 0.01) return;
  x.save(); pop(X, Y, a, tilt); x.font = FONT(px, 900); const w = x.measureText(txt).width + 70, h = px * 1.7;
  fill(() => rr(-w / 2 + 7, -h / 2 + 7, w, h, h / 2.4), "#000"); fill(() => rr(-w / 2, -h / 2, w, h, h / 2.4), bg); ink(() => rr(-w / 2, -h / 2, w, h, h / 2.4), 6);
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = INKC; x.fillText(txt, 0, 3); x.restore();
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
  const wrong = id === "s1" || id === "s2" || id === "s3";
  page(t, wrong ? "rgba(255,75,92,0.18)" : id === "s7" ? "rgba(255,122,0,0.18)" : id === "s8" ? "rgba(200,255,61,0.12)" : "rgba(92,230,168,0.18)");
  if (id === "s8") return cta(u);
  x.save(); const z = 1 + 0.016 * Math.max(0, u); x.translate(CX, 760); x.scale(z, z); x.translate(-CX, -760);
  if (id === "s1") {
    const LO = at("s1", "long"), RO = at("s1", "rough");
    pill("A LONG MESSAGE", 300, RED, sm(-LEAD, 0.2, u));
    panel(90, 400, 820, 700, sm(-LEAD, -LEAD + 0.12, u), (w, h) => {
      vent(110, 30, 660, 4 + 16 * sm(-LEAD, RO + 0.6, u), 1, 30, 20);
    });
    burst("ROUGH DAY", 760, 1150, 115, sm(RO - 0.05, RO + 0.15, u), YELLOW, INKC, 58, 8);
  }
  if (id === "s2") {
    const D = at("s2", "don't"), TH = at("s2", "that"), SU = at("s2", "sucks");
    nbox("DON'T REPLY:", CX, 320, sm(D - 0.1, D + 0.1, u), RED, "#fff", 60);
    panel(90, 400, 820, 640, sm(-LEAD, -LEAD + 0.12, u), (w, h) => {
      vent(110, 30, 560, 20, 1, 13, 20);
      mine("that sucks", 520, 470, sm(TH - 0.1, TH + 0.15, u), "#ffd0d5", 72);
    });
    badge("x", 230, 1120, 64, sm(SU - 0.05, SU + 0.2, u), RED);
    burst("NOPE.", 760, 1120, 105, sm(SU - 0.05, SU + 0.15, u), CYAN, INKC, 70, 8);
  }
  if (id === "s3") {
    const LI = at("s3", "lines"), WO = at("s3", "words"), RE = at("s3", "back");
    panel(90, 400, 820, 640, sm(-LEAD, -LEAD + 0.12, u), (w, h) => {
      vent(110, 30, 370, 20, 1, 26, 20);
      mine("that sucks", 660, 540, sm(WO - 0.15, WO + 0.1, u), "#ffd0d5", 40);
      // size labels
      const la = sm(LI - 0.1, LI + 0.15, u);
      if (la > 0.01) { x.save(); x.globalAlpha *= la; text("20 LINES", 660, 150, 56, RED, 900); x.restore(); }
      const wa = sm(WO - 0.1, WO + 0.15, u);
      if (wa > 0.01) { x.save(); x.globalAlpha *= wa; text("2 WORDS", 660, 440, 56, RED, 900); x.restore(); }
    });
    nbox("FEELS UNREAD", CX, 320, sm(RE - 0.1, RE + 0.1, u), YELLOW, INKC, 56);
    burst("OUCH.", 760, 1120, 105, sm(RE - 0.05, RE + 0.15, u), RED, "#fff", 70, 8);
    badge("x", 230, 1120, 64, sm(RE - 0.05, RE + 0.2, u), RED);
  }
  if (id === "s4") {
    const RP = at("s4", "reply"), WA = W.s4.words[4].start, UN = at("s4", "unfair");
    nbox("ONE DETAIL.", CX, 300, sm(RP - 0.1, RP + 0.1, u), MINT, INKC, 60);
    // Sam's long message, small, with one line picked out in yellow on "detail"
    const DE = at("s4", "detail"), fade = sm(WA - 0.2, WA + 0.2, u);
    x.save(); x.globalAlpha *= 1 - 0.55 * fade;
    vent(170, 380, 520, 20, sm(-LEAD, 0.1, u), 12, 20);
    const hl = sm(DE - 0.15, DE + 0.15, u);
    if (hl > 0.01) { x.save(); x.globalAlpha *= hl; fill(() => rr(196, 380 + 58 + 7 * 12, 470 * hl, 14, 7), YELLOW); ink(() => rr(196, 380 + 58 + 7 * 12, 470 * hl, 14, 7), 3); x.restore(); }
    x.restore();
    bubble(quote("s4", 4), 110, 720, 800, u, { a: sm(WA - 0.25, WA, u), color: CYAN, label: "YOU", tail: "right", px: 64 });
    const ra = sm(UN + 0.1, UN + 0.35, u);
    if (ra > 0.01) {
      x.save(); pop(420, 1085, ra, -3);
      fill(() => circ(-230, 0, 40), PINK); ink(() => circ(-230, 0, 40), 5); text("S", -230, 2, 38, INKC, 900);
      fill(() => rr(-175, -50, 500, 100, 40), "#c9f7dd"); ink(() => rr(-175, -50, 500, 100, 40), 6);
      text("YES!! THANK YOU", 75, 3, 46, INKC, 900);
      x.restore();
      badge("ok", 840, 1085, 60, ra, MINT);
    }
  }
  if (id === "s5") {
    const AS = at("s5", "ask"), VE = at("s5", "vent"), ID = at("s5", "ideas");
    nbox("THEN ASK", CX, 420, sm(-LEAD, 0.1, u), LIME, INKC, 90, -3);
    mine("vent?", 330, 680, sm(VE - 0.1, VE + 0.15, u), CYAN, 96, -4);
    mine("ideas?", 680, 860, sm(ID - 0.1, ID + 0.15, u), VIOLET, 96, 4);
  }
  if (id === "s6") shotScene(u);
  if (id === "s7") {
    const SH = at("s7", "show"), RE = at("s7", "read");
    nbox("SHOW YOU", CX, 620, sm(SH - 0.1, SH + 0.1, u), ORANGE, "#fff", 120, -3);
    nbox("READ IT.", CX, 850, sm(RE - 0.15, RE + 0.05, u), ORANGE, "#fff", 120, 2);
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
window.__hf.buildReady["wittly-vent-comic"] = shotReady.then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
