// wittly-lol (Wittly reel 5, series B NEVER: never reply with just "lol").
// STYLE: 8-BIT ARCADE - dark CRT screen with scanlines, chunky pixel lettering, a "CHAT HP" bar of pixel hearts
// that drains when you send "lol" (GAME OVER) and refills with the right reply (+1 DETAIL, +1 QUESTION, COMBO).
// Different from reel 1 (chat UI), 2 (kinetic text), 3 (comic), 4 (corkboard). Same voice (af_heart 1.3) and
// brand card as reels 1-4. Real app screen in s6 (Your replies, vibe chips, SAMPLE data). Time only from hf-seek.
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

const cv = document.getElementById("world");
const x = cv.getContext("2d");

const BG = "#120d22", BG2 = "#0b0814";
const LIME = "#c8ff3d", VIOLET = "#a78bfa", MINT = "#5ce6a8", PINK = "#ff5fa0", CYAN = "#5ad8ff", RED = "#ff3b4e", ORANGE = "#ff8a1f", YELLOW = "#ffe066", GREY = "#3a3250";
const CX = 480, TAU = Math.PI * 2;
const FONT = (px, w = 900) => `${w} ${px}px Inter, "Helvetica Neue", Arial, sans-serif`;
let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const STARS = Array.from({ length: 70 }, () => [Math.floor(rnd() * 108) * 10, Math.floor(rnd() * 192) * 10, rnd() * TAU, rnd() < 0.5 ? VIOLET : CYAN]);
const pop = (T, u) => back(T - 0.05, T + 0.22, u);

const SHOT = new Image(); SHOT.src = "assets/vibes.png";
const shotReady = new Promise((res) => { if (SHOT.complete && SHOT.naturalWidth) res(); else { SHOT.onload = res; SHOT.onerror = res; } });

// ---- pixel lettering: draw small, scale up with nearest-neighbour so it reads as 8-bit ----
const PX = document.createElement("canvas"); PX.width = 1080; PX.height = 300; const pc = PX.getContext("2d");
function pix(s, X, Y, size, color, maxW = 880, shadow = true, F = 5) {
  const fs = Math.max(6, Math.round(size / F));
  pc.setTransform(1, 0, 0, 1, 0, 0); pc.clearRect(0, 0, PX.width, PX.height);
  pc.font = FONT(fs); pc.textBaseline = "middle"; pc.textAlign = "left";
  const w = Math.ceil(pc.measureText(s).width) + 4, h = Math.ceil(fs * 1.45);
  let dw = w * F, dh = h * F; const sc = dw > maxW ? maxW / dw : 1; dw *= sc; dh *= sc;
  x.imageSmoothingEnabled = false;
  if (shadow) { pc.fillStyle = "#000"; pc.fillText(s, 2, h / 2); x.globalAlpha *= 0.8; x.drawImage(PX, 0, 0, w, h, X - dw / 2 + F * 1.6, Y - dh / 2 + F * 1.6, dw, dh); x.globalAlpha /= 0.8; pc.clearRect(0, 0, PX.width, PX.height); }
  pc.fillStyle = color; pc.fillText(s, 2, h / 2);
  x.drawImage(PX, 0, 0, w, h, X - dw / 2, Y - dh / 2, dw, dh);
  x.imageSmoothingEnabled = true;
}
// pixel text that pops in at T (scale) and can pulse
function pixPop(s, X, Y, size, color, T, u, maxW = 880, pulseAt = null) {
  const k = pop(T, u); if (k <= 0.01) return;
  let f = k; if (pulseAt !== null) f *= 1 + 0.1 * Math.exp(-Math.pow((u - pulseAt - 0.1) / 0.12, 2));
  x.save(); x.translate(X, Y); x.scale(f, f); x.globalAlpha = cl(k * 3); pix(s, 0, 0, size, color, maxW); x.restore();
}

