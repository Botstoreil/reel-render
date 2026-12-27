// group-stagger (Apex 92, TikTok, NEVER) - DRONE AERIAL style: a drone looks straight down on a country road in warm
// afternoon light, grass texture, trees with long shadows, a drone HUD on top (REC dot, corner brackets, altitude,
// battery). Four riders of a group seen from above. s1-s2 they ride in two side-by-side pairs, the tiny gap between
// each pair glows red, the escape arrows are blocked. s3 red: a pothole, the right rider swerves into his friend,
// contact flash, red X. s4 green: they slide into a staggered line (left track, right track). s5 a bracket shows
// about two seconds to the rider straight in front. s6 the road bends and they go single file. Time only from hf-seek.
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
const RED = "#ff4d4d", GREEN = "#62ff9a", ORANGE = "#ffb13b", WHITE = "#f4f7fa", YEL = "#ffe15e", BG = "#14181c";
const FONT = (px) => `900 ${px}px Inter, Arial, sans-serif`;
const MONO = (px) => `700 ${px}px "JetBrains Mono", Menlo, monospace`;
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
    let X = 540 - full / 2; const Y = y + px * 0.53;
    parts.forEach((p, i) => {
      const s0 = t0 + wi * 0.07, kk = back(s0, s0 + 0.3, curU), o = sm(s0, s0 + 0.1, curU);
      x.save(); x.translate(X + ws[i] / 2, Y + (1 - kk) * 30); x.scale(0.5 + 0.5 * kk, 0.5 + 0.5 * kk); x.globalAlpha = a * o;
      x.lineWidth = Math.max(12, px * 0.16); x.strokeStyle = BG; x.strokeText(p, 0, 0);
      x.shadowColor = color; x.shadowBlur = 20; x.fillStyle = flashK > 0.05 ? WHITE : color; x.fillText(p, 0, 0);
      x.restore();
      X += ws[i] + sp; wi++;
    });
    y += px * 1.06;
  });
  x.restore();
}
const TY = 300;
function tag(txt, X, Y, color, a, px = 56) {
  if (a <= 0) return;
  x.save(); x.font = FONT(px);
  const w = x.measureText(txt).width + 56, h = px * 1.6, s = 0.7 + 0.3 * back(0, 1, a);
  X = cl(X, 80 + w / 2, 1000 - w / 2);
  x.translate(X, Y); x.scale(s, s); x.globalAlpha = Math.min(1, a * 1.5);
  x.fillStyle = "rgba(20,24,28,0.92)"; rr(-w / 2, -h / 2, w, h, 8); x.fill();
  x.shadowColor = color; x.shadowBlur = 16; x.strokeStyle = color; x.lineWidth = 5; rr(-w / 2, -h / 2, w, h, 8); x.stroke();
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = color; x.fillText(txt, 0, 3);
  x.restore();
}
function stampX(X, Y, a) {
  if (a <= 0) return;
  x.save(); x.translate(X, Y); const s = 1.6 - 0.6 * back(0, 1, a); x.scale(s, s); x.globalAlpha = cl(a * 1.3);
  x.strokeStyle = RED; x.shadowColor = RED; x.shadowBlur = 24; x.lineWidth = 26; x.lineCap = "round";
  x.beginPath(); x.moveTo(-80, -80); x.lineTo(80, 80); x.moveTo(80, -80); x.lineTo(-80, 80); x.stroke(); x.restore();
}
function check(X, Y, a) {
  if (a <= 0) return;
  x.save(); x.translate(X, Y); const s = 0.6 + 0.4 * back(0, 1, a); x.scale(s, s); x.globalAlpha = cl(a * 1.3);
  x.strokeStyle = GREEN; x.shadowColor = GREEN; x.shadowBlur = 24; x.lineWidth = 26; x.lineCap = "round"; x.lineJoin = "round";
  x.beginPath(); x.moveTo(-70, 0); x.lineTo(-20, 50); x.lineTo(80, -60); x.stroke(); x.restore();
}

