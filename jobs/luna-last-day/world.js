// luna-last-day (Luna 37) - NIGHT SKY storybook style, helpers copied from luna-luteal-day.
// Story: period over? never forget to log the last day -> you logged day one, then nothing, the calendar shows
// only a start -> how long was it, 4 days? 7? can't tell -> tap the last day too, one tap when it ends ->
// every log is XP, the last day counts -> a few cycles show your usual length; much longer? talk to a doctor.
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

const RED = "#ff6f8a", GREEN = "#7ef0b0", VIOLET = "#c8a8ff", ORANGE = "#ffb86b", WHITE = "#ffffff", GOLD = "#ffe08a", DIM = "#6b5a99";
const CX = 510;
const cv = document.getElementById("world");
const x = cv.getContext("2d");
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const STARS = (() => { const r = rng(37), a = []; for (let i = 0; i < 140; i++) a.push([r() * 1080, r() * 1920, 0.8 + r() * 2.4, r() * 6.28]); return a; })();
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
function cross(X, Y, r, a, c = RED) {
  if (a <= 0) return;
  const k = cl(a);
  x.save(); x.strokeStyle = c; x.lineWidth = 22; x.lineCap = "round"; glow(c, 18);
  x.beginPath(); x.moveTo(X - r, Y - r); x.lineTo(X - r + 2 * r * cl(k * 2), Y - r + 2 * r * cl(k * 2)); x.stroke();
  if (k > 0.5) { const k2 = cl(k * 2 - 1); x.beginPath(); x.moveTo(X + r, Y - r); x.lineTo(X + r - 2 * r * k2, Y - r + 2 * r * k2); x.stroke(); }
  x.restore();
}
function moon(X, Y, r, a = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(X, Y);
  x.fillStyle = "#f4ecff"; glow("#f4ecff", 30); x.beginPath(); x.arc(0, 0, r, 0, 6.28); x.fill();
  x.shadowBlur = 0; x.fillStyle = "#22124a"; x.beginPath(); x.arc(r * 0.42, -r * 0.27, r * 0.86, 0, 6.28); x.fill();
  x.restore();
}

