// luna-good-days (Luna 34) - NIGHT SKY storybook style, helpers copied from luna-move-myth.
// Story: feeling great? never log only the bad days -> the log is just cramps, tired, cramps -> the best days vanish ->
// log the good ones too (energy, mood, a great workout) -> every log is XP, good days level you up ->
// after a few cycles you may spot when your best days tend to come -> log the good days, plan around them.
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

const RED = "#ff6f8a", GREEN = "#7ef0b0", VIOLET = "#c8a8ff", ORANGE = "#ffb86b", WHITE = "#ffffff", GOLD = "#ffe08a", DIM = "#6b5a99";
const CX = 510;
const cv = document.getElementById("world");
const x = cv.getContext("2d");
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const STARS = (() => { const r = rng(33), a = []; for (let i = 0; i < 140; i++) a.push([r() * 1080, r() * 1920, 0.8 + r() * 2.4, r() * 6.28]); return a; })();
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
function check(X, Y, s, a, c = GREEN) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s); x.lineCap = "round"; x.strokeStyle = c; x.lineWidth = 20; glow(c, 16);
  x.beginPath(); x.arc(0, 0, 70, 0, Math.PI * 2 * cl(a * 1.3)); x.stroke(); x.beginPath(); x.moveTo(-36, 4); x.lineTo(-10, 30); x.lineTo(38, -26); x.stroke(); x.restore();
}
function cross(X, Y, r, a, c = RED) {
  if (a <= 0) return;
  const k = cl(a);
  x.save(); x.strokeStyle = c; x.lineWidth = 22; x.lineCap = "round"; glow(c, 18);
  x.beginPath(); x.moveTo(X - r, Y - r); x.lineTo(X - r + 2 * r * cl(k * 2), Y - r + 2 * r * cl(k * 2)); x.stroke();
  if (k > 0.5) { const k2 = cl(k * 2 - 1); x.beginPath(); x.moveTo(X + r, Y - r); x.lineTo(X + r - 2 * r * k2, Y - r + 2 * r * k2); x.stroke(); }
  x.restore();
}
function moon(X, Y, r, a = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(X, Y);
  x.fillStyle = "#f4ecff"; glow("#f4ecff", 30); x.beginPath(); x.arc(0, 0, r, 0, 6.28); x.fill();
  x.shadowBlur = 0; x.fillStyle = "#22124a"; x.beginPath(); x.arc(r * 0.42, -r * 0.27, r * 0.86, 0, 6.28); x.fill();
  x.restore();
}
function arrowUp(X, Y0, Y1, k, c = GOLD) {
  if (k <= 0) return;
  const Ye = lerp(Y0, Y1, cl(k));
  x.save(); x.strokeStyle = c; x.fillStyle = c; x.lineWidth = 12; x.lineCap = "round"; glow(c, 16);
  x.beginPath(); x.moveTo(X, Y0); x.lineTo(X, Ye); x.stroke();
  x.beginPath(); x.moveTo(X, Ye - 18); x.lineTo(X - 24, Ye + 14); x.lineTo(X + 24, Ye + 14); x.closePath(); x.fill(); x.restore();
}

