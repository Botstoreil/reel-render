// motogp-tyres (Apex 64, TikTok, MotoGP explainer M4) - THERMAL CAMERA style: one big tyre seen side-on through a
// false-colour thermal camera (blue = cold, red/yellow = hot) with a HOT/COLD scale bar. s1 the tyre in its electric
// blanket, s2 cold blue rubber slides with red skid streaks, s3 the blanket heats it then peels off and riding keeps it
// hot, s4 a close-up where hot rubber flows into the tarmac's texture, s5 a street tyre with a lower scale, s6 a frosty
// morning with a GRIP bar that fills slowly. No numbers invented, no logos. Time only from hf-seek.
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
const RED = "#ff4d5e", GREEN = "#3dffa0", VIOLET = "#a98bff", ORANGE = "#ffa733", WHITE = "#f2f6ff", INK = "#050b18", CYAN = "#6fd8ff";
const FONT = (px) => `900 ${px}px Inter, Arial, sans-serif`;
function rr(X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
function mix(a, b, k) { const A = hx(a), B = hx(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], k))).join(",")})`; }
const rgba = (h, a) => { const [r, g, b] = hx(h); return `rgba(${r},${g},${b},${a})`; };
function glow(c, b, f) { x.save(); x.shadowColor = c; x.shadowBlur = b; f(); x.restore(); }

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
const TY = 395;
function tag(txt, X, Y, color, a, px = 56) {
  if (a <= 0) return;
  x.save(); x.font = FONT(px);
  const w = x.measureText(txt).width + 56, h = px * 1.6, s = 0.7 + 0.3 * back(0, 1, a);
  X = cl(X, 80 + w / 2, 925 - w / 2); Y = cl(Y, 320, 1200);
  x.translate(X, Y); x.scale(s, s); x.globalAlpha = Math.min(1, a * 1.5);
  x.fillStyle = "rgba(5,11,24,0.92)"; rr(-w / 2, -h / 2, w, h, 14); x.fill();
  glow(color, 20, () => { x.strokeStyle = color; x.lineWidth = 5; rr(-w / 2, -h / 2, w, h, 14); x.stroke(); });
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = color; x.fillText(txt, 0, 3);
  x.restore();
}

// ---------- thermal palette ----------
const STOPS = [[0, "#0d1460"], [0.22, "#2f45ff"], [0.45, "#9b2bd0"], [0.68, "#ff3d3d"], [0.86, "#ffae1a"], [1, "#fff4a8"]];
function heat(k) {
  k = cl(k);
  for (let i = 1; i < STOPS.length; i++) if (k <= STOPS[i][0]) { const [a, ca] = STOPS[i - 1], [b, cb] = STOPS[i]; return mix(ca, cb, (k - a) / (b - a)); }
  return STOPS[STOPS.length - 1][1];
}
let curT = 0;
const TC = [470, 860], RT = 270, RI = 160, GY = TC[1] + RT;    // tyre centre, outer / rim radius, ground
function backdrop(frost) {
  x.fillStyle = heat(0.04); x.fillRect(0, 0, 1080, 1920);
  // thermal noise rows (deterministic)
  for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(80,100,255,${0.03 + ((i * 7) % 5) * 0.01})`; x.fillRect(0, 300 + i * 18, 1080, 9); }
  x.fillStyle = heat(frost ? 0.02 : 0.14); x.fillRect(0, GY, 1080, 1920 - GY);
  // road texture moving left (rolling)
  x.fillStyle = heat(frost ? 0.1 : 0.22);
  for (let i = 0; i < 40; i++) { const X = ((i * 61 - curT * 700) % 1160 + 1160) % 1160 - 40; x.fillRect(X, GY + 12 + (i % 5) * 14, 18 + (i % 3) * 8, 5); }
  // camera frame: corners, REC, label
  x.strokeStyle = rgba(WHITE, 0.7); x.lineWidth = 6;
  for (const [X, Y, sx, sy] of [[70, 290, 1, 1], [950, 290, -1, 1], [70, 1200, 1, -1], [950, 1200, -1, -1]]) { x.beginPath(); x.moveTo(X, Y + sy * 60); x.lineTo(X, Y); x.lineTo(X + sx * 60, Y); x.stroke(); }
  x.font = FONT(26); x.fillStyle = rgba(WHITE, 0.8); x.textAlign = "left"; x.textBaseline = "middle"; x.fillText("THERMAL CAM", 100, 1170);
  if (Math.floor(curT * 2) % 2 === 0) { x.fillStyle = RED; x.beginPath(); x.arc(900, 1170, 10, 0, Math.PI * 2); x.fill(); }
  if (frost) { x.fillStyle = "rgba(220,240,255,0.8)"; for (let i = 0; i < 70; i++) { const X = (i * 151) % 1040 + 20, Y = 300 + ((i * 97 + curT * 60 * (1 + (i % 3))) % 900); x.beginPath(); x.arc(X, Y, 3 + (i % 3), 0, Math.PI * 2); x.fill(); } }
}
function scaleBar(k, a = 1) {
  const X0 = 850, Y0 = 520, H = 480;
  x.save(); x.globalAlpha = a;
  const g = x.createLinearGradient(0, Y0 + H, 0, Y0);
  STOPS.forEach(([p, c]) => g.addColorStop(p, c));
  x.fillStyle = g; rr(X0, Y0, 44, H, 10); x.fill();
  x.strokeStyle = rgba(WHITE, 0.7); x.lineWidth = 3; rr(X0, Y0, 44, H, 10); x.stroke();
  x.font = FONT(26); x.fillStyle = WHITE; x.textAlign = "center"; x.fillText("HOT", X0 + 22, Y0 - 26); x.fillText("COLD", X0 + 22, Y0 + H + 30);
  const my = Y0 + H * (1 - k);
  x.fillStyle = WHITE; x.beginPath(); x.moveTo(X0 - 8, my); x.lineTo(X0 - 34, my - 16); x.lineTo(X0 - 34, my + 16); x.closePath(); x.fill();
  x.restore();
}
function tyre(k, dx = 0, spin = 1, street = false) {
  const cx = TC[0] + dx, cy = TC[1];
  // tread ring, a touch hotter at the surface
  const g = x.createRadialGradient(cx, cy, RI, cx, cy, RT);
  g.addColorStop(0, heat(k * 0.8)); g.addColorStop(1, heat(Math.min(1, k * 1.05 + 0.02)));
  x.fillStyle = g; x.beginPath(); x.arc(cx, cy, RT, 0, Math.PI * 2); x.arc(cx, cy, RI, 0, Math.PI * 2, true); x.fill();
  // tread sipes rotating (street tyre only; slicks have none)
  if (street) { x.strokeStyle = heat(k * 0.6); x.lineWidth = 8;
    for (let i = 0; i < 24; i++) { const a = curT * 3 * spin + (i * Math.PI * 2) / 24; x.beginPath(); x.moveTo(cx + Math.cos(a) * (RT - 6), cy + Math.sin(a) * (RT - 6)); x.lineTo(cx + Math.cos(a + 0.08) * (RT - 50), cy + Math.sin(a + 0.08) * (RT - 50)); x.stroke(); } }
  // rim: cooler metal, spokes turning
  x.fillStyle = heat(0.3 + k * 0.15); x.beginPath(); x.arc(cx, cy, RI, 0, Math.PI * 2); x.fill();
  x.fillStyle = heat(0.12); x.beginPath(); x.arc(cx, cy, RI - 26, 0, Math.PI * 2); x.fill();
  x.strokeStyle = heat(0.32 + k * 0.15); x.lineWidth = 22; x.lineCap = "round";
  for (let i = 0; i < 3; i++) { const a = curT * 3 * spin + (i * Math.PI * 2) / 3; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * (RI - 20), cy + Math.sin(a) * (RI - 20)); x.stroke(); }
  x.fillStyle = heat(0.5); x.beginPath(); x.arc(cx, cy, 30, 0, Math.PI * 2); x.fill();
  if (street) { x.strokeStyle = VIOLET; x.lineWidth = 6; x.beginPath(); x.arc(cx, cy, RI - 3, 0, Math.PI * 2); x.stroke(); }
}
// electric blanket wrapped round the tread; cover = fraction of the circle still wrapped
function blanket(cover, glowK) {
  if (cover <= 0.01) return;
  const cx = TC[0], cy = TC[1], a0 = -Math.PI / 2, a1 = a0 + Math.PI * 2 * cover;
  x.save();
  x.fillStyle = heat(0.78 + 0.15 * glowK); x.shadowColor = heat(0.9); x.shadowBlur = 30 * glowK;
  x.beginPath(); x.arc(cx, cy, RT + 44, a0, a1); x.arc(cx, cy, RT - 30, a1, a0, true); x.closePath(); x.fill();
  x.shadowBlur = 0; x.strokeStyle = heat(0.98); x.lineWidth = 4; x.setLineDash([14, 12]);
  x.beginPath(); x.arc(cx, cy, RT + 7, a0, a1); x.stroke(); x.setLineDash([]);
  for (let i = 0; i <= 18 * cover; i++) { const a = a0 + (i * Math.PI * 2) / 18; x.beginPath(); x.moveTo(cx + Math.cos(a) * (RT - 30), cy + Math.sin(a) * (RT - 30)); x.lineTo(cx + Math.cos(a) * (RT + 44), cy + Math.sin(a) * (RT + 44)); x.stroke(); }
  // cable + plug box
  if (cover > 0.9) { x.strokeStyle = heat(0.55); x.lineWidth = 12; x.beginPath(); x.moveTo(cx + RT + 30, cy - 60); x.bezierCurveTo(cx + RT + 140, cy - 80, 760, 560, 800, 520); x.stroke();
    x.fillStyle = heat(0.6); rr(770, 470, 70, 60, 10); x.fill(); }
  x.restore();
}
function skid(a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a;
  glow(RED, 18, () => { x.strokeStyle = RED; x.lineWidth = 10; x.lineCap = "round";
    for (let i = 0; i < 4; i++) { const Y = GY + 10 + i * 14, L = 160 + i * 40, o = (curT * 900 + i * 60) % 120; x.beginPath(); x.moveTo(TC[0] - 40 - o, Y); x.lineTo(TC[0] - 40 - o - L, Y); x.stroke(); } });
  x.restore();
}
// s4 close-up: hot rubber flowing into the tarmac's texture
function closeUp(k, grip, a) {
  if (a <= 0) return;
  const X0 = 140, Y0 = 520, Wd = 680, H = 560, gy = Y0 + 380;
  x.save(); x.globalAlpha = a;
  x.fillStyle = "rgba(5,11,24,0.96)"; rr(X0, Y0, Wd, H, 30); x.fill();
  x.save(); rr(X0, Y0, Wd, H, 30); x.clip();
  const bump = (X) => gy - 34 * Math.abs(Math.sin(X * 0.045)) - 18 * Math.abs(Math.sin(X * 0.11 + 1));
  // tarmac
  x.fillStyle = "#3a3f4c"; x.beginPath(); x.moveTo(X0, Y0 + H);
  for (let X = X0; X <= X0 + Wd; X += 6) x.lineTo(X, bump(X)); x.lineTo(X0 + Wd, Y0 + H); x.closePath(); x.fill();
  // rubber block: its bottom edge sinks from flat (cold) into the bumps (hot)
  x.fillStyle = heat(lerp(0.2, 0.85, k)); x.beginPath(); x.moveTo(X0, Y0 + 60);
  x.lineTo(X0 + Wd, Y0 + 60);
  for (let X = X0 + Wd; X >= X0; X -= 6) x.lineTo(X, lerp(gy - 56, bump(X), k));
  x.closePath(); x.fill();
  if (grip > 0) { x.strokeStyle = rgba(GREEN, grip); x.lineWidth = 8; x.shadowColor = GREEN; x.shadowBlur = 20; x.beginPath();
    for (let X = X0; X <= X0 + Wd; X += 6) (X === X0 ? x.moveTo(X, bump(X)) : x.lineTo(X, bump(X))); x.stroke(); }
  x.restore();
  x.strokeStyle = rgba(GREEN, 0.8); x.lineWidth = 5; rr(X0, Y0, Wd, H, 30); x.stroke();
  x.font = FONT(28); x.fillStyle = WHITE; x.textAlign = "left"; x.fillText("RUBBER", X0 + 30, Y0 + 30); x.fillText("TARMAC", X0 + 30, Y0 + H - 30);
  x.restore();
}
function gripBar(k, a) {
  if (a <= 0) return;
  const X0 = 110, Y0 = 520, H = 480;
  x.save(); x.globalAlpha = a;
  x.fillStyle = "rgba(5,11,24,0.9)"; rr(X0 - 14, Y0 - 14, 80, H + 28, 16); x.fill();
  glow(VIOLET, 16, () => { x.fillStyle = VIOLET; rr(X0, Y0 + H * (1 - k), 52, H * k, 10); x.fill(); });
  x.font = FONT(30); x.fillStyle = WHITE; x.textAlign = "left"; x.fillText("GRIP", X0 - 8, Y0 + H + 52);
  x.restore();
}

