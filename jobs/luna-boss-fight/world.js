// luna-boss-fight (Luna 26) - NIGHT SKY storybook style, helpers copied from luna-start-tiny.
// Story (topic 15 of the 28, the game pillar): POV your period is a boss fight -> never walk in blind ->
// no tracker: it shows up out of nowhere, no pads, no plan -> you lose half your energy before lunch ->
// track it and you can see the boss coming, days ahead -> gear up: heat pad, snacks, early night ->
// when it shows up you're ready, every log is XP -> same boss, better player.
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
const STARS = (() => { const r = rng(26), a = []; for (let i = 0; i < 140; i++) a.push([r() * 1080, r() * 1920, 0.8 + r() * 2.4, r() * 6.28]); return a; })();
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
function cellAt(X, Y, sz, c, a, fill = 0) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a);
  x.fillStyle = fill > 0 ? mix("#1a0f36", c, 0.55 * cl(fill)) : "rgba(18,10,42,0.88)"; rr(X - sz / 2, Y - sz / 2, sz, sz, 16); x.fill();
  x.lineWidth = 4 + 4 * cl(fill); x.strokeStyle = fill > 0 ? c : DIM; glow(c, 4 + 16 * cl(fill)); x.stroke();
  x.restore();
}
// a bar: v 0..1; colour runs red (low) -> gold -> green (full) unless c is given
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
// the BOSS: a big round plum creature with two horns, angry brows and glowing eyes; s = scale, shake in px
function boss(X, Y, r, a, shake = 0, c = PLUM) {
  if (a <= 0) return;
  const k = 0.5 + 0.5 * back(0, 1, cl(a)), bob = Math.sin(curT * 2.2) * 6;
  x.save(); x.globalAlpha = cl(a); x.translate(X + shake * Math.sin(curT * 47), Y + bob); x.scale(k, k);
  // horns
  x.fillStyle = "#f4ecff"; glow("#f4ecff", 10);
  for (const sx of [-1, 1]) { x.beginPath(); x.moveTo(sx * r * 0.45, -r * 0.78); x.quadraticCurveTo(sx * r * 0.95, -r * 1.25, sx * r * 0.88, -r * 1.45); x.quadraticCurveTo(sx * r * 0.7, -r * 1.05, sx * r * 0.18, -r * 0.92); x.fill(); }
  // body
  const g = x.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r);
  g.addColorStop(0, "#c25bd6"); g.addColorStop(1, "#5a1a6e");
  x.fillStyle = g; glow(RED, 26); x.beginPath(); x.arc(0, 0, r, 0, 6.28); x.fill();
  x.shadowBlur = 0;
  // eyes + brows
  x.fillStyle = "#ffe08a"; glow("#ffe08a", 18);
  for (const sx of [-1, 1]) { x.beginPath(); x.ellipse(sx * r * 0.34, -r * 0.08, r * 0.15, r * 0.12, 0, 0, 6.28); x.fill(); }
  x.shadowBlur = 0; x.strokeStyle = "#1a0f36"; x.lineWidth = r * 0.09; x.lineCap = "round";
  for (const sx of [-1, 1]) { x.beginPath(); x.moveTo(sx * r * 0.55, -r * 0.34); x.lineTo(sx * r * 0.16, -r * 0.2); x.stroke(); }
  // mouth with two fangs
  x.fillStyle = "#1a0f36"; x.beginPath(); x.moveTo(-r * 0.38, r * 0.3); x.quadraticCurveTo(0, r * 0.62, r * 0.38, r * 0.3); x.quadraticCurveTo(0, r * 0.42, -r * 0.38, r * 0.3); x.fill();
  x.fillStyle = "#f4ecff";
  for (const sx of [-1, 1]) { x.beginPath(); x.moveTo(sx * r * 0.2, r * 0.38); x.lineTo(sx * r * 0.12, r * 0.52); x.lineTo(sx * r * 0.04, r * 0.4); x.fill(); }
  x.restore();
}
// the PLAYER: a small round-headed hero with a gold sword; blind = a dark band over the eyes; shield 0..1
function hero(X, Y, s, a, c = GOLD, blind = 0, shield = 0, droop = 0) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y + droop * 18); x.scale(s, s); x.rotate(-droop * 0.12);
  x.lineCap = "round"; x.lineJoin = "round";
  // body
  x.fillStyle = "rgba(26,15,54,0.95)"; x.strokeStyle = c; x.lineWidth = 9; glow(c, 14);
  rr(-48, -10, 96, 120, 40); x.fill(); x.stroke();
  // head
  x.beginPath(); x.arc(0, -60, 50, 0, 6.28); x.fill(); x.stroke();
  x.shadowBlur = 0;
  // eyes
  x.fillStyle = c; x.beginPath(); x.arc(-17, -62, 7, 0, 6.28); x.arc(17, -62, 7, 0, 6.28); x.fill();
  // sword (right hand)
  x.strokeStyle = "#f4ecff"; x.lineWidth = 12; glow("#f4ecff", 12);
  x.beginPath(); x.moveTo(62, 40); x.lineTo(118 - droop * 30, -50 + droop * 90); x.stroke();
  x.strokeStyle = c; x.lineWidth = 12; x.beginPath(); x.moveTo(44, 34); x.lineTo(80, 46); x.stroke();
  // shield (left)
  if (shield > 0) {
    const k = 0.5 + 0.5 * back(0, 1, cl(shield));
    x.save(); x.translate(-74, 40); x.scale(k, k); x.globalAlpha = cl(a) * cl(shield);
    x.fillStyle = mix("#1a0f36", GREEN, 0.5); x.strokeStyle = GREEN; x.lineWidth = 8; glow(GREEN, 18);
    x.beginPath(); x.moveTo(0, -52); x.lineTo(42, -36); x.quadraticCurveTo(42, 30, 0, 58); x.quadraticCurveTo(-42, 30, -42, -36); x.closePath(); x.fill(); x.stroke();
    x.restore();
  }
  // blindfold
  if (blind > 0) {
    x.save(); x.globalAlpha = cl(a) * cl(blind); x.fillStyle = "#0b0618"; x.strokeStyle = RED; x.lineWidth = 5; glow(RED, 10);
    const w = 130 * cl(blind * 1.4);
    rr(-65, -80, w, 36, 14); x.fill(); x.stroke();
    x.restore();
  }
  x.restore();
}
// a bag: open top; empty = dashed red; with a pad inside when filled
function bag(X, Y, a, c = RED) {
  if (a <= 0) return;
  const k = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(k, k);
  x.fillStyle = "rgba(26,15,54,0.95)"; x.strokeStyle = c; x.lineWidth = 8; glow(c, 14);
  x.beginPath(); x.moveTo(-90, -40); x.lineTo(90, -40); x.lineTo(74, 90); x.lineTo(-74, 90); x.closePath(); x.fill(); x.stroke();
  x.beginPath(); x.arc(0, -40, 46, Math.PI, 0); x.stroke();
  x.restore();
}
// a little clock face; h = hour hand angle in hours (12h)
function clock(X, Y, r, a, h, c = VIOLET) {
  if (a <= 0) return;
  const k = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(k, k);
  x.fillStyle = "rgba(26,15,54,0.95)"; x.strokeStyle = c; x.lineWidth = 8; glow(c, 14);
  x.beginPath(); x.arc(0, 0, r, 0, 6.28); x.fill(); x.stroke();
  x.shadowBlur = 0; x.lineCap = "round";
  const ha = (h / 12) * 6.28 - Math.PI / 2, ma = ((h % 1) * 6.28) - Math.PI / 2;
  x.lineWidth = 10; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(ha) * r * 0.5, Math.sin(ha) * r * 0.5); x.stroke();
  x.lineWidth = 7; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(ma) * r * 0.78, Math.sin(ma) * r * 0.78); x.stroke();
  x.restore();
}
// inventory items (drawn at the centre of a slot)
function heatpad(X, Y, a) {
  if (a <= 0) return;
  const k = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(k, k);
  x.fillStyle = mix("#1a0f36", ORANGE, 0.55); x.strokeStyle = ORANGE; x.lineWidth = 7; glow(ORANGE, 18);
  rr(-62, -30, 124, 80, 22); x.fill(); x.stroke();
  x.lineCap = "round"; x.lineWidth = 7;
  for (let i = -1; i <= 1; i++) { const ox = i * 34, ph = curT * 4 + i; x.beginPath(); x.moveTo(ox, -44); x.bezierCurveTo(ox + 12 * Math.sin(ph), -58, ox - 12 * Math.sin(ph), -72, ox, -86); x.stroke(); }
  x.restore();
}
function apple(X, Y, a) {
  if (a <= 0) return;
  const k = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(k, k);
  x.fillStyle = RED; glow(RED, 18);
  x.beginPath(); x.arc(-22, 6, 44, 0, 6.28); x.arc(22, 6, 44, 0, 6.28); x.fill();
  x.fillStyle = GREEN; glow(GREEN, 10); x.beginPath(); x.ellipse(18, -50, 24, 11, -0.5, 0, 6.28); x.fill();
  x.strokeStyle = "#8a5a3a"; x.lineWidth = 7; x.lineCap = "round"; x.beginPath(); x.moveTo(0, -30); x.lineTo(4, -54); x.stroke();
  x.restore();
}
function zz(X, Y, a) {
  if (a <= 0) return;
  moon(X - 14, Y + 6, 46, cl(a));
  x.save(); x.globalAlpha = cl(a); x.font = FONT(38); x.fillStyle = VIOLET; glow(VIOLET, 12); x.textAlign = "center";
  x.fillText("z", X + 40, Y - 26 - 6 * Math.sin(curT * 3)); x.font = FONT(28); x.fillText("z", X + 64, Y - 56 - 6 * Math.sin(curT * 3 + 1));
  x.restore();
}
function slot(X, Y, sz, a, c, fill) { cellAt(X, Y, sz, c, a, fill); }

