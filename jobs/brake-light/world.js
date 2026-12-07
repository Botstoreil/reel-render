// brake-light (Apex 35, TikTok) - NIGHT VIEW FROM THE CAR BEHIND style: we sit in the car behind the rider, through the
// windshield, headlight beams on a dark road, the bike's rear and its tail light big in the middle.
// Wrong: the bulb dies (bulb icon cracks, tail light goes dark), the rider can't see it from the seat; he slows, nothing
// lights up, and the bike grows fast in the windshield as the car keeps coming. Right (bike parked, violet): squeeze the
// front lever (light ON), press the rear pedal (light ON), look behind / ask a friend; both light it, if not fix it.
// Time only from hf-seek.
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
const RED = "#ff4d5e", GREEN = "#3dffa0", VIOLET = "#a98bff", ORANGE = "#ffa733", WHITE = "#f2f6ff", INK = "#04121a", AMBER = "#ffb300", GRAY = "#7d8696";
const CX = 510;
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
    let X = CX - full / 2; const Y = y + px * 0.53;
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
function tag(txt, X, Y, color, a, px = 46) {
  if (a <= 0) return;
  x.save(); x.font = FONT(px);
  const w = x.measureText(txt).width + 50, h = px * 1.6, s = 0.7 + 0.3 * back(0, 1, a);
  X = cl(X, 80 + w / 2, 925 - w / 2); Y = cl(Y, 560, 1360);
  x.translate(X, Y); x.scale(s, s); x.globalAlpha = Math.min(1, a * 1.5);
  x.fillStyle = "rgba(4,18,26,0.92)"; rr(-w / 2, -h / 2, w, h, 14); x.fill();
  glow(color, 20, () => { x.strokeStyle = color; x.lineWidth = 5; rr(-w / 2, -h / 2, w, h, 14); x.stroke(); });
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = color; x.fillText(txt, 0, 3);
  x.restore();
}
function stamp(kind, X, Y, s, c) {
  if (s <= 0) return;
  x.save(); x.translate(X, Y); x.scale(s, s);
  x.fillStyle = "rgba(4,18,26,0.9)"; x.beginPath(); x.arc(0, 0, 80, 0, Math.PI * 2); x.fill();
  glow(c, 24, () => { x.strokeStyle = c; x.lineWidth = 12; x.beginPath(); x.arc(0, 0, 66, 0, Math.PI * 2); x.stroke();
    x.lineWidth = 20; x.lineCap = "round"; x.beginPath();
    if (kind === "x") { x.moveTo(-30, -30); x.lineTo(30, 30); x.moveTo(30, -30); x.lineTo(-30, 30); } else { x.moveTo(-34, 4); x.lineTo(-10, 28); x.lineTo(36, -24); }
    x.stroke(); });
  x.restore();
}

