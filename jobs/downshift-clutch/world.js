// downshift-clutch (Apex 73, TikTok, NEVER) - DASHBOARD style: a big analogue rev counter with a gear digit, a clutch
// lever gauge, and below it a side view of the rear wheel on the road. s2-s3 red: gear clicks down, lever snaps out,
// needle slams into the red, the rear wheel hops and skids, red X. s4-s6 green: lever eases out, needle rises smoothly,
// a throttle blip matches the revs, gears step down one at a time with the speed. Time only from hf-seek.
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
const RED = "#ff3341", GREEN = "#28e07f", VIOLET = "#9b7cff", ORANGE = "#ff9a1f", WHITE = "#ffffff", BG = "#0d0d10", STEEL = "#2a2d35";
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
      x.lineWidth = Math.max(12, px * 0.16); x.strokeStyle = "#000"; x.strokeText(p, 0, 0);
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
  x.fillStyle = color; rr(-w / 2, -h / 2, w, h, 14); x.fill();
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#000"; x.fillText(txt, 0, 3);
  x.restore();
}

// ---------- dash ----------
const GX = 360, GY = 700, GR = 190;   // round 2: wheel sat under the caption pill; dash moved up, wheel band at y 950-1210
const ang = (r) => Math.PI * 0.75 + cl(r, 0, 1.05) * Math.PI * 1.5;
function gauge(rev, gear, col, speed, shake) {
  x.save(); x.translate(GX, GY);
  // bezel
  const g = x.createRadialGradient(0, -60, 20, 0, 0, GR + 30); g.addColorStop(0, "#22252d"); g.addColorStop(1, "#08080a");
  x.fillStyle = g; x.beginPath(); x.arc(0, 0, GR + 26, 0, Math.PI * 2); x.fill();
  x.strokeStyle = "#5a5f6b"; x.lineWidth = 10; x.stroke();
  // red zone
  x.strokeStyle = RED; x.lineWidth = 26; x.beginPath(); x.arc(0, 0, GR - 20, ang(0.82), ang(1.0)); x.stroke();
  // ticks + numbers
  x.textAlign = "center"; x.textBaseline = "middle"; x.font = FONT(34);
  for (let i = 0; i <= 10; i++) {
    const a = ang(i / 10), r1 = GR - 4, r2 = i % 2 ? GR - 34 : GR - 50;
    x.strokeStyle = i >= 8 ? RED : WHITE; x.lineWidth = i % 2 ? 4 : 8;
    x.beginPath(); x.moveTo(Math.cos(a) * r1, Math.sin(a) * r1); x.lineTo(Math.cos(a) * r2, Math.sin(a) * r2); x.stroke();
    if (i % 2 === 0) { x.fillStyle = i >= 8 ? RED : rgba(WHITE, 0.85); x.fillText(String(i), Math.cos(a) * (GR - 86), Math.sin(a) * (GR - 86)); }
  }
  x.font = FONT(22); x.fillStyle = rgba(WHITE, 0.5); x.fillText("x1000 RPM", 0, 120);
  // needle (starts outside the gear display so it never crosses the digit)
  const a = ang(rev) + shake * 0.06 * Math.sin(curU * 70);
  x.shadowColor = rev > 0.82 ? RED : ORANGE; x.shadowBlur = 25;
  x.strokeStyle = rev > 0.82 ? RED : ORANGE; x.lineWidth = 12; x.lineCap = "round";
  x.beginPath(); x.moveTo(Math.cos(a) * 92, Math.sin(a) * 92); x.lineTo(Math.cos(a) * (GR - 30), Math.sin(a) * (GR - 30)); x.stroke();
  x.shadowBlur = 0;
  // gear digit on top
  x.fillStyle = "#000"; rr(-58, -78, 116, 128, 16); x.fill(); x.strokeStyle = col; x.lineWidth = 5; rr(-58, -78, 116, 128, 16); x.stroke();
  x.font = FONT(110); x.fillStyle = col; x.fillText(String(gear), 0, -10);
  x.font = FONT(30); x.fillStyle = rgba(WHITE, 0.9); x.fillText(`${Math.round(speed)} km/h`, 0, GR + 48);   // round 3: under the dial, clear of 0/10
  x.restore();
}
function lever(out, col, label) {   // out 0 = pulled in, 1 = fully out
  const X = 800, Y = 530;
  x.save(); x.translate(X, Y);
  x.fillStyle = STEEL; rr(-80, -40, 160, 400, 20); x.fill();
  x.font = FONT(24); x.fillStyle = rgba(WHITE, 0.7); x.textAlign = "center"; x.fillText("CLUTCH", 0, -12);
  x.fillStyle = "#111"; rr(-16, 10, 32, 300, 14); x.fill();
  const h = 300 * out;
  x.fillStyle = col; x.shadowColor = col; x.shadowBlur = 20; rr(-16, 310 - h, 32, Math.max(6, h), 14); x.fill(); x.shadowBlur = 0;
  x.font = FONT(22); x.fillStyle = col; x.fillText(label, 0, 345);
  x.restore();
}
const RY = 1215, WX = 380, WR = 80;
function road(t, scroll) {
  x.fillStyle = "#16171c"; x.fillRect(0, RY, 1080, 140);
  x.strokeStyle = rgba(WHITE, 0.55); x.lineWidth = 8; x.setLineDash([60, 50]); x.lineDashOffset = scroll;
  x.beginPath(); x.moveTo(0, RY + 70); x.lineTo(1080, RY + 70); x.stroke(); x.setLineDash([]);
  x.strokeStyle = "#3a3d46"; x.lineWidth = 4; x.beginPath(); x.moveTo(0, RY); x.lineTo(1080, RY); x.stroke();
  void t;
}
function wheel(spin, hop, slide, col, skid) {
  if (skid > 0) {
    x.save(); x.globalAlpha = 0.85; x.fillStyle = "#000"; x.fillRect(WX - 40 - 380 * skid, RY + 2, 380 * skid, 14);
    x.fillStyle = rgba(WHITE, 0.25);
    for (let i = 0; i < 6; i++) { const r = 20 + i * 14 * skid; x.beginPath(); x.arc(WX - 70 - i * 60 * skid, RY - 20 - i * 10, r, 0, Math.PI * 2); x.fill(); }
    x.restore();
  }
  const Y = RY - WR - hop, X = WX + slide;
  // swingarm + tail
  x.strokeStyle = "#8a8f9c"; x.lineWidth = 18; x.lineCap = "round"; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + 260, Y - 70); x.stroke();
  x.fillStyle = col; x.beginPath(); x.moveTo(X - 70, Y - 150); x.lineTo(X + 300, Y - 190); x.lineTo(X + 330, Y - 110); x.lineTo(X + 40, Y - 100); x.closePath(); x.fill();
  x.strokeStyle = "#000"; x.lineWidth = 5; x.stroke();
  x.fillStyle = RED; rr(X - 86, Y - 150, 26, 20, 6); x.fill();   // tail light
  // tyre
  x.fillStyle = "#0a0a0a"; x.beginPath(); x.arc(X, Y, WR, 0, Math.PI * 2); x.fill();
  x.strokeStyle = "#2e2f35"; x.lineWidth = 6; x.stroke();
  x.fillStyle = "#555a66"; x.beginPath(); x.arc(X, Y, WR - 28, 0, Math.PI * 2); x.fill();
  x.strokeStyle = "#16171c"; x.lineWidth = 10;
  for (let i = 0; i < 5; i++) { const a = spin + i * Math.PI * 0.4; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.cos(a) * (WR - 30), Y + Math.sin(a) * (WR - 30)); x.stroke(); }
  x.fillStyle = "#999"; x.beginPath(); x.arc(X, Y, 14, 0, Math.PI * 2); x.fill();
}
function stampX(X, Y, a) {
  if (a <= 0) return;
  x.save(); x.translate(X, Y); const s = 1.6 - 0.6 * back(0, 1, a); x.scale(s, s); x.globalAlpha = cl(a * 1.3);
  x.strokeStyle = RED; x.lineWidth = 26; x.lineCap = "round";
  x.beginPath(); x.moveTo(-80, -80); x.lineTo(80, 80); x.moveTo(80, -80); x.lineTo(-80, 80); x.stroke(); x.restore();
}
function check(X, Y, a) {
  if (a <= 0) return;
  x.save(); x.translate(X, Y); const s = 0.6 + 0.4 * back(0, 1, a); x.scale(s, s); x.globalAlpha = cl(a * 1.3);
  x.strokeStyle = GREEN; x.lineWidth = 26; x.lineCap = "round"; x.lineJoin = "round";
  x.beginPath(); x.moveTo(-70, 0); x.lineTo(-20, 50); x.lineTo(80, -60); x.stroke(); x.restore();
}

