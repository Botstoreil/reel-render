// fork-seal (Apex 87, TikTok, NEVER) - BLUEPRINT style: navy drafting paper, fine grid, white/cyan technical line work,
// dimension arrows. Centre: one front fork leg (chrome upper tube into the lower slider, the seal at the joint), the axle
// and the brake disc with its caliper. s2-s3 red: an oil ring on the tube, dirt specks stick, drips run down onto the
// disc, a GRIP gauge drains, red X. s4-s6 green: a cloth wipes the tube, a "NEXT DAY" calendar flip, the ring returns,
// the seal is swapped for a new one and the disc is sprayed clean, GRIP refills, tick. Time only from hf-seek.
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
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const sceneOf = (t) => { let id = IDS[0]; for (const k of IDS) if (t >= S[k][0]) id = k; return { id, u: t - S[id][0] - LEAD, d: S[id][1] }; };

const cv = document.getElementById("world");
const x = cv.getContext("2d");
const VIOLET = "#b98cff", RED = "#ff4d4d", GREEN = "#62ff9a", ORANGE = "#ffb13b", WHITE = "#f4f7fa", CYAN = "#7fd8ff", BG = "#0b2440";
const LINE = "rgba(220,238,255,0.9)", OIL = "#e0a83a";
const FONT = (px) => `900 ${px}px Inter, Arial, sans-serif`;
const MONO = (px) => `700 ${px}px "DejaVu Sans Mono", Menlo, monospace`;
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
      x.lineWidth = Math.max(12, px * 0.16); x.strokeStyle = BG; x.strokeText(p, 0, 0);
      x.shadowColor = color; x.shadowBlur = 20; x.fillStyle = flashK > 0.05 ? WHITE : color; x.fillText(p, 0, 0);
      x.restore();
      X += ws[i] + sp; wi++;
    });
    y += px * 1.06;
  });
  x.restore();
}
const TY = 320;
function tag(txt, X, Y, color, a, px = 56) {
  if (a <= 0) return;
  x.save(); x.font = FONT(px);
  const w = x.measureText(txt).width + 56, h = px * 1.6, s = 0.7 + 0.3 * back(0, 1, a);
  X = cl(X, 80 + w / 2, 925 - w / 2); Y = cl(Y, 290, 1360);
  x.translate(X, Y); x.scale(s, s); x.globalAlpha = Math.min(1, a * 1.5);
  x.fillStyle = "rgba(11,36,64,0.94)"; rr(-w / 2, -h / 2, w, h, 8); x.fill();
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

// ---------- drafting paper ----------
function paper() {
  x.fillStyle = BG; x.fillRect(0, 0, 1080, 1920);
  x.save(); x.lineWidth = 1;
  for (let i = 0; i <= 54; i++) { x.strokeStyle = i % 5 === 0 ? "rgba(140,190,255,0.16)" : "rgba(140,190,255,0.06)"; x.beginPath(); x.moveTo(i * 20, 0); x.lineTo(i * 20, 1920); x.stroke(); }
  for (let i = 0; i <= 96; i++) { x.strokeStyle = i % 5 === 0 ? "rgba(140,190,255,0.16)" : "rgba(140,190,255,0.06)"; x.beginPath(); x.moveTo(0, i * 20); x.lineTo(1080, i * 20); x.stroke(); }
  const g = x.createRadialGradient(500, 900, 100, 500, 900, 1100); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,0.45)");
  x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
  // title block, bottom-left corner like a real drawing
  x.strokeStyle = "rgba(220,238,255,0.35)"; x.lineWidth = 2; x.strokeRect(60, 1600, 360, 110);
  x.font = MONO(22); x.fillStyle = "rgba(220,238,255,0.45)"; x.fillText("FRONT FORK - LEFT LEG", 76, 1636); x.fillText("SHEET 1/1   SCALE 1:4", 76, 1672);
  x.restore();
}

