// luna-water (Luna 14) - NIGHT SKY storybook style, helpers copied from luna-pack-trip.
// Story: bloated on period week -> NEVER stop drinking water -> puffy, the glass is pushed away all day ->
// evening headache, worse -> keep sipping, a bottle on the desk drains through the day -> warm tea counts too ->
// salty snacks can make bloating feel worse, go easy -> feeling puffy? keep sipping.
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
// water bottle centred at X,Y; level 0..1 of water inside
function bottle(X, Y, c, a, level = 1, s = 1) {
  if (a <= 0) return;
  const w = 170, h = 380;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s);
  // water
  const lv = cl(level), top = h / 2 - (h - 30) * lv;
  if (lv > 0.01) {
    x.save(); rr(-w / 2 + 10, -h / 2 + 10, w - 20, h - 20, 30); x.clip();
    x.fillStyle = mix(BLUE, "#120a2a", 0.35); x.globalAlpha = cl(a) * 0.9;
    x.beginPath(); x.moveTo(-w / 2, h / 2);
    for (let i = 0; i <= 10; i++) { const px = -w / 2 + (w * i) / 10; x.lineTo(px, top + 5 * Math.sin(i * 0.9 + curU * 5)); }
    x.lineTo(w / 2, h / 2); x.closePath(); x.fill(); x.restore();
  }
  // body + cap
  x.fillStyle = "rgba(18,10,42,0.35)"; rr(-w / 2, -h / 2, w, h, 40);
  x.lineWidth = 9; x.strokeStyle = c; glow(c, 16); x.stroke();
  x.fillStyle = "rgba(18,10,42,0.95)"; rr(-46, -h / 2 - 62, 92, 62, 14); x.fill(); x.stroke();
  x.restore();
}
// glass centred at X,Y; level 0..1
function glass(X, Y, c, a, level = 1, s = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s);
  const pathG = () => { x.beginPath(); x.moveTo(-80, -110); x.lineTo(80, -110); x.lineTo(62, 110); x.lineTo(-62, 110); x.closePath(); };
  if (level > 0.01) { x.save(); pathG(); x.clip(); x.fillStyle = mix(BLUE, "#120a2a", 0.35); x.fillRect(-90, 110 - 210 * cl(level), 180, 220); x.restore(); }
  pathG(); x.lineWidth = 9; x.strokeStyle = c; glow(c, 14); x.stroke();
  x.restore();
}
// mug with steam
function mug(X, Y, c, a, s = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s); x.lineCap = "round";
  x.fillStyle = "rgba(18,10,42,0.95)"; rr(-110, -100, 220, 210, 34); x.fill();
  x.lineWidth = 9; x.strokeStyle = c; glow(c, 16); x.stroke();
  x.beginPath(); x.arc(130, 5, 48, -1.3, 1.3); x.stroke();
  x.strokeStyle = WHITE; x.lineWidth = 8; glow(WHITE, 10);
  for (let i = -1; i <= 1; i++) {
    const ph = curU * 3 + i * 1.7; x.globalAlpha = cl(a) * (0.5 + 0.3 * Math.sin(ph));
    x.beginPath(); x.moveTo(i * 55, -125);
    for (let k = 1; k <= 8; k++) x.lineTo(i * 55 + 14 * Math.sin(ph + k * 0.8), -125 - k * 16);
    x.stroke();
  }
  x.restore();
}
// salt shaker, grains falling when pour > 0
function shaker(X, Y, c, a, pour = 0, s = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s);
  x.save(); x.rotate(Math.PI * 0.85 * cl(pour));
  x.fillStyle = "rgba(18,10,42,0.95)"; rr(-70, -90, 140, 200, 28); x.fill(); x.lineWidth = 9; x.strokeStyle = c; glow(c, 14); x.stroke();
  rr(-70, -140, 140, 60, 24); x.fill(); x.stroke();
  x.shadowBlur = 0; x.fillStyle = c; for (const [hx, hy] of [[-30, -112], [0, -112], [30, -112]]) { x.beginPath(); x.arc(hx, hy, 7, 0, 6.28); x.fill(); }
  x.restore();
  if (pour > 0.6) {
    x.fillStyle = WHITE; const r = rng(7);
    for (let i = 0; i < 26; i++) { const gx = -40 + r() * 80, sp = 160 + r() * 140, ph = r(); const gy = 130 + ((curU * sp + ph * 300) % 300); x.globalAlpha = cl(a) * cl((pour - 0.6) * 3) * 0.85; x.fillRect(gx, gy, 6, 6); }
  }
  x.restore();
}
// a row of day times
function clockRow(Y, labels, c, a) {
  if (a <= 0) return;
  const n = labels.length, step = 230;
  labels.forEach((L, i) => tag(L, CX - ((n - 1) / 2) * step + i * step, Y, c, cl(a * n - i * 0.7), 38));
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
    // BLOATED? tag; at "stop" the bottle drains and a red cross lands on it
    const Bl = on("s1", "bloated", u, 0.1, 0.3, 1, 0.5), St = on("s1", "stop", u, 0.05, 0.5, 1, 0.5), Ne = on("s1", "never", u, 0.05, 0.3, 1, 0.5);
    bottle(CX, 930, BLUE, sm(0, 0.3, u), 0.85 - 0.75 * St, 0.85);
    tag("BLOATED?", CX + 250, 760, GOLD, Bl, 46);
    cross(CX, 930, 120, Ne * on("s1", "water", u, 0.2, 0.4, 1, 0.5));
  }
  if (id === "s2") {
    // PUFFY tag; the full glass slides away untouched while the day passes
    const Pu = on("s2", "puffy", u, 0.1, 0.3, 1, 0.5), Sk = on("s2", "skip", u, 0.05, 0.4, 1, 0.5), Da = on("s2", "all", u, 0.05, 0.6, 1, 0.5);
    tag("PUFFY", CX, 640, GOLD, Pu, 50);
    glass(CX + 330 * Sk, 930, RED, 1 - 0.6 * Sk, 0.85, 0.9);
    tag("0 GLASSES", CX - 60, 930, RED, Sk, 50);
    clockRow(1140, ["9 AM", "1 PM", "5 PM"], RED, Da);
  }
  if (id === "s3") {
    // evening moon; a head with throbbing lines = headache; WORSE tag
    const He = on("s3", "headache", u, 0.1, 0.3, 1, 0.5), Wo = on("s3", "worse", u, 0.05, 0.3, 1, 0.5), Ev = on("s3", "evening", u, 0.1, 0.3, 1, 0.5);
    moon(CX + 300, 640, 70, Ev);
    tag("9 PM", CX + 300, 760, VIOLET, Ev, 38);
    const shk = He * 5 * Math.sin(u * 38);
    x.save(); x.globalAlpha = sm(0, 0.3, u); x.translate(CX - 40 + shk, 960);
    x.fillStyle = "rgba(18,10,42,0.95)"; x.beginPath(); x.arc(0, 0, 150, 0, 6.28); x.fill(); x.lineWidth = 9; x.strokeStyle = RED; glow(RED, 16); x.stroke();
    x.lineCap = "round"; x.lineWidth = 10; x.beginPath(); x.moveTo(-70, -10); x.lineTo(-25, 5); x.moveTo(70, -10); x.lineTo(25, 5); x.moveTo(-50, 70); x.quadraticCurveTo(0, 40, 50, 70); x.stroke();
    if (He > 0) { x.globalAlpha = He * (0.6 + 0.4 * Math.sin(u * 14)); for (const [a0, r0] of [[-2.4, 175], [-1.57, 175], [-0.75, 175]]) { x.beginPath(); x.moveTo(Math.cos(a0) * r0, Math.sin(a0) * r0); x.lineTo(Math.cos(a0) * (r0 + 60), Math.sin(a0) * (r0 + 60)); x.stroke(); } }
    x.restore();
    tag("HEADACHE", CX - 40, 1160, RED, He, 46);
    tag("WORSE", CX + 300, 1000, RED, Wo, 46);
  }
  if (id === "s4") {
    // the bottle sits on a desk and drains a little at every time of day, each with a check
    const Si = on("s4", "sipping", u, 0.1, 0.3, 1, 0.5), De = on("s4", "desk", u, 0.1, 0.3, 1, 0.5);
    const lvl = 1 - 0.7 * sm(at("s4", "sipping"), at("s4", "helps") + 0.3, u);
    x.save(); x.globalAlpha = sm(0, 0.3, u); x.fillStyle = "rgba(18,10,42,0.95)"; rr(CX - 330, 1110, 660, 34, 14); x.fill(); x.lineWidth = 7; x.strokeStyle = VIOLET; glow(VIOLET, 12); x.stroke(); x.restore();
    bottle(CX - 120, 900, GREEN, sm(0, 0.3, u), lvl, 0.85);
    const times = ["9 AM", "1 PM", "5 PM"];
    times.forEach((L, i) => { const k = sm(at("s4", "sipping") + i * 0.35, at("s4", "sipping") + i * 0.35 + 0.25, u); tag(L, CX + 200, 760 + i * 120, GREEN, k * Si, 40); drop(CX + 340, 760 + i * 120, 0.9, BLUE, k * Si); });
    tag("ON YOUR DESK", CX + 210, 1060, GOLD, De, 40);
  }
  if (id === "s5") {
    // warm tea mug with steam; COUNTS TOO check; CRAMPY DAY tag
    const Te = on("s5", "tea", u, 0.1, 0.3, 1, 0.5), Co = on("s5", "counts", u, 0.05, 0.3, 1, 0.5), Cr = on("s5", "crampy", u, 0.1, 0.3, 1, 0.5);
    mug(CX - 40, 960, ORANGE, Math.max(sm(-0.05, 0.2, u), Te), 1.15);
    check(CX + 280, 780, 0.6, Co, GREEN);
    tag("COUNTS TOO", CX + 230, 880, GREEN, Co, 40);
    tag("CRAMPY DAY", CX - 40, 1160, VIOLET, Cr, 44);
  }
  if (id === "s6") {
    // salt shaker tips and pours; BLOATING + tag; at "easy" the shaker tips back up
    const Sa = on("s6", "salty", u, 0.1, 0.3, 1, 0.5), Bl = on("s6", "bloating", u, 0.1, 0.3, 1, 0.5), Ea = on("s6", "easy", u, 0.1, 0.4, 1, 0.5);
    const pour = sm(at("s6", "snacks") - 0.1, at("s6", "snacks") + 0.3, u) * (1 - Ea);
    shaker(CX - 60, 880, Ea > 0.5 ? GREEN : ORANGE, Sa, pour, 1);
    tag("MORE BLOATED", CX + 220, 700, RED, Bl * (1 - Ea), 42);
    tag("GO EASY", CX + 220, 1130, GREEN, Ea, 50);
  }
  if (id === "s7") {
    bottle(CX, 1040, GREEN, 1, 0.55, 0.45);
    check(CX + 190, 1000, 0.4, sm(0, 0.3, u - at("s7", "sipping")), GREEN);
  }
  x.restore();

  if (id === "s1") words(["NEVER SKIP", "WATER"], RED, 380, 0.0, 1, 150, Math.max(flash(u, 0.05), flash(u, at("s1", "never", 1, 0.5))));
  if (id === "s2") words(["SKIPPED ALL DAY"], RED, 400, 0.0, 1, 130, flash(u, at("s2", "skip")) * 0.6);
  if (id === "s3") words(["BY EVENING:", "HEADACHE"], RED, 380, 0.0, 1, 140, flash(u, at("s3", "headache")) * 0.6);
  if (id === "s4") words(["KEEP SIPPING"], GREEN, 400, 0.0, 1, 150, flash(u, at("s4", "sipping")) * 0.6);
  if (id === "s5") words(["WARM TEA", "COUNTS"], GREEN, 380, 0.0, 1, 150, flash(u, at("s5", "counts")) * 0.6);
  if (id === "s6") words(["EASY ON", "THE SALT"], GREEN, 380, 0.0, 1, 150, flash(u, at("s6", "easy")) * 0.6);
  if (id === "s7") {
    words(["FEELING PUFFY?"], ORANGE, 560, 0.0, 1, 120, flash(u, 0.05));
    words(["KEEP", "SIPPING."], ORANGE, 790, at("s7", "keep") - 0.05, 1, 140, flash(u, at("s7", "sipping")));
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
