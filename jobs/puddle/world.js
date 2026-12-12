// puddle (Apex 67, TikTok, NEVER) - WATER CROSS-SECTION style: the road cut open in side view, a puddle on top. s1-s2 the
// water is a muddy mirror and the road under it looks solid; s3 an x-ray reveal shows the pothole under the water and the
// red bike's front wheel drops in (nose dives, splash). s4 switches to a TOP VIEW: the green bike curves around the puddle.
// s5-s6 back in cross-section: the green bike rolls in slow, rider sitting up, bars straight; no-brake / no-turn icons.
// Generic bike and rider only. Time only from hf-seek.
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
const RED = "#ff4d5e", GREEN = "#3dffa0", VIOLET = "#a98bff", ORANGE = "#ffa733", WHITE = "#f2f6ff", INK = "#050b18", CYAN = "#6fd8ff", WATER = "#3a8dff";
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
const TY = 420;
function tag(txt, X, Y, color, a, px = 56) {
  if (a <= 0) return;
  x.save(); x.font = FONT(px);
  const w = x.measureText(txt).width + 56, h = px * 1.6, s = 0.7 + 0.3 * back(0, 1, a);
  X = cl(X, 80 + w / 2, 925 - w / 2); Y = cl(Y, 300, 1360);
  x.translate(X, Y); x.scale(s, s); x.globalAlpha = Math.min(1, a * 1.5);
  x.fillStyle = "rgba(5,11,24,0.92)"; rr(-w / 2, -h / 2, w, h, 14); x.fill();
  glow(color, 20, () => { x.strokeStyle = color; x.lineWidth = 5; rr(-w / 2, -h / 2, w, h, 14); x.stroke(); });
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = color; x.fillText(txt, 0, 3);
  x.restore();
}

