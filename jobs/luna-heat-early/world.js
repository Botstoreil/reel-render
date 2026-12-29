// luna-heat-early (Luna 19) - NIGHT SKY storybook style, helpers copied from luna-workout-phase.
// Story: first cramp, pain meter starts to rise -> "it's fine", keep going -> an hour later the meter is at the top,
// curled up on the couch -> check when the period is due, heat pad ready -> at the first twinge: towel, lower belly,
// meter stays low -> severe pain? talk to a doctor -> first twinge? heat it early.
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
const STARS = (() => { const r = rng(19), a = []; for (let i = 0; i < 140; i++) a.push([r() * 1080, r() * 1920, 0.8 + r() * 2.4, r() * 6.28]); return a; })();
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
function moon(X, Y, r, a = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(X, Y);
  x.fillStyle = "#f4ecff"; glow("#f4ecff", 30); x.beginPath(); x.arc(0, 0, r, 0, 6.28); x.fill();
  x.shadowBlur = 0; x.fillStyle = "#22124a"; x.beginPath(); x.arc(r * 0.42, -r * 0.27, r * 0.86, 0, 6.28); x.fill();
  x.restore();
}

// ---- props for this reel ----
// pain meter: a tall rounded tube that fills from the bottom; colour runs green -> red with the level
function meter(X, Y, level, a, shake = 0) {
  if (a <= 0) return;
  const H = 460, Wd = 120, lv = cl(level);
  x.save(); x.globalAlpha = cl(a); x.translate(X + shake, Y);
  x.fillStyle = "rgba(18,10,42,0.9)"; rr(-Wd / 2, -H / 2, Wd, H, 60); x.fill();
  x.lineWidth = 8; x.strokeStyle = DIM; x.stroke();
  const c = lv < 0.45 ? mix(GREEN, GOLD, lv / 0.45) : mix(GOLD, RED, (lv - 0.45) / 0.4);
  x.fillStyle = c; glow(c, 22);
  const fh = Math.max(40, (H - 24) * lv);
  rr(-Wd / 2 + 12, H / 2 - 12 - fh, Wd - 24, fh, Math.min(48, fh / 2 - 1)); x.fill();
  x.shadowBlur = 0; x.strokeStyle = "rgba(255,255,255,0.25)"; x.lineWidth = 4;
  for (let i = 1; i < 4; i++) { const yy = H / 2 - (H * i) / 4; x.beginPath(); x.moveTo(Wd / 2 + 6, yy); x.lineTo(Wd / 2 + 26, yy); x.stroke(); }
  x.restore();
}
// cramp bolt
function bolt(X, Y, s, a, c = RED) {
  if (a <= 0) return;
  const k = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s * k, s * k); x.fillStyle = c; glow(c, 18);
  x.beginPath(); x.moveTo(10, -90); x.lineTo(-40, 10); x.lineTo(-2, 10); x.lineTo(-18, 90); x.lineTo(42, -16); x.lineTo(4, -16); x.lineTo(24, -90); x.closePath(); x.fill();
  x.restore();
}
// heat pad: quilted orange pad with a cord, heat waves rising when warm; a towel can slide over it
function heatPad(X, Y, s, a, warm = 0, towel = 0) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s);
  // cord
  x.strokeStyle = DIM; x.lineWidth = 10; x.lineCap = "round"; x.beginPath(); x.moveTo(150, 30); x.bezierCurveTo(220, 40, 210, 120, 260, 130); x.stroke();
  x.fillStyle = mix("#6b3a2a", ORANGE, 0.35 + 0.65 * cl(warm)); glow(ORANGE, 8 + 26 * cl(warm));
  rr(-160, -100, 320, 200, 40); x.fill();
  x.shadowBlur = 0; x.strokeStyle = "rgba(18,10,42,0.35)"; x.lineWidth = 6;
  for (const xx of [-53, 53]) { x.beginPath(); x.moveTo(xx, -86); x.lineTo(xx, 86); x.stroke(); }
  x.beginPath(); x.moveTo(-146, 0); x.lineTo(146, 0); x.stroke();
  // towel: violet with white stripes, slides down from above
  if (towel > 0) {
    const ty = lerp(-260, 0, cl(towel));
    x.save(); x.globalAlpha = cl(a) * cl(towel * 2);
    x.fillStyle = "#5b3f9a"; rr(-185, ty - 120, 370, 240, 34); x.fill();
    x.fillStyle = "rgba(255,255,255,0.55)"; x.fillRect(-185, ty - 70, 370, 14); x.fillRect(-185, ty + 56, 370, 14);
    x.lineWidth = 6; x.strokeStyle = VIOLET; rr(-185, ty - 120, 370, 240, 34); x.stroke();
    x.restore();
  }
  // heat waves
  if (warm > 0.05) {
    x.strokeStyle = GOLD; x.lineWidth = 9; glow(GOLD, 16);
    const top = towel > 0 ? -140 : -120;
    for (let i = -1; i <= 1; i++) {
      x.globalAlpha = cl(a) * cl(warm) * (0.55 + 0.45 * Math.sin(curT * 4 + i));
      x.beginPath();
      for (let k = 0; k <= 20; k++) { const yy = top - k * 7, xx = i * 90 + 16 * Math.sin(k * 0.6 - curT * 5 + i); if (k === 0) x.moveTo(xx, yy); else x.lineTo(xx, yy); }
      x.stroke();
    }
  }
  x.restore();
}
// clock face, hand turns with k
function clock(X, Y, r, k, a, c = RED) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.lineWidth = 10; x.strokeStyle = c; glow(c, 14);
  x.fillStyle = "rgba(18,10,42,0.9)"; x.beginPath(); x.arc(0, 0, r, 0, 6.28); x.fill(); x.stroke();
  x.lineCap = "round"; const ang = -Math.PI / 2 + k * Math.PI * 2;
  x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(ang) * r * 0.75, Math.sin(ang) * r * 0.75); x.stroke();
  x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(-Math.PI / 2 + k * 0.5) * r * 0.45, Math.sin(-Math.PI / 2 + k * 0.5) * r * 0.45); x.stroke();
  x.restore();
}
// couch with a person curled up on it (head + bent body + knees), side view
function couch(X, Y, a, curl = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y);
  x.fillStyle = "#4a2f7a"; x.strokeStyle = VIOLET; x.lineWidth = 6; glow(VIOLET, 10);
  rr(-300, -120, 600, 110, 40); x.fill(); x.stroke();          // backrest
  rr(-330, -20, 660, 110, 36); x.fill(); x.stroke();            // seat
  rr(-360, -90, 80, 190, 36); x.fill(); x.stroke();             // arms
  rr(280, -90, 80, 190, 36); x.fill(); x.stroke();
  x.fillStyle = DIM; x.fillRect(-300, 90, 26, 40); x.fillRect(274, 90, 26, 40);
  // person curled on the seat
  x.shadowBlur = 0;
  const sq = lerp(0, 1, cl(curl));
  x.fillStyle = "#f2c9b0"; x.beginPath(); x.arc(-170, -70, 46, 0, 6.28); x.fill();   // head on the arm
  x.fillStyle = "#ff8fa8"; x.beginPath(); x.ellipse(-30, -50, 150 - 40 * sq, 62, -0.08, 0, 6.28); x.fill(); // body
  x.fillStyle = "#3d2a66"; x.beginPath(); x.ellipse(90 - 40 * sq, -60, 70, 52, -0.5 * sq, 0, 6.28); x.fill();  // knees up
  x.strokeStyle = "#f2c9b0"; x.lineWidth = 22; x.lineCap = "round";
  x.beginPath(); x.moveTo(-90, -40); x.lineTo(-20, -10); x.stroke();               // arm hugging belly
  x.restore();
}
// phone with a week row; the "due" day gets a drop
const STEP = 112, CWD = 94;
const DX = (i) => CX - 3 * STEP + i * STEP;
function phone(X, Y, w, h, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.fillStyle = "rgba(18,10,42,0.92)"; rr(X - w / 2, Y - h / 2, w, h, 54); x.fill();
  x.lineWidth = 8; x.strokeStyle = VIOLET; glow(VIOLET, 18); x.stroke();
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
function drop(X, Y, r, a, c = RED) {
  if (a <= 0) return;
  const s = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s); x.fillStyle = c; glow(c, 14);
  x.beginPath(); x.moveTo(0, -r * 1.5); x.bezierCurveTo(r * 0.9, -r * 0.4, r, r * 0.3, r, r * 0.45); x.arc(0, r * 0.45, r, 0, Math.PI); x.bezierCurveTo(-r, r * 0.3, -r * 0.9, -r * 0.4, 0, -r * 1.5); x.fill();
  x.restore();
}
// doctor: a green cross badge
function cross(X, Y, s, a, c = GREEN) {
  if (a <= 0) return;
  const k = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s * k, s * k);
  x.fillStyle = "rgba(18,10,42,0.92)"; x.strokeStyle = c; x.lineWidth = 12; glow(c, 20);
  x.beginPath(); x.arc(0, 0, 130, 0, 6.28); x.fill(); x.stroke();
  x.fillStyle = c; rr(-26, -80, 52, 160, 14); x.fill(); rr(-80, -26, 160, 52, 14); x.fill();
  x.restore();
}

