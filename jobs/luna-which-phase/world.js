// luna-which-phase (Luna 17) - NIGHT SKY storybook style, helpers copied from luna-three-things.
// Story: which phase today? never just guess, a quick map -> most know only period / not period ->
// every mood change feels random -> map: 1 period, 2 the days after (energy often climbs) ->
// 3 the middle, 4 the days before (many feel slower) -> track a few cycles, YOU ARE HERE -> tell us below.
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
const IN = (u) => Math.max(sm(-0.05, 0.2, u), 0); // scene props visible from the cut

const RED = "#ff6f8a", GREEN = "#7ef0b0", VIOLET = "#c8a8ff", ORANGE = "#ffb86b", WHITE = "#ffffff", GOLD = "#ffe08a", DIM = "#6b5a99", BLUE = "#8fb8ff";
const CX = 510;
const cv = document.getElementById("world");
const x = cv.getContext("2d");
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const STARS = (() => { const r = rng(17), a = []; for (let i = 0; i < 140; i++) a.push([r() * 1080, r() * 1920, 0.8 + r() * 2.4, r() * 6.28]); return a; })();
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
function moon(X, Y, r, a = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(X, Y);
  x.fillStyle = "#f4ecff"; glow("#f4ecff", 30); x.beginPath(); x.arc(0, 0, r, 0, 6.28); x.fill();
  x.shadowBlur = 0; x.fillStyle = "#22124a"; x.beginPath(); x.arc(r * 0.42, -r * 0.27, r * 0.86, 0, 6.28); x.fill();
  x.restore();
}
function bigText(txt, X, Y, px, c, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.font = FONT(px); x.textAlign = "center"; x.textBaseline = "middle";
  x.lineWidth = px * 0.14; x.strokeStyle = "#120a2a"; x.lineJoin = "round"; x.strokeText(txt, X, Y);
  x.fillStyle = c; glow(c, 18); x.fillText(txt, X, Y); x.restore();
}

