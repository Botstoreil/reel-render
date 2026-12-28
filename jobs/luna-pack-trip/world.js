// luna-pack-trip (Luna 13) - NIGHT SKY storybook style, helpers copied from luna-one-bad-day.
// Story: about to close the bag -> NEVER before checking the period date -> beach-only packing -> day two it starts,
// nothing with you -> check the tracker: trip overlaps the period window -> pack pads/cup, spare underwear, something
// warm -> travel and stress can shift it, pack for a few days early -> check the date, then pack the bag.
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
const STARS = (() => { const r = rng(13), a = []; for (let i = 0; i < 140; i++) a.push([r() * 1080, r() * 1920, 0.8 + r() * 2.4, r() * 6.28]); return a; })();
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
function drop(X, Y, s, c, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s); x.fillStyle = c; glow(c, 14);
  x.beginPath(); x.moveTo(0, -26); x.quadraticCurveTo(24, 6, 0, 24); x.quadraticCurveTo(-24, 6, 0, -26); x.fill(); x.restore();
}
function moon(X, Y, r, a = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(X, Y);
  x.fillStyle = "#f4ecff"; glow("#f4ecff", 30); x.beginPath(); x.arc(0, 0, r, 0, 6.28); x.fill();
  x.shadowBlur = 0; x.fillStyle = "#22124a"; x.beginPath(); x.arc(r * 0.42, -r * 0.27, r * 0.86, 0, 6.28); x.fill();
  x.restore();
}

