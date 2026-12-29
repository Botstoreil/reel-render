// luna-bad-days (Luna 27) - NIGHT SKY storybook style, helpers copied from luna-boss-fight.
// Story (topic 16 of the 28, the game pillar): cramps today? never skip logging the bad days ->
// most of us only log the good ones, the bad day is gone -> next month it hits again, nothing to go on ->
// in Luna you log the cramps too, where it hurts and how bad -> that's XP, you level up for logging cramps ->
// your log shows when they usually hit; severe pain? talk to a doctor -> bad days count, log them too.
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

const RED = "#ff6f8a", GREEN = "#7ef0b0", VIOLET = "#c8a8ff", ORANGE = "#ffb86b", WHITE = "#ffffff", GOLD = "#ffe08a", DIM = "#6b5a99", PLUM = "#9a3fae";
const CX = 510;
const cv = document.getElementById("world");
const x = cv.getContext("2d");
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const STARS = (() => { const r = rng(27), a = []; for (let i = 0; i < 140; i++) a.push([r() * 1080, r() * 1920, 0.8 + r() * 2.4, r() * 6.28]); return a; })();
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
  X = Math.min(X, 930 - w / 2); X = Math.max(X, 60 + w / 2);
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
function drop(X, Y, r, a, c = RED) {
  if (a <= 0) return;
  const s = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s); x.fillStyle = c; glow(c, 14);
  x.beginPath(); x.moveTo(0, -r * 1.5); x.bezierCurveTo(r * 0.9, -r * 0.4, r, r * 0.3, r, r * 0.45); x.arc(0, r * 0.45, r, 0, Math.PI); x.bezierCurveTo(-r, r * 0.3, -r * 0.9, -r * 0.4, 0, -r * 1.5); x.fill();
  x.restore();
}
function phone(X, Y, w, h, a, c = VIOLET) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.fillStyle = "rgba(18,10,42,0.92)"; rr(X - w / 2, Y - h / 2, w, h, 54); x.fill();
  x.lineWidth = 8; x.strokeStyle = c; glow(c, 18); x.stroke();
  x.fillStyle = DIM; rr(X - 60, Y - h / 2 + 22, 120, 14, 7); x.fill(); x.restore();
}
function badge(n, X, Y, a, c = GOLD, r = 48) {
  if (a <= 0) return;
  const k = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(k, k);
  x.fillStyle = "rgba(18,10,42,0.92)"; x.strokeStyle = c; x.lineWidth = 8; glow(c, 16);
  x.beginPath(); x.arc(0, 0, r, 0, 6.28); x.fill(); x.stroke();
  x.font = FONT(r * 0.9); x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = c; x.fillText(String(n), 0, 4);
  x.restore();
}
function star(X, Y, r, a, c = GOLD) {
  if (a <= 0) return;
  const k = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(k, k); x.rotate(curT * 0.6); x.fillStyle = c; glow(c, 18);
  x.beginPath(); for (let i = 0; i < 10; i++) { const rr_ = i % 2 ? r * 0.45 : r, an = i * Math.PI / 5 - Math.PI / 2; x.lineTo(Math.cos(an) * rr_, Math.sin(an) * rr_); } x.closePath(); x.fill();
  x.restore();
}
function cellAt(X, Y, sz, c, a, fill = 0, dashed = false) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a);
  if (dashed) x.setLineDash([12, 10]);
  x.fillStyle = fill > 0 ? mix("#1a0f36", c, 0.55 * cl(fill)) : "rgba(18,10,42,0.88)"; rr(X - sz / 2, Y - sz / 2, sz, sz, 16); x.fill();
  x.lineWidth = 4 + 4 * cl(fill); x.strokeStyle = fill > 0 ? c : DIM; glow(c, 4 + 16 * cl(fill)); x.stroke();
  x.restore();
}
function bar(X, Y, w, a, v, c) {
  if (a <= 0) return;
  const col = c || (v > 0.66 ? GREEN : v > 0.4 ? GOLD : RED);
  x.save(); x.globalAlpha = cl(a);
  x.fillStyle = "rgba(18,10,42,0.92)"; x.strokeStyle = col; x.lineWidth = 6; glow(col, 12);
  rr(X - w / 2, Y - 24, w, 48, 24); x.fill(); x.stroke();
  x.shadowBlur = 0; const ww = (w - 20) * cl(v);
  if (ww > 4) { x.fillStyle = col; rr(X - w / 2 + 10, Y - 14, Math.max(28, ww), 28, 14); x.fill(); }
  x.restore();
}

