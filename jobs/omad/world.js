// omad (DoFast 08, plan topic 6: one meal a day - who it fits and who it does not).
// STYLE: FLAT 2D ILLUSTRATION - peach kitchen wall, a cartoon person at a coral table, top-down plates with food
// shapes. Same voice (af_heart) and brand card text as reels 2-5. Time only from hf-seek.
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

// ===================== STYLE KIT: FLAT ILLUSTRATION =====================
const WALL = "#ffe6d2", WALL2 = "#ffd9bd", INK = "#22223b", DIM = "#8d7f7a";
const TABLE = "#e07a5f", TABLE2 = "#b85c45", SHIRT = "#2a9d8f", SKIN = "#f2c19e", HAIR = "#3d2c29";
const FAST = "#5b4bdb", GREEN = "#2fa86a", RED = "#d62839", AMBER = "#f4a259", ORANGE = "#ff7a00";
const CX = 500, TY = 1080, TAU = Math.PI * 2;
const FONT = (px, w = 900) => `${w} ${px}px Inter, "Helvetica Neue", Arial, sans-serif`;

function rr(X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
function circ(X, Y, r, c) { x.fillStyle = c; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); }
function text(txt, X, Y, px, color = INK, w = 900, align = "center", a = 1) {
  if (a <= 0.01) return;
  x.save(); x.globalAlpha *= a; x.font = FONT(px, w); x.textAlign = align; x.textBaseline = "middle"; x.fillStyle = color; x.fillText(txt, X, Y); x.restore();
}
function pop(txt, X, Y, px, color, T, u, maxW = 840) {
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
function cross(X1, Y1, X2, Y2, k, color = RED, lw = 18) {
  if (k <= 0.01) return;
  x.save(); x.strokeStyle = color; x.lineWidth = lw; x.lineCap = "round";
  x.beginPath(); x.moveTo(X1, Y1); x.lineTo(lerp(X1, X2, k), lerp(Y1, Y2, k)); x.stroke(); x.restore();
}
function xmark(X, Y, s, k) { cross(X - s, Y - s, X + s, Y + s, sm(0, 0.5, k)); cross(X + s, Y - s, X - s, Y + s, sm(0.5, 1, k)); }
function check(X, Y, s, k, color = GREEN) {
  if (k <= 0.01) return;
  x.save(); x.strokeStyle = color; x.lineWidth = 16; x.lineCap = "round"; x.lineJoin = "round";
  const p = [[X - s, Y], [X - s * 0.3, Y + s * 0.7], [X + s, Y - s * 0.7]];
  x.beginPath(); x.moveTo(p[0][0], p[0][1]);
  const k1 = sm(0, 0.4, k), k2 = sm(0.4, 1, k);
  x.lineTo(lerp(p[0][0], p[1][0], k1), lerp(p[0][1], p[1][1], k1));
  if (k2 > 0) x.lineTo(lerp(p[1][0], p[2][0], k2), lerp(p[1][1], p[2][1], k2));
  x.stroke(); x.restore();
}
// kitchen: wall with a window and a shelf, table front
function room(tableA = 1) {
  x.fillStyle = WALL; x.fillRect(0, 0, 1080, 1920);
  x.fillStyle = WALL2; x.fillRect(0, 1250, 1080, 670);
  // window with a sun
  x.save(); x.globalAlpha = 0.55;
  rr(700, 520, 230, 260, 20); x.fillStyle = "#cfe9f2"; x.fill();
  circ(815, 610, 38, "#ffd166");
  x.strokeStyle = "#fff"; x.lineWidth = 12; x.beginPath(); x.moveTo(815, 520); x.lineTo(815, 780); x.moveTo(700, 650); x.lineTo(930, 650); x.stroke();
  x.restore();
  if (tableA > 0.01) {
    x.save(); x.globalAlpha = tableA;
    rr(70, TY, 860, 46, 14); x.fillStyle = TABLE; x.fill();
    x.fillStyle = TABLE2; x.fillRect(110, TY + 46, 780, 110);
    x.fillStyle = TABLE2; x.fillRect(130, TY + 156, 34, 60); x.fillRect(836, TY + 156, 34, 60);
    x.restore();
  }
}
// cartoon person behind the table; mood: smile | worry | flat ; arms: rest | up | chin
function person(X, s = 1, mood = "smile", arms = "rest", bob = 0) {
  const Y = TY - 250 * s + bob;
  x.save();
  // torso
  rr(X - 120 * s, Y, 240 * s, 260 * s, 70 * s); x.fillStyle = SHIRT; x.fill();
  // neck + head
  x.fillStyle = SKIN; x.fillRect(X - 22 * s, Y - 40 * s, 44 * s, 50 * s);
  circ(X, Y - 110 * s, 92 * s, SKIN);
  // hair
  x.fillStyle = HAIR; x.beginPath(); x.arc(X, Y - 125 * s, 96 * s, Math.PI * 1.02, Math.PI * 1.98); x.closePath(); x.fill();
  circ(X - 70 * s, Y - 130 * s, 34 * s, HAIR);
  // eyes
  circ(X - 32 * s, Y - 105 * s, 9 * s, INK); circ(X + 32 * s, Y - 105 * s, 9 * s, INK);
  // brows (worried = slanted)
  x.strokeStyle = HAIR; x.lineWidth = 7 * s; x.lineCap = "round"; x.beginPath();
  if (mood === "worry") { x.moveTo(X - 48 * s, Y - 128 * s); x.lineTo(X - 18 * s, Y - 138 * s); x.moveTo(X + 48 * s, Y - 128 * s); x.lineTo(X + 18 * s, Y - 138 * s); }
  else { x.moveTo(X - 46 * s, Y - 134 * s); x.lineTo(X - 18 * s, Y - 134 * s); x.moveTo(X + 46 * s, Y - 134 * s); x.lineTo(X + 18 * s, Y - 134 * s); }
  x.stroke();
  // mouth
  x.strokeStyle = INK; x.lineWidth = 7 * s; x.beginPath();
  if (mood === "smile") x.arc(X, Y - 78 * s, 26 * s, 0.15 * Math.PI, 0.85 * Math.PI);
  else if (mood === "worry") x.arc(X, Y - 50 * s, 22 * s, 1.2 * Math.PI, 1.8 * Math.PI);
  else { x.moveTo(X - 20 * s, Y - 66 * s); x.lineTo(X + 20 * s, Y - 66 * s); }
  x.stroke();
  // cheeks
  x.globalAlpha = 0.35; circ(X - 55 * s, Y - 80 * s, 14 * s, "#e76f51"); circ(X + 55 * s, Y - 80 * s, 14 * s, "#e76f51"); x.globalAlpha = 1;
  // arms
  x.strokeStyle = SHIRT; x.lineWidth = 46 * s; x.lineCap = "round"; x.beginPath();
  if (arms === "up") { x.moveTo(X - 100 * s, Y + 50 * s); x.lineTo(X - 190 * s, Y - 120 * s); x.moveTo(X + 100 * s, Y + 50 * s); x.lineTo(X + 190 * s, Y - 120 * s); }
  else if (arms === "chin") { x.moveTo(X - 100 * s, Y + 60 * s); x.lineTo(X - 160 * s, Y + 220 * s); x.moveTo(X + 100 * s, Y + 60 * s); x.lineTo(X + 40 * s, Y - 30 * s); }
  else { x.moveTo(X - 100 * s, Y + 60 * s); x.lineTo(X - 170 * s, Y + 235 * s); x.moveTo(X + 100 * s, Y + 60 * s); x.lineTo(X + 170 * s, Y + 235 * s); }
  x.stroke();
  // hands
  if (arms === "up") { circ(X - 190 * s, Y - 130 * s, 28 * s, SKIN); circ(X + 190 * s, Y - 130 * s, 28 * s, SKIN); }
  else if (arms === "chin") { circ(X - 160 * s, Y + 230 * s, 28 * s, SKIN); circ(X + 36 * s, Y - 40 * s, 28 * s, SKIN); }
  else { circ(X - 170 * s, Y + 240 * s, 28 * s, SKIN); circ(X + 170 * s, Y + 240 * s, 28 * s, SKIN); }
  x.restore();
}
// food shapes (flat)
function steak(X, Y, s) { x.save(); x.translate(X, Y); x.rotate(-0.25); rr(-60 * s, -36 * s, 120 * s, 72 * s, 30 * s); x.fillStyle = "#c0504d"; x.fill(); x.strokeStyle = "#f6d6c8"; x.lineWidth = 6 * s; x.beginPath(); x.moveTo(-30 * s, -20 * s); x.lineTo(-10 * s, 20 * s); x.moveTo(10 * s, -20 * s); x.lineTo(30 * s, 20 * s); x.stroke(); x.restore(); }
function egg(X, Y, s) { x.save(); x.fillStyle = "#fff"; x.beginPath(); x.ellipse(X, Y, 50 * s, 40 * s, 0.3, 0, TAU); x.fill(); circ(X + 4 * s, Y, 20 * s, "#ffbe0b"); x.restore(); }
function broccoli(X, Y, s) { x.save(); x.fillStyle = "#6a994e"; x.fillRect(X - 9 * s, Y, 18 * s, 40 * s); circ(X - 24 * s, Y - 6 * s, 26 * s, "#386641"); circ(X + 24 * s, Y - 6 * s, 26 * s, "#386641"); circ(X, Y - 26 * s, 30 * s, "#386641"); x.restore(); }
function carrot(X, Y, s) { x.save(); x.translate(X, Y); x.rotate(0.6); x.fillStyle = "#f3722c"; x.beginPath(); x.moveTo(-14 * s, -45 * s); x.lineTo(14 * s, -45 * s); x.lineTo(0, 50 * s); x.closePath(); x.fill(); x.fillStyle = "#6a994e"; x.fillRect(-10 * s, -64 * s, 8 * s, 22 * s); x.fillRect(2 * s, -64 * s, 8 * s, 22 * s); x.restore(); }
function rice(X, Y, s) { x.save(); circ(X, Y, 46 * s, "#f1e3c6"); x.fillStyle = "#fff"; for (let i = 0; i < 7; i++) { const a = i * 0.9; x.beginPath(); x.ellipse(X + Math.cos(a) * 24 * s, Y + Math.sin(a) * 20 * s, 9 * s, 5 * s, a, 0, TAU); x.fill(); } x.restore(); }
function apple(X, Y, s) { x.save(); circ(X - 14 * s, Y, 34 * s, "#e63946"); circ(X + 14 * s, Y, 34 * s, "#e63946"); x.fillStyle = "#6a994e"; x.beginPath(); x.ellipse(X + 10 * s, Y - 40 * s, 16 * s, 8 * s, -0.5, 0, TAU); x.fill(); x.restore(); }
function chipsBag(X, Y, s) {
  x.save(); x.translate(X, Y);
  x.fillStyle = "#ffbe0b"; x.beginPath(); x.moveTo(-70 * s, -90 * s);
  for (let i = 0; i <= 7; i++) x.lineTo(-70 * s + i * 20 * s, -90 * s + (i % 2 ? -12 : 0) * s);
  x.lineTo(70 * s, 90 * s); x.lineTo(-70 * s, 90 * s); x.closePath(); x.fill();
  circ(0, 0, 40 * s, "#e85d04"); text("CHIPS", 0, 2, 26 * s, "#fff");
  x.restore();
}
function cookie(X, Y, s) { x.save(); circ(X, Y, 44 * s, "#c68b59"); [[-14, -12], [12, -4], [-4, 16], [18, 18]].forEach(([a, b]) => circ(X + a * s, Y + b * s, 7 * s, "#5c3d2e")); x.restore(); }
// top-down plate
function plate(X, Y, r) {
  circ(X + 10, Y + 14, r + 6, "rgba(34,34,59,0.12)");
  circ(X, Y, r, "#ffffff"); x.strokeStyle = "#e9e2dc"; x.lineWidth = 6; x.beginPath(); x.arc(X, Y, r * 0.78, 0, TAU); x.stroke();
}
// pregnant silhouette, pill, age badge icons
function iconPreg(X, Y) { circ(X, Y - 46, 22, INK); x.fillStyle = INK; x.beginPath(); x.ellipse(X - 4, Y + 10, 26, 42, 0, 0, TAU); x.fill(); circ(X + 20, Y + 16, 26, INK); }
function iconPill(X, Y) { x.save(); x.translate(X, Y); x.rotate(-0.6); rr(-50, -22, 100, 44, 22); x.fillStyle = "#fff"; x.fill(); x.save(); x.beginPath(); x.rect(-50, -22, 50, 44); x.clip(); rr(-50, -22, 100, 44, 22); x.fillStyle = RED; x.fill(); x.restore(); x.strokeStyle = INK; x.lineWidth = 5; rr(-50, -22, 100, 44, 22); x.stroke(); x.restore(); }
function iconAge(X, Y) { circ(X, Y, 48, INK); text("-18", X, Y + 2, 40, "#fff"); }

function frame(t) {
  const { id, u } = sceneOf(t);
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, 1080, 1920);
  if (id === "s8") { room(0); return cta(u); }
  const noTable = id === "s3" || id === "s7";
  room(noTable ? 0 : 1);
  const enter = 1 - sm(-LEAD, 0.2 - LEAD, u);
  x.save(); x.translate(enter * 60, 0); x.globalAlpha = 1 - enter * 0.7;
  const bob = Math.sin(t * 3.2) * 5; // breathing

  if (id === "s1") {
    text("ONE MEAL", CX, 270, 128, INK, 900, "center", sm(-0.1, 0.12, u));
    const k = sm(0.05, 0.3, u);
    if (k > 0.01) { x.save(); x.font = FONT(130); const w = x.measureText("A DAY?").width + 60; rr(CX - w / 2, 340, w * k, 150, 26); x.fillStyle = ORANGE; x.fill(); x.restore(); }
    text("A DAY?", CX, 418, 130, "#fff", 900, "center", k);
    person(CX, 1, at("s1", "who") < u ? "flat" : "smile", at("s1", "who") < u ? "chin" : "rest", bob);
    // one big plate drops on the table at "meal"
    const MK = back(at("s1", "meal") - 0.1, at("s1", "meal") + 0.25, u);
    if (MK > 0.01) { x.save(); x.translate(CX, TY + 8); x.scale(1, 0.42 * MK); plate(0, 0, 200); steak(-60, -10, 1.2); broccoli(70, 10, 1.1); rice(10, -90, 1); x.restore(); }
    // a "?" bubble on "who"
    const QK = back(at("s1", "who") - 0.05, at("s1", "who") + 0.25, u);
    if (QK > 0.01) { x.save(); x.translate(780, 620); x.scale(QK, QK); circ(0, 0, 70, "#fff"); x.beginPath(); x.moveTo(-40, 50); x.lineTo(-70, 95); x.lineTo(-5, 66); x.fill(); text("?", 0, 4, 90, FAST); x.restore(); }
  }
  if (id === "s2") {
    pop("NOT FOR", CX, 280, 110, INK, at("s2", "not"), u);
    pop("BEGINNERS", CX, 400, 120, RED, at("s2", "beginners"), u);
    const HJ = at("s2", "hard");
    person(CX, 1, u > HJ - 0.1 ? "worry" : "flat", "rest", bob);
    // three small plates merge into one at "one"
    const TH = at("s2", "three"), ON = at("s2", "one");
    const mk = sm(ON - 0.1, ON + 0.35, u);
    [-300, 0, 300].forEach((dx, i) => {
      const k = back(TH - 0.1 + i * 0.12, TH + 0.2 + i * 0.12, u);
      if (k <= 0.01) return;
      const X = CX + dx * (1 - mk), a = i === 1 ? 1 : 1 - mk;
      if (a <= 0.01) return;
      x.save(); x.globalAlpha *= a; x.translate(X, TY + 8); x.scale(k, 0.42 * k);
      plate(0, 0, 110); [rice, egg, apple][i](0, 0, 0.9); x.restore();
    });
    if (mk > 0.5) { x.save(); x.translate(CX, TY + 8); x.scale(1 + 0.2 * mk, 0.42 * (1 + 0.2 * mk)); plate(0, 0, 130); steak(0, 0, 1); x.restore(); }
    text("3 MEALS", CX, 1220, 44, DIM, 900, "center", sm(TH, TH + 0.2, u) * (1 - mk));
    chip("HARD JUMP", CX, 560, RED, sm(HJ - 0.05, HJ + 0.25, u), 58);
  }
  if (id === "s3") {
    pop("SKIP IT IF", CX, 300, 120, RED, at("s3", "skip"), u);
    const rows = [["PREGNANT", iconPreg, at("s3", "pregnant")], ["DIABETES MEDS", iconPill, at("s3", "diabetes")], ["UNDER 18", iconAge, at("s3", "under")]];
    rows.forEach(([label, icon, T], i) => {
      const k = back(T - 0.15, T + 0.2, u);
      if (k <= 0.01) return;
      const Y = 560 + i * 210;
      x.save(); x.translate(CX, Y); x.scale(k, k); x.translate(-CX, -Y);
      rr(110, Y - 80, 780, 160, 40); x.fillStyle = "#fff"; x.fill();
      x.strokeStyle = RED; x.lineWidth = 8; rr(110, Y - 80, 780, 160, 40); x.stroke();
      icon(215, Y); text(label, 300, Y + 4, 64, INK, 900, "left");
      x.restore();
      xmark(830, Y, 30, sm(T + 0.1, T + 0.4, u));
    });
  }
  if (id === "s4") {
    pop("IT CAN SUIT", CX, 280, 112, GREEN, at("s4", "suit"), u);
    person(CX, 1, "smile", u > at("s4", "simple") ? "up" : "rest", bob);
    // a simple day bar: fasting all day, one green meal slot
    const AK = sm(at("s4", "already") - 0.1, at("s4", "already") + 0.3, u);
    if (AK > 0.01) {
      x.save(); x.globalAlpha *= AK;
      rr(140, 420, 720, 70, 35); x.fillStyle = FAST; x.fill();
      rr(560, 420, 120, 70, 0); x.fillStyle = GREEN; x.fill();
      text("ALREADY FASTING", CX, 540, 44, FAST, 900, "center");
      x.restore();
    }
    chip("SIMPLE DAY", 760, 640, GREEN, sm(at("s4", "simple") - 0.05, at("s4", "simple") + 0.25, u), 46);
    const PK = back(0, 0.3, u);
    x.save(); x.translate(CX, TY + 8); x.scale(PK, 0.42 * PK); plate(0, 0, 170); steak(-50, -10, 1.1); broccoli(60, 10, 1); x.restore();
  }
  if (id === "s5") {
    pop("THE HARD PART", CX, 280, 110, INK, at("s5", "hard"), u);
    person(CX, 1, "worry", "chin", bob);
    // the plate on the table, foods fly in and pile up over the rim
    const PR = at("s5", "protein"), NU = at("s5", "nutrients"), PL = at("s5", "plate");
    x.save(); x.translate(CX, TY + 8); x.scale(1, 0.42); plate(0, 0, 160); x.restore();
    const foods = [[steak, PR, -60, 980], [egg, PR + 0.2, 50, 960], [broccoli, NU, -110, 900], [carrot, NU + 0.15, 110, 900], [rice, NU + 0.3, -20, 860], [apple, PL - 0.3, 40, 790]];
    foods.forEach(([f, T, dx, Y], i) => {
      const k = sm(T - 0.1, T + 0.3, u);
      if (k <= 0.01) return;
      const sx = i % 2 ? 980 : 20, sy = 520;
      const X = lerp(sx, CX + dx, k), Yy = lerp(sy, Y, k) - Math.sin(k * Math.PI) * 120;
      f(X, Yy, 1);
    });
    chip("PROTEIN", 250, 560, FAST, sm(PR - 0.05, PR + 0.25, u), 42);
    chip("NUTRIENTS", 740, 560, GREEN, sm(NU - 0.05, NU + 0.25, u), 42);
    chip("ALL IN ONE PLATE", CX, 440, AMBER, sm(PL - 0.05, PL + 0.25, u), 46);
  }
  if (id === "s6") {
    pop("THAT ONE MEAL", CX, 280, 104, GREEN, at("s6", "meal"), u);
    person(CX, 0.8, "smile", "rest", bob);
    // the big plate seen from above, filled section by section
    const PX = CX, PY = 720, R = 210;
    const PK = back(-0.1, 0.25, u);
    x.save(); x.translate(PX, PY); x.scale(PK, PK); x.translate(-PX, -PY);
    plate(PX, PY, R);
    const PR = at("s6", "protein"), VE = at("s6", "vegetables"), RE = at("s6", "real");
    const kP = back(PR - 0.1, PR + 0.2, u), kV = back(VE - 0.1, VE + 0.2, u), kR = back(RE - 0.1, RE + 0.2, u);
    if (kP > 0.01) { steak(PX - 70, PY - 60, kP * 1.1); egg(PX - 40, PY + 50, kP * 0.9); }
    if (kV > 0.01) { broccoli(PX + 80, PY - 50, kV); carrot(PX + 100, PY + 60, kV); }
    if (kR > 0.01) { rice(PX + 10, PY + 120, kR * 0.9); }
    x.restore();
    chip("PROTEIN", 220, 470, FAST, sm(PR - 0.05, PR + 0.25, u), 42);
    chip("VEGETABLES", 760, 470, GREEN, sm(VE - 0.05, VE + 0.25, u), 42);
    chip("REAL FOOD", 230, 990, GREEN, sm(RE - 0.05, RE + 0.25, u), 42);
    // snacks get crossed out on "snacks"
    const SN = at("s6", "snacks");
    const sk = back(SN - 0.45, SN - 0.1, u);
    if (sk > 0.01) { x.save(); x.translate(780, 960); x.scale(sk, sk); chipsBag(-40, 0, 0.8); cookie(50, 40, 0.9); x.restore(); xmark(770, 965, 80, sm(SN, SN + 0.35, u)); }
  }
  if (id === "s7") {
    const TR = at("s7", "try"), ST = at("s7", "starting");
    pop("TRY 16:8 FIRST.", CX, 360, 108, ORANGE, TR, u);
    pop("OMAD COMES LATER.", CX, 500, 96, ORANGE, at("s7", "one"), u);
    // a path: 12:12 > 16:8 > OMAD, the marker stops on 16:8
    const nodes = [["12:12", 220], ["16:8", CX], ["OMAD", 780]];
    const Y = 820;
    x.save(); x.strokeStyle = "rgba(34,34,59,0.2)"; x.lineWidth = 14; x.setLineDash([24, 20]); x.beginPath(); x.moveTo(220, Y); x.lineTo(780, Y); x.stroke(); x.restore();
    nodes.forEach(([s, X], i) => {
      const on = i === 1;
      circ(X, Y, on ? 95 : 80, i === 2 ? "rgba(34,34,59,0.15)" : on ? FAST : "#fff");
      text(s, X, Y + 3, on ? 50 : 42, on ? "#fff" : i === 2 ? DIM : INK);
    });
    const mk = sm(TR, TR + 0.8, u);
    const mx = lerp(220, CX, mk);
    x.fillStyle = GREEN; x.beginPath(); x.moveTo(mx, Y - 115); x.lineTo(mx - 34, Y - 170); x.lineTo(mx + 34, Y - 170); x.closePath(); x.fill();
    chip("NOT A STARTING POINT", 780, 960, INK, sm(ST - 0.05, ST + 0.25, u), 34);
  }
  x.restore();
}

