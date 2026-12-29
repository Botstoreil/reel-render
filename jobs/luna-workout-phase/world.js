// luna-workout-phase (Luna 18) - NIGHT SKY storybook style, helpers copied from luna-one-bad-day.
// Story: big workout dropped on the lowest-energy day -> hardest class booked on period day 1 -> cramps, battery
// drains, class bar stops halfway, "FAILED?" -> check the tracker first -> low days get WALK / STRETCH / EASY RIDE ->
// the hard class moves to a day with a full battery -> check your phase, then plan the workout.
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
const STARS = (() => { const r = rng(18), a = []; for (let i = 0; i < 140; i++) a.push([r() * 1080, r() * 1920, 0.8 + r() * 2.4, r() * 6.28]); return a; })();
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
function arrowUp(X, Y0, Y1, k, c = GOLD) {
  if (k <= 0) return;
  const Ye = lerp(Y0, Y1, cl(k));
  x.save(); x.strokeStyle = c; x.fillStyle = c; x.lineWidth = 12; x.lineCap = "round"; glow(c, 16);
  x.beginPath(); x.moveTo(X, Y0); x.lineTo(X, Ye); x.stroke();
  x.beginPath(); x.moveTo(X, Ye - 18); x.lineTo(X - 24, Ye + 14); x.lineTo(X + 24, Ye + 14); x.closePath(); x.fill(); x.restore();
}

// ---- props for this reel ----
// a week row of 7 day cells; LOW = period day 1 (lowest energy), HIGH = a day with usually more energy
const STEP = 122, CW = 104, LOW = 1, HIGH = 5;
const DX = (i) => CX - 3 * STEP + i * STEP;
const ENERGY = [2, 1, 1.6, 2.4, 3.2, 3.8, 3.4]; // a made-up example week, drawn as little bars (no numbers shown)
function cell(i, Y, c, a, hi = 0) {
  if (a <= 0) return;
  const X = DX(i);
  x.save(); x.globalAlpha = cl(a);
  x.fillStyle = hi > 0 ? mix("#1a0f36", c, 0.25 * cl(hi)) : "rgba(18,10,42,0.88)"; rr(X - CW / 2, Y - CW / 2, CW, CW, 18); x.fill();
  x.lineWidth = 4 + 4 * cl(hi); x.strokeStyle = hi > 0 ? c : DIM; glow(c, 6 + 18 * cl(hi)); x.stroke();
  x.restore();
}
function ebar(i, Y, a, c) {
  if (a <= 0) return;
  const lv = ENERGY[i], X = DX(i);
  x.save(); x.globalAlpha = cl(a); x.fillStyle = c || (lv < 1.7 ? RED : lv > 3 ? GREEN : GOLD); glow(x.fillStyle, 8);
  for (let k = 0; k < 4; k++) { const f = cl(lv - k); if (f <= 0) continue; x.globalAlpha = cl(a) * (0.35 + 0.65 * f); rr(X - 30, Y + 30 - k * 16, 60, 11, 5); x.fill(); }
  x.restore();
}
function drop(X, Y, r, a, c = RED) {
  if (a <= 0) return;
  const s = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s); x.fillStyle = c; glow(c, 14);
  x.beginPath(); x.moveTo(0, -r * 1.5); x.bezierCurveTo(r * 0.9, -r * 0.4, r, r * 0.3, r, r * 0.45); x.arc(0, r * 0.45, r, 0, Math.PI); x.bezierCurveTo(-r, r * 0.3, -r * 0.9, -r * 0.4, 0, -r * 1.5); x.fill();
  x.restore();
}
function dumbbell(X, Y, s, a, c = RED, rot = 0) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.rotate(rot); x.scale(s, s); x.fillStyle = c; x.strokeStyle = c; glow(c, 16);
  x.lineWidth = 16; x.lineCap = "round"; x.beginPath(); x.moveTo(-70, 0); x.lineTo(70, 0); x.stroke();
  rr(-104, -50, 30, 100, 10); x.fill(); rr(-76, -36, 20, 72, 8); x.fill();
  rr(74, -50, 30, 100, 10); x.fill(); rr(56, -36, 20, 72, 8); x.fill();
  x.restore();
}
function battery(X, Y, level, c, a, s = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s); x.lineWidth = 10; x.strokeStyle = c; glow(c, 14);
  rr(-80, -150, 160, 300, 26); x.stroke(); x.fillStyle = c; rr(-34, -178, 68, 26, 8); x.fill();
  const n = Math.max(0, Math.min(4, level));
  for (let i = 0; i < 4; i++) { const f = cl(n - i); if (f <= 0) continue; x.globalAlpha = cl(a) * f; rr(-58, 92 - i * 64, 116, 50, 10); x.fill(); }
  x.restore();
}
function week(Y, a, opt = {}) {
  const { label = "", lc = VIOLET, hi = -1, hiK = 0, hiC = GOLD, bars = 0, barC = null } = opt;
  for (let i = 0; i < 7; i++) {
    const k = cl(a * 7 - i * 0.6);
    cell(i, Y, i === hi ? hiC : lc, k, i === hi ? hiK : 0);
    ebar(i, Y - 10, k * bars, barC);
  }
  if (label) tag(label, DX(0) + 70, Y - 110, lc, a, 34);
}
function progress(X, Y, w, k, c, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.lineWidth = 6; x.strokeStyle = DIM; rr(X, Y - 26, w, 52, 26); x.stroke();
  x.fillStyle = c; glow(c, 14); rr(X + 8, Y - 18, Math.max(36, (w - 16) * cl(k)), 36, 18); x.fill(); x.restore();
}
function phone(X, Y, w, h, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.fillStyle = "rgba(18,10,42,0.92)"; rr(X - w / 2, Y - h / 2, w, h, 54); x.fill();
  x.lineWidth = 8; x.strokeStyle = VIOLET; glow(VIOLET, 18); x.stroke();
  x.fillStyle = DIM; rr(X - 60, Y - h / 2 + 22, 120, 14, 7); x.fill(); x.restore();
}