function screenBG(t) {
  x.fillStyle = BG; x.fillRect(0, 0, 1080, 1920);
  // pixel grid floor glow
  x.strokeStyle = "rgba(167,139,250,0.07)"; x.lineWidth = 2;
  for (let X = 0; X <= 1080; X += 60) { x.beginPath(); x.moveTo(X, 0); x.lineTo(X, 1920); x.stroke(); }
  for (let Y = 0; Y <= 1920; Y += 60) { x.beginPath(); x.moveTo(0, Y); x.lineTo(1080, Y); x.stroke(); }
  STARS.forEach(([X, Y, p, c]) => { const a = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(t * 3 + p)); x.globalAlpha = a; x.fillStyle = c; x.fillRect(X, Y, 10, 10); });
  x.globalAlpha = 1;
}
function crt() {
  x.fillStyle = "rgba(0,0,0,0.16)"; for (let Y = 0; Y < 1920; Y += 6) x.fillRect(0, Y, 1080, 2);
  const v = x.createRadialGradient(540, 860, 500, 540, 860, 1300); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,0.6)");
  x.fillStyle = v; x.fillRect(0, 0, 1080, 1920);
}
// rectangle with stepped (pixel) corners
function stepRect(X, Y, w, h, s = 12) {
  x.beginPath();
  x.moveTo(X + 2 * s, Y); x.lineTo(X + w - 2 * s, Y); x.lineTo(X + w - 2 * s, Y + s); x.lineTo(X + w - s, Y + s); x.lineTo(X + w - s, Y + 2 * s); x.lineTo(X + w, Y + 2 * s);
  x.lineTo(X + w, Y + h - 2 * s); x.lineTo(X + w - s, Y + h - 2 * s); x.lineTo(X + w - s, Y + h - s); x.lineTo(X + w - 2 * s, Y + h - s); x.lineTo(X + w - 2 * s, Y + h);
  x.lineTo(X + 2 * s, Y + h); x.lineTo(X + 2 * s, Y + h - s); x.lineTo(X + s, Y + h - s); x.lineTo(X + s, Y + h - 2 * s); x.lineTo(X, Y + h - 2 * s);
  x.lineTo(X, Y + 2 * s); x.lineTo(X + s, Y + 2 * s); x.lineTo(X + s, Y + s); x.lineTo(X + 2 * s, Y + s); x.lineTo(X + 2 * s, Y);
  x.closePath();
}
// chat window "CHAT.EXE"
function win(Y0, Y1, dim = 0, border = VIOLET) {
  const X0 = 70, X1 = 890;
  x.fillStyle = BG2; stepRect(X0, Y0, X1 - X0, Y1 - Y0, 12); x.fill();
  x.lineWidth = 10; x.strokeStyle = dim > 0.5 ? GREY : border; x.stroke();
  x.fillStyle = dim > 0.5 ? GREY : border; x.fillRect(X0 + 24, Y0 + 10, X1 - X0 - 48, 62);
  pix("CHAT.EXE", X0 + 150, Y0 + 42, 40, BG2, 300, false);
  [0, 1, 2].forEach((i) => { x.fillStyle = BG2; x.fillRect(X1 - 80 - i * 44, Y0 + 26, 28, 28); });
}
function wrap(text, px, maxW) {
  x.font = FONT(px, 700); const out = []; let line = "";
  text.split(" ").forEach((w) => { const t = line ? line + " " + w : w; if (x.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; });
  if (line) out.push(line); return out;
}
// chat bubble; side "L" friend (pink) or "R" you (cyan). alphaFor(i) per word for typing. Returns box.
function bubble(lines, side, Y, k, color, fg = BG2, px = 48, wordAlpha = null) {
  if (k <= 0.01) return null;
  x.font = FONT(px, 700);
  const w = Math.max(...lines.map((l) => x.measureText(l).width)) + 70, h = lines.length * px * 1.22 + 46;
  const X = side === "L" ? 110 : 850 - w;
  x.save(); const ox = side === "L" ? X : X + w; x.translate(ox, Y); x.scale(k, k); x.translate(-ox, -Y); x.globalAlpha *= cl(k * 3);
  x.fillStyle = color; stepRect(X, Y, w, h, 10); x.fill();
  x.font = FONT(px, 700); x.textBaseline = "top"; x.textAlign = "left"; x.fillStyle = fg;
  let wi = 0;
  lines.forEach((l, i) => {
    let cx = X + 35; const cy = Y + 23 + i * px * 1.22;
    l.split(" ").forEach((wd) => { const a = wordAlpha ? wordAlpha(wi) : 1; if (a > 0) { x.globalAlpha = cl(k * 3) * a; x.fillText(wd, cx, cy); } cx += x.measureText(wd + " ").width; wi++; });
  });
  x.restore();
  return { X, Y, w, h };
}
const HEART = [".XX.XX.", "XXXXXXX", "XXXXXXX", ".XXXXX.", "..XXX..", "...X..."];
function heart(X, Y, b, fill) {
  HEART.forEach((r, j) => [...r].forEach((c, i) => {
    if (c !== "X") return;
    x.fillStyle = fill > 0.5 ? (j === 1 && i === 1 ? "#ffd0d8" : RED) : GREY; x.fillRect(X + i * b, Y + j * b, b - 1, b - 1);
  }));
}
function hpBar(Y, hp, u) {
  pix("CHAT HP", 190, Y + 34, 56, "#fff", 300);
  for (let i = 0; i < 5; i++) {
    const full = hp > i + 0.5; const edge = hp > i && hp < i + 1; // the heart being lost/won flickers
    const f = edge ? (Math.sin(u * 60) > 0 ? 1 : 0) : full ? 1 : 0;
    heart(370 + i * 100, Y, 12, f);
  }
}
const STORY = ["my cat just knocked my", "phone into the bath", "mid FaceTime. with my mom"];
const REPLY = "Mid FaceTime? Did your mom see the cat?".split(" ");

function frame(t) {
  const { id, u } = sceneOf(t);
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, 1080, 1920);
  if (id === "s8") { cta(u); crt(); return; }
  screenBG(t);
  x.save(); const z = 1 + 0.016 * Math.max(0, u); x.translate(CX, 760); x.scale(z, z); x.translate(-CX, -760);

  if (id === "s1") {
    const WH = at("s1", "whole"), NE = at("s1", "never"), LO = at("s1", "lol");
    pixPop("NEVER REPLY", CX, 320, 130, RED, -LEAD, u, 780, NE);
    pixPop("JUST \"LOL\"", CX, 460, 150, RED, -LEAD + 0.05, u, 760, LO);
    win(570, 1180);
    pix("FRIEND", 190, 680, 34, PINK, 200, false);
    bubble(STORY.slice(0, 2), "L", 720, pop(-LEAD + 0.1, u), PINK);
    bubble(STORY.slice(2), "L", 875, pop(WH, u), PINK);
    const lb = bubble(["lol"], "R", 1030, pop(LO, u), CYAN, BG2, 56);
    if (lb) { const fl = Math.exp(-Math.pow((u - LO - 0.08) / 0.1, 2)); x.fillStyle = `rgba(255,59,78,${0.35 * fl})`; x.fillRect(0, 0, 1080, 1920); }
  }
  if (id === "s2") {
    const RE = at("s2", "read"), DO = at("s2", "done");
    const hp = 5 - 4 * sm(RE - 0.1, DO + 0.15, u);
    hpBar(290, hp, u);
    // the giant lol
    const k = pop(-LEAD, u);
    x.save(); x.translate(CX, 640); x.scale(k, k); x.globalAlpha = cl(k * 3);
    x.fillStyle = CYAN; stepRect(-260, -150, 520, 300, 22); x.fill();
    pix("lol", 0, 0, 230, BG2, 460, false); x.restore();
    pixPop("= I READ IT.", CX, 920, 96, RED, RE, u);
    pixPop("I'M DONE.", CX, 1060, 110, RED, DO, u, 880, DO);
    // "-1" hit markers
    [RE + 0.1, RE + 0.4, DO - 0.2, DO + 0.05].forEach((T, i) => { const a = sm(T, T + 0.1, u) * (1 - sm(T + 0.35, T + 0.6, u)); if (a > 0) { x.globalAlpha = a; pix("-1", 820 - i * 70, 280 - 40 * sm(T, T + 0.6, u), 50, RED, 200); x.globalAlpha = 1; } });
  }
  if (id === "s3") {
    const ST = at("s3", "story"), DI = at("s3", "dies"), CH = at("s3", "chat");
    hpBar(290, 1 - sm(DI, CH, u), u);
    win(420, 1180, sm(CH - 0.1, CH, u));
    pix("FRIEND", 190, 530, 34, PINK, 200, false);
    // story bubbles crumble into pixels at "dies"
    const fall = sm(DI - 0.05, DI + 0.7, u);
    if (fall < 0.02) { bubble(STORY.slice(0, 2), "L", 570, 1, PINK); bubble(STORY.slice(2), "L", 725, 1, PINK); }
    else {
      seed = 99; x.save(); x.beginPath(); x.rect(80, 500, 800, 670); x.clip();
      for (let gx = 0; gx < 24; gx++) for (let gy = 0; gy < 12; gy++) {
        const bx = 110 + gx * 26, by = 570 + gy * 26; const sp = 0.6 + rnd() * 1.4, dl = rnd() * 0.3;
        const f2 = cl((fall - dl) / (1 - dl)); const dy = f2 * f2 * 700 * sp;
        if (gy > 8 && gx > 18) continue;
        x.globalAlpha = 1 - f2; x.fillStyle = (gx + gy) % 5 === 0 ? "#ff9cc4" : PINK; x.fillRect(bx, by + dy, 24, 24);
      }
      x.globalAlpha = 1; x.restore();
    }
    bubble(["lol"], "R", 900, 1, sm(CH - 0.1, CH, u) > 0.5 ? GREY : CYAN, BG2, 56);
    const go = sm(CH - 0.05, CH + 0.05, u);
    if (go > 0) { const bl = Math.floor(u * 6) % 2 === 0 ? 1 : 0.75; x.globalAlpha = go * bl; x.fillStyle = "rgba(0,0,0,0.55)"; x.fillRect(70, 900, 820, 230); pixPop("GAME OVER", CX, 1015, 150, RED, CH, u, 820); x.globalAlpha = 1; }
    void ST;
  }
  if (id === "s4") {
    const DE = at("s4", "detail"); const ws = W.s4.words;
    const times = REPLY.map((_, i) => (ws[i + 3] ? ws[i + 3].start : 99));
    pixPop("TRY THIS:", 290, 300, 100, MINT, -LEAD, u, 500);
    pixPop("1 DETAIL", 720, 300, 70, LIME, DE, u, 330);
    win(400, 1180, 0, MINT);
    pix("FRIEND", 190, 510, 34, PINK, 200, false);
    bubble(STORY.slice(0, 2), "L", 550, 1, PINK, BG2, 44);
    const b3 = bubble(STORY.slice(2), "L", 690, 1, PINK, BG2, 44);
    // highlight the detail "mid FaceTime"
    const hk = sm(DE - 0.1, DE + 0.1, u);
    if (b3 && hk > 0) { x.font = FONT(44, 700); const mw = x.measureText("mid FaceTime.").width; const blink = u < DE + 0.8 ? (Math.floor(u * 8) % 2 ? 1 : 0.4) : 1;
      x.globalAlpha = hk * blink; x.strokeStyle = LIME; x.lineWidth = 9; x.strokeRect(b3.X + 20, b3.Y + 10, mw + 34, 72); x.globalAlpha = 1; }
    const lines = wrap(REPLY.join(" "), 56, 650);
    bubble(lines, "R", 850, pop(times[0] - 0.02, u), CYAN, BG2, 56, (i) => sm(times[i] - 0.05, times[i] + 0.06, u));
  }
  if (id === "s5") {
    const D = at("s5", "detail"), Q = at("s5", "question"), CH = at("s5", "chat"), GO = at("s5", "going");
    hpBar(290, 5 * sm(0, GO, u), u);
    pixPop("+1 DETAIL", 300, 450, 80, LIME, D, u, 460);
    pixPop("+1 QUESTION", 640, 560, 80, VIOLET, Q, u, 520);
    win(660, 1180, 0, MINT);
    bubble(wrap(REPLY.join(" "), 46, 560), "R", 770, 1, CYAN, BG2, 46);
    // friend typing, then answers
    const ty = sm(CH - 0.2, CH, u) * (1 - sm(GO - 0.1, GO, u));
    if (ty > 0) { x.globalAlpha = ty; x.fillStyle = PINK; stepRect(110, 950, 200, 90, 10); x.fill(); [0, 1, 2].forEach((i) => { const b = Math.sin(u * 10 - i) > 0 ? -8 : 0; x.fillStyle = BG2; x.fillRect(150 + i * 45, 985 + b, 24, 24); }); x.globalAlpha = 1; }
    bubble(["she saw EVERYTHING"], "L", 950, pop(GO, u), PINK, BG2, 50);
  }
  if (id === "s6") {
    const TH = at("s6", "three"), VI = at("s6", "vibe");
    pixPop("WITTLY WRITES 3", CX, 280, 90, LIME, -LEAD, u, 860);
    // crop of the real screen: header, the six vibe chips, reply 1 and 2, the start of reply 3 (source rows 180-2000)
    const SY0 = 180, SY1 = 2000, SW = 1290;
    const ph = 780, pw = ph * SW / (SY1 - SY0);
    const k = pop(-LEAD + 0.05, u); const X0 = CX - pw / 2, Y0 = 395;
    x.save(); x.translate(CX, Y0 + ph / 2); x.scale(k, k); x.translate(-CX, -(Y0 + ph / 2));
    x.fillStyle = LIME; stepRect(X0 - 20, Y0 - 20, pw + 40, ph + 40, 12); x.fill();
    x.fillStyle = "#000"; x.fillRect(X0, Y0, pw, ph); if (SHOT.naturalWidth) x.drawImage(SHOT, 0, SY0, SW, SY1 - SY0, X0, Y0, pw, ph);
    x.restore();
    pixPop("x3", 95, 800, 100, MINT, TH, u, 170);
    // point at the vibe chips (source rows ~320-640)
    const vk = sm(VI - 0.1, VI + 0.1, u), sc = ph / (SY1 - SY0);
    if (vk > 0) { x.globalAlpha = vk; x.strokeStyle = PINK; x.lineWidth = 9; x.strokeRect(X0 + 4, Y0 + (320 - SY0) * sc, pw - 8, (640 - 320) * sc); x.globalAlpha = 1; }
    pixPop("YOUR", 860, 480, 56, PINK, VI - 0.1, u, 150);
    pixPop("VIBE", 860, 545, 56, PINK, VI - 0.05, u, 150);
  }
  if (id === "s7") {
    const AS = at("s7", "ask");
    const k1 = pop(-LEAD, u), k2 = pop(AS - 0.05, u);
    if (k1 > 0.01) { x.save(); x.translate(CX, 640); x.scale(k1, k1); x.fillStyle = ORANGE; stepRect(-410, -110, 820, 220, 16); x.fill(); pix("DON'T JUST LAUGH.", 0, 0, 100, "#fff", 760); x.restore(); }
    if (k2 > 0.01) { x.save(); x.translate(CX, 900); x.scale(k2, k2); x.fillStyle = ORANGE; stepRect(-410, -110, 820, 220, 16); x.fill(); pix("ASK SOMETHING.", 0, 0, 110, "#fff", 760); x.restore(); }
  }
  x.restore();
  crt();
}