// ---------- the night road seen through the windshield ----------
const VX = 540, VY = 640;
function road(dist, t, beam) {
  const sky = x.createLinearGradient(0, 0, 0, VY); sky.addColorStop(0, "#02040a"); sky.addColorStop(1, "#0b1326");
  x.fillStyle = sky; x.fillRect(0, 0, 1080, VY);
  x.fillStyle = "#05070c"; x.fillRect(0, VY, 1080, 1920 - VY);
  // far city glow
  for (let i = 0; i < 14; i++) { const X = 40 + i * 76, h = 20 + ((i * 37) % 60); x.fillStyle = "rgba(60,80,130,0.35)"; x.fillRect(X, VY - h, 50, h); }
  // road surface
  x.fillStyle = "#0b0e15"; x.beginPath(); x.moveTo(VX - 30, VY); x.lineTo(VX + 30, VY); x.lineTo(1500, 1920); x.lineTo(-420, 1920); x.closePath(); x.fill();
  // headlight beams on the road
  const bg = x.createRadialGradient(VX, 1500, 60, VX, 1250, 760); bg.addColorStop(0, `rgba(255,230,170,${0.2 * beam})`); bg.addColorStop(1, "rgba(255,230,170,0)");
  x.fillStyle = bg; x.beginPath(); x.moveTo(VX - 30, VY + 20); x.lineTo(VX + 30, VY + 20); x.lineTo(1300, 1920); x.lineTo(-220, 1920); x.closePath(); x.fill();
  // edge lines
  x.strokeStyle = "rgba(230,236,255,0.55)"; x.lineWidth = 6;
  x.beginPath(); x.moveTo(VX - 26, VY); x.lineTo(-330, 1920); x.stroke();
  x.beginPath(); x.moveTo(VX + 26, VY); x.lineTo(1410, 1920); x.stroke();
  // lane dashes (left and right of our lane) moving toward us
  for (const side of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      const z = ((i / 9 + dist * 0.0009) % 1);
      const z2 = Math.min(1, z + 0.045);
      const y1 = VY + 1280 * z * z, y2 = VY + 1280 * z2 * z2;
      const x1 = VX + side * 300 * (y1 - VY) / 1280, x2 = VX + side * 300 * (y2 - VY) / 1280;
      x.strokeStyle = `rgba(255,214,120,${0.25 + 0.5 * z})`; x.lineWidth = 3 + 12 * z;
      x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2, y2); x.stroke();
    }
  }
  // street lamps passing on the right
  for (let i = 0; i < 3; i++) {
    const z = ((i / 3 + dist * 0.0006) % 1), y = VY - 10 - 640 * z * z, X = VX + 60 + 900 * z * z, h = 40 + 700 * z * z;
    x.strokeStyle = `rgba(150,160,190,${0.2 + 0.5 * z})`; x.lineWidth = 2 + 10 * z;
    x.beginPath(); x.moveTo(X, VY + 120 * z * z * 4); x.lineTo(X, y); x.stroke();
    glow(AMBER, 30, () => { x.fillStyle = `rgba(255,200,120,${0.4 + 0.5 * z})`; x.beginPath(); x.arc(X - 14 * z, y, 6 + 18 * z, 0, Math.PI * 2); x.fill(); });
  }
}
function windshield(t, redK) {
  // dashboard + A-pillars of the car we sit in
  x.fillStyle = "#020306";
  x.beginPath(); x.moveTo(0, 1460); x.quadraticCurveTo(540, 1400, 1080, 1460); x.lineTo(1080, 1920); x.lineTo(0, 1920); x.closePath(); x.fill();
  x.strokeStyle = "rgba(120,140,180,0.25)"; x.lineWidth = 4;
  x.beginPath(); x.moveTo(0, 1460); x.quadraticCurveTo(540, 1400, 1080, 1460); x.stroke();
  x.beginPath(); x.moveTo(0, 0); x.lineTo(120, 0); x.lineTo(0, 1460); x.closePath(); x.fill();
  x.beginPath(); x.moveTo(1080, 0); x.lineTo(960, 0); x.lineTo(1080, 1460); x.closePath(); x.fill();
  // glass sheen
  const gl = x.createLinearGradient(0, 0, 1080, 900); gl.addColorStop(0, "rgba(255,255,255,0.035)"); gl.addColorStop(0.5, "rgba(255,255,255,0)"); gl.addColorStop(1, "rgba(255,255,255,0.03)");
  x.fillStyle = gl; x.fillRect(0, 0, 1080, 1460);
  if (redK > 0) {
    const vg = x.createRadialGradient(540, 960, 300, 540, 960, 1100); vg.addColorStop(0, "rgba(255,40,60,0)"); vg.addColorStop(1, `rgba(255,40,60,${0.45 * redK})`);
    x.fillStyle = vg; x.fillRect(0, 0, 1080, 1920);
  }
}

