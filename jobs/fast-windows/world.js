// fast-windows (DoFast 07, plan topic 5: comparing fasting windows).
// STYLE: FLAT 2D DIAL - light paper page, one big flat 24-hour clock that re-shapes per window (violet = fasting,
// green = eating, night band = sleep), a step ladder 12 > 14 > 16 > 18-20 under it. Same voice (af_heart) and brand
// card text. Time only from hf-seek.
const { S, W, LEAD, BRAND = {} } = window.__EV;
const IDS = Object.keys(S);
const at = (id, word, n = 1) => {
  const k = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
  const hits = W[id].words.filter((w) => k(w.text).startsWith(k(word)));
  if (!hits[n - 1]) throw new Error(`no word ${id}/${word}#${n}`);
  return hits[n - 1].start;
};
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const sm = (a, b, v) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const back = (a, b, v) => { const t = cl((v - a) / (b - a)); const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const lerp = (a, b, k) => a + (b - a) * k;
const sceneOf = (t) => { let id = IDS[0]; for (const k of IDS) if (t >= S[k][0]) id = k; return { id, u: t - S[id][0] - LEAD, d: S[id][1] }; };

const cv = document.getElementById("world");
const x = cv.getContext("2d");

// ===================== STYLE KIT: FLAT DIAL =====================
const PAPER = "#f5efe4", INK = "#1d2433", DIM = "#8a8f9c";
const FAST = "#5b4bdb", EAT = "#20b26b", NIGHT = "#26304a", RED = "#e8443a", AMBER = "#f2a01e", ORANGE = "#ff7a00";
const CX = 500, CY = 820, R = 250, TAU = Math.PI * 2;
const FONT = (px, w = 900) => `${w} ${px}px Inter, "Helvetica Neue", Arial, sans-serif`;
const ang = (h) => (h / 24) * TAU - Math.PI / 2; // midnight at the top

function rr(X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
function text(txt, X, Y, px, color = INK, w = 900, align = "center", a = 1) {
  if (a <= 0.01) return;
  x.save(); x.globalAlpha *= a; x.font = FONT(px, w); x.textAlign = align; x.textBaseline = "middle"; x.fillStyle = color; x.fillText(txt, X, Y); x.restore();
}
// text that pops in at T (scale overshoot), auto-shrunk to maxW
function pop(txt, X, Y, px, color, T, u, maxW = 820) {
  const k = back(T - 0.05, T + 0.25, u);
  if (k <= 0.01) return;
  x.save(); x.font = FONT(px); const w = x.measureText(txt).width; const f = Math.min(1, maxW / w);
  x.translate(X, Y); x.scale(k * f, k * f); x.globalAlpha *= cl(k * 3);
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = color; x.fillText(txt, 0, 0); x.restore();
}
function chip(txt, X, Y, color, a, px = 46, fg = "#fff") {
  if (a <= 0.01) return;
  x.save(); x.font = FONT(px); const w = x.measureText(txt).width + px * 1.2, h = px * 1.6;
  const s = back(0, 1, a);
  x.translate(X, Y); x.scale(s, s); x.globalAlpha *= cl(a * 2);
  rr(-w / 2, -h / 2, w, h, h / 2); x.fillStyle = color; x.fill();
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = fg; x.fillText(txt, 0, 3);
  x.restore();
}
function page() {
  x.fillStyle = PAPER; x.fillRect(0, 0, 1080, 1920);
  // flat paper grain: a few soft blocks of tone
  x.fillStyle = "rgba(29,36,51,0.035)";
  x.beginPath(); x.arc(980, 260, 260, 0, TAU); x.fill();
  x.beginPath(); x.arc(80, 1620, 300, 0, TAU); x.fill();
}
function arcBand(h0, h1, r0, r1, color) {
  if (h1 <= h0) return;
  x.beginPath(); x.arc(CX, CY, r1, ang(h0), ang(h1)); x.arc(CX, CY, r0, ang(h1), ang(h0), true); x.closePath();
  x.fillStyle = color; x.fill();
}
function moon(X, Y, r, color = "#fff", bg = NIGHT) {
  x.save(); x.fillStyle = color; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill();
  x.fillStyle = bg; x.beginPath(); x.arc(X + r * 0.45, Y - r * 0.3, r * 0.85, 0, TAU); x.fill(); x.restore();
}
// the dial: eating window [e0,e1] hours (fasting is the rest), optional sleep band 23-7
function dial(e0, e1, opt = {}) {
  const { scale = 1, sleep = 0, label = "", labelA = 1, eatA = 1 } = opt;
  x.save(); x.translate(CX, CY); x.scale(scale, scale); x.translate(-CX, -CY);
  // plate + shadow (flat offset shadow)
  x.fillStyle = "rgba(29,36,51,0.12)"; x.beginPath(); x.arc(CX + 14, CY + 18, R + 26, 0, TAU); x.fill();
  x.fillStyle = "#ffffff"; x.beginPath(); x.arc(CX, CY, R + 26, 0, TAU); x.fill();
  // fasting ring (full), then eating window on top
  arcBand(0, 24, R - 70, R, FAST);
  x.save(); x.globalAlpha *= eatA;
  if (e1 > e0) arcBand(e0, e1, R - 78, R + 8, EAT);
  x.restore();
  // sleep band inside
  if (sleep > 0.01) {
    x.save(); x.globalAlpha *= sleep;
    arcBand(23, 24, R - 120, R - 84, NIGHT); arcBand(0, 7, R - 120, R - 84, NIGHT);
    const mh = ang(3); moon(CX + Math.cos(mh) * (R - 102), CY + Math.sin(mh) * (R - 102), 15, "#fff", NIGHT);
    x.restore();
  }
  // hour ticks + 4 labels
  x.strokeStyle = "rgba(255,255,255,0.85)"; x.lineWidth = 4;
  for (let h = 0; h < 24; h++) { const a = ang(h), r0 = h % 6 ? R - 18 : R - 34; x.beginPath(); x.moveTo(CX + Math.cos(a) * r0, CY + Math.sin(a) * r0); x.lineTo(CX + Math.cos(a) * (R - 4), CY + Math.sin(a) * (R - 4)); x.stroke(); }
  [["12AM", 0], ["6AM", 6], ["12PM", 12], ["6PM", 18]].forEach(([s, h]) => { const a = ang(h); text(s, CX + Math.cos(a) * (R + 62), CY + Math.sin(a) * (R + 62), 30, DIM, 800); });
  // center label (e.g. 16:8)
  if (label) text(label, CX, CY + 4, 92, INK, 900, "center", labelA);
  x.restore();
}
// ladder of the four levels under the dial; lit = index 0..3 (fractional = moving), dot = climbing marker
const STEPS = ["12:12", "14:10", "16:8", "18:6+"];
function ladder(lit, a = 1, dotK = -1, base = 1180) {
  if (a <= 0.01) return;
  x.save(); x.globalAlpha *= a;
  const X0 = 150, w = 175;
  STEPS.forEach((s, i) => {
    const h = 50 + i * 34, X = X0 + i * w, on = cl(1 - Math.abs(lit - i));
    x.fillStyle = on > 0.5 ? (i === 3 ? RED : FAST) : "rgba(29,36,51,0.13)";
    rr(X, base - h, w - 16, h, 12); x.fill();
    text(s, X + (w - 16) / 2, base - h / 2 + 2, 34, on > 0.5 ? "#fff" : DIM, 900);
  });
  if (dotK >= 0) { // a ball that hops up the steps
    const i = Math.min(3, Math.floor(dotK)), f = dotK - i, hop = Math.sin(f * Math.PI) * 40;
    const Xb = X0 + (i + f) * w + (w - 16) / 2, Yb = base - (50 + Math.min(3, i + f) * 34) - 34 - hop;
    x.fillStyle = EAT; x.beginPath(); x.arc(Xb, Yb, 26, 0, TAU); x.fill();
  }
  x.restore();
}
function cross(X1, Y1, X2, Y2, k, color = RED) {
  if (k <= 0.01) return;
  x.save(); x.strokeStyle = color; x.lineWidth = 18; x.lineCap = "round";
  x.beginPath(); x.moveTo(X1, Y1); x.lineTo(lerp(X1, X2, k), lerp(Y1, Y2, k)); x.stroke(); x.restore();
}
// eating windows per level [start, end] in hours
const WIN = { w12: [8, 20], w14: [9, 19], w16: [12, 20], w18: [13, 19], w20: [14, 18] };
const mix = (A, B, k) => [lerp(A[0], B[0], k), lerp(A[1], B[1], k)];

function frame(t) {
  const { id, u } = sceneOf(t);
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, 1080, 1920);
  page();
  if (id === "s8") return cta(u);
  const enter = 1 - sm(-LEAD, 0.2 - LEAD, u);
  x.save(); x.translate(enter * 60, 0); x.globalAlpha = 1 - enter * 0.7;

  if (id === "s1") {
    // title from frame 1
    text("WHICH FAST", CX, 250, 118, INK, 900, "center", sm(-0.1, 0.15, u));
    const k = sm(0.05, 0.3, u);
    if (k > 0.01) { x.save(); x.font = FONT(130); const w = x.measureText("FITS YOU?").width + 50; rr(CX - w / 2, 315, w * k, 150, 24); x.fillStyle = ORANGE; x.fill(); x.restore(); }
    text("FITS YOU?", CX, 392, 130, "#fff", 900, "center", k);
    // the fast grows 12 > 16 > 20 on the words
    const T12 = at("s1", "twelve"), T16 = at("s1", "sixteen"), T20 = at("s1", "twenty");
    const fastH = u < T16 ? 12 : u < T20 ? lerp(12, 16, sm(T16, T16 + 0.2, u)) : lerp(16, 20, sm(T20, T20 + 0.2, u));
    const e0 = 8 + (fastH - 12) / 2 + 2, e1 = e0 + (24 - fastH);
    dial(Math.min(e0, 23), Math.min(e1, 24), { scale: 0.92 + 0.08 * back(T12 - 0.1, T12 + 0.3, u) });
    pop(`${Math.round(fastH)}H`, CX, CY, 140, INK, T12, u);
    chip("FAST", 300, 1185, FAST, sm(T12, T12 + 0.3, u), 44);
    chip("EAT", 700, 1185, EAT, sm(T12 + 0.15, T12 + 0.45, u), 44);
  }
  if (id === "s2") {
    const HA = at("s2", "hardest"), QU = at("s2", "quit"), JU = at("s2", "jump");
    pop("DON'T JUMP", CX, 300, 120, INK, JU, u);
    pop("TO THE HARDEST", CX, 420, 92, RED, HA, u);
    // ladder with a ball that leaps from the floor straight to the top step... and falls
    const X0 = 150, w = 175, base = 1100;
    STEPS.forEach((s, i) => {
      const h = 90 + i * 110, X = X0 + i * w;
      x.fillStyle = i === 3 ? RED : "rgba(91,75,219,0.85)"; rr(X, base - h, w - 16, h, 14); x.fill();
      text(s, X + (w - 16) / 2, base - h + 40, 34, "#fff", 900);
    });
    const jk = sm(JU + 0.1, HA + 0.2, u), fall = sm(QU - 0.5, QU, u);
    const sx = lerp(100, X0 + 3 * w + 80, jk), sy = lerp(1070, base - 420 - 40, jk) - Math.sin(jk * Math.PI) * 220 + fall * 400;
    x.fillStyle = AMBER; x.beginPath(); x.arc(sx + fall * 90, sy, 30, 0, TAU); x.fill();
    const qk = sm(QU - 0.1, QU + 0.15, u);
    chip("= QUIT", CX, 1165, RED, qk, 60);
  }
  if (id === "s3" || id === "s4" || id === "s5" || id === "s6") {
    // window scenes: the dial morphs from the previous window to this one on the first word
    const prev = { s3: WIN.w12, s4: WIN.w12, s5: WIN.w14, s6: WIN.w16 }[id];
    const cur = { s3: WIN.w12, s4: WIN.w14, s5: WIN.w16, s6: WIN.w18 }[id];
    let win = mix(prev, cur, sm(0, 0.35, u));
    let label = { s3: "12:12", s4: "14:10", s5: "16:8", s6: "18:6" }[id];
    if (id === "s6") { const TW = at("s6", "twenty"); win = mix(win, WIN.w20, sm(TW, TW + 0.35, u)); if (u > TW + 0.15) label = "20:4"; }
    const lit = { s3: 0, s4: 1, s5: 2, s6: 3 }[id];
    const sleep = id === "s3" ? sm(at("s3", "asleep") - 0.2, at("s3", "asleep") + 0.1, u) : 0;
    dial(win[0], win[1], { scale: 0.88 + 0.12 * back(-0.1, 0.25, u), sleep, label, labelA: sm(0, 0.15, u) });
    // headline per window
    if (id === "s3") {
      pop("12:12", CX, 280, 130, FAST, 0, u);
      pop("A GOOD START", CX, 410, 84, EAT, at("s3", "good"), u);
      chip("MOSTLY ASLEEP", CX, 1190, NIGHT, sm(at("s3", "asleep") - 0.1, at("s3", "asleep") + 0.2, u), 40);
    }
    if (id === "s4") {
      pop("14:10", CX, 280, 130, FAST, 0, u);
      pop("A SMALL STEP UP", CX, 410, 80, INK, at("s4", "small"), u);
      // the late-night snack slot (21:00-23:00) gets crossed out
      const SN = at("s4", "snack"), sk = sm(at("s4", "late") - 0.1, at("s4", "late") + 0.2, u);
      if (sk > 0.01) {
        // on the ring at ~22:00, inside the fasting band: the snack that 14:10 skips
        const a = ang(21.5), X = CX + Math.cos(a) * (R - 35), Y = CY + Math.sin(a) * (R - 35);
        x.save(); x.globalAlpha = sk; x.translate(X, Y); x.scale(back(0, 1, sk), back(0, 1, sk));
        x.fillStyle = "#fff"; x.beginPath(); x.arc(0, 0, 58, 0, TAU); x.fill();
        x.fillStyle = AMBER; x.beginPath(); x.arc(0, 0, 50, 0, TAU); x.fill();
        text("SNACK", 0, 2, 24, "#fff", 900);
        x.restore();
        const ck = sm(SN, SN + 0.2, u); cross(X - 50, Y - 50, X + 50, Y + 50, ck); cross(X + 50, Y - 50, X - 50, Y + 50, sm(SN + 0.08, SN + 0.28, u));
        chip("SKIP IT", CX, 1190, RED, sm(SN, SN + 0.25, u), 44);
      }
    }
    if (id === "s5") {
      pop("16:8", CX, 280, 130, FAST, 0, u);
      pop("POPULAR MIDDLE GROUND", CX, 410, 70, INK, at("s5", "popular"), u);
      // two meal plates inside the green window
      const MT = at("s5", "meals");
      [13, 18.5].forEach((h, i) => {
        const k = back(MT - 0.15 + i * 0.15, MT + 0.15 + i * 0.15, u);
        if (k <= 0.01) return;
        const a = ang(h), X = CX + Math.cos(a) * (R - 35), Y = CY + Math.sin(a) * (R - 35);
        x.save(); x.translate(X, Y); x.scale(k, k);
        x.fillStyle = "#fff"; x.beginPath(); x.arc(0, 0, 52, 0, TAU); x.fill();
        x.strokeStyle = EAT; x.lineWidth = 8; x.stroke();
        x.fillStyle = EAT; x.beginPath(); x.arc(0, 0, 24, 0, TAU); x.fill();
        x.restore();
      });
      chip("2 MEALS", CX, 1190, EAT, sm(at("s5", "two") - 0.05, at("s5", "two") + 0.25, u), 44);
    }
    if (id === "s6") {
      const TW = at("s6", "twenty");
      pop(u > TW + 0.15 ? "20:4" : "18:6", CX, 280, 130, RED, 0, u);
      pop("ADVANCED", CX, 410, 96, RED, at("s6", "advanced"), u);
      chip("NOT FOR WEEK ONE", CX, 1190, INK, sm(at("s6", "not") - 0.05, at("s6", "not") + 0.25, u), 44);
    }
  }
  if (id === "s7") {
    const ST = at("s7", "start"), MO = at("s7", "move"), SE = at("s7", "stays");
    pop("START WHERE", CX, 340, 110, ORANGE, ST, u);
    pop("IT'S EASY.", CX, 470, 120, ORANGE, at("s7", "easy"), u);
    pop("MOVE UP WHEN", CX, 640, 92, INK, MO, u);
    pop("IT STAYS EASY.", CX, 760, 92, INK, SE, u);
    // the ball climbs one step at a time
    const dk = lerp(0, 3, sm(MO, MO + 1.6, u));
    x.save(); x.translate(CX, 1100); x.scale(1.15, 1.15); x.translate(-CX, -1100);
    ladder(Math.floor(dk + 0.001), 1, dk, 1120);
    x.restore();
  }
  x.restore();
}

// s8 brand card, flat: DOWNLOAD / DOFAST block, LINK IN BIO chip, disclaimer
function cta(u) {
  const [c1 = "DOWNLOAD", c2 = "DOFAST"] = BRAND.cta || [];
  pop(c1, CX, 720, 130, INK, 0.05, u);
  const k2 = sm(0.25, 0.5, u);
  if (k2 > 0.01) {
    x.save(); x.font = FONT(170); const w = x.measureText(c2).width + 70;
    x.fillStyle = "rgba(29,36,51,0.15)"; rr(CX - w / 2 + 12, 880 - 105 + 14, w * k2, 210, 36); x.fill();
    x.fillStyle = EAT; rr(CX - w / 2, 880 - 105, w * k2, 210, 36); x.fill(); x.restore();
  }
  pop(c2, CX, 886, 170, "#fff", 0.3, u);
  if (BRAND.sub) chip(BRAND.sub, CX, 1060, FAST, sm(0.5, 0.8, u), 50);
  const dk = sm(at("s8", "general") - 0.1, at("s8", "general") + 0.15, u);
  text("GENERAL INFO, NOT MEDICAL ADVICE.", CX, 1170, 34, DIM, 800, "center", dk);
  text("HAVE A CONDITION? ASK A DOCTOR.", CX, 420, 34, DIM, 800, "center", dk);
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["fast-windows-dial"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
