// fogged-visor (Apex 71, TikTok, NEVER) - INSIDE THE HELMET style: the whole screen is the rider's view through the visor
// port on a cold blue dawn road, a car ahead with two tail lights. The fog is real blur + a white condensation film with
// droplets that grows from the breath. s2-s3 the visor fogs and the car turns into a red smear. s4 the visor cracks open
// (a clear band at the bottom) and the vent blows air in, s5 an anti-fog inner lens slides in and breath puffs no longer
// stick, s6 fog creeps back, the view pulls over to the kerb and a glove wipe clears it. Time only from hf-seek.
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
const off = document.createElement("canvas"); off.width = 1080; off.height = 1920;
const o = off.getContext("2d");
const RED = "#ff4d5e", GREEN = "#3dffa0", VIOLET = "#a98bff", ORANGE = "#ffa733", WHITE = "#f2f6ff", INK = "#04070d", CYAN = "#7fdcff";
const FONT = (px) => `900 ${px}px Inter, Arial, sans-serif`;
function rr(c, X, Y, w, h, r) { c.beginPath(); c.moveTo(X + r, Y); c.arcTo(X + w, Y, X + w, Y + h, r); c.arcTo(X + w, Y + h, X, Y + h, r); c.arcTo(X, Y + h, X, Y, r); c.arcTo(X, Y, X + w, Y, r); c.closePath(); }
const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
function mix(a, b, k) { const A = hx(a), B = hx(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], k))).join(",")})`; }
const rgba = (h, a) => { const [r, g, b] = hx(h); return `rgba(${r},${g},${b},${a})`; };
function glow(c, col, b, f) { c.save(); c.shadowColor = col; c.shadowBlur = b; f(); c.restore(); }
const rnd = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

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
      const s0 = t0 + wi * 0.07, kk = back(s0, s0 + 0.3, curU), op = sm(s0, s0 + 0.1, curU);
      x.save(); x.translate(X + ws[i] / 2, Y + (1 - kk) * 30); x.scale(0.5 + 0.5 * kk, 0.5 + 0.5 * kk); x.globalAlpha = a * op;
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
const TY = 330;
function tag(txt, X, Y, color, a, px = 56) {
  if (a <= 0) return;
  x.save(); x.font = FONT(px);
  const w = x.measureText(txt).width + 56, h = px * 1.6, s = 0.7 + 0.3 * back(0, 1, a);
  X = cl(X, 80 + w / 2, 925 - w / 2); Y = cl(Y, 300, 1360);
  x.translate(X, Y); x.scale(s, s); x.globalAlpha = Math.min(1, a * 1.5);
  x.fillStyle = "rgba(4,7,13,0.92)"; rr(x, -w / 2, -h / 2, w, h, 14); x.fill();
  glow(x, color, 20, () => { x.strokeStyle = color; x.lineWidth = 5; rr(x, -w / 2, -h / 2, w, h, 14); x.stroke(); });
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = color; x.fillText(txt, 0, 3);
  x.restore();
}

// ---------- the road seen through the visor (drawn into `o`) ----------
const VX = 60, VY = 450, VW = 900, VH = 900, HZ = 800;    // visor port, horizon
function road(t, dist, pan, carZ, brake) {
  const g = o.createLinearGradient(0, VY, 0, HZ); g.addColorStop(0, "#0b1d3c"); g.addColorStop(0.75, "#2d4a78"); g.addColorStop(1, "#e08a5a");
  o.fillStyle = g; o.fillRect(0, 0, 1080, HZ);
  o.fillStyle = "#0e1626"; o.fillRect(0, HZ, 1080, 1920 - HZ);
  // frost-white verge + bare trees
  o.fillStyle = "#3a4b66"; o.fillRect(0, HZ - 6, 1080, 10);
  for (let i = 0; i < 9; i++) { const X = ((i * 137 + pan * 0.3) % 1200) - 60, h = 60 + rnd(i) * 70; o.strokeStyle = "#16233b"; o.lineWidth = 6; o.beginPath(); o.moveTo(X, HZ); o.lineTo(X, HZ - h); o.moveTo(X, HZ - h * 0.6); o.lineTo(X + 22, HZ - h * 0.85); o.moveTo(X, HZ - h * 0.5); o.lineTo(X - 20, HZ - h * 0.75); o.stroke(); }
  const cx = 510 + pan, bw = 900;
  o.fillStyle = "#1f2a3d"; o.beginPath(); o.moveTo(cx - 40, HZ); o.lineTo(cx + 40, HZ); o.lineTo(cx + bw, 1920); o.lineTo(cx - bw, 1920); o.closePath(); o.fill();
  // lane dashes coming at us
  o.fillStyle = "#c9d6ea";
  for (let i = 0; i < 8; i++) {
    const z = ((i / 8 + dist) % 1), y = HZ + Math.pow(z, 2.2) * 1100, w = 4 + z * 26, h = 10 + z * 120;
    o.fillRect(cx - w / 2, y, w, h);
  }
  o.strokeStyle = "#8fa4c4"; o.lineWidth = 6; o.beginPath(); o.moveTo(cx + 36, HZ); o.lineTo(cx + bw * 0.92, 1920); o.moveTo(cx - 36, HZ); o.lineTo(cx - bw * 0.92, 1920); o.stroke();
  // car ahead (rear view), size from distance carZ (0 far .. 1 close)
  const s = lerp(0.45, 1.25, carZ), w = 300 * s, h = 190 * s, X = cx - w / 2, Y = HZ + 40 * s - h * 0.55;
  o.fillStyle = "#1a2232"; rr(o, X, Y, w, h, 24 * s); o.fill();
  o.fillStyle = "#2c3a55"; rr(o, X + w * 0.12, Y - h * 0.38, w * 0.76, h * 0.48, 18 * s); o.fill();
  o.fillStyle = "#0b1220"; rr(o, X + w * 0.2, Y - h * 0.3, w * 0.6, h * 0.3, 10 * s); o.fill();
  o.fillStyle = "#c8cfdb"; rr(o, cx - 40 * s, Y + h * 0.5, 80 * s, 26 * s, 4); o.fill();    // plate
  const tl = 0.6 + 0.4 * brake;
  for (const sx of [-1, 1]) glow(o, RED, 30 + 40 * brake, () => { o.fillStyle = rgba(RED, tl); rr(o, cx + sx * w * 0.36 - 34 * s, Y + h * 0.2, 68 * s, 34 * s, 8); o.fill(); });
  void t;
}
// fog film: blur of the road + white condensation + droplets, clipped to the fogged area
function fogged(f, clearBand, wipeX) {
  x.save(); rr(x, VX, VY, VW, VH, 120); x.clip();
  x.drawImage(off, 0, 0);
  if (f > 0.01) {
    x.save();
    const wx = wipeX ?? VX; x.beginPath(); x.rect(wx, VY, Math.max(0, VX + VW - wx), VH - clearBand); x.clip();
    x.filter = `blur(${(22 * f).toFixed(1)}px)`; x.drawImage(off, 0, 0); x.filter = "none";
    const g = x.createRadialGradient(510, 1250, 50, 510, 900, 700); g.addColorStop(0, `rgba(225,232,242,${0.72 * f})`); g.addColorStop(1, `rgba(200,212,228,${0.45 * f})`);
    x.fillStyle = g; x.fillRect(VX, VY, VW, VH);
    for (let i = 0; i < 160; i++) { const X = VX + rnd(i) * VW, Y = VY + rnd(i + 999) * VH, r = 2 + rnd(i + 55) * 7; x.fillStyle = `rgba(255,255,255,${0.5 * f * cl(f * 2 - rnd(i + 7))})`; x.beginPath(); x.arc(X, Y, r, 0, Math.PI * 2); x.fill(); }
    x.restore();
  }
  x.restore();
}
function helmet(visorLift) {
  // the dark helmet shell around the port, inner padding, visor edge line
  // round 2: rr() begins a new path, which made this fill the port itself; build one path with both shapes
  x.save(); x.fillStyle = "#05080f"; x.beginPath(); x.rect(0, 0, 1080, 1920);
  { const X = VX, Y = VY, w = VW, h = VH, r = 120; x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
  x.fill("evenodd"); x.restore();
  glow(x, CYAN, 18, () => { x.strokeStyle = rgba(CYAN, 0.55); x.lineWidth = 6; rr(x, VX, VY, VW, VH, 120); x.stroke(); });
  x.strokeStyle = "#1c2840"; x.lineWidth = 34; rr(x, VX - 22, VY - 22, VW + 44, VH + 44, 140); x.stroke();
  if (visorLift > 0) { const Y = VY + VH - visorLift; glow(x, CYAN, 20, () => { x.strokeStyle = CYAN; x.lineWidth = 7; x.beginPath(); x.moveTo(VX + 60, Y); x.lineTo(VX + VW - 60, Y); x.stroke(); }); }
}
function breath(u0, a) {   // warm puff rising from the bottom centre
  if (a <= 0) return;
  for (let i = 0; i < 5; i++) {
    const k = cl(u0 - i * 0.12), r = 60 + 220 * k;
    x.fillStyle = `rgba(255,170,110,${0.28 * a * (1 - k)})`; x.beginPath(); x.ellipse(510 + (rnd(i) - 0.5) * 120, 1340 - 260 * k, r, r * 0.6, 0, 0, Math.PI * 2); x.fill();
  }
}
function vent(a, t) {   // air chevrons blowing in from the top edge
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.strokeStyle = CYAN; x.lineWidth = 8; x.lineCap = "round";
  for (let r = 0; r < 3; r++) for (const sx of [-140, 0, 140]) { const y = VY + 40 + ((t * 260 + r * 90) % 270); x.beginPath(); x.moveTo(510 + sx - 34, y); x.lineTo(510 + sx, y + 30); x.lineTo(510 + sx + 34, y); x.stroke(); }
  x.restore();
}
function insert(a) {   // anti-fog inner lens outline sliding in
  if (a <= 0) return;
  const k = back(0, 1, a), X = lerp(-VW, VX + 70, k);
  x.save(); glow(x, VIOLET, 26, () => { x.strokeStyle = VIOLET; x.lineWidth = 8; rr(x, X, VY + 70, VW - 140, VH - 140, 90); x.stroke(); });
  x.fillStyle = rgba(VIOLET, 0.08); rr(x, X, VY + 70, VW - 140, VH - 140, 90); x.fill();
  x.font = FONT(30); x.fillStyle = VIOLET; x.textAlign = "center"; x.fillText("INNER LENS", X + (VW - 140) / 2, VY + 120); x.restore();
}

function frame(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 1080, 1920);
  let f = 0, band = 0, lift = 0, pan = 0, carZ = 0.35, brake = 0, speed = 1, wipe = null;
  const L = [];

  if (id === "s2") {
    const Cl = at("s2", "close"), Br = at("s2", "breathe"), Fo = at("s2", "fogs");
    lift = 30 * (1 - sm(Cl, Cl + 0.4, u)); f = 0.85 * sm(Br + 0.2, Fo + 0.3, u);
    L.push(() => breath(u - Br, sm(Br - 0.1, Br + 0.1, u)));
    L.push(() => tag("VISOR CLOSED", 510, TY, RED, sm(Cl - 0.1, Cl + 0.15, u) * (1 - sm(Br - 0.25, Br - 0.05, u)), 58));
    L.push(() => tag("YOUR BREATH FOGS IT", 510, TY, RED, sm(Br - 0.1, Br + 0.15, u), 50));
  }
  if (id === "s3") {
    const Ca = at("s3", "car"), Bl = at("s3", "blur"), Re = at("s3", "red");
    f = 0.9; carZ = lerp(0.35, 0.8, sm(Ca, d, u)); brake = sm(Ca, Ca + 0.3, u);
    L.push(() => tag("WHERE IS THE CAR?", 510, TY, RED, sm(Ca - 0.1, Ca + 0.15, u) * (1 - sm(Bl - 0.25, Bl - 0.05, u)), 54));
    L.push(() => tag("BLUR OF RED LIGHTS", 510, TY, RED, sm(Bl - 0.1, Bl + 0.15, u), 52));
    L.push(() => { const a = flash(u, Re + 0.2); if (a <= 0) return; x.save(); x.globalAlpha = 0.35 * a; x.fillStyle = RED; rr(x, VX, VY, VW, VH, 120); x.fill(); x.restore(); });
  }
  if (id === "s4") {
    const Op = at("s4", "open"), Cr = at("s4", "crack", 2), Ve = at("s4", "vent");
    lift = 70 * sm(Op, Op + 0.4, u); band = lift; f = 0.85 - 0.45 * sm(Op, Cr, u) - 0.4 * sm(Cr, d, u);
    L.push(() => vent(sm(Cr - 0.1, Cr + 0.2, u), t));
    L.push(() => tag("CRACK THE VISOR", 510, TY, GREEN, sm(Op - 0.1, Op + 0.15, u) * (1 - sm(Cr - 0.25, Cr - 0.05, u)), 56));
    L.push(() => tag("OR OPEN THE VENT", 510, TY, GREEN, sm(Cr - 0.1, Cr + 0.15, u), 54));
    void Ve;
  }
  if (id === "s5") {
    const An = at("s5", "anti"), St = at("s5", "stops");
    lift = 0; f = 0;
    L.push(() => insert(sm(An - 0.1, An + 0.4, u)));
    L.push(() => breath(((u - St) % 1.2 + 1.2) % 1.2, sm(St - 0.1, St, u) * 0.8));
    L.push(() => tag("ANTI-FOG INSERT", 510, TY, VIOLET, sm(An - 0.1, An + 0.15, u) * (1 - sm(St - 0.25, St - 0.05, u)), 56));
    L.push(() => tag("BREATH WON'T STICK", 510, TY, GREEN, sm(St - 0.1, St + 0.15, u), 52));
  }
  if (id === "s6") {
    const Fo = at("s6", "fogs"), Pu = at("s6", "pull"), Cl = at("s6", "clear");
    f = 0.7 * sm(0, Fo + 0.2, u); const k = sm(Pu - 0.1, Cl, u); pan = -320 * k; speed = 1 - k; carZ = lerp(0.35, 0.1, k);
    wipe = u > Cl - 0.1 ? lerp(VX, VX + VW + 40, sm(Cl - 0.1, d, u)) : null;
    L.push(() => tag("STILL FOGGING?", 510, TY, ORANGE, sm(-0.1, 0.15, u) * (1 - sm(Pu - 0.25, Pu - 0.05, u)), 56));
    L.push(() => tag("PULL OVER", 510, TY, GREEN, sm(Pu - 0.1, Pu + 0.15, u) * (1 - sm(Cl - 0.25, Cl - 0.05, u)), 62));
    L.push(() => tag("WIPE IT CLEAR", 510, TY, GREEN, sm(Cl - 0.1, Cl + 0.15, u), 58));
    L.push(() => { if (wipe == null) return; x.save(); x.globalAlpha = 0.9; x.fillStyle = "#11161f"; rr(x, wipe - 70, VY + 200, 140, 520, 60); x.fill(); x.strokeStyle = GREEN; x.lineWidth = 5; x.stroke(); x.restore(); });
  }
  if (id === "s7" || id === "s8") { pan = -320; speed = 0; carZ = 0.1; }

  let dist = t * 0.9;
  if (id === "s6") { const Pu = at("s6", "pull"), t0 = t - u; dist = 0.9 * (t0 + Math.min(u, Pu) + Math.max(0, u - Pu) * 0.5 * (speed + 1) * 0.6); }
  if (id === "s7" || id === "s8") dist = 0;
  road(t, dist % 1, pan, carZ, brake);
  fogged(f, band, wipe);
  helmet(lift);
  L.forEach((fn) => fn());

  if (id === "s1") words(["NEVER RIDE WITH", "A FOGGED VISOR"], RED, 380, -0.6, 1, 150, Math.max(flash(u, at("s1", "never")), flash(u, at("s1", "fogged"))));
  if (id === "s7") {
    x.save(); x.fillStyle = "rgba(4,7,13,0.82)"; x.fillRect(0, 0, 1080, 1920); x.restore();
    words(["CAN'T SEE?"], ORANGE, 640, 0.0, 1, 170, flash(u, at("s7", "see")));
    words(["DON'T RIDE BLIND."], ORANGE, 900, at("s7", "don't") - 0.05, 1, 150, flash(u, at("s7", "blind")));
  }
  if (id === "s8") {
    x.save(); x.fillStyle = "rgba(4,7,13,0.9)"; x.fillRect(0, 0, 1080, 1920); x.restore();
    const [c1 = "DOWNLOAD", c2 = "APEX"] = BRAND.cta || [];
    words([c1], WHITE, 720, 0.1, 1, 130);
    words([c2], RED, 920, 0.25, 1, 170);
    if (BRAND.sub) tag(BRAND.sub, 510, 1110, GREEN, sm(0.5, 0.75, u), 50);
  }
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["fogged-visor"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
