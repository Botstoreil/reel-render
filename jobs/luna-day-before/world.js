// luna-day-before (Luna 24) - NIGHT SKY storybook style, helpers copied from luna-signs.
// Story (topic 21 of the 28, "3 kind things for the day before your period"): period due tomorrow -> never pack that
// day full -> back-to-back plans, a late night, no real dinner -> by evening running on empty -> check the tracker the
// night before, three kind things -> early night, warm real meal -> move one plan -> day before? go easy on you.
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
const CX = 510;
const cv = document.getElementById("world");
const x = cv.getContext("2d");
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const STARS = (() => { const r = rng(24), a = []; for (let i = 0; i < 140; i++) a.push([r() * 1080, r() * 1920, 0.8 + r() * 2.4, r() * 6.28]); return a; })();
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
  X = Math.min(X, 1020 - w / 2); X = Math.max(X, 60 + w / 2);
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
  if (a > 0.5) { const k2 = cl((a - 0.5) * 2); x.beginPath(); x.moveTo(60, -60); x.lineTo(60 - 120 * k2, -60 + 120 * k2); x.stroke(); }
  x.restore();
}
function moon(X, Y, r, a = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(X, Y);
  x.fillStyle = "#f4ecff"; glow("#f4ecff", 30); x.beginPath(); x.arc(0, 0, r, 0, 6.28); x.fill();
  x.shadowBlur = 0; x.fillStyle = "#22124a"; x.beginPath(); x.arc(r * 0.42, -r * 0.27, r * 0.86, 0, 6.28); x.fill();
  x.restore();
}
function drop(X, Y, r, a, c = RED) {
  if (a <= 0) return;
  const s = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s); x.fillStyle = c; glow(c, 14);
  x.beginPath(); x.moveTo(0, -r * 1.5); x.bezierCurveTo(r * 0.9, -r * 0.4, r, r * 0.3, r, r * 0.45); x.arc(0, r * 0.45, r, 0, Math.PI); x.bezierCurveTo(-r, r * 0.3, -r * 0.9, -r * 0.4, 0, -r * 1.5); x.fill();
  x.restore();
}

