// walk-around (Apex 74, TikTok, NEVER) - BLUEPRINT style: white line drawing of a bike on blue engineering paper with a
// checklist panel. s2-s3 red: started and gone without a look, the tail light is dead, a car outline closes in from
// behind when the rider stops, red X. s4-s6 green: a dotted walk-around loop with a 1-minute timer, each part lights and
// ticks on its word (tyres, chain, lights, brake light, levers), the dead tail light is fixed. Time only from hf-seek.
const { S, W, LEAD, BRAND = {} } = window.__EV;
const IDS = Object.keys(S);
const at = (id, word, n = 1, fb = 0.5) => {
  const k = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
  const hits = (W[id] ? W[id].words : []).filter((w) => k(w.text).startsWith(k(word)));
  return hits[n - 1] ? hits[n - 1].start : S[id][1] * fb;
};
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const sm = (a, b, v) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const back = (a, b, v) => { const t = cl((v - a) / (b - a)); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const flash = (u, T) => Math.max(0, 1 - Math.abs(u - T) / 0.25);
const lerp = (a, b, k) => a + (b - a) * k;
const sceneOf = (t) => { let id = IDS[0]; for (const k of IDS) if (t >= S[k][0]) id = k; return { id, u: t - S[id][0] - LEAD, d: S[id][1] }; };

const cv = document.getElementById("world");
const x = cv.getContext("2d");
const RED = "#ff4050", GREEN = "#3dff9a", VIOLET = "#c2b0ff", ORANGE = "#ffa62b", WHITE = "#ffffff", BLUE = "#0f3d8c", DEEP = "#0a2c68", LINE = "#e8f1ff";
const FONT = (px) => `900 ${px}px Inter, Arial, sans-serif`;
function rr(X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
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
      x.lineWidth = Math.max(12, px * 0.16); x.strokeStyle = DEEP; x.strokeText(p, 0, 0);
      x.fillStyle = flashK > 0.05 ? WHITE : color; x.fillText(p, 0, 0);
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
  x.fillStyle = DEEP; rr(-w / 2, -h / 2, w, h, 6); x.fill();
  x.strokeStyle = color; x.lineWidth = 6; rr(-w / 2, -h / 2, w, h, 6); x.stroke();
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = color; x.fillText(txt, 0, 3);
  x.restore();
}

// ---------- blueprint ----------
function paper() {
  x.fillStyle = BLUE; x.fillRect(0, 0, 1080, 1920);
  x.strokeStyle = rgba(WHITE, 0.08); x.lineWidth = 2;
  for (let i = 0; i <= 1080; i += 40) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 1920); x.stroke(); }
  for (let j = 0; j <= 1920; j += 40) { x.beginPath(); x.moveTo(0, j); x.lineTo(1080, j); x.stroke(); }
  x.strokeStyle = rgba(WHITE, 0.16);
  for (let i = 0; i <= 1080; i += 200) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 1920); x.stroke(); }
  x.font = FONT(24); x.fillStyle = rgba(WHITE, 0.55); x.textAlign = "left"; x.textBaseline = "top";
  x.fillText("PRE-RIDE CHECK  /  SHEET 01", 90, 1530);
}
// bike side view, facing right. part highlight map: hl[name] = colour
const RW = [330, 930], FW = [760, 930], WR = 92;
function bikeDraw(dx, hl, draw, tail) {
  x.save(); x.translate(dx, 0); x.lineCap = "round"; x.lineJoin = "round";
  const st = (name) => { const c = hl[name]; x.strokeStyle = c || LINE; x.lineWidth = c ? 9 : 6; x.shadowColor = c || "transparent"; x.shadowBlur = c ? 22 : 0; };
  const k = draw;   // 0..1 draw-on
  // wheels
  for (const [W0, nm] of [[RW, "tyreR"], [FW, "tyreF"]]) {
    st("tyres"); x.beginPath(); x.arc(W0[0], W0[1], WR, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); x.stroke();
    x.strokeStyle = LINE; x.lineWidth = 4; x.shadowBlur = 0; x.beginPath(); x.arc(W0[0], W0[1], WR - 26, 0, Math.PI * 2 * k); x.stroke();
    x.beginPath(); x.arc(W0[0], W0[1], 10, 0, Math.PI * 2); x.stroke(); void nm;
  }
  x.globalAlpha = sm(0.3, 1, k);
  // chain
  st("chain"); x.beginPath(); x.moveTo(RW[0], RW[1] - 22); x.lineTo(470, RW[1] - 16); x.moveTo(RW[0], RW[1] + 22); x.lineTo(470, RW[1] + 14); x.stroke();
  x.beginPath(); x.arc(470, RW[1], 16, 0, Math.PI * 2); x.stroke();
  // frame, swingarm, forks
  x.strokeStyle = LINE; x.lineWidth = 6; x.shadowBlur = 0;
  x.beginPath(); x.moveTo(RW[0], RW[1]); x.lineTo(500, 860); x.lineTo(690, 740); x.moveTo(500, 860); x.lineTo(470, 780); x.lineTo(690, 740); x.stroke();
  x.beginPath(); x.moveTo(FW[0], FW[1]); x.lineTo(690, 720); x.stroke();
  // tank + seat + tail
  x.beginPath(); x.moveTo(480, 760); x.quadraticCurveTo(560, 680, 680, 720); x.lineTo(660, 770); x.lineTo(490, 790); x.closePath(); x.stroke();
  x.beginPath(); x.moveTo(480, 765); x.lineTo(330, 770); x.lineTo(240, 790); x.lineTo(250, 810); x.lineTo(470, 800); x.stroke();
  // bars + levers
  st("levers"); x.beginPath(); x.moveTo(690, 720); x.lineTo(700, 680); x.lineTo(650, 668); x.moveTo(700, 680); x.lineTo(740, 700); x.stroke();
  x.beginPath(); x.moveTo(540, 955); x.lineTo(600, 935); x.stroke();      // rear brake pedal
  // headlight
  st("lights"); x.beginPath(); x.arc(735, 760, 26, -Math.PI / 2, Math.PI / 2); x.closePath(); x.stroke();
  // tail / brake light
  const tc = tail === "dead" ? "#6a7a99" : tail === "on" ? RED : tail === "fixed" ? GREEN : null;
  x.shadowBlur = tail === "on" || tail === "fixed" ? 30 : 0; x.shadowColor = tc || "transparent";
  x.fillStyle = tc || rgba(WHITE, 0.15); rr(214, 784, 34, 24, 6); x.fill(); st("brake"); rr(214, 784, 34, 24, 6); x.stroke();
  x.restore();
}
function car(X, a) {      // a car outline, side view, facing right, behind the bike
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.strokeStyle = RED; x.lineWidth = 7; x.lineJoin = "round";
  x.beginPath(); x.moveTo(X - 420, 960); x.lineTo(X - 420, 860); x.lineTo(X - 320, 850); x.lineTo(X - 240, 780); x.lineTo(X - 90, 780); x.lineTo(X - 20, 850); x.lineTo(X, 870); x.lineTo(X, 960); x.closePath(); x.stroke();
  for (const w of [X - 340, X - 90]) { x.beginPath(); x.arc(w, 960, 50, 0, Math.PI * 2); x.stroke(); }
  x.restore();
}
const ITEMS = [["TYRES", "tyres"], ["CHAIN", "chain"], ["LIGHTS", "lights"], ["BRAKE LIGHT", "brake"], ["BRAKE LEVERS", "levers"]];
function checklist(a, ticks, col) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; const X = 120, Y = 950;
  x.strokeStyle = rgba(WHITE, 0.7); x.lineWidth = 4; rr(X, Y, 780, 285, 10); x.stroke();
  x.font = FONT(40); x.textAlign = "left"; x.textBaseline = "middle";
  ITEMS.forEach(([lab], i) => {
    const cx = X + 40 + (i % 2) * 390, cy = Y + 60 + Math.floor(i / 2) * 90, tk = ticks[i] || 0;
    x.strokeStyle = rgba(WHITE, 0.8); x.lineWidth = 4; x.strokeRect(cx, cy - 22, 44, 44);
    x.fillStyle = tk > 0 ? col : rgba(WHITE, 0.8); x.fillText(lab, cx + 64, cy + 2);
    if (tk > 0) { x.strokeStyle = col; x.lineWidth = 9; x.lineCap = "round"; x.beginPath(); x.moveTo(cx + 6, cy); x.lineTo(cx + 6 + 14 * cl(tk * 2), cy + 14 * cl(tk * 2)); if (tk > 0.5) x.lineTo(cx + 20 + 30 * cl(tk * 2 - 1), cy + 14 - 34 * cl(tk * 2 - 1)); x.stroke(); }
  });
  x.restore();
}
function walkLoop(a, p) {
  if (a <= 0) return;
  const cx = 545, cy = 840, rx = 410, ry = 210;
  x.save(); x.globalAlpha = a; x.setLineDash([16, 16]); x.strokeStyle = VIOLET; x.lineWidth = 6;
  x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); x.stroke(); x.setLineDash([]);
  const q = -Math.PI / 2 + p * Math.PI * 2, X = cx + Math.cos(q) * rx, Y = cy + Math.sin(q) * ry;
  x.fillStyle = VIOLET; x.shadowColor = VIOLET; x.shadowBlur = 25; x.beginPath(); x.arc(X, Y, 22, 0, Math.PI * 2); x.fill();
  x.restore();
}
function timer(a, k) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(870, 445);
  x.strokeStyle = rgba(WHITE, 0.3); x.lineWidth = 12; x.beginPath(); x.arc(0, 0, 56, 0, Math.PI * 2); x.stroke();
  x.strokeStyle = GREEN; x.beginPath(); x.arc(0, 0, 56, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); x.stroke();
  x.font = FONT(30); x.fillStyle = WHITE; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("1:00", 0, 2);
  x.restore();
}
function stampX(X, Y, a) {
  if (a <= 0) return;
  x.save(); x.translate(X, Y); const s = 1.6 - 0.6 * back(0, 1, a); x.scale(s, s); x.globalAlpha = cl(a * 1.3);
  x.strokeStyle = RED; x.lineWidth = 26; x.lineCap = "round";
  x.beginPath(); x.moveTo(-80, -80); x.lineTo(80, 80); x.moveTo(80, -80); x.lineTo(-80, 80); x.stroke(); x.restore();
}