// ---------- the bike, seen from behind (origin = rear tyre contact) ----------
// o: {k (scale), gy, c (outline), light (0 dead, 0.35 running, 1 brake), dead (crack marks), sway}
function bike(o) {
  x.save(); x.translate(CX + 30 + (o.dx || 0), o.gy); x.scale(o.k, o.k); x.rotate(o.sway || 0);
  x.lineJoin = "round"; x.lineCap = "round";
  const c = o.c;
  // shadow
  x.fillStyle = "rgba(0,0,0,0.5)"; x.beginPath(); x.ellipse(0, 6, 150, 22, 0, 0, Math.PI * 2); x.fill();
  // tyre
  x.fillStyle = "#101318"; rr(-40, -175, 80, 178, 34); x.fill();
  x.strokeStyle = rgba(c, 0.7); x.lineWidth = 6; rr(-40, -175, 80, 178, 34); x.stroke();
  // exhaust (right)
  x.fillStyle = "#151a22"; rr(70, -190, 52, 110, 22); x.fill(); x.strokeStyle = rgba(c, 0.6); x.lineWidth = 5; rr(70, -190, 52, 110, 22); x.stroke();
  // rider: legs, hips, torso, arms, helmet
  x.fillStyle = "#121722";
  x.beginPath(); x.moveTo(-110, -250); x.lineTo(-150, -150); x.lineTo(-120, -140); x.lineTo(-70, -250); x.closePath(); x.fill();
  x.beginPath(); x.moveTo(110, -250); x.lineTo(150, -150); x.lineTo(120, -140); x.lineTo(70, -250); x.closePath(); x.fill();
  x.beginPath(); x.moveTo(-105, -270); x.lineTo(105, -270); x.lineTo(118, -560); x.lineTo(-118, -560); x.closePath(); x.fill();
  glow(c, 16, () => { x.strokeStyle = c; x.lineWidth = 7;
    x.beginPath(); x.moveTo(-105, -270); x.lineTo(105, -270); x.lineTo(118, -560); x.lineTo(-118, -560); x.closePath(); x.stroke();
    x.beginPath(); x.moveTo(-112, -540); x.lineTo(-190, -400); x.moveTo(112, -540); x.lineTo(190, -400); x.stroke();
    x.beginPath(); x.moveTo(-190, -420); x.lineTo(-245, -470); x.moveTo(190, -420); x.lineTo(245, -470); x.stroke();          // mirror stalks
    x.beginPath(); x.ellipse(-262, -484, 34, 22, -0.3, 0, Math.PI * 2); x.moveTo(296, -484); x.ellipse(262, -484, 34, 22, 0.3, 0, Math.PI * 2); x.stroke();
  });
  x.fillStyle = "#161c29"; x.beginPath(); x.arc(0, -640, 74, 0, Math.PI * 2); x.fill();
  glow(c, 16, () => { x.strokeStyle = c; x.lineWidth = 7; x.beginPath(); x.arc(0, -640, 74, 0, Math.PI * 2); x.stroke(); });
  // tail section
  x.fillStyle = "#171c26"; x.beginPath(); x.moveTo(-95, -200); x.lineTo(95, -200); x.lineTo(78, -282); x.lineTo(-78, -282); x.closePath(); x.fill();
  glow(c, 12, () => { x.strokeStyle = c; x.lineWidth = 6; x.beginPath(); x.moveTo(-95, -200); x.lineTo(95, -200); x.lineTo(78, -282); x.lineTo(-78, -282); x.closePath(); x.stroke(); });
  // plate
  x.fillStyle = "rgba(220,226,236,0.85)"; rr(-46, -196, 92, 46, 6); x.fill();
  x.fillStyle = "#1a1f2a"; x.font = "900 26px Inter, Arial, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("APX 35", 0, -172);
  // the tail / brake light
  const L = o.light;
  x.fillStyle = L > 0.02 ? mix("#3a0a10", "#ff2a3c", Math.min(1, L * 1.1)) : "#24262c"; rr(-60, -272, 120, 40, 14); x.fill();
  if (L > 0.02) {
    glow("#ff2a3c", 30 + 80 * L, () => { x.fillStyle = `rgba(255,60,80,${0.25 + 0.7 * L})`; rr(-60, -272, 120, 40, 14); x.fill(); });
    const hg = x.createRadialGradient(0, -252, 20, 0, -252, 120 + 260 * L); hg.addColorStop(0, `rgba(255,40,60,${0.35 * L})`); hg.addColorStop(1, "rgba(255,40,60,0)");
    x.fillStyle = hg; x.beginPath(); x.arc(0, -252, 120 + 260 * L, 0, Math.PI * 2); x.fill();
  }
  x.strokeStyle = o.dead ? RED : "rgba(200,210,230,0.5)"; x.lineWidth = o.dead ? 6 : 3; rr(-60, -272, 120, 40, 14); x.stroke();
  if (o.dead) { x.setLineDash([14, 10]); x.lineDashOffset = -curU * 40; x.strokeStyle = rgba(RED, o.dead); x.lineWidth = 6; rr(-86, -296, 172, 88, 22); x.stroke(); x.setLineDash([]); }
  x.restore();
  return [CX + 30 + (o.dx || 0), o.gy - 252 * o.k];
}