// ---- props for this reel ----
// suitcase: body centred at X,Y; lid hinged on the body's top-left edge, open 0..1
function suitcase(X, Y, c, a, open = 0, s = 1) {
  if (a <= 0) return;
  const w = 460, h = 300;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s);
  // lid (drawn first, behind)
  x.save(); x.translate(-w / 2, -h / 2); x.rotate(-0.75 * cl(open));
  x.fillStyle = "rgba(18,10,42,0.95)"; rr(0, -56, w, 56, 20); x.fill(); x.lineWidth = 8; x.strokeStyle = c; glow(c, 14); x.stroke();
  x.beginPath(); x.lineWidth = 12; x.lineCap = "round"; x.moveTo(w / 2 - 60, -56); x.quadraticCurveTo(w / 2, -120, w / 2 + 60, -56); x.stroke();
  x.restore();
  // body
  x.fillStyle = "rgba(18,10,42,0.95)"; rr(-w / 2, -h / 2, w, h, 26); x.fill(); x.lineWidth = 8; x.strokeStyle = c; glow(c, 14); x.stroke();
  x.shadowBlur = 0; x.strokeStyle = mix(c, "#120a2a", 0.5); x.lineWidth = 5;
  x.beginPath(); x.moveTo(-w / 2 + 70, -h / 2 + 20); x.lineTo(-w / 2 + 70, h / 2 - 20); x.moveTo(w / 2 - 70, -h / 2 + 20); x.lineTo(w / 2 - 70, h / 2 - 20); x.stroke();
  x.restore();
}
// a row of N day cells
const STEP = 122, CW = 104;
const DX = (i, n = 7) => CX - ((n - 1) / 2) * STEP + i * STEP;
function cell(i, Y, c, a, hi = 0, n = 7) {
  if (a <= 0) return;
  const X = DX(i, n);
  x.save(); x.globalAlpha = cl(a);
  x.fillStyle = hi > 0 ? mix("#1a0f36", c, 0.3 * cl(hi)) : "rgba(18,10,42,0.88)"; rr(X - CW / 2, Y - CW / 2, CW, CW, 18); x.fill();
  x.lineWidth = 4 + 4 * cl(hi); x.strokeStyle = hi > 0 ? c : DIM; glow(c, 6 + 18 * cl(hi)); x.stroke();
  x.restore();
}
function dayNum(i, Y, txt, c, a, n = 7) { if (a <= 0) return; x.save(); x.globalAlpha = cl(a) * 0.9; x.font = FONT(38); x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = c; x.fillText(txt, DX(i, n), Y + 2); x.restore(); }
// a band over day cells i0..i1 (inclusive)
function band(i0, i1, Y, c, a, pad = 16) {
  if (a <= 0) return;
  const L = DX(i0) - CW / 2 - pad, R = DX(i1) + CW / 2 + pad;
  x.save(); x.globalAlpha = 0.2 * cl(a); x.fillStyle = c; glow(c, 24); rr(L, Y - CW / 2 - pad, R - L, CW + 2 * pad, 26); x.fill();
  x.globalAlpha = cl(a); x.strokeStyle = c; x.lineWidth = 7; x.stroke(); x.restore();
}
// a bracket above cells i0..i1
function bracket(i0, i1, Y, c, a) {
  if (a <= 0) return;
  const L = DX(i0) - CW / 2, R = DX(i1) + CW / 2, Rk = lerp(L, R, cl(a));
  x.save(); x.strokeStyle = c; x.lineWidth = 9; x.lineCap = "round"; glow(c, 14);
  x.beginPath(); x.moveTo(L, Y + 26); x.lineTo(L, Y); x.lineTo(Rk, Y); if (a >= 1) x.lineTo(R, Y + 26); x.stroke(); x.restore();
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
    // the lid starts closing; NEVER stops it with a red cross; a calendar drop with "?" appears at "check"
    const Cl = on("s1", "close", u, 0.1, 0.5, 1, 0.5), Ne = on("s1", "never", u, 0.05, 0.4, 1, 0.5), Ch = on("s1", "check", u, 0.1, 0.3, 1, 0.5);
    const open = 1 - 0.55 * Cl;
    suitcase(CX, 960, VIOLET, sm(0, 0.3, u), open, 0.8);
    cross(CX, 960, 80, Ne);
    tag("PERIOD DUE?", CX + 40, 1165, GOLD, Ch, 48);
    drop(CX - 190, 1165, 1.1, RED, Ch);
  }
  if (id === "s2") {
    // beach-only items drop into the open bag
    const Pa = on("s2", "pack", u, 0.1, 0.3, 1, 0.5), Be = on("s2", "beach", u, 0.05, 0.3, 1, 0.5), El = on("s2", "else", u, 0.05, 0.3, 1, 0.5);
    suitcase(CX, 980, RED, 1, 1, 0.85);
    const item = (txt, k, Y) => tag(txt, CX, lerp(Y - 140, Y, back(0, 1, cl(k))), BLUE, k, 44);
    item("SWIMSUIT", Pa, 900); item("SUNSCREEN", Be, 980); item("FLIP-FLOPS", sm(0, 0.3, u - at("s2", "and")), 1060);
    tag("NOTHING ELSE", CX, 1180, RED, El, 46);
  }
  if (id === "s3") {
    // trip days 1..5; day 2 turns red with a drop; the bag has nothing for it
    const St = on("s3", "starts", u, 0.1, 0.3, 1, 0.5), No = on("s3", "nothing", u, 0.05, 0.3, 1, 0.5);
    tag("TRIP", DX(0, 5) + 20, 590, BLUE, sm(0, 0.3, u), 38);
    for (let i = 0; i < 5; i++) { cell(i, 680, i === 1 ? RED : BLUE, sm(0, 0.3, u), i === 1 ? St : 0, 5); dayNum(i, 680, `${i + 1}`, i === 1 ? RED : BLUE, sm(0, 0.3, u) * (1 - (i === 1 ? St : 0)), 5); }
    drop(DX(1, 5), 680, 1.3, RED, St);
    suitcase(CX, 1040, RED, sm(0.2, 0.5, u), 1, 0.6);
    const shk = No * 6 * Math.sin(u * 40) * (1 - sm(0, 0.6, u - at("s3", "nothing")));
    x.save(); x.globalAlpha = No; x.font = FONT(110); x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = RED; glow(RED, 18); x.fillText("?", CX + shk, 1050); x.restore();
  }
  if (id === "s4") {
    // a week: the period window (red band) and the trip (blue bracket) overlap
    const Tr = on("s4", "tracker", u, 0.1, 0.3, 1, 0.5), Fa = on("s4", "fall", u, 0.1, 0.4, 1, 0.5), Wi = on("s4", "window", u, 0.05, 0.3, 1, 0.5);
    for (let i = 0; i < 7; i++) { cell(i, 900, VIOLET, cl(sm(0, 0.4, u) * 7 - i * 0.6)); dayNum(i, 900, `${i + 1}`, VIOLET, cl(sm(0, 0.4, u) * 7 - i * 0.6) * 0.7); }
    band(3, 5, 900, RED, Tr);
    tag("PERIOD WINDOW", DX(4), 1050, RED, Tr, 40);
    bracket(1, 5, 790, BLUE, Fa); tag("TRIP", DX(3), 735, BLUE, Fa, 40);
    check(DX(4), 900, 0.45, Wi, GOLD);
  }
  if (id === "s5") {
    // the right things go into the bag, each with a check
    const Pd = on("s5", "pads", u, 0.1, 0.3, 1, 0.5), Sp = on("s5", "spare", u, 0.1, 0.3, 1, 0.5), Wa = on("s5", "warm", u, 0.1, 0.3, 1, 0.5);
    suitcase(CX, 980, GREEN, 1, 1, 0.85);
    const item = (txt, k, Y) => { tag(txt, CX + 30, lerp(Y - 140, Y, back(0, 1, cl(k))), GREEN, k, 42); check(CX - 240, Y, 0.3, k); };
    item("PADS OR CUP", Pd, 900); item("SPARE UNDERWEAR", Sp, 980); item("SOMETHING WARM", Wa, 1060);
  }
  if (id === "s6") {
    // stress nudges the window earlier; the green pack-early band covers a few days before it
    const Sh = on("s6", "shift", u, 0.1, 0.6, 1, 0.5), Ea = on("s6", "early", u, 0.1, 0.4, 1, 0.5), St = on("s6", "stress", u, 0.1, 0.3, 1, 0.5);
    for (let i = 0; i < 7; i++) { cell(i, 900, VIOLET, 1); dayNum(i, 900, `${i + 1}`, VIOLET, 0.7); }
    const off = 1.0 * Sh; // window slides left by exactly one day
    const L = DX(3) - off * STEP - CW / 2 - 16, R = DX(5) - off * STEP + CW / 2 + 16;
    x.save(); x.globalAlpha = 0.2; x.fillStyle = RED; glow(RED, 24); rr(L, 900 - CW / 2 - 16, R - L, CW + 32, 26); x.fill(); x.globalAlpha = 1; x.strokeStyle = RED; x.lineWidth = 7; x.stroke(); x.restore();
    const shk = St * 5 * Math.sin(u * 36) * (1 - Sh);
    tag("TRAVEL + STRESS", CX + shk, 740, RED, St, 42);
    band(0, 5, 900, GREEN, Ea, 30);
    tag("PACK EARLY", CX, 1080, GREEN, Ea, 48);
  }
  if (id === "s7") {
    const Pa = on("s7", "pack", u, 0.05, 0.3, 1, 0.5);
    suitcase(CX, 1110, GREEN, 1, 0.25 * (1 - Pa), 0.6);
    check(CX + 210, 1080, 0.4, sm(0, 0.3, u - at("s7", "bag")), GREEN);
  }
  x.restore();

  if (id === "s1") words(["NEVER PACK", "WITHOUT CHECKING"], RED, 380, 0.0, 1, 140, Math.max(flash(u, 0.05), flash(u, at("s1", "never", 1, 0.5))));
  if (id === "s2") words(["BEACH ONLY"], RED, 400, 0.0, 1, 150, flash(u, at("s2", "beach")) * 0.6);
  if (id === "s3") words(["DAY TWO.", "NOTHING PACKED."], RED, 380, 0.0, 1, 140, flash(u, at("s3", "starts")) * 0.6);
  if (id === "s4") words(["CHECK YOUR", "TRACKER"], GREEN, 380, 0.0, 1, 140, flash(u, at("s4", "tracker")) * 0.6);
  if (id === "s5") words(["PACK FOR IT"], GREEN, 400, 0.0, 1, 150, flash(u, at("s5", "pads")) * 0.6);
  if (id === "s6") words(["IT CAN", "COME EARLY"], GREEN, 380, 0.0, 1, 140, flash(u, at("s6", "early")) * 0.6);
  if (id === "s7") {
    words(["CHECK THE DATE."], ORANGE, 560, 0.0, 1, 120, flash(u, 0.05));
    words(["THEN PACK", "THE BAG."], ORANGE, 790, at("s7", "then") - 0.05, 1, 130, flash(u, at("s7", "bag")));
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
window.__hf.buildReady["luna-pack-trip"] = Promise.resolve().then(() => draw(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => draw(e.detail.time));
