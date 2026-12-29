// luna-cravings (Luna 21) - NIGHT SKY storybook style, helpers copied from luna-heat-early.
// Story: chocolate craving before the period -> "weakness?" -> skip lunch to make up for it, fight it all day ->
// by evening starving, the whole box empties anyway -> tracker: cravings often show up in the days before ->
// real meals + a snack you like ready -> one square after dinner, no guilt -> not weakness, plan for it.
const { S, W, LEAD, BRAND = {} } = window.__EV;
const IDS = Object.keys(S);
const at = (id, word, n = 1, frac = 0.5) => {
  const k = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
  const hits = (W[id] ? W[id].words : []).filter((w) => k(w.text).startsWith(k(word)));
  if (!hits[n - 1]) return (S[id] ? S[id][1] : 2) * frac;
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
const CHOC = "#7a4a2e", CHOC_HI = "#a8693f";
const CX = 510;
const cv = document.getElementById("world");
const x = cv.getContext("2d");
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const STARS = (() => { const r = rng(21), a = []; for (let i = 0; i < 140; i++) a.push([r() * 1080, r() * 1920, 0.8 + r() * 2.4, r() * 6.28]); return a; })();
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
function mix(a, b, k) { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], cl(k)))).join(",")})`; }
function glow(c, b) { x.shadowColor = c; x.shadowBlur = b; }

let curU = 0, curT = 0;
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
function cross(X, Y, s, a, c = RED) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s); x.lineCap = "round"; x.strokeStyle = c; x.lineWidth = 22; glow(c, 16);
  const k = cl(a * 1.4);
  x.beginPath(); x.moveTo(-60, -60); x.lineTo(-60 + 120 * k, -60 + 120 * k); x.stroke();
  x.beginPath(); x.moveTo(60, -60); x.lineTo(60 - 120 * k, -60 + 120 * k); x.stroke(); x.restore();
}
function moon(X, Y, r, a = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(X, Y);
  x.fillStyle = "#f4ecff"; glow("#f4ecff", 30); x.beginPath(); x.arc(0, 0, r, 0, 6.28); x.fill();
  x.shadowBlur = 0; x.fillStyle = "#22124a"; x.beginPath(); x.arc(r * 0.42, -r * 0.27, r * 0.86, 0, 6.28); x.fill();
  x.restore();
}

// ---- props for this reel ----
// chocolate bar: 2 x 4 squares on a gold foil wrapper; n = squares still there (from the right end)
function bar(X, Y, s, a, n = 8, shake = 0) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X + shake, Y); x.scale(s, s);
  // foil
  x.fillStyle = "#c9a23f"; glow(GOLD, 14); rr(-200, -110, 400, 220, 18); x.fill();
  x.shadowBlur = 0; x.fillStyle = "#6d2b79"; rr(40, -110, 160, 220, 18); x.fill();
  x.fillStyle = GOLD; x.beginPath(); x.arc(120, 0, 34, 0, 6.28); x.fill();
  x.fillStyle = "#6d2b79"; x.beginPath(); x.arc(134, -10, 30, 0, 6.28); x.fill();
  // squares
  let k = 0;
  for (let c = 0; c < 4; c++) for (let r = 0; r < 2; r++) {
    k++;
    if (k > n) continue;
    const sx = -190 + c * 58, sy = -96 + r * 98;
    x.fillStyle = CHOC; rr(sx, sy, 52, 90, 10); x.fill();
    x.fillStyle = CHOC_HI; rr(sx + 8, sy + 8, 36, 74, 8); x.fill();
  }
  x.restore();
}
// one chocolate square on a small plate
function square(X, Y, s, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s);
  x.fillStyle = "rgba(244,236,255,0.18)"; x.strokeStyle = VIOLET; x.lineWidth = 8; glow(VIOLET, 14);
  x.beginPath(); x.ellipse(0, 30, 190, 70, 0, 0, 6.28); x.fill(); x.stroke();
  x.shadowBlur = 0; x.fillStyle = CHOC; rr(-55, -60, 110, 110, 16); x.fill();
  x.fillStyle = CHOC_HI; rr(-40, -45, 80, 80, 12); x.fill();
  x.restore();
}
// plate: empty, or with a real meal (rice, greens, protein)
function plate(X, Y, s, a, food = 0, c = VIOLET) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s);
  x.fillStyle = "rgba(244,236,255,0.14)"; x.strokeStyle = c; x.lineWidth = 9; glow(c, 16);
  x.beginPath(); x.arc(0, 0, 170, 0, 6.28); x.fill(); x.stroke();
  x.shadowBlur = 0; x.strokeStyle = "rgba(255,255,255,0.18)"; x.lineWidth = 5; x.beginPath(); x.arc(0, 0, 125, 0, 6.28); x.stroke();
  if (food > 0) {
    const f = back(0, 1, cl(food));
    x.save(); x.scale(f, f);
    x.fillStyle = "#f6efe0"; x.beginPath(); x.ellipse(-50, 30, 70, 50, 0.3, 0, 6.28); x.fill();      // rice
    x.fillStyle = "#5fc98a"; for (const [lx, ly] of [[40, -60], [80, -30], [20, -20]]) { x.beginPath(); x.ellipse(lx, ly, 38, 22, 0.6, 0, 6.28); x.fill(); } // greens
    x.fillStyle = "#e39a6b"; x.beginPath(); x.ellipse(55, 55, 58, 38, -0.3, 0, 6.28); x.fill();        // protein
    x.fillStyle = "#c9764a"; x.fillRect(25, 45, 60, 8);
    x.restore();
  }
  x.restore();
}
// snack: apple + a little bowl of nuts
function snack(X, Y, s, a) {
  if (a <= 0) return;
  const k = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s * k, s * k);
  x.fillStyle = "#ff6f6f"; glow("#ff6f6f", 12); x.beginPath(); x.arc(-70, -10, 62, 0, 6.28); x.fill();
  x.shadowBlur = 0; x.strokeStyle = "#7a4a2e"; x.lineWidth = 10; x.lineCap = "round"; x.beginPath(); x.moveTo(-70, -70); x.lineTo(-62, -98); x.stroke();
  x.fillStyle = "#5fc98a"; x.beginPath(); x.ellipse(-44, -92, 24, 12, -0.5, 0, 6.28); x.fill();
  x.fillStyle = "#c9a23f"; for (const [nx, ny] of [[60, 0], [95, -6], [128, 2], [78, -26], [112, -28]]) { x.beginPath(); x.ellipse(nx, ny, 20, 14, 0.4, 0, 6.28); x.fill(); }
  x.fillStyle = "#5b3f9a"; x.strokeStyle = VIOLET; x.lineWidth = 6; x.beginPath(); x.moveTo(40, 4); x.lineTo(150, 4); x.quadraticCurveTo(140, 70, 95, 70); x.quadraticCurveTo(50, 70, 40, 4); x.fill(); x.stroke();
  x.restore();
}
// clock face, hand turns with k
function clock(X, Y, r, k, a, c = RED) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.lineWidth = 10; x.strokeStyle = c; glow(c, 14);
  x.fillStyle = "rgba(18,10,42,0.9)"; x.beginPath(); x.arc(0, 0, r, 0, 6.28); x.fill(); x.stroke();
  x.lineCap = "round"; const ang = -Math.PI / 2 + k * Math.PI * 4;
  x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(ang) * r * 0.75, Math.sin(ang) * r * 0.75); x.stroke();
  x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(-Math.PI / 2 + k * 2) * r * 0.45, Math.sin(-Math.PI / 2 + k * 2) * r * 0.45); x.stroke();
  x.restore();
}
// hunger meter: tall tube, green -> gold -> red with the level
function meter(X, Y, level, a, shake = 0) {
  if (a <= 0) return;
  const H = 440, Wd = 120, lv = cl(level);
  x.save(); x.globalAlpha = cl(a); x.translate(X + shake, Y);
  x.fillStyle = "rgba(18,10,42,0.9)"; rr(-Wd / 2, -H / 2, Wd, H, 60); x.fill();
  x.lineWidth = 8; x.strokeStyle = DIM; x.stroke();
  const c = lv < 0.45 ? mix(GREEN, GOLD, lv / 0.45) : mix(GOLD, RED, (lv - 0.45) / 0.4);
  x.fillStyle = c; glow(c, 22);
  const fh = Math.max(40, (H - 24) * lv);
  rr(-Wd / 2 + 12, H / 2 - 12 - fh, Wd - 24, fh, Math.min(48, fh / 2 - 1)); x.fill();
  x.restore();
}
// phone with a week row; the period day gets a drop, the days before get a small chocolate square
const STEP = 112, CWD = 94;
const DX = (i) => CX - 3 * STEP + i * STEP;
function phone(X, Y, w, h, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.fillStyle = "rgba(18,10,42,0.92)"; rr(X - w / 2, Y - h / 2, w, h, 54); x.fill();
  x.lineWidth = 8; x.strokeStyle = VIOLET; glow(VIOLET, 18); x.stroke();
  x.fillStyle = DIM; rr(X - 60, Y - h / 2 + 22, 120, 14, 7); x.fill(); x.restore();
}
function cell(i, Y, c, a, hi = 0) {
  if (a <= 0) return;
  const X = DX(i);
  x.save(); x.globalAlpha = cl(a);
  x.fillStyle = hi > 0 ? mix("#1a0f36", c, 0.25 * cl(hi)) : "rgba(18,10,42,0.88)"; rr(X - CWD / 2, Y - CWD / 2, CWD, CWD, 18); x.fill();
  x.lineWidth = 4 + 4 * cl(hi); x.strokeStyle = hi > 0 ? c : DIM; glow(c, 6 + 18 * cl(hi)); x.stroke();
  x.restore();
}
function drop(X, Y, r, a, c = RED) {
  if (a <= 0) return;
  const s = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s); x.fillStyle = c; glow(c, 14);
  x.beginPath(); x.moveTo(0, -r * 1.5); x.bezierCurveTo(r * 0.9, -r * 0.4, r, r * 0.3, r, r * 0.45); x.arc(0, r * 0.45, r, 0, Math.PI); x.bezierCurveTo(-r, r * 0.3, -r * 0.9, -r * 0.4, 0, -r * 1.5); x.fill();
  x.restore();
}
function mini(X, Y, a) {
  if (a <= 0) return;
  const s = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s);
  x.fillStyle = CHOC; rr(-24, -24, 48, 48, 8); x.fill(); x.fillStyle = CHOC_HI; rr(-16, -16, 32, 32, 6); x.fill();
  x.restore();
}
function heart(X, Y, s, a, c = GREEN) {
  if (a <= 0) return;
  const k = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s * k, s * k); x.fillStyle = c; glow(c, 20);
  x.beginPath(); x.moveTo(0, 60); x.bezierCurveTo(-110, -10, -60, -100, 0, -40); x.bezierCurveTo(60, -100, 110, -10, 0, 60); x.fill();
  x.restore();
}

const DUE = 5;
function draw(t) {
  const { id, u, d } = sceneOf(t);
  curU = u; curT = t;
  x.setTransform(1, 0, 0, 1, 0, 0);
  sky(t);
  const cut = 1 - sm(-LEAD, 0.22 - LEAD, u);
  const z = 1 + 0.035 * cl(u / Math.max(1, d)) + 0.05 * cut * cut;
  x.save(); x.translate(CX, 900); x.scale(z, z); x.translate(-CX, -900);

  if (id === "s1") {
    // the craving: a chocolate bar pops in, CRAVING tag; at "weakness" a red WEAKNESS? stamp
    const Ch = on("s1", "chocolate", u, 0.1, 0.3), Pe = on("s1", "period", u, 0.05, 0.3), We = on("s1", "weakness", u, 0.05, 0.3);
    bar(CX, 900, 1.25, Ch, 8, 0);
    tag("CRAVING", CX - 160, 700, GOLD, Ch, 42);
    moon(CX + 270, 680, 46, Pe);
    tag("WEAKNESS?", CX, 1120, RED, We, 48);
  }
  if (id === "s2") {
    // skip lunch: empty plate crossed out; fight it all day: clock spins, the bar shakes
    const Sk = on("s2", "skip", u, 0.05, 0.3), Fi = on("s2", "fight", u, 0.05, 0.3), Al = on("s2", "all", u, 0.05, 0.3);
    plate(300, 820, 0.85, sm(0, 0.25, u), 0, RED);
    cross(300, 820, 0.9, Sk);
    tag("SKIP LUNCH", 300, 1010, RED, Sk, 40);
    const shk = Fi * 6 * Math.sin(u * 38);
    bar(730, 820, 0.7, sm(0.2, 0.5, u), 8, shk);
    tag("FIGHT IT", 730, 680, RED, Fi, 40);
    clock(730, 1080, 80, sm(at("s2", "all") - 0.2, d, u), Al);
  }
  if (id === "s3") {
    // by evening: moon up, hunger meter jumps to the top, the whole bar disappears square by square
    const Ev = on("s3", "evening", u, 0.05, 0.3), St = on("s3", "starving", u, 0.05, 0.35), Wi = on("s3", "wins", u, 0.05, 0.3);
    moon(250, 610, 60, Ev);
    meter(250, 940, lerp(0.35, 1, St), Ev, St * 6 * Math.sin(u * 40) * (1 - sm(0, 0.6, u - at("s3", "starving"))));
    tag("STARVING", 250, 1200, RED, St, 40);
    const left = Math.round(8 * (1 - sm(at("s3", "craving") - 0.1, at("s3", "anyway") + 0.25, u)));
    bar(700, 880, 0.8, 1, left);
    tag("ALL GONE", 700, 1080, RED, Wi, 42);
  }
  if (id === "s4") {
    // tracker: week row, period day gets a drop, the days just before get a chocolate square
    const Tr = on("s4", "tracker", u, 0.05, 0.3), Cr = on("s4", "cravings", u, 0.05, 0.3), Be = on("s4", "before", u, 0.05, 0.3), Pe = on("s4", "period", u, 0.05, 0.3);
    phone(CX, 820, 860, 380, sm(0, 0.3, u));
    moon(CX - 330, 700, 28, Tr);
    tag("YOUR CYCLE", CX + 40, 700, VIOLET, Tr, 34);
    for (let i = 0; i < 7; i++) {
      const hi = i === DUE ? Pe : (i === DUE - 1 || i === DUE - 2 ? Be : 0);
      cell(i, 850, i === DUE ? RED : GOLD, cl(sm(0.05, 0.7, u) * 7 - i * 0.6), hi);
    }
    drop(DX(DUE), 850, 22, Pe);
    mini(DX(DUE - 1), 850, Cr); mini(DX(DUE - 2), 850, Cr);
    tag("DAYS BEFORE", DX(DUE - 1.5), 1080, GOLD, Be, 40);
  }
  if (id === "s5") {
    // real meals + a snack you like, ready
    const Me = on("s5", "meals", u, 0.05, 0.35), Sn = on("s5", "snack", u, 0.05, 0.3), Re = on("s5", "ready", u, 0.05, 0.3);
    plate(300, 860, 0.9, sm(0, 0.25, u), Me, GREEN);
    tag("REAL MEALS", 300, 1080, GREEN, Me, 40);
    snack(740, 860, 1.0, Sn);
    tag("READY", 740, 1080, GREEN, Re, 42);
    check(740, 650, 0.5, Re);
  }
  if (id === "s6") {
    // one square after dinner, enjoy it, no guilt
    const Sq = on("s6", "square", u, 0.1, 0.35), Af = on("s6", "after", u, 0.05, 0.3), En = on("s6", "enjoy", u, 0.05, 0.3), Gu = on("s6", "guilt", u, 0.05, 0.3);
    square(CX, 880, 1.2, Sq);
    tag("AFTER DINNER", CX, 680, VIOLET, Af, 40);
    heart(CX + 250, 760, 0.7, En);
    tag("NO GUILT", CX, 1110, GREEN, Gu, 46);
  }
  if (id === "s7") {
    square(CX, 1120, 0.7, sm(0, 0.3, u));
    check(CX + 250, 1110, 0.45, on("s7", "plan", u, 0.05, 0.3));
  }
  x.restore();

  if (id === "s1") words(["NEVER CALL IT", "WEAKNESS"], RED, 400, 0.0, 1, 140, Math.max(flash(u, 0.05), flash(u, at("s1", "weakness"))));
  if (id === "s2") words(["SKIP LUNCH", "FIGHT IT"], RED, 410, 0.0, 1, 140, flash(u, at("s2", "fight")) * 0.6);
  if (id === "s3") words(["BY EVENING", "IT WINS"], RED, 400, 0.0, 1, 140, flash(u, at("s3", "wins")) * 0.6);
  if (id === "s4") words(["CHECK", "YOUR CYCLE"], GREEN, 420, 0.0, 1, 140, flash(u, at("s4", "cravings")) * 0.6);
  if (id === "s5") words(["EAT REAL MEALS", "SNACK READY"], GREEN, 410, 0.0, 1, 140, flash(u, at("s5", "snack")) * 0.6);
  if (id === "s6") words(["ONE SQUARE?", "ENJOY IT"], VIOLET, 410, 0.0, 1, 140, flash(u, at("s6", "enjoy")) * 0.6);
  if (id === "s7") {
    words(["NOT WEAKNESS."], ORANGE, 560, 0.0, 1, 130, flash(u, at("s7", "weakness")));
    words(["PLAN FOR IT."], ORANGE, 790, at("s7", "plan") - 0.05, 1, 130, flash(u, at("s7", "plan")));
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
window.__hf.buildReady["luna-cravings"] = Promise.resolve().then(() => draw(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => draw(e.detail.time));
