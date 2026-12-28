// luna-water (Luna 14) - NIGHT SKY storybook style, helpers copied from luna-pack-trip.
// Story: bloated on period week -> NEVER stop drinking water -> puffy, skip water all day (full bottle, red cross)
// -> evening headache, feel worse -> keep sipping, bottle on the desk -> warm tea counts, nice on crampy days
// -> salty snacks can make bloating worse, go easy -> feeling puffy? keep sipping.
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
const STARS = (() => { const r = rng(14), a = []; for (let i = 0; i < 140; i++) a.push([r() * 1080, r() * 1920, 0.8 + r() * 2.4, r() * 6.28]); return a; })();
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
// water bottle centred at X,Y; level 0..1 of the body filled with water
function bottle(X, Y, c, a, level = 1, s = 1, t = 0) {
  if (a <= 0) return;
  const w = 190, h = 380;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s);
  // neck + cap
  x.fillStyle = "rgba(18,10,42,0.95)"; rr(-46, -h / 2 - 64, 92, 74, 16); x.fill(); x.lineWidth = 7; x.strokeStyle = c; glow(c, 12); x.stroke();
  x.fillStyle = c; rr(-58, -h / 2 - 104, 116, 46, 12); x.fill();
  // body
  x.fillStyle = "rgba(18,10,42,0.95)"; rr(-w / 2, -h / 2, w, h, 44); x.fill();
  // water, clipped to the body
  x.save(); rr(-w / 2, -h / 2, w, h, 44); x.clip();
  const top = h / 2 - h * cl(level), wav = 8 * Math.sin(t * 3);
  x.shadowBlur = 0; x.fillStyle = "rgba(143,184,255,0.55)";
  x.beginPath(); x.moveTo(-w / 2, top + wav);
  x.quadraticCurveTo(0, top - wav * 1.6, w / 2, top + wav); x.lineTo(w / 2, h / 2); x.lineTo(-w / 2, h / 2); x.closePath(); x.fill();
  x.restore();
  rr(-w / 2, -h / 2, w, h, 44); x.lineWidth = 8; x.strokeStyle = c; glow(c, 14); x.stroke();
  // shine
  x.shadowBlur = 0; x.strokeStyle = "rgba(255,255,255,0.35)"; x.lineWidth = 10; x.lineCap = "round";
  x.beginPath(); x.moveTo(-w / 2 + 34, -h / 2 + 60); x.lineTo(-w / 2 + 34, -h / 2 + 170); x.stroke();
  x.restore();
}
// a mug with steam
function mug(X, Y, c, a, s = 1, t = 0, steam = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s);
  x.lineWidth = 9; x.strokeStyle = c; glow(c, 14);
  x.beginPath(); x.arc(150, 10, 56, -1.2, 1.2); x.stroke();
  x.fillStyle = "rgba(18,10,42,0.95)"; rr(-150, -110, 300, 230, 40); x.fill(); x.stroke();
  x.shadowBlur = 0; x.fillStyle = "rgba(255,184,107,0.45)"; rr(-132, -92, 264, 40, 16); x.fill();
  if (steam > 0) {
    x.globalAlpha = cl(a) * cl(steam) * 0.85; x.strokeStyle = WHITE; x.lineWidth = 10; x.lineCap = "round"; glow(WHITE, 10);
    for (let i = -1; i <= 1; i++) {
      const sx = i * 70, ph = t * 2.2 + i;
      x.beginPath(); x.moveTo(sx, -130);
      x.bezierCurveTo(sx + 30 * Math.sin(ph), -180, sx - 30 * Math.sin(ph), -230, sx + 10 * Math.sin(ph + 1), -290); x.stroke();
    }
  }
  x.restore();
}
// a round head; pain 0..1 adds lightning around it and a frown
function head(X, Y, c, a, pain = 0, t = 0) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y);
  x.fillStyle = "rgba(18,10,42,0.95)"; x.beginPath(); x.arc(0, 0, 150, 0, 6.28); x.fill(); x.lineWidth = 8; x.strokeStyle = c; glow(c, 14); x.stroke();
  x.shadowBlur = 0; x.lineCap = "round"; x.lineWidth = 10;
  // eyes squeeze shut as pain grows
  for (const ex of [-52, 52]) { x.beginPath(); x.moveTo(ex - 22, -20 + 8 * pain); x.lineTo(ex + 22, -20 - 8 * pain * (ex < 0 ? -1 : 1) + 8 * pain); x.stroke(); }
  x.beginPath(); if (pain < 0.5) x.arc(0, 40, 46, 0.6, Math.PI - 0.6); else x.arc(0, 110, 46, Math.PI + 0.6, -0.6); x.stroke();
  if (pain > 0) {
    x.strokeStyle = GOLD; x.lineWidth = 12; glow(GOLD, 16); x.globalAlpha = cl(a) * cl(pain);
    for (const [bx, by, r] of [[-190, -120, -0.4], [190, -120, 0.4], [0, -215, 0]]) {
      const j = 4 * Math.sin(t * 30 + bx);
      x.save(); x.translate(bx + j, by); x.rotate(r);
      x.beginPath(); x.moveTo(-14, -40); x.lineTo(10, -8); x.lineTo(-10, 4); x.lineTo(14, 40); x.stroke(); x.restore();
    }
  }
  x.restore();
}
// a crisp packet
function snacks(X, Y, c, a, s = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s);
  x.fillStyle = "rgba(18,10,42,0.95)";
  x.beginPath(); x.moveTo(-150, -170); for (let i = 0; i <= 10; i++) x.lineTo(-150 + i * 30, -170 + (i % 2 ? -16 : 0));
  x.lineTo(170, 170); for (let i = 0; i <= 10; i++) x.lineTo(150 - i * 30, 170 + (i % 2 ? 16 : 0)); x.lineTo(-170, 170); x.closePath();
  x.fill(); x.lineWidth = 8; x.strokeStyle = c; glow(c, 14); x.stroke();
  x.shadowBlur = 0; x.font = FONT(64); x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = c; x.fillText("SALTY", 0, -20);
  x.fillStyle = WHITE; for (const [sx, sy] of [[-80, 70], [-20, 95], [50, 65], [95, 105], [-110, 115], [20, 130]]) { x.fillRect(sx, sy, 12, 12); }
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
    // a half-full bottle; BLOATED? at "bloated"; at "stop" it gets the red cross
    const Bl = on("s1", "bloated", u, 0.1, 0.3, 1, 0.5), St = on("s1", "stop", u, 0.05, 0.4, 1, 0.5);
    bottle(CX, 960, BLUE, sm(0, 0.3, u), 0.6, 0.85, t);
    tag("BLOATED?", CX, 680, GOLD, Bl, 50);
    cross(CX, 960, 110, St);
  }
  if (id === "s2") {
    // PUFFY tag, then the bottle stays full all day: time tags pass, the level never moves, red cross at "skip"
    const Pu = on("s2", "puffy", u, 0.1, 0.3, 1, 0.5), Sk = on("s2", "skip", u, 0.05, 0.4, 1, 0.5), Da = on("s2", "day", u, 0.05, 0.3, 1, 0.5);
    bottle(CX, 960, RED, 1, 1, 0.85, t);
    tag("PUFFY", CX - 250, 700, GOLD, Pu, 46);
    tag("FULL. UNTOUCHED.", CX, 1190, RED, Da, 44);
    cross(CX + 250, 720, 60, Sk);
  }
  if (id === "s3") {
    // evening: the moon rises, a head with a headache
    const Ev = on("s3", "evening", u, 0.1, 0.4, 1, 0.5), He = on("s3", "headache", u, 0.1, 0.4, 1, 0.5), Wo = on("s3", "worse", u, 0.05, 0.3, 1, 0.5);
    moon(820, lerp(820, 640, Ev), 70, Ev);
    head(CX, 980, RED, sm(0, 0.3, u), He, t);
    tag("HEADACHE", CX, 1190, RED, He, 46);
    tag("EVEN WORSE", CX - 200, 700, GOLD, Wo, 42);
  }
  if (id === "s4") {
    // sip by sip through the day: the level drops in steps, drops fly up; ON YOUR DESK at "desk"
    const Si = on("s4", "sipping", u, 0.1, 0.3, 1, 0.5), De = on("s4", "desk", u, 0.1, 0.3, 1, 0.5);
    const tEnd = Math.max(at("s4", "bottle") , 0.8);
    const lv = 1 - 0.55 * sm(at("s4", "sipping"), tEnd, u);
    bottle(CX, 940 - 20 * De, GREEN, 1, lv, 0.85, t);
    const times = ["9AM", "12PM", "3PM", "6PM"];
    times.forEach((tm, i) => { const k = cl(Si * 4 * sm(at("s4", "sipping"), tEnd, u) - i + 0.3); tag(tm, i < 2 ? CX - 280 : CX + 280, 760 + (i % 2) * 180, GREEN, k, 40); });
    // desk under the bottle
    x.save(); x.globalAlpha = De; x.strokeStyle = ORANGE; x.lineWidth = 12; x.lineCap = "round"; glow(ORANGE, 14);
    x.beginPath(); x.moveTo(CX - 300, 1125); x.lineTo(CX + 300, 1125); x.moveTo(CX - 250, 1125); x.lineTo(CX - 250, 1210); x.moveTo(CX + 250, 1125); x.lineTo(CX + 250, 1210); x.stroke(); x.restore();
    tag("ON YOUR DESK", CX, 680, ORANGE, De, 44);
  }
  if (id === "s5") {
    // a mug of warm tea, steam; TEA COUNTS at "counts", check at "nice"
    const Co = on("s5", "counts", u, 0.1, 0.3, 1, 0.5), Ni = on("s5", "nice", u, 0.1, 0.3, 1, 0.5), Cr = on("s5", "crampy", u, 0.1, 0.3, 1, 0.5);
    mug(CX - 20, 1000, ORANGE, sm(0, 0.3, u), 0.95, t, sm(0.2, 0.6, u));
    tag("WARM TEA COUNTS", CX, 690, ORANGE, Co, 44);
    check(CX + 260, 880, 0.45, Ni, GREEN);
    tag("CRAMPY DAY", CX, 1190, VIOLET, Cr, 42);
  }
  if (id === "s6") {
    // a salty packet; BLOATING tag shakes; GO EASY at "easy" and the packet shrinks away
    const Sa = on("s6", "salty", u, 0.1, 0.3, 1, 0.5), Bl = on("s6", "bloating", u, 0.1, 0.3, 1, 0.5), Ea = on("s6", "easy", u, 0.1, 0.5, 1, 0.5);
    snacks(CX, 960, ORANGE, Sa, 1 - 0.3 * Ea);
    const shk = Bl * 5 * Math.sin(u * 36) * (1 - Ea);
    tag("MORE BLOATING", CX + shk, 690, RED, Bl, 44);
    tag("GO EASY", CX, 1190, GREEN, Ea, 48);
  }
  if (id === "s7") {
    const Ke = on("s7", "keep", u, 0.05, 0.3, 1, 0.5);
    bottle(CX, 1110, GREEN, 1, 0.75 - 0.15 * sm(at("s7", "keep"), at("s7", "keep") + 1.0, u), 0.55, t);
    check(CX + 200, 1060, 0.4, sm(0, 0.3, u - at("s7", "sipping")), GREEN);
    drop(CX - 170, 1060, 1.2, BLUE, Ke);
  }
  x.restore();

  if (id === "s1") words(["NEVER STOP", "DRINKING WATER"], RED, 380, 0.0, 1, 140, Math.max(flash(u, 0.05), flash(u, at("s1", "never", 1, 0.5))));
  if (id === "s2") words(["SKIPPING", "WATER"], RED, 380, 0.0, 1, 150, flash(u, at("s2", "skip")) * 0.6);
  if (id === "s3") words(["BY EVENING..."], RED, 400, 0.0, 1, 140, flash(u, at("s3", "headache")) * 0.6);
  if (id === "s4") words(["KEEP", "SIPPING"], GREEN, 380, 0.0, 1, 150, flash(u, at("s4", "sipping")) * 0.6);
  if (id === "s5") words(["TEA COUNTS", "TOO"], GREEN, 380, 0.0, 1, 140, flash(u, at("s5", "tea")) * 0.6);
  if (id === "s6") words(["EASY ON", "THE SALT"], GREEN, 380, 0.0, 1, 140, flash(u, at("s6", "easy")) * 0.6);
  if (id === "s7") {
    words(["FEELING PUFFY?"], ORANGE, 560, 0.0, 1, 120, flash(u, 0.05));
    words(["KEEP", "SIPPING."], ORANGE, 790, at("s7", "keep") - 0.05, 1, 130, flash(u, at("s7", "sipping")));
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
window.__hf.buildReady["luna-water"] = Promise.resolve().then(() => draw(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => draw(e.detail.time));
