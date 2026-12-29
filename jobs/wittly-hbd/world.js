// wittly-hbd (Wittly 18): birthday group chat full of "hbd" - one more "hbd" vs one real memory.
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
const NOTE = { time: "9:02", day: "Thursday", who: "Sam", ini: "S", col: PINK, text: "", px: 25 };
const SHOT = new Image(); SHOT.src = "assets/import.png";
const PEOPLE = [["AVA", PINK], ["LEO", CYAN], ["MIA", YELLOW], ["JAY", VIOLET], ["NOA", ORANGE], ["ELI", MINT], ["ZOE", PINK], ["MAX", CYAN]];
const shotReady = new Promise((res) => { if (SHOT.complete && SHOT.naturalWidth) res(); else { SHOT.onload = res; SHOT.onerror = res; } });
// group chat header strip (panel-local)
function groupHead(w) {
  fill(() => x.rect(0, 0, w, 110), "#2a1f52");
  PEOPLE.slice(0, 4).forEach(([n, c], i) => { fill(() => circ(60 + i * 46, 55, 30), c); ink(() => circ(60 + i * 46, 55, 30), 5); text(n[0], 60 + i * 46, 57, 28, INKC, 900); });
  text("SAM'S BDAY · 40", 260, 57, 40, "#fff", 900, "left");
}
// small "hbd" bubble with an avatar (panel-local, centre X,Y)
function hbd(X, Y, a, name, col, s = 1, bg = "#ddd8e6", fg = "#5a5468", txt = "hbd") {
  if (a <= 0.01) return;
  x.save(); pop(X, Y, a, 0); x.scale(s, s);
  fill(() => circ(-112, 0, 26), col); ink(() => circ(-112, 0, 26), 4); text(name[0], -112, 2, 24, INKC, 900);
  fill(() => rr(-76, -32, 170, 64, 26), bg); ink(() => rr(-76, -32, 170, 64, 26), 5);
  text(txt, 9, 2, 38, fg, 900);
  x.restore();
}
// a simple drawn smiley (no emoji font needed)
function smiley(X, Y, r, a) {
  if (a <= 0.01) return;
  x.save(); x.globalAlpha *= a;
  fill(() => circ(X, Y, r), YELLOW); ink(() => circ(X, Y, r), 5);
  fill(() => circ(X - r * 0.35, Y - r * 0.2, r * 0.12), INKC); fill(() => circ(X + r * 0.35, Y - r * 0.2, r * 0.12), INKC);
  x.beginPath(); x.arc(X, Y + r * 0.05, r * 0.5, 0.15 * Math.PI, 0.85 * Math.PI); x.strokeStyle = INKC; x.lineWidth = 5; x.lineCap = "round"; x.stroke();
  x.restore();
}
function shotScene(u, vibeLabel, vibeCol) {
  const CH = at("s6", "chat"), TH = at("s6", "three");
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
    const BI = at("s1", "birthday"), WA = at("s1", "wall"), HB = at("s1", "hbd");
    pill("BIRTHDAY GROUP CHAT", 300, RED, sm(-LEAD, 0.2, u));
    panel(90, 400, 820, 680, sm(-LEAD, -LEAD + 0.12, u), (w, h) => {
      groupHead(w);
      for (let i = 0; i < 12; i++) {
        const col = i % 3, row = Math.floor(i / 3), [n, c] = PEOPLE[i % PEOPLE.length];
        const t0 = BI + (HB + 0.2 - BI) * (i / 12);
        hbd(170 + col * 250, 190 + row * 120, sm(t0 - 0.1, t0 + 0.1, u), n, c, 0.95);
      }
    });
    burst("HBD x40", 760, 1140, 115, sm(HB - 0.05, HB + 0.15, u), YELLOW, INKC, 58, 8);
  }
  if (id === "s2") {
    const D = at("s2", "don't"), HB = at("s2", "hbd"), SC = at("s2", "scrolling");
    nbox("DON'T ADD:", CX, 320, sm(D - 0.1, D + 0.1, u), RED, "#fff", 60);
    bubble(quote("s2", 4, 5).map((w) => ({ ...w, text: "hbd", start: -1 })),300, 470, 480, u, { a: sm(D, D + 0.25, u), color: "#ffd0d5", label: "YOU", tail: "right", px: 110 });
    // scrolling thumb arrow
    const sa = sm(SC - 0.2, SC + 0.1, u);
    if (sa > 0.01) { x.save(); x.globalAlpha *= sa; x.translate(CX, 900 - 120 * sm(SC, SC + 0.6, u)); fill(() => { x.moveTo(-50, 40); x.lineTo(0, -40); x.lineTo(50, 40); x.closePath(); }, "#fff"); ink(() => { x.moveTo(-50, 40); x.lineTo(0, -40); x.lineTo(50, 40); x.closePath(); }, 6); x.restore(); }
    badge("x", 230, 1100, 64, sm(SC - 0.05, SC + 0.2, u), RED);
    burst("NOPE.", 760, 1100, 105, sm(SC - 0.05, SC + 0.15, u), CYAN, INKC, 70, 8);
  }
  if (id === "s3") {
    const FO = at("s3", "forty"), LO = at("s3", "lost");
    nbox("40 x THE SAME TEXT", CX, 320, sm(FO - 0.2, FO, u), YELLOW, INKC, 52);
    panel(90, 400, 820, 680, sm(-LEAD, -LEAD + 0.12, u), (w, h) => {
      const lost = sm(LO - 0.3, LO + 0.1, u);
      for (let i = 0; i < 24; i++) {
        const col = i % 3, row = Math.floor(i / 3), [n, c] = PEOPLE[(i * 3) % PEOPLE.length];
        const me = i === 13;
        const a = sm(FO - 0.25 + i * 0.03, FO - 0.1 + i * 0.03, u);
        if (me) continue;
        else hbd(160 + col * 250, 60 + row * 80, a, n, c, 0.72);
      }
      // yours: big and lime at first, then shrinks into the wall and turns grey
      const ma = sm(FO + 0.1, FO + 0.3, u), s = 1.25 - 0.53 * lost;
      const mx = w / 2 + (410 - w / 2) * lost, my = 330 + (60 + 4 * 80 - 330) * lost;
      hbd(mx, my, ma, "YOU", LIME, s, lost > 0.6 ? "#ddd8e6" : LIME, lost > 0.6 ? "#5a5468" : INKC);
    });
    burst("LOST.", 770, 1130, 105, sm(LO - 0.05, LO + 0.15, u), RED, "#fff", 70, 8);
    badge("x", 230, 1130, 64, sm(LO - 0.05, LO + 0.2, u), RED);
  }
  if (id === "s4") {
    const AD = at("s4", "add"), HA = at("s4", "happy"), NI = at("s4", "night");
    nbox("ONE REAL THING.", CX, 300, sm(AD - 0.1, AD + 0.1, u), MINT, INKC, 56);
    // the grey hbd wall slides away while the real message comes in
    const gone = sm(HA - 0.5, HA, u);
    for (let i = 0; i < 6; i++) {
      const col = i % 2, row = Math.floor(i / 2);
      hbd(330 + col * 340, 470 + row * 130 + gone * 400, sm(-LEAD, 0.1 + i * 0.06, u) * (1 - gone), PEOPLE[i][0], PEOPLE[i][1], 1.1);
    }
    bubble(quote("s4", 4), 110, 400, 800, u, { a: sm(HA - 0.25, HA, u),color: CYAN, label: "YOU", tail: "right", px: 66 });
    const ra = sm(NI + 0.1, NI + 0.35, u);
    if (ra > 0.01) {
      x.save(); pop(400, 1000, ra, -3);
      fill(() => circ(-200, 0, 40), PINK); ink(() => circ(-200, 0, 40), 5); text("S", -200, 2, 38, INKC, 900);
      fill(() => rr(-145, -50, 440, 100, 40), "#c9f7dd"); ink(() => rr(-145, -50, 440, 100, 40), 6);
      text("OMG THAT NIGHT", 75, 3, 46, INKC, 900);
      x.restore();
      badge("ok", 820, 1000, 60, ra, MINT);
    }
  }
  if (id === "s5") {
    const O = at("s5", "one"), BE = at("s5", "beats"), EM = at("s5", "emojis");
    panel(90, 400, 820, 600, sm(-LEAD, -LEAD + 0.12, u), (w, h) => {
      const fade = sm(BE, BE + 0.4, u);
      for (let i = 0; i < 10; i++) {
        const col = i % 5, row = Math.floor(i / 5);
        smiley(130 + col * 140, 150 + row * 300, 55, 1 - 0.75 * fade);
      }
    });
    nbox("ONE MEMORY", CX, 700, sm(O - 0.15, O + 0.1, u), LIME, INKC, 100, -3);
    burst("WINS.", 760, 1110, 105, sm(EM - 0.15, EM + 0.05, u), MINT, INKC, 70, 8);
  }
  if (id === "s6") shotScene(u, "MASKED", MINT);
  if (id === "s7") {
    const M = at("s7", "make"), PE = at("s7", "personal");
    nbox("MAKE IT", CX, 620, sm(M - 0.1, M + 0.1, u), ORANGE, "#fff", 120, -3);
    nbox("PERSONAL.", CX, 850, sm(PE - 0.15, PE + 0.05, u), ORANGE, "#fff", 120, 2);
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
window.__hf.buildReady["wittly-hbd-comic"] = shotReady.then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