// ---- props for this reel ----
const STEP = 112, CWD = 94;
const DX = (i) => CX - 3 * STEP + i * STEP;
const DAY = 4, BEFORE = 3;
function phone(X, Y, w, h, a, c = VIOLET) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.fillStyle = "rgba(18,10,42,0.92)"; rr(X - w / 2, Y - h / 2, w, h, 54); x.fill();
  x.lineWidth = 8; x.strokeStyle = c; glow(c, 18); x.stroke();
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
// a plan card (a calendar block): rounded bar with two text lines
function block(X, Y, s, a, c = ORANGE) {
  if (a <= 0) return;
  const k = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s * k, s * k);
  x.fillStyle = mix("#1a0f36", c, 0.35); x.strokeStyle = c; x.lineWidth = 7; glow(c, 12);
  rr(-80, -26, 160, 52, 14); x.fill(); x.stroke();
  x.shadowBlur = 0; x.fillStyle = c; rr(-60, -12, 90, 10, 5); x.fill(); x.fillStyle = DIM; rr(-60, 5, 120, 8, 4); x.fill();
  x.restore();
}
// a clock (hands at h hours)
function clock(X, Y, r, a, h, c = RED) {
  if (a <= 0) return;
  const k = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(k, k);
  x.fillStyle = "rgba(18,10,42,0.92)"; x.strokeStyle = c; x.lineWidth = 12; glow(c, 18);
  x.beginPath(); x.arc(0, 0, r, 0, 6.28); x.fill(); x.stroke();
  x.shadowBlur = 0; x.fillStyle = c; for (let i = 0; i < 12; i++) { const an = i * Math.PI / 6; x.beginPath(); x.arc(Math.sin(an) * r * 0.8, -Math.cos(an) * r * 0.8, 6, 0, 6.28); x.fill(); }
  x.lineCap = "round"; x.strokeStyle = WHITE; x.lineWidth = 12;
  const ah = h / 12 * 6.28, am = h * 6.28;
  x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.sin(ah) * r * 0.45, -Math.cos(ah) * r * 0.45); x.stroke();
  x.lineWidth = 8; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.sin(am) * r * 0.7, -Math.cos(am) * r * 0.7); x.stroke();
  x.restore();
}
// a plate seen from above (empty), or a bowl with steam (warm meal)
function plate(X, Y, s, a, c = RED) {
  if (a <= 0) return;
  const k = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s * k, s * k);
  x.fillStyle = "rgba(18,10,42,0.92)"; x.strokeStyle = c; x.lineWidth = 10; glow(c, 16);
  x.beginPath(); x.arc(0, 0, 110, 0, 6.28); x.fill(); x.stroke();
  x.lineWidth = 5; x.beginPath(); x.arc(0, 0, 72, 0, 6.28); x.stroke();
  x.restore();
}
function bowl(X, Y, s, a, steam, c = GOLD) {
  if (a <= 0) return;
  const k = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s * k, s * k);
  x.lineCap = "round";
  if (steam > 0) {
    x.save(); x.globalAlpha = cl(a) * cl(steam); x.strokeStyle = WHITE; x.lineWidth = 9; glow(WHITE, 10);
    for (let i = -1; i <= 1; i++) {
      x.beginPath();
      for (let j = 0; j <= 12; j++) { const yy = -70 - j * 9, xx = i * 50 + Math.sin(j * 0.7 + curT * 4 + i) * 12; j ? x.lineTo(xx, yy) : x.moveTo(xx, yy); }
      x.stroke();
    }
    x.restore();
  }
  x.fillStyle = "rgba(40,16,52,0.97)"; x.strokeStyle = c; x.lineWidth = 10; glow(c, 16);
  x.beginPath(); x.moveTo(-150, -50); x.lineTo(150, -50); x.quadraticCurveTo(140, 100, 0, 110); x.quadraticCurveTo(-140, 100, -150, -50); x.closePath(); x.fill(); x.stroke();
  x.shadowBlur = 0; x.fillStyle = mix("#1a0f36", ORANGE, 0.6); x.beginPath(); x.ellipse(0, -50, 140, 22, 0, 0, 6.28); x.fill();
  x.restore();
}
// a bed with a pillow and blanket; zz when sleep > 0
function bed(X, Y, s, a, sleep, c = VIOLET) {
  if (a <= 0) return;
  const k = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s * k, s * k);
  x.fillStyle = "rgba(18,10,42,0.92)"; x.strokeStyle = c; x.lineWidth = 10; glow(c, 16); x.lineCap = "round";
  rr(-170, -20, 340, 80, 18); x.fill(); x.stroke();
  x.beginPath(); x.moveTo(-170, -90); x.lineTo(-170, 110); x.stroke(); x.beginPath(); x.moveTo(170, 20); x.lineTo(170, 110); x.stroke();
  x.fillStyle = "#f4ecff"; rr(-150, -62, 90, 44, 20); x.fill();
  x.fillStyle = mix("#1a0f36", c, 0.5); rr(-50, -50, 210, 40, 16); x.fill(); x.stroke();
  if (sleep > 0) {
    x.shadowBlur = 0; x.globalAlpha = cl(a) * cl(sleep); x.font = FONT(56); x.fillStyle = c; glow(c, 12); x.textAlign = "center";
    const b = Math.sin(curT * 3) * 6;
    x.fillText("Z", -40, -120 + b); x.font = FONT(40); x.fillText("Z", 10, -170 + b);
  }
  x.restore();
}
// a battery: level 0..1, colour runs green -> gold -> red
function battery(X, Y, s, a, level) {
  if (a <= 0) return;
  const k = 0.5 + 0.5 * back(0, 1, cl(a));
  const c = level > 0.5 ? mix(GOLD, GREEN, (level - 0.5) * 2) : mix(RED, GOLD, level * 2);
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s * k, s * k);
  x.fillStyle = "rgba(18,10,42,0.92)"; x.strokeStyle = c; x.lineWidth = 12; glow(c, 18);
  rr(-200, -100, 400, 200, 30); x.fill(); x.stroke();
  x.fillStyle = c; rr(200, -40, 30, 80, 10); x.fill();
  x.shadowBlur = 0; const w = 360 * cl(level);
  if (w > 4) { x.fillStyle = c; rr(-180, -80, Math.max(24, w), 160, 18); x.fill(); }
  x.restore();
}
function badge(n, X, Y, a, c = GOLD) {
  if (a <= 0) return;
  const k = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(k, k);
  x.fillStyle = "rgba(18,10,42,0.92)"; x.strokeStyle = c; x.lineWidth = 8; glow(c, 16);
  x.beginPath(); x.arc(0, 0, 48, 0, 6.28); x.fill(); x.stroke();
  x.font = FONT(60); x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = c; x.fillText(String(n), 0, 4);
  x.restore();
}
function star(X, Y, r, a, c = GOLD) {
  if (a <= 0) return;
  const k = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(k, k); x.rotate(curT * 0.6); x.fillStyle = c; glow(c, 18);
  x.beginPath(); for (let i = 0; i < 10; i++) { const rr_ = i % 2 ? r * 0.45 : r, an = i * Math.PI / 5 - Math.PI / 2; x.lineTo(Math.cos(an) * rr_, Math.sin(an) * rr_); } x.closePath(); x.fill();
  x.restore();
}