// ---------- icons (screen space) ----------
function bulb(X, Y, a, dead, c) {
  if (a <= 0) return;
  x.save(); x.translate(X, Y); x.globalAlpha = a; x.scale(0.8 + 0.2 * a, 0.8 + 0.2 * a);
  x.fillStyle = "rgba(4,18,26,0.92)"; x.beginPath(); x.arc(0, 0, 105, 0, Math.PI * 2); x.fill();
  const col = dead > 0.5 ? GRAY : c;
  glow(col, 24 * (1 - dead) + 6, () => { x.strokeStyle = col; x.lineWidth = 9;
    x.beginPath(); x.arc(0, -18, 48, Math.PI * 0.8, Math.PI * 2.2); x.lineTo(20, 40); x.lineTo(-20, 40); x.closePath(); x.stroke();
    x.beginPath(); x.moveTo(-20, 54); x.lineTo(20, 54); x.moveTo(-16, 68); x.lineTo(16, 68); x.stroke();
    // filament: whole, or snapped
    x.lineWidth = 6; x.beginPath(); x.moveTo(-14, 30); x.lineTo(-14, -14);
    if (dead > 0.5) { x.lineTo(-4, -24); x.moveTo(6, -12); x.lineTo(14, -14); } else { x.lineTo(0, -28); x.lineTo(14, -14); }
    x.lineTo(14, 30); x.stroke(); });
  if (dead > 0.5) glow(RED, 20, () => { x.strokeStyle = RED; x.lineWidth = 10; x.beginPath(); x.moveTo(-70, -70); x.lineTo(70, 70); x.stroke(); });
  x.restore();
}
function lever(X, Y, a, sq, c) {   // brake lever on the right bar, squeezed by sq (0..1)
  if (a <= 0) return;
  x.save(); x.translate(X, Y); x.globalAlpha = a;
  x.fillStyle = "rgba(4,18,26,0.92)"; x.beginPath(); x.arc(0, 0, 105, 0, Math.PI * 2); x.fill();
  glow(c, 22, () => { x.strokeStyle = c; x.lineCap = "round";
    x.lineWidth = 22; x.beginPath(); x.moveTo(-75, -30); x.lineTo(70, -30); x.stroke();                 // bar + grip
    x.lineWidth = 9; x.save(); x.translate(-50, -18); x.rotate(0.35 - 0.3 * sq); x.beginPath(); x.moveTo(0, 0); x.lineTo(120, 26); x.stroke(); x.restore();
    x.lineWidth = 7; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(-20 + i * 26, -12 + 24 - 12 * sq); x.lineTo(-20 + i * 26, 30 - 14 * sq); x.stroke(); } });
  x.restore();
}
function pedal(X, Y, a, pr, c) {   // rear brake pedal pressed by pr (0..1)
  if (a <= 0) return;
  x.save(); x.translate(X, Y); x.globalAlpha = a;
  x.fillStyle = "rgba(4,18,26,0.92)"; x.beginPath(); x.arc(0, 0, 105, 0, Math.PI * 2); x.fill();
  glow(c, 22, () => { x.strokeStyle = c; x.lineCap = "round"; x.lineWidth = 10;
    x.beginPath(); x.arc(-40, 10, 12, 0, Math.PI * 2); x.stroke();
    x.save(); x.translate(-40, 10); x.rotate(-0.25 + 0.35 * pr); x.lineWidth = 11; x.beginPath(); x.moveTo(0, 0); x.lineTo(95, 0); x.stroke(); x.restore();
    // boot coming down on it
    x.save(); x.translate(30, -55 + 40 * pr); x.lineWidth = 9; x.beginPath(); x.moveTo(-30, -40); x.lineTo(-30, 10); x.lineTo(40, 10); x.lineTo(40, -6); x.lineTo(0, -14); x.lineTo(0, -40); x.stroke(); x.restore(); });
  x.restore();
}
function eye(X, Y, a, c) {
  if (a <= 0) return;
  x.save(); x.translate(X, Y); x.globalAlpha = a;
  x.fillStyle = "rgba(4,18,26,0.92)"; x.beginPath(); x.arc(0, 0, 105, 0, Math.PI * 2); x.fill();
  glow(c, 22, () => { x.strokeStyle = c; x.lineWidth = 9;
    x.beginPath(); x.moveTo(-70, 0); x.quadraticCurveTo(0, -60, 70, 0); x.quadraticCurveTo(0, 60, -70, 0); x.stroke();
    x.fillStyle = c; x.beginPath(); x.arc(0, 0, 20, 0, Math.PI * 2); x.fill(); });
  x.restore();
}
function friend(X, Y, a, c) {
  if (a <= 0) return;
  x.save(); x.translate(X, Y); x.globalAlpha = a;
  x.fillStyle = "rgba(4,18,26,0.92)"; x.beginPath(); x.arc(0, 0, 105, 0, Math.PI * 2); x.fill();
  glow(c, 22, () => { x.strokeStyle = c; x.lineWidth = 9;
    for (const dx of [-30, 32]) { x.beginPath(); x.arc(dx, -30, 22, 0, Math.PI * 2); x.stroke(); x.beginPath(); x.arc(dx, 45, 40, Math.PI * 1.1, Math.PI * 1.9); x.stroke(); } });
  x.restore();
}
function wrench(X, Y, a, c) {
  if (a <= 0) return;
  x.save(); x.translate(X, Y); x.globalAlpha = a; x.rotate(-0.6 + 0.3 * Math.sin(curU * 8));
  x.fillStyle = "rgba(4,18,26,0.92)"; x.beginPath(); x.arc(0, 0, 105, 0, Math.PI * 2); x.fill();
  glow(c, 22, () => { x.strokeStyle = c; x.lineWidth = 16; x.lineCap = "round";
    x.beginPath(); x.moveTo(-45, 45); x.lineTo(30, -30); x.stroke();
    x.lineWidth = 12; x.beginPath(); x.arc(42, -42, 28, Math.PI * 0.9, Math.PI * 2.3); x.stroke(); });
  x.restore();
}