// ---------- cross-section set ----------
const GY = 1060, P0 = 470, P1 = 840, H0 = 570, H1 = 740, HD = 85;   // road top, puddle span, pothole span + depth
const holeY = (X) => (X <= H0 || X >= H1 ? 0 : HD * Math.sin(Math.PI * (X - H0) / (H1 - H0)));
function bg() {
  x.fillStyle = "#030a16"; x.fillRect(0, 0, 1080, 1920);
  x.strokeStyle = "rgba(111,216,255,0.05)"; x.lineWidth = 2;
  for (let X = 0; X <= 1080; X += 60) { x.beginPath(); x.moveTo(X, 0); x.lineTo(X, 1920); x.stroke(); }
  for (let Y = 0; Y <= 1920; Y += 60) { x.beginPath(); x.moveTo(0, Y); x.lineTo(1080, Y); x.stroke(); }
}
function section(t, reveal, rain = 0) {
  // road body with the pothole cut out
  x.fillStyle = "#1a2436"; x.beginPath(); x.moveTo(0, GY); x.lineTo(H0, GY);
  for (let X = H0; X <= H1; X += 4) x.lineTo(X, GY + holeY(X) * reveal); x.lineTo(1080, GY); x.lineTo(1080, 1230); x.lineTo(0, 1230); x.closePath(); x.fill();
  // asphalt texture dots
  x.fillStyle = "rgba(255,255,255,0.06)"; for (let i = 0; i < 90; i++) { const X = (i * 97) % 1080, Y = GY + 20 + ((i * 53) % 150); if (Y > GY + holeY(X) * reveal + 6) x.fillRect(X, Y, 6, 6); }
  // water: thin film over the road + the pothole full of water
  x.fillStyle = rgba(WATER, 0.35 + 0.3 * reveal); x.beginPath(); x.moveTo(P0, GY);
  for (let X = P0; X <= P1; X += 6) x.lineTo(X, GY - 12 + 3 * Math.sin(X * 0.05 + t * 4));
  x.lineTo(P1, GY); for (let X = P1; X >= P0; X -= 4) x.lineTo(X, GY + holeY(X) * reveal); x.closePath(); x.fill();
  // muddy mirror: before the reveal the surface is opaque, you see sky reflections, not the bottom
  if (reveal < 1) { x.save(); x.globalAlpha = 1 - reveal; const g = x.createLinearGradient(0, GY - 24, 0, GY + 14); g.addColorStop(0, "#8fb4dd"); g.addColorStop(1, "#3b5a80");
    // round 2: the puddle read as a thin line, make the mirror thicker and glowing, with a PUDDLE label
    glow(WATER, 26, () => { x.fillStyle = g; rr(P0, GY - 24, P1 - P0, 38, 16); x.fill(); });
    x.font = FONT(40); x.fillStyle = rgba("#9cc8ff", 0.95); x.textAlign = "center"; x.textBaseline = "bottom"; x.fillText("PUDDLE", (P0 + P1) / 2, GY - 40);
    x.strokeStyle = rgba(WHITE, 0.5); x.lineWidth = 3; for (let i = 0; i < 4; i++) { const X = P0 + 40 + i * 85 + 10 * Math.sin(t * 2 + i); x.beginPath(); x.moveTo(X, GY - 4); x.lineTo(X + 40, GY - 4); x.stroke(); }
    x.restore(); }
  glow(CYAN, 14, () => { x.strokeStyle = rgba(CYAN, 0.8); x.lineWidth = 5; x.beginPath(); x.moveTo(0, GY); x.lineTo(P0, GY); x.moveTo(P1, GY); x.lineTo(1080, GY); x.stroke(); });
  if (reveal > 0) glow(RED, 24, () => { x.globalAlpha = reveal; x.strokeStyle = RED; x.lineWidth = 7; x.beginPath(); for (let X = H0; X <= H1; X += 4) { const Y = GY + holeY(X); X === H0 ? x.moveTo(X, Y) : x.lineTo(X, Y); } x.stroke(); x.globalAlpha = 1; });
  if (rain > 0) { x.strokeStyle = rgba(CYAN, 0.25 * rain); x.lineWidth = 3; for (let i = 0; i < 40; i++) { const X = (i * 131) % 1080, Y = ((i * 211 + t * 1400) % 900) + 150; x.beginPath(); x.moveTo(X, Y); x.lineTo(X - 8, Y + 30); x.stroke(); } }
  x.font = FONT(26); x.fillStyle = rgba(CYAN, 0.55); x.textAlign = "left"; x.textBaseline = "top"; x.fillText("ROAD CROSS-SECTION", 90, 1180);
}
// side-view bike: rx = rear tyre contact x; front tyre follows the pothole floor (dip) and the bike pitches nose-down
const K = 0.7, WB = 430 * K, WR = 90 * K;
function sideBike(rx, line, up = 0, dipK = 1, splashK = 0) {
  const fx = rx + WB, dip = Math.min(holeY(fx) * dipK, 60), pitch = Math.atan2(dip, WB);
  x.save(); x.translate(rx, GY); x.rotate(pitch); x.scale(K, K);
  x.lineJoin = "round"; x.lineCap = "round"; x.shadowColor = line; x.shadowBlur = 16; x.strokeStyle = line; x.lineWidth = 7;
  for (const cx of [0, 430]) { x.beginPath(); x.arc(cx, -90, 90, 0, Math.PI * 2); x.stroke(); x.beginPath(); x.arc(cx, -90, 18, 0, Math.PI * 2); x.stroke(); }
  x.lineWidth = 11; x.beginPath(); x.moveTo(0, -90); x.lineTo(160, -165); x.moveTo(430, -90); x.lineTo(375, -300); x.stroke();
  x.fillStyle = rgba(line, 0.16); x.lineWidth = 7;
  x.beginPath(); [[-30, -245], [150, -255], [240, -300], [375, -320], [440, -260], [410, -180], [160, -165], [60, -215]].forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); x.closePath(); x.fill(); x.stroke();
  const hip = [190, -268], hel = [lerp(320, 215, up), lerp(-380, -470, up)], bar = [375, -330];
  x.lineWidth = 24; x.beginPath(); x.moveTo(hip[0], hip[1]); x.lineTo(hel[0] - 15, hel[1] + 45); x.stroke();
  x.lineWidth = 14; x.beginPath(); x.moveTo(hel[0] - 5, hel[1] + 55); x.lineTo(bar[0], bar[1]); x.stroke();
  x.beginPath(); x.moveTo(hip[0], hip[1]); x.lineTo(290, -205); x.lineTo(230, -150); x.stroke();
  x.fillStyle = INK; x.lineWidth = 7; x.beginPath(); x.arc(hel[0], hel[1], 38, 0, Math.PI * 2); x.fill(); x.stroke();
  x.restore();
  if (splashK > 0) { const cx = fx, cy = GY - 6;
    for (let i = 0; i < 14; i++) { const a = -Math.PI / 2 + (i - 6.5) * 0.17, L = (60 + ((i * 37) % 70)) * splashK;
      glow(WATER, 14, () => { x.fillStyle = rgba("#9cc8ff", 1 - splashK * 0.4); x.beginPath(); x.arc(cx + Math.cos(a) * L * 1.4, cy + Math.sin(a) * L, 9, 0, Math.PI * 2); x.fill(); }); } }
  return { fx, dip };
}
// top view for s4
function topView(u, k, a) {
  x.save(); x.globalAlpha = a;
  x.fillStyle = "#1a2436"; x.fillRect(220, 300, 640, 1100);
  glow(CYAN, 14, () => { x.strokeStyle = rgba(CYAN, 0.8); x.lineWidth = 5; x.beginPath(); x.moveTo(220, 300); x.lineTo(220, 1400); x.moveTo(860, 300); x.lineTo(860, 1400); x.stroke(); });
  x.strokeStyle = rgba(WHITE, 0.5); x.lineWidth = 6; x.setLineDash([40, 40]); x.beginPath(); x.moveTo(540, 300); x.lineTo(540, 1400); x.stroke(); x.setLineDash([]);
  // the puddle in the middle of the lane (right half), a dark centre hinting at depth
  glow(WATER, 24, () => { x.fillStyle = rgba(WATER, 0.6); x.beginPath(); x.ellipse(700, 820, 130, 105, 0.2, 0, Math.PI * 2); x.fill(); });
  x.fillStyle = rgba("#0a1a33", 0.8); x.beginPath(); x.ellipse(705, 825, 55, 45, 0.2, 0, Math.PI * 2); x.fill();
  // path: up the right half, swing left around the puddle, back right
  const path = (s) => { const y = lerp(1330, 420, s); const off = -170 * Math.exp(-Math.pow((y - 820) / 190, 2)); return [700 + off, y]; };
  x.strokeStyle = GREEN; x.lineWidth = 9; x.setLineDash([24, 16]); x.lineCap = "round"; x.shadowColor = GREEN; x.shadowBlur = 14;
  x.beginPath(); for (let s = 0; s <= k; s += 0.01) { const p = path(s); s === 0 ? x.moveTo(p[0], p[1]) : x.lineTo(p[0], p[1]); } x.stroke(); x.setLineDash([]); x.shadowBlur = 0;
  const p = path(k), q = path(Math.min(1, k + 0.01)), h = Math.atan2(q[1] - p[1], q[0] - p[0]);
  x.translate(p[0], p[1]); x.rotate(h);
  x.fillStyle = "#2a3a55"; rr(22, -9, 34, 18, 9); x.fill(); rr(-56, -10, 34, 20, 9); x.fill();
  glow(GREEN, 18, () => { x.fillStyle = GREEN; x.beginPath(); x.moveTo(40, 0); x.lineTo(14, -22); x.lineTo(-40, -18); x.lineTo(-48, 0); x.lineTo(-40, 18); x.lineTo(14, 22); x.closePath(); x.fill(); });
  x.fillStyle = INK; x.beginPath(); x.arc(-6, 0, 13, 0, Math.PI * 2); x.fill();
  x.restore();
  x.save(); x.globalAlpha = a; x.font = FONT(26); x.fillStyle = rgba(CYAN, 0.7); x.textAlign = "left"; x.textBaseline = "top"; x.fillText("TOP VIEW", 240, 1180); x.restore();
}
function noIcon(X, Y, kind, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(X, Y); const s = 0.6 + 0.4 * back(0, 1, a); x.scale(s, s);
  x.fillStyle = "rgba(5,11,24,0.92)"; x.beginPath(); x.arc(0, 0, 100, 0, Math.PI * 2); x.fill();
  x.strokeStyle = WHITE; x.lineWidth = 10; x.lineCap = "round";
  if (kind === "brake") { x.beginPath(); x.arc(0, 0, 50, 0, Math.PI * 2); x.stroke(); for (let i = 0; i < 6; i++) { const q = i * Math.PI / 3; x.beginPath(); x.arc(Math.cos(q) * 30, Math.sin(q) * 30, 6, 0, Math.PI * 2); x.stroke(); }
    x.fillStyle = ORANGE; rr(30, -30, 26, 60, 8); x.fill(); }
  else { x.beginPath(); x.moveTo(-30, 55); x.lineTo(-30, -5); x.quadraticCurveTo(-30, -40, 10, -40); x.lineTo(30, -40); x.stroke();
    x.fillStyle = WHITE; x.beginPath(); x.moveTo(55, -40); x.lineTo(25, -65); x.lineTo(25, -15); x.closePath(); x.fill(); }
  glow(RED, 20, () => { x.strokeStyle = RED; x.lineWidth = 14; x.beginPath(); x.arc(0, 0, 92, 0, Math.PI * 2); x.stroke(); x.beginPath(); x.moveTo(-65, 65); x.lineTo(65, -65); x.stroke(); });
  x.restore();
}

