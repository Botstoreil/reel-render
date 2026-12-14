// wittly-no-reply (Wittly reel 12, last of the series: "Sometimes the best reply is no reply").
// STYLE: NIGHTSTAND - a dark bedroom at night, the phone propped on a nightstand lights the room; the mean text arrives,
// a reply war blows up on the screen, then the phone flips face down, the window turns from moon to sunrise.
// Different from reels 1-11. Same voice (af_heart 1.3) and the same brand card. All chat text is invented.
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
const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
const rgb = (c) => `rgb(${c[0]},${c[1]},${c[2]})`;

const cv = document.getElementById("world");
const x = cv.getContext("2d");

const BG = "#120d22", BG2 = "#0b0814";
const LIME = "#c8ff3d", VIOLET = "#b9a4ff", MINT = "#7ff0b8", CYAN = "#8fe4ff", RED = "#ff4d5a", ORANGE = "#ffa040";
const CX = 480;
const FONT = (px, w = 900) => `${w} ${px}px Inter, "Helvetica Neue", Arial, sans-serif`;
const rr = (c, X, Y, w, h, r) => { c.beginPath(); c.moveTo(X + r, Y); c.arcTo(X + w, Y, X + w, Y + h, r); c.arcTo(X + w, Y + h, X, Y + h, r); c.arcTo(X, Y + h, X, Y, r); c.arcTo(X, Y, X + w, Y, r); c.closePath(); };

function txt(s, X, Y, px, color, maxW = 860, w = 900, align = "center") {
  x.save(); x.font = FONT(px, w); const m = x.measureText(s).width; const sc = m > maxW ? maxW / m : 1;
  x.translate(X, Y); x.scale(sc, sc); x.fillStyle = color; x.textAlign = align; x.textBaseline = "middle"; x.fillText(s, 0, 0); x.restore();
}
function sign(s, X, Y, px, color, T, u, P = null, maxW = 780, alpha = 1) {
  if (u < T || alpha <= 0) return;
  let k = back(T, T + 0.25, u);
  if (P !== null) k *= 1 + 0.1 * Math.exp(-Math.pow((u - P - 0.1) / 0.12, 2));
  x.save(); x.translate(X, Y); x.scale(k, k); x.globalAlpha = cl((u - T) / 0.1) * alpha;
  x.shadowColor = color; x.shadowBlur = 28; txt(s, 0, 0, px, color, maxW); x.shadowBlur = 0; txt(s, 0, 0, px, color, maxW);
  x.restore();
}

// ---- the room. night 0 -> morning 1
const NIGHT_TOP = [14, 14, 40], NIGHT_BOT = [6, 6, 18], DAWN_TOP = [70, 54, 110], DAWN_BOT = [40, 24, 44];
function room(day, glow) {
  const g = x.createLinearGradient(0, 0, 0, 1920);
  g.addColorStop(0, rgb(mix(NIGHT_TOP, DAWN_TOP, day))); g.addColorStop(1, rgb(mix(NIGHT_BOT, DAWN_BOT, day)));
  x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
  // window (behind everything): moon at night, sun rising at dawn
  const WX = 250, WY = 470, WW = 460, WH = 420;
  x.save(); rr(x, WX, WY, WW, WH, 18); x.clip();
  const sk = x.createLinearGradient(0, WY, 0, WY + WH);
  sk.addColorStop(0, rgb(mix([10, 12, 34], [255, 170, 110], day))); sk.addColorStop(1, rgb(mix([20, 22, 52], [255, 214, 150], day)));
  x.fillStyle = sk; x.fillRect(WX, WY, WW, WH);
  for (let i = 0; i < 14; i++) { const sx = WX + ((i * 137) % WW), sy = WY + ((i * 71) % (WH - 120)); x.fillStyle = `rgba(255,255,255,${0.5 * (1 - day)})`; x.fillRect(sx, sy, 4, 4); }
  const my = WY + 110 + 300 * day; x.fillStyle = `rgba(240,240,255,${1 - day})`; x.beginPath(); x.arc(WX + 330, my, 46, 0, Math.PI * 2); x.fill();
  const sy = WY + WH + 40 - 240 * day; x.save(); x.shadowColor = "#ffcc66"; x.shadowBlur = 60; x.fillStyle = `rgba(255,214,110,${day})`; x.beginPath(); x.arc(WX + 150, sy, 70, 0, Math.PI * 2); x.fill(); x.restore();
  x.fillStyle = rgb(mix([30, 26, 60], [120, 70, 90], day)); x.fillRect(WX, WY + WH - 70, WW, 70); // rooftops
  x.restore();
  x.strokeStyle = rgb(mix([60, 52, 100], [140, 110, 150], day)); x.lineWidth = 14; rr(x, WX, WY, WW, WH, 18); x.stroke();
  x.lineWidth = 8; x.beginPath(); x.moveTo(WX + WW / 2, WY); x.lineTo(WX + WW / 2, WY + WH); x.moveTo(WX, WY + WH / 2); x.lineTo(WX + WW, WY + WH / 2); x.stroke();
  // nightstand
  x.fillStyle = rgb(mix([40, 30, 50], [110, 72, 60], day)); rr(x, 90, 1150, 780, 70, 14); x.fill();
  x.fillStyle = rgb(mix([28, 20, 36], [80, 50, 44], day)); x.fillRect(130, 1220, 700, 260);
  // phone light on the room
  if (glow > 0) { const r = x.createRadialGradient(CX, 820, 60, CX, 820, 760); r.addColorStop(0, `rgba(143,228,255,${0.22 * glow})`); r.addColorStop(1, "rgba(143,228,255,0)"); x.fillStyle = r; x.fillRect(0, 0, 1080, 1920); }
}
function clock(label, day) {
  x.save(); x.fillStyle = "#0a0712"; rr(x, 730, 1062, 180, 88, 16); x.fill();
  x.shadowColor = day > 0.5 ? ORANGE : RED; x.shadowBlur = 16; txt(label, 820, 1107, 46, day > 0.5 ? ORANGE : RED, 180, 800); x.restore();
}