// ---- props for this reel ----
// the cycle wheel: 4 phases as arcs of one ring (shares are a rough picture, not a medical chart)
const WX = CX, WY = 880, WR = 220;
const PH = [
  { key: "PERIOD", c: RED, a0: 0.0, a1: 0.18, lx: 700, ly: 600 },
  { key: "AFTER", c: GREEN, a0: 0.18, a1: 0.5, lx: 830, ly: 1060 },
  { key: "MIDDLE", c: GOLD, a0: 0.5, a1: 0.64, lx: 330, ly: 1150 },
  { key: "BEFORE", c: VIOLET, a0: 0.64, a1: 1.0, lx: 200, ly: 720 },
];
const ang = (f) => -Math.PI / 2 + f * Math.PI * 2;
// k[i] = how lit phase i is (0..1); base = how visible the dim ring is
function wheel(k, base, s = 1) {
  if (base <= 0 && k.every((v) => v <= 0)) return;
  x.save(); x.translate(WX, WY); x.scale(s, s); x.lineCap = "butt";
  x.globalAlpha = cl(base); x.lineWidth = 74; x.strokeStyle = "rgba(107,90,153,0.45)";
  x.beginPath(); x.arc(0, 0, WR, 0, 6.29); x.stroke();
  PH.forEach((p, i) => {
    const v = cl(k[i] || 0); if (v <= 0) return;
    const a0 = ang(p.a0) + 0.03, a1 = ang(p.a1) - 0.03;
    x.globalAlpha = 1; x.lineWidth = 74; x.strokeStyle = p.c; glow(p.c, 22);
    x.beginPath(); x.arc(0, 0, WR, a0, lerp(a0, a1, v)); x.stroke(); x.shadowBlur = 0;
  });
  x.restore();
}
function label(i, a, s = 1) {
  const p = PH[i];
  tag(`${i + 1} ${p.key}`, WX + (p.lx - WX) * s, WY + (p.ly - WY) * s, p.c, a, 48);
}
// a moon marker riding the ring at cycle fraction f
function marker(f, a, s = 1) {
  if (a <= 0) return;
  const A = ang(f);
  moon(WX + Math.cos(A) * WR * s, WY + Math.sin(A) * WR * s, 46 * s, a);
}
// an arrow, up (dir=1) or down (dir=-1)
function arrow(X, Y, dir, c, a, s = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s * dir); x.fillStyle = c; glow(c, 18);
  x.beginPath(); x.moveTo(0, 80); x.lineTo(0, 80); x.lineTo(-26, 80); x.lineTo(-26, 0); x.lineTo(-60, 0); x.lineTo(0, -70); x.lineTo(60, 0); x.lineTo(26, 0); x.lineTo(26, 80); x.closePath(); x.fill();
  x.restore();
}
// face: mood -1 (down) .. 1 (up)
function face(X, Y, c, a, s = 1, mood = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s); x.lineCap = "round"; x.lineWidth = 8; x.strokeStyle = c; glow(c, 12);
  x.fillStyle = "rgba(18,10,42,0.9)"; x.beginPath(); x.arc(0, 0, 52, 0, 6.28); x.fill(); x.stroke();
  x.beginPath();
  if (mood > 0.3) x.arc(0, 4, 24, 0.3, Math.PI - 0.3);
  else if (mood < -0.3) x.arc(0, 36, 22, Math.PI + 0.4, -0.4);
  else { x.moveTo(-20, 20); x.lineTo(20, 20); }
  x.stroke();
  x.fillStyle = c; x.beginPath(); x.arc(-16, -12, 6, 0, 6.28); x.arc(16, -12, 6, 0, 6.28); x.fill();
  x.restore();
}
// a big pill card
function pill(txt, X, Y, c, a, w = 640) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); const s = 0.7 + 0.3 * back(0, 1, cl(a)); x.translate(X, Y); x.scale(s, s);
  x.fillStyle = "rgba(18,10,42,0.95)"; rr(-w / 2, -75, w, 150, 75); x.fill(); x.lineWidth = 9; x.strokeStyle = c; glow(c, 18); x.stroke();
  x.shadowBlur = 0; x.fillStyle = c; x.font = FONT(78); x.textAlign = "center"; x.textBaseline = "middle"; glow(c, 12); x.fillText(txt, 0, 4);
  x.restore();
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
    // dim wheel with a big ? in the middle; red cross at "never"; at "map" the 4 phases sweep in
    const Ne = on("s1", "never", u, 0.05, 0.4, 1, 0.5), Ma = on("s1", "quick", u, 0.05, 0.6, 1, 0.5);
    wheel([Ma, sm(0.15, 0.6, Ma), sm(0.3, 0.75, Ma), sm(0.45, 1, Ma)], IN(u), 0.95);
    const wob = (1 - Ne) * 8 * Math.sin(u * 9);
    bigText("?", WX + wob, WY + 10, 230, GOLD, IN(u) * (1 - Ma));
    cross(WX, WY, 100, Ne * (1 - Ma));
    tag("MAP", WX, WY, GREEN, sm(0.6, 1, Ma), 56);
  }
  if (id === "s2") {
    // only two states: PERIOD / NOT PERIOD
    const Pe = on("s2", "period", u, 0.1, 0.3, 1, 0.5), No = on("s2", "not", u, 0.1, 0.3, 1, 0.5), Tw = on("s2", "two", u, 0.1, 0.3, 1, 0.5);
    bigText("2", CX, 700, 200, GOLD, Tw * (1 - Pe));
    pill("PERIOD", CX, 790, RED, Pe);
    pill("NOT PERIOD", CX, 1000, DIM, No, 720);
  }
  if (id === "s3") {
    // mood faces popping all over, no order; RANDOM? at "random"
    const pts = [[260, 720, 1], [760, 760, -1], [420, 980, 0], [730, 1020, 1], [200, 940, -1], [560, 820, -1]];
    pts.forEach(([X, Y, m], i) => {
      const k = sm(0.05 + i * 0.22, 0.25 + i * 0.22, u);
      const jit = 6 * Math.sin(u * 23 + i * 2);
      face(X + jit, Y, m > 0 ? GREEN : m < 0 ? RED : GOLD, k, 0.8 + 0.25 * back(0, 1, k), m);
    });
    tag("RANDOM?", CX, 1150, RED, on("s3", "random", u, 0.05, 0.3, 1, 0.5), 54);
  }
  if (id === "s4") {
    // 1 PERIOD lights, then 2 AFTER, then an up arrow ENERGY at "climbs"
    const Pe = on("s4", "period", u, 0.1, 0.35, 1, 0.5), Af = on("s4", "after", u, 0.3, 0.4, 1, 0.5), Cl = on("s4", "energy", u, 0.1, 0.4, 1, 0.5);
    wheel([Math.max(Pe, 0), Af, 0, 0], IN(u));
    label(0, Pe); label(1, Af);
    marker(lerp(0.09, 0.34, sm(at("s4", "then") - 0.1, at("s4", "after") + 0.2, u)), Pe);
    arrow(WX, WY - 10 - 25 * Cl, 1, GREEN, Cl, 0.9 + 0.1 * Math.sin(u * 6));
    tag("ENERGY", WX, WY + 120, GREEN, on("s4", "climbs", u, 0.1, 0.3, 1, 0.5), 38);
  }
  if (id === "s5") {
    // 3 MIDDLE, then 4 BEFORE, then a down arrow SLOWER
    const Mi = on("s5", "middle", u, 0.1, 0.35, 1, 0.5), Be = on("s5", "before", u, 0.2, 0.4, 1, 0.5), Sl = on("s5", "feel", u, 0.1, 0.4, 1, 0.5);
    wheel([1, 1, Mi, Be], IN(u));
    label(0, IN(u) * 0.7); label(1, IN(u) * 0.7); label(2, Mi); label(3, Be);
    marker(lerp(lerp(0.34, 0.57, Mi), 0.82, sm(at("s5", "and") - 0.1, at("s5", "before") + 0.3, u)), IN(u));
    arrow(WX, WY - 30 + 25 * Sl, -1, VIOLET, Sl, 0.9);
    tag("SLOWER", WX, WY + 120, VIOLET, on("s5", "slower", u, 0.1, 0.3, 1, 0.5), 38);
  }
  if (id === "s6") {
    // the moon goes round the full wheel a couple of times ("a few cycles"), then stops: YOU ARE HERE
    const Wh = on("s6", "where", u, 0.15, 0.3, 1, 0.5);
    const tEnd = at("s6", "know") + 0.1;
    const f = (cl(u / tEnd) * 2.15) % 1; // ends a bit into AFTER
    wheel([1, 1, 1, 1], IN(u));
    PH.forEach((_, i) => label(i, IN(u) * 0.6));
    marker(f, IN(u), 1 + 0.25 * Wh);
    // count of tracked cycles
    const n = Math.min(3, 1 + Math.floor(cl(u / tEnd) * 2.15));
    tag(`CYCLE ${n}`, WX, WY, GOLD, IN(u) * (1 - on("s6", "know", u, 0.25, 0.0, 1, 0.5)), 46);
    tag("YOU ARE HERE", WX, WY, GREEN, Wh, 46);
  }
  if (id === "s7") {
    wheel([1, 1, 1, 1], IN(u), 0.55);
    const Te = on("s7", "tell", u, 0.05, 0.3, 1, 0.5);
    tag("TELL US BELOW", CX, 1130, GREEN, Te, 48);
  }
  x.restore();

  if (id === "s1") words(["WHICH PHASE", "ARE YOU IN?"], RED, 380, 0.0, 1, 140, Math.max(flash(u, 0.05), flash(u, at("s1", "never", 1, 0.5))));
  if (id === "s2") words(["PERIOD", "OR NOT?"], RED, 380, 0.0, 1, 140, flash(u, at("s2", "not")) * 0.6);
  if (id === "s3") words(["EVERY MOOD", "FEELS RANDOM"], RED, 380, 0.0, 1, 140, flash(u, at("s3", "random")) * 0.6);
  if (id === "s4") words(["1. PERIOD", "2. AFTER"], GREEN, 380, 0.0, 1, 150, flash(u, at("s4", "after")) * 0.6);
  if (id === "s5") words(["3. MIDDLE", "4. BEFORE"], GREEN, 380, 0.0, 1, 150, flash(u, at("s5", "before")) * 0.6);
  if (id === "s6") words(["TRACK A", "FEW CYCLES"], GOLD, 380, 0.0, 1, 150, flash(u, at("s6", "where")) * 0.6);
  if (id === "s7") {
    words(["WHICH PHASE"], ORANGE, 400, 0.0, 1, 130, flash(u, 0.05));
    words(["ARE YOU IN?"], ORANGE, 560, at("s7", "are") - 0.05, 1, 130, flash(u, at("s7", "in")));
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
window.__hf.buildReady["luna-which-phase"] = Promise.resolve().then(() => draw(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => draw(e.detail.time));