function frame(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  bg();
  const L = [];

  if (id === "s4") {
    const In = at("s4", "instead"), Ar = at("s4", "around"), Sa = at("s4", "safe");
    topView(u, sm(0, d + 0.2, u), sm(-0.1, 0.2, u));
    L.push(() => tag("RIDE AROUND IT", 540, 370, GREEN, sm(In, Ar + 0.1, u) * (1 - sm(Sa - 0.25, Sa - 0.05, u))));
    L.push(() => tag("WHEN IT'S SAFE", 540, 370, VIOLET, sm(Sa - 0.1, Sa + 0.15, u)));
  } else {
    let rx = -400, line = RED, up = 0, reveal = 0, dipK = 1, splash = 0;
    if (id === "s1") { rx = lerp(-420, -40, cl(u / d)); }
    if (id === "s2") {
      const Lo = at("s2", "looks"), Sh = at("s2", "shallow"), St = at("s2", "straight");
      rx = lerp(-40, 190, cl(u / d));
      L.push(() => { const a = sm(Sh - 0.2, Sh + 0.1, u); if (a <= 0) return; x.save(); x.globalAlpha = a; x.strokeStyle = WHITE; x.lineWidth = 4; x.setLineDash([12, 10]);
        x.beginPath(); x.moveTo(P0 + 20, GY + 16); x.lineTo(P1 - 20, GY + 16); x.stroke(); x.restore(); });
      L.push(() => tag("LOOKS SHALLOW", 510, TY, ORANGE, sm(Lo - 0.1, Lo + 0.15, u) * (1 - sm(St - 0.25, St - 0.05, u))));
      L.push(() => tag("STRAIGHT IN", 510, TY, RED, sm(St - 0.1, St + 0.15, u)));
    }
    if (id === "s3") {
      const Po = at("s3", "pothole"), Fr = at("s3", "front"), Dr = at("s3", "drops");
      rx = lerp(190, 330, sm(0, Dr + 0.2, u)); reveal = sm(Po - 0.3, Po + 0.2, u); splash = sm(Dr - 0.1, Dr + 0.5, u) * (1 - sm(Dr + 0.9, Dr + 1.4, u));
      L.push(() => tag("HIDDEN POTHOLE", 510, TY, RED, sm(Po - 0.1, Po + 0.15, u) * (1 - sm(Fr - 0.25, Fr - 0.05, u))));
      L.push(() => tag("FRONT DROPS IN", 510, TY, RED, sm(Fr - 0.1, Fr + 0.15, u), 60 + 8 * flash(u, Dr)));
    }
    if (id === "s5") {
      const Sl = at("s5", "slow"), Si = at("s5", "sit"), Ba = at("s5", "bars");
      line = GREEN; reveal = 0.55; dipK = 0.6; rx = lerp(-380, 150, 1 - Math.pow(1 - cl(u / d), 2)); up = sm(Si - 0.1, Si + 0.4, u);
      L.push(() => tag("SLOW DOWN FIRST", 510, TY, GREEN, sm(Sl - 0.1, Sl + 0.15, u) * (1 - sm(Si - 0.25, Si - 0.05, u))));
      L.push(() => tag("SIT UP", 510, TY, GREEN, sm(Si - 0.1, Si + 0.15, u) * (1 - sm(Ba - 0.25, Ba - 0.05, u)), 64));
      L.push(() => tag("BARS STRAIGHT", 510, TY, GREEN, sm(Ba - 0.1, Ba + 0.15, u)));
      L.push(() => { const a = sm(Ba - 0.1, Ba + 0.3, u); if (a <= 0) return; glow(GREEN, 16, () => { x.globalAlpha = a; x.strokeStyle = GREEN; x.lineWidth = 8; x.setLineDash([20, 14]);
        x.beginPath(); x.moveTo(rx + WB + 80, GY - 60); x.lineTo(rx + WB + 380, GY - 60); x.stroke(); x.setLineDash([]); x.globalAlpha = 1; }); });
    }
    if (id === "s6") {
      const Br = at("s6", "braking"), Tu = at("s6", "turning"), Wa = at("s6", "water");
      line = GREEN; reveal = 0.55; dipK = 0.6; up = 1; rx = lerp(150, 520, cl(u / d)); splash = 0.35 * sm(0, 0.3, u) * (1 - sm(d - 0.6, d, u));
      L.push(() => noIcon(370, 575, "brake", sm(Br - 0.2, Br + 0.1, u)));
      L.push(() => noIcon(670, 575, "turn", sm(Tu - 0.2, Tu + 0.1, u)));
      L.push(() => tag("NO BRAKING", 510, TY, RED, sm(Br - 0.1, Br + 0.15, u) * (1 - sm(Tu - 0.25, Tu - 0.05, u))));
      L.push(() => tag("NO TURNING IN THE WATER", 510, TY, RED, sm(Tu - 0.1, Tu + 0.15, u), 48));
      void Wa;
    }
    if (id === "s7" || id === "s8") { reveal = 1; rx = 330; line = RED; }
    section(t, reveal, 1);
    sideBike(rx, line, up, dipK, splash);
  }
  L.forEach((f) => f());

  if (id === "s1") words(["NEVER RIDE INTO", "WHAT YOU CAN'T SEE"], RED, 420, -0.6, 1, 150, Math.max(flash(u, at("s1", "never")), flash(u, at("s1", "see"))));
  if (id === "s7") {
    x.save(); x.fillStyle = "rgba(5,11,24,0.82)"; x.fillRect(0, 0, 1080, 1920); x.restore();
    words(["YOU CAN'T SEE", "THE BOTTOM."], ORANGE, 600, 0.0, 1, 150, flash(u, at("s7", "bottom")));
    words(["GO AROUND."], ORANGE, 930, at("s7", "go") - 0.05, 1, 160, flash(u, at("s7", "around")));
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
window.__hf.buildReady["puddle"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
