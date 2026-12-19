// cold-engine (Apex 81, TikTok, NEVER) - THERMAL BLUEPRINT style: an ice-blue engineering panel on a frosty morning.
// Top: a big tachometer and an OIL thermometer. Below: a cutaway single-cylinder engine (piston, rod, crank, sump) with
// its oil gallery. s2-s3 red: started cold and blipped to the red line, the thick oil creeps up the gallery and never
// reaches the head, the dry walls spark, red X. s4-s6 green: start, let it settle while the oil fills the gallery and
// coats the walls, ride off at low revs (green band) as the km count and the oil warms, then high revs once WARM, tick.
// Time only from hf-seek.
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
const sceneOf = (t) => { let id = IDS[0]; for (const k of IDS) if (t >= S[k][0]) id = k; return { id, u: t - S[id][0] - LEAD, d: S[id][1] }; };
const H = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

const cv = document.getElementById("world");
const x = cv.getContext("2d");
const P = { RED: [255, 77, 77], GREEN: [98, 255, 154], ORANGE: [255, 177, 59], WHITE: [240, 248, 255], ICE: [120, 205, 255],
  WARM: [255, 200, 120], OIL: [214, 140, 40], BG: [5, 10, 22] };
const C = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * cl(k));
const FONT = (px) => `900 ${px}px Inter, Arial, sans-serif`;
function rr(X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }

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
      x.lineWidth = Math.max(12, px * 0.16); x.strokeStyle = C(P.BG); x.strokeText(p, 0, 0);
      x.shadowColor = C(color); x.shadowBlur = 20; x.fillStyle = flashK > 0.05 ? C(P.WHITE) : C(color); x.fillText(p, 0, 0);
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
  x.fillStyle = C(P.BG, 0.92); rr(-w / 2, -h / 2, w, h, 8); x.fill();
  x.shadowColor = C(color); x.shadowBlur = 16; x.strokeStyle = C(color); x.lineWidth = 5; rr(-w / 2, -h / 2, w, h, 8); x.stroke();
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = C(color); x.fillText(txt, 0, 3);
  x.restore();
}
function glow(pts, col, w = 6, a = 1, close = false) {
  x.save(); x.globalAlpha = a; x.lineCap = "round"; x.lineJoin = "round"; x.shadowColor = C(col); x.shadowBlur = 16; x.strokeStyle = C(col); x.lineWidth = w;
  x.beginPath(); pts.forEach(([X, Y], i) => (i ? x.lineTo(X, Y) : x.moveTo(X, Y))); if (close) x.closePath(); x.stroke(); x.restore();
}
function ring(X, Y, r, col, w = 6, a = 1) { x.save(); x.globalAlpha = a; x.shadowColor = C(col); x.shadowBlur = 16; x.strokeStyle = C(col); x.lineWidth = w; x.beginPath(); x.arc(X, Y, r, 0, Math.PI * 2); x.stroke(); x.restore(); }
function dot(X, Y, r, col, a = 1) { x.save(); x.globalAlpha = a; x.fillStyle = C(col); x.shadowColor = C(col); x.shadowBlur = 14; x.beginPath(); x.arc(X, Y, r, 0, Math.PI * 2); x.fill(); x.restore(); }