function draw(t) {
  const { id, u, d } = sceneOf(t);
  curU = u; curT = t;
  x.setTransform(1, 0, 0, 1, 0, 0);
  sky(t);
  const cut = 1 - sm(-LEAD, 0.22 - LEAD, u);
  const z = 1 + 0.035 * cl(u / Math.max(1, d)) + 0.05 * cut * cut;
  x.save(); x.translate(CX, 900); x.scale(z, z); x.translate(-CX, -900);

  if (id === "s1") {
    // the week on the tracker, a drop on tomorrow (day 4); on "pack" / "full" plan cards pile onto the day before
    const To = on("s1", "tomorrow", u, 0.05, 0.3), Fu = on("s1", "full", u, 0.05, 0.3);
    phone(CX, 900, 860, 360, sm(-0.1, 0.15, u));
    for (let i = 0; i < 7; i++) cell(i, 920, i === DAY ? RED : VIOLET, cl(sm(-0.1, 0.35, u) * 7 - i * 0.5), i === DAY ? To : (i === BEFORE ? Fu : 0));
    drop(DX(DAY), 920, 26, sm(0.0, 0.3, u));
    tag("TOMORROW", DX(DAY) + 60, 1130, RED, To, 40);
    const P0 = at("s1", "pack") - 0.1;
    for (let j = 0; j < 4; j++) block(DX(BEFORE), 920 - j * 58, 0.62, sm(P0 + j * 0.14, P0 + j * 0.14 + 0.22, u), [ORANGE, RED, ORANGE, RED][j]);
    tag("FULL", DX(BEFORE) - 230, 790, RED, Fu, 44);
  }
  if (id === "s2") {
    // three things pop on their words: a stack of plans, a late clock with a moon, an empty plate crossed out
    const Pl = on("s2", "plans", u, 0.25, 0.2), La = on("s2", "late", u, 0.05, 0.25), Di = on("s2", "dinner", u, 0.1, 0.25);
    const B0 = sm(-0.1, 0.2, u);
    for (let j = 0; j < 4; j++) block(200, 980 - j * 70, 0.85, cl(B0 * 4 - j * 0.6 + Pl * 2), [ORANGE, RED, ORANGE, RED][j]);
    tag("PLANS", 200, 1140, ORANGE, Math.max(Pl, 0), 40);
    clock(CX + 30, 880, 120, La, 11.75 + sm(at("s2", "late"), at("s2", "late") + 1.2, u) * 1.0);
    moon(CX + 140, 740, 46, La);
    tag("LATE NIGHT", CX + 30, 1140, RED, La, 40);
    plate(860, 890, 0.9, Di);
    cross(860, 890, 0.85, sm(at("s2", "dinner"), at("s2", "dinner") + 0.4, u));
    tag("NO DINNER", 860, 1140, RED, Di, 40);
  }
  if (id === "s3") {
    // the battery drains through the line and turns red; EMPTY on "empty"
    const Em = on("s3", "empty", u, 0.05, 0.3);
    const lv = lerp(0.85, 0.06, sm(0.1, at("s3", "empty") + 0.2, u));
    const shk = Em * (1 - sm(at("s3", "empty") + 0.3, at("s3", "empty") + 0.8, u)) * 8 * Math.sin(u * 40);
    battery(CX - 15 + shk, 880, 1.25, sm(-0.1, 0.2, u), lv);
    tag("EVENING", CX, 640, VIOLET, on("s3", "evening", u, 0.1, 0.25), 40);
    tag("EMPTY", CX, 1110, RED, Em, 48);
  }
  if (id === "s4") {
    // the tracker the night before: day 3 glows gold, NIGHT BEFORE; then three gold stars pop for the three kind things
    const Ch = on("s4", "check", u, 0.1, 0.25), Ni = on("s4", "night", u, 0.05, 0.3);
    const Th = at("s4", "three"), Ki = on("s4", "kind", u, 0.05, 0.3);
    phone(CX, 900, 860, 360, sm(-0.1, 0.15, u), GREEN);
    for (let i = 0; i < 7; i++) cell(i, 920, i === DAY ? RED : (i === BEFORE ? GOLD : GREEN), cl(sm(-0.1, 0.35, u) * 7 - i * 0.5), i === BEFORE ? Ni : (i === DAY ? Ch : 0));
    drop(DX(DAY), 920, 24, sm(0, 0.3, u));
    moon(DX(BEFORE), 920, 26, Ni);
    tag("NIGHT BEFORE", DX(BEFORE), 1130, GOLD, Ni * (1 - sm(Th - 0.15, Th + 0.05, u)), 40);
    tag("3 KIND THINGS", CX, 1130, GOLD, Ki, 42);
    for (let j = 0; j < 3; j++) star(CX - 200 + j * 200, 640, 46, sm(Th + j * 0.12 - 0.05, Th + j * 0.12 + 0.2, u));
  }
  if (id === "s5") {
    // 1: an early night (bed + zz), 2: a warm real meal (bowl + steam)
    const On = on("s5", "one", u, 0.1, 0.25), Ea = on("s5", "early", u, 0.05, 0.3), Tw = on("s5", "two", u, 0.1, 0.25), Wa = on("s5", "warm", u, 0.05, 0.3);
    badge(1, 290, 660, Math.max(On, sm(-0.1, 0.1, u)));
    bed(290, 900, 0.95, Math.max(On, sm(-0.1, 0.15, u)), Ea);
    moon(410, 700, 34, Ea);
    tag("EARLY NIGHT", 290, 1120, VIOLET, Ea, 38);
    badge(2, 780, 660, Tw);
    bowl(780, 920, 0.9, Tw, Wa);
    tag("WARM MEAL", 780, 1120, GOLD, Wa, 38);
  }
  if (id === "s6") {
    // 3: the day before still has plans; one card slides out to day 0 -> MOVED, the day before gets lighter (check)
    const Mo = at("s6", "move"), An = on("s6", "another", u, 0.05, 0.3), Dy = on("s6", "day", u, 0.05, 0.3);
    badge(3, CX, 640, sm(-0.1, 0.15, u));
    for (let i = 0; i < 7; i++) cell(i, 900, i === DAY ? RED : (i === BEFORE ? GREEN : VIOLET), cl(sm(-0.1, 0.3, u) * 7 - i * 0.5), i === BEFORE ? Dy : (i === 0 ? An : 0));
    drop(DX(DAY), 900, 24, sm(0, 0.3, u));
    block(DX(BEFORE), 900, 0.62, sm(-0.1, 0.15, u), ORANGE);
    const f = sm(Mo - 0.05, Mo + 0.7, u);
    const bx = lerp(DX(BEFORE), DX(0), f), by = 900 - 130 * Math.sin(Math.PI * f) + (1 - f) * -58;
    block(bx, by, 0.62, sm(-0.1, 0.15, u), RED);
    tag("MOVED", DX(0) + 20, 1070, GREEN, An, 40);
    tag("LIGHTER", DX(BEFORE) + 120, 1070, GREEN, Dy, 40);
  }
  if (id === "s7") {
    battery(CX - 15, 1120, 0.6, sm(0, 0.3, u), lerp(0.4, 0.95, sm(at("s7", "easy") - 0.2, at("s7", "easy") + 0.8, u)));
  }
  x.restore();

  if (id === "s1") words(["NEVER PACK", "THE DAY BEFORE"], RED, 420, 0.0, 1, 140, Math.max(flash(u, 0.05), flash(u, at("s1", "pack"))));
  if (id === "s2") words(["TOO MUCH"], RED, 430, 0.0, 1, 150, flash(u, at("s2", "plans")) * 0.6);
  if (id === "s3") words(["RUNNING", "ON EMPTY"], RED, 410, 0.0, 1, 150, flash(u, at("s3", "empty")) * 0.6);
  if (id === "s4") words(["CHECK FIRST"], GREEN, 430, 0.0, 1, 140, flash(u, at("s4", "check")) * 0.6);
  if (id === "s5") words(["BE KIND"], GOLD, 430, 0.0, 1, 150, flash(u, at("s5", "warm")) * 0.6);
  if (id === "s6") words(["MOVE ONE PLAN"], GREEN, 430, 0.0, 1, 140, flash(u, at("s6", "move")) * 0.6);
  if (id === "s7") {
    words(["DAY BEFORE?"], ORANGE, 560, 0.0, 1, 130, flash(u, at("s7", "before")));
    words(["GO EASY."], ORANGE, 820, at("s7", "easy") - 0.05, 1, 150, flash(u, at("s7", "easy")));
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
window.__hf.buildReady["luna-day-before"] = Promise.resolve().then(() => draw(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => draw(e.detail.time));
