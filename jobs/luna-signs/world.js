// luna-signs (Luna 23) - NIGHT SKY storybook style, helpers copied from luna-late-once.
// Story: period caught you off guard again -> "never miss the signs" -> it starts at work, nothing in your bag ->
// whole day stressed and checking -> for many people, a few days before: tired, breakouts, bloating -> log them,
// your own pattern shows -> signs show up? pack a pad that day -> know your signs, pack ahead.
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
const STARS = (() => { const r = rng(23), a = []; for (let i = 0; i < 140; i++) a.push([r() * 1080, r() * 1920, 0.8 + r() * 2.4, r() * 6.28]); return a; })();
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
function qmark(X, Y, px, a, c = GOLD) {
  if (a <= 0) return;
  const s = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s); x.font = FONT(px); x.textAlign = "center"; x.textBaseline = "middle";
  x.fillStyle = c; glow(c, 12); x.fillText("?", 0, 4); x.restore();
}

// ---- props for this reel ----
const STEP = 112, CWD = 94;
const DX = (i) => CX - 3 * STEP + i * STEP;
function phone(X, Y, w, h, a, c = VIOLET) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.fillStyle = "rgba(18,10,42,0.92)"; rr(X - w / 2, Y - h / 2, w, h, 54); x.fill();
  x.lineWidth = 8; x.strokeStyle = c; glow(c, 18); x.stroke();
  x.fillStyle = DIM; rr(X - 60, Y - h / 2 + 22, 120, 14, 7); x.fill(); x.restore();
}
function cell(i, Y, c, a, hi = 0, dashed = false) {
  if (a <= 0) return;
  const X = DX(i);
  x.save(); x.globalAlpha = cl(a);
  x.fillStyle = hi > 0 ? mix("#1a0f36", c, 0.25 * cl(hi)) : "rgba(18,10,42,0.88)"; rr(X - CWD / 2, Y - CWD / 2, CWD, CWD, 18); x.fill();
  if (dashed) x.setLineDash([12, 10]);
  x.lineWidth = 4 + 4 * cl(hi); x.strokeStyle = hi > 0 ? c : DIM; glow(c, 6 + 18 * cl(hi)); x.stroke();
  x.restore();
}
// a tote bag: body, two handles, open top; fill 0..1 shows the inside lining
function bag(X, Y, s, a, c = RED) {
  if (a <= 0) return;
  const k = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s * k, s * k);
  x.lineCap = "round"; x.strokeStyle = c; x.lineWidth = 14; glow(c, 16);
  x.beginPath(); x.arc(-70, -120, 60, Math.PI, 0); x.stroke();
  x.beginPath(); x.arc(70, -120, 60, Math.PI, 0); x.stroke();
  x.fillStyle = "rgba(40,16,52,0.97)"; x.lineWidth = 10;
  x.beginPath(); x.moveTo(-190, -120); x.lineTo(190, -120); x.lineTo(160, 140); x.lineTo(-160, 140); x.closePath(); x.fill(); x.stroke();
  x.shadowBlur = 0; x.fillStyle = "#120a2a"; x.beginPath(); x.ellipse(0, -120, 180, 26, 0, 0, 6.28); x.fill();
  x.restore();
}
// a pad (rounded body with wings), soft white with a violet line
function pad(X, Y, s, rot, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.rotate(rot); x.scale(s, s);
  x.fillStyle = "#f4ecff"; glow(VIOLET, 18);
  rr(-48, -120, 96, 240, 48); x.fill();
  x.beginPath(); x.ellipse(-56, 0, 40, 34, 0, 0, 6.28); x.fill(); x.beginPath(); x.ellipse(56, 0, 40, 34, 0, 0, 6.28); x.fill();
  x.shadowBlur = 0; x.strokeStyle = VIOLET; x.lineWidth = 6; rr(-26, -90, 52, 180, 26); x.stroke();
  x.restore();
}
// a laptop (work)
function laptop(X, Y, s, a, c = RED) {
  if (a <= 0) return;
  const k = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s * k, s * k);
  x.fillStyle = "rgba(18,10,42,0.92)"; x.strokeStyle = c; x.lineWidth = 10; glow(c, 16);
  rr(-150, -190, 300, 190, 18); x.fill(); x.stroke();
  x.beginPath(); x.moveTo(-190, 0); x.lineTo(190, 0); x.lineTo(210, 34); x.lineTo(-210, 34); x.closePath(); x.fill(); x.stroke();
  x.shadowBlur = 0; x.fillStyle = DIM; for (let i = 0; i < 3; i++) rr(-110, -150 + i * 44, i === 1 ? 140 : 210, 20, 10), x.fill();
  x.restore();
}
// a clock whose hands run with h (hours)
function clock(X, Y, r, a, h, c = RED) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y);
  x.fillStyle = "rgba(18,10,42,0.92)"; x.strokeStyle = c; x.lineWidth = 12; glow(c, 18);
  x.beginPath(); x.arc(0, 0, r, 0, 6.28); x.fill(); x.stroke();
  x.shadowBlur = 0; x.fillStyle = c; for (let i = 0; i < 12; i++) { const an = i * Math.PI / 6; x.beginPath(); x.arc(Math.sin(an) * r * 0.8, -Math.cos(an) * r * 0.8, 7, 0, 6.28); x.fill(); }
  x.lineCap = "round"; x.strokeStyle = WHITE; x.lineWidth = 14;
  const ah = h / 12 * 6.28, am = h * 6.28;
  x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.sin(ah) * r * 0.45, -Math.cos(ah) * r * 0.45); x.stroke();
  x.lineWidth = 9; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.sin(am) * r * 0.7, -Math.cos(am) * r * 0.7); x.stroke();
  x.restore();
}
// sign icons
function sleepy(X, Y, s, a, c = VIOLET) {
  if (a <= 0) return;
  const k = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s * k, s * k);
  moon(-20, 10, 62, 1);
  x.font = FONT(46); x.fillStyle = c; glow(c, 12); x.textAlign = "center"; x.fillText("Z", 58, -30); x.font = FONT(32); x.fillText("Z", 88, -66);
  x.restore();
}
function spots(X, Y, s, a, c = VIOLET) {
  if (a <= 0) return;
  const k = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s * k, s * k);
  x.fillStyle = "rgba(18,10,42,0.9)"; x.strokeStyle = c; x.lineWidth = 10; glow(c, 16);
  x.beginPath(); x.arc(0, 0, 74, 0, 6.28); x.fill(); x.stroke();
  x.shadowBlur = 0; x.fillStyle = c; x.beginPath(); x.arc(-26, -14, 8, 0, 6.28); x.arc(26, -14, 8, 0, 6.28); x.fill();
  x.lineWidth = 7; x.beginPath(); x.arc(0, 18, 24, 0.2, Math.PI - 0.2); x.stroke();
  x.fillStyle = GOLD; glow(GOLD, 10); for (const [px, py] of [[-44, 18], [40, 26], [16, -44]]) { x.beginPath(); x.arc(px, py, 9, 0, 6.28); x.fill(); }
  x.restore();
}
function balloon(X, Y, s, a, puff, c = VIOLET) {
  if (a <= 0) return;
  const k = 0.5 + 0.5 * back(0, 1, cl(a));
  const p = 1 + 0.25 * puff;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s * k, s * k);
  x.fillStyle = "rgba(18,10,42,0.9)"; x.strokeStyle = c; x.lineWidth = 10; glow(c, 16);
  x.beginPath(); x.ellipse(0, -10, 62 * p, 74 * p, 0, 0, 6.28); x.fill(); x.stroke();
  x.shadowBlur = 0; x.lineWidth = 5; x.beginPath(); x.moveTo(0, 64 * p); x.quadraticCurveTo(-18, 90 * p, 6, 110 * p); x.stroke();
  x.restore();
}

