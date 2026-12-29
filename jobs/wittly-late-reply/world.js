// wittly-late-reply (Wittly 30): forgot to answer for 3 days - a giant sorry essay (they end up comforting you)
// vs a light sorry + a real answer. STYLE: the Wittly comic world (same as wittly-nervous). Time only from hf-seek.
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

// ---- this reel: wittly-late-reply (Wittly 30) ----
// You forgot to answer Sam for 3 days. A giant sorry essay makes Sam comfort you; keep the sorry light, then answer.
// Fictional chat (Sam). s6 = the app's real import screen (demo chat, "2 masked").
const SHOT = new Image(); SHOT.src = "assets/import.png";
const shotReady = new Promise((res) => { if (SHOT.complete && SHOT.naturalWidth) res(); else { SHOT.onload = res; SHOT.onerror = res; } });
// a message from Sam (left side): avatar S + grey bubble with a name tag (local coords, left edge X, top Y).
function sam(txt, X, Y, a, px = 60, bg = "#ece7f5") {
  if (a <= 0.01) return;
  x.save(); x.translate(X, Y); const s = 0.8 + 0.2 * back(0, 1, a); x.scale(s, s); x.globalAlpha *= cl(a * 2.5);
  x.font = FONT(px, 900); const w = x.measureText(txt).width + 80, h = px * 1.3 + 80;
  fill(() => circ(0, h - 40, 40), CYAN); ink(() => circ(0, h - 40, 40), 5); text("S", 0, h - 38, 40, INKC, 900);
  fill(() => rr(60 + 8, 8, w, h, 36), "#000"); fill(() => rr(60, 0, w, h, 36), bg); ink(() => rr(60, 0, w, h, 36), 6);
  text("SAM", 96, 36, 30, "#5a5468", 900, "left");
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
// Sam's face (centre X, Y, radius R). mood: 1 = smile, 0 = flat, -1 = worried. sweat = 0..1
function face(X, Y, R, a, mood = 0, sweat = 0, tilt = 0) {
  if (a <= 0.01) return;
  x.save(); pop(X, Y, a, tilt);
  fill(() => circ(10, 10, R), "#000");
  fill(() => circ(0, 0, R), "#ffc58a"); ink(() => circ(0, 0, R), 7);
  // hair: short curly top
  x.fillStyle = "#3a2414";
  for (let i = 0; i < 7; i++) { const ang = Math.PI * (1.1 + i * 0.13); circ(Math.cos(ang) * R * 0.82, Math.sin(ang) * R * 0.82, R * 0.26); x.fill(); }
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
function dots(X, Y, a, kk) {
  if (a <= 0.01) return;
  x.save(); pop(X, Y, a); x.globalAlpha *= 1 - 0.85 * kk;
  fill(() => { x.save(); x.translate(7, 7); rr(-130, -55, 260, 110, 55); x.restore(); }, "#000");
  fill(() => rr(-130, -55, 260, 110, 55), "#ece7f5"); ink(() => rr(-130, -55, 260, 110, 55), 6);
  for (let i = 0; i < 3; i++) fill(() => circ(-60 + i * 60, 0, 18), "#8a8498");
  x.restore();
}
// the giant sorry essay: a tall YOU bubble whose lines keep piling up (n = lines shown, may be fractional)
const ESSAY = ["omg I'm SO sorry", "I'm the worst friend", "ever, this week was", "insane and I feel", "terrible, please", "don't hate me and..."];
function essay(X, Y, w, n, a) {
  if (a <= 0.01) return;
  const px = 50, lh = 64, shown = Math.max(1, Math.ceil(n)), h = 90 + shown * lh + 30;
  x.save(); x.translate(X, Y); const s = 0.8 + 0.2 * back(0, 1, a); x.scale(s, s); x.globalAlpha *= cl(a * 2.5);
  const path = () => { rr(0, 0, w, h, 46); const tx = w - 90; x.moveTo(tx - 40, h - 2); x.lineTo(tx + 10, h + 60); x.lineTo(tx + 50, h - 2); };
  fill(() => { x.save(); x.translate(9, 9); path(); x.restore(); }, "#000"); fill(path, "#ffd0d5"); ink(path, 8);
  fill(() => x.rect(w - 128, h - 14, 76, 20), "#ffd0d5");
  x.save(); x.font = FONT(34, 900); x.fillStyle = INKC; x.globalAlpha *= 0.75; x.fillText("YOU", 45, 46); x.restore();
  x.font = FONT(px, 900); x.textBaseline = "middle"; x.fillStyle = INKC;
  for (let i = 0; i < shown; i++) { x.save(); x.globalAlpha *= cl(n - i + 1); x.fillText(ESSAY[i], 45, 90 + lh * (i + 0.5)); x.restore(); }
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
    const FO = at("s1", "forgot"), TH = at("s1", "three");
    pill("UNANSWERED", 300, ORANGE, sm(-LEAD, 0.2, u));
    panel(90, 400, 820, 760, sm(-LEAD, -LEAD + 0.12, u), (w, h) => {
      text("SUNDAY 10:12 AM", w / 2, 55, 38, "#8a8498", 900);
      face(w / 2, 250, 130, sm(-LEAD, 0.15, u), 1);
      sam("hike on saturday?", 70, 430, sm(-LEAD, 0.15, u), 56);
      text("Read", w - 70, 640, 36, "#8a8498", 900, "right", true);
      // the days tick by with no reply
      const d = sm(FO, TH + 0.2, u);
      if (d > 0.01) text(["MONDAY...", "TUESDAY...", "WEDNESDAY"][Math.min(2, Math.floor(d * 2.99))], w / 2, 700, 46, RED, 900);
    });
    burst("3 DAYS!", 790, 520, 100, sm(TH - 0.05, TH + 0.15, u), RED, "#fff", 64, 8);
  }
  if (id === "s2") {
    const D = at("s2", "don't"), GI = at("s2", "giant"), ES = at("s2", "essay");
    nbox("DON'T SEND THIS", CX, 320, sm(D - 0.1, D + 0.1, u), RED, "#fff", 60);
    // the essay starts on the first frame and keeps growing past "essay"
    essay(130, 420, 800, 1 + 5 * sm(-LEAD, ES + 0.6, u), sm(-LEAD, 0.1, u));
    burst("ESSAY!", 840, 470, 100, sm(GI - 0.05, GI + 0.15, u), YELLOW, INKC, 64, 8);
    badge("x", 190, 1040, 64, sm(ES + 0.05, ES + 0.25, u), RED);
  }
  if (id === "s3") {
    const NO = at("s3", "now"), CO = at("s3", "comfort");
    mine("...please don't hate me", 600, 360, sm(-LEAD, 0.1, u), "#ffd0d5", 54, 2);
    burst("BACKWARDS!", 250, 540, 140, sm(NO - 0.05, NO + 0.2, u), YELLOW, INKC, 64, -8);
    face(CX, 760, 180, sm(-LEAD, 0.1, u), -1, sm(NO, CO + 0.3, u), 2);
    dots(CX, 1050, sm(-LEAD, 0.15, u) * (1 - sm(CO - 0.2, CO + 0.1, u)), 0);
    nbox("omg no!! it's ok, don't worry!!", CX, 1050, sm(CO - 0.15, CO + 0.15, u), "#ece7f5", INKC, 44, -2);
    burst("THEIR JOB?", 810, 620, 120, sm(CO + 0.1, CO + 0.35, u), RED, "#fff", 60, 6);
  }
  if (id === "s4") {
    const KE = at("s4", "keep"), SO = at("s4", "so"), BU = at("s4", "buried");
    nbox("KEEP IT LIGHT", CX, 300, sm(KE - 0.1, Math.min(KE + 0.1, 0.15), u), MINT, INKC, 70);
    face(190, 540, 100, sm(-LEAD, 0.1, u), 0, 0, -3);
    sam("hike on saturday?", 300, 470, sm(-LEAD, 0.1, u), 46);
    bubble(quote("s4", 3), 110, 760, 820, u, { a: sm(-LEAD, Math.min(SO, 0.2), u), color: CYAN, label: "YOU", tail: "right", px: 72 });
    burst("LIGHT.", 820, 1150, 95, sm(BU - 0.05, BU + 0.15, u), LIME, INKC, 64, 8);
  }
  if (id === "s5") {
    const TH = at("s5", "then"), YE = at("s5", "yes"), SA = at("s5", "saturday");
    nbox("THEN ANSWER IT", CX, 300, sm(-LEAD, Math.min(TH + 0.1, 0.15), u), YELLOW, INKC, 76, -3);
    mine("Sorry, this got buried!", CX, 460, sm(-LEAD, 0.1, u), CYAN, 52, 2);
    mine("Yes to Saturday!", 600, 640, sm(YE - 0.15, YE + 0.05, u), CYAN, 70, -3);
    const ra = sm(SA + 0.05, SA + 0.25, u);
    if (ra > 0.01) {
      x.save(); pop(430, 850, ra, 3);
      fill(() => circ(-250, 0, 40), CYAN); ink(() => circ(-250, 0, 40), 5); text("S", -250, 2, 38, INKC, 900);
      fill(() => rr(-195, -50, 460, 100, 40), "#c9f7dd"); ink(() => rr(-195, -50, 460, 100, 40), 6);
      text("yay!! 8am?", 35, 3, 52, INKC, 900);
      x.restore();
      badge("ok", 800, 850, 56, ra, MINT);
    }
    face(290, 1080, 120, sm(-LEAD, 0.1, u), ra > 0.5 ? 1 : 0, 0, -4);
    burst("PLAN'S ON!", 720, 1080, 125, sm(SA + 0.15, SA + 0.35, u), LIME, INKC, 56, 6);
  }
  if (id === "s6") shotScene(u);
  if (id === "s7") {
    const SH = at("s7", "short"), RE = at("s7", "real");
    nbox("SHORT SORRY.", CX, 640, sm(SH - 0.25, SH, u), ORANGE, "#fff", 104, -3);
    nbox("REAL ANSWER.", CX, 880, sm(RE - 0.25, RE, u), LIME, INKC, 104, 2);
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
window.__hf.buildReady["wittly-late-reply-comic"] = shotReady.then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
