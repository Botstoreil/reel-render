// wittly-ex (Wittly 03, series A: "your ex texted 'random but I miss you'").
// STYLE: COMIC BOOK - cream panels with thick ink borders, halftone dots, speech bubbles, narration boxes,
// starburst sound effects, a door that closes. Wittly palette inside the panels (violet, lime, mint = the app's
// Polite vibe). The app's real Polite replies screen (demo data) at s6. Time only from hf-seek.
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
// pop-in transform around (X,Y): call inside save/restore
function pop(X, Y, a, tilt = 0) { x.translate(X, Y); x.rotate(tilt * Math.PI / 180); const s = back(0, 1, a); x.scale(s, s); x.globalAlpha *= cl(a * 2.5); }

// dark page with violet halftone dots in the corners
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
// comic panel: drop shadow, paper, halftone, ink border. Calls body() clipped inside it.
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
// narration box (yellow rectangle, italic caps)
function nbox(txt, X, Y, a, bg = YELLOW, fg = INKC, px = 52, tilt = -2) {
  if (a <= 0.01) return;
  x.save(); x.font = FONT(px, 900, true); const w = x.measureText(txt).width + 56, h = px * 1.55;
  pop(X, Y, a, tilt);
  fill(() => x.rect(-w / 2 + 8, -h / 2 + 8, w, h), "#000"); fill(() => x.rect(-w / 2, -h / 2, w, h), bg); ink(() => x.rect(-w / 2, -h / 2, w, h), 7);
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = fg; x.fillText(txt, 0, 3); x.restore();
}
// starburst sound effect
function burst(txt, X, Y, r, a, color = YELLOW, fg = INKC, px = 60, tilt = -8) {
  if (a <= 0.01) return;
  x.save(); pop(X, Y, a, tilt);
  const star = (R) => { x.beginPath(); for (let i = 0; i < 28; i++) { const ang = i / 28 * TAU, rad = i % 2 ? R * 0.72 : R; x.lineTo(Math.cos(ang) * rad * 1.35, Math.sin(ang) * rad); } x.closePath(); };
  fill(() => { x.save(); x.translate(8, 8); star(r); x.restore(); }, "#000"); fill(() => star(r), color); ink(() => star(r), 7);
  x.font = FONT(px, 900, true); const tw = x.measureText(txt).width; const s = Math.min(1, (r * 1.75) / tw); x.scale(s, s);
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = fg; x.fillText(txt, 0, 4); x.restore();
}
// speech bubble whose words appear as they are spoken. words: [{text,start}]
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
// door in its frame. open: 1 = wide open (warm light spills), 0 = closed
function door(X, Y, w, h, open, glowCol = YELLOW) {
  fill(() => x.rect(X - 22, Y - 22, w + 44, h + 22), "#6b4a2b"); ink(() => x.rect(X - 22, Y - 22, w + 44, h + 22), 8);
  if (open > 0.02) {
    fill(() => x.rect(X, Y, w, h), glowCol);
    x.save(); x.globalAlpha *= 0.35 * open; fill(() => { x.beginPath(); x.moveTo(X, Y + h); x.lineTo(X + w, Y + h); x.lineTo(X + w + 260 * open, Y + h + 120); x.lineTo(X - 120 * open, Y + h + 120); x.closePath(); }, glowCol); x.restore();
  } else fill(() => x.rect(X, Y, w, h), "#000");
  const lw = w * (1 - 0.78 * open), skew = 40 * open; // leaf hinged on the left edge
  const leaf = () => { x.beginPath(); x.moveTo(X, Y); x.lineTo(X + lw, Y - skew); x.lineTo(X + lw, Y + h + skew * 0.5); x.lineTo(X, Y + h); x.closePath(); };
  fill(leaf, VIOLET); ink(leaf, 8);
  x.save(); x.globalAlpha *= 1 - open; ink(() => rr(X + lw * 0.16, Y + h * 0.1, lw * 0.68, h * 0.32, 10), 6); ink(() => rr(X + lw * 0.16, Y + h * 0.52, lw * 0.68, h * 0.36, 10), 6); x.restore();
  fill(() => circ(X + lw * 0.84, Y + h * 0.52, 14), LIME); ink(() => circ(X + lw * 0.84, Y + h * 0.52, 14), 5);
}
// a hand-drawn phone, lock screen with the time and one notification
function phone(X, Y, w, h, u, notifA, tilt = 0) {
  x.save(); x.translate(X + w / 2, Y + h / 2); x.rotate(tilt * Math.PI / 180); x.translate(-w / 2, -h / 2);
  fill(() => rr(10, 10, w, h, 50), "#000"); fill(() => rr(0, 0, w, h, 50), INKC);
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#3b2a78"); g.addColorStop(1, "#14101f");
  fill(() => rr(18, 18, w - 36, h - 36, 36), g);
  fill(() => rr(w / 2 - 50, 30, 100, 22, 11), "#000");
  text("12:00", w / 2, 150, 104, "#fff", 800); text("Saturday", w / 2, 222, 34, "rgba(255,255,255,0.7)", 700);
  if (notifA > 0.01) {
    x.save(); x.translate(w / 2, 330); const s = back(0, 1, notifA); x.scale(s, s); x.globalAlpha *= cl(notifA * 2.5);
    fill(() => rr(-(w - 70) / 2, -70, w - 70, 160, 28), "rgba(255,255,255,0.93)");
    fill(() => circ(-(w - 70) / 2 + 52, -18, 28), PINK); text("E", -(w - 70) / 2 + 52, -16, 32, "#fff");
    text("Ex", -(w - 70) / 2 + 96, -20, 34, INKC, 900, "left"); text("now", (w - 70) / 2 - 24, -20, 28, "#777", 700, "right");
    text("random but i miss you", -(w - 70) / 2 + 26, 42, 29, INKC, 700, "left");
    x.restore();
  }
  ink(() => rr(0, 0, w, h, 50), 8);
  x.restore();
}
function moon(X, Y, r) { fill(() => circ(X, Y, r), YELLOW); fill(() => circ(X + r * 0.45, Y - r * 0.25, r * 0.9), "#2a1f52"); }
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
const quote = (id, from) => W[id].words.slice(from);

