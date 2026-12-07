// they-see-you (Apex 40, TikTok) - DRIVER'S-EYE VIEW style: we sit in the car waiting to turn out of a side road, looking
// through the windscreen (roof, mirror, A-pillars, dashboard with a ticking indicator). An eye-tracking GAZE ring shows where
// the driver looks. Wrong: the bike keeps its speed, the gaze sweeps right past it (it is behind the A-pillar), the car pulls
// out across its lane. Right: the bike slows and covers the brakes, a rider's-view inset shows the car's WHEELS (watch them,
// not the face), the bike moves in its lane out from behind the pillar, the gaze lands on it. Time only from hf-seek.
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
const RED = "#ff4d5e", GREEN = "#3dffa0", VIOLET = "#a98bff", ORANGE = "#ffa733", WHITE = "#f2f6ff", INK = "#07060f";
const FONT = (px) => `900 ${px}px Inter, Arial, sans-serif`;
function rr(X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
function mix(a, b, k) { const A = hx(a), B = hx(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], k))).join(",")})`; }
const rgba = (h, a) => { const [r, g, b] = hx(h); return `rgba(${r},${g},${b},${a})`; };
function glow(c, b, f) { x.save(); x.shadowColor = c; x.shadowBlur = b; f(); x.restore(); }

// ---------- text ----------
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
      x.lineWidth = Math.max(12, px * 0.16); x.strokeStyle = INK; x.strokeText(p, 0, 0);
      x.shadowColor = color; x.shadowBlur = 18;
      x.fillStyle = flashK > 0.05 ? mix(color, WHITE, flashK * 0.6) : color; x.fillText(p, 0, 0);
      x.restore();
      X += ws[i] + sp; wi++;
    });
    y += px * 1.06;
  });
  x.restore();
}
const TY = 400;
function tag(txt, X, Y, color, a, px = 56) {
  if (a <= 0) return;
  x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.font = FONT(px);
  const w = x.measureText(txt).width + 56, h = px * 1.6, s = 0.7 + 0.3 * back(0, 1, a);
  X = cl(X, 80 + w / 2, 925 - w / 2); Y = cl(Y, 330, 1200);
  x.translate(X, Y); x.scale(s, s); x.globalAlpha = Math.min(1, a * 1.5);
  x.fillStyle = "rgba(7,6,15,0.92)"; rr(-w / 2, -h / 2, w, h, 14); x.fill();
  glow(color, 20, () => { x.strokeStyle = color; x.lineWidth = 5; rr(-w / 2, -h / 2, w, h, 14); x.stroke(); });
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = color; x.fillText(txt, 0, 3);
  x.restore();
}
function stamp(kind, X, Y, s, c) {
  if (s <= 0) return;
  x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.translate(X, Y); x.scale(s, s);
  x.fillStyle = "rgba(7,6,15,0.9)"; x.beginPath(); x.arc(0, 0, 80, 0, Math.PI * 2); x.fill();
  glow(c, 24, () => { x.strokeStyle = c; x.lineWidth = 12; x.beginPath(); x.arc(0, 0, 66, 0, Math.PI * 2); x.stroke();
    x.lineWidth = 20; x.lineCap = "round"; x.beginPath();
    if (kind === "x") { x.moveTo(-30, -30); x.lineTo(30, 30); x.moveTo(30, -30); x.lineTo(-30, 30); } else { x.moveTo(-34, 4); x.lineTo(-10, 28); x.lineTo(36, -24); }
    x.stroke(); });
  x.restore();
}

// ---------- the view out of the windscreen ----------
const roadTop = (X) => 655 + (X + 100) * 0.113, roadBot = (X) => 690 + (X + 100) * 0.281;
const ground = (X) => (roadTop(X) * 0.45 + roadBot(X) * 0.55);
function bikePos(p, lat = 0) { const X = lerp(-60, 1000, p) + lat * 80; return { X, Y: ground(X) - lat * 10, s: lerp(0.55, 2.4, Math.pow(p, 1.3)) }; }
function outside(t) {
  const sky = x.createLinearGradient(0, 250, 0, 700); sky.addColorStop(0, "#1a1840"); sky.addColorStop(1, "#c86a5a");
  x.fillStyle = sky; x.fillRect(-200, 0, 1480, 760);
  // buildings and trees on the far side of the main road
  x.fillStyle = "#231a33";
  for (let i = 0; i < 12; i++) { const bx = -100 + i * 110, bw = 90 + (i * 37) % 40, bh = 60 + (i * 53) % 110; x.fillRect(bx, roadTop(bx) - bh, bw, bh + 4); }
  x.fillStyle = "rgba(255,210,140,0.55)";
  for (let i = 0; i < 40; i++) { const bx = -90 + (i * 61) % 1280, by = roadTop(bx) - 20 - (i * 29) % 70; x.fillRect(bx, by, 8, 10); }
  // pavement + main road
  x.fillStyle = "#3a3346"; x.beginPath(); x.moveTo(-200, roadTop(-200) - 14); x.lineTo(1280, roadTop(1280) - 14); x.lineTo(1280, 1400); x.lineTo(-200, 1400); x.closePath(); x.fill();
  x.fillStyle = "#2a2733"; x.beginPath(); x.moveTo(-200, roadTop(-200)); x.lineTo(1280, roadTop(1280)); x.lineTo(1280, roadBot(1280)); x.lineTo(-200, roadBot(-200)); x.closePath(); x.fill();
  x.strokeStyle = "rgba(240,240,255,0.6)"; x.lineWidth = 5; x.setLineDash([40, 36]);
  x.beginPath(); for (let X = -200; X <= 1280; X += 20) { const y = (roadTop(X) + roadBot(X)) / 2 - 8; X === -200 ? x.moveTo(X, y) : x.lineTo(X, y); } x.stroke(); x.setLineDash([]);
  // our side road (the car's own lane) with the give-way line
  x.fillStyle = "#24212c"; x.beginPath(); x.moveTo(330, roadBot(330)); x.lineTo(780, roadBot(780)); x.lineTo(1100, 1400); x.lineTo(60, 1400); x.closePath(); x.fill();
  x.strokeStyle = "rgba(255,255,255,0.75)"; x.lineWidth = 7; x.setLineDash([26, 18]); x.beginPath(); x.moveTo(320, roadBot(320) + 18); x.lineTo(790, roadBot(790) + 18); x.stroke(); x.setLineDash([]);
  void t;
}
function bike(p, lat, outline, brake) {
  const { X, Y, s } = bikePos(p, lat);
  x.save(); x.translate(X, Y); x.scale(s, s);
  x.fillStyle = "rgba(0,0,0,0.35)"; x.beginPath(); x.ellipse(0, 0, 46, 9, 0, 0, Math.PI * 2); x.fill();
  // headlight beam on the road
  const bg = x.createRadialGradient(40, -6, 4, 60, -6, 120); bg.addColorStop(0, "rgba(255,250,220,0.35)"); bg.addColorStop(1, "rgba(255,250,220,0)");
  x.fillStyle = bg; x.beginPath(); x.ellipse(70, -4, 110, 18, 0, 0, Math.PI * 2); x.fill();
  x.fillStyle = "#0c0b12"; rr(-40, -34, 22, 36, 8); x.fill(); rr(22, -34, 22, 36, 8); x.fill();      // wheels (side-front)
  x.fillStyle = "#d8d6e4"; x.beginPath(); x.moveTo(-34, -30); x.lineTo(36, -30); x.lineTo(44, -62); x.lineTo(-24, -66); x.closePath(); x.fill(); // body
  x.fillStyle = VIOLET; x.fillRect(-10, -60, 34, 8);
  x.fillStyle = "#2d2a3a"; rr(-24, -112, 40, 52, 12); x.fill();                                      // rider
  x.fillStyle = "#f1f0f7"; x.beginPath(); x.arc(-2, -124, 17, 0, Math.PI * 2); x.fill();             // helmet
  x.fillStyle = "#14121c"; x.beginPath(); x.ellipse(8, -124, 9, 7, 0, 0, Math.PI * 2); x.fill();
  glow("#fff8d8", 30, () => { x.fillStyle = "#fff8d8"; x.beginPath(); x.arc(44, -50, 9, 0, Math.PI * 2); x.fill(); });
  if (brake) glow(RED, 20, () => { x.fillStyle = RED; x.fillRect(-40, -66, 10, 8); });
  x.restore();
  if (outline) glow(outline, 22, () => { x.strokeStyle = outline; x.lineWidth = 6; x.beginPath(); x.arc(X, Y - 60 * s, 95 * s + 18, 0, Math.PI * 2); x.stroke(); });
  return { X, Y: Y - 60 * s, s };
}
function cabin(t, indicator) {
  x.fillStyle = "#0b0a12";
  // roof and headliner
  x.fillRect(-200, -10, 1480, 270); x.beginPath(); x.moveTo(-200, 260); x.quadraticCurveTo(540, 330, 1280, 260); x.lineTo(1280, 200); x.lineTo(-200, 200); x.fill();
  // A-pillars
  x.fillStyle = "rgba(10,8,20,0.5)"; x.beginPath(); x.moveTo(-200, 250); x.lineTo(-10, 250); x.lineTo(160, 1080); x.lineTo(-200, 1080); x.closePath(); x.fill(); // side window
  x.fillStyle = "#0b0a12"; x.beginPath(); x.moveTo(-10, 240); x.lineTo(80, 250); x.lineTo(270, 1080); x.lineTo(160, 1080); x.closePath(); x.fill();   // left A-pillar
  x.beginPath(); x.moveTo(-200, 1000); x.lineTo(200, 1000); x.lineTo(200, 1080); x.lineTo(-200, 1080); x.closePath(); x.fill();
  x.beginPath(); x.moveTo(1280, 230); x.lineTo(1000, 250); x.lineTo(900, 1080); x.lineTo(1280, 1080); x.closePath(); x.fill();
  x.strokeStyle = "rgba(255,255,255,0.05)"; x.lineWidth = 3; x.beginPath(); x.moveTo(80, 250); x.lineTo(270, 1080); x.stroke();
  // mirror
  x.fillStyle = "#14121e"; rr(400, 262, 240, 74, 18); x.fill(); x.fillStyle = "rgba(120,110,160,0.35)"; rr(412, 272, 216, 54, 12); x.fill();
  // bonnet
  x.fillStyle = "#1c1a28"; x.beginPath(); x.moveTo(170, 1080); x.quadraticCurveTo(540, 990, 960, 1080); x.closePath(); x.fill();
  // dashboard
  x.fillStyle = "#08070d"; x.beginPath(); x.moveTo(-200, 1060); x.quadraticCurveTo(540, 1030, 1280, 1060); x.lineTo(1280, 1920); x.lineTo(-200, 1920); x.closePath(); x.fill();
  // steering wheel rim
  x.strokeStyle = "#1b1926"; x.lineWidth = 46; x.beginPath(); x.arc(400, 1420, 300, Math.PI * 1.15, Math.PI * 1.85); x.stroke();
  // indicator arrow on the cluster, ticking
  const on = indicator && Math.sin(t * 9.5) > 0;
  x.save(); x.translate(400, 1170); x.fillStyle = on ? GREEN : "#1d2a22"; if (on) { x.shadowColor = GREEN; x.shadowBlur = 24; }
  x.beginPath(); x.moveTo(-30, -14); x.lineTo(6, -14); x.lineTo(6, -30); x.lineTo(34, 0); x.lineTo(6, 30); x.lineTo(6, 14); x.lineTo(-30, 14); x.closePath(); x.fill(); x.restore();
}
function gaze(X, Y, c, a, lock) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.strokeStyle = c; x.lineWidth = 6; x.shadowColor = c; x.shadowBlur = 16;
  const r = 52 - 10 * lock;
  x.beginPath(); x.arc(X, Y, r, 0, Math.PI * 2); x.stroke();
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { x.beginPath(); x.moveTo(X + dx * (r - 14), Y + dy * (r - 14)); x.lineTo(X + dx * (r + 18), Y + dy * (r + 18)); x.stroke(); }
  x.fillStyle = c; x.beginPath(); x.arc(X, Y, 7, 0, Math.PI * 2); x.fill();
  x.shadowBlur = 0; x.font = FONT(30); x.textAlign = "center"; x.fillText("GAZE", X, Y - r - 26);
  x.restore();
}
// rider's-view inset: the waiting car seen from the front, wheels and driver's face
function inset(a, wheelK, faceK) {
  if (a <= 0) return;
  const X0 = 150, Y0 = 560, Wd = 720, Ht = 480;
  x.save(); x.globalAlpha = a;
  x.fillStyle = "rgba(7,6,15,0.95)"; rr(X0, Y0, Wd, Ht, 22); x.fill();
  x.strokeStyle = rgba(VIOLET, 0.8); x.lineWidth = 4; rr(X0, Y0, Wd, Ht, 22); x.stroke();
  x.font = FONT(30); x.fillStyle = VIOLET; x.textBaseline = "top"; x.fillText("RIDER'S VIEW", X0 + 24, Y0 + 18);
  x.save(); x.beginPath(); rr(X0, Y0, Wd, Ht, 22); x.clip();
  x.fillStyle = "#2a2733"; x.fillRect(X0, Y0 + 300, Wd, 180);
  // the car, three-quarter front, nose poking out of the side road
  const cx = 510, cy = 880;
  x.fillStyle = "#0c0b12"; rr(cx - 170, cy - 20, 70, 76, 20); x.fill(); rr(cx + 110, cy - 20, 70, 76, 20); x.fill();
  x.fillStyle = "#7d7a92"; rr(cx - 200, cy - 120, 400, 130, 30); x.fill();
  x.fillStyle = "#5d5a72"; x.beginPath(); x.moveTo(cx - 150, cy - 120); x.lineTo(cx - 110, cy - 220); x.lineTo(cx + 110, cy - 220); x.lineTo(cx + 150, cy - 120); x.closePath(); x.fill();
  x.fillStyle = "#1a1828"; x.beginPath(); x.moveTo(cx - 130, cy - 125); x.lineTo(cx - 100, cy - 205); x.lineTo(cx + 100, cy - 205); x.lineTo(cx + 130, cy - 125); x.closePath(); x.fill();
  x.fillStyle = "#e9c7a8"; x.beginPath(); x.arc(cx - 40, cy - 165, 22, 0, Math.PI * 2); x.fill();   // driver's face
  glow("#fff8d8", 20, () => { x.fillStyle = "#fff8d8"; rr(cx - 185, cy - 90, 60, 24, 8); x.fill(); rr(cx + 125, cy - 90, 60, 24, 8); x.fill(); });
  // wheel motion: front wheels start to roll
  const roll = wheelK * 6;
  x.strokeStyle = "#5a5870"; x.lineWidth = 5; for (const wx of [cx - 135, cx + 145]) { x.beginPath(); x.moveTo(wx - 18 * Math.cos(roll), cy + 18 + 18 * Math.sin(roll)); x.lineTo(wx + 18 * Math.cos(roll), cy + 18 - 18 * Math.sin(roll)); x.stroke(); }
  x.restore();
  if (wheelK > 0) { glow(GREEN, 20, () => { x.strokeStyle = GREEN; x.lineWidth = 8; for (const wx of [cx - 135, cx + 145]) { x.beginPath(); x.arc(wx, cy + 18, 62 * (0.8 + 0.2 * back(0, 1, wheelK)), 0, Math.PI * 2); x.stroke(); } }); }
  if (faceK > 0) { glow(RED, 20, () => { x.strokeStyle = RED; x.lineWidth = 8; x.beginPath(); x.arc(cx - 40, cy - 165, 46, 0, Math.PI * 2); x.stroke(); x.beginPath(); x.moveTo(cx - 72, cy - 197); x.lineTo(cx - 8, cy - 133); x.stroke(); }); }
  x.restore();
}

function frame(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  let p = 0.1, lat = 0, outline = null, brake = false, zoom = 0, ind = true;
  let gz = null; // {X,Y,c,a,lock}
  const L = [];

  if (id === "s1") {
    const Se = at("s1", "sees");
    p = lerp(0.05, 0.09, sm(0, d, u));
    const gx = lerp(820, 600, sm(Se - 0.6, Se + 0.3, u));
    gz = { X: gx, Y: ground(gx) - 40, c: WHITE, a: sm(Se - 0.6, Se - 0.3, u), lock: 0 };
  }
  if (id === "s2") {
    const Sp = at("s2", "speed"), Su = at("s2", "sure"), Lo = at("s2", "looking");
    p = lerp(0.09, 0.15, sm(0, d, u)); outline = sm(Sp - 0.2, Sp, u) > 0.5 ? RED : null;
    const gx = 600 + 60 * Math.sin(u * 1.5);
    gz = { X: gx, Y: ground(gx) - 40, c: WHITE, a: 1, lock: 0 };
    L.push(() => tag("SAME SPEED", 510, TY, RED, sm(Sp - 0.1, Sp + 0.15, u) * (1 - sm(Su - 0.2, Su, u))));
    L.push(() => tag("SURE THEY SEE YOU", 510, TY, RED, sm(Su - 0.05, Su + 0.2, u)));
    void Lo;
  }
  if (id === "s3") {
    const Lk = at("s3", "look"), Pa = at("s3", "past"), Pu = at("s3", "pull"), Ac = at("s3", "across");
    p = lerp(0.15, 0.2, sm(0, Pu, u)); outline = RED;
    // gaze sweeps from right to left, straight over the pillar where the bike is, and on
    const gx = lerp(600, -40, sm(Lk - 0.1, Pa + 0.35, u));
    gz = { X: gx, Y: ground(gx) - 40, c: WHITE, a: 1 - sm(Pu - 0.2, Pu, u), lock: 0 };
    zoom = sm(Pu - 0.05, Ac + 0.3, u);                     // the car pulls out
    p = lerp(p, 0.5, zoom);
    L.push(() => tag("LOOKED RIGHT PAST", 510, TY, RED, sm(Pa - 0.2, Pa + 0.05, u) * (1 - sm(Pu - 0.25, Pu - 0.05, u))));
    L.push(() => tag("CAR PULLS OUT", 510, TY, RED, sm(Pu - 0.05, Pu + 0.2, u)));
    L.push(() => { const f = flash(u, Ac + 0.25); if (f > 0) { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = rgba(RED, 0.3 * f); x.fillRect(0, 0, 1080, 1920); x.restore(); } });
    L.push(() => stamp("x", 800, 640, back(Ac + 0.3, Ac + 0.6, u) * 0.7, RED));
  }
  if (id === "s4") {
    const Sl = at("s4", "slow"), Co = at("s4", "cover"), Ju = at("s4", "junction");
    p = lerp(0.26, 0.34, sm(0, d, u) * (1 - 0.4 * sm(Sl, Sl + 0.6, u))); outline = GREEN; brake = u > Co;
    L.push(() => tag("SLOW DOWN", 510, TY, GREEN, sm(Sl - 0.1, Sl + 0.15, u) * (1 - sm(Co - 0.25, Co - 0.05, u))));
    L.push(() => tag("COVER THE BRAKES", 510, TY, GREEN, sm(Co - 0.1, Co + 0.15, u) * (1 - sm(Ju - 0.3, Ju - 0.1, u))));
    L.push(() => tag("EVERY JUNCTION", 510, TY, VIOLET, sm(Ju - 0.1, Ju + 0.15, u)));
  }
  if (id === "s5") {
    const Wh = at("s5", "wheels"), No = at("s5", "not"), Fa = at("s5", "face");
    p = 0.34; outline = GREEN; brake = true;
    L.push(() => inset(sm(-0.1, 0.15, u), sm(Wh - 0.3, Wh, u), sm(Fa - 0.3, Fa, u)));
    L.push(() => tag("WATCH THE WHEELS", 510, TY, GREEN, sm(Wh - 0.25, Wh, u) * (1 - sm(No - 0.15, No, u))));
    L.push(() => tag("NOT THE FACE", 510, TY, RED, sm(No - 0.05, No + 0.2, u)));
  }
  if (id === "s6") {
    const Mo = at("s6", "move"), St = at("s6", "stand"), Re = at("s6", "ready");
    p = lerp(0.34, 0.38, sm(0, d, u)); lat = sm(Mo, St, u); outline = GREEN; brake = u > Re;
    const b = bikePos(p, lat), gx = lerp(620, b.X, sm(St - 0.2, St + 0.3, u));
    gz = { X: gx, Y: lerp(ground(620) - 40, b.Y - 60 * b.s, sm(St - 0.2, St + 0.3, u)), c: sm(St, St + 0.3, u) > 0.5 ? GREEN : WHITE, a: 1, lock: sm(St, St + 0.3, u) };
    L.push(() => tag("STAND OUT", 510, TY, GREEN, sm(St - 0.1, St + 0.15, u) * (1 - sm(Re - 0.25, Re - 0.05, u))));
    L.push(() => tag("READY TO STOP", 510, TY, GREEN, sm(Re - 0.1, Re + 0.15, u)));
    L.push(() => stamp("v", 800, 640, back(Re + 0.4, Re + 0.7, u) * 0.7, GREEN));
  }
  if (id === "s7" || id === "s8") { p = 0.38; lat = 1; outline = null; }

  x.save();
  if (zoom > 0) { const z = 1 + 0.7 * zoom; x.translate(300, 760); x.scale(z, z); x.translate(-300 - 120 * zoom, -760); }
  outside(t);
  const rb = bike(p, lat, outline, brake);
  x.restore();
  cabin(t, ind);
  if (gz) gaze(gz.X, gz.Y, gz.c, gz.a, gz.lock);
  L.forEach((f) => f(rb));

  if (id === "s1") words(["NEVER ASSUME", "THEY SEE YOU"], RED, 470, 0.0, 1, 150, Math.max(flash(u, 0.05), flash(u, at("s1", "never")), flash(u, at("s1", "sees"))));
  if (id === "s7") {
    x.save(); x.fillStyle = "rgba(7,6,15,0.8)"; x.fillRect(0, 0, 1080, 1920); x.restore();
    words(["THEY MAY NOT", "SEE YOU."], ORANGE, 640, 0.0, 1, 160, flash(u, 0.05));
    words(["BE READY."], ORANGE, 990, at("s7", "be") - 0.05, 1, 180, flash(u, at("s7", "ready")));
  }
  if (id === "s8") {
    x.save(); x.fillStyle = "rgba(7,6,15,0.9)"; x.fillRect(0, 0, 1080, 1920); x.restore();
    const [c1 = "DOWNLOAD", c2 = "APEX"] = BRAND.cta || [];
    words([c1], WHITE, 720, 0.1, 1, 130);
    words([c2], RED, 920, 0.25, 1, 170);
    if (BRAND.sub) tag(BRAND.sub, 510, 1110, GREEN, sm(0.5, 0.75, u), 50);
  }
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["they-see-you-driver"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