const rr = (X, Y, w, h, r) => { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); };
function txt(s, X, Y, px, color, maxW = 2000) {
  x.save(); x.font = FONT(px); const w = x.measureText(s).width; const sc = w > maxW ? maxW / w : 1;
  x.translate(X, Y); x.scale(sc, sc); x.fillStyle = color; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(s, 0, 0); x.restore();
}
// s8 brand card (same as reels 1-4): wittly wordmark, FOLLOW / @WITTLYCHAT, APP COMING SOON. Text only.
function cta(u) {
  x.fillStyle = BG; x.fillRect(0, 0, 1080, 1920);
  const [c1 = "FOLLOW", c2 = "@WITTLYCHAT"] = BRAND.cta || [];
  const k0 = back(0, 0.35, u);
  const br = 1 + 0.02 * Math.sin(u * 3); x.save(); x.translate(CX, 800); x.scale(br, br); x.translate(-CX, -800);
  x.save(); x.translate(CX, 520); x.scale(k0, k0); txt("wittly", 0, 0, 130, LIME); x.restore();
  const k1 = sm(0.1, 0.35, u), k2 = sm(0.25, 0.5, u);
  x.save(); x.globalAlpha = k1; txt(c1, CX, 740 + (1 - k1) * 30, 120, "#fff"); x.restore();
  x.save(); x.globalAlpha = k2; x.font = FONT(110); const w = Math.min(880, x.measureText(c2).width + 60);
  x.fillStyle = LIME; rr(CX - w / 2, 800 + (1 - k2) * 30, w, 160, 40); x.fill();
  txt(c2, CX, 884 + (1 - k2) * 30, 110, BG2, w - 60); x.restore();
  if (BRAND.sub) { const k3 = sm(0.4, 0.7, u); x.save(); x.globalAlpha = k3; x.font = FONT(44); const sw = x.measureText(BRAND.sub).width + 70;
    x.fillStyle = VIOLET; rr(CX - sw / 2, 1020, sw, 80, 40); x.fill(); txt(BRAND.sub, CX, 1062, 44, BG2); x.restore(); }
  x.restore();
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["wittly-lol-arcade"] = shotReady.then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