const SHOT = new Image(); SHOT.src = "assets/ex.png";
const shotReady = new Promise((res) => { if (SHOT.complete && SHOT.naturalWidth) res(); else { SHOT.onload = res; SHOT.onerror = res; } });

function frame(t) {
  const { id, u } = sceneOf(t);
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, 1080, 1920);
  const wrong = id === "s1" || id === "s2" || id === "s3";
  page(t, wrong ? "rgba(255,75,92,0.18)" : id === "s7" ? "rgba(255,122,0,0.18)" : id === "s8" ? "rgba(200,255,61,0.12)" : "rgba(92,230,168,0.18)");
  if (id === "s8") return cta(u);
  x.save(); const z = 1 + 0.016 * Math.max(0, u); x.translate(CX, 760); x.scale(z, z); x.translate(-CX, -760);

  if (id === "s1") {
    const TX = at("s1", "texts"), MI = at("s1", "midnight"), RA = at("s1", "random"), MS = at("s1", "miss");
    pill("YOUR EX: “I MISS YOU”", 300, RED, sm(-LEAD, 0.2, u));
    panel(90, 390, 820, 780, sm(-LEAD, -LEAD + 0.12, u), (w, h) => {
      fill(() => x.rect(0, 0, w, h), "#2a1f52");
      x.fillStyle = "rgba(255,255,255,0.7)"; [[90, 90], [700, 160], [160, 620], [720, 560], [60, 380], [760, 380]].forEach(([a, b]) => { circ(a, b, 4); x.fill(); });
      moon(680, 110, 60);
      phone(190, 120 + (1 - sm(-LEAD, 0.4, u)) * 80, 420, 620, u, sm(RA - 0.15, RA + 0.15, u), -4 + Math.sin(u * 50) * 2.5 * sm(TX - 0.1, TX, u) * (1 - sm(TX + 0.4, TX + 0.6, u)));
    }, { tilt: 1 });
    burst("BZZT!", 230, 500, 95, sm(TX - 0.05, TX + 0.15, u), YELLOW, INKC, 60, -12);
    nbox("12:00 AM.", 720, 1110, sm(MI - 0.05, MI + 0.2, u), YELLOW);
    burst("MISS YOU?", 770, 560, 100, sm(MS - 0.05, MS + 0.15, u), PINK, INKC, 52, 10);
  }
  if (id === "s2") {
    const D = at("s2", "don't"), M = at("s2", "midnight"), E = at("s2", "essay");
    nbox("DON'T SEND:", CX, 320, sm(D - 0.1, D + 0.1, u), RED, "#fff", 60);
    panel(90, 400, 820, 760, sm(-LEAD, -LEAD + 0.12, u), (w, h) => {
      const grow = sm(M - 0.1, E + 0.5, u), bh = 140 + 900 * grow;
      x.save(); x.translate(60, h - 40 - bh);
      fill(() => rr(9, 9, w - 120, bh, 40), "#000"); fill(() => rr(0, 0, w - 120, bh, 40), CYAN); ink(() => rr(0, 0, w - 120, bh, 40), 8);
      for (let i = 0, yy = 50; yy < bh - 30; i++, yy += 44) { const lw = (w - 220) * (0.55 + 0.45 * Math.abs(Math.sin(i * 2.3))); fill(() => rr(50, yy, lw, 18, 9), "rgba(20,16,31,0.45)"); }
      x.restore();
      text("YOU, 12:07 AM", 90, 50, 34, INKC, 900, "left");
    });
    burst("ESSAY!", 690, 520, 120, sm(E - 0.05, E + 0.15, u), RED, "#fff", 70, 8);
    badge("x", 230, 1060, 64, sm(E + 0.1, E + 0.35, u), RED);
  }
  if (id === "s3") {
    const TW = at("s3", "twenty"), BA = at("s3", "back"), ST = at("s3", "start");
    nbox("20 TEXTS LATER...", CX, 320, sm(TW - 0.15, TW + 0.1, u), YELLOW);
    panel(90, 400, 820, 760, sm(-LEAD, -LEAD + 0.12, u), (w, h) => {
      const n = Math.floor(cl((u + 0.2) / 0.9) * 20), scroll = Math.max(0, n - 7) * 92;
      for (let i = 0; i < n; i++) {
        const left = i % 2 === 0, bw = 300 + 180 * Math.abs(Math.sin(i * 1.7)), yy = 40 + i * 92 - scroll;
        if (yy < -90 || yy > h) continue;
        const bx = left ? 40 : w - 40 - bw;
        fill(() => rr(bx + 6, yy + 6, bw, 70, 30), "#000"); fill(() => rr(bx, yy, bw, 70, 30), left ? PINK : CYAN); ink(() => rr(bx, yy, bw, 70, 30), 6);
        fill(() => rr(bx + 30, yy + 27, bw * 0.6, 16, 8), "rgba(20,16,31,0.4)");
      }
      // the loop: back at the start
      const L = sm(BA - 0.1, BA + 0.3, u);
      if (L > 0) {
        x.save(); x.globalAlpha *= L; fill(() => x.rect(0, 0, w, h), "rgba(255,243,220,0.82)");
        x.strokeStyle = RED; x.lineWidth = 26; x.lineCap = "round"; x.beginPath(); x.arc(w / 2, h / 2 - 40, 190, -0.3, -0.3 + TAU * 0.82 * L); x.stroke();
        const ea = -0.3 + TAU * 0.82 * L, ex = w / 2 + Math.cos(ea) * 190, ey = h / 2 - 40 + Math.sin(ea) * 190;
        fill(() => { x.beginPath(); x.moveTo(ex + Math.cos(ea) * 40, ey + Math.sin(ea) * 40); x.lineTo(ex - Math.cos(ea) * 40, ey - Math.sin(ea) * 40); x.lineTo(ex + Math.cos(ea + Math.PI / 2) * 50, ey + Math.sin(ea + Math.PI / 2) * 50); x.closePath(); }, RED);
        text("random but", w / 2, h / 2 - 70, 44, INKC, 800); text("i miss you", w / 2, h / 2 - 15, 44, INKC, 800);
        x.restore();
      }
    });
    nbox("BACK AT THE START.", CX, 1150, sm(ST - 0.15, ST + 0.1, u), RED, "#fff", 56, 2);
  }
  if (id === "s4") {
    const C = at("s4", "close"), DO = at("s4", "door"), KI = at("s4", "kindly"), AP = at("s4", "appreciate");
    const shut = sm(DO - 0.1, KI + 0.35, u), up = sm(AP - 0.35, AP - 0.05, u);
    x.save(); x.translate(0, -60 * up);
    panel(250, 390, 500, 420 - 60 * up, sm(-LEAD, -LEAD + 0.12, u), (w, h) => {
      fill(() => x.rect(0, h - 70, w, 70), "#d9c7a6"); ink(() => { x.beginPath(); x.moveTo(0, h - 70); x.lineTo(w, h - 70); }, 6);
      door(170, h - 70 - 280, 160, 280, 1 - shut, YELLOW);
    });
    x.restore();
    nbox("CLOSE THE DOOR, KINDLY.", CX, 300, sm(C - 0.1, C + 0.1, u), MINT);
    burst("CLICK.", 770, 520, 80, sm(KI + 0.2, KI + 0.4, u) * (1 - sm(AP - 0.1, AP + 0.1, u)), MINT, INKC, 50, 10);
    bubble(quote("s4", 4), 110, 760, 780, u, { a: sm(AP - 0.3, AP - 0.05, u), color: MINT, label: "POLITE · REPLY 2", px: 54 });
  }
  if (id === "s5") {
    const O = at("s5", "or"), TH = at("s5", "thanks"), TR = at("s5", "truly");
    nbox("OR:", 250, 330, sm(O - 0.15, O + 0.05, u), YELLOW, INKC, 64);
    panel(330, 380, 420, 330, sm(-LEAD, -LEAD + 0.12, u), (w, h) => {
      fill(() => x.rect(0, h - 60, w, 60), "#d9c7a6");
      door(140, h - 60 - 230, 140, 230, 0);
      x.save(); x.globalAlpha *= 0.9; fill(() => circ(290, 80, 22), MINT); x.restore();
    }, { tilt: -1 });
    bubble(quote("s5", 1), 110, 770, 780, u, { a: sm(TH - 0.3, TH - 0.05, u), color: MINT, tail: "right", label: "POLITE · REPLY 3", px: 60 });
    badge("v", 840, 1120, 56, sm(TR + 0.1, TR + 0.35, u), "#2bd47a");
  }
  if (id === "s6") {
    const TH = at("s6", "three"), V = at("s6", "vibe");
    const a = sm(-LEAD, 0.3, u), h = 760 + 30 * u, w = h * (1290 / 2796);
    panel(CX - w / 2 - 30, 380, w + 60, h + 60, a, (pw, ph) => {
      fill(() => x.rect(0, 0, pw, ph), "#000");
      x.save(); rr(30, 30, w, h, 30); x.clip(); if (SHOT.naturalWidth) x.drawImage(SHOT, 30, 30, w, h); x.restore();
    }, { tilt: -2 });
    nbox("WITTLY WRITES 3", CX, 310, sm(-LEAD, 0.1, u), LIME);
    burst("3 REPLIES", 230, 700, 110, sm(TH - 0.05, TH + 0.15, u), LIME, INKC, 54, -10);
    burst("6 VIBES", 780, 1000, 110, sm(V - 0.05, V + 0.15, u), MINT, INKC, 58, 8);
  }
  if (id === "s7") {
    const B = at("s7", "be"), KE = at("s7", "keep"), CL = at("s7", "closed");
    nbox("BE KIND.", CX, 560, sm(B - 0.1, B + 0.1, u), ORANGE, "#fff", 110, -3);
    nbox("KEEP THE DOOR", CX, 760, sm(KE - 0.1, KE + 0.1, u), ORANGE, "#fff", 96, 2);
    nbox("CLOSED.", CX, 930, sm(CL - 0.1, CL + 0.1, u), ORANGE, "#fff", 110, -2);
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
window.__hf.buildReady["wittly-ex-comic"] = shotReady.then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