// ---- the phone. bubbles: [{me, text, a, hot}] newest last; flip 0..1 (1 = back up); lay 0..1 (1 = lying flat)
function wrap(s, maxW) {
  const words = s.split(" "), lines = []; let line = "";
  for (const w of words) { const t = line ? line + " " + w : w; if (x.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
  if (line) lines.push(line); return lines;
}
function phone(bubbles, flip = 0, lay = 0, shake = 0, dim = 0) {
  const PW = 440, PH = 700, top = 450;
  const fy = Math.cos(Math.PI * flip); // 1 -> -1
  const cyP = top + PH / 2 + 300 * lay;
  const sy = Math.abs(fy) * (1 - 0.82 * lay) + 0.18 * lay;
  x.save(); x.translate(CX + shake * Math.sin(shake * 97), cyP); x.scale(1 - 0.0 * lay, Math.max(0.02, sy)); x.translate(-CX, -(top + PH / 2));
  const X0 = CX - PW / 2;
  x.shadowColor = fy > 0 ? CYAN : "#000"; x.shadowBlur = fy > 0 ? 50 : 20; x.fillStyle = "#05040a"; rr(x, X0 - 16, top - 16, PW + 32, PH + 32, 56); x.fill(); x.shadowBlur = 0;
  if (fy <= 0) { // back of the phone
    const g = x.createLinearGradient(X0, top, X0 + PW, top + PH); g.addColorStop(0, "#2a2440"); g.addColorStop(1, "#141020");
    x.fillStyle = g; rr(x, X0, top, PW, PH, 44); x.fill();
    x.fillStyle = "#0a0812"; rr(x, X0 + 30, top + 30, 140, 140, 34); x.fill();
    x.fillStyle = "#2c2a3a"; for (const [a, b] of [[70, 70], [130, 70], [70, 130]]) { x.beginPath(); x.arc(X0 + a, top + b, 22, 0, Math.PI * 2); x.fill(); }
    x.restore(); return;
  }
  x.fillStyle = "#151025"; rr(x, X0, top, PW, PH, 44); x.fill();
  x.save(); rr(x, X0, top, PW, PH, 44); x.clip();
  x.fillStyle = "#1f1838"; x.fillRect(X0, top, PW, 90); txt("them", CX, top + 52, 34, "#e8e2ff", 300, 800);
  // bubbles stacked from the bottom up
  x.font = FONT(42, 800); let Y = top + PH - 40;
  for (let i = bubbles.length - 1; i >= 0; i--) {
    const b = bubbles[i]; if (b.a <= 0) continue;
    x.font = FONT(42, 800);
    const lines = wrap(b.text, 330); const bw = Math.max(...lines.map((l) => x.measureText(l).width)) + 44, bh = lines.length * 50 + 30;
    const bx = b.me ? X0 + PW - 22 - bw : X0 + 22; Y -= bh * b.a + 14;
    x.save(); x.globalAlpha = b.a; const k = 0.7 + 0.3 * b.a; x.translate(bx + (b.me ? bw : 0), Y + bh); x.scale(k, k); x.translate(-(bx + (b.me ? bw : 0)), -(Y + bh));
    if (b.hot) { x.shadowColor = RED; x.shadowBlur = 26; }
    x.fillStyle = b.me ? (b.hot ? "#c2304a" : "#7a5cff") : (b.hot ? "#4a1c2a" : "#2e2850"); rr(x, bx, Y, bw, bh, 26); x.fill(); x.shadowBlur = 0;
    if (b.hot) { x.strokeStyle = RED; x.lineWidth = 4; x.stroke(); }
    x.fillStyle = "#ffffff"; x.textAlign = "left"; x.textBaseline = "middle"; x.font = FONT(42, 800);
    lines.forEach((l, j) => x.fillText(l, bx + 22, Y + 40 + j * 50));
    x.restore();
    if (Y < top + 100) break;
  }
  if (dim > 0) { x.fillStyle = `rgba(5,4,10,${0.75 * dim})`; x.fillRect(X0, top, PW, PH); }
  x.restore();
  x.restore();
}

const pop = (u, T, d = 0.22) => sm(T, T + d, u);
function frame(t) {
  const { id, u } = sceneOf(t);
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, 1080, 1920);
  if (id === "s8") return cta(u);
  const z = 1 + 0.012 * Math.max(0, u);
  const zoom = () => { x.translate(CX, 820); x.scale(z, z); x.translate(-CX, -820); };

  // shared chat history (s1 pings -> s2 mean text -> s3 the fight)
  const PINGS = [{ text: "hey" }, { text: "u up?" }, { text: "hello??" }, { text: "why aren't you answering" }];

  if (id === "s1") {
    room(0, 1); x.save(); zoom();
    const T = [0.2, 0.55, 0.85, 1.15];
    phone(PINGS.map((p, i) => ({ ...p, a: pop(u, T[i]) })));
    clock("1:47", 0);
    x.restore();
    const SO = at("s1", "sometimes"), BE = at("s1", "best");
    const a1 = 1 - sm(SO - 0.15, SO, u);
    sign("NEVER REPLY", CX, 250, 110, RED, -LEAD, u, at("s1", "never"), 780, a1);
    sign("TO EVERY TEXT", CX, 360, 96, RED, at("s1", "every") - 0.15, u, at("s1", "text"), 780, a1);
    sign("NO REPLY =", CX, 250, 104, MINT, SO - 0.05, u, at("s1", "no"));
    sign("BEST REPLY", CX, 360, 104, MINT, BE - 0.1, u, BE);
  }
  if (id === "s2") {
    room(0, 1); x.save(); zoom();
    const SE = at("s2", "send"), ME = at("s2", "mean");
    phone([...PINGS.map((p) => ({ ...p, a: 1 })), { text: "honestly you're the worst", hot: true, a: pop(u, SE) }]);
    clock("1:47", 0);
    x.restore();
    sign("1:47 AM", CX, 250, 110, RED, -LEAD, u, at("s2", "night"));
    sign("SOMETHING MEAN", CX, 360, 92, RED, ME - 0.1, u, ME);
  }
  if (id === "s3") {
    const FI = at("s3", "fire"), NO = at("s3", "now"), FG = at("s3", "fight");
    const shake = u > NO ? 4 + 10 * sm(NO, FG + 0.2, u) : 0;
    room(0, 1); x.save(); zoom();
    const war = [
      { me: true, hot: true, text: "oh YOU'RE the worst", a: pop(u, FI) },
      { hot: true, text: "wow. seriously??", a: pop(u, NO) },
      { me: true, hot: true, text: "yeah seriously", a: pop(u, NO + 0.2) },
      { hot: true, text: "whatever", a: pop(u, FG - 0.05) },
      { me: true, hot: true, text: "FINE", a: pop(u, FG + 0.15) },
    ];
    phone([{ text: "honestly you're the worst", hot: true, a: 1 }, ...war], 0, 0, shake);
    clock("1:51", 0);
    x.restore();
    if (u > FG) { const f = Math.exp(-Math.pow((u - FG - 0.05) / 0.09, 2)); x.fillStyle = `rgba(255,77,90,${0.18 * f})`; x.fillRect(0, 0, 1080, 1920); }
    sign("FIRE BACK?", CX, 250, 110, RED, -LEAD, u, at("s3", "back"));
    sign("NOW IT'S A FIGHT", CX, 360, 88, RED, NO - 0.05, u, FG);
  }
  if (id === "s4") {
    const FA = at("s4", "face"), DO = at("s4", "down");
    const flip = sm(FA - 0.1, DO + 0.15, u), lay = sm(DO + 0.15, DO + 0.5, u);
    room(0, 1 - flip); x.save(); zoom();
    phone([{ hot: true, text: "whatever", a: 1 }, { me: true, hot: true, text: "FINE", a: 1 }], flip, lay, 0, sm(0, 0.4, u));
    clock("1:52", 0);
    x.restore();
    sign("INSTEAD:", CX, 250, 104, MINT, -LEAD, u, at("s4", "instead"));
    sign("PHONE FACE DOWN", CX, 360, 90, MINT, at("s4", "put") - 0.1, u, DO);
  }
  if (id === "s5") {
    const MO = at("s5", "morning"), RE = at("s5", "reply"), NT = at("s5", "not");
    const day = sm(0.3, MO + 0.1, u);
    room(day, 0); x.save(); zoom();
    phone([], 1, 1);
    clock(u < MO ? "1:52" : "7:30", u < MO ? 0 : 1);
    // floating Z's while it is still night
    for (let i = 0; i < 3; i++) { const p = cl((u - i * 0.25) / 1.1); if (p <= 0 || p >= 1) continue; x.save(); x.globalAlpha = Math.sin(Math.PI * p) * (1 - day); txt("Z", 330 + i * 60 + 40 * p, 1060 - 260 * p, 60 + i * 12, VIOLET, 200); x.restore(); }
    x.restore();
    sign("SLEEP ON IT", CX, 250, 110, VIOLET, -LEAD, u, at("s5", "sleep"));
    const a2 = 1 - sm(NT - 0.15, NT, u);
    sign("REPLY LATER", CX, 360, 92, MINT, RE - 0.1, u, MO, 780, a2);
    sign("OR NOT AT ALL", CX, 360, 92, MINT, NT - 0.05, u, at("s5", "all"));
  }
  if (id === "s6") {
    room(1, 0); x.save(); zoom(); phone([], 1, 1); clock("7:30", 1); x.restore();
    x.fillStyle = "rgba(11,8,20,0.55)"; x.fillRect(0, 0, 1080, 1920);
    const GO = at("s6", "good"), BA = at("s6", "bad"), UN = at("s6", "unsent");
    const card = (Y, c, l1, l2, T, P) => {
      if (u < T) return; const k = back(T, T + 0.25, u) * (1 + 0.06 * Math.exp(-Math.pow((u - P - 0.1) / 0.12, 2)));
      x.save(); x.translate(CX, Y + 130); x.scale(k, k); x.translate(-CX, -(Y + 130)); x.globalAlpha = cl((u - T) / 0.1);
      x.fillStyle = "rgba(12,9,24,0.92)"; x.shadowColor = c; x.shadowBlur = 30; rr(x, 120, Y, 720, 260, 34); x.fill(); x.shadowBlur = 0;
      x.strokeStyle = c; x.lineWidth = 6; x.stroke();
      txt(l1, CX, Y + 80, 64, c, 640); txt(l2, CX, Y + 175, 76, "#ffffff", 640); x.restore();
    };
    card(330, MINT, "GOOD REPLY", "CAN WAIT", GO - 0.05, at("s6", "wait"));
    card(680, RED, "BAD REPLY", "CAN'T UNSEND", BA - 0.05, UN);
    if (u > UN) { const p = sm(UN, UN + 0.25, u); x.save(); x.strokeStyle = RED; x.lineWidth = 14; x.lineCap = "round"; x.shadowColor = RED; x.shadowBlur = 20;
      x.beginPath(); x.moveTo(740, 700); x.lineTo(740 + 70 * p, 700 + 70 * p); x.moveTo(810, 700); x.lineTo(810 - 70 * p, 700 + 70 * p); x.stroke(); x.restore(); }
  }
  if (id === "s7") {
    room(1, 0); x.save(); zoom(); phone([], 1, 1); clock("7:30", 1); x.restore();
    x.fillStyle = "rgba(11,8,20,0.6)"; x.fillRect(0, 0, 1080, 1920);
    sign("NO REPLY", CX, 640, 140, ORANGE, -LEAD, u, at("s7", "no"));
    sign("IS A REPLY", CX, 820, 130, ORANGE, at("s7", "is") - 0.1, u, at("s7", "reply", 2));
  }
}

// s8 brand card (same as reels 1-11): wittly wordmark, FOLLOW / @WITTLYCHAT, APP COMING SOON. Text only.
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
window.__hf.buildReady["wittly-nightstand"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