// ---- props for this reel ----
const STEP = 122, CW = 104;
const DX = (i) => CX - 3 * STEP + i * STEP;
function cell(i, Y, c, a, hi = 0, w = CW) {
  if (a <= 0) return;
  const X = DX(i);
  x.save(); x.globalAlpha = cl(a);
  x.fillStyle = hi > 0 ? mix("#1a0f36", c, 0.25 * cl(hi)) : "rgba(18,10,42,0.88)"; rr(X - w / 2, Y - w / 2, w, w, 18); x.fill();
  x.lineWidth = 4 + 4 * cl(hi); x.strokeStyle = hi > 0 ? c : DIM; glow(c, 6 + 18 * cl(hi)); x.stroke();
  x.restore();
}
// a period drop inside a cell, pops in with k
function drop(X, Y, s, c, k) {
  if (k <= 0) return;
  const q = back(0, 1, cl(k));
  x.save(); x.globalAlpha = cl(k * 2); x.translate(X, Y + 4); x.scale(s * q, s * q); x.fillStyle = c; glow(c, 16);
  x.beginPath(); x.moveTo(0, -40); x.bezierCurveTo(14, -18, 30, 0, 30, 14); x.arc(0, 14, 30, 0, Math.PI); x.bezierCurveTo(-30, 0, -14, -18, 0, -40); x.fill();
  x.restore();
}
function qmark(X, Y, c, k, px = 58) {
  if (k <= 0) return;
  x.save(); x.globalAlpha = cl(k); x.font = FONT(px); x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = c; glow(c, 12);
  x.fillText("?", X, Y + 4); x.restore();
}
// a week row: n drops already logged, the rest empty; dropK per cell, hi per cell
function row(Y, a, dropsK, hiK, c = RED, qK = null) {
  for (let i = 0; i < 7; i++) {
    cell(i, Y, c, a, hiK ? hiK[i] || 0 : 0);
    drop(DX(i), Y, 0.95, c, (dropsK[i] || 0) * cl(a));
    if (qK && qK[i]) qmark(DX(i), Y, DIM, qK[i] * cl(a));
  }
}
function bracket(i0, i1, Y, c, k, label, px = 40) {
  if (k <= 0) return;
  const X0 = DX(i0) - CW / 2, X1 = lerp(X0, DX(i1) + CW / 2, cl(k * 1.4));
  x.save(); x.globalAlpha = cl(k * 2); x.strokeStyle = c; x.lineWidth = 9; x.lineCap = "round"; glow(c, 14);
  x.beginPath(); x.moveTo(X0, Y - 26); x.lineTo(X0, Y); x.lineTo(X1, Y); x.lineTo(X1, Y - 26); x.stroke(); x.restore();
  if (label) tag(label, (X0 + X1) / 2, Y + 58, c, sm(0.4, 0.8, k), px);
}
function phone(X, Y, w, h, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.fillStyle = "rgba(18,10,42,0.92)"; rr(X - w / 2, Y - h / 2, w, h, 54); x.fill();
  x.lineWidth = 8; x.strokeStyle = VIOLET; glow(VIOLET, 18); x.stroke();
  x.fillStyle = DIM; rr(X - 60, Y - h / 2 + 22, 120, 14, 7); x.fill(); x.restore();
}
// a tap: finger dot + expanding ring
function tapAt(X, Y, k) {
  if (k <= 0) return;
  x.save(); x.strokeStyle = GREEN; x.lineWidth = 8; glow(GREEN, 18);
  x.globalAlpha = cl(1 - k) ; x.beginPath(); x.arc(X, Y, 40 + 90 * k, 0, 6.28); x.stroke();
  x.globalAlpha = cl(k * 4) * (1 - sm(0.6, 1, k)); x.fillStyle = "rgba(244,236,255,0.85)"; x.beginPath(); x.arc(X + 20, Y + 30, 34, 0, 6.28); x.fill();
  x.restore();
}
function xpBar(Y, a, fill) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a);
  x.fillStyle = "rgba(18,10,42,0.9)"; rr(170, Y - 26, 680, 52, 26); x.fill(); x.lineWidth = 5; x.strokeStyle = GOLD; glow(GOLD, 10); x.stroke();
  x.fillStyle = GOLD; glow(GOLD, 18); rr(178, Y - 18, Math.max(36, 664 * cl(fill)), 36, 18); x.fill();
  x.restore();
}
function medCross(X, Y, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.fillStyle = GREEN; glow(GREEN, 18);
  rr(X - 22, Y - 64, 44, 128, 10); x.fill(); rr(X - 64, Y - 22, 128, 44, 10); x.fill(); x.restore();
}

