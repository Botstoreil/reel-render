// wittly-friday (Wittly 17): group chat "what are we doing Friday?" - another "idk" vs one clear plan.
// STYLE: the Wittly comic world (same as wittly-ex-saw): cream panels, ink borders, halftone, bubbles, bursts.
// s6 = the app's real import screen (demo Friday chat, "2 masked"). Time only from hf-seek.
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
// a hand-drawn phone, lock screen with the time and one notification
function phone(X, Y, w, h, u, notifA, tilt = 0) {
  x.save(); x.translate(X + w / 2, Y + h / 2); x.rotate(tilt * Math.PI / 180); x.translate(-w / 2, -h / 2);
  fill(() => rr(10, 10, w, h, 50), "#000"); fill(() => rr(0, 0, w, h, 50), INKC);
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#3b2a78"); g.addColorStop(1, "#14101f");
  fill(() => rr(18, 18, w - 36, h - 36, 36), g);
  fill(() => rr(w / 2 - 50, 30, 100, 22, 11), "#000");
  text(NOTE.time, w / 2, 150, 104, "#fff", 800); text(NOTE.day, w / 2, 222, 34, "rgba(255,255,255,0.7)", 700);
  if (notifA > 0.01) {
    x.save(); x.translate(w / 2, 330); const s = back(0, 1, notifA); x.scale(s, s); x.globalAlpha *= cl(notifA * 2.5);
    fill(() => rr(-(w - 70) / 2, -70, w - 70, 160, 28), "rgba(255,255,255,0.93)");
    fill(() => circ(-(w - 70) / 2 + 52, -18, 28), NOTE.col); text(NOTE.ini, -(w - 70) / 2 + 52, -16, 32, "#fff");
    text(NOTE.who, -(w - 70) / 2 + 96, -20, 34, INKC, 900, "left"); text("now", (w - 70) / 2 - 24, -20, 28, "#777", 700, "right");
    text(NOTE.text, -(w - 70) / 2 + 26, 42, NOTE.px || 29, INKC, 700, "left");
    x.restore();
  }
  ink(() => rr(0, 0, w, h, 50), 8);
  x.restore();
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
const NOTE = { time: "6:02", day: "Friday", who: "Sam", ini: "S", col: PINK, text: "", px: 25 };
const SHOT = new Image(); SHOT.src = "assets/import.png";
const FRIENDS = [["AVA", PINK], ["LEO", CYAN], ["MIA", YELLOW], ["JAY", VIOLET], ["NOA", ORANGE], ["ELI", MINT]];
// group chat header strip (panel-local)
function groupHead(w) {
  fill(() => x.rect(0, 0, w, 110), "#2a1f52");
  FRIENDS.slice(0, 4).forEach(([n, c], i) => { fill(() => circ(60 + i * 46, 55, 30), c); ink(() => circ(60 + i * 46, 55, 30), 5); text(n[0], 60 + i * 46, 57, 28, INKC, 900); });
  text("FRIDAY CREW · 6", 260, 57, 40, "#fff", 900, "left");
}
// small grey "idk" bubble with a name tag (panel-local)
function idk(X, Y, a, name, col) {
  if (a <= 0.01) return;
  x.save(); pop(X, Y, a, 0);
  fill(() => circ(-150, 0, 30), col); ink(() => circ(-150, 0, 30), 5); text(name[0], -150, 2, 28, INKC, 900);
  fill(() => rr(-104, -38, 210, 76, 30), "#ddd8e6"); ink(() => rr(-104, -38, 210, 76, 30), 5);
  text("idk", 1, 2, 42, "#5a5468", 900);
  x.restore();
}
const shotReady = new Promise((res) => { if (SHOT.complete && SHOT.naturalWidth) res(); else { SHOT.onload = res; SHOT.onerror = res; } });

// a week strip: 7 day cells, optional circled day and crossed-out day (panel-local coords)
const DAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
function week(X, Y, cw, ch, opts = {}) {
  const { circleIdx = -1, circleA = 0, crossIdx = -1, crossA = 0, fade = 1 } = opts;
  for (let i = 0; i < 7; i++) {
    const cx0 = X + i * cw;
    x.save(); x.globalAlpha *= fade;
    fill(() => rr(cx0 + 4, Y, cw - 8, ch, 16), i === circleIdx && circleA > 0.5 ? "#e8fff4" : "#fff"); ink(() => rr(cx0 + 4, Y, cw - 8, ch, 16), 5);
    fill(() => rr(cx0 + 4, Y, cw - 8, 44, 16), i === 4 ? PINK : VIOLET); ink(() => rr(cx0 + 4, Y, cw - 8, 44, 16), 5);
    text(DAYS[i], cx0 + cw / 2, Y + 24, 26, INKC, 900);
    text(String(i + 1), cx0 + cw / 2, Y + ch / 2 + 26, 50, INKC, 900);
    x.restore();
  }
  if (circleA > 0.01) {
    const cx0 = X + circleIdx * cw + cw / 2, cy0 = Y + ch / 2 + 10;
    x.save(); x.strokeStyle = "#16a865"; x.lineWidth = 12; x.lineCap = "round";
    x.beginPath(); x.arc(cx0, cy0, cw * 0.62, -Math.PI / 2, -Math.PI / 2 + TAU * circleA); x.stroke(); x.restore();
  }
  if (crossA > 0.01) {
    const cx0 = X + crossIdx * cw, q = cw - 20;
    x.save(); x.strokeStyle = RED; x.lineWidth = 14; x.lineCap = "round"; x.beginPath();
    const a1 = cl(crossA * 2), a2 = cl(crossA * 2 - 1);
    x.moveTo(cx0 + 10, Y + 10); x.lineTo(cx0 + 10 + q * a1, Y + 10 + (ch - 20) * a1);
    if (a2 > 0) { x.moveTo(cx0 + 10 + q, Y + 10); x.lineTo(cx0 + 10 + q - q * a2, Y + 10 + (ch - 20) * a2); }
    x.stroke(); x.restore();
  }
}
function eveningPanel(u, notifA, shake) {
  panel(90, 390, 820, 780, sm(-LEAD, -LEAD + 0.12, u), (w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#ff9a5a"); g.addColorStop(0.55, "#7a3f9a"); g.addColorStop(1, "#2a1f52");
    fill(() => x.rect(0, 0, w, h), g);
    fill(() => circ(640, 210, 70), "rgba(255,217,58,0.9)");
    phone(190, 120 + (1 - sm(-LEAD, 0.4, u)) * 80, 420, 620, u, notifA, -4 + Math.sin(u * 50) * 2.5 * shake);
  }, { tilt: 1 });
}
function shotScene(u, vibeLabel, vibeCol) {
  const CH = at("s6", "chat"), WI = at("s6", "wittly"), TH = at("s6", "three");
  const a = sm(-LEAD, 0.3, u), h = 760 + 30 * u, w = h * (1290 / 2796);
  panel(CX - w / 2 - 30, 380, w + 60, h + 60, a, (pw, ph) => {
    fill(() => x.rect(0, 0, pw, ph), "#000");
    x.save(); rr(30, 30, w, h, 30); x.clip(); if (SHOT.naturalWidth) x.drawImage(SHOT, 30, 30, w, h); x.restore();
  }, { tilt: -2 });
  nbox("SCREENSHOT THE CHAT", CX, 310, sm(-LEAD, 0.1, u), LIME, INKC, 50);
  burst(vibeLabel, 770, 640, 110, sm(CH - 0.05, CH + 0.15, u), vibeCol, INKC, 64, 8);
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
    const SO = at("s1", "so"), FR = at("s1", "friday");
    pill("GROUP CHAT: “FRIDAY?”", 300, RED, sm(-LEAD, 0.2, u));
    panel(90, 400, 820, 640, sm(-LEAD, -LEAD + 0.12, u), (w, h) => {
      groupHead(w);
      bubble(quote("s1", 3), 40, 170, 720, u, { a: sm(SO - 0.3, SO - 0.05, u), color: PINK, label: "AVA", px: 70 });
    });
    burst("FRIDAY?", 760, 1110, 115, sm(FR - 0.05, FR + 0.15, u), YELLOW, INKC, 62, 8);
  }
  if (id === "s2") {
    const D = at("s2", "don't"), ID = at("s2", "idk"), WA = at("s2", "want");
    nbox("DON'T ADD:", CX, 320, sm(D - 0.1, D + 0.1, u), RED, "#fff", 60);
    bubble(quote("s2", 3), 130, 470, 760, u, { a: sm(D, D + 0.25, u), color: "#ffd0d5", label: "YOU", tail: "right", px: 78 });
    badge("x", 230, 1080, 64, sm(WA - 0.05, WA + 0.2, u), RED);
    burst("NOPE.", 760, 1090, 105, sm(WA - 0.05, WA + 0.15, u), CYAN, INKC, 70, 8);
  }
  if (id === "s3") {
    const SI = at("s3", "six"), ID = at("s3", "idk"), FR = at("s3", "friday"), NE = at("s3", "never");
    nbox("SIX PEOPLE SAY...", CX, 320, sm(SI - 0.2, SI, u), YELLOW);
    panel(90, 400, 820, 700, sm(-LEAD, -LEAD + 0.12, u), (w, h) => {
      FRIENDS.forEach(([n, c], i) => {
        const col = i % 2, row = Math.floor(i / 2);
        idk(250 + col * 390, 110 + row * 130, sm(SI + i * (ID - SI + 0.2) / 6 - 0.1, SI + i * (ID - SI + 0.2) / 6 + 0.1, u), n, c);
      });
      const fa = sm(FR - 0.2, FR, u);
      if (fa > 0.01) {
        x.save(); x.globalAlpha *= fa;
        fill(() => rr(160, 470, w - 320, 160, 26), "#fff"); ink(() => rr(160, 470, w - 320, 160, 26), 6);
        fill(() => rr(160, 470, w - 320, 50, 26), PINK); ink(() => rr(160, 470, w - 320, 50, 26), 6);
        text("FRIDAY", w / 2, 496, 34, INKC, 900); text("no plan", w / 2, 576, 54, "#8a8497", 900, "center", true);
        x.restore();
      }
    });
    burst("NEVER!", 770, 1110, 105, sm(NE - 0.05, NE + 0.15, u), RED, "#fff", 70, 8);
    badge("x", 230, 1110, 64, sm(NE - 0.05, NE + 0.2, u), RED);
  }
  if (id === "s4") {
    const M = at("s4", "make"), WH = at("s4", "who");
    nbox("ONE CLEAR PLAN.", CX, 300, sm(M - 0.1, M + 0.1, u), MINT, INKC, 56);
    bubble(quote("s1", 3).map((w) => ({ ...w, start: -1 })), 90, 390, 640, u, { a: sm(-LEAD, 0.15, u), color: PINK, label: "AVA", px: 44 });
    bubble(quote("s4", 4), 130, 590, 780, u, { a: sm(M + 0.1, M + 0.35, u), color: CYAN, label: "YOU", tail: "right", px: 66 });
    // friends answer: I'M IN
    [["LEO", CYAN, 280, 1060], ["MIA", YELLOW, 640, 1060], ["NOA", ORANGE, 460, 1160]].forEach(([n, c, X, Y], i) => {
      const a = sm(WH + 0.1 + i * 0.12, WH + 0.3 + i * 0.12, u); if (a <= 0.01) return;
      x.save(); pop(X, Y, a, (i - 1) * 4);
      fill(() => circ(-130, 0, 36), c); ink(() => circ(-130, 0, 36), 5); text(n[0], -130, 2, 34, INKC, 900);
      fill(() => rr(-82, -42, 260, 84, 34), "#c9f7dd"); ink(() => rr(-82, -42, 260, 84, 34), 6);
      text("I'M IN!", 48, 2, 48, INKC, 900);
      x.restore();
    });
  }
  if (id === "s5") {
    const O = at("s5", "one"), BE = at("s5", "beats"), MA = at("s5", "maybes");
    panel(90, 400, 820, 600, sm(-LEAD, -LEAD + 0.12, u), (w, h) => {
      for (let i = 0; i < 10; i++) {
        const col = i % 2, row = Math.floor(i / 2), fade = sm(BE, BE + 0.4, u);
        x.save(); x.globalAlpha *= 1 - 0.75 * fade;
        fill(() => rr(70 + col * 360, 50 + row * 104, 320, 76, 30), "#ddd8e6"); ink(() => rr(70 + col * 360, 50 + row * 104, 320, 76, 30), 5);
        text("maybe?", 230 + col * 360, 90 + row * 104, 40, "#5a5468", 900);
        x.restore();
      }
    });
    nbox("ONE PLAN", CX, 700, sm(O - 0.15, O + 0.1, u), LIME, INKC, 110, -3);
    burst("WINS.", 760, 1110, 105, sm(MA - 0.15, MA + 0.05, u), MINT, INKC, 70, 8);
  }
  if (id === "s6") shotScene(u, "MASKED", MINT);
  if (id === "s7") {
    const D = at("s7", "don't"), SU = at("s7", "suggest");
    nbox("DON'T ASK.", CX, 620, sm(D - 0.1, D + 0.1, u), ORANGE, "#fff", 120, -3);
    nbox("SUGGEST.", CX, 850, sm(SU - 0.15, SU + 0.05, u), ORANGE, "#fff", 120, 2);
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
window.__hf.buildReady["wittly-friday-comic"] = shotReady.then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