function integ(v, u) { let s = 0; for (let q = 0; q < u; q += 0.02) s += v(q) * 0.02; return s; }

const K0 = 0.8, GY0 = 1090, TY = 1172;   // TY: tag row above the caption pill (1240+)
const place = (k) => GY0 + (k - K0) * 520;
function frame(t) {
  const { id, u } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  let dist = 0, k = K0 + 0.02 * Math.sin(t * 0.9), light = 0.35, dead = 0, c = "#9fb0c8", redK = 0, shake = 0, beam = 1, sway = 0.012 * Math.sin(t * 2.2);
  const L = [];

  if (id === "s1") {
    const Wo = at("s1", "working"), Ne = at("s1", "never");
    dist = 400 * t;
    light = 0.35 + 0.65 * (flash(u, Wo) + flash(u, Wo + 0.45)) * (1 - sm(Ne - 0.1, Ne + 0.1, u));
    L.push((tp) => tag("BRAKE LIGHT?", tp[0], TY,RED, sm(0.2, 0.5, u)));
  }
  if (id === "s2") {
    const Bu = at("s2", "bulb"), Di = at("s2", "dies"), Se = at("s2", "see");
    dist = 400 * t;
    const off = sm(Di, Di + 0.08, u);
    light = 0.35 * (1 - off) + (u > Di && u < Di + 0.3 ? 0.25 * Math.max(0, Math.sin(u * 70)) : 0);
    dead = sm(Se - 0.2, Se + 0.1, u);
    L.push(() => bulb(790, 760, sm(Bu - 0.15, Bu + 0.1, u), off, RED));
    L.push((tp) => tag("YOU CAN'T SEE IT", tp[0], TY,RED, sm(Se - 0.1, Se + 0.2, u)));
  }
  if (id === "s3") {
    const Sl = at("s3", "slow"), No = at("s3", "nothing"), Ca = at("s3", "car"), Co = at("s3", "coming");
    // our car keeps its speed while the bike slows: the bike grows in the windshield
    const close = sm(Sl, Co + 0.5, u);
    k = K0 + 0.62 * close * close;
    dist = 400 * (S.s3[0] + LEAD) + integ((q) => 400 * (1 - 0.6 * sm(Sl, Sl + 0.6, q)), u);
    light = 0; dead = 1;
    redK = sm(Ca, Co + 0.2, u) * (0.6 + 0.4 * Math.sin(u * 18));
    shake = sm(Co - 0.1, Co + 0.2, u) * 6;
    L.push((tp) => tag("NO BRAKE LIGHT", tp[0], TY,RED, sm(No - 0.1, No + 0.2, u) * (1 - sm(Ca - 0.2, Ca, u))));
    L.push(() => tag("CAR KEEPS COMING", CX, TY,RED, sm(Ca - 0.05, Ca + 0.2, u)));
    L.push(() => stamp("x", 810, 700, back(Co - 0.1, Co + 0.2, u) * 0.8, RED));
  }
  if (["s4", "s5", "s6", "s7", "s8"].includes(id)) { c = VIOLET; beam = 0.7; sway = 0; }
  if (id === "s4") {
    const Ch = at("s4", "check"), Be = at("s4", "before");
    k = K0 + 0.06 * sm(0, 1.6, u);     // parked: slow push in
    light = 0.35;
    L.push(() => tag("BIKE PARKED", CX, TY, VIOLET, sm(Ch - 0.1, Ch + 0.2, u) * (1 - sm(Be - 0.2, Be, u))));
    L.push(() => tag("BEFORE EVERY RIDE", CX, TY, GREEN, sm(Be - 0.05, Be + 0.2, u)));
  }
  if (id === "s5") {
    const Sq = at("s5", "squeeze"), Pr = at("s5", "press"), Lo = at("s5", "look"), As = at("s5", "ask");
    k = K0 + 0.06 + 0.04 * sm(0, 4.8, u);
    const lev = sm(Sq + 0.05, Sq + 0.3, u) * (1 - sm(Pr - 0.35, Pr - 0.1, u));
    const ped = sm(Pr + 0.05, Pr + 0.3, u) * (1 - sm(Lo + 0.4, Lo + 0.7, u));
    light = 0.35 + 0.65 * Math.max(lev, ped, sm(As, As + 0.3, u) * 0.9 * (0.6 + 0.4 * Math.sin(u * 9)));
    L.push(() => lever(250, 730, sm(Sq - 0.15, Sq + 0.1, u) * (1 - sm(Lo - 0.2, Lo, u)), lev, GREEN));
    L.push(() => pedal(810, 730, sm(Pr - 0.15, Pr + 0.1, u) * (1 - sm(Lo - 0.2, Lo, u)), ped, GREEN));
    L.push(() => eye(250, 730, sm(Lo - 0.1, Lo + 0.15, u), VIOLET));
    L.push(() => friend(810, 730, sm(As - 0.1, As + 0.15, u), VIOLET));
    L.push(() => tag("FRONT LEVER", CX, TY,GREEN, sm(Sq - 0.1, Sq + 0.2, u) * (1 - sm(Pr - 0.2, Pr, u))));
    L.push(() => tag("REAR PEDAL", CX, TY,GREEN, sm(Pr - 0.05, Pr + 0.2, u) * (1 - sm(Lo - 0.2, Lo, u))));
    L.push(() => tag("LOOK BEHIND", CX, TY,VIOLET, sm(Lo - 0.05, Lo + 0.2, u) * (1 - sm(As - 0.2, As, u))));
    L.push(() => tag("OR ASK A FRIEND", CX, TY,VIOLET, sm(As - 0.05, As + 0.2, u)));
  }
  if (id === "s6") {
    const Bo = at("s6", "both"), No = at("s6", "not"), Fi = at("s6", "fix");
    k = K0 + 0.1;
    const fail = sm(No - 0.05, No + 0.05, u);
    light = (1 - fail) * (0.35 + 0.65 * sm(Bo, Bo + 0.15, u)) + fail * (u < Fi + 0.25 ? 0 : 0.35 + 0.65 * sm(Fi + 0.25, Fi + 0.5, u));
    L.push(() => stamp("v", 250, 730, back(Bo + 0.1, Bo + 0.4, u) * 0.8 * (1 - fail), GREEN));
    L.push(() => stamp("v", 810, 730, back(Bo + 0.3, Bo + 0.6, u) * 0.8 * (1 - fail), GREEN));
    L.push(() => tag("FRONT + REAR = ON", CX, TY,GREEN, sm(Bo + 0.1, Bo + 0.4, u) * (1 - fail)));
    L.push(() => wrench(810, 730, sm(Fi - 0.15, Fi + 0.1, u), VIOLET));
    L.push(() => tag("NO LIGHT? FIX IT FIRST", CX, TY,VIOLET, sm(No - 0.05, No + 0.2, u)));
  }
  if (id === "s7" || id === "s8") { k = K0 + 0.1; light = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 3)); dist = 0; }

  x.save();
  if (shake) x.translate(Math.sin(t * 90) * shake, Math.cos(t * 77) * shake);
  road(dist, t, beam);
  const tp = bike({ k, gy: place(k), c, light, dead, sway });
  windshield(t, redK);
  x.restore();
  L.forEach((f) => f(tp));

  if (id === "s1") words(["NEVER RIDE WITH", "A DEAD BRAKE LIGHT"], RED, 380, 0.0, 1, 150, Math.max(flash(u, 0.05), flash(u, at("s1", "never")), flash(u, at("s1", "assume"))));
  if (id === "s2") words(["BULB", "DEAD"], RED, 380, 0.0, 1, 170, flash(u, at("s2", "dies")) * 0.6);
  if (id === "s3") words(["NOTHING", "LIGHTS UP"], RED, 380, 0.0, 1, 170, flash(u, at("s3", "lights")) * 0.6);
  if (id === "s4") words(["CHECK IT", "BEFORE YOU RIDE"], GREEN, 380, 0.0, 1, 150, flash(u, at("s4", "check")) * 0.6);
  if (id === "s5") words(["LEVER. PEDAL.", "LOOK BEHIND."], GREEN, 380, 0.0, 1, 150, flash(u, at("s5", "look")) * 0.6);
  if (id === "s6") words(["BOTH MUST", "LIGHT IT UP"], GREEN, 380, 0.0, 1, 150, flash(u, at("s6", "fix")) * 0.6);
  if (id === "s7") {
    x.save(); x.fillStyle = "rgba(2,6,12,0.78)"; x.fillRect(0, 0, 1080, 1920); x.restore();
    words(["YOU CAN'T SEE IT."], ORANGE, 680, 0.0, 1, 150, flash(u, 0.05));
    words(["SO CHECK IT."], ORANGE, 960, at("s7", "so") - 0.05, 1, 170, flash(u, at("s7", "check")));
  }
  if (id === "s8") {
    x.save(); x.fillStyle = "rgba(2,6,12,0.88)"; x.fillRect(0, 0, 1080, 1920); x.restore();
    const [c1 = "DOWNLOAD", c2 = "APEX"] = BRAND.cta || [];
    words([c1], WHITE, 720, 0.1, 1, 130);
    words([c2], RED, 920, 0.25, 1, 170);
    if (BRAND.sub) tag(BRAND.sub, CX, 1110, GREEN, sm(0.5, 0.75, u), 50);
  }
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["brake-light-night"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
