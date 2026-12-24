// brake-pads (Apex 85, TikTok, NEVER) - MEASURING-TOOL style: a dark machinist's inspection bench, brushed steel, engraved
// ruler scales, a digital caliper with a cyan LCD that measures the pad. Centre: the brake caliper in cross-section, the
// disc edge-on (its drilled holes scroll = it spins), two pads, pistons. s2-s3 red: the friction material wears to
// nothing, the steel backing plate meets the disc, sparks and scoring, and a stopping-distance bar runs long, red X.
// s4-s6 green: a torch beam into the caliper, the wear groove ringed, a worn pad swapped for a new one, sound rings for
// grinding / squeal and "check same day", tick. Time only from hf-seek.
const { S, W, LEAD, BRAND = {} } = window.__EV;
const IDS = Object.keys(S);
const at = (id, word, n = 1, fb = 0.5) => {
  const k = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
  const hits = (W[id] ? W[id].words : []).filter((w) => k(w.text).startsWith(k(word)));
  return hits[n - 1] ? hits[n - 1].start : S[id][1] * fb;
};
const AT = (id, word, n = 1, fb = 0.5) => S[id][0] + LEAD + at(id, word, n, fb);
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const sm = (a, b, v) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const back = (a, b, v) => { const t = cl((v - a) / (b - a)); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const flash = (u, T) => Math.max(0, 1 - Math.abs(u - T) / 0.25);
const lerp = (a, b, k) => a + (b - a) * k;
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const sceneOf = (t) => { let id = IDS[0]; for (const k of IDS) if (t >= S[k][0]) id = k; return { id, u: t - S[id][0] - LEAD, d: S[id][1] }; };

const cv = document.getElementById("world");
const x = cv.getContext("2d");
const VIOLET = "#b98cff", RED = "#ff4d4d", GREEN = "#62ff9a", ORANGE = "#ffb13b", WHITE = "#f4f7fa", CYAN = "#5ee7ff", BG = "#101418";
const STEEL = "#aab4bd", DARK = "#2a3138", PADC = "#8f5f3c";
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
  x.fillStyle = "rgba(16,20,24,0.92)"; rr(-w / 2, -h / 2, w, h, 8); x.fill();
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

// ---------- the bench ----------
function bench(t) {
  x.fillStyle = BG; x.fillRect(0, 0, 1080, 1920);
  // brushed steel: fine horizontal streaks (fixed, seeded)
  for (let i = 0; i < 260; i++) {
    const Y = hash(i) * 1920, w = 120 + hash(i + 9) * 600, X = hash(i + 3) * 1080 - 200;
    x.fillStyle = `rgba(255,255,255,${0.012 + 0.02 * hash(i + 5)})`; x.fillRect(X, Y, w, 2);
  }
  const g = x.createRadialGradient(500, 760, 80, 500, 760, 900); g.addColorStop(0, "rgba(94,231,255,0.07)"); g.addColorStop(1, "rgba(0,0,0,0.35)");
  x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
  // engraved ruler along the left and the bottom of the bench
  x.save(); x.strokeStyle = "rgba(200,215,225,0.25)"; x.fillStyle = "rgba(200,215,225,0.3)"; x.lineWidth = 2; x.font = MONO(20);
  for (let i = 0; i <= 40; i++) { const Y = 470 + i * 15; const L = i % 10 === 0 ? 34 : i % 5 === 0 ? 24 : 14; x.beginPath(); x.moveTo(70, Y); x.lineTo(70 + L, Y); x.stroke(); }
  x.restore();
  void t;
}

// geometry: disc edge-on, vertical, centred at DX
const DX = 500, DW = 56, DY0 = 470, DY1 = 1050, PY0 = 600, PY1 = 900, BPW = 22, FNEW = 64;
function disc(t, spin, scored, col) {
  x.save();
  const gr = x.createLinearGradient(DX - DW / 2, 0, DX + DW / 2, 0);
  gr.addColorStop(0, "#5d666e"); gr.addColorStop(0.5, "#c3ccd3"); gr.addColorStop(1, "#5d666e");
  x.fillStyle = gr; x.fillRect(DX - DW / 2, DY0, DW, DY1 - DY0);
  // drilled holes scrolling down = disc turning
  x.beginPath(); x.rect(DX - DW / 2, DY0, DW, DY1 - DY0); x.clip();
  const off = (spin % 70);
  for (let Y = DY0 - 70 + off; Y < DY1 + 70; Y += 70) { x.fillStyle = "#1b2026"; rr(DX - 9, Y, 18, 26, 8); x.fill(); }
  if (scored > 0) {
    x.globalAlpha = scored; x.strokeStyle = RED; x.lineWidth = 3; x.shadowColor = RED; x.shadowBlur = 10;
    for (let i = 0; i < 9; i++) { const Y = PY0 + 20 + i * 32; x.beginPath(); x.moveTo(DX - DW / 2, Y); x.lineTo(DX + DW / 2, Y + 6); x.stroke(); }
  }
  x.restore();
  x.save(); x.strokeStyle = col; x.lineWidth = 3; x.globalAlpha = 0.6; x.strokeRect(DX - DW / 2, DY0, DW, DY1 - DY0); x.restore();
}
// one pad on a side (s = -1 left, +1 right). f = friction thickness px, gap = space to disc, groove = 0..1 visible depth
function pad(s, f, gap, matCol, edge, groove, ring) {
  const face = DX + s * (DW / 2 + gap);            // friction face x
  const back0 = face + s * f;                       // friction/backing boundary
  const back1 = back0 + s * BPW;                    // outer edge of the backing plate
  const xa = Math.min(face, back0), xb = Math.max(face, back0);
  if (f > 0.5) {
    x.save(); x.fillStyle = matCol; x.fillRect(xa, PY0, xb - xa, PY1 - PY0);
    // pad texture
    x.fillStyle = "rgba(0,0,0,0.18)"; for (let i = 0; i < 40; i++) x.fillRect(xa + hash(i + s * 7) * (xb - xa), PY0 + hash(i + 50) * (PY1 - PY0), 3, 3);
    // the wear groove: a slot cut from the face into the friction, centre height
    if (groove > 0.02) { const gd = Math.min(f - 1, (FNEW - 18) * groove); x.fillStyle = "#151a1f"; const gx = s < 0 ? face - gd : face; x.fillRect(gx, (PY0 + PY1) / 2 - 7, gd, 14); }
    x.restore();
  }
  x.save(); x.fillStyle = STEEL; const ba = Math.min(back0, back1); x.fillRect(ba, PY0 - 30, BPW, PY1 - PY0 + 60);
  x.strokeStyle = edge; x.lineWidth = 3; x.strokeRect(ba, PY0 - 30, BPW, PY1 - PY0 + 60);
  if (f > 0.5) x.strokeRect(xa, PY0, xb - xa, PY1 - PY0);
  x.restore();
  if (ring > 0) { x.save(); x.globalAlpha = ring; x.strokeStyle = GREEN; x.shadowColor = GREEN; x.shadowBlur = 20; x.lineWidth = 6;
    x.beginPath(); x.arc(face + s * 22, (PY0 + PY1) / 2, 46 + 6 * Math.sin(curU * 9), 0, Math.PI * 2); x.stroke(); x.restore(); }
  return back1;
}
function caliper(lOut, rOut, col) {
  // body: two jaws joined by a bridge over the disc
  const L0 = 250, R1 = 750;
  x.save(); x.fillStyle = DARK; x.strokeStyle = col; x.lineWidth = 6; x.shadowColor = col; x.shadowBlur = 10;
  x.beginPath();
  x.moveTo(L0, 560); x.lineTo(L0, 950); x.lineTo(L0 + 70, 950); x.lineTo(L0 + 70, 520); x.lineTo(R1 - 70, 520); x.lineTo(R1 - 70, 950);
  x.lineTo(R1, 950); x.lineTo(R1, 560); x.quadraticCurveTo(R1, 440, R1 - 110, 440); x.lineTo(L0 + 110, 440); x.quadraticCurveTo(L0, 440, L0, 560); x.closePath();
  x.fill(); x.stroke(); x.restore();
  // pistons from each jaw to the backing plate
  x.save(); x.fillStyle = "#d9e0e6"; x.strokeStyle = col; x.lineWidth = 3;
  for (const [a, b] of [[L0 + 70, lOut], [rOut, R1 - 70]]) { if (b > a) { x.fillRect(a, 640, b - a, 220); x.strokeRect(a, 640, b - a, 220); } }
  x.restore();
}
// digital caliper measuring the left pad's friction thickness, LCD below
function gauge(face, back0, mm, col, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a;
  const Y = 1000; x.fillStyle = "#c9d1d8"; x.strokeStyle = "#2a3138"; x.lineWidth = 2;
  // beam + two jaws touching the pad edges
  x.fillRect(150, Y + 40, 560, 26); x.strokeRect(150, Y + 40, 560, 26);
  for (const X of [back0, face]) { x.fillRect(X - 5, Y - 112, 10, 162); }
  x.strokeStyle = col; x.lineWidth = 3; x.setLineDash([6, 6]); x.beginPath(); x.moveTo(back0, Y - 20); x.lineTo(face, Y - 20); x.stroke(); x.setLineDash([]);
  // LCD
  x.fillStyle = "#0a1a1e"; rr(230, Y + 82, 400, 104, 14); x.fill(); x.strokeStyle = col; x.lineWidth = 4; x.shadowColor = col; x.shadowBlur = 16; rr(230, Y + 82, 400, 104, 14); x.stroke();
  x.font = MONO(64); x.fillStyle = col; x.textAlign = "right"; x.textBaseline = "middle"; x.fillText(mm.toFixed(1), 520, Y + 136);
  x.font = MONO(34); x.textAlign = "left"; x.fillText("MM", 535, Y + 140);
  x.font = MONO(22); x.fillText("PAD", 250, Y + 108);
  x.restore();
}
function sparks(t, k) {
  if (k <= 0) return;
  x.save(); x.globalCompositeOperation = "lighter";
  for (let i = 0; i < 70; i++) {
    const life = 0.6, ph = ((t * 1.7 + hash(i)) % 1) * life, s = hash(i + 2) < 0.5 ? -1 : 1;
    const y0 = PY0 + hash(i + 4) * (PY1 - PY0), vx = s * (260 + 520 * hash(i + 6)), vy = -200 + 400 * hash(i + 8);
    const X = DX + s * (DW / 2) + vx * ph, Y = y0 + vy * ph + 900 * ph * ph;
    x.globalAlpha = k * (1 - ph / life); x.strokeStyle = hash(i + 1) < 0.5 ? "#ffd27a" : "#ff8a3b"; x.lineWidth = 4;
    x.beginPath(); x.moveTo(X, Y); x.lineTo(X - vx * 0.03, Y - (vy + 1800 * ph) * 0.03); x.stroke();
  }
  x.restore();
}
function torch(a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a;
  x.globalCompositeOperation = "lighter";
  const g = x.createLinearGradient(170, 360, 420, 720); g.addColorStop(0, "rgba(255,248,214,0.55)"); g.addColorStop(1, "rgba(255,248,214,0.0)");
  x.fillStyle = g; x.beginPath(); x.moveTo(205, 375); x.lineTo(560, 640); x.lineTo(380, 900); x.lineTo(170, 420); x.closePath(); x.fill();
  x.globalCompositeOperation = "source-over";
  x.translate(170, 380); x.rotate(0.85);
  x.fillStyle = "#3a434c"; x.strokeStyle = GREEN; x.lineWidth = 4; rr(-160, -26, 170, 52, 12); x.fill(); x.stroke();
  x.fillStyle = "#fff6d0"; x.shadowColor = "#fff6d0"; x.shadowBlur = 30; rr(6, -30, 22, 60, 6); x.fill();
  x.restore();
}
function stopBar(k, a) {   // stopping distance: normal mark vs worn-pad bar
  if (a <= 0) return;
  x.save(); x.globalAlpha = a;
  const Y = 1120, X0 = 140, norm = 520, worn = 880;
  x.strokeStyle = "rgba(244,247,250,0.5)"; x.lineWidth = 4; x.setLineDash([12, 10]); x.beginPath(); x.moveTo(X0, Y); x.lineTo(900, Y); x.stroke(); x.setLineDash([]);
  x.strokeStyle = WHITE; x.lineWidth = 6; x.beginPath(); x.moveTo(norm, Y - 40); x.lineTo(norm, Y + 40); x.stroke();
  x.font = FONT(26); x.fillStyle = WHITE; x.textAlign = "center"; x.fillText("GOOD PADS", norm, Y - 58);
  const X = lerp(X0, worn, k);
  x.fillStyle = RED; x.shadowColor = RED; x.shadowBlur = 18; rr(X0, Y - 12, X - X0, 24, 12); x.fill();
  // bike pictogram riding the bar
  x.strokeStyle = RED; x.lineWidth = 6; x.shadowBlur = 12;
  x.beginPath(); x.arc(X - 50, Y - 40, 18, 0, Math.PI * 2); x.moveTo(X + 32, Y - 40); x.arc(X + 14, Y - 40, 18, 0, Math.PI * 2); x.stroke();
  x.beginPath(); x.moveTo(X - 50, Y - 40); x.lineTo(X - 20, Y - 70); x.lineTo(X + 4, Y - 70); x.lineTo(X + 14, Y - 40); x.moveTo(X - 6, Y - 70); x.lineTo(X + 2, Y - 92); x.stroke();
  x.restore();
}
function soundRings(t, a, col) {
  if (a <= 0) return;
  x.save();
  for (let i = 0; i < 4; i++) { const ph = (t * 1.4 + i / 4) % 1; x.globalAlpha = a * (1 - ph); x.strokeStyle = col; x.lineWidth = 6; x.shadowColor = col; x.shadowBlur = 14;
    x.beginPath(); x.arc(DX, 750, 300 + ph * 220, -0.6, 0.6); x.stroke(); x.beginPath(); x.arc(DX, 750, 300 + ph * 220, Math.PI - 0.6, Math.PI + 0.6); x.stroke(); }
  x.restore();
}

function frame(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  const L = [];
  let col = STEEL, f = FNEW * 0.85, gap = 4, mat = PADC, edge = STEEL, groove = 1, ringA = 0, spinV = 900, scored = 0, sparkK = 0;
  let torchA = 0, stopA = 0, stopK = 0, gaugeA = 1, soundA = 0, soundC = GREEN, mmCol = CYAN;
  const spin = t * spinV;

  if (id === "s1") { f = FNEW * 0.35; groove = 0.2; gaugeA = sm(0.4, 0.8, u); }
  if (id === "s2") {
    const Th = at("s2", "thin", 1, 0.25), Me = at("s2", "metal", 1, 0.4), To = at("s2", "touches", 1, 0.8);
    f = lerp(FNEW * 0.35, 0, sm(0.1, To, u)); groove = 0; mat = lerp(0, 1, sm(Th, Me, u)) > 0.5 ? "#a8473d" : PADC;
    col = u > Me ? RED : STEEL; edge = u > Me ? RED : STEEL; mmCol = u > Th ? RED : CYAN;
    L.push(() => tag("PAD WORN THIN", 510, TY, RED, sm(Th - 0.15, Th + 0.1, u) * (1 - sm(Me - 0.25, Me - 0.05, u)), 62));
    L.push(() => tag("STEEL ON THE DISC", 510, TY, RED, sm(To - 0.15, To + 0.1, u), 56));
  }
  if (id === "s3") {
    const Gr = at("s3", "grinds", 1, 0.2), Bi = at("s3", "bike", 1, 0.55), Lo = at("s3", "longer", 1, 0.75);
    f = 0; gap = 0; col = RED; edge = RED; mmCol = RED; sparkK = sm(Gr - 0.2, Gr, u); scored = sm(Gr, Gr + 1.2, u);
    gaugeA = 1 - sm(Bi - 0.4, Bi - 0.1, u); stopA = sm(Bi - 0.3, Bi, u); stopK = sm(Bi, Lo + 0.4, u);
    L.push(() => tag("METAL ON METAL", 510, TY, RED, sm(Gr - 0.15, Gr + 0.1, u) * (1 - sm(Lo - 0.25, Lo - 0.05, u)), 62));
    L.push(() => tag("LONGER TO STOP", 510, TY, RED, sm(Lo - 0.15, Lo + 0.1, u), 62));
    L.push(() => stampX(760, 1000, sm(Lo + 0.3, Lo + 0.6, u)));
  }
  if (id >= "s4") { col = GREEN; edge = GREEN; mmCol = GREEN; f = FNEW; groove = 1; }
  if (id === "s4") {
    const Lk = at("s4", "look", 1, 0.2), Ca = at("s4", "caliper", 1, 0.4), To = at("s4", "torch", 1, 0.85);
    torchA = sm(Lk - 0.2, Lk + 0.1, u); spinV = 0;
    L.push(() => tag("LOOK INTO THE CALIPER", 510, TY, GREEN, sm(Ca - 0.15, Ca + 0.1, u) * (1 - sm(To - 0.25, To - 0.05, u)), 50));
    L.push(() => tag("USE A TORCH", 510, TY, GREEN, sm(To - 0.15, To + 0.1, u), 66));
  }
  if (id === "s5") {
    const Gv = at("s5", "groove", 1, 0.2), Go = at("s5", "gone", 1, 0.45), Th = at("s5", "thin", 1, 0.7), Re = at("s5", "replace", 1, 0.8);
    torchA = 1;
    ringA = sm(Gv - 0.15, Gv + 0.1, u) * (1 - sm(Go - 0.1, Go + 0.1, u));
    const worn = sm(Gv + 0.3, Go, u) * (1 - sm(Re, Re + 0.35, u));
    f = lerp(FNEW, 16, worn); groove = 1 - worn; mmCol = worn > 0.5 ? VIOLET : GREEN; edge = worn > 0.5 ? VIOLET : GREEN;
    L.push(() => tag("WEAR GROOVE", 510, TY, GREEN, sm(Gv - 0.15, Gv + 0.1, u) * (1 - sm(Go - 0.25, Go - 0.05, u)), 66));
    L.push(() => tag("GROOVE GONE / THIN", 510, TY, VIOLET, sm(Go - 0.15, Go + 0.1, u) * (1 - sm(Re - 0.25, Re - 0.05, u)), 54));
    L.push(() => tag("REPLACE THEM", 510, TY, GREEN, sm(Re - 0.15, Re + 0.1, u), 66));
    L.push(() => check(780, 1060, sm(Re + 0.35, Re + 0.65, u)));
  }
  if (id === "s6") {
    const Gr = at("s6", "grinding", 1, 0.25), Ch = at("s6", "check", 1, 0.6);
    torchA = 1 - sm(0, 0.4, u); soundA = sm(Gr - 0.2, Gr, u) * (1 - sm(Ch, Ch + 0.4, u)); soundC = VIOLET;
    L.push(() => tag("GRINDING? SQUEALING?", 510, TY, VIOLET, sm(Gr - 0.15, Gr + 0.1, u) * (1 - sm(Ch - 0.25, Ch - 0.05, u)), 50));
    L.push(() => tag("CHECK THE SAME DAY", 510, TY, GREEN, sm(Ch - 0.15, Ch + 0.1, u), 54));
    L.push(() => check(780, 1060, sm(Ch + 0.5, Ch + 0.8, u)));
  }
  if (id === "s7" || id === "s8") { torchA = 0; }

  bench(t);
  disc(t, t * spinV, scored, col);
  const lOut = pad(-1, f, gap, mat, edge, groove, ringA);
  const rOut = pad(1, f, gap, mat, edge, groove, 0);
  caliper(lOut, rOut, col);
  sparks(t, sparkK);
  torch(torchA);
  soundRings(t, soundA, soundC);
  const face = DX - DW / 2 - gap, back0 = face - f;
  gauge(face, back0, (f / FNEW) * 9.0, mmCol, gaugeA);
  stopBar(stopK, stopA);
  L.forEach((fn) => fn());
  void spin; void d;

  if (id === "s1") words(["NEVER RIDE ON", "WORN PADS"], RED, 370, -0.6, 1, 120, Math.max(flash(u, at("s1", "never", 1, 0.4)), flash(u, at("s1", "pads", 1, 0.9))));
  if (id === "s7") {
    x.save(); x.fillStyle = rgba(BG, 0.9); x.fillRect(0, 0, 1080, 1920); x.restore();
    words(["CHECK THE PADS."], ORANGE, 660, 0.0, 1, 150, flash(u, at("s7", "pads", 1, 0.3)));
    words(["REPLACE IN TIME."], ORANGE, 900, at("s7", "replace", 1, 0.45) - 0.05, 1, 150, flash(u, at("s7", "time", 1, 0.85)));
  }
  if (id === "s8") {
    x.save(); x.fillStyle = rgba(BG, 0.95); x.fillRect(0, 0, 1080, 1920); x.restore();
    const [c1 = "DOWNLOAD", c2 = "APEX"] = BRAND.cta || [];
    words([c1], WHITE, 720, 0.1, 1, 130);
    words([c2], RED, 920, 0.25, 1, 170);
    if (BRAND.sub) tag(BRAND.sub, 510, 1110, GREEN, sm(0.5, 0.75, u), 50);
  }
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["brake-pads"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
