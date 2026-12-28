// luna-one-bad-day (Luna 12) - NIGHT SKY storybook style, helpers copied from luna-friends-cycle.
// Story: one grumpy day -> "this is me now" (crossed) -> flat battery, "lazy", plans cancelled -> guilt the next day ->
// look back at the same day of the last cycle -> same face there too: a pattern, not failing -> plan a softer day ->
// one bad day is data, not a verdict.
const { S, W, LEAD, BRAND = {} } = window.__EV;
const IDS = Object.keys(S);
const at = (id, word, n = 1, frac = 0.5) => {
  const k = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
  const hits = (W[id] ? W[id].words : []).filter((w) => k(w.text).startsWith(k(word)));
  if (!hits[n - 1]) return (S[id] ? S[id][1] : 2) * frac; // safe fallback, never break the render
  return hits[n - 1].start;
};
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const back = (a, b, x) => { const t = cl((x - a) / (b - a)); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const flash = (u, T) => Math.max(0, 1 - Math.abs(u - T) / 0.25);
const lerp = (a, b, k) => a + (b - a) * k;
const sceneOf = (t) => { let id = IDS[0]; for (const k of IDS) if (t >= S[k][0]) id = k; return { id, u: t - S[id][0] - LEAD, d: S[id][1] }; };
const on = (id, w, u, a = 0.1, b = 0.15, n = 1, frac = 0.5) => sm(at(id, w, n, frac) - a, at(id, w, n, frac) + b, u);

const RED = "#ff6f8a", GREEN = "#7ef0b0", VIOLET = "#c8a8ff", ORANGE = "#ffb86b", WHITE = "#ffffff", GOLD = "#ffe08a", DIM = "#6b5a99", BLUE = "#8fb8ff";
const CX = 510;
const cv = document.getElementById("world");
const x = cv.getContext("2d");
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const STARS = (() => { const r = rng(12), a = []; for (let i = 0; i < 140; i++) a.push([r() * 1080, r() * 1920, 0.8 + r() * 2.4, r() * 6.28]); return a; })();
function sky(t) {
  const g = x.createLinearGradient(0, 0, 0, 1920);
  g.addColorStop(0, "#120a2a"); g.addColorStop(0.55, "#22124a"); g.addColorStop(1, "#3a1a4f");
  x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
  for (const [sx, sy, r, p] of STARS) { x.globalAlpha = 0.35 + 0.35 * Math.sin(t * 1.7 + p); x.fillStyle = WHITE; x.beginPath(); x.arc(sx, sy, r, 0, 6.28); x.fill(); }
  x.globalAlpha = 1;
  x.fillStyle = "#2a1546"; x.beginPath(); x.moveTo(0, 1560); x.quadraticCurveTo(300, 1470, 620, 1540); x.quadraticCurveTo(880, 1600, 1080, 1520); x.lineTo(1080, 1920); x.lineTo(0, 1920); x.fill();
}
const FONT = (px) => `900 ${px}px Inter, Arial, sans-serif`;
function rr(X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
function mix(a, b, k) { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], k))).join(",")})`; }
function glow(c, b) { x.shadowColor = c; x.shadowBlur = b; }

let curU = 0;
function words(lines, color, cy, t0, a = 1, maxPx = 140, flashK = 0) {
  if (a <= 0) return;
  x.save(); x.textAlign = "center"; x.textBaseline = "middle";
  const sizes = lines.map((L) => { x.font = FONT(100); return Math.min(maxPx, (800 / x.measureText(L).width) * 100); });
  const tot = sizes.reduce((s, p) => s + p * 1.05, 0);
  let y = cy - tot / 2, wi = 0;
  lines.forEach((L, li) => {
    const px = sizes[li]; x.font = FONT(px);
    const parts = L.split(" "), sp = x.measureText(" ").width;
    const ws = parts.map((p) => x.measureText(p).width), full = ws.reduce((s, w) => s + w, 0) + sp * (parts.length - 1);
    let X = CX - full / 2; const Y = y + px * 0.52;
    parts.forEach((p, i) => {
      const k = back(t0 + wi * 0.07, t0 + wi * 0.07 + 0.32, curU), o = sm(t0 + wi * 0.07, t0 + wi * 0.07 + 0.12, curU);
      const s = 0.4 + 0.6 * k;
      x.save(); x.translate(X + ws[i] / 2, Y + (1 - k) * 40); x.scale(s, s); x.globalAlpha = a * o;
      x.lineWidth = px * 0.16; x.strokeStyle = "#120a2a"; x.lineJoin = "round"; x.strokeText(p, 0, 0);
      x.fillStyle = flashK > 0.05 ? mix(color, WHITE, flashK * 0.8) : color;
      glow(color, 18); x.fillText(p, 0, 0);
      x.restore();
      X += ws[i] + sp; wi++;
    });
    y += px * 1.05;
  });
  x.restore();
}
function tag(txt, X, Y, color, a, px = 42) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.font = FONT(px); x.textAlign = "center"; x.textBaseline = "middle";
  const w = x.measureText(txt).width + 44, s = 0.6 + 0.4 * cl(a);
  X = Math.min(X, 920 - w / 2); X = Math.max(X, 60 + w / 2);
  x.translate(X, Y); x.scale(s, s);
  x.fillStyle = "rgba(18,10,42,0.9)"; rr(-w / 2, -px * 0.75, w, px * 1.5, px * 0.75); x.fill();
  x.lineWidth = 5; x.strokeStyle = color; x.stroke();
  x.fillStyle = color; x.fillText(txt, 0, 3); x.restore();
}
function cross(X, Y, r, k, c = RED) {
  if (k <= 0) return;
  x.save(); x.strokeStyle = c; x.lineWidth = 22; x.lineCap = "round"; glow(c, 16);
  const a = cl(k * 2), b = cl(k * 2 - 1);
  x.beginPath(); x.moveTo(X - r, Y - r); x.lineTo(lerp(X - r, X + r, a), lerp(Y - r, Y + r, a)); x.stroke();
  if (b > 0) { x.beginPath(); x.moveTo(X + r, Y - r); x.lineTo(lerp(X + r, X - r, b), lerp(Y - r, Y + r, b)); x.stroke(); }
  x.restore();
}
function check(X, Y, s, a, c = GREEN) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s); x.lineCap = "round"; x.strokeStyle = c; x.lineWidth = 20; glow(c, 16);
  x.beginPath(); x.arc(0, 0, 70, 0, Math.PI * 2 * cl(a * 1.3)); x.stroke(); x.beginPath(); x.moveTo(-36, 4); x.lineTo(-10, 30); x.lineTo(38, -26); x.stroke(); x.restore();
}
function moon(X, Y, r, a = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(X, Y);
  x.fillStyle = "#f4ecff"; glow("#f4ecff", 30); x.beginPath(); x.arc(0, 0, r, 0, 6.28); x.fill();
  x.shadowBlur = 0; x.fillStyle = "#22124a"; x.beginPath(); x.arc(r * 0.42, -r * 0.27, r * 0.86, 0, 6.28); x.fill();
  x.restore();
}

// ---- props for this reel ----
// a week row of 7 day cells; BAD = the index of the grumpy day
const STEP = 122, CW = 104, BAD = 4;
const DX = (i) => CX - 3 * STEP + i * STEP;
function cell(i, Y, c, a, hi = 0) {
  if (a <= 0) return;
  const X = DX(i);
  x.save(); x.globalAlpha = cl(a);
  x.fillStyle = hi > 0 ? mix("#1a0f36", c, 0.25 * cl(hi)) : "rgba(18,10,42,0.88)"; rr(X - CW / 2, Y - CW / 2, CW, CW, 18); x.fill();
  x.lineWidth = 4 + 4 * cl(hi); x.strokeStyle = hi > 0 ? c : DIM; glow(c, 6 + 18 * cl(hi)); x.stroke();
  x.restore();
}
// mood face: mood 1 = smile, 0 = flat, -1 = frown
function face(X, Y, r, c, mood, a) {
  if (a <= 0) return;
  const s = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s); x.strokeStyle = c; x.fillStyle = c; x.lineWidth = r * 0.16; x.lineCap = "round"; glow(c, 10);
  x.beginPath(); x.arc(0, 0, r, 0, 6.28); x.stroke();
  x.beginPath(); x.arc(-r * 0.35, -r * 0.2, r * 0.11, 0, 6.28); x.arc(r * 0.35, -r * 0.2, r * 0.11, 0, 6.28); x.fill();
  x.beginPath(); x.moveTo(-r * 0.42, r * 0.38 - mood * r * 0.0); x.quadraticCurveTo(0, r * 0.38 + mood * r * 0.32, r * 0.42, r * 0.38); x.stroke();
  x.restore();
}
const MOODS = [1, 1, 0, 1, -1, 1, 1];
function week(Y, a, opt = {}) {
  const { label = "", lc = VIOLET, hiBad = 0, hiC = GOLD, badMood = -1, badA = 1, showFaces = 1, faceC = VIOLET, only = 7 } = opt;
  for (let i = 0; i < 7; i++) {
    const k = cl(a * 7 - i * 0.6);
    cell(i, Y, i === BAD ? hiC : lc, k, i === BAD ? hiBad : 0);
    if (i >= only) continue;
    if (i === BAD) face(DX(i), Y, 32, badMood < 0 ? RED : GREEN, badMood, k * badA);
    else face(DX(i), Y, 32, faceC, MOODS[i], k * showFaces * 0.8);
  }
  if (label) tag(label, DX(0) + 60, Y - 100, lc, a, 34);
}
function battery(X, Y, level, c, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.lineWidth = 10; x.strokeStyle = c; glow(c, 14);
  rr(-80, -150, 160, 300, 26); x.stroke(); x.fillStyle = c; rr(-34, -178, 68, 26, 8); x.fill();
  const n = Math.max(0, Math.min(4, level));
  for (let i = 0; i < 4; i++) { const f = cl(n - i); if (f <= 0) continue; x.globalAlpha = cl(a) * f; rr(-58, 92 - i * 64, 116, 50, 10); x.fill(); }
  x.restore();
}
function plan(txt, X, Y, a, strike) {
  if (a <= 0) return;
  tag(txt, X, Y, VIOLET, a, 44);
  if (strike <= 0) return;
  x.save(); x.font = FONT(44); const w = x.measureText(txt).width + 60;
  x.strokeStyle = RED; x.lineWidth = 12; x.lineCap = "round"; glow(RED, 14);
  x.beginPath(); x.moveTo(X - w / 2, Y); x.lineTo(X - w / 2 + w * cl(strike), Y); x.stroke(); x.restore();
}
function arrowUp(X, Y0, Y1, k, c = GOLD) {
  if (k <= 0) return;
  const Ye = lerp(Y0, Y1, cl(k));
  x.save(); x.strokeStyle = c; x.fillStyle = c; x.lineWidth = 12; x.lineCap = "round"; glow(c, 16);
  x.beginPath(); x.moveTo(X, Y0); x.lineTo(X, Ye); x.stroke();
  x.beginPath(); x.moveTo(X, Ye - 18); x.lineTo(X - 24, Ye + 14); x.lineTo(X + 24, Ye + 14); x.closePath(); x.fill(); x.restore();
}
function band(X, Y0, Y1, a) { if (a <= 0) return; x.save(); x.globalAlpha = 0.22 * a; x.fillStyle = GREEN; glow(GREEN, 24); rr(X - 74, Y0, 148, Y1 - Y0, 26); x.fill(); x.globalAlpha = a; x.strokeStyle = GREEN; x.lineWidth = 7; x.stroke(); x.restore(); }

function draw(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  sky(t);
  const cut = 1 - sm(-LEAD, 0.22 - LEAD, u);
  const z = 1 + 0.035 * cl(u / Math.max(1, d)) + 0.05 * cut * cut;
  x.save(); x.translate(CX, 900); x.scale(z, z); x.translate(-CX, -900);

  if (id === "s1") {
    // a good week with one grumpy day; "THIS IS ME NOW" gets crossed out
    const Gr = on("s1", "grumpy", u, 0.1, 0.3, 1, 0.5), De = on("s1", "decide", u, 0.05, 0.3, 1, 0.5), No = on("s1", "now", u, 0.05, 0.4, 1, 0.5);
    week(860, sm(0, 0.5, u), { label: "THIS WEEK", hiBad: Gr, hiC: RED, badA: Gr });
    const shk = De * 5 * Math.sin(u * 38) * (1 - No);
    tag("THIS IS ME NOW", CX + shk, 1090, RED, De, 50);
    cross(CX, 1090, 70, No);
  }
  if (id === "s2") {
    // battery drains to empty, "LAZY", then every plan gets struck through
    const Fl = on("s2", "flat", u, 0.2, 0.5, 1, 0.5), La = on("s2", "lazy", u, 0.05, 0.25, 1, 0.5), Ca = on("s2", "cancel", u, 0.05, 0.3, 1, 0.5);
    const lv = lerp(4, 0.6, Fl);
    battery(280, 860, lv, mix(GREEN, RED, Fl), sm(0, 0.25, u));
    const P = [["GYM", 720], ["DINNER", 860], ["MOVIE", 1000]];
    P.forEach(([txt, Y], i) => plan(txt, 700, Y, sm(0.05 + i * 0.1, 0.35 + i * 0.1, u), cl(Ca * 2.2 - i * 0.5)));
    const shk = La * 6 * Math.sin(u * 40) * (1 - sm(0, 0.6, u - at("s2", "lazy")));
    tag("LAZY", 280 + shk, 1110, RED, La, 54);
  }
  if (id === "s3") {
    // the next day: another red face, and GUILT piles on top
    const Ne = on("s3", "next", u, 0.1, 0.3, 1, 0.5), Gu = on("s3", "guilty", u, 0.05, 0.3, 1, 0.5);
    week(820, 1, { hiBad: 1, hiC: RED, only: BAD + 1 });
    cell(BAD + 1, 820, RED, 1, Ne);
    face(DX(BAD + 1), 820, 32, RED, -1, Ne);
    const shk = Gu * 6 * Math.sin(u * 42);
    arrowUp(DX(BAD + 1), 1040, 900, Gu, RED);
    tag("GUILTY", DX(BAD + 1) - 60 + shk, 1100, RED, Gu, 54);
  }
  if (id === "s4") {
    // two cycles stacked; an arrow goes back up to the same day last cycle
    const Ba = on("s4", "back", u, 0.1, 0.4, 1, 0.5), Sa = on("s4", "same", u, 0.05, 0.3, 1, 0.5), La = on("s4", "last", u, 0.1, 0.3, 1, 0.5);
    week(1040, 1, { label: "THIS CYCLE", hiBad: 1, hiC: RED });
    week(740, sm(0, 0.35, u), { label: "LAST CYCLE", lc: BLUE, hiBad: Sa, hiC: GOLD, badA: 0, showFaces: 0 });
    arrowUp(DX(BAD), 975, 815, Ba, GOLD);
    tag("SAME DAY", DX(BAD), 590, GOLD, Sa * (0.6 + 0.4 * La), 40);
  }
  if (id === "s5") {
    // the same flat face was there last cycle too: green band = pattern; check = not failing
    const Fe = on("s5", "felt", u, 0.1, 0.3, 1, 0.5), Pa = on("s5", "pattern", u, 0.05, 0.35, 1, 0.5), Fa = on("s5", "failing", u, 0.05, 0.35, 1, 0.5);
    week(1040, 1, { label: "THIS CYCLE", hiBad: 1 - Pa, hiC: RED });
    week(740, 1, { label: "LAST CYCLE", lc: BLUE, hiBad: 1, hiC: GOLD, badA: Fe, showFaces: 0 });
    band(DX(BAD), 670, 1110, Pa);
    tag("PATTERN", DX(BAD), 590, GREEN, Pa, 44);
    check(200, 1180, 0.42, Fa);
    tag("NOT FAILING", 470, 1180, GREEN, Fa, 44);
  }
  if (id === "s6") {
    // next cycle: that day planned soft in advance
    const Ne = on("s6", "next", u, 0.1, 0.3, 1, 0.5), So = on("s6", "softer", u, 0.05, 0.35, 1, 0.5), Be = on("s6", "before", u, 0.05, 0.35, 1, 0.5);
    week(860, sm(0, 0.4, u), { label: "NEXT CYCLE", lc: VIOLET, hiBad: So, hiC: GREEN, badMood: 0, badA: 0 });
    moon(DX(BAD), 860, 34, So);
    tag("SOFT DAY", DX(BAD), 720, GREEN, So, 40);
    tag("REST", 330, 1060, GREEN, Be, 44);
    tag("EASY PLANS", 640, 1060, GREEN, sm(0, 0.3, u - at("s6", "comes") + 0.15), 44);
    void Ne;
  }
  if (id === "s7") {
    const Da = on("s7", "data", u, 0.05, 0.3, 1, 0.5);
    week(1060, 1, { hiBad: 1, hiC: GOLD, badA: 0, showFaces: 0.5 });
    x.save(); x.globalAlpha = Da; x.fillStyle = GOLD; glow(GOLD, 20); x.beginPath(); x.arc(DX(BAD), 1060, 22 + 6 * Math.sin(u * 6), 0, 6.28); x.fill(); x.restore();
  }
  x.restore();

  if (id === "s1") words(["NEVER JUDGE BY", "ONE BAD DAY"], RED, 380, 0.0, 1, 140, Math.max(flash(u, 0.05), flash(u, at("s1", "never", 1, 0.5))));
  if (id === "s2") words(["FLAT = LAZY?"], RED, 400, 0.0, 1, 150, flash(u, at("s2", "lazy")) * 0.6);
  if (id === "s3") words(["THEN GUILT", "ON TOP"], RED, 380, 0.0, 1, 140, flash(u, at("s3", "guilty")) * 0.6);
  if (id === "s4") words(["LOOK BACK", "ONE CYCLE"], GREEN, 360, 0.0, 1, 140, flash(u, at("s4", "back")) * 0.6);
  if (id === "s5") words(["SAME DAY?", "MAYBE A PATTERN"], GREEN, 360, 0.0, 1, 130, flash(u, at("s5", "pattern")) * 0.6);
  if (id === "s6") words(["PLAN A", "SOFTER DAY"], GREEN, 380, 0.0, 1, 140, flash(u, at("s6", "softer")) * 0.6);
  if (id === "s7") {
    words(["ONE BAD DAY", "IS DATA."], ORANGE, 520, 0.0, 1, 130, flash(u, at("s7", "data")));
    words(["NOT A VERDICT."], ORANGE, 790, at("s7", "not") - 0.05, 1, 120, flash(u, at("s7", "verdict")));
  }
  if (id === "s8") {
    const [c1 = "GET LUNA", c2 = "PERIOD RPG"] = BRAND.cta || [];
    const k = back(0.0, 0.35, u);
    x.save(); x.translate(CX, 590); x.scale(k, k);
    moon(0, 0, 130);
    x.strokeStyle = VIOLET; x.lineWidth = 10; x.beginPath(); x.arc(0, 0, 170, u * 2, u * 2 + 1.4); x.stroke();
    x.restore();
    words([c1], WHITE, 840, 0.15, 1, 130);
    words([c2], VIOLET, 990, 0.3, 1, 140);
    if (BRAND.sub) tag(BRAND.sub, CX, 1150, GREEN, sm(0.5, 0.75, u), 40);
  }
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["luna-one-bad-day"] = Promise.resolve().then(() => draw(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => draw(e.detail.time));