function draw(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  sky(t);
  const cut = 1 - sm(-LEAD, 0.22 - LEAD, u);
  const z = 1 + 0.035 * cl(u / Math.max(1, d)) + 0.05 * cut * cut;
  x.save(); x.translate(CX, 900); x.scale(z, z); x.translate(-CX, -900);
  const In = sm(-LEAD, 0.25 - LEAD, u);

  if (id === "s1") {
    // a week: four drops logged, the fifth (last) day empty and pulsing with a "?" on "last"
    const La = on("s1", "last", u, 0.05, 0.3), Ov = on("s1", "over", u, 0.05, 0.3);
    moon(CX, 690, 56, In);
    row(880, In, [1, 1, 1, 1, 0, 0, 0], [0, 0, 0, 0, La * (0.6 + 0.4 * Math.sin(u * 8)), 0, 0], RED, [0, 0, 0, 0, La, 0, 0]);
    tag("ALL DONE?", 300, 1030, VIOLET, Ov * (1 - La), 40);
    tag("THE LAST DAY?", DX(4), 1030, RED, La, 44);
  }
  if (id === "s2") {
    // day one gets a drop on "one"; on "nothing" the other cells fill with "?"; JUST A START on "start"
    const On = on("s2", "one", u, 0.05, 0.25), No = on("s2", "nothing", u, 0.05, 0.4), St = on("s2", "start", u, 0.05, 0.3);
    tag("MY CALENDAR", CX, 720, VIOLET, In, 40);
    const q = [0, No, No, No, No, No, No];
    row(880, In, [On, 0, 0, 0, 0, 0, 0], [On, 0, 0, 0, 0, 0, 0], RED, q);
    tag("DAY 1", DX(0), 1010, RED, On, 38);
    tag("JUST A START", 640, 1010, RED, St, 42);
  }
  if (id === "s3") {
    // how long? a 4-day bracket on "four", a 7-day bracket on "seven", a red X on "tell"
    const Fo = on("s3", "four", u, 0.05, 0.35), Se = on("s3", "seven", u, 0.05, 0.35), Te = on("s3", "tell", u, 0.05, 0.35);
    row(800, In, [1, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0], RED, [0, 1, 1, 1, 1, 1, 1]);
    bracket(0, 3, 900, ORANGE, Fo * (1 - 0.6 * Se), "4 DAYS?", 38);
    bracket(0, 6, 1010, ORANGE, Se, "7 DAYS?", 38);
    cross(CX, 800, 150, sm(at("s3", "tell") - 0.05, at("s3", "tell") + 0.12, u));  }
  if (id === "s4") {
    // inside the Luna phone: 4 drops logged, a tap on cell 5 on "tap", it fills; LAST DAY + check on "ends"
    const Ta = on("s4", "tap", u, 0.05, 0.1), Tk = sm(at("s4", "tap"), at("s4", "tap") + 0.6, u), Ta2 = sm(at("s4", "tap", 2), at("s4", "tap", 2) + 0.6, u), En = on("s4", "ends", u, 0.05, 0.3);
    phone(CX, 880, 900, 440, In);
    moon(CX - 340, 730, 24, In);
    tag("LUNA", CX - 230, 730, VIOLET, In, 32);
    const f = cl(Tk * 1.2);
    row(880, In, [1, 1, 1, 1, f, 0, 0], [0, 0, 0, 0, Math.max(f, En), 0, 0], GREEN);
    tapAt(DX(4), 880, Tk * (1 - sm(0.99, 1, Tk)));
    tag("1 TAP", 300, 1060, GREEN, on("s4", "one", u, 0.05, 0.3), 42);
    tag("LAST DAY", 690, 1060, GREEN, En, 42);
    check(DX(4), 730, 0.45, En);
  }
  if (id === "s5") {
    // every log is XP: drops glow gold one by one on "every log", +XP on "xp", the last day glows and the bar jumps on "counts"
    const Ev = sm(at("s5", "every") - 0.05, at("s5", "log") + 0.4, u), Xp = on("s5", "xp", u, 0.05, 0.3), Co = on("s5", "counts", u, 0.05, 0.35);
    phone(CX, 820, 900, 380, In);
    const hi = [0, 1, 2, 3].map((i) => sm(i * 0.18, i * 0.18 + 0.3, Ev));
    hi.push(Co);
    row(800, In, [1, 1, 1, 1, 1, 0, 0], hi, GOLD);
    tag("+XP", CX - 120, 1090, GOLD, Xp * (1 - Co), 56 * (1 + 0.15 * flash(u, at("s5", "xp"))));
    tag("LAST DAY +XP", CX, 1090, GOLD, Co, 50 * (1 + 0.12 * flash(u, at("s5", "counts"))));
    xpBar(680 - 20, In, 0.25 + 0.3 * Ev + 0.35 * Co);
  }
  if (id === "s6") {
    // three cycles with about the same length bracketed USUAL on "usual"; on "longer" a 4th row runs long (orange);
    // TALK TO A DOCTOR + green cross on "doctor"
    const Cy = sm(at("s6", "few") - 0.1, at("s6", "cycles") + 0.5, u), Us = on("s6", "usual", u, 0.05, 0.35), Lo = on("s6", "longer", u, 0.05, 0.4), Dr = on("s6", "talk", u, 0.05, 0.35);
    const lens = [5, 5, 6];
    const rows = [640, 760, 880];
    rows.forEach((Y, r) => {
      const k = sm(r * 0.22, r * 0.22 + 0.35, Cy) * (1 - 0.88 * Dr);
      for (let i = 0; i < 7; i++) { cell(i, Y, RED, k, 0, 96); drop(DX(i), Y, 0.8, RED, i < lens[r] ? k : 0); }
    });
    if (Us > 0) { x.save(); x.globalAlpha = cl(Us) * (1 - Dr); x.setLineDash([16, 12]); x.strokeStyle = GREEN; x.lineWidth = 6; glow(GREEN, 12); rr(DX(0) - 62, 575, DX(5) - DX(0) + 124, 370, 26); x.stroke(); x.restore(); }
    tag("YOUR USUAL", DX(5) + 40, 560, GREEN, Us * (1 - Dr), 38);
    const LY = 1010;
    for (let i = 0; i < 7; i++) { const k = sm(at("s6", "longer") - 0.1 + i * 0.06, at("s6", "longer") + 0.2 + i * 0.06, u); cell(i, LY, ORANGE, k * (1 - 0.88 * Dr), k, 96); drop(DX(i), LY, 0.8, ORANGE, k * (1 - 0.88 * Dr)); }
    tag("MUCH LONGER?", CX, LY + 100, ORANGE, Lo * (1 - Dr), 42);
    if (Dr > 0) { x.save(); x.globalAlpha = 0.85 * cl(Dr); x.fillStyle = "rgba(18,10,42,1)"; rr(CX - 330, 640, 660, 360, 40); x.fill(); x.restore(); }
    medCross(CX, 750, Dr);
    tag("TALK TO A DOCTOR", CX, 910, GREEN, Dr, 50);
  }
  if (id === "s7") {
    // a week with a green start and a green end
    const St = on("s7", "start", u, 0.05, 0.3), En = on("s7", "end", u, 0.05, 0.3);
    row(1000, In, [1, 1, 1, 1, 1, 0, 0], [St, 0, 0, 0, En, 0, 0], GREEN);
    tag("START", DX(0), 1120, GREEN, St, 36);
    tag("END", DX(4), 1120, GREEN, En, 36);
  }
  x.restore();

  if (id === "s1") words(["NEVER SKIP", "THE LAST DAY"], RED, 390, 0.0, 1, 140, Math.max(flash(u, 0.05), flash(u, at("s1", "never"))));
  if (id === "s2") words(["ONLY", "DAY ONE"], RED, 400, -LEAD, 1, 140, flash(u, at("s2", "nothing")) * 0.6);
  if (id === "s3") words(["HOW LONG", "WAS IT?"], RED, 400, -LEAD, 1, 140, flash(u, at("s3", "tell")) * 0.6);
  if (id === "s4") words(["TAP THE", "LAST DAY"], GREEN, 400, -LEAD, 1, 140, flash(u, at("s4", "ends")) * 0.6);
  if (id === "s5") words(["THE END", "IS XP TOO"], GOLD, 400, -LEAD, 1, 140, flash(u, at("s5", "xp")) * 0.6);
  if (id === "s6") words(["KNOW YOUR", "LENGTH"], VIOLET, 360, -LEAD, 1, 140, flash(u, at("s6", "usual")) * 0.6);
  if (id === "s7") words(["LOG THE START.", "LOG THE END."], ORANGE, 640, -LEAD, 1, 150, flash(u, at("s7", "end")));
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
window.__hf.buildReady["luna-last-day"] = Promise.resolve().then(() => draw(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => draw(e.detail.time));
