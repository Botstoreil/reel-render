// luna-heavy-flow (Luna 20) - NIGHT SKY storybook style, helpers copied from luna-heat-early.
// Story: period much heavier than usual (2 drops -> 4 drops) -> "it's nothing", forget it (thought bubble fades, notes empty)
// -> next month heavy again, can't remember last time -> write it down that day, log the flow -> how often you change,
// how many days -> very heavy? show your notes to a doctor -> write it down, tell a doctor.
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
const STARS = (() => { const r = rng(20), a = []; for (let i = 0; i < 140; i++) a.push([r() * 1080, r() * 1920, 0.8 + r() * 2.4, r() * 6.28]); return a; })();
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
function phone(X, Y, w, h, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.fillStyle = "rgba(18,10,42,0.92)"; rr(X - w / 2, Y - h / 2, w, h, 54); x.fill();
  x.lineWidth = 8; x.strokeStyle = VIOLET; glow(VIOLET, 18); x.stroke();
  x.fillStyle = DIM; rr(X - 60, Y - h / 2 + 22, 120, 14, 7); x.fill(); x.restore();
}
function drop(X, Y, r, a, c = RED) {
  if (a <= 0) return;
  const s = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s); x.fillStyle = c; glow(c, 14);
  x.beginPath(); x.moveTo(0, -r * 1.5); x.bezierCurveTo(r * 0.9, -r * 0.4, r, r * 0.3, r, r * 0.45); x.arc(0, r * 0.45, r, 0, Math.PI); x.bezierCurveTo(-r, r * 0.3, -r * 0.9, -r * 0.4, 0, -r * 1.5); x.fill();
  x.restore();
}
// empty drop slot (outline only)
function slot(X, Y, r, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a) * 0.8; x.translate(X, Y); x.strokeStyle = DIM; x.lineWidth = 6;
  x.beginPath(); x.moveTo(0, -r * 1.5); x.bezierCurveTo(r * 0.9, -r * 0.4, r, r * 0.3, r, r * 0.45); x.arc(0, r * 0.45, r, 0, Math.PI); x.bezierCurveTo(-r, r * 0.3, -r * 0.9, -r * 0.4, 0, -r * 1.5); x.stroke();
  x.restore();
}
// flow row: 4 slots, the first `lit` (0..4, fractional) are filled drops
function flowRow(X, Y, lit, a, c = RED, r = 30, gap = 96) {
  for (let i = 0; i < 4; i++) {
    const dx = X + (i - 1.5) * gap;
    slot(dx, Y, r, a);
    drop(dx, Y, r, cl(a) * cl(lit - i), c);
  }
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
// thought bubble with a line of text inside; fade = how much it has faded away (0 = solid)
function bubble(X, Y, txt, a, fade = 0) {
  if (a <= 0) return;
  const k = 0.6 + 0.4 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a) * (1 - 0.85 * cl(fade)); x.translate(X, Y + 40 * cl(fade)); x.scale(k, k);
  x.fillStyle = "rgba(18,10,42,0.92)"; x.strokeStyle = VIOLET; x.lineWidth = 8; glow(VIOLET, 14);
  x.beginPath(); x.ellipse(0, 0, 330, 140, 0, 0, 6.28); x.fill(); x.stroke();
  for (const [bx, by, br] of [[-170, 190, 34], [-230, 265, 20]]) { x.beginPath(); x.arc(bx, by, br, 0, 6.28); x.fill(); x.stroke(); }
  x.shadowBlur = 0; x.font = FONT(64); x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = WHITE;
  x.fillText(txt, 0, 4);
  x.restore();
}
// empty notes card: dashed lines, nothing written
function emptyNotes(X, Y, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a);
  x.fillStyle = "rgba(18,10,42,0.9)"; rr(X - 260, Y - 150, 520, 300, 36); x.fill();
  x.lineWidth = 6; x.strokeStyle = DIM; x.stroke();
  x.setLineDash([22, 18]); x.lineWidth = 6;
  for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(X - 200, Y - 60 + i * 70); x.lineTo(X + 200, Y - 60 + i * 70); x.stroke(); }
  x.setLineDash([]); x.restore();
}
// small calendar cells row
const STEP = 112, CWD = 94;
const DX = (i) => CX - 3 * STEP + i * STEP;
function cell(Xc, Y, c, a, hi = 0, w = CWD) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a);
  x.fillStyle = hi > 0 ? mix("#1a0f36", c, 0.25 * cl(hi)) : "rgba(18,10,42,0.88)"; rr(Xc - w / 2, Y - w / 2, w, w, 18); x.fill();
  x.lineWidth = 4 + 4 * cl(hi); x.strokeStyle = hi > 0 ? c : DIM; glow(c, 6 + 18 * cl(hi)); x.stroke();
  x.restore();
}
// small clock icon
function clock(X, Y, r, k, a, c = GREEN) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.lineWidth = 8; x.strokeStyle = c; glow(c, 12);
  x.fillStyle = "rgba(18,10,42,0.9)"; x.beginPath(); x.arc(0, 0, r, 0, 6.28); x.fill(); x.stroke();
  x.lineCap = "round"; const ang = -Math.PI / 2 + k * Math.PI * 2;
  x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(ang) * r * 0.72, Math.sin(ang) * r * 0.72); x.stroke();
  x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -r * 0.45); x.stroke();
  x.restore();
}
// arrow from (x1,y1) to (x2,y2), drawn up to k
function arrow(x1, y1, x2, y2, k, c = GREEN) {
  if (k <= 0) return;
  const ex = lerp(x1, x2, cl(k)), ey = lerp(y1, y2, cl(k)), ang = Math.atan2(y2 - y1, x2 - x1);
  x.save(); x.strokeStyle = c; x.fillStyle = c; x.lineWidth = 14; x.lineCap = "round"; glow(c, 16);
  x.beginPath(); x.moveTo(x1, y1); x.lineTo(ex, ey); x.stroke();
  x.translate(ex, ey); x.rotate(ang); x.beginPath(); x.moveTo(18, 0); x.lineTo(-22, -24); x.lineTo(-22, 24); x.closePath(); x.fill();
  x.restore();
}
// a filled log line (bar) on the notes screen
function logBar(X, Y, w, k, a, c = GREEN) {
  if (a <= 0 || k <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.fillStyle = c; glow(c, 10); rr(X, Y - 12, w * cl(k), 24, 12); x.fill(); x.restore();
}

function draw(t) {
  const { id, u, d } = sceneOf(t);
  curU = u; curT = t;
  x.setTransform(1, 0, 0, 1, 0, 0);
  sky(t);
  const cut = 1 - sm(-LEAD, 0.22 - LEAD, u);
  const z = 1 + 0.035 * cl(u / Math.max(1, d)) + 0.05 * cut * cut;
  x.save(); x.translate(CX, 900); x.scale(z, z); x.translate(-CX, -900);

  if (id === "s1") {
    // usual flow = 2 violet drops; this month = 4 red drops, filling at "heavier"; "SHRUG IT OFF?" at "shrug"
    const Us = sm(0.05, 0.4, u), He = on("s1", "heavier", u, 0.05, 0.9), Sh = on("s1", "shrug", u, 0.05, 0.3);
    tag("USUAL", 250, 700, VIOLET, Us, 40);
    flowRow(640, 700, 2 * Us, Us, VIOLET, 28, 90);
    tag("THIS MONTH", 250, 900, RED, He, 40);
    flowRow(640, 900, 4 * He, He, RED, 28, 90);
    tag("SHRUG IT OFF?", CX, 1110, RED, Sh, 46);
  }
  if (id === "s2") {
    // "it's nothing" thought bubble, then it fades at "forget"; the notes stay empty
    const No = sm(-0.05, 0.25, u), Fo = on("s2", "forget", u, 0.05, 0.45);
    bubble(CX, 720, "IT'S NOTHING", No, Fo);
    emptyNotes(CX, 1110, sm(0.1, 0.5, u));
    tag("FORGOTTEN", CX, 1110, RED, Fo, 46);
  }
  if (id === "s3") {
    // next month in the calendar: heavy drops again; last time? empty box with a question mark
    const Mo = on("s3", "month", u, 0.05, 0.3), He = on("s3", "heavy", u, 0.05, 0.4), Re = on("s3", "remember", u, 0.05, 0.35);
    phone(CX, 720, 860, 330, sm(0, 0.3, u));
    tag("NEXT MONTH", CX, 615, VIOLET, Mo, 34);
    for (let i = 0; i < 7; i++) cell(DX(i), 740, i < 4 ? RED : VIOLET, cl(sm(0.05, 0.6, u) * 7 - i * 0.6), i < 4 ? He : 0);
    for (let i = 0; i < 4; i++) drop(DX(i), 740, 20, cl(He * 4 - i * 0.6));
    tag("HEAVY AGAIN", CX, 860, RED, He, 38);
    emptyNotes(CX, 1110, Re * 0.9);
    tag("LAST TIME?", CX, 1110, RED, Re, 50);
  }
  if (id === "s4" || id === "s5") {
    // the log: phone with DAY 1, a FLOW row (drops light up), then CHANGES (clock) and DAYS (cells) in s5
    const s4 = id === "s4";
    const ph = s4 ? sm(0, 0.3, u) : 1;
    phone(CX, 860, 820, 680, ph);
    moon(CX - 300, 590, 26, ph);
    tag("TODAY'S LOG", CX + 30, 590, VIOLET, ph, 34);
    const Wr = s4 ? sm(0.05, 0.35, u) : 1, Hv = s4 ? sm(at("s4", "down"), at("s4", "heavy") + 0.2, u) : 1;
    tag("FLOW", 250, 720, VIOLET, Wr, 36);
    flowRow(620, 720, 4 * Hv, Wr, RED, 26, 84);
    if (s4) { tag("HEAVY", 620, 810, RED, on("s4", "heavy", u, 0.0, 0.3), 34); check(800, 1080, 0.55, on("s4", "heavy", u, 0.0, 0.4)); }
    if (!s4) {
      const Of = on("s5", "often", u, 0.05, 0.3), Ch = on("s5", "change", u, 0.05, 0.3), Dy = on("s5", "days", u, 0.3, 0.3);
      tag("CHANGES", 280, 870, VIOLET, Of, 36);
      clock(560, 870, 46, sm(at("s5", "often"), at("s5", "and"), u), Of);
      logBar(630, 870, 220, Ch, Of);
      tag("DAYS", 250, 1010, VIOLET, on("s5", "many", u, 0.2, 0.3), 36);
      for (let i = 0; i < 6; i++) cell(420 + i * 82, 1010, GREEN, on("s5", "many", u, 0.2, 0.3), cl(Dy * 6 - i * 0.8), 66);
      check(CX, 1160, 0.5, on("s5", "days", u, 0.0, 0.4));
    }
  }
  if (id === "s6") {
    // very heavy? your notes -> doctor
    const Vh = on("s6", "heavy", u, 0.05, 0.3), Sh = on("s6", "show", u, 0.05, 0.3), No = on("s6", "notes", u, 0.05, 0.3), Do = on("s6", "doctor", u, 0.05, 0.3);
    tag("VERY HEAVY?", CX, 600, RED, Vh, 44);
    phone(290, 900, 320, 460, sm(0, 0.3, u));
    flowRow(290, 770, 4, sm(0, 0.3, u), RED, 18, 56);
    for (let i = 0; i < 3; i++) logBar(175, 870 + i * 70, 230, cl(sm(0.05, 0.6, u) * 3 - i * 0.7), sm(0, 0.3, u));
    tag("YOUR NOTES", 290, 1180, VIOLET, No, 36);
    arrow(480, 900, 590, 900, Sh, GREEN);
    cross(740, 900, 0.85, Do);
    tag("DOCTOR", 740, 1080, GREEN, Do, 44);
  }
  if (id === "s7") {
    const Wr = on("s7", "write", u, 0.05, 0.3), Te = on("s7", "tell", u, 0.05, 0.3);
    phone(CX - 190, 1040, 240, 280, sm(0, 0.3, u));
    flowRow(CX - 190, 975, 4, sm(0, 0.3, u), RED, 14, 44);
    for (let i = 0; i < 2; i++) logBar(CX - 280, 1060 + i * 56, 180, Wr, sm(0, 0.3, u));
    arrow(CX - 50, 1040, CX + 60, 1040, Te, GREEN);
    cross(CX + 190, 1040, 0.6, Te);
  }
  x.restore();

  if (id === "s1") words(["NEVER SHRUG OFF", "A HEAVY PERIOD"], RED, 400, 0.0, 1, 140, Math.max(flash(u, 0.05), flash(u, at("s1", "never"))));
  if (id === "s2") words(["\"IT'S NOTHING...\""], RED, 420, 0.0, 1, 130, flash(u, at("s2", "forget")) * 0.6);
  if (id === "s3") words(["NEXT MONTH:", "HEAVY AGAIN"], RED, 400, 0.0, 1, 140, flash(u, at("s3", "heavy")) * 0.6);
  if (id === "s4") words(["WRITE IT DOWN", "THAT DAY"], GREEN, 380, 0.0, 1, 140, flash(u, at("s4", "down")) * 0.6);
  if (id === "s5") words(["HOW OFTEN?", "HOW MANY DAYS?"], GREEN, 380, 0.0, 1, 140, flash(u, at("s5", "days")) * 0.6);
  if (id === "s6") words(["SHOW YOUR NOTES", "TO A DOCTOR"], VIOLET, 400, 0.0, 1, 140, flash(u, at("s6", "doctor")) * 0.6);
  if (id === "s7") {
    tag("HEAVIER THAN USUAL?", CX, 600, RED, sm(0, 0.25, u) * (1 - on("s7", "write", u, 0.25, 0.0)), 50);
    words(["WRITE IT DOWN."], ORANGE, 560, at("s7", "write") - 0.05, 1, 130, flash(u, at("s7", "down")));
    words(["TELL A DOCTOR."], ORANGE, 760, at("s7", "tell") - 0.05, 1, 130, flash(u, at("s7", "doctor")));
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
window.__hf.buildReady["luna-heavy-flow"] = Promise.resolve().then(() => draw(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => draw(e.detail.time));