// ---- props for this reel ----
const STEP = 122, CW = 104;
const DX = (i) => CX - 3 * STEP + i * STEP;
function cell(i, Y, c, a, hi = 0) {
  if (a <= 0) return;
  const X = DX(i);
  x.save(); x.globalAlpha = cl(a);
  x.fillStyle = hi > 0 ? mix("#1a0f36", c, 0.25 * cl(hi)) : "rgba(18,10,42,0.88)"; rr(X - CW / 2, Y - CW / 2, CW, CW, 18); x.fill();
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
function dumbbell(X, Y, s, a, c = RED, rot = 0) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.rotate(rot); x.scale(s, s); x.fillStyle = c; x.strokeStyle = c; glow(c, 16);
  x.lineWidth = 16; x.lineCap = "round"; x.beginPath(); x.moveTo(-70, 0); x.lineTo(70, 0); x.stroke();
  rr(-104, -50, 30, 100, 10); x.fill(); rr(-76, -36, 20, 72, 8); x.fill();
  rr(74, -50, 30, 100, 10); x.fill(); rr(56, -36, 20, 72, 8); x.fill();
  x.restore();
}
function phone(X, Y, w, h, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.fillStyle = "rgba(18,10,42,0.92)"; rr(X - w / 2, Y - h / 2, w, h, 54); x.fill();
  x.lineWidth = 8; x.strokeStyle = VIOLET; glow(VIOLET, 18); x.stroke();
  x.fillStyle = DIM; rr(X - 60, Y - h / 2 + 22, 120, 14, 7); x.fill(); x.restore();
}
function face(X, Y, r, mood, c, a = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.strokeStyle = c; x.lineWidth = 9; x.lineCap = "round"; glow(c, 12);
  x.fillStyle = "rgba(18,10,42,0.9)"; x.beginPath(); x.arc(X, Y, r, 0, 6.28); x.fill(); x.stroke();
  x.fillStyle = c; x.beginPath(); x.arc(X - r * 0.35, Y - r * 0.2, Math.max(4, r * 0.07), 0, 6.28); x.arc(X + r * 0.35, Y - r * 0.2, Math.max(4, r * 0.07), 0, 6.28); x.fill();
  x.beginPath(); if (mood > 0) x.arc(X, Y + r * 0.1, r * 0.45, 0.3, Math.PI - 0.3); else x.arc(X, Y + r * 0.6, r * 0.4, Math.PI + 0.4, -0.4); x.stroke();
  x.restore();
}
function zig(X, Y, len, ang, c, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.rotate(ang); x.strokeStyle = c; x.lineWidth = 10; x.lineCap = "round"; x.lineJoin = "round"; glow(c, 16);
  x.beginPath(); x.moveTo(0, 0);
  const n = 4; for (let i = 1; i <= n; i++) x.lineTo((len * cl(a) * i) / n, (i % 2 ? -1 : 1) * 16);
  x.stroke(); x.restore();
}
// stick person: "walk", "stretch" (side bend), "tree" (yoga tree pose, arms up)
function person(X, Y, s, pose, c, a = 1, ph = 0) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s); x.strokeStyle = c; x.fillStyle = c; x.lineWidth = 14; x.lineCap = "round"; x.lineJoin = "round"; glow(c, 14);
  const L = (pts) => { x.beginPath(); x.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) x.lineTo(pts[i], pts[i + 1]); x.stroke(); };
  if (pose === "stretch") {
    const b = 0.35 * Math.sin(ph);
    x.beginPath(); x.arc(Math.sin(b) * -190, -190 * Math.cos(b), 34, 0, 6.28); x.fill();
    L([0, 0, Math.sin(b) * -150, -150 * Math.cos(b)]);
    const sx = Math.sin(b) * -120, sy = -120 * Math.cos(b);
    L([sx, sy, sx - Math.sin(b) * 120 - 20, sy - 120]); L([sx, sy, sx - Math.sin(b) * 120 + 20, sy - 120]);
    L([0, 0, -50, 140]); L([0, 0, 50, 140]);
  } else if (pose === "tree") {
    const sw = 0.03 * Math.sin(ph);
    x.rotate(sw);
    x.beginPath(); x.arc(0, -200, 34, 0, 6.28); x.fill();
    L([0, -160, 0, 0]);
    L([0, -130, -46, -210, -8, -290]); L([0, -130, 46, -210, 8, -290]); // palms together above the head
    L([0, 0, 0, 140]);                       // standing leg
    L([0, 0, 80, 50, 6, 70]);                // bent knee out, foot on the inner leg
  } else {
    const sw = Math.sin(ph) * 0.5;
    x.beginPath(); x.arc(0, -200, 34, 0, 6.28); x.fill();
    L([0, -160, 0, 0]);
    L([0, -130, Math.sin(sw) * 80, -130 + Math.cos(sw) * 80]); L([0, -130, -Math.sin(sw) * 80, -130 + Math.cos(sw) * 80]);
    L([0, 0, Math.sin(-sw) * 140, Math.cos(sw) * 140]); L([0, 0, Math.sin(sw) * 140, Math.cos(sw) * 140]);
  }
  x.restore();
}
// couch with a person curled up on it, side view
function couch(X, Y, a, s = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s);
  x.fillStyle = "#4a2f7a"; x.strokeStyle = VIOLET; x.lineWidth = 6; glow(VIOLET, 10);
  rr(-300, -120, 600, 110, 40); x.fill(); x.stroke();
  rr(-330, -20, 660, 110, 36); x.fill(); x.stroke();
  rr(-360, -90, 80, 190, 36); x.fill(); x.stroke();
  rr(280, -90, 80, 190, 36); x.fill(); x.stroke();
  x.fillStyle = DIM; x.fillRect(-300, 90, 26, 40); x.fillRect(274, 90, 26, 40);
  x.shadowBlur = 0;
  x.fillStyle = "#f2c9b0"; x.beginPath(); x.arc(-170, -70, 46, 0, 6.28); x.fill();
  x.fillStyle = "#ff8fa8"; x.beginPath(); x.ellipse(-30, -50, 110, 62, -0.08, 0, 6.28); x.fill();
  x.fillStyle = "#3d2a66"; x.beginPath(); x.ellipse(50, -60, 70, 52, -0.5, 0, 6.28); x.fill();
  x.strokeStyle = "#f2c9b0"; x.lineWidth = 22; x.lineCap = "round";
  x.beginPath(); x.moveTo(-90, -40); x.lineTo(-20, -10); x.stroke();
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
    // a glowing happy face with gold sparkles ("feeling amazing"), then a week of only red days: ONLY BAD DAYS?
    const Am = on("s1", "amazing", u, 0.05, 0.3), Ba = on("s1", "bad", u, 0.05, 0.3);
    face(CX, 760, 130, 1, GOLD, sm(0, 0.25, u));
    for (let k = 0; k < 6; k++) { const A = k * 1.047 + u * 0.8, R = 190 + 10 * Math.sin(u * 6 + k); const sa = Am * (0.6 + 0.4 * Math.sin(u * 8 + k)); if (sa > 0) { x.save(); x.globalAlpha = cl(sa); x.fillStyle = GOLD; glow(GOLD, 18); x.translate(CX + Math.cos(A) * R, 760 + Math.sin(A) * R); x.beginPath(); for (let j = 0; j < 8; j++) { const rad = j % 2 ? 8 : 24, an = j * Math.PI / 4; x.lineTo(Math.cos(an) * rad, Math.sin(an) * rad); } x.closePath(); x.fill(); x.restore(); } }
    tag("FEELING AMAZING?", CX, 990, GOLD, Am, 50);
    for (let i = 0; i < 7; i++) { const k = sm(at("s1", "bad") - 0.2 + i * 0.05, at("s1", "bad") + 0.1 + i * 0.05, u); cell(i, 1140, i % 3 === 1 ? DIM : RED, k, i % 3 === 1 ? 0 : k); if (i % 3 !== 1) drop(DX(i), 1140, 16, k, RED); }
  }
  if (id === "s2") {
    // the log: a week where only the rough days are filled - CRAMPS, TIRED, CRAMPS - frowning faces
    const C1 = on("s2", "cramps", u, 0.05, 0.25, 1), Ti = on("s2", "tired", u, 0.05, 0.25), C2 = on("s2", "cramps", u, 0.05, 0.25, 2), Al = on("s2", "all", u, 0.05, 0.3);
    phone(CX, 840, 880, 520, sm(0, 0.3, u));
    tag("MY LOG", CX, 640, VIOLET, sm(0, 0.3, u), 36);
    for (let i = 0; i < 7; i++) cell(i, 840, RED, sm(0.05 + i * 0.03, 0.3 + i * 0.03, u), 0);
    const marks = [[1, C1, "CRAMPS", 700], [3, Ti, "TIRED", 1000], [5, C2, "CRAMPS", 700]];
    for (const [i, k, lab, ty] of marks) { cell(i, 840, RED, 1, k); face(DX(i), 840, 34, -1, RED, k); tag(lab, DX(i), ty, RED, k, 38); }
    tag("THAT'S ALL YOU SEE", CX, 1150, RED, Al, 46);
  }
  if (id === "s3") {
    // the good days were never logged: a gold smiling face flickers and fades out of an empty cell. GONE.
    const Be = on("s3", "best", u, 0.05, 0.3), Go = on("s3", "gone", u, 0.05, 0.3), Ne = on("s3", "never", u, 0.05, 0.4);
    for (let i = 0; i < 7; i++) { const red = i === 1 || i === 3 || i === 5; cell(i, 840, red ? RED : DIM, sm(0, 0.25, u), red ? 0.6 : 0); if (red) face(DX(i), 840, 34, -1, RED, sm(0, 0.25, u)); }
    const fade = Be * (1 - 0.85 * Ne) * (0.75 + 0.25 * Math.sin(u * 30) * Go);
    face(CX, 640, 95, 1, GOLD, fade);
    tag("BEST DAYS?", CX, 1010, GOLD, Be * (1 - 0.6 * Ne), 50);
    tag("GONE.", CX, 1130, RED, Go, 60);
  }
  if (id === "s4") {
    // a green person in tree pose; three good things to log pop on their words
    const Lo = on("s4", "log", u, 0.05, 0.3), En = on("s4", "energy", u, 0.05, 0.3), Mo = on("s4", "mood", u, 0.05, 0.3), Wo = on("s4", "workout", u, 0.05, 0.3);
    person(CX, 930, 1.0, Wo > 0.3 ? "stretch" : "tree", mix(VIOLET, GREEN, Lo), sm(0, 0.3, u), u * 3);
    tag("ENERGY", 230, 660, GREEN, En, 44);
    arrowUp(230, 820, 720, En, GOLD);
    tag("MOOD", 800, 660, GREEN, Mo, 44);
    face(800, 780, 46, 1, GREEN, Mo);
    tag("GREAT WORKOUT", CX, 1130, GREEN, Wo, 48);
    check(830, 1010, 0.5, Wo);
  }
  if (id === "s5") {
    // Luna week: a good-day cell turns gold + smile + XP, the level bar fills and LEVEL UP pops
    const Lo = on("s5", "log", u, 0.05, 0.3), XP = on("s5", "xp", u, 0.05, 0.3), Le = on("s5", "level", u, 0.05, 0.3);
    phone(CX, 800, 860, 440, sm(0, 0.3, u));
    moon(CX - 330, 650, 28, sm(0, 0.3, u));
    tag("THIS WEEK", CX - 120, 650, VIOLET, sm(0, 0.3, u), 34);
    for (let i = 0; i < 7; i++) cell(i, 820, i === 4 ? GOLD : VIOLET, sm(0.05 + i * 0.04, 0.3 + i * 0.04, u), i === 4 ? Lo : 0);
    face(DX(4), 820, 36, 1, GOLD, Lo);
    tag("+XP", DX(4) + 120, 700, GOLD, XP, 46);
    x.save(); x.globalAlpha = sm(0, 0.3, u); x.fillStyle = "rgba(18,10,42,0.9)"; rr(CX - 360, 1050, 720, 50, 25); x.fill(); x.lineWidth = 5; x.strokeStyle = GOLD; x.stroke();
    x.fillStyle = GOLD; glow(GOLD, 16); rr(CX - 354, 1056, 708 * (0.35 + 0.65 * Le), 38, 19); x.fill(); x.restore();
    tag("LEVEL UP!", CX, 1155, GOLD, Le, 56 * (1 + 0.12 * flash(u, at("s5", "level"))));
  }
  if (id === "s6") {
    // three cycles stacked: the gold best days light up in about the same spot each time -> A PATTERN?
    const Fe = on("s6", "few", u, 0.05, 0.3), Sp = on("s6", "spot", u, 0.05, 0.3), Be = on("s6", "best", u, 0.05, 0.3);
    const rows = [700, 860, 1020];
    rows.forEach((Y, r) => {
      const ra = sm(at("s6", "few") - 0.3 + r * 0.15, at("s6", "few") + r * 0.15, u) + sm(0, 0.25, u) * (r === 0 ? 1 : 0);
      tag(`CYCLE ${r + 1}`, 140, Y - 78, VIOLET, cl(ra), 28);
      for (let i = 0; i < 7; i++) { const g = (i === 2 + (r === 1 ? 1 : 0)) || (i === 3 && r !== 1); cell(i, Y, g ? GOLD : VIOLET, cl(ra), g ? Be : 0); if (g) face(DX(i), Y, 30, 1, GOLD, Be); }
    });
    x.save(); x.globalAlpha = Sp * 0.9; x.strokeStyle = GOLD; x.lineWidth = 6; x.setLineDash([16, 14]); glow(GOLD, 14); rr(DX(2) - 70, 610, DX(4) - DX(2) + 140, 500, 30); x.stroke(); x.restore();
    tag("A PATTERN?", CX, 1160, GOLD, Sp, 52);
  }
  if (id === "s7") {
    const Pl = on("s7", "plan", u, 0.05, 0.3);
    for (let i = 0; i < 7; i++) { const g = i === 3; cell(i, 1120, g ? GOLD : VIOLET, sm(0.05 + i * 0.04, 0.3 + i * 0.04, u), g ? Pl : 0); }
    face(DX(3), 1120, 34, 1, GOLD, Pl);
  }
  x.restore();

  if (id === "s1") words(["NEVER LOG ONLY", "THE BAD DAYS"], RED, 380, 0.0, 1, 130, Math.max(flash(u, 0.05), flash(u, at("s1", "never"))));
  if (id === "s2") words(["CRAMPS, TIRED,", "CRAMPS..."], RED, 400, 0.0, 1, 130, flash(u, at("s2", "tired")) * 0.6);
  if (id === "s3") words(["YOUR BEST", "DAYS?"], RED, 400, 0.0, 1, 140, flash(u, at("s3", "gone")) * 0.6);
  if (id === "s4") words(["LOG THE", "GOOD ONES"], GREEN, 400, 0.0, 1, 140, flash(u, at("s4", "good")) * 0.6);
  if (id === "s5") words(["GOOD DAYS", "= XP"], GOLD, 400, 0.0, 1, 140, flash(u, at("s5", "xp")) * 0.6);
  if (id === "s6") words(["SPOT YOUR", "BEST DAYS"], GREEN, 400, 0.0, 1, 140, flash(u, at("s6", "spot")) * 0.6);
  if (id === "s7") {
    words(["LOG THE", "GOOD DAYS."], ORANGE, 500, 0.0, 1, 140, flash(u, at("s7", "good")));
    words(["PLAN AROUND", "THEM."], ORANGE, 820, at("s7", "plan") - 0.05, 1, 130, flash(u, at("s7", "them")));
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
window.__hf.buildReady["luna-good-days"] = Promise.resolve().then(() => draw(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => draw(e.detail.time));