function frame(t) {
  const { id, u, d } = sceneOf(t);
  curU = u; curT = t;
  x.setTransform(1, 0, 0, 1, 0, 0);
  const L = [];
  let k = 0.85, cover = 0, bGlow = 0, dx = 0, spin = 1, street = false, frost = false, scaleK = null, sk = 0, panel = null;

  if (id === "s1") { cover = 1; bGlow = 0.6 + 0.4 * flash(u, at("s1", "blankets")); k = 0.8; spin = 0; }
  if (id === "s2") {
    const Co = at("s2", "cold"), Ha = at("s2", "hard"), Sl = at("s2", "slides"), Gr = at("s2", "gripping");
    k = 0.12; spin = 2.4; sk = sm(Sl - 0.15, Sl + 0.1, u); dx = sk * 14 * Math.sin(t * 40);
    L.push(() => tag("COLD = HARD", 510, TY, RED, sm(Co - 0.1, Co + 0.15, u) * (1 - sm(Sl - 0.25, Sl - 0.05, u))));
    L.push(() => tag("SLIDES, NO GRIP", 510, TY, RED, sm(Sl - 0.1, Sl + 0.15, u)));
    void Ha; void Gr;
  }
  if (id === "s3") {
    const He = at("s3", "heat"), St = at("s3", "start"), Ri = at("s3", "riding"), Ho = at("s3", "hot");
    cover = sm(-0.1, 0.35, u) * (1 - sm(St, St + 0.4, u)); bGlow = 1;
    k = lerp(0.12, 0.82, sm(He - 0.1, St, u)); spin = sm(St, Ri, u) * 1.6;
    L.push(() => tag("BLANKETS HEAT THEM", 510, TY, RED, sm(-0.1, 0.15, u) * (1 - sm(St - 0.25, St - 0.05, u))));
    L.push(() => tag("RIDING KEEPS THEM HOT", 510, TY, RED, sm(Ri - 0.25, Ri, u)));
    void Ho;
  }
  if (id === "s4") {
    const Ho = at("s4", "hot"), So = at("s4", "soft"), Gr = at("s4", "grips");
    k = 0.85;
    panel = () => closeUp(sm(Ho, So + 0.4, u), sm(Gr - 0.2, Gr + 0.2, u), sm(-0.15, 0.15, u));
    L.push(() => tag("SOFT AND STICKY", 510, TY, GREEN, sm(So - 0.2, So + 0.05, u) * (1 - sm(Gr - 0.25, Gr - 0.05, u))));
    L.push(() => tag("GRIPS THE TARMAC", 510, TY, GREEN, sm(Gr - 0.1, Gr + 0.15, u)));
    void Ho;
  }
  if (id === "s5") {
    const Yo = at("s5", "your"), Lo = at("s5", "lower");
    street = true; k = lerp(0.85, 0.55, sm(Lo - 0.2, Lo + 0.4, u)); scaleK = k;
    L.push(() => tag("YOUR TYRES TOO", 510, TY, VIOLET, sm(Yo - 0.1, Yo + 0.15, u) * (1 - sm(Lo - 0.25, Lo - 0.05, u))));
    L.push(() => tag("LOWER TEMPERATURE", 510, TY, GREEN, sm(Lo - 0.1, Lo + 0.15, u)));
  }
  if (id === "s6") {
    const Co = at("s6", "cold"), Mi = at("s6", "minutes"), Le = at("s6", "least");
    street = true; frost = true; k = lerp(0.1, 0.3, sm(Mi, d, u)); scaleK = k;
    L.push(() => gripBar(lerp(0.15, 0.5, sm(Mi, d + 0.3, u)), sm(Co, Co + 0.3, u)));
    L.push(() => tag("COLD MORNING", 510, TY, VIOLET, sm(Co - 0.1, Co + 0.15, u) * (1 - sm(Mi - 0.25, Mi - 0.05, u))));
    L.push(() => tag("FIRST MINUTES", 510, TY, VIOLET, sm(Mi - 0.1, Mi + 0.15, u) * (1 - sm(Le - 0.25, Le - 0.05, u))));
    L.push(() => tag("LEAST GRIP", 510, TY, VIOLET, sm(Le - 0.1, Le + 0.15, u)));
  }
  if (id === "s7" || id === "s8") { street = true; frost = true; k = 0.2; }

  backdrop(frost);
  tyre(k, dx, spin, street);
  blanket(cover, bGlow);
  skid(sk);
  scaleBar(scaleK === null ? k : scaleK);
  if (panel) panel();
  L.forEach((f) => f());

  if (id === "s1") words(["WHY HEAT", "THE TYRES?"], RED, 385, -0.6, 1, 140, Math.max(flash(u, at("s1", "tyres")), flash(u, at("s1", "blankets"))));
  if (id === "s7") {
    x.save(); x.fillStyle = "rgba(5,11,24,0.82)"; x.fillRect(0, 0, 1080, 1920); x.restore();
    words(["COLD TYRES?", "EASY ON THE BRAKES"], ORANGE, 640, 0.0, 1, 140, flash(u, at("s7", "brakes")));
    words(["AND THE LEAN", "UNTIL THEY WARM UP."], ORANGE, 990, at("s7", "lean") - 0.25, 1, 130, flash(u, at("s7", "warm")));
  }
  if (id === "s8") {
    x.save(); x.fillStyle = "rgba(5,11,24,0.9)"; x.fillRect(0, 0, 1080, 1920); x.restore();
    const [c1 = "DOWNLOAD", c2 = "APEX"] = BRAND.cta || [];
    words([c1], WHITE, 720, 0.1, 1, 130);
    words([c2], RED, 920, 0.25, 1, 170);
    if (BRAND.sub) tag(BRAND.sub, 510, 1110, GREEN, sm(0.5, 0.75, u), 50);
  }
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["motogp-tyres"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