// ---------- the road from above: centre line at x 300 + off(y), our lane 300..780 ----------
let BEND = 0, SCROLL = 0;
const off = (y) => BEND * 230 * Math.sin((y + SCROLL) / 420);
const offD = (y) => (BEND * 230 * Math.cos((y + SCROLL) / 420)) / 420;
const CL = 300, KR = 780, TL = 420, TR = 660;   // centre line, kerb, left track, right track
function ground() {
  x.fillStyle = "#4f7a3a"; x.fillRect(0, 0, 1080, 1920);
  // grass texture: mowed stripes + tufts
  for (let i = 0; i < 18; i++) { x.fillStyle = i % 2 ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.035)"; const y = ((i * 120 + SCROLL) % 2160) - 120; x.fillRect(0, y, 1080, 120); }
  x.fillStyle = "rgba(30,60,20,0.35)";
  for (let i = 0; i < 160; i++) { const X = (i * 151.7) % 1080, Y = ((i * 97.3 + SCROLL) % 2000) - 40; x.fillRect(X, Y, 6, 14); }
}
function road() {
  const top = -60, bot = 1980, st = 20;
  const edge = (dx) => { const P = []; for (let y = top; y <= bot; y += st) P.push([dx + off(y), y]); return P; };
  const L = edge(40), R = edge(KR + 40);
  // verge (dust)
  x.fillStyle = "#b9a47a"; x.beginPath(); edge(10).forEach(([X, Y], i) => (i ? x.lineTo(X, Y) : x.moveTo(X, Y))); edge(KR + 70).reverse().forEach(([X, Y]) => x.lineTo(X, Y)); x.closePath(); x.fill();
  x.fillStyle = "#3d4046"; x.beginPath(); L.forEach(([X, Y], i) => (i ? x.lineTo(X, Y) : x.moveTo(X, Y))); R.slice().reverse().forEach(([X, Y]) => x.lineTo(X, Y)); x.closePath(); x.fill();
  // asphalt grain
  x.fillStyle = "rgba(255,255,255,0.04)"; for (let i = 0; i < 120; i++) { const Y = ((i * 71.3 + SCROLL) % 2000) - 40, X = 60 + ((i * 113.1) % 700); x.fillRect(X + off(Y), Y, 4, 4); }
  // edge lines
  x.strokeStyle = "rgba(245,245,240,0.85)"; x.lineWidth = 8;
  [62, KR + 18].forEach((dx) => { x.beginPath(); edge(dx).forEach(([X, Y], i) => (i ? x.lineTo(X, Y) : x.moveTo(X, Y))); x.stroke(); });
  // dashed centre
  x.lineWidth = 9; x.setLineDash([60, 50]); x.lineDashOffset = -SCROLL;
  x.beginPath(); edge(CL).forEach(([X, Y], i) => (i ? x.lineTo(X, Y) : x.moveTo(X, Y))); x.stroke(); x.setLineDash([]);
}
function trees() {
  for (let i = 0; i < 10; i++) {
    const side = i % 2, Y = ((i * 260 + SCROLL) % 2300) - 160, X = (side ? 950 : -10) + ((i * 37) % 60) + off(Y) * 0.6, r = 70 + ((i * 29) % 40);
    x.fillStyle = "rgba(10,25,8,0.35)"; x.beginPath(); x.ellipse(X + 60, Y + 50, r, r * 0.8, 0.5, 0, Math.PI * 2); x.fill();
    x.fillStyle = "#2f5a26"; x.beginPath(); x.arc(X, Y, r, 0, Math.PI * 2); x.fill();
    x.fillStyle = "#3e7232"; x.beginPath(); x.arc(X - r * 0.25, Y - r * 0.25, r * 0.6, 0, Math.PI * 2); x.fill();
  }
}
// a rider from above, heading up; ang in radians
function rider(X, Y, col, ang = 0, wob = 0) {
  x.save(); x.translate(X, Y); x.rotate(ang + wob); x.scale(1.35, 1.35);
  x.fillStyle = "rgba(0,0,0,0.3)"; rr(-10 + 18, -50 + 14, 30, 104, 14); x.fill();   // shadow
  x.fillStyle = "#15171c"; rr(-15, -54, 30, 108, 14); x.fill();
  x.fillStyle = col; rr(-22, -14, 44, 44, 14); x.fill();                                 // jacket
  x.fillStyle = "#f2f2f2"; x.beginPath(); x.arc(0, -2, 15, 0, Math.PI * 2); x.fill();   // helmet
  x.strokeStyle = "#0b0c10"; x.lineWidth = 7; x.lineCap = "round"; x.beginPath(); x.moveTo(-30, -30); x.lineTo(30, -30); x.stroke();
  x.restore();
}
const COLS = ["#ff7a45", "#45b3ff", "#c86bff", "#ffd23f"];
const PAIRS = [[470, 640], [610, 640], [470, 960], [610, 960]];
const STAG = [[TL, 560], [TR, 720], [TL, 880], [TR, 1040]];
function hud(t) {
  x.save();
  x.strokeStyle = "rgba(255,255,255,0.85)"; x.lineWidth = 6;
  const c = (X, Y, sx, sy) => { x.beginPath(); x.moveTo(X, Y + sy * 70); x.lineTo(X, Y); x.lineTo(X + sx * 70, Y); x.stroke(); };
  c(60, 110, 1, 1); c(1020, 110, -1, 1); c(60, 1500, 1, -1); c(1020, 1500, -1, -1);
  x.font = MONO(34); x.fillStyle = "rgba(255,255,255,0.9)"; x.textBaseline = "middle";
  if (Math.floor(t * 2) % 2 === 0) { x.fillStyle = "#ff3b3b"; x.beginPath(); x.arc(110, 170, 12, 0, Math.PI * 2); x.fill(); }
  x.fillStyle = "rgba(255,255,255,0.9)"; x.textAlign = "left"; x.fillText("REC", 132, 172);
  const s = Math.floor(t); x.fillText(`00:${String(s).padStart(2, "0")}`, 230, 172);
  x.textAlign = "right"; x.fillText("ALT 40m", 1000, 172);
  x.fillText("▮▮▮▯ 74%", 1000, 1450); x.textAlign = "left"; x.fillText("4K 30", 90, 1450);
  x.strokeStyle = "rgba(255,255,255,0.35)"; x.lineWidth = 3; x.beginPath(); x.moveTo(520, 860); x.lineTo(560, 860); x.moveTo(540, 840); x.lineTo(540, 880); x.stroke();
  x.restore();
}
function pothole(X, Y, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(X, Y);
  x.fillStyle = "#1c1d21"; x.beginPath();
  for (let i = 0; i <= 14; i++) { const th = (i / 14) * Math.PI * 2, r = 46 + 12 * Math.sin(i * 2.7); x.lineTo(Math.cos(th) * r * 1.2, Math.sin(th) * r * 0.8); }
  x.closePath(); x.fill(); x.strokeStyle = "rgba(255,255,255,0.15)"; x.lineWidth = 4; x.stroke();
  x.restore();
}
function blocked(X, Y, dir, a) {   // an escape arrow that hits a wall
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(X, Y); x.scale(dir, 1);
  x.strokeStyle = RED; x.shadowColor = RED; x.shadowBlur = 14; x.lineWidth = 9; x.lineCap = "round";
  x.beginPath(); x.moveTo(0, 0); x.lineTo(46, 0); x.moveTo(34, -14); x.lineTo(46, 0); x.lineTo(34, 14); x.stroke();
  x.beginPath(); x.moveTo(60, -26); x.lineTo(60, 26); x.stroke();
  x.restore();
}
function bracket(X, y0, y1, txt, col, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.strokeStyle = col; x.shadowColor = col; x.shadowBlur = 14; x.lineWidth = 7;
  x.beginPath(); x.moveTo(X + 20, y0); x.lineTo(X, y0); x.lineTo(X, y1); x.lineTo(X + 20, y1); x.stroke();
  x.font = FONT(44); x.textAlign = "right"; x.textBaseline = "middle"; x.fillStyle = col; x.lineWidth = 8; x.strokeStyle = BG; x.shadowBlur = 0;
  x.strokeText(txt, X - 18, (y0 + y1) / 2); x.fillText(txt, X - 18, (y0 + y1) / 2);
  x.restore();
}