// ---- props for this reel ----
// a mood face: mood 1 = smile (gold), -1 = frown (red)
function face(X, Y, r, a, mood, c) {
  if (a <= 0) return;
  const col = c || (mood > 0 ? GOLD : RED);
  const k = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(k, k);
  x.fillStyle = mix("#1a0f36", col, 0.35); x.strokeStyle = col; x.lineWidth = r * 0.12; glow(col, 14);
  x.beginPath(); x.arc(0, 0, r, 0, 6.28); x.fill(); x.stroke();
  x.shadowBlur = 0; x.fillStyle = col;
  x.beginPath(); x.arc(-r * 0.35, -r * 0.2, r * 0.11, 0, 6.28); x.arc(r * 0.35, -r * 0.2, r * 0.11, 0, 6.28); x.fill();
  x.lineCap = "round"; x.lineWidth = r * 0.12; x.beginPath();
  if (mood > 0) x.arc(0, r * 0.05, r * 0.45, 0.2 * Math.PI, 0.8 * Math.PI);
  else x.arc(0, r * 0.62, r * 0.42, 1.2 * Math.PI, 1.8 * Math.PI);
  x.stroke(); x.restore();
}
// a simple soft body outline (head + torso + hips), with a pulsing pain spot on the lower belly (pain 0..1)
function body(X, Y, s, a, pain = 0, c = VIOLET, ring = 0) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s);
  x.fillStyle = "rgba(26,15,54,0.95)"; x.strokeStyle = c; x.lineWidth = 9; glow(c, 14); x.lineJoin = "round";
  x.beginPath(); x.arc(0, -210, 62, 0, 6.28); x.fill(); x.stroke();
  x.beginPath();
  x.moveTo(-40, -140); x.quadraticCurveTo(-120, -130, -120, -60); x.quadraticCurveTo(-112, 20, -88, 70);
  x.quadraticCurveTo(-118, 140, -104, 200); x.lineTo(104, 200); x.quadraticCurveTo(118, 140, 88, 70);
  x.quadraticCurveTo(112, 20, 120, -60); x.quadraticCurveTo(120, -130, 40, -140); x.closePath(); x.fill(); x.stroke();
  x.shadowBlur = 0;
  if (pain > 0) {
    const p = 0.85 + 0.15 * Math.sin(curT * 9);
    const g = x.createRadialGradient(0, 110, 4, 0, 110, 90 * p);
    g.addColorStop(0, `rgba(255,111,138,${0.95 * cl(pain)})`); g.addColorStop(1, "rgba(255,111,138,0)");
    x.fillStyle = g; x.beginPath(); x.arc(0, 110, 90 * p, 0, 6.28); x.fill();
    x.strokeStyle = RED; x.lineWidth = 7; x.lineCap = "round"; x.globalAlpha = cl(a) * cl(pain);
    for (let i = 0; i < 3; i++) { const an = -0.5 + i * 0.5 + Math.PI * 1.5, r0 = 64 + 10 * p, r1 = 96 + 14 * p; x.beginPath(); x.moveTo(Math.cos(an) * r0, 110 + Math.sin(an) * r0); x.lineTo(Math.cos(an) * r1, 110 + Math.sin(an) * r1); x.stroke(); }
  }
  if (ring > 0) {
    x.globalAlpha = cl(a) * cl(ring); x.strokeStyle = GOLD; x.lineWidth = 9; glow(GOLD, 18);
    x.beginPath(); x.arc(0, 110, 40 + 60 * (1 - cl(ring)) + 16, 0, 6.28); x.stroke();
  }
  x.restore();
}
// pain level: 3 pills, n lit (0..3, fractional fills the next)
function painLevel(X, Y, a, n) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a);
  for (let i = 0; i < 3; i++) {
    const f = cl(n - i), col = [GOLD, ORANGE, RED][i];
    x.fillStyle = f > 0 ? mix("#1a0f36", col, 0.8 * f) : "rgba(18,10,42,0.9)"; x.strokeStyle = f > 0 ? col : DIM; x.lineWidth = 6; glow(col, 6 + 12 * f);
    rr(X - 165 + i * 115, Y - 30, 100, 60, 30); x.fill(); x.stroke();
  }
  x.restore();
}
// a small medical cross (green)
function medCross(X, Y, r, a) {
  if (a <= 0) return;
  const k = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(k, k);
  x.fillStyle = "rgba(18,10,42,0.92)"; x.strokeStyle = GREEN; x.lineWidth = 8; glow(GREEN, 16);
  x.beginPath(); x.arc(0, 0, r, 0, 6.28); x.fill(); x.stroke();
  x.fillStyle = GREEN; rr(-r * 0.18, -r * 0.6, r * 0.36, r * 1.2, 8); x.fill(); rr(-r * 0.6, -r * 0.18, r * 1.2, r * 0.36, 8); x.fill();
  x.restore();
}
function qmark(X, Y, px, a, c = DIM) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.font = FONT(px); x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = c; glow(c, 10);
  x.fillText("?", X, Y + 4 * Math.sin(curT * 3 + X)); x.restore();
}