const DAY = 4;
function draw(t) {
  const { id, u, d } = sceneOf(t);
  curU = u; curT = t;
  x.setTransform(1, 0, 0, 1, 0, 0);
  sky(t);
  const cut = 1 - sm(-LEAD, 0.22 - LEAD, u);
  const z = 1 + 0.035 * cl(u / Math.max(1, d)) + 0.05 * cut * cut;
  x.save(); x.translate(CX, 900); x.scale(z, z); x.translate(-CX, -900);

  if (id === "s1") {
    // a calm week on the tracker; on "caught" a red drop lands on day 4 with a shake -> SURPRISE!
    const Ca = on("s1", "caught", u, 0.05, 0.25), Gu = on("s1", "guard", u, 0.05, 0.3);
    const shk = Ca * (1 - sm(at("s1", "caught") + 0.2, at("s1", "guard") + 0.3, u)) * 9 * Math.sin(u * 42);
    x.save(); x.translate(shk, 0);
    phone(CX, 860, 860, 360, sm(0, 0.25, u));
    tag("YOUR WEEK", CX, 735, VIOLET, sm(0.05, 0.35, u), 34);
    for (let i = 0; i < 7; i++) cell(i, 880, i === DAY ? RED : VIOLET, cl(sm(0.0, 0.5, u) * 7 - i * 0.5), i === DAY ? Ca : 0);
    drop(DX(DAY), 880, 26, Ca);
    x.restore();
    tag("SURPRISE!", DX(DAY), 1090, RED, Gu, 46);
    qmark(DX(DAY) + 170, 1090, 80, on("s1", "again", u, 0.05, 0.3), RED);
  }
  if (id === "s2") {
    // at work (laptop), then an empty open bag with a red X on "nothing"
    const Wo = on("s2", "work", u, 0.15, 0.25), No = on("s2", "nothing", u, 0.05, 0.3);
    laptop(290, 900, 0.95, sm(-0.1, 0.2, u));
    tag("AT WORK", 290, 1010, RED, Wo, 40);
    bag(730, 920, 0.8, sm(0.05, 0.35, u));
    cross(730, 930, 0.9, sm(at("s2", "nothing"), at("s2", "bag") + 0.1, u));
    tag("EMPTY BAG", 730, 1110, RED, No, 40);
  }
  if (id === "s3") {
    // the clock races through the day; "?" marks pop around on "checking"
    const St = on("s3", "stressed", u, 0.05, 0.3), Ch = on("s3", "checking", u, 0.05, 0.3);
    const h = 9 + sm(0, d, u) * 8;
    clock(CX, 880, 210, sm(0, 0.25, u), h);
    tag("9 TO 5", CX, 620, RED, sm(at("s3", "whole") - 0.1, at("s3", "day") + 0.1, u), 38);
    tag("STRESSED", CX - 220, 1150, RED, St, 40);
    tag("CHECKING", CX + 220, 1150, RED, Ch, 40);
    for (let i = 0; i < 4; i++) {
      const an = i * 1.57 + 0.78;
      qmark(CX + Math.cos(an) * 300, 880 + Math.sin(an) * 250, 70, sm(at("s3", "checking") + i * 0.1 - 0.1, at("s3", "checking") + i * 0.1 + 0.15, u), i % 2 ? RED : GOLD);
    }
  }
  if (id === "s4") {
    // A FEW DAYS BEFORE, then three signs pop on their words: tired, breakouts, bloating
    const Da = on("s4", "days", u, 0.1, 0.3), Ti = on("s4", "tired", u, 0.05, 0.25), Br = on("s4", "breakouts", u, 0.05, 0.25), Bl = on("s4", "bloating", u, 0.05, 0.25);
    // week row from the first frame: period day 4, the days before light up green on "days" with a bracket
    const Ro = sm(-0.1, 0.25, u);
    for (let i = 0; i < 7; i++) cell(i, 650, i === DAY ? RED : GREEN, cl(Ro * 7 - i * 0.6), i >= 1 && i < DAY ? Da : 0);
    drop(DX(DAY), 650, 22, Ro);
    if (Da > 0) {
      x.save(); x.globalAlpha = Da; x.strokeStyle = GREEN; x.lineWidth = 8; glow(GREEN, 16); x.lineCap = "round";
      const x0 = DX(1) - 50, x1 = lerp(DX(1) - 50, DX(DAY - 1) + 50, Da);
      x.beginPath(); x.moveTo(x0, 715); x.lineTo(x0, 740); x.lineTo(x1, 740); x.lineTo(x1, 715); x.stroke(); x.restore();
    }
    tag("A FEW DAYS BEFORE", CX, 800, GREEN, Da, 40);
    tag("FOR MANY PEOPLE", CX, 800, VIOLET, sm(0.05, 0.3, u) * (1 - sm(at("s4", "days") - 0.2, at("s4", "days"), u)), 40);
    sleepy(210, 960, 1.15, Ti); tag("TIRED", 210, 1110, VIOLET, Ti, 38);
    spots(CX, 960, 1.15, Br); tag("BREAKOUTS", CX, 1110, VIOLET, Br, 38);
    balloon(810, 950, 1.1, Bl, sm(at("s4", "bloating"), at("s4", "bloating") + 0.5, u)); tag("BLOATING", 800, 1110, VIOLET, Bl, 38);
  }
  if (id === "s5") {
    // the week row: the three signs logged as gold dots on the days before day 4, +XP; on "pattern" a bracket
    const Lo = on("s5", "log", u, 0.15, 0.25), Pa = on("s5", "pattern", u, 0.05, 0.3), Se = on("s5", "see", u, 0.05, 0.3);
    phone(CX, 860, 860, 360, sm(0, 0.2, u), GREEN);
    for (let i = 0; i < 7; i++) cell(i, 880, i === DAY ? RED : (i >= 1 && i < DAY ? GOLD : GREEN), cl(sm(0, 0.3, u) * 7 - i * 0.6), i >= 1 && i <= DAY ? Se : 0);
    for (let i = 1; i < DAY; i++) {
      const k = sm(at("s5", "log") + (i - 1) * 0.15, at("s5", "log") + (i - 1) * 0.15 + 0.25, u);
      if (k > 0) { x.save(); x.globalAlpha = k; x.fillStyle = GOLD; glow(GOLD, 14); x.beginPath(); x.arc(DX(i), 880, 20, 0, 6.28); x.fill(); x.restore(); }
    }
    drop(DX(DAY), 880, 24, sm(0.1, 0.4, u));
    tag("+XP", DX(2), 630, GOLD, on("s5", "them", u, 0.05, 0.3), 40);
    // bracket over the sign days + the period day
    if (Pa > 0) {
      x.save(); x.globalAlpha = Pa; x.strokeStyle = GREEN; x.lineWidth = 8; glow(GREEN, 16); x.lineCap = "round";
      const x0 = DX(1) - 50, x1 = lerp(DX(1) - 50, DX(DAY) + 50, Pa);
      x.beginPath(); x.moveTo(x0, 1000); x.lineTo(x0, 1030); x.lineTo(x1, 1030); x.lineTo(x1, 1000); x.stroke(); x.restore();
    }
    tag("YOUR PATTERN", DX(2) + 50, 1110, GREEN, Pa, 42);
  }
  if (id === "s6") {
    // the signs show (small icons), a pad drops into a green bag on "pad" -> PACKED + check
    const Sg = sm(-0.1, 0.2, u), Pd = on("s6", "pad", u, 0.05, 0.3);
    sleepy(250, 650, 0.6, Sg); spots(CX, 650, 0.6, Sg); balloon(770, 650, 0.6, Sg, 0.3);
    const f = sm(at("s6", "pack") - 0.05, at("s6", "pad") + 0.3, u);
    pad(CX, lerp(760, 940, f), 0.75, lerp(-0.5, 0, f), sm(at("s6", "pack") - 0.2, at("s6", "pack"), u) * (1 - sm(0.85, 1, f) * 0.85));
    bag(CX, 1010, 0.8, sm(-0.05, 0.25, u), GREEN);
    tag("PACKED", CX - 210, 1180, GREEN, on("s6", "that", u, 0.05, 0.3), 42);
    check(CX + 260, 1050, 0.45, on("s6", "day", u, 0.05, 0.3));
  }
  if (id === "s7") {
    bag(CX, 1110, 0.55, sm(0, 0.3, u), GREEN);
    check(CX + 260, 1080, 0.4, on("s7", "pack", u, 0.05, 0.3));
  }
  x.restore();

  if (id === "s1") words(["NEVER MISS", "THE SIGNS"], RED, 420, 0.0, 1, 140, Math.max(flash(u, 0.05), flash(u, at("s1", "miss"))));
  if (id === "s2") words(["NOTHING IN", "YOUR BAG"], RED, 420, 0.0, 1, 140, flash(u, at("s2", "nothing")) * 0.6);
  if (id === "s3") words(["STRESSED", "ALL DAY"], RED, 420, 0.0, 1, 140, flash(u, at("s3", "stressed")) * 0.6);
  if (id === "s4") words(["THE SIGNS"], GREEN, 430, 0.0, 1, 140, flash(u, at("s4", "tired")) * 0.6);
  if (id === "s5") words(["LOG", "THE SIGNS"], GREEN, 420, 0.0, 1, 140, flash(u, at("s5", "pattern")) * 0.6);
  if (id === "s6") words(["SIGNS?", "PACK A PAD"], VIOLET, 400, 0.0, 1, 140, flash(u, at("s6", "pad")) * 0.6);
  if (id === "s7") {
    words(["KNOW YOUR", "SIGNS."], ORANGE, 520, 0.0, 1, 130, flash(u, at("s7", "signs")));
    words(["PACK AHEAD."], ORANGE, 820, at("s7", "pack") - 0.05, 1, 130, flash(u, at("s7", "pack")));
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
window.__hf.buildReady["luna-signs"] = Promise.resolve().then(() => draw(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => draw(e.detail.time));