function frame(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1;
  SCROLL = t * 520; BEND = 0;
  const L = [];
  let pos = PAIRS.map((p) => p.slice()), wob = [0, 0, 0, 0], ph = null, gapA = 0, blockA = 0, contact = 0;

  if (id === "s2") {
    const Ro = at("s2", "room", 1, 0.5), Sw = at("s2", "swerve", 1, 0.85);
    gapA = sm(Ro - 0.2, Ro + 0.1, u); blockA = sm(Sw - 0.2, Sw + 0.1, u);
    L.push(() => tag("SIDE BY SIDE", 540, TY, RED, sm(0.1, 0.35, u) * (1 - sm(Ro - 0.25, Ro - 0.05, u)), 64));
    L.push(() => tag("NO ROOM TO SWERVE", 540, TY, RED, sm(Ro - 0.15, Ro + 0.1, u), 58));
  }
  if (id === "s3") {
    const Mo = at("s3", "moves", 1, 0.15), Po = at("s3", "pothole", 1, 0.4), To = at("s3", "touch", 1, 0.85);
    ph = [610, lerp(-40, 560, sm(-0.2, Mo + 0.6, u))];
    pos[1][0] = lerp(610, 522, sm(Mo, Mo + 0.5, u));
    contact = sm(Mo + 0.35, Mo + 0.5, u);
    wob[0] = contact * 0.22 * Math.sin(u * 30); wob[1] = contact * -0.25 * Math.sin(u * 28);
    pos[0][0] = 470 - contact * 18;
    L.push(() => tag("POTHOLE!", 540, TY, ORANGE, sm(Po - 0.25, Po, u) * (1 - sm(To - 0.35, To - 0.15, u)), 64));
    L.push(() => tag("THE BIKES TOUCH", 540, TY, RED, sm(To - 0.15, To + 0.1, u), 60));
    L.push(() => stampX(540, 470, sm(To, To + 0.3, u)));
  }
  if (id >= "s4" && id <= "s5") {
    const Stg = at("s4", "staggered", 1, 0.25);
    const k = id === "s4" ? sm(Stg - 0.3, Stg + 0.6, u) : 1;
    pos = PAIRS.map((p, i) => [lerp(p[0], STAG[i][0], k), lerp(p[1], STAG[i][1], k)]);
  }
  if (id === "s4") {
    const Stg = at("s4", "staggered", 1, 0.25), Le = at("s4", "left", 1, 0.5), Ri = at("s4", "right", 1, 0.85);
    L.push(() => tag("RIDE STAGGERED", 540, TY, GREEN, sm(Stg - 0.15, Stg + 0.1, u), 62));
    L.push(() => trackLine(TL, sm(Le - 0.2, Le + 0.1, u), "LEFT"));
    L.push(() => trackLine(TR, sm(Ri - 0.2, Ri + 0.1, u), "RIGHT"));
  }
  if (id === "s5") {
    const Tw = at("s5", "two", 1, 0.3), Fr = at("s5", "front", 1, 0.85);
    L.push(() => trackLine(TL, 1, "LEFT")); L.push(() => trackLine(TR, 1, "RIGHT"));
    L.push(() => bracket(TL - 70, STAG[0][1] + 60, STAG[2][1] - 60, "2 SEC", GREEN, sm(Tw - 0.2, Tw + 0.1, u)));
    L.push(() => tag("ABOUT 2 SECONDS", 540, TY, GREEN, sm(Tw - 0.15, Tw + 0.1, u), 60));
    L.push(() => tag("TO THE RIDER IN FRONT", 540, TY + 110, WHITE, sm(Fr - 0.4, Fr - 0.1, u), 44));
  }
  if (id === "s6") {
    const Be = at("s6", "bends", 1, 0.2), Si = at("s6", "single", 1, 0.4), Sp = at("s6", "space", 1, 0.9);
    BEND = sm(Be - 0.4, Be + 0.4, u);
    const k = sm(Si - 0.3, Si + 0.5, u);
    pos = STAG.map((p, i) => { const Y = lerp(p[1], 500 + i * 190, k); const X = lerp(p[0], 540, k) + off(Y); return [X, Y]; });
    L.push(() => tag("BENDS: SINGLE FILE", 540, TY, GREEN, sm(Si - 0.15, Si + 0.1, u), 58));
    L.push(() => check(900, 500, sm(Sp, Sp + 0.3, u)));
  }

  ground();
  road();
  if (ph) pothole(ph[0], ph[1], 1);
  // red gap between each side-by-side pair
  if (gapA > 0) {
    x.save(); x.globalAlpha = gapA; x.fillStyle = rgba(RED, 0.35); x.strokeStyle = RED; x.lineWidth = 4; x.setLineDash([10, 8]);
    [640, 960].forEach((Y) => { x.fillRect(500, Y - 60, 80, 120); x.strokeRect(500, Y - 60, 80, 120); }); x.restore();
  }
  if (blockA > 0) { [640, 960].forEach((Y) => { blocked(560, Y + 90, -1, blockA); blocked(520, Y + 90, 1, blockA); }); }
  pos.forEach((p, i) => rider(p[0], p[1], COLS[i], BEND ? Math.atan(offD(p[1])) * -1 : 0, wob[i]));
  if (contact > 0) { x.save(); x.globalAlpha = contact * (1 - sm(0.6, 1, contact) * 0.3); x.fillStyle = YEL; x.shadowColor = YEL; x.shadowBlur = 30; const cx = (pos[0][0] + pos[1][0]) / 2, cy = 615; for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * 60, cy + Math.sin(a) * 60); x.lineTo(cx + Math.cos(a + 0.2) * 20, cy + Math.sin(a + 0.2) * 20); x.fill(); } x.restore(); }
  trees();
  hud(t);
  L.forEach((fn) => fn());
  void d;

  if (id === "s1") words(["NEVER RIDE", "SIDE BY SIDE", "IN A GROUP"], RED, 380, -0.6, 1, 130, Math.max(flash(u, at("s1", "never", 1, 0.3)), flash(u, at("s1", "side", 1, 0.6))));
  if (id === "s7") {
    x.save(); x.fillStyle = rgba(BG, 0.9); x.fillRect(0, 0, 1080, 1920); x.restore();
    words(["IN A GROUP?"], WHITE, 660, 0.0, 1, 150, flash(u, at("s7", "group", 1, 0.3)));
    words(["RIDE", "STAGGERED."], GREEN, 960, at("s7", "ride", 1, 0.5) - 0.05, 1, 160, flash(u, at("s7", "staggered", 1, 0.8)));
  }
  if (id === "s8") {
    x.save(); x.fillStyle = rgba(BG, 0.96); x.fillRect(0, 0, 1080, 1920); x.restore();
    const [c1 = "DOWNLOAD", c2 = "APEX"] = BRAND.cta || [];
    words([c1], WHITE, 720, 0.1, 1, 130);
    words([c2], RED, 920, 0.25, 1, 170);
    if (BRAND.sub) tag(BRAND.sub, 540, 1110, GREEN, sm(0.5, 0.75, u), 50);
  }
}
function trackLine(X, a, label) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.strokeStyle = GREEN; x.shadowColor = GREEN; x.shadowBlur = 12; x.lineWidth = 6; x.setLineDash([20, 18]); x.lineDashOffset = -SCROLL;
  x.beginPath(); x.moveTo(X, 420); x.lineTo(X, 1180); x.stroke(); x.setLineDash([]);
  x.font = FONT(40); x.textAlign = "center"; x.fillStyle = GREEN; x.lineWidth = 8; x.strokeStyle = BG; x.shadowBlur = 0;
  x.strokeText(label, X, 1200); x.fillText(label, X, 1200);
  x.restore();
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["group-stagger"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