// geometry
const FX = 500, TW = 92, TOP = 470, SEAL = 905, SW = 140, AXY = 1250, DR = 215;
function fork(col, oilRing, dirt, sealCol, sealNew) {
  x.save(); x.lineWidth = 4; x.strokeStyle = col; x.shadowColor = col; x.shadowBlur = 6;
  // upper (chrome) tube: hatched highlight
  x.fillStyle = "rgba(127,216,255,0.10)"; x.fillRect(FX - TW / 2, TOP, TW, SEAL - TOP); x.strokeRect(FX - TW / 2, TOP, TW, SEAL - TOP);
  x.shadowBlur = 0; x.strokeStyle = rgba(WHITE, 0.35); x.lineWidth = 3;
  for (const dx of [-26, -18]) { x.beginPath(); x.moveTo(FX + dx, TOP + 10); x.lineTo(FX + dx, SEAL - 10); x.stroke(); }
  // top cap
  x.strokeStyle = col; x.lineWidth = 4; x.strokeRect(FX - TW / 2 - 8, TOP - 26, TW + 16, 26);
  // lower slider: wider, tapering to the axle lug
  x.fillStyle = "rgba(127,216,255,0.06)";
  x.beginPath(); x.moveTo(FX - SW / 2, SEAL + 22); x.lineTo(FX + SW / 2, SEAL + 22); x.lineTo(FX + SW / 2 - 6, AXY - 40); x.quadraticCurveTo(FX + 70, AXY + 60, FX, AXY + 60);
  x.quadraticCurveTo(FX - 70, AXY + 60, FX - SW / 2 + 6, AXY - 40); x.closePath(); x.fill(); x.stroke();
  // the seal band
  x.fillStyle = sealCol; x.strokeStyle = sealCol; x.shadowColor = sealCol; x.shadowBlur = 14;
  rr(FX - SW / 2 - 6, SEAL - 4, SW + 12, 28, 6); x.globalAlpha = 0.35 + 0.4 * sealNew; x.fill(); x.globalAlpha = 1; x.stroke();
  x.restore();
  // oil ring on the tube just above the seal
  if (oilRing > 0) {
    x.save(); x.globalAlpha = oilRing;
    const h = 40 * oilRing; const g = x.createLinearGradient(0, SEAL - h, 0, SEAL); g.addColorStop(0, rgba(OIL, 0)); g.addColorStop(1, rgba(OIL, 0.9));
    x.fillStyle = g; x.fillRect(FX - TW / 2 + 2, SEAL - h, TW - 4, h);
    x.strokeStyle = OIL; x.lineWidth = 3; x.shadowColor = OIL; x.shadowBlur = 12; x.beginPath(); x.ellipse(FX, SEAL - 4, TW / 2, 8, 0, 0, Math.PI * 2); x.stroke();
    x.restore();
  }
  if (dirt > 0) {
    x.save(); x.fillStyle = "#6b5236";
    for (let i = 0; i < 26; i++) { if (hash(i + 40) > dirt) continue; const X = FX - TW / 2 + 6 + hash(i) * (TW - 12), Y = SEAL - 6 - hash(i + 9) * 34; x.beginPath(); x.arc(X, Y, 3 + 3 * hash(i + 3), 0, Math.PI * 2); x.fill(); }
    x.restore();
  }
}
function disc(t, spin, oily, col) {
  x.save(); x.translate(FX, AXY);
  x.strokeStyle = col; x.lineWidth = 4; x.shadowColor = col; x.shadowBlur = 6;
  x.beginPath(); x.arc(0, 0, DR, 0, Math.PI * 2); x.stroke();
  x.beginPath(); x.arc(0, 0, DR - 46, 0, Math.PI * 2); x.stroke();
  x.beginPath(); x.arc(0, 0, 60, 0, Math.PI * 2); x.stroke();
  // drilled holes, rotating = wheel turning
  x.shadowBlur = 0; x.lineWidth = 2;
  for (let i = 0; i < 18; i++) { const a = spin + (i / 18) * Math.PI * 2; x.beginPath(); x.arc(Math.cos(a) * (DR - 23), Math.sin(a) * (DR - 23), 7, 0, Math.PI * 2); x.stroke(); }
  // carrier spokes
  for (let i = 0; i < 6; i++) { const a = spin * 1 + (i / 6) * Math.PI * 2; x.beginPath(); x.moveTo(Math.cos(a) * 60, Math.sin(a) * 60); x.lineTo(Math.cos(a) * (DR - 46), Math.sin(a) * (DR - 46)); x.stroke(); }
  // oil film on the braking ring
  if (oily > 0) { x.globalAlpha = 0.65 * oily; x.strokeStyle = OIL; x.lineWidth = 40; x.shadowColor = OIL; x.shadowBlur = 20; x.beginPath(); x.arc(0, 0, DR - 23, 0, Math.PI * 2); x.stroke(); x.globalAlpha = 1; }
  x.restore();
  // caliper gripping the rear-right of the disc
  x.save(); x.translate(FX, AXY); x.rotate(-0.55);
  x.fillStyle = BG; x.strokeStyle = col; x.lineWidth = 5; x.shadowColor = col; x.shadowBlur = 10;
  rr(DR - 70, -70, 110, 140, 18); x.fill(); x.stroke();
  x.font = MONO(18); x.fillStyle = col; x.shadowBlur = 0; x.save(); x.translate(DR - 15, 0); x.rotate(Math.PI / 2); x.textAlign = "center"; x.fillText("CALIPER", 0, 6); x.restore();
  x.restore();
  // axle
  x.save(); x.strokeStyle = col; x.lineWidth = 4; x.beginPath(); x.arc(FX, AXY, 18, 0, Math.PI * 2); x.stroke(); x.restore();
}
// drips running down the slider and falling to the disc ring
function drips(t, k) {
  if (k <= 0) return;
  x.save(); x.fillStyle = OIL; x.shadowColor = OIL; x.shadowBlur = 12;
  // trail on the slider
  x.globalAlpha = k; x.fillRect(FX + SW / 2 - 18, SEAL + 22, 8, 240 * k);
  for (let i = 0; i < 4; i++) {
    const ph = ((t * 0.9 + i / 4) % 1);
    const X = FX + SW / 2 - 14, Y0 = SEAL + 22 + 240 * k, Y = Y0 + ph * 150;
    x.globalAlpha = k * (1 - ph * 0.6); x.beginPath(); x.ellipse(X, Y, 7, 11, 0, 0, Math.PI * 2); x.fill();
  }
  x.restore();
}
function grip(v, col, a) {   // vertical GRIP gauge on the right
  if (a <= 0) return;
  x.save(); x.globalAlpha = a;
  const X = 800, Y0 = 560, H = 460, Wd = 62;
  x.strokeStyle = LINE; x.lineWidth = 3; x.strokeRect(X, Y0, Wd, H);
  for (let i = 1; i < 10; i++) { x.beginPath(); x.moveTo(X, Y0 + (H * i) / 10); x.lineTo(X + 14, Y0 + (H * i) / 10); x.stroke(); }
  x.fillStyle = col; x.shadowColor = col; x.shadowBlur = 18; x.fillRect(X + 8, Y0 + H - (H - 16) * v - 8, Wd - 16, (H - 16) * v);
  x.shadowBlur = 0; x.font = FONT(30); x.fillStyle = col; x.textAlign = "center"; x.fillText("GRIP", X + Wd / 2, Y0 + H + 42);
  x.restore();
}
// dimension callout from a point to a label (blueprint leader line)
function leader(X0, Y0, X1, Y1, txt, col, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.strokeStyle = col; x.fillStyle = col; x.lineWidth = 3;
  x.beginPath(); x.arc(X0, Y0, 8, 0, Math.PI * 2); x.stroke();
  x.beginPath(); x.moveTo(X0, Y0); x.lineTo(X1, Y1); x.lineTo(X1 + (X1 < X0 ? -60 : 60), Y1); x.stroke();
  x.font = MONO(26); x.textAlign = X1 < X0 ? "right" : "left"; x.fillText(txt, X1 + (X1 < X0 ? -70 : 70), Y1 + 9);
  x.restore();
}
function cloth(k, a) {   // a cloth sliding down the tube
  if (a <= 0) return;
  const Y = lerp(TOP + 20, SEAL - 50, k);
  x.save(); x.globalAlpha = a; x.translate(FX, Y); x.rotate(-0.08 + 0.05 * Math.sin(curU * 14));
  x.fillStyle = "rgba(98,255,154,0.25)"; x.strokeStyle = GREEN; x.lineWidth = 4; x.shadowColor = GREEN; x.shadowBlur = 14;
  x.beginPath(); x.moveTo(-90, -40); x.quadraticCurveTo(0, -60, 90, -36); x.lineTo(84, 40); x.quadraticCurveTo(0, 58, -86, 38); x.closePath(); x.fill(); x.stroke();
  x.restore();
}
function calendar(flip, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(230, 700);
  x.fillStyle = BG; x.strokeStyle = CYAN; x.lineWidth = 4; rr(-90, -90, 180, 190, 12); x.fill(); x.stroke();
  x.fillStyle = rgba(CYAN, 0.3); x.fillRect(-90, -90, 180, 44);
  x.font = MONO(22); x.fillStyle = CYAN; x.textAlign = "center"; x.fillText("NEXT DAY", 0, -60);
  x.font = FONT(78); x.fillStyle = WHITE; x.save(); x.scale(1, Math.abs(Math.cos(flip * Math.PI))); x.fillText(flip < 0.5 ? "1" : "2", 0, 50); x.restore();
  x.restore();
}
function spray(t, a) {   // brake cleaner can spraying onto the disc
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(250, 1180); x.rotate(0.5);
  x.fillStyle = BG; x.strokeStyle = GREEN; x.lineWidth = 4; rr(-34, -10, 68, 150, 10); x.fill(); x.stroke(); x.strokeRect(-14, -34, 28, 24);
  x.restore();
  x.save(); x.globalCompositeOperation = "lighter";
  for (let i = 0; i < 40; i++) { const ph = (t * 2 + hash(i)) % 1; const X = lerp(240, 400, ph) + (hash(i + 3) - 0.5) * 60 * ph, Y = lerp(1150, 1240, ph) + (hash(i + 5) - 0.5) * 80 * ph;
    x.globalAlpha = a * (1 - ph); x.fillStyle = "#cfffe0"; x.beginPath(); x.arc(X, Y, 3, 0, Math.PI * 2); x.fill(); }
  x.restore();
}