function frame(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  let rev = 0.45, gear = 4, col = RED, speed = 80, shake = 0, out = 1, lab = "OUT", hop = 0, slide = 0, skid = 0;
  const L = [];

  if (id === "s1") { speed = lerp(80, 72, cl(u / d)); }
  if (id === "s2") {
    const Cl = at("s2", "click", 1, 0.2), Sn = at("s2", "snap", 1, 0.85), Le = at("s2", "lever", 1, 0.65);
    speed = 72; out = 1 - sm(Cl - 0.5, Cl - 0.2, u) + sm(Sn - 0.05, Sn + 0.03, u); lab = u > Cl - 0.2 && u < Sn ? "IN" : "OUT";
    gear = u > Cl ? 3 : 4; rev = lerp(0.45, 0.97, sm(Sn - 0.02, Sn + 0.08, u)); shake = sm(Sn, Sn + 0.1, u);
    L.push(() => tag("4 > 3 AT SPEED", 510, TY, RED, sm(Cl - 0.1, Cl + 0.15, u) * (1 - sm(Le - 0.25, Le - 0.05, u)), 58));
    L.push(() => tag("LEVER SNAPS OUT", 510, TY, RED, sm(Le - 0.1, Le + 0.15, u), 58));
  }
  if (id === "s3") {
    const Ya = at("s3", "yanks", 1, 0.25), Ho = at("s3", "hops", 1, 0.7), Sl = at("s3", "slides", 1, 0.85);
    gear = 3; speed = 72 - 10 * sm(0, d, u); rev = 0.95; shake = 1; out = 1;
    const k = sm(Ya - 0.1, Ya + 0.2, u);
    hop = Math.abs(Math.sin(u * 22)) * 34 * k * (1 - sm(d - 0.3, d, u)); slide = 30 * Math.sin(u * 9) * sm(Sl - 0.2, Sl, u); skid = sm(Ya, d, u);
    L.push(() => tag("ENGINE YANKS THE WHEEL", 510, TY, RED, sm(Ya - 0.1, Ya + 0.15, u) * (1 - sm(Ho - 0.25, Ho - 0.05, u)), 48));
    L.push(() => tag("HOPS + SLIDES", 510, TY, RED, sm(Ho - 0.1, Ho + 0.15, u), 62));
    L.push(() => stampX(WX + 40, 1010, sm(Sl, Sl + 0.3, u)));
  }
  if (id === "s4" || id === "s5" || id === "s6") col = GREEN;
  if (id === "s4") {
    const Cl = at("s4", "clutch", 1, 0.3), Smo = at("s4", "smoothly", 1, 0.6);
    gear = u > Cl ? 3 : 4; speed = 72; out = u < Cl - 0.2 ? 1 - sm(Cl - 0.6, Cl - 0.2, u) : sm(Smo - 0.3, d, u);
    lab = out > 0.95 ? "OUT" : "EASING OUT"; rev = lerp(0.45, 0.62, sm(Smo - 0.3, d, u));
    L.push(() => tag("EASE THE CLUTCH OUT", 510, TY, GREEN, sm(Smo - 0.4, Smo - 0.1, u), 52));
  }
  if (id === "s5") {
    const Bl = at("s5", "blip", 1, 0.35), Ma = at("s5", "match", 1, 0.7);
    gear = 3; speed = 66; out = 1;
    rev = 0.62 + 0.14 * Math.exp(-Math.pow((u - Bl - 0.1) / 0.18, 2)) * (u > Bl - 0.3 ? 1 : 0);
    L.push(() => tag("THROTTLE BLIP", 510, TY, VIOLET, sm(Bl - 0.1, Bl + 0.15, u) * (1 - sm(Ma - 0.25, Ma - 0.05, u)), 60));
    L.push(() => tag("REVS MATCHED", 510, TY, GREEN, sm(Ma - 0.1, Ma + 0.15, u), 62));
  }
  if (id === "s6") {
    const On = at("s6", "one", 1, 0.1), Sp = at("s6", "speed", 1, 0.6);
    const k = sm(On, d - 0.3, u); speed = lerp(66, 40, k); gear = k < 0.5 ? 3 : 2; out = 1;
    rev = 0.6 + 0.05 * Math.sin(k * Math.PI * 2);
    L.push(() => tag("ONE GEAR AT A TIME", 510, TY, GREEN, sm(On - 0.1, On + 0.15, u) * (1 - sm(Sp - 0.25, Sp - 0.05, u)), 54));
    L.push(() => tag("MATCH THE SPEED", 510, TY, GREEN, sm(Sp - 0.1, Sp + 0.15, u), 58));
    L.push(() => check(WX + 40, 1010, sm(d - 0.7, d - 0.3, u)));
  }
  if (id === "s7" || id === "s8") { col = GREEN; gear = 2; speed = 40; rev = 0.6; }

  x.fillStyle = BG; x.fillRect(0, 0, 1080, 1920);
  const vg = x.createLinearGradient(0, 440, 0, 1520); vg.addColorStop(0, "#15161c"); vg.addColorStop(1, "#0b0b0e");
  x.fillStyle = vg; x.fillRect(0, 440, 1080, 940);
  gauge(rev, gear, col, speed, shake);
  lever(out, col, lab);
  road(t, -t * speed * 6);
  wheel(t * speed * 0.25, hop, slide, col, skid);
  L.forEach((f) => f());

  if (id === "s1") words(["NEVER DUMP THE", "CLUTCH"], RED, 335, -0.6, 1, 160, Math.max(flash(u, at("s1", "never", 1, 0.4)), flash(u, at("s1", "dump", 1, 0.75))));
  if (id === "s7") {
    x.save(); x.fillStyle = rgba(BG, 0.9); x.fillRect(0, 0, 1080, 1920); x.restore();
    words(["DOWN A GEAR?"], ORANGE, 660, 0.0, 1, 150, flash(u, at("s7", "gear", 1, 0.3)));
    words(["EASE IT OUT."], ORANGE, 900, at("s7", "ease", 1, 0.55) - 0.05, 1, 160, flash(u, at("s7", "out", 1, 0.8)));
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
window.__hf.buildReady["downshift-clutch"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