function frame(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  let dx = 0, draw = 1, hl = {}, tail = null, carA = 0, carX = 0, listA = 0, ticks = [], col = GREEN, loopA = 0, loopP = 0, timA = 0, timK = 0;
  const L = [];

  if (id === "s1") { draw = sm(0, d * 0.8, u); }
  if (id === "s2") {
    const St = at("s2", "start", 1, 0.15), Go = at("s2", "go", 1, 0.4), Lo = at("s2", "looking", 1, 0.7);
    dx = 40 * Math.sin(u * 50) * sm(St, St + 0.1, u) * (1 - sm(Go - 0.1, Go, u)) * 0.1 + 120 * sm(Go, d, u);
    L.push(() => tag("START + GO", 510, TY, RED, sm(St - 0.1, St + 0.15, u) * (1 - sm(Lo - 0.25, Lo - 0.05, u)), 62));
    L.push(() => tag("NO LOOK AT THE BIKE", 510, TY, RED, sm(Lo - 0.1, Lo + 0.15, u), 52));
  }
  if (id === "s3") {
    const Br = at("s3", "brake", 1, 0.1), De = at("s3", "dead", 1, 0.3), Ca = at("s3", "car", 1, 0.5), Sto = at("s3", "stop", 1, 0.9);
    dx = 120; tail = u > De - 0.1 ? "dead" : null; hl = u > Br - 0.1 ? { brake: RED } : {};
    carA = sm(Ca - 0.3, Ca, u); carX = lerp(-420, -70, sm(Ca - 0.3, Sto + 0.2, u));
    L.push(() => tag("BRAKE LIGHT DEAD", 510, TY, RED, sm(Br - 0.1, Br + 0.15, u) * (1 - sm(Ca - 0.25, Ca - 0.05, u)), 58));
    L.push(() => tag("THEY CAN'T SEE YOU STOP", 510, TY, RED, sm(Ca - 0.1, Ca + 0.15, u), 46));
    L.push(() => stampX(360, 750, sm(Sto, Sto + 0.3, u)));
  }
  if (id === "s4") {
    const On = at("s4", "one", 1, 0.3), Wa = at("s4", "walk", 1, 0.7);
    timA = sm(On - 0.2, On + 0.1, u); timK = sm(On, d, u) * 0.3; loopA = sm(Wa - 0.3, Wa, u); loopP = 0.25 * sm(Wa, d, u);
    L.push(() => tag("1 MINUTE", 510, TY, GREEN, sm(On - 0.1, On + 0.15, u) * (1 - sm(Wa - 0.25, Wa - 0.05, u)), 66));
    L.push(() => tag("WALK AROUND IT", 510, TY, GREEN, sm(Wa - 0.1, Wa + 0.15, u), 60));
  }
  if (id === "s5") {
    const T = [at("s5", "tyres", 1, 0.05), at("s5", "chain", 1, 0.2), at("s5", "lights", 1, 0.38), at("s5", "brake", 1, 0.6), at("s5", "brake", 2, 0.85)];
    listA = 1; loopA = 1; loopP = lerp(0.25, 0.9, cl(u / d)); timA = 1; timK = lerp(0.3, 0.85, cl(u / d));
    ticks = T.map((w) => sm(w, w + 0.35, u));
    const cur = T.reduce((c, w, i) => (u >= w - 0.1 ? i : c), -1);
    if (cur >= 0) hl = { [ITEMS[cur][1]]: GREEN };
    tail = cur >= 3 ? "dead" : null;
  }
  if (id === "s6") {
    const Fi = at("s6", "fix", 1, 0.45), Ri = at("s6", "ride", 1, 0.85);
    listA = 1; ticks = [1, 1, 1, 1, 1]; loopA = 1 - sm(0, 0.5, u); loopP = 1; timA = 1; timK = 1;
    tail = u > Fi ? "fixed" : "dead"; hl = u > Fi - 0.3 && u < Fi + 0.6 ? { brake: GREEN } : {};
    L.push(() => tag("ANYTHING WRONG?", 510, TY, ORANGE, sm(-0.1, 0.15, u) * (1 - sm(Fi - 0.25, Fi - 0.05, u)), 58));
    L.push(() => tag("FIX IT BEFORE YOU RIDE", 510, TY, GREEN, sm(Fi - 0.1, Fi + 0.15, u), 48));
    void Ri;
  }
  if (id === "s7" || id === "s8") { listA = 1; ticks = [1, 1, 1, 1, 1]; tail = "fixed"; }

  paper();
  // round 2: the caption pill (y ~1240-1340) covered the checklist; bike group up 130 px and 1.1x, list moved up
  x.save(); x.translate(545, 710); x.scale(1.1, 1.1); x.translate(-545, -840);
  car(carX + 420, carA);
  walkLoop(loopA, loopP);
  bikeDraw(dx, hl, draw, tail);
  x.restore();
  checklist(listA, ticks, col);
  timer(timA, timK);
  L.forEach((f) => f());

  if (id === "s1") words(["NEVER SKIP THE", "WALK AROUND"], RED, 380, -0.6, 1, 150, Math.max(flash(u, at("s1", "never", 1, 0.4)), flash(u, at("s1", "walk", 1, 0.85))));
  if (id === "s7") {
    x.save(); x.fillStyle = rgba(BLUE, 0.9); x.fillRect(0, 0, 1080, 1920); x.restore();
    words(["ONE MINUTE."], ORANGE, 660, 0.0, 1, 160, flash(u, at("s7", "minute", 1, 0.3)));
    words(["EVERY RIDE."], ORANGE, 900, at("s7", "every", 1, 0.55) - 0.05, 1, 160, flash(u, at("s7", "ride", 1, 0.8)));
  }
  if (id === "s8") {
    x.save(); x.fillStyle = rgba(BLUE, 0.95); x.fillRect(0, 0, 1080, 1920); x.restore();
    const [c1 = "DOWNLOAD", c2 = "APEX"] = BRAND.cta || [];
    words([c1], WHITE, 720, 0.1, 1, 130);
    words([c2], RED, 920, 0.25, 1, 170);
    if (BRAND.sub) tag(BRAND.sub, 510, 1110, GREEN, sm(0.5, 0.75, u), 50);
  }
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["walk-around"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