function draw(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  sky(t);
  const cut = 1 - sm(-LEAD, 0.22 - LEAD, u);
  const z = 1 + 0.035 * cl(u / Math.max(1, d)) + 0.05 * cut * cut;
  x.save(); x.translate(CX, 900); x.scale(z, z); x.translate(-CX, -900);

  if (id === "s1") {
    // a week with energy bars; a red dumbbell drops onto the lowest day; "PHASE?" asks the question
    const Wo = on("s1", "workout", u, 0.1, 0.3), Lo = on("s1", "lowest", u, 0.05, 0.3), Ph = on("s1", "phase", u, 0.05, 0.3);
    week(860, sm(0, 0.5, u), { label: "THIS WEEK", hi: LOW, hiK: Lo, hiC: RED, bars: 1 });
    const fall = cl(Wo);
    dumbbell(DX(LOW), lerp(640, 860, back(0, 1, fall)), 0.42, Wo, RED, -0.25 * (1 - fall));
    tag("LOWEST ENERGY", DX(LOW) + 120, 1010, RED, Lo, 42);
    tag("PHASE?", DX(HIGH), 1110, GOLD, Ph, 46);
  }
  if (id === "s2") {
    // the hardest class pinned on period day 1
    const Ha = on("s2", "hardest", u, 0.1, 0.3), Da = on("s2", "day", u, 0.05, 0.3), Pe = on("s2", "period", u, 0.05, 0.3);
    week(860, 1, { hi: LOW, hiK: Pe, hiC: RED, bars: 0 });
    tag("HARDEST CLASS", DX(LOW) + 140, 660, RED, Ha, 46);
    dumbbell(DX(LOW), 860, 0.42, Ha, RED);
    drop(DX(LOW), 1030, 26, Pe);
    tag("DAY 1", DX(LOW) + 130, 1040, RED, Da, 44);
  }
  if (id === "s3") {
    // cramps, the battery drains, the class bar stops halfway, "FAILED?"
    const Cr = on("s3", "cramps", u, 0.05, 0.25), En = on("s3", "energy", u, 0.1, 0.5), Ha = on("s3", "halfway", u, 0.1, 0.3), Fa = on("s3", "failed", u, 0.05, 0.3);
    const shk = Cr * 6 * Math.sin(u * 40) * (1 - sm(0, 0.5, u - at("s3", "cramps")));
    battery(270 + shk, 820, lerp(4, 0.5, En), mix(GREEN, RED, En), sm(0, 0.2, u));
    tag("CRAMPS", 270, 1020, RED, Cr, 46);
    tag("CLASS", 680, 660, VIOLET, sm(0, 0.25, u), 40);
    progress(520, 760, 330, lerp(0.05, 0.5, sm(0, at("s3", "halfway") + 0.2, u)), Ha > 0.5 ? RED : VIOLET, sm(0, 0.25, u));
    tag("LEFT HALFWAY", 690, 870, RED, Ha, 40);
    tag("FAILED?", 690, 1020, RED, Fa, 52);
  }
  if (id === "s4") {
    // a phone tracker opens; the week inside with energy bars, check on "week"
    const Tr = on("s4", "tracker", u, 0.1, 0.3), We = on("s4", "week", u, 0.05, 0.3);
    phone(CX, 840, 860, 560, sm(0, 0.3, u));
    moon(CX - 330, 650, 30, Tr);
    tag("YOUR CYCLE", CX + 40, 650, VIOLET, Tr, 36);
    week(880, sm(0.1, 0.6, u), { lc: VIOLET, bars: 1 });
    check(CX, 1080, 0.5, We);
  }
  if (id === "s5") {
    // low days get gentle plans
    const Lo = on("s5", "low", u, 0.1, 0.3), Ge = on("s5", "gentle", u, 0.05, 0.3), Wa = on("s5", "walk", u, 0.05, 0.3), St = on("s5", "stretch", u, 0.05, 0.3), Ea = on("s5", "easy", u, 0.05, 0.3);
    week(760, 1, { hi: LOW, hiK: Lo, hiC: GREEN, bars: 1 });
    moon(DX(LOW), 760, 30, Ge);
    tag("WALK", 300, 940, GREEN, Wa, 46);
    tag("STRETCH", 640, 940, GREEN, St, 46);
    tag("EASY RIDE", CX, 1070, GREEN, Ea, 46);
  }
  if (id === "s6") {
    // the hard class moves from the low day to a day with a full battery
    const Sa = on("s6", "save", u, 0.05, 0.3), Da = on("s6", "days", u, 0.1, 0.6), En = on("s6", "energy", u, 0.05, 0.3), Hi = on("s6", "higher", u, 0.05, 0.4);
    week(760, 1, { hi: HIGH, hiK: Da, hiC: GREEN, bars: 1 });
    const mv = sm(0, 1, Da);
    dumbbell(lerp(DX(LOW), DX(HIGH), mv), lerp(760, 600, Math.sin(mv * Math.PI)) - 0, 0.42, Sa, mix(VIOLET, GREEN, mv));
    tag("HARD CLASS", DX(HIGH) - 60, 600 - 0 * mv, GREEN, Hi, 42);
    battery(DX(HIGH), 1010, lerp(1, 4, En), GREEN, En, 0.5);
    arrowUp(DX(HIGH) - 130, 1080, 940, Hi, GOLD);
  }
  if (id === "s7") {
    const Ch = on("s7", "check", u, 0.05, 0.3);
    week(1080, 1, { hi: HIGH, hiK: 1, hiC: GREEN, bars: 0.6 });
    dumbbell(DX(HIGH), 1080, 0.36, Ch, GREEN);
  }
  x.restore();

  if (id === "s1") words(["NEVER IGNORE", "YOUR PHASE"], RED, 380, 0.0, 1, 140, Math.max(flash(u, 0.05), flash(u, at("s1", "never"))));
  if (id === "s2") words(["HARD CLASS", "ON DAY 1"], RED, 400, 0.0, 1, 140, flash(u, at("s2", "period")) * 0.6);
  if (id === "s3") words(["NO ENERGY", "LEFT HALFWAY"], RED, 400, 0.0, 1, 140, flash(u, at("s3", "halfway")) * 0.6);
  if (id === "s4") words(["CHECK FIRST"], GREEN, 400, 0.0, 1, 150, flash(u, at("s4", "tracker")) * 0.6);
  if (id === "s5") words(["LOW DAY?", "GO GENTLE"], GREEN, 380, 0.0, 1, 140, flash(u, at("s5", "gentle")) * 0.6);
  if (id === "s6") words(["HARD CLASS", "HIGH ENERGY"], GREEN, 380, 0.0, 1, 140, flash(u, at("s6", "higher")) * 0.6);
  if (id === "s7") {
    words(["CHECK", "YOUR PHASE."], ORANGE, 520, 0.0, 1, 140, flash(u, at("s7", "phase")));
    words(["THEN PLAN IT."], ORANGE, 820, at("s7", "then") - 0.05, 1, 120, flash(u, at("s7", "workout")));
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
window.__hf.buildReady["luna-workout-phase"] = Promise.resolve().then(() => draw(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => draw(e.detail.time));