// ---------- the model (absolute time) ----------
let M = null;
function rpmRaw(t, m) {
  if (t < m.wEnd) {
    if (t < m.ws) return 0;
    let r = 1.2 * sm(m.ws, m.ws + 0.35, t) + 0.08 * Math.sin(t * 9);
    if (t > m.wb) { const env = t < m.wr + 0.25 ? sm(m.wb, m.wr, t) : 0.62 + 0.38 * Math.abs(Math.cos((t - m.wr) * 2.4)); r = 1.2 + 9.8 * env; }
    return r * (1 - sm(m.wEnd - 0.3, m.wEnd - 0.02, t));
  }
  if (t < m.rs) return 0;
  let r = 1.2 * sm(m.rs, m.rs + 0.35, t) + 0.06 * Math.sin(t * 7);
  r = lerp(r, 3.4 + 0.3 * Math.sin(t * 1.7), sm(m.r5, m.r5 + 0.6, t));
  r = lerp(r, 8.4, sm(m.rwarm - 0.1, m.rwarm + 0.5, t));
  r = lerp(r, 4.0, sm(S.s7[0] + 0.6, S.s7[0] + 1.4, t));
  return r;
}
function model() {
  if (M) return M;
  M = {
    ws: AT("s2", "start", 1, 0.1), wb: AT("s2", "blip", 1, 0.4), wr: AT("s2", "red", 1, 0.8), wEnd: S.s4[0],
    rs: AT("s4", "start", 1, 0.2), rset: AT("s4", "settle", 1, 0.55), rmom: AT("s4", "moment", 1, 0.8),
    r5: AT("s5", "ride", 1, 0.1), rlow: AT("s5", "low", 1, 0.4), rkm: AT("s5", "kilometres", 1, 0.8),
    ronce: AT("s6", "once", 1, 0.4), rwarm: AT("s6", "warm", 1, 0.85), end: S.s8[0] + S.s8[1],
  };
  M.dt = 1 / 120; M.ph = [0];
  let p = 0;
  for (let i = 1; i * M.dt <= M.end + 1; i++) { const r = rpmRaw(i * M.dt, M); p += (r > 0.05 ? 0.55 * r + 0.6 : 0) * M.dt; M.ph.push(p); }
  return M;
}
const rpm = (t) => rpmRaw(t, model());
const wrong = (t) => t < model().wEnd;
function phase(t) { const m = model(); const f = cl(t / m.dt, 0, m.ph.length - 1.001); const i = Math.floor(f); return lerp(m.ph[i], m.ph[i + 1], f - i); }
function temp(t) { const m = model(); if (wrong(t)) return 0.06 + 0.04 * sm(m.ws, m.wEnd, t); return 0.06 + 0.14 * sm(m.rs, m.r5, t) + 0.56 * sm(m.r5, m.ronce + 0.3, t); }
function reach(t) { const m = model(); if (wrong(t)) return 0.3 * sm(m.ws + 0.2, m.wEnd - 0.6, t); return sm(m.rs + 0.15, m.rmom + 0.1, t); }

