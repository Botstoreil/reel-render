// luna-friends-cycle (Luna 11) - NIGHT SKY storybook style, helpers copied from luna-cycles-move.
// Story: her cycle 28 vs yours 32 -> a week of worrying -> healthy cycles come in different lengths ->
// your own pattern -> a sudden big change: ask a doctor -> hers is hers, yours is yours.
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
const SEA = ["#8fb8ff", "#7ef0b0", "#ffe08a", "#ffa27a"];
const CX = 510;
const cv = document.getElementById("world");
const x = cv.getContext("2d");
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const STARS = (() => { const r = rng(11), a = []; for (let i = 0; i < 140; i++) a.push([r() * 1080, r() * 1920, 0.8 + r() * 2.4, r() * 6.28]); return a; })();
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
  X = Math.min(X, 1020 - w / 2); X = Math.max(X, 60 + w / 2);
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
// a small calendar page with "?" marks (worry)
function page(X, Y, s, c, a, qk = 0, t = 0) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s);
  x.fillStyle = "rgba(18,10,42,0.92)"; rr(-170, -150, 340, 300, 24); x.fill();
  x.strokeStyle = c; x.lineWidth = 7; glow(c, 12); x.stroke(); x.shadowBlur = 0;
  x.fillStyle = c; rr(-170, -150, 340, 54, 24); x.fill();
  for (let r = 0; r < 4; r++) for (let q = 0; q < 5; q++) { x.strokeStyle = DIM; x.lineWidth = 3; rr(-150 + q * 60, -80 + r * 54, 48, 42, 8); x.stroke(); }
  if (qk > 0) {
    x.globalAlpha = cl(a) * cl(qk); x.fillStyle = RED; x.font = FONT(64); x.textAlign = "center"; x.textBaseline = "middle"; glow(RED, 14);
    [[-90, -30], [40, 20], [100, -40], [-30, 80]].forEach(([qx, qy], i) => { if (qk * 4 > i) x.fillText("?", qx, qy + Math.sin(t * 6 + i) * 6); });
  }
  x.restore();
}
// cycle-length bars on a 0..46 day scale, starting right of the name labels
const BX = (dd) => 300 + dd * (640 / 46);
function bar(Y, len, c, k, a = 1) {
  if (k <= 0 || a <= 0) return;
  x.save(); x.globalAlpha = a; x.fillStyle = c; glow(c, 12); rr(BX(0), Y - 24, (BX(len) - BX(0)) * cl(k), 48, 24); x.fill(); x.restore();
}
function num(txt, X, Y, c, a, px = 44) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.font = FONT(px); x.textAlign = "left"; x.textBaseline = "middle"; x.lineWidth = 8; x.strokeStyle = "#120a2a"; x.lineJoin = "round";
  x.strokeText(txt, X, Y); x.fillStyle = c; glow(c, 10); x.fillText(txt, X, Y); x.restore();
}
function zone(d0, d1, Y0, Y1, a) { if (a <= 0) return; x.save(); x.globalAlpha = 0.25 * a; x.fillStyle = GREEN; glow(GREEN, 24); rr(BX(d0), Y0, BX(d1) - BX(d0), Y1 - Y0, 20); x.fill(); x.globalAlpha = a; x.strokeStyle = GREEN; x.lineWidth = 6; x.stroke(); x.restore(); }

