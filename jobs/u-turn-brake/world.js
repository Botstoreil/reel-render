// u-turn-brake (Apex 70, TikTok, NEVER) - SAFETY CARD style: cream paper, flat inked illustration like an airline safety
// card, a U-turn path drawn on a car-park plan with the bike seen from above, and a small "controls" panel (clutch lever,
// front lever, rear pedal) that lights the control in use. s2-s3 red bike: full lock + front lever, the front tucks, the
// bike slides out and drops, red X stamp. s4-s6 green bike: clutch + rear brake glow, smooth arc, head turned with a gaze
// line to a FINISH target. Time only from hf-seek.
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
const back = (a, b, v) => { const t = cl((v - a) / (b - a)); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const flash = (u, T) => Math.max(0, 1 - Math.abs(u - T) / 0.25);
const lerp = (a, b, k) => a + (b - a) * k;
const sceneOf = (t) => { let id = IDS[0]; for (const k of IDS) if (t >= S[k][0]) id = k; return { id, u: t - S[id][0] - LEAD, d: S[id][1] }; };

const cv = document.getElementById("world");
const x = cv.getContext("2d");
const RED = "#e8323f", GREEN = "#14a865", VIOLET = "#6b4ce0", ORANGE = "#f28a12", WHITE = "#fffdf6", INK = "#1b2333", PAPER = "#f3ecd9", ASH = "#cfc4a8";
const FONT = (px) => `900 ${px}px Inter, Arial, sans-serif`;
function rr(X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
function mix(a, b, k) { const A = hx(a), B = hx(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], k))).join(",")})`; }
const rgba = (h, a) => { const [r, g, b] = hx(h); return `rgba(${r},${g},${b},${a})`; };

let curU = 0;
function words(lines, color, cy, t0, a = 1, maxPx = 150, flashK = 0) {
  if (a <= 0) return;
  x.save(); x.textAlign = "center"; x.textBaseline = "middle"; x.lineJoin = "round";
  const sizes = lines.map((L) => { x.font = FONT(100); return Math.min(maxPx, (830 / x.measureText(L).width) * 100); });
  const tot = sizes.reduce((s, p) => s + p * 1.06, 0);
  let y = cy - tot / 2, wi = 0;
  lines.forEach((L, li) => {
    const px = sizes[li]; x.font = FONT(px);
    const parts = L.split(" "), sp = x.measureText(" ").width;
    const ws = parts.map((p) => x.measureText(p).width), full = ws.reduce((s, w) => s + w, 0) + sp * (parts.length - 1);
    let X = 510 - full / 2; const Y = y + px * 0.53;
    parts.forEach((p, i) => {
      const s0 = t0 + wi * 0.07, kk = back(s0, s0 + 0.3, curU), o = sm(s0, s0 + 0.1, curU);
      x.save(); x.translate(X + ws[i] / 2, Y + (1 - kk) * 30); x.scale(0.5 + 0.5 * kk, 0.5 + 0.5 * kk); x.globalAlpha = a * o;
      x.lineWidth = Math.max(12, px * 0.16); x.strokeStyle = WHITE; x.strokeText(p, 0, 0);
      x.fillStyle = flashK > 0.05 ? mix(color, INK, flashK * 0.5) : color; x.fillText(p, 0, 0);
      x.restore();
      X += ws[i] + sp; wi++;
    });
    y += px * 1.06;
  });
  x.restore();
}
const TY = 330;
function tag(txt, X, Y, color, a, px = 56) {
  if (a <= 0) return;
  x.save(); x.font = FONT(px);
  const w = x.measureText(txt).width + 56, h = px * 1.6, s = 0.7 + 0.3 * back(0, 1, a);
  X = cl(X, 80 + w / 2, 925 - w / 2); Y = cl(Y, 300, 1360);
  x.translate(X, Y); x.scale(s, s); x.globalAlpha = Math.min(1, a * 1.5);
  x.fillStyle = rgba(INK, 0.25); rr(-w / 2 + 8, -h / 2 + 10, w, h, 10); x.fill();     // flat print shadow
  x.fillStyle = color; rr(-w / 2, -h / 2, w, h, 10); x.fill();
  x.strokeStyle = INK; x.lineWidth = 6; rr(-w / 2, -h / 2, w, h, 10); x.stroke();
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = WHITE; x.fillText(txt, 0, 3);
  x.restore();
}

// ---------- the card ----------
const PX = 90, PY = 440, PW = 840, PH = 900;           // main panel
function card(t) {
  x.fillStyle = PAPER; x.fillRect(0, 0, 1080, 1920);
  x.fillStyle = rgba(INK, 0.06); for (let y = 0; y < 1920; y += 36) for (let X = (y / 36) % 2 ? 18 : 0; X < 1080; X += 36) x.fillRect(X, y, 3, 3);
  x.fillStyle = "#e7dec6"; rr(PX, PY, PW, PH, 26); x.fill();
  x.strokeStyle = INK; x.lineWidth = 7; rr(PX, PY, PW, PH, 26); x.stroke();
  // car-park bays along the top edge
  x.strokeStyle = rgba(INK, 0.35); x.lineWidth = 5;
  for (let i = 0; i < 7; i++) { const X = PX + 60 + i * 110; x.beginPath(); x.moveTo(X, PY + 20); x.lineTo(X, PY + 170); x.stroke(); }
  x.font = FONT(26); x.fillStyle = rgba(INK, 0.55); x.textAlign = "left"; x.textBaseline = "top"; x.fillText("SLOW TURNS  /  SAFETY CARD", PX, PY + PH + 22);
  void t;
}
// U path: up the left arm, half circle over the top, down the right arm
const AX = 330, BX = 690, TOPY = 820, BOTY = 1260, RC = (BX - AX) / 2, CCX = (AX + BX) / 2;
const L1 = BOTY - TOPY, LA = Math.PI * RC, LT = 2 * L1 + LA;
function pos(p) {
  const s = cl(p) * LT;
  if (s < L1) return [AX, BOTY - s, -Math.PI / 2];
  if (s < L1 + LA) { const a = Math.PI + (s - L1) / RC; return [CCX + Math.cos(a) * RC, TOPY + Math.sin(a) * RC, a + Math.PI / 2]; }
  return [BX, TOPY + (s - L1 - LA), Math.PI / 2];
}
function pathLine(a, col) {
  x.save(); x.globalAlpha = a; x.strokeStyle = col; x.lineWidth = 8; x.setLineDash([26, 18]);
  x.beginPath(); x.moveTo(AX, BOTY); x.lineTo(AX, TOPY); x.arc(CCX, TOPY, RC, Math.PI, 0); x.lineTo(BX, BOTY); x.stroke();
  x.setLineDash([]);
  x.fillStyle = col; x.beginPath(); x.moveTo(BX - 26, BOTY - 10); x.lineTo(BX + 26, BOTY - 10); x.lineTo(BX, BOTY + 30); x.closePath(); x.fill();
  x.restore();
}
function bike(X, Y, head, c, steer = 0, tilt = 0, look = 0) {   // top view, nose along `head`
  x.save(); x.translate(X, Y); x.rotate(head); x.scale(1.9, 1.9);
  const w = 1 + tilt * 1.6;                                    // a fallen bike shows its full side: wider
  x.fillStyle = rgba(INK, 0.2); rr(-52, -16 * w + 6, 104, 32 * w, 14); x.fill();
  x.save(); x.translate(40, 0); x.rotate(steer); x.fillStyle = INK; rr(-16, -6, 32, 12, 6); x.fill(); x.restore(); // front wheel
  x.fillStyle = INK; rr(-58, -7, 30, 14, 6); x.fill();                                                        // rear wheel
  x.fillStyle = c; x.beginPath(); x.moveTo(36, 0); x.lineTo(14, -18 * w); x.lineTo(-38, -15 * w); x.lineTo(-46, 0); x.lineTo(-38, 15 * w); x.lineTo(14, 18 * w); x.closePath(); x.fill();
  x.strokeStyle = INK; x.lineWidth = 4; x.stroke();
  x.save(); x.translate(30, 0); x.rotate(steer); x.strokeStyle = INK; x.lineWidth = 6; x.beginPath(); x.moveTo(0, -26); x.lineTo(0, 26); x.stroke(); x.restore(); // bars
  x.fillStyle = WHITE; x.beginPath(); x.arc(-6, 0, 12, 0, Math.PI * 2); x.fill(); x.strokeStyle = INK; x.lineWidth = 4; x.stroke(); // helmet
  x.strokeStyle = INK; x.lineWidth = 5; x.beginPath(); x.moveTo(-6, 0); x.lineTo(-6 + Math.cos(-look) * 18, Math.sin(-look) * 18); x.stroke(); // visor tick = where he looks
  x.restore();
}
// controls panel: bar with clutch (left) and front brake (right) levers, rear pedal below
function controls(a, on) {
  if (a <= 0) return;
  const X = 510, Y = 1100, s = 0.8 * (0.7 + 0.3 * back(0, 1, a));   // round 2: panel covered the bike on the left arm
  x.save(); x.translate(X, Y); x.scale(s, s); x.globalAlpha = cl(a * 1.4);
  x.fillStyle = WHITE; rr(-150, -120, 300, 250, 18); x.fill(); x.strokeStyle = INK; x.lineWidth = 6; rr(-150, -120, 300, 250, 18); x.stroke();
  x.strokeStyle = INK; x.lineWidth = 12; x.lineCap = "round"; x.beginPath(); x.moveTo(-120, -60); x.lineTo(120, -60); x.stroke();
  const lever = (sx, key, label) => {
    const c = on[key] || ASH, sq = on[key] ? 0.35 : 0;
    x.save(); x.translate(sx * 70, -52); x.rotate(sx * (0.15 + sq));
    x.fillStyle = c; rr(sx > 0 ? 0 : -86, -6, 86, 18, 8); x.fill(); x.strokeStyle = INK; x.lineWidth = 4; x.stroke(); x.restore();
    x.font = FONT(24); x.fillStyle = on[key] ? on[key] : rgba(INK, 0.5); x.textAlign = "center"; x.fillText(label, sx * 80, -88);
  };
  lever(-1, "clutch", "CLUTCH"); lever(1, "front", "FRONT");
  const pc = on.rear || ASH;
  x.fillStyle = pc; rr(-50, 50, 100, 26, 10); x.fill(); x.strokeStyle = INK; x.lineWidth = 4; x.stroke();
  x.font = FONT(24); x.fillStyle = on.rear ? on.rear : rgba(INK, 0.5); x.textAlign = "center"; x.fillText("REAR", 0, 108);
  x.restore();
}
function stampX(X, Y, a) {
  if (a <= 0) return;
  x.save(); x.translate(X, Y); const s = 1.6 - 0.6 * back(0, 1, a); x.scale(s, s); x.globalAlpha = cl(a * 1.3);
  x.strokeStyle = RED; x.lineWidth = 26; x.lineCap = "round"; x.beginPath(); x.moveTo(-80, -80); x.lineTo(80, 80); x.moveTo(80, -80); x.lineTo(-80, 80); x.stroke();
  x.restore();
}

function frame(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  let p = 0, col = RED, steer = 0, tilt = 0, look = 0, ctrlA = 0, on = {}, pathA = 0.35, pathC = INK;
  let off = [0, 0], spin = 0;
  const L = [];

  if (id === "s1") { p = lerp(0, 0.22, cl(u / d)); }
  if (id === "s2") {
    const Tu = at("s2", "turn"), Sq = at("s2", "squeeze"), Fr = at("s2", "front");
    p = lerp(0.22, 0.34, cl(u / d)); steer = 0.75 * sm(Tu, Tu + 0.6, u); ctrlA = sm(Sq - 0.4, Sq, u);
    if (u > Fr) on.front = RED;
    L.push(() => tag("FULL LOCK", 510, TY, RED, sm(Tu - 0.1, Tu + 0.15, u) * (1 - sm(Sq - 0.25, Sq - 0.05, u)), 60));
    L.push(() => tag("FRONT BRAKE", 510, TY, RED, sm(Sq - 0.1, Sq + 0.15, u), 60));
  }
  if (id === "s3") {
    const Tk = at("s3", "tucks"), Dr = at("s3", "drops"), Si = at("s3", "side");
    p = 0.34 + 0.02 * sm(0, Tk, u); steer = 0.75 + 0.3 * sm(Tk - 0.2, Tk + 0.1, u); ctrlA = 1 - sm(Dr, Dr + 0.3, u); on.front = RED;
    const k = sm(Tk - 0.1, Si + 0.2, u); off = [-60 * k, -50 * k]; spin = -0.9 * k; tilt = sm(Dr - 0.2, Si, u);
    L.push(() => tag("FRONT TUCKS", 510, TY, RED, sm(Tk - 0.15, Tk + 0.1, u) * (1 - sm(Dr - 0.25, Dr - 0.05, u)), 60));
    L.push(() => tag("BIKE GOES DOWN", 510, TY, RED, sm(Dr - 0.1, Dr + 0.15, u), 58));
    L.push(() => { const P = pos(p); stampX(P[0] + off[0], P[1] + off[1], sm(Si - 0.05, Si + 0.25, u)); });
    L.push(() => { const P = pos(0.35), a = sm(Tk - 0.1, Tk + 0.3, u); if (a <= 0) return; x.save(); x.globalAlpha = a; x.strokeStyle = INK; x.lineWidth = 5; for (const o of [-10, 10]) { x.beginPath(); x.moveTo(P[0] + o, P[1]); x.lineTo(P[0] + o - 60 * k, P[1] - 50 * k); x.stroke(); } x.restore(); });
  }
  if (id === "s4" || id === "s5" || id === "s6") {
    col = GREEN; pathA = 0.75; pathC = GREEN;
    const d4 = S.s4[1], d5 = S.s5[1];
    if (id === "s4") p = lerp(0, 0.18, cl(u / d4));
    if (id === "s5") p = lerp(0.18, 0.38, cl(u / d5));   // round 2: head turn must happen mid-turn
    if (id === "s6") p = lerp(0.38, 1, cl(u / d));
    steer = p > L1 / LT && p < (L1 + LA) / LT ? 0.35 : 0;
  }
  if (id === "s4") {
    const Cl = at("s4", "clutch"), Re = at("s4", "rear");
    ctrlA = sm(Cl - 0.4, Cl, u); if (u > Cl) on.clutch = GREEN; if (u > Re) on.rear = GREEN;
    L.push(() => tag("CLUTCH", 510, TY, GREEN, sm(Cl - 0.1, Cl + 0.15, u) * (1 - sm(Re - 0.25, Re - 0.05, u)), 64));
    L.push(() => tag("+ LITTLE REAR BRAKE", 510, TY, GREEN, sm(Re - 0.1, Re + 0.15, u), 50));
  }
  if (id === "s5") {
    const Sl = at("s5", "slip"), Dr = at("s5", "drag"), Ke = at("s5", "keep");
    ctrlA = 1 - sm(d - 0.3, d, u); on.clutch = GREEN; on.rear = GREEN;
    L.push(() => tag("SLIP THE CLUTCH", 510, TY, GREEN, sm(Sl - 0.1, Sl + 0.15, u) * (1 - sm(Dr - 0.25, Dr - 0.05, u)), 56));
    L.push(() => tag("DRAG THE REAR", 510, TY, GREEN, sm(Dr - 0.1, Dr + 0.15, u) * (1 - sm(Ke - 0.25, Ke - 0.05, u)), 56));
    L.push(() => tag("ENGINE STAYS ON", 510, TY, VIOLET, sm(Ke - 0.1, Ke + 0.15, u), 56));
  }
  if (id === "s6") {
    const He = at("s6", "head"), Lo = at("s6", "look"), Fi = at("s6", "finish");
    look = -1.2 * sm(He - 0.2, He + 0.2, u);
    L.push(() => tag("TURN YOUR HEAD", 510, TY, VIOLET, sm(-0.1, 0.15, u) * (1 - sm(Lo - 0.25, Lo - 0.05, u)), 56));
    L.push(() => tag("LOOK AT THE EXIT", 510, TY, GREEN, sm(Lo - 0.1, Lo + 0.15, u), 56));
    L.push(() => { // gaze line to the finish target
      const a = sm(He, He + 0.3, u); if (a <= 0) return; const P = pos(p), T = [BX, BOTY + 20];
      x.save(); x.globalAlpha = a; x.strokeStyle = VIOLET; x.lineWidth = 7; x.setLineDash([18, 12]); x.beginPath(); x.moveTo(P[0], P[1]); x.lineTo(T[0], T[1]); x.stroke(); x.setLineDash([]);
      x.fillStyle = rgba(GREEN, 0.25); x.beginPath(); x.arc(T[0], T[1], 60 + 8 * flash(u, Fi), 0, Math.PI * 2); x.fill(); x.strokeStyle = GREEN; x.lineWidth = 8; x.stroke();
      x.font = FONT(30); x.fillStyle = GREEN; x.textAlign = "center"; x.fillText("FINISH", T[0], T[1] - 80); x.restore();
    });
  }
  if (id === "s7" || id === "s8") { col = GREEN; p = 1; pathA = 0.75; pathC = GREEN; }

  card(t);
  pathLine(pathA, pathC);
  const P = pos(p);
  bike(P[0] + off[0], P[1] + off[1], P[2] + spin, col, steer, tilt, look);
  controls(ctrlA, on);
  L.forEach((f) => f());

  if (id === "s1") words(["NEVER TOUCH THE", "FRONT BRAKE"], RED, 380, -0.6, 1, 150, Math.max(flash(u, at("s1", "never")), flash(u, at("s1", "front"))));
  if (id === "s7") {
    x.save(); x.fillStyle = rgba(PAPER, 0.88); x.fillRect(0, 0, 1080, 1920); x.restore();
    words(["CLUTCH, REAR BRAKE"], ORANGE, 640, 0.0, 1, 150, flash(u, at("s7", "rear")));
    words(["HEAD TURNED."], ORANGE, 890, at("s7", "head") - 0.05, 1, 160, flash(u, at("s7", "turned")));
  }
  if (id === "s8") {
    x.save(); x.fillStyle = rgba(PAPER, 0.94); x.fillRect(0, 0, 1080, 1920); x.restore();
    const [c1 = "DOWNLOAD", c2 = "APEX"] = BRAND.cta || [];
    words([c1], INK, 720, 0.1, 1, 130);
    words([c2], RED, 920, 0.25, 1, 170);
    if (BRAND.sub) tag(BRAND.sub, 510, 1110, GREEN, sm(0.5, 0.75, u), 50);
  }
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["u-turn-brake"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