// ---------- drawing ----------
function bg(t, cold) {
  x.fillStyle = C(P.BG); x.fillRect(0, 0, 1080, 1920);
  const g = x.createRadialGradient(540, 900, 100, 540, 900, 1100); g.addColorStop(0, "rgba(90,170,255,0.10)"); g.addColorStop(1, "rgba(0,0,0,0)");
  x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
  x.strokeStyle = "rgba(120,205,255,0.06)"; x.lineWidth = 2;
  for (let X = 60; X <= 1020; X += 60) { x.beginPath(); x.moveTo(X, 420); x.lineTo(X, 1420); x.stroke(); }
  for (let Y = 420; Y <= 1420; Y += 60) { x.beginPath(); x.moveTo(50, Y); x.lineTo(1030, Y); x.stroke(); }
  x.strokeStyle = C(P.ICE, 0.45); x.lineWidth = 4; rr(50, 420, 980, 1000, 24); x.stroke();
  // frost creeping in from the panel corners while it is cold
  if (cold > 0.02) {
    for (const [X, Y] of [[50, 420], [1030, 420], [50, 1420], [1030, 1420]]) {
      const f = x.createRadialGradient(X, Y, 0, X, Y, 330); f.addColorStop(0, `rgba(200,235,255,${0.28 * cold})`); f.addColorStop(1, "rgba(200,235,255,0)");
      x.fillStyle = f; x.fillRect(X - 330, Y - 330, 660, 660);
    }
    for (let i = 0; i < 26; i++) {   // snowflakes drifting past
      const X = 70 + H(i) * 940, Y = 430 + ((H(i + 50) * 990 + t * (40 + 50 * H(i + 9))) % 990), r = 6 + 8 * H(i + 3);
      x.save(); x.globalAlpha = 0.55 * cold; x.strokeStyle = C(P.WHITE); x.lineWidth = 2.5; x.translate(X, Y); x.rotate(t * 0.6 + i);
      for (let k = 0; k < 3; k++) { x.rotate(Math.PI / 3); x.beginPath(); x.moveTo(-r, 0); x.lineTo(r, 0); x.stroke(); }
      x.restore();
    }
  }
}
const TX = 400, TYc = 625, TR = 165;
const ang = (r) => Math.PI * 0.75 + (cl(r, 0, 12) / 12) * Math.PI * 1.5;
function tach(r, needle, band, a) {
  x.save(); x.globalAlpha = a;
  x.fillStyle = C(P.BG, 0.92); x.beginPath(); x.arc(TX, TYc, TR + 14, 0, Math.PI * 2); x.fill();
  ring(TX, TYc, TR + 14, P.ICE, 5);
  x.save(); x.lineCap = "butt";
  x.shadowColor = C(P.RED); x.shadowBlur = 14; x.strokeStyle = C(P.RED, 0.9); x.lineWidth = 16; x.beginPath(); x.arc(TX, TYc, TR - 14, ang(10), ang(12)); x.stroke();
  if (band > 0) { x.globalAlpha = a * band; x.shadowColor = C(P.GREEN); x.strokeStyle = C(P.GREEN); x.beginPath(); x.arc(TX, TYc, TR - 14, ang(2), ang(5)); x.stroke(); }
  x.restore();
  x.font = FONT(30); x.textAlign = "center"; x.textBaseline = "middle";
  for (let i = 0; i <= 12; i++) {
    const A = ang(i), c = Math.cos(A), s = Math.sin(A);
    glow([[TX + c * (TR - 4), TYc + s * (TR - 4)], [TX + c * (TR - (i % 2 ? 18 : 30)), TYc + s * (TR - (i % 2 ? 18 : 30))]], i >= 10 ? P.RED : P.ICE, 4, 0.9);
    if (i % 2 === 0) { x.fillStyle = C(i >= 10 ? P.RED : P.ICE, 0.85); x.fillText(String(i), TX + c * (TR - 58), TYc + s * (TR - 58)); }
  }
  x.font = FONT(22); x.fillStyle = C(P.ICE, 0.6); x.fillText("x1000 RPM", TX, TYc + 70);
  const A = ang(r);
  glow([[TX - Math.cos(A) * 22, TYc - Math.sin(A) * 22], [TX + Math.cos(A) * (TR - 26), TYc + Math.sin(A) * (TR - 26)]], needle, 9);
  dot(TX, TYc, 16, needle);
  x.restore();
}
const KX = 800, KT = 490, KB = 770;
function thermo(tp, col, warmOn) {
  x.save();
  x.fillStyle = C(P.BG, 0.9); rr(KX - 20, KT - 2, 40, KB - KT + 40, 20); x.fill();
  const lv = KB - (KB - KT) * tp;
  x.save(); x.fillStyle = C(col, 0.9); x.shadowColor = C(col); x.shadowBlur = 18; rr(KX - 10, lv, 20, KB - lv + 30, 10); x.fill(); x.restore();
  dot(KX, 805, 30, col);
  x.save(); x.shadowColor = C(P.ICE); x.shadowBlur = 12; x.strokeStyle = C(P.ICE); x.lineWidth = 5; rr(KX - 20, KT - 2, 40, KB - KT + 40, 20); x.stroke(); x.restore();
  ring(KX, 805, 38, P.ICE, 5);
  const yW = KB - (KB - KT) * 0.72, yC = KB - (KB - KT) * 0.08;
  glow([[KX + 26, yW], [KX + 44, yW]], warmOn ? P.GREEN : P.ICE, 4); glow([[KX + 26, yC], [KX + 44, yC]], P.ICE, 4);
  x.font = FONT(28); x.textAlign = "left"; x.textBaseline = "middle";
  x.fillStyle = warmOn ? C(P.GREEN) : C(P.ICE, 0.6); x.fillText("WARM", KX + 50, yW);
  x.fillStyle = C(P.ICE, 0.75); x.fillText("COLD", KX + 50, yC);
  x.textAlign = "center"; x.font = FONT(30); x.fillStyle = C(P.ICE, 0.85); x.fillText("OIL", KX, KT - 36);
  x.restore();
}
const EX = 400, CW = 90, CYT = 900, CYB = 1040, CR = 45, LR = 130, CCY = 1125;
const GAL = [[555, 1195], [620, 1195], [620, 872], [EX + CW + 34, 872]];   // oil gallery: sump -> up the side -> into the head
const galLen = GAL.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - GAL[i][0], p[1] - GAL[i][1]), 0);
function along(d) {   // point at distance d along the gallery
  for (let i = 1; i < GAL.length; i++) {
    const a = GAL[i - 1], b = GAL[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (d <= L) return [lerp(a[0], b[0], d / L), lerp(a[1], b[1], d / L)];
    d -= L;
  }
  return GAL[GAL.length - 1];
}
function partial(f) { const pts = [GAL[0]]; const D = galLen * cl(f); let acc = 0; for (let i = 1; i < GAL.length; i++) { const L = Math.hypot(GAL[i][0] - GAL[i - 1][0], GAL[i][1] - GAL[i - 1][1]); if (acc + L >= D) { pts.push(along(D)); return pts; } acc += L; pts.push(GAL[i]); } return pts; }
function engine(t, o) {
  const { metal, wall, oil, film, gal, flow, shake, dry, sparks } = o;
  x.save(); x.translate(Math.sin(t * 61) * 4 * shake, Math.cos(t * 53) * 3 * shake);
  // gallery pipe
  glow(GAL, metal, 18, 0.18); glow(GAL, P.BG, 10, 1);
  if (gal > 0.01) {
    glow(partial(gal), oil, 10, 0.9);
    const D = galLen * gal;
    for (let d = (t * flow) % 44; d < D - 6; d += 44) { const [X, Y] = along(d); dot(X, Y, 6, P.WHITE, 0.8); }
  }
  // crankcase
  x.save(); x.fillStyle = C(metal, 0.06); rr(EX - 160, 1050, 320, 165, 44); x.fill(); x.restore();
  x.save(); x.shadowColor = C(metal); x.shadowBlur = 14; x.strokeStyle = C(metal); x.lineWidth = 6; rr(EX - 160, 1050, 320, 165, 44); x.stroke(); x.restore();
  // sump oil with a moving surface
  x.save(); x.beginPath(); x.moveTo(EX - 150, 1212);
  for (let X = EX - 150; X <= EX + 150; X += 10) x.lineTo(X, 1180 + Math.sin(X * 0.05 + t * (2 + flow * 0.02)) * 3);
  x.lineTo(EX + 150, 1212); x.closePath(); x.fillStyle = C(oil, 0.55); x.shadowColor = C(oil); x.shadowBlur = 12; x.fill(); x.restore();
  // cylinder: fins, head, plug, walls
  for (let k = 0; k < 6; k++) { const Y = CYT + 12 + k * 22; glow([[EX - CW - 44, Y], [EX - CW, Y]], metal, 5, 0.7); glow([[EX + CW, Y], [EX + CW + 44, Y]], metal, 5, 0.7); }
  x.save(); x.fillStyle = C(metal, 0.08); rr(EX - CW - 34, 848, 2 * CW + 68, 50, 10); x.fill(); x.restore();
  glow([[EX - CW - 34, 848], [EX + CW + 34, 848], [EX + CW + 34, 898], [EX - CW - 34, 898]], metal, 6, 1, true);
  glow([[EX, 812], [EX, 848]], metal, 10); glow([[EX - 14, 818], [EX + 14, 818]], metal, 6);
  if (film > 0.02) { glow([[EX - CW - 34 + 10, 872], [EX + CW + 34 - 10, 872]], P.GREEN, 6, film); }   // oil through the head
  glow([[EX - CW, 898], [EX - CW, CYB]], wall, 8); glow([[EX + CW, 898], [EX + CW, CYB]], wall, 8);
  if (film > 0.02) { glow([[EX - CW + 8, 900], [EX - CW + 8, CYB]], P.GREEN, 5, film); glow([[EX + CW - 8, 900], [EX + CW - 8, CYB]], P.GREEN, 5, film); }
  // piston + rod + crank
  const A = phase(t) * Math.PI * 2, px = EX + CR * Math.sin(A), py = CCY - CR * Math.cos(A);
  const pin = py - Math.sqrt(LR * LR - Math.pow(CR * Math.sin(A), 2));
  ring(EX, CCY, 62, metal, 5); dot(EX, CCY, 9, metal);
  glow([[EX, pin], [px, py]], metal, 12); dot(px, py, 10, metal);
  x.save(); x.fillStyle = C(P.BG, 1); rr(EX - CW + 11, pin - 36, 2 * (CW - 11), 62, 8); x.fill(); x.fillStyle = C(metal, 0.16); x.fill(); x.restore();
  glow([[EX - CW + 11, pin - 36], [EX + CW - 11, pin - 36], [EX + CW - 11, pin + 26], [EX - CW + 11, pin + 26]], metal, 6, 1, true);
  glow([[EX - CW + 14, pin - 24], [EX + CW - 14, pin - 24]], metal, 3, 0.7); glow([[EX - CW + 14, pin - 14], [EX + CW - 14, pin - 14]], metal, 3, 0.7);
  dot(EX, pin, 8, metal);
  // dry spots and wear sparks (wrong way)
  if (dry > 0.02) { const pu = 0.6 + 0.4 * Math.sin(t * 9); for (const [X, Y] of [[EX - CW, 960], [EX + CW, 990], [EX, 872]]) ring(X, Y, 20 + 6 * pu, P.RED, 5, dry); }
  if (sparks > 0.02) {
    const fr = Math.floor(t * 30);
    for (let i = 0; i < 12; i++) {
      const side = i % 2 ? 1 : -1, X0 = EX + side * (CW - 4), Y0 = pin - 30 + H(i + fr * 13) * 60, L = 18 + 30 * H(i * 7 + fr), an = (H(i * 3 + fr) - 0.5) * 1.6;
      glow([[X0, Y0], [X0 - side * Math.cos(an) * L, Y0 + Math.sin(an) * L]], i % 3 ? P.ORANGE : P.WHITE, 4, sparks * (0.5 + 0.5 * H(i + fr)));
    }
  }
  x.restore();
}
function odo(km, a, col) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a;
  x.fillStyle = C(P.BG, 0.92); rr(690, 960, 240, 92, 14); x.fill();
  x.shadowColor = C(col); x.shadowBlur = 12; x.strokeStyle = C(col); x.lineWidth = 5; rr(690, 960, 240, 92, 14); x.stroke();
  x.shadowBlur = 0; x.font = FONT(48); x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = C(col); x.fillText(`${km.toFixed(1)} KM`, 810, 1008);
  x.restore();
}
function stampX(X, Y, a) {
  if (a <= 0) return;
  x.save(); x.translate(X, Y); const s = 1.6 - 0.6 * back(0, 1, a); x.scale(s, s); x.globalAlpha = cl(a * 1.3);
  x.strokeStyle = C(P.RED); x.shadowColor = C(P.RED); x.shadowBlur = 24; x.lineWidth = 26; x.lineCap = "round";
  x.beginPath(); x.moveTo(-80, -80); x.lineTo(80, 80); x.moveTo(80, -80); x.lineTo(-80, 80); x.stroke(); x.restore();
}
function check(X, Y, a) {
  if (a <= 0) return;
  x.save(); x.translate(X, Y); const s = 0.6 + 0.4 * back(0, 1, a); x.scale(s, s); x.globalAlpha = cl(a * 1.3);
  x.strokeStyle = C(P.GREEN); x.shadowColor = C(P.GREEN); x.shadowBlur = 24; x.lineWidth = 26; x.lineCap = "round"; x.lineJoin = "round";
  x.beginPath(); x.moveTo(-70, 0); x.lineTo(-20, 50); x.lineTo(80, -60); x.stroke(); x.restore();
}
// gentle push-in per line (focus x, focus y, scale)
const ZOOM = { s1: [540, 900, 1.0], s2: [400, 640, 1.07], s3: [400, 1010, 1.08], s4: [480, 1000, 1.04], s5: [540, 900, 1.0], s6: [600, 650, 1.06], s7: [540, 900, 1.0], s8: [540, 900, 1.0] };