function frame(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  const L = [];
  let col = LINE, ring = 0.5, dirt = 0.3, sealCol = CYAN, sealNew = 0, dripK = 0, oily = 0, gripV = 1, gripC = CYAN, gripA = 0, spinV = 1.6;
  let clothA = 0, clothK = 0, calA = 0, calF = 0, sprayA = 0;

  if (id === "s1") { ring = 0.55; dirt = 0.25; gripA = sm(1.2, 1.6, u); L.push(() => leader(FX + TW / 2, SEAL - 14, 700, 820, "SEAL", CYAN, sm(2.6, 3.0, u))); }
  if (id === "s2") {
    const Ri = at("s2", "ring", 1, 0.15), Tu = at("s2", "tube", 1, 0.5), Di = at("s2", "dirt", 1, 0.65);
    col = LINE; sealCol = u > Ri ? RED : CYAN; ring = lerp(0.3, 1, sm(Ri - 0.2, Tu, u)); dirt = lerp(0.1, 1, sm(Di - 0.1, Di + 0.8, u)); gripA = 1;
    L.push(() => leader(FX - TW / 2, SEAL - 18, 250, 760, "OIL RING", OIL, sm(Ri, Ri + 0.3, u)));
    L.push(() => tag("OIL ON THE TUBE", 510, TY, RED, sm(Ri - 0.15, Ri + 0.1, u) * (1 - sm(Di - 0.25, Di - 0.05, u)), 62));
    L.push(() => tag("DIRT STICKS TO IT", 510, TY, RED, sm(Di - 0.15, Di + 0.1, u), 58));
  }
  if (id === "s3") {
    const Dr = at("s3", "drip", 1, 0.15), Ds = at("s3", "disc", 1, 0.4), Lo = at("s3", "loses", 1, 0.75);
    col = RED; sealCol = RED; ring = 1; dirt = 1; gripA = 1; gripC = RED;
    dripK = sm(Dr - 0.2, Dr + 0.5, u); oily = sm(Ds, Ds + 0.8, u); gripV = lerp(1, 0.2, sm(Lo - 0.3, Lo + 0.4, u));
    L.push(() => tag("OIL ON THE DISC", 510, TY, RED, sm(Ds - 0.15, Ds + 0.1, u) * (1 - sm(Lo - 0.25, Lo - 0.05, u)), 62));
    L.push(() => tag("BRAKE LOSES GRIP", 510, TY, RED, sm(Lo - 0.15, Lo + 0.1, u), 60));
    L.push(() => stampX(500, AXY, sm(Lo + 0.4, Lo + 0.7, u)));
  }
  if (id >= "s4") { col = GREEN; sealCol = GREEN; gripC = GREEN; gripA = 1; dirt = 0; }
  if (id === "s4") {
    const Wi = at("s4", "wipe", 1, 0.15), Cl = at("s4", "clean", 1, 0.45), Ri = at("s4", "ride", 1, 0.85);
    oily = 0.6; gripV = 0.35; gripC = ORANGE; sealCol = ORANGE;
    clothA = sm(Wi - 0.2, Wi, u) * (1 - sm(Ri + 0.1, Ri + 0.3, u)); clothK = sm(Wi, Cl + 0.6, u); ring = 1 - sm(Wi + 0.2, Cl + 0.6, u);
    L.push(() => tag("WIPE THE TUBE", 510, TY, GREEN, sm(Wi - 0.15, Wi + 0.1, u) * (1 - sm(Ri - 0.25, Ri - 0.05, u)), 66));
    L.push(() => tag("AFTER THE RIDE", 510, TY, GREEN, sm(Ri - 0.15, Ri + 0.1, u), 66));
  }
  if (id === "s5") {
    const Ne = at("s5", "next", 1, 0.2), If = at("s5", "if", 1, 0.35), Ba = at("s5", "back", 1, 0.65), Le = at("s5", "leaking", 1, 0.85);
    oily = 0.6; gripV = 0.35; gripC = ORANGE;
    calA = sm(0, 0.3, u) * (1 - sm(Le + 0.2, Le + 0.5, u)); calF = sm(Ne - 0.1, Ne + 0.3, u);
    ring = sm(If, Ba + 0.2, u); sealCol = u > Ba ? VIOLET : ORANGE;
    L.push(() => tag("CHECK THE NEXT DAY", 510, TY, GREEN, sm(0, 0.2, u) * (1 - sm(Ba - 0.25, Ba - 0.05, u)), 56));
    L.push(() => tag("RING BACK = LEAKING SEAL", 510, TY, VIOLET, sm(Ba - 0.15, Ba + 0.1, u), 46));
    L.push(() => leader(FX + TW / 2, SEAL - 14, 700, 820, "LEAK", VIOLET, sm(Le - 0.2, Le + 0.1, u)));
  }
  if (id === "s6") {
    const Re = at("s6", "replaced", 1, 0.25), Cl = at("s6", "clean", 1, 0.45), Ri = at("s6", "ride", 1, 0.9);
    ring = 1 - sm(Re - 0.2, Re + 0.2, u); sealNew = sm(Re - 0.2, Re + 0.3, u);
    sprayA = sm(Cl - 0.2, Cl, u) * (1 - sm(Ri, Ri + 0.3, u)); oily = 0.6 * (1 - sm(Cl, Ri, u)); gripV = lerp(0.35, 1, sm(Cl, Ri + 0.2, u));
    L.push(() => tag("NEW FORK SEALS", 510, TY, GREEN, sm(Re - 0.3, Re, u) * (1 - sm(Cl - 0.25, Cl - 0.05, u)), 66));
    L.push(() => tag("CLEAN THE BRAKE", 510, TY, GREEN, sm(Cl - 0.15, Cl + 0.1, u), 64));
    L.push(() => check(830, 1150, sm(Ri, Ri + 0.3, u)));
  }
  if (id === "s7" || id === "s8") { ring = 0; oily = 0; sealNew = 1; }

  paper();
  disc(t, t * spinV, oily, col);
  fork(col, ring, dirt, sealCol, sealNew);
  drips(t, dripK);
  cloth(clothK, clothA);
  calendar(calF, calA);
  spray(t, sprayA);
  grip(gripV, gripC, gripA);
  L.forEach((fn) => fn());
  void d;

  if (id === "s1") words(["NEVER IGNORE A", "LEAKING FORK"], RED, 370, at("s1", "never", 1, 0.3) - 0.3, 1, 120, Math.max(flash(u, at("s1", "never", 1, 0.3)), flash(u, at("s1", "seal", 1, 0.9))));
  if (id === "s7") {
    x.save(); x.fillStyle = rgba(BG, 0.92); x.fillRect(0, 0, 1080, 1920); x.restore();
    words(["OIL ON THE FORK?"], ORANGE, 660, 0.0, 1, 150, flash(u, at("s7", "fork", 1, 0.3)));
    words(["FIX THE SEAL."], ORANGE, 900, at("s7", "fix", 1, 0.5) - 0.05, 1, 150, flash(u, at("s7", "seal", 1, 0.85)));
  }
  if (id === "s8") {
    x.save(); x.fillStyle = rgba(BG, 0.96); x.fillRect(0, 0, 1080, 1920); x.restore();
    const [c1 = "DOWNLOAD", c2 = "APEX"] = BRAND.cta || [];
    words([c1], WHITE, 720, 0.1, 1, 130);
    words([c2], RED, 920, 0.25, 1, 170);
    if (BRAND.sub) tag(BRAND.sub, 510, 1110, GREEN, sm(0.5, 0.75, u), 50);
  }
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["fork-seal"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