const DUE = 4;
function draw(t) {
  const { id, u, d } = sceneOf(t);
  curU = u; curT = t;
  x.setTransform(1, 0, 0, 1, 0, 0);
  sky(t);
  const cut = 1 - sm(-LEAD, 0.22 - LEAD, u);
  const z = 1 + 0.035 * cl(u / Math.max(1, d)) + 0.05 * cut * cut;
  x.save(); x.translate(CX, 900); x.scale(z, z); x.translate(-CX, -900);

  if (id === "s1") {
    // first cramp: bolt + meter starts to rise; the heat pad sits cold, "PEAK?" at the top of the meter
    const Cr = on("s1", "cramp", u, 0.05, 0.3), Pe = on("s1", "peak", u, 0.05, 0.3), He = on("s1", "heat", u, 0.05, 0.3);
    meter(300, 860, lerp(0.1, 0.35, sm(at("s1", "cramp"), d, u)), sm(0, 0.3, u));
    bolt(300, 1150, 0.7, Cr);
    tag("FIRST CRAMP", 300, 570, RED, Cr, 38);
    tag("PEAK?", 450, 680, RED, Pe, 44);
    heatPad(700, 900, 0.85, sm(0.1, 0.5, u), He * 0.4);
    tag("HEAT", 700, 1060, GOLD, He, 44);
  }
  if (id === "s2") {
    // "it's fine": meter creeps up while you keep going (arrow away from the pad)
    const Fi = on("s2", "fine", u, 0.05, 0.3), Ke = on("s2", "keep", u, 0.05, 0.3);
    meter(300, 860, lerp(0.35, 0.62, sm(0, d, u)), 1);
    heatPad(700, 900, 0.85, 1 - 0.6 * Ke, 0);
    tag("IT'S FINE", 300, 580, RED, Fi, 44);
    tag("KEEP GOING", 700, 1080, RED, Ke, 42);
    bolt(300, 1150, 0.5, sm(0, 0.2, u) * (0.6 + 0.4 * Math.sin(u * 9)));
  }
  if (id === "s3") {
    // an hour later: clock, meter shoots to the top, curled up on the couch
    const Ho = on("s3", "hour", u, 0.05, 0.3), Fu = on("s3", "full", u, 0.05, 0.35), Cu = on("s3", "curled", u, 0.1, 0.4);
    const shk = Fu * 8 * Math.sin(u * 40) * (1 - sm(0, 0.6, u - at("s3", "full")));
    clock(260, 640, 90, sm(0, at("s3", "later") + 0.3, u), Ho);
    tag("+1 HOUR", 260, 780, RED, Ho, 40);
    meter(760, 760, lerp(0.62, 1, Fu), 1, shk);
    tag("FULL STRENGTH", 640, 1020, RED, Fu * (1 - Cu), 40);
    couch(CX, 1100, Cu, Cu);
    bolt(760, 560, 0.55, Fu);
  }
  if (id === "s4") {
    // tracker: week row, the due day gets a drop; the heat pad comes out ready
    const Ch = on("s4", "check", u, 0.05, 0.3), Du = on("s4", "due", u, 0.05, 0.3), He = on("s4", "heat", u, 0.05, 0.3), Re = on("s4", "ready", u, 0.05, 0.3);
    phone(CX, 720, 860, 360, sm(0, 0.3, u));
    moon(CX - 330, 600, 28, Ch);
    tag("YOUR CYCLE", CX + 40, 600, VIOLET, Ch, 34);
    for (let i = 0; i < 7; i++) cell(i, 740, i === DUE ? RED : VIOLET, cl(sm(0.05, 0.6, u) * 7 - i * 0.6), i === DUE ? Du : 0);
    drop(DX(DUE), 740, 22, Du);
    tag("DUE", DX(DUE), 850, RED, Du, 36);
    heatPad(CX, 1030, 0.6, He, He * 0.3);
    tag("READY", CX + 250, 1030, GREEN, Re, 42);
  }
  if (id === "s5") {
    // first twinge: wrap the warm pad in a towel, lower belly; the meter stays low and green
    const Tw = on("s5", "twinge", u, 0.05, 0.3), Wr = on("s5", "wrap", u, 0.05, 0.3), To = on("s5", "towel", u, 0.1, 0.5), Be = on("s5", "belly", u, 0.05, 0.3);
    meter(250, 860, lerp(0.14, 0.12, Be), 1);
    bolt(250, 1150, 0.4, Tw * (1 - To));
    tag("FIRST TWINGE", 300, 570, GREEN, Tw, 36);
    heatPad(680, 860, 0.85, 1, Wr, To);
    tag("TOWEL", 680, 650, VIOLET, To, 40);
    tag("LOWER BELLY", 660, 1080, GREEN, Be, 40);
    check(250, 1150, 0.5, Be);
  }
  if (id === "s6") {
    // severe pain -> doctor
    const Se = on("s6", "severe", u, 0.05, 0.3), Do = on("s6", "doctor", u, 0.05, 0.3);
    meter(260, 860, lerp(0.6, 0.95, Se), sm(0, 0.2, u));
    tag("SEVERE", 260, 580, RED, Se, 42);
    cross(680, 860, 1, Do);
    tag("DOCTOR", 680, 1060, GREEN, Do, 44);
  }
  if (id === "s7") {
    const Fi = on("s7", "first", u, 0.05, 0.3);
    heatPad(CX, 1110, 0.6, sm(0, 0.3, u), 1, 0);
    check(CX + 260, 1100, 0.45, Fi);
  }
  x.restore();

  if (id === "s1") words(["NEVER WAIT", "FOR THE PEAK"], RED, 380, 0.0, 1, 140, Math.max(flash(u, 0.05), flash(u, at("s1", "never"))));
  if (id === "s2") words(["IT'S FINE...", "KEEP GOING"], RED, 400, 0.0, 1, 140, flash(u, at("s2", "fine")) * 0.6);
  if (id === "s3") words(["AN HOUR", "LATER"], RED, 380, 0.0, 1, 140, flash(u, at("s3", "full")) * 0.6);
  if (id === "s4") words(["KNOW WHEN", "IT'S DUE"], GREEN, 400, 0.0, 1, 140, flash(u, at("s4", "due")) * 0.6);
  if (id === "s5") words(["FIRST TWINGE?", "HEAT ON"], GREEN, 380, 0.0, 1, 140, flash(u, at("s5", "wrap")) * 0.6);
  if (id === "s6") words(["SEVERE PAIN?", "SEE A DOCTOR"], VIOLET, 400, 0.0, 1, 140, flash(u, at("s6", "doctor")) * 0.6);
  if (id === "s7") {
    words(["FIRST TWINGE?"], ORANGE, 560, 0.0, 1, 130, flash(u, at("s7", "first")));
    words(["HEAT IT EARLY."], ORANGE, 790, at("s7", "heat") - 0.05, 1, 130, flash(u, at("s7", "early")));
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
window.__hf.buildReady["luna-heat-early"] = Promise.resolve().then(() => draw(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => draw(e.detail.time));