function frame(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  const m = model(), L = [];
  const r = rpm(t), tp = temp(t), rc = reach(t), wr = wrong(t);
  const cold = wr ? 1 : 1 - sm(0.15, 0.55, tp);
  let metal = wr ? P.ICE : mix(P.ICE, P.WARM, tp / 0.76), wall = metal, oil = wr ? P.OIL : P.GREEN;
  let needle = wr ? (r > 8 ? P.RED : P.ICE) : P.GREEN, band = 0, shake = 0, dry = 0, sparks = 0, odoA = 0, km = 0;
  let tachA = 1, thermoCol = wr ? P.ICE : mix(P.ICE, P.GREEN, sm(0.5, 0.72, tp));
  const film = wr ? 0 : sm(0.82, 1, rc), gal = wr ? rc : cl(rc / 0.82), flow = wr ? 26 : 150;

  if (id === "s1") { tachA = 0.45 + 0.55 * sm(1.2, 2.2, u); }
  if (id === "s2") {
    const St = at("s2", "start", 1, 0.1), Bl = at("s2", "blip", 1, 0.4), Re = at("s2", "red", 1, 0.8);
    shake = 0.3 * sm(Bl, Re, u);
    L.push(() => tag("ENGINE STARTED", 510, TY, P.RED, sm(St - 0.1, St + 0.15, u) * (1 - sm(Bl - 0.25, Bl - 0.05, u)), 58));
    L.push(() => tag("REDLINE BLIPS", 510, TY, P.RED, sm(Bl - 0.1, Bl + 0.15, u), 66));
    void Re;
  }
  if (id === "s3") {
    const Th = at("s3", "thick", 1, 0.25), Rc = at("s3", "reached", 1, 0.45), We = at("s3", "wears", 1, 0.85), Fa = at("s3", "faster", 1, 0.9);
    shake = 0.35; dry = sm(Rc - 0.1, Rc + 0.3, u);
    sparks = sm(We - 0.2, We + 0.1, u); if (u > We - 0.2) wall = P.RED;
    L.push(() => tag("OIL STILL THICK", 510, TY, P.RED, sm(Th - 0.3, Th, u) * (1 - sm(Rc - 0.25, Rc - 0.05, u)), 58));
    L.push(() => tag("PARTS STILL DRY", 510, TY, P.RED, sm(Rc - 0.1, Rc + 0.15, u) * (1 - sm(We - 0.25, We - 0.05, u)), 58));
    L.push(() => tag("EXTRA WEAR", 510, TY, P.RED, sm(We - 0.1, We + 0.15, u), 70));
    L.push(() => stampX(EX, 975, sm(Fa - 0.05, Fa + 0.25, u)));
  }
  if (id === "s4") {
    const St = at("s4", "start", 1, 0.2), Se = at("s4", "settle", 1, 0.55);
    L.push(() => tag("START IT", 510, TY, P.GREEN, sm(St - 0.1, St + 0.15, u) * (1 - sm(Se - 0.25, Se - 0.05, u)), 70));
    L.push(() => tag("LET IT SETTLE", 510, TY, P.GREEN, sm(Se - 0.1, Se + 0.15, u), 64));
  }
  if (id === "s5") {
    const Ri = at("s5", "ride", 1, 0.1), Lo = at("s5", "low", 1, 0.4), Fi = at("s5", "first", 1, 0.65);
    band = sm(Lo - 0.2, Lo + 0.1, u); odoA = sm(Ri - 0.1, Ri + 0.2, u);
    L.push(() => tag("RIDE OFF GENTLY", 510, TY, P.GREEN, sm(Ri - 0.1, Ri + 0.15, u) * (1 - sm(Lo - 0.25, Lo - 0.05, u)), 58));
    L.push(() => tag("LOW REVS", 510, TY, P.GREEN, sm(Lo - 0.1, Lo + 0.15, u) * (1 - sm(Fi - 0.25, Fi - 0.05, u)), 70));
    L.push(() => tag("FIRST FEW KM", 510, TY, P.GREEN, sm(Fi - 0.1, Fi + 0.15, u), 66));
  }
  if (id === "s6") {
    const On = at("s6", "only", 1, 0.3), Wa = at("s6", "warm", 1, 0.85);
    band = 1 - sm(Wa - 0.2, Wa + 0.2, u); odoA = 1;
    L.push(() => tag("HIGH REVS?", 510, TY, P.GREEN, sm(0.1, 0.3, u) * (1 - sm(On - 0.25, On - 0.05, u)), 70));
    L.push(() => tag("ONLY ONCE WARM", 510, TY, P.GREEN, sm(On - 0.1, On + 0.15, u), 60));
    L.push(() => check(650, 470, sm(Wa + 0.05, Wa + 0.35, u)));
  }
  if (id === "s5" || id === "s6") km = 3 * sm(m.r5, m.rkm + 0.5, t) + 2 * sm(S.s6[0], m.rwarm + 0.6, t);
  void d;

  // camera push-in, blended over the first half second of each line
  const prev = IDS[Math.max(0, IDS.indexOf(id) - 1)], k = sm(0, 0.5, u + LEAD);
  const Z = ZOOM[id].map((v, i) => lerp(ZOOM[prev][i], v, k));
  x.setTransform(1, 0, 0, 1, 0, 0);
  bg(t, cold);
  x.setTransform(Z[2], 0, 0, Z[2], Z[0] * (1 - Z[2]), Z[1] * (1 - Z[2]));
  engine(t, { metal, wall, oil, film, gal, flow, shake, dry, sparks });
  tach(r, needle, band, tachA);
  thermo(tp, thermoCol, !wr && tp > 0.7);
  odo(km, odoA, P.GREEN);
  x.setTransform(1, 0, 0, 1, 0, 0);
  L.forEach((fn) => fn());

  if (id === "s1") {
    x.save(); const g = x.createLinearGradient(0, 230, 0, 580); g.addColorStop(0, C(P.BG, 0)); g.addColorStop(0.3, C(P.BG, 0.75)); g.addColorStop(0.8, C(P.BG, 0.75)); g.addColorStop(1, C(P.BG, 0));
    x.fillStyle = g; x.fillRect(0, 230, 1080, 350); x.restore();
    words(["NEVER REV", "A COLD ENGINE"], P.RED, 400, -0.6, 1, 150, Math.max(flash(u, at("s1", "never", 1, 0.45)), flash(u, at("s1", "rev", 1, 0.6))));
  }
  if (id === "s7") {
    x.save(); x.fillStyle = C(P.BG, 0.9); x.fillRect(0, 0, 1080, 1920); x.restore();
    words(["COLD ENGINE."], P.ORANGE, 660, 0.0, 1, 170, flash(u, at("s7", "engine", 1, 0.3)));
    words(["LOW REVS."], P.ORANGE, 900, at("s7", "low", 1, 0.55) - 0.05, 1, 170, flash(u, at("s7", "revs", 1, 0.85)));
  }
  if (id === "s8") {
    x.save(); x.fillStyle = C(P.BG, 0.95); x.fillRect(0, 0, 1080, 1920); x.restore();
    const [c1 = "DOWNLOAD", c2 = "APEX"] = BRAND.cta || [];
    words([c1], P.WHITE, 720, 0.1, 1, 130);
    words([c2], P.RED, 920, 0.25, 1, 170);
    if (BRAND.sub) tag(BRAND.sub, 510, 1110, P.GREEN, sm(0.5, 0.75, u), 50);
  }
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["cold-engine"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