function draw(t) {
  const { id, u, d } = sceneOf(t);
  curU = u; curT = t;
  x.setTransform(1, 0, 0, 1, 0, 0);
  sky(t);
  const cut = 1 - sm(-LEAD, 0.22 - LEAD, u);
  const z = 1 + 0.035 * cl(u / Math.max(1, d)) + 0.05 * cut * cut;
  x.save(); x.translate(CX, 900); x.scale(z, z); x.translate(-CX, -900);

  if (id === "s1") {
    // boss on the right with its HP bar BOSS: PERIOD; hero on the left; on "blind" a blindfold drops over the hero's eyes
    const Bo = on("s1", "boss", u, 0.25, 0.2), Bl = on("s1", "blind", u, 0.1, 0.25);
    boss(720, 900, 190, Math.max(sm(-0.1, 0.2, u), Bo), 0);
    tag("BOSS: PERIOD", 720, 640, RED, Math.max(sm(0.1, 0.35, u), Bo), 40);
    hero(290, 1040, 1.15, sm(-0.1, 0.2, u), GOLD, Bl);
    tag("BLIND?", 290, 850, RED, Bl, 42);
  }
  if (id === "s2") {
    // a week row of "?" cells (no tracker); on "nowhere" the boss bursts out on today with a shake, SURPRISE!;
    // on "pads" an empty bag with a red X, NO PADS; on "plan" NO PLAN
    const Nw = at("s2", "nowhere"), Pd = on("s2", "pads", u, 0.1, 0.25), Pl = on("s2", "plan", u, 0.1, 0.25);
    const rowA = sm(-0.1, 0.15, u);
    for (let i = 0; i < 7; i++) {
      cellAt(CX - 3 * 112 + i * 112, 640, 94, VIOLET, rowA);
      if (rowA > 0) { x.save(); x.globalAlpha = rowA * (i === 3 ? 1 - sm(Nw - 0.2, Nw, u) : 1); x.font = FONT(52); x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = DIM; x.fillText("?", CX - 3 * 112 + i * 112, 644); x.restore(); }
    }
    tag("NO TRACKER", CX, 540, VIOLET, on("s2", "tracker", u, 0.1, 0.25), 38);
    const pop = sm(Nw - 0.15, Nw + 0.25, u), shk = 10 * (1 - sm(Nw + 0.25, Nw + 1.0, u));
    drop(CX, 640, 22, pop);
    boss(CX - 80, 930, 150, pop, pop > 0 ? shk : 0);
    tag("SURPRISE!", CX - 80, 1130, RED, sm(Nw, Nw + 0.25, u) * (1 - sm(at("s2", "pads") - 0.3, at("s2", "pads"), u)), 44);
    bag(820, 980, Pd);
    cross(820, 1000, 0.75, sm(at("s2", "pads"), at("s2", "pads") + 0.4, u));
    tag("NO PADS", 820, 1130, RED, Pd, 38);
    tag("NO PLAN", CX - 80, 1130, RED, Pl, 44);
  }
  if (id === "s3") {
    // the hero's ENERGY bar drains from full to half, the hero droops; the clock runs to before noon: BEFORE LUNCH
    const Ha = at("s3", "half"), Lu = at("s3", "lunch");
    const v = lerp(1, 0.45, sm(0.1, Ha + 0.6, u));
    hero(330, 1010, 1.1, sm(-0.1, 0.15, u), GOLD, 0, 0, sm(0.2, Ha + 0.6, u));
    tag("ENERGY", 330, 650, GOLD, sm(-0.1, 0.15, u), 36);
    bar(330, 740, 360, sm(-0.1, 0.15, u), v);
    tag("HALF GONE", 330, 835, RED, on("s3", "half", u, 0.05, 0.3), 40);
    boss(800, 760, 110, sm(-0.1, 0.2, u));
    clock(790, 980, 100, sm(0.0, 0.3, u), lerp(9, 11.75, sm(0.1, Lu, u)), RED);
    tag("BEFORE LUNCH", 790, 1140, RED, on("s3", "lunch", u, 0.1, 0.25), 36);
  }
  if (id === "s4") {
    // a phone with the tracker: on "track" today gets a tick (+XP); on "boss coming" a small boss icon slides onto a cell
    // days ahead with a dashed gold outline; on "days ahead" a gold bracket from today to it: DAYS AHEAD
    const Tr = at("s4", "track"), Co = at("s4", "coming"), Da = on("s4", "ahead", u, 0.1, 0.3);
    phone(CX, 930, 820, 640, sm(-0.1, 0.15, u), GREEN);
    tag("LUNA", CX, 680, GREEN, sm(-0.1, 0.15, u), 34);
    for (let i = 0; i < 7; i++) cellAt(CX - 3 * 104 + i * 104, 880, 86, GREEN, sm(-0.1, 0.15, u), i === 1 ? sm(Tr, Tr + 0.3, u) : 0);
    check(CX - 2 * 104, 880, 0.42, sm(Tr + 0.05, Tr + 0.4, u));
    tag("+XP", CX - 2 * 104, 780 - 40 * sm(Tr, Tr + 0.8, u), GOLD, sm(Tr, Tr + 0.2, u) * (1 - sm(Co - 0.2, Co + 0.1, u)), 34);
    const sl = sm(Co - 0.25, Co + 0.35, u), bx = lerp(CX + 3 * 104 + 160, CX + 2 * 104, sl);
    if (sl > 0) {
      x.save(); x.globalAlpha = sl; x.setLineDash([14, 10]); x.strokeStyle = GOLD; x.lineWidth = 6; glow(GOLD, 14);
      rr(CX + 2 * 104 - 50, 830, 100, 100, 18); x.stroke(); x.restore();
    }
    boss(bx, 880, 36, sl);
    if (Da > 0) {
      x.save(); x.globalAlpha = Da; x.strokeStyle = GOLD; x.lineWidth = 8; x.lineCap = "round"; glow(GOLD, 14);
      const x0 = CX - 2 * 104, x1 = x0 + (4 * 104) * cl(Da * 1.2);
      x.beginPath(); x.moveTo(x0, 980); x.lineTo(x0, 1000); x.lineTo(x1, 1000); x.lineTo(x1, 980); x.stroke(); x.restore();
    }
    tag("DAYS AHEAD", CX, 1080, GOLD, Da, 42);
    tag("BOSS SOON", CX + 2 * 104, 780, RED, sm(Co + 0.1, Co + 0.35, u), 32);
  }
  if (id === "s5") {
    // INVENTORY: three slots fill on their words: heat pad, snacks (an apple), early night (moon + zz)
    const Hp = at("s5", "heat"), Sn = at("s5", "snacks"), Ni = at("s5", "night");
    const A = sm(-0.1, 0.15, u), SL = [CX - 260, CX, CX + 260];
    tag("INVENTORY", CX, 690, GOLD, A, 40);
    slot(SL[0], 900, 210, A, ORANGE, sm(Hp - 0.1, Hp + 0.2, u));
    slot(SL[1], 900, 210, A, RED, sm(Sn - 0.1, Sn + 0.2, u));
    slot(SL[2], 900, 210, A, VIOLET, sm(Ni - 0.2, Ni + 0.15, u));
    heatpad(SL[0], 915, sm(Hp - 0.1, Hp + 0.3, u));
    apple(SL[1], 905, sm(Sn - 0.1, Sn + 0.3, u));
    zz(SL[2], 905, sm(Ni - 0.25, Ni + 0.15, u));
    tag("HEAT", SL[0], 1060, ORANGE, sm(Hp - 0.05, Hp + 0.2, u), 34);
    tag("SNACKS", SL[1], 1060, RED, sm(Sn - 0.05, Sn + 0.2, u), 34);
    tag("SLEEP", SL[2], 1060, VIOLET, sm(Ni - 0.2, Ni + 0.1, u), 34);
  }
  if (id === "s6") {
    // the boss shows up; the hero stands with a green shield and a full ENERGY bar: READY; on "XP" +XP and the XP bar fills
    const Sh = at("s6", "shows"), Re = on("s6", "ready", u, 0.1, 0.25), Xp = at("s6", "xp");
    boss(760, 820, 150, sm(Sh - 0.3, Sh + 0.1, u), 0);
    hero(300, 900, 1.05, sm(-0.1, 0.15, u), GOLD, 0, Re);
    bar(300, 630, 340, sm(-0.1, 0.15, u), 0.95);
    tag("ENERGY", 300, 560, GREEN, sm(-0.1, 0.15, u), 32);
    tag("READY", 300, 1090, GREEN, Re, 44);
    const xa = sm(Xp - 0.15, Xp + 0.1, u);
    tag("+XP", 760 + 0, 1040 - 50 * sm(Xp, Xp + 0.8, u), GOLD, xa, 44);
    bar(CX, 1180, 700, sm(at("s6", "every") - 0.3, at("s6", "every"), u), lerp(0.3, 0.9, sm(Xp - 0.1, Xp + 0.6, u)), GOLD);
  }
  if (id === "s7") {
    // small boss and the hero side by side; the hero gets a LEVEL badge and stars
    const Be = at("s7", "better");
    boss(780, 1000, 90, sm(-0.1, 0.2, u));
    hero(300, 1010, 0.85, sm(-0.1, 0.2, u), GOLD, 0, 1);
    badge("LV+", 470, 900, sm(Be - 0.1, Be + 0.25, u), GOLD, 56);
    for (let j = 0; j < 3; j++) star(180 + j * 120, 1160, 26, sm(Be + j * 0.1, Be + j * 0.1 + 0.25, u));
  }
  x.restore();

  if (id === "s1") words(["NEVER FIGHT", "THE BOSS BLIND"], RED, 410, 0.0, 1, 140, Math.max(flash(u, at("s1", "never")), flash(u, at("s1", "blind"))));
  if (id === "s2") words(["OUT OF NOWHERE"], RED, 400, 0.0, 1, 130, flash(u, at("s2", "nowhere")) * 0.6);
  if (id === "s3") words(["HALF YOUR", "ENERGY"], RED, 410, 0.0, 1, 150, flash(u, at("s3", "half")) * 0.6);
  if (id === "s4") words(["SEE IT COMING"], GREEN, 440, 0.0, 1, 140, flash(u, at("s4", "coming")) * 0.6);
  if (id === "s5") words(["GEAR UP"], GOLD, 460, 0.0, 1, 150, flash(u, at("s5", "gear")) * 0.6);
  if (id === "s6") words(["YOU'RE READY"], GREEN, 440, 0.0, 1, 150, flash(u, at("s6", "ready")) * 0.6);
  if (id === "s7") {
    words(["SAME BOSS."], ORANGE, 520, 0.0, 1, 140, flash(u, at("s7", "boss")));
    words(["BETTER PLAYER."], GOLD, 720, at("s7", "better") - 0.05, 1, 140, flash(u, at("s7", "better")));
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
window.__hf.buildReady["luna-boss-fight"] = Promise.resolve().then(() => draw(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => draw(e.detail.time));