function draw(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  sky(t);
  const cut = 1 - sm(-LEAD, 0.22 - LEAD, u);
  const z = 1 + 0.035 * cl(u / Math.max(1, d)) + 0.05 * cut * cut;
  x.save(); x.translate(CX, 900); x.scale(z, z); x.translate(-CX, -900);

  if (id === "s1") {
    // her bar vs your bar with an "=" between them; "never" crosses the "="
    const A = sm(0, 0.3, u), Ne = on("s1", "never", u, 0.05, 0.4, 1, 0.5);
    tag("HER", 170, 820, BLUE, A, 44); bar(820, 28, BLUE, sm(0.1, 0.7, u));
    tag("YOU", 170, 1060, VIOLET, A, 44); bar(1060, 32, VIOLET, sm(0.3, 0.9, u));
    x.save(); x.globalAlpha = A; x.font = FONT(120); x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = GOLD; glow(GOLD, 14); x.fillText("=", 620, 945); x.restore();
    cross(620, 945, 54, Ne);
  }
  if (id === "s2") {
    // 28 vs 32, then "something is wrong?"
    const Tw = on("s2", "twenty", u, 0.1, 0.4, 1, 0.15), Th = on("s2", "thirty", u, 0.1, 0.4, 1, 0.4), Wr = on("s2", "wrong", u, 0.1, 0.3, 1, 0.85);
    tag("HER", 170, 760, BLUE, 1, 44); bar(760, 28, BLUE, Tw); num("28 DAYS", BX(28) + 20, 760, BLUE, Tw);
    tag("YOU", 170, 980, VIOLET, 1, 44); bar(980, 32, VIOLET, Th); num("32 DAYS", BX(32) + 20, 980, VIOLET, Th);
    const shk = Wr * 6 * Math.sin(u * 40) * (1 - sm(0, 0.6, u - at("s2", "wrong", 1, 0.85)));
    tag("SOMETHING WRONG?", CX + shk, 1160, RED, Wr, 46);
  }
  if (id === "s3") {
    // two calendars side by side fill up with "?" - a week of worry
    const Wo = on("s3", "worrying", u, 0.1, 0.8, 1, 0.4), Co = on("s3", "comparing", u, 0.1, 0.3, 1, 0.7);
    page(300, 960, 1.05, BLUE, sm(0, 0.3, u), Wo, t);
    page(740, 960, 1.05, VIOLET, sm(0.1, 0.4, u), Wo, t);
    tag("HER", 300, 760, BLUE, sm(0, 0.3, u), 38); tag("YOURS", 740, 760, VIOLET, sm(0.1, 0.4, u), 38);
    x.save(); x.globalAlpha = Co; x.font = FONT(64); x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = GOLD; glow(GOLD, 14);
    x.fillText("VS", 520 + Math.sin(u * 8) * 10 * Co, 960); x.restore();
  }
  if (id === "s4") {
    // many healthy lengths, all with a check
    const Di = on("s4", "different", u, 0.1, 0.5, 1, 0.3), Lo = on("s4", "longer", u, 0.1, 0.3, 1, 0.75);
    const L = [26, 29, 31, 34];
    L.forEach((len, i) => {
      const Y = 680 + i * 130, k = cl(Di * 4 - i);
      bar(Y, len, SEA[i], k); num(`${len}`, BX(len) + 20, Y, SEA[i], k, 42);
      check(200, Y, 0.38, cl(Lo * 4 - i));
    });
  }
  if (id === "s5") {
    // your own cycles, cycle after cycle, clustering in one band
    const Pa = on("s5", "pattern", u, 0.1, 0.4, 1, 0.5), Cy = on("s5", "cycle", u, 0.1, 0.9, 1, 0.7);
    const L = [31, 33, 32, 32];
    zone(30, 34, 630, 1120, Pa);
    L.forEach((len, i) => { const Y = 690 + i * 120; bar(Y, len, VIOLET, cl(sm(0, 0.4, u) * 2 + Cy * 4 - i - 1)); drop(BX(0) - 40, Y, 0.9, RED, cl(sm(0, 0.4, u) * 2 + Cy * 4 - i - 1)); });
    tag("YOUR PATTERN", CX, 1200, GREEN, Pa, 42);
  }
  if (id === "s6") {
    // steady, steady, steady... then one cycle far off -> ask a doctor
    const Ch = on("s6", "changes", u, 0.1, 0.4, 1, 0.3), Dc = on("s6", "doctor", u, 0.1, 0.3, 1, 0.85);
    [32, 32, 31].forEach((len, i) => bar(690 + i * 110, len, VIOLET, sm(0, 0.3, u), 0.6));
    const shk = Ch * 5 * Math.sin(u * 37);
    bar(1020 + shk, 44, ORANGE, Ch); num("!", BX(44) + 18, 1020, ORANGE, Ch, 56);
    tag("ASK A DOCTOR", CX, 1180, GOLD, Dc, 46);
  }
  if (id === "s7") {
    const He = on("s7", "hers", u, 0.05, 0.3, 1, 0.25), Yo = on("s7", "yours", u, 0.05, 0.3, 2, 0.8);
    tag("HERS", 170, 900, BLUE, 1, 42); bar(900, 28, BLUE, 1); check(BX(28) + 90, 900, 0.4, He, BLUE);
    tag("YOURS", 170, 1080, VIOLET, 1, 42); bar(1080, 32, VIOLET, 1); check(BX(32) + 90, 1080, 0.4, Yo, VIOLET);
  }
  x.restore();

  if (id === "s1") words(["NEVER COMPARE", "YOUR CYCLE"], RED, 360, 0.0, 1, 140, Math.max(flash(u, 0.05), flash(u, at("s1", "never", 1, 0.5))));
  if (id === "s2") words(["28 VS 32"], RED, 380, 0.0, 1, 150, flash(u, at("s2", "thirty", 1, 0.4)) * 0.6);
  if (id === "s3") words(["A WEEK", "OF WORRY"], RED, 360, 0.0, 1, 140, flash(u, at("s3", "worrying", 1, 0.4)) * 0.6);
  if (id === "s4") words(["DIFFERENT", "IS NORMAL"], GREEN, 360, 0.0, 1, 140, flash(u, at("s4", "different", 1, 0.3)) * 0.6);
  if (id === "s5") words(["WATCH YOUR", "OWN PATTERN"], GREEN, 360, 0.0, 1, 140, flash(u, at("s5", "pattern", 1, 0.5)) * 0.6);
  if (id === "s6") words(["BIG CHANGE?", "ASK A DOCTOR"], GOLD, 360, 0.0, 1, 140, flash(u, at("s6", "doctor", 1, 0.85)) * 0.6);
  if (id === "s7") {
    words(["HERS IS HERS."], ORANGE, 520, 0.0, 1, 120, flash(u, 0.05));
    words(["YOURS IS YOURS."], ORANGE, 680, at("s7", "yours", 1, 0.5) - 0.05, 1, 120, flash(u, at("s7", "yours", 2, 0.8)));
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
window.__hf.buildReady["luna-friends-cycle"] = Promise.resolve().then(() => draw(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => draw(e.detail.time));