const WK = 7, CW = 112;
const cxOf = (i) => CX - 3 * CW + i * CW;

function draw(t) {
  const { id, u, d } = sceneOf(t);
  curU = u; curT = t;
  x.setTransform(1, 0, 0, 1, 0, 0);
  sky(t);
  const cut = 1 - sm(-LEAD, 0.22 - LEAD, u);
  const z = 1 + 0.035 * cl(u / Math.max(1, d)) + 0.05 * cut * cut;
  x.save(); x.translate(CX, 900); x.scale(z, z); x.translate(-CX, -900);

  if (id === "s1") {
    // a body with a pulsing pain spot on the lower belly (CRAMPS); on "skip" a red dashed empty cell slides in beside it: NOT LOGGED
    const A = sm(-0.1, 0.2, u), Sk = on("s1", "skip", u, 0.1, 0.25);
    body(330, 900, 0.95, A, A, VIOLET);
    tag("CRAMPS", 330, 1150, RED, sm(0.0, 0.3, u), 40);
    cellAt(730, 900, 200, RED, Sk, 0, true);
    qmark(730, 905, 110, Sk, RED);
    tag("NOT LOGGED", 730, 1050, RED, on("s1", "bad", u, 0.1, 0.25), 36);
  }
  if (id === "s2") {
    // a week row: the good days get gold smiles one by one on "good"; day 4 gets a red frown on "bad", which fades on "gone"
    // leaving a dashed empty cell: GONE
    const A = sm(-0.1, 0.15, u), Go = at("s2", "good"), Bd = at("s2", "bad"), Gn = at("s2", "gone");
    tag("THIS MONTH", CX, 640, VIOLET, A, 36);
    const good = [0, 1, 2, 4, 5, 6];
    for (let i = 0; i < WK; i++) {
      const isBad = i === 3;
      cellAt(cxOf(i), 800, 96, isBad ? RED : GOLD, A, isBad ? 0 : sm(Go - 0.3 + good.indexOf(i) * 0.08, Go + good.indexOf(i) * 0.08, u), isBad && u > Gn);
      if (!isBad) face(cxOf(i), 800, 30, sm(Go - 0.3 + good.indexOf(i) * 0.08, Go + good.indexOf(i) * 0.08, u), 1);
    }
    face(cxOf(3), 800, 32, sm(Bd - 0.1, Bd + 0.2, u) * (1 - sm(Gn - 0.05, Gn + 0.3, u)), -1);
    tag("GOOD DAYS", CX - 150, 940, GOLD, on("s2", "good", u, 0.1, 0.3), 36);
    tag("GONE", cxOf(3), 680, RED, on("s2", "gone", u, 0.05, 0.25), 40);
    // a bigger sad face below that blows away
    const fl = sm(Gn - 0.05, Gn + 0.5, u);
    face(cxOf(3) + 260 * fl, 1080 - 120 * fl, 70, sm(Bd - 0.1, Bd + 0.2, u) * (1 - fl), -1);
  }
  if (id === "s3") {
    // NEXT MONTH: the body, the pain spot flares again on "hits"; a history card LAST TIME? stays empty, ? marks pop on "nothing"
    const A = sm(-0.1, 0.15, u), Hi = at("s3", "hits"), No = at("s3", "nothing");
    tag("NEXT MONTH", 300, 640, RED, A, 36);
    body(300, 950, 0.8, A, sm(Hi - 0.15, Hi + 0.2, u), VIOLET);
    x.save(); x.globalAlpha = A; x.fillStyle = "rgba(18,10,42,0.92)"; x.strokeStyle = DIM; x.lineWidth = 6; x.setLineDash([14, 10]);
    rr(570, 720, 330, 400, 34); x.fill(); x.stroke(); x.restore();
    tag("LAST TIME?", 735, 760, VIOLET, A, 32);
    for (let j = 0; j < 3; j++) qmark(650 + j * 85, 930 + (j % 2) * 40, 90, sm(No - 0.1 + j * 0.1, No + 0.15 + j * 0.1, u), RED);
    tag("NO NOTES", 735, 1180, RED, on("s3", "go", u, 0.05, 0.25), 34);
  }
  if (id === "s4") {
    // the Luna phone: CRAMPS gets ticked on "cramps"; a small body inside, a gold ring taps the belly on "hurts": WHERE;
    // on "bad" a pain level of 3 pills fills to two: HOW BAD
    const A = sm(-0.1, 0.15, u), Cr = at("s4", "cramps"), Hu = at("s4", "hurts"), Bd = at("s4", "bad");
    phone(CX, 900, 720, 680, A, GREEN);
    tag("LUNA", CX, 610, GREEN, A, 32);
    tag("CRAMPS", CX - 130, 690, RED, A, 34);
    check(CX + 120, 690, 0.36, sm(Cr - 0.05, Cr + 0.3, u));
    body(CX - 150, 960, 0.5, A, 0.6, VIOLET, sm(Hu - 0.15, Hu + 0.2, u));
    tag("WHERE", CX - 150, 1130, GOLD, sm(Hu - 0.05, Hu + 0.2, u), 32);
    painLevel(CX + 160, 930, sm(at("s4", "how") - 0.3, at("s4", "how"), u), lerp(0, 2, sm(Bd - 0.15, Bd + 0.3, u)));
    tag("HOW BAD", CX + 160, 1030, ORANGE, on("s4", "bad", u, 0.1, 0.25), 32);
  }
  if (id === "s5") {
    // the logged day gets +XP floating up on "XP"; the XP bar fills on "level", a LEVEL badge pops: LEVEL UP
    const A = sm(-0.1, 0.15, u), Xp = at("s5", "xp"), Lv = at("s5", "level"), Cr = at("s5", "cramps");
    for (let i = 0; i < WK; i++) cellAt(cxOf(i), 720, 96, i === 3 ? RED : GOLD, A, i === 3 ? 1 : 0.6);
    face(cxOf(3), 720, 30, A, -1);
    tag("+XP", cxOf(3), 600 - 60 * sm(Xp, Xp + 0.9, u), GOLD, sm(Xp - 0.15, Xp + 0.1, u), 46);
    tag("XP", 200, 900, GOLD, A, 34);
    bar(CX + 60, 900, 560, A, lerp(0.35, 1, sm(Lv - 0.2, Lv + 0.5, u)), GOLD);
    badge(5, CX, 1080, sm(Lv + 0.2, Lv + 0.5, u), GOLD, 70);
    tag("LEVEL UP", CX, 1190, GOLD, sm(Lv + 0.3, Lv + 0.55, u), 38);
    for (let j = 0; j < 2; j++) star(CX - 150 - j * 110, 1080, 28, sm(Lv + 0.4 + j * 0.1, Lv + 0.7 + j * 0.1, u));
    tag("FOR CRAMPS", CX + 230, 1080, RED, sm(Cr - 0.1, Cr + 0.2, u), 30);
  }
  if (id === "s6") {
    // three cycle rows, a red drop near the same column each time: USUALLY HERE (green band);
    // on "severe" the rows dim and a green cross: SEVERE? DOCTOR
    const A = sm(-0.1, 0.15, u), Us = at("s6", "usually"), Sv = at("s6", "severe"), Dc = at("s6", "doctor");
    const dim = 1 - 0.88 * sm(Sv - 0.2, Sv + 0.2, u);
    const cols = [3, 4, 3];
    for (let r = 0; r < 3; r++) {
      tag("CYCLE " + (r + 1), 170, 640 + r * 130, VIOLET, A * dim, 26);
      for (let i = 0; i < 6; i++) cellAt(330 + i * 100, 640 + r * 130, 82, RED, A * dim, i === cols[r] ? sm(0.1 + r * 0.2, 0.4 + r * 0.2, u) : 0);
      drop(330 + cols[r] * 100, 644 + r * 130, 18, sm(0.1 + r * 0.2, 0.4 + r * 0.2, u) * dim);
    }
    const B = sm(Us - 0.15, Us + 0.3, u) * dim;
    if (B > 0) { x.save(); x.globalAlpha = B; x.strokeStyle = GREEN; x.lineWidth = 8; glow(GREEN, 16); rr(330 + 3 * 100 - 50, 580, 200, 380, 30); x.stroke(); x.restore(); }
    tag("USUALLY HERE", 680, 1010, GREEN, B, 32);
    medCross(CX, 1060, 80, sm(Sv - 0.1, Sv + 0.25, u));
    tag("SEVERE PAIN?", CX, 880, GREEN, on("s6", "severe", u, 0.05, 0.25), 40);
    tag("SEE A DOCTOR", CX, 1180, GREEN, sm(at("s6", "talk") - 0.1, at("s6", "talk") + 0.2, u), 36);
  }
  if (id === "s7") {
    // the week row full: gold smiles and the red frown all logged, with stars
    const A = sm(-0.1, 0.2, u), Lo = at("s7", "log");
    for (let i = 0; i < WK; i++) { cellAt(cxOf(i), 1050, 96, i === 3 ? RED : GOLD, A, 1); face(cxOf(i), 1050, 30, A, i === 3 ? -1 : 1); }
    for (let j = 0; j < 3; j++) star(CX - 200 + j * 200, 1180, 26, sm(Lo + j * 0.1, Lo + j * 0.1 + 0.25, u));
  }
  x.restore();

  if (id === "s1") words(["NEVER SKIP", "THE BAD DAYS"], RED, 410, 0.0, 1, 140, Math.max(flash(u, at("s1", "never")), flash(u, at("s1", "bad"))));
  if (id === "s2") words(["ONLY GOOD DAYS?"], RED, 420, 0.0, 1, 130, flash(u, at("s2", "good")) * 0.6);
  if (id === "s3") words(["NOTHING", "TO GO ON"], RED, 410, 0.0, 1, 140, flash(u, at("s3", "nothing")) * 0.6);
  if (id === "s4") words(["LOG IT TOO"], GREEN, 430, 0.0, 1, 150, flash(u, at("s4", "cramps")) * 0.6);
  if (id === "s5") words(["THAT'S XP"], GOLD, 430, 0.0, 1, 150, flash(u, at("s5", "xp")) * 0.6);
  if (id === "s6") words(["SEE THE PATTERN"], GREEN, 430, 0.0, 1, 130, flash(u, at("s6", "usually")) * 0.6);
  if (id === "s7") {
    words(["BAD DAYS COUNT."], ORANGE, 560, 0.0, 1, 130, flash(u, at("s7", "count")));
    words(["LOG THEM TOO."], GOLD, 760, at("s7", "log") - 0.05, 1, 130, flash(u, at("s7", "log")));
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
window.__hf.buildReady["luna-bad-days"] = Promise.resolve().then(() => draw(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => draw(e.detail.time));