// s8 brand card (same as reels 2-5): DOWNLOAD / DOFAST block, LINK IN BIO chip, disclaimer
function cta(u) {
  const [c1 = "DOWNLOAD", c2 = "DOFAST"] = BRAND.cta || [];
  pop(c1, CX, 720, 130, INK, 0.05, u);
  const k2 = sm(0.25, 0.5, u);
  if (k2 > 0.01) {
    x.save(); x.font = FONT(170); const w = x.measureText(c2).width + 70;
    x.fillStyle = "rgba(34,34,59,0.15)"; rr(CX - w / 2 + 12, 880 - 105 + 14, w * k2, 210, 36); x.fill();
    x.fillStyle = GREEN; rr(CX - w / 2, 880 - 105, w * k2, 210, 36); x.fill(); x.restore();
  }
  pop(c2, CX, 886, 170, "#fff", 0.3, u);
  if (BRAND.sub) chip(BRAND.sub, CX, 1060, FAST, sm(0.5, 0.8, u), 50);
  const dk = sm(at("s8", "general") - 0.1, at("s8", "general") + 0.15, u);
  text("GENERAL INFO, NOT MEDICAL ADVICE.", CX, 1170, 34, DIM, 800, "center", dk);
  text("HAVE A CONDITION? ASK A DOCTOR.", CX, 420, 34, DIM, 800, "center", dk);
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["omad-flat"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
