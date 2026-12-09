// motogp-lean (Apex 61, TikTok, MotoGP explainer M1) - CHASE CAM + PROTRACTOR style: a generic race bike seen from
// behind on a track that curves right, a glowing lean-angle protractor around the tyre contact point. s3 force arrows
// (gravity in, corner out, they cancel), s4 a speed bar that drives the lean, s5 a tyre cross-section with the contact
// patch, s6 the street: dirty tarmac and a much smaller safe zone. Generic bike and rider only: no logos, no numbers,
// no liveries. Time only from hf-seek.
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
const D2R = Math.PI / 180;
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
function vec(X, Y, dx, dy, c, a, w = 14) {
  if (a <= 0) return;
  const L = Math.hypot(dx, dy); if (L < 2) return;
  const ux = dx / L, uy = dy / L, ex = X + dx, ey = Y + dy, hs = Math.min(40, L * 0.5);
  x.save(); x.globalAlpha = a; x.strokeStyle = c; x.fillStyle = c; x.lineWidth = w; x.lineCap = "round"; x.shadowColor = c; x.shadowBlur = 18;
  x.beginPath(); x.moveTo(X, Y); x.lineTo(ex - ux * hs * 0.6, ey - uy * hs * 0.6); x.stroke();
  x.beginPath(); x.moveTo(ex, ey); x.lineTo(ex - ux * hs - uy * hs * 0.6, ey - uy * hs + ux * hs * 0.6); x.lineTo(ex - ux * hs + uy * hs * 0.6, ey - uy * hs - ux * hs * 0.6); x.closePath(); x.fill();
  x.restore();
}

// ---------- the track (chase cam, level horizon, curving right) ----------
const HZ = 640;           // horizon
const CP = [400, 1150];   // tyre contact point on screen
function track(t, dirty) {
  const g = x.createLinearGradient(0, 0, 0, HZ);
  g.addColorStop(0, "#040817"); g.addColorStop(1, "#14183a");
  x.fillStyle = g; x.fillRect(0, 0, 1080, HZ);
  // distant grandstand glow line
  x.fillStyle = rgba(VIOLET, 0.25); x.fillRect(0, HZ - 26, 1080, 6);
  for (let i = 0; i < 26; i++) { x.fillStyle = rgba(i % 3 ? CYAN : VIOLET, 0.35); x.fillRect(i * 44 + 8, HZ - 60 + (i % 4) * 6, 22, 8); }
  x.fillStyle = "#07140f"; x.fillRect(0, HZ, 1080, 1920 - HZ);  // grass
  // road edges: z from 0 (near) to 1 (horizon), curve bends right as it recedes
  const pt = (z, side) => {
    const y = lerp(1920, HZ, Math.pow(z, 0.55));
    const half = lerp(900, 18, Math.pow(z, 0.55));
    const cx = 380 + 520 * z * z;
    return [cx + side * half, y];
  };
  x.beginPath();
  for (let i = 0; i <= 40; i++) { const p = pt(i / 40, -1); i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); }
  for (let i = 40; i >= 0; i--) { const p = pt(i / 40, 1); x.lineTo(p[0], p[1]); }
  x.closePath(); x.fillStyle = dirty ? "#22242a" : "#1a1f2c"; x.fill();
  // kerbs on the inside (right) edge, moving toward the camera
  const sp = (t * 3.2) % 1;
  for (let i = 0; i < 24; i++) {
    const z0 = (i + 1 - sp) / 24, z1 = (i + 1.5 - sp) / 24;
    if (z0 < 0 || z1 > 1) continue;
    const a0 = pt(z0, 1), a1 = pt(z1, 1), b0 = pt(z0, 0.88), b1 = pt(z1, 0.88);
    x.fillStyle = i % 2 ? "#e8edf6" : RED;
    x.beginPath(); x.moveTo(a0[0], a0[1]); x.lineTo(a1[0], a1[1]); x.lineTo(b1[0], b1[1]); x.lineTo(b0[0], b0[1]); x.closePath(); x.fill();
  }
  // edge lines
  x.lineWidth = 5; x.strokeStyle = rgba(WHITE, 0.75);
  x.beginPath(); for (let i = 0; i <= 40; i++) { const p = pt(i / 40, -1); i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); } x.stroke();
  // speed streaks on the tarmac
  x.strokeStyle = rgba(WHITE, 0.12); x.lineWidth = 3;
  for (let i = 0; i < 10; i++) {
    const z = ((i / 10) + (t * 1.7) % 0.1 * 10 / 10) % 1, p = pt(z, -0.4 + (i % 5) * 0.2), q = pt(Math.max(0, z - 0.04), -0.4 + (i % 5) * 0.2);
    x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(q[0], q[1]); x.stroke();
  }
  if (dirty) {   // dust, gravel and wet patches: deterministic scatter
    for (let i = 0; i < 90; i++) {
      const z = ((i * 0.6180339) % 1), s = ((i * 0.381966) % 1) * 1.6 - 0.8, p = pt(z * 0.8, s);
      x.fillStyle = i % 7 === 0 ? "rgba(120,140,170,0.35)" : "rgba(160,140,110,0.55)";
      const r = (i % 7 === 0 ? 26 : 5) * (1 - z * 0.8);
      x.beginPath(); x.ellipse(p[0], p[1], r * 1.6, r * 0.6, 0, 0, Math.PI * 2); x.fill();
    }
  }
}

// ---------- generic race bike + rider, rear view, pivot at the contact point ----------
// lean in radians, + = to the right. local: up = -y, inside of the corner = +x
function bike(lean, hang, spark, outline) {
  x.save(); x.translate(CP[0], CP[1]); x.rotate(lean);
  // rear tyre (round racing profile)
  x.fillStyle = "#0b0d12"; rr(-44, -170, 88, 172, 40); x.fill();
  x.strokeStyle = "#3a4255"; x.lineWidth = 4; rr(-44, -170, 88, 172, 40); x.stroke();
  // swingarm + tail + seat unit
  x.fillStyle = "#2b3346"; x.fillRect(-60, -200, 120, 26);
  x.fillStyle = "#dfe7f7"; x.beginPath(); x.moveTo(-70, -205); x.lineTo(70, -205); x.lineTo(46, -285); x.lineTo(-46, -285); x.closePath(); x.fill();
  glow(RED, 24, () => { x.fillStyle = RED; rr(-40, -232, 80, 14, 6); x.fill(); });   // tail light
  // side fairings peeking out
  x.fillStyle = "#c8d2e6"; x.beginPath(); x.moveTo(-70, -205); x.lineTo(-118, -250); x.lineTo(-106, -330); x.lineTo(-60, -290); x.closePath(); x.fill();
  x.beginPath(); x.moveTo(70, -205); x.lineTo(118, -250); x.lineTo(106, -330); x.lineTo(60, -290); x.closePath(); x.fill();
  x.fillStyle = VIOLET; x.fillRect(-6, -282, 12, 70);
  // rider: hips slide to the inside (hang), torso low over the tank, helmet ahead and inside
  const hx0 = 30 * hang;
  x.fillStyle = "#30384c"; rr(-50 + hx0, -330, 100, 70, 24); x.fill();               // hips on seat
  x.fillStyle = "#3d475f"; x.beginPath(); x.ellipse(18 * hang + 6, -390, 78, 56, 0.25 * hang, 0, Math.PI * 2); x.fill(); // back
  x.fillStyle = "#f4f7ff"; x.beginPath(); x.arc(46 * hang + 10, -440, 40, 0, Math.PI * 2); x.fill(); // helmet
  x.fillStyle = "#11141c"; x.fillRect(46 * hang - 20, -446, 60, 12);
  // inside knee + elbow reach toward the ground
  x.strokeStyle = "#3d475f"; x.lineCap = "round"; x.lineWidth = 30;
  x.beginPath(); x.moveTo(40 + hx0, -300); x.lineTo(110 + 20 * hang, -250); x.lineTo(140 + 30 * hang, -170); x.stroke();          // leg
  x.beginPath(); x.moveTo(70 * hang + 40, -400); x.lineTo(120 + 40 * hang, -330); x.lineTo(160 + 40 * hang, -290); x.stroke();  // arm, elbow out
  x.fillStyle = ORANGE; x.beginPath(); x.arc(142 + 30 * hang, -168, 14, 0, Math.PI * 2); x.fill();   // knee slider
  x.fillStyle = "#e8edf6"; x.beginPath(); x.arc(122 + 40 * hang, -330, 13, 0, Math.PI * 2); x.fill(); // elbow slider
  if (outline) glow(outline, 22, () => { x.strokeStyle = outline; x.lineWidth = 5; rr(-140, -500, 340, 510, 40); x.stroke(); });
  x.restore();
  if (spark > 0) {     // sparks where the elbow/knee meet the tarmac
    const ex = CP[0] + (122 + 40 * hang) * Math.cos(lean) + 330 * Math.sin(lean);
    const ey = Math.min(CP[1] - 6, CP[1] + (122 + 40 * hang) * Math.sin(lean) - 330 * Math.cos(lean));
    for (let i = 0; i < 14; i++) {
      const a = Math.PI + 0.3 + i * 0.13, L = 20 + ((i * 37) % 50);
      glow(ORANGE, 14, () => { x.strokeStyle = rgba(ORANGE, spark * 0.9); x.lineWidth = 4; x.beginPath(); x.moveTo(ex, ey); x.lineTo(ex + Math.cos(a) * L, ey + Math.sin(a) * L * 0.4); x.stroke(); });
    }
  }
}
// centre of mass of bike + rider in screen space
function com(lean) { const r = 300; return [CP[0] + r * Math.sin(lean), CP[1] - r * Math.cos(lean)]; }

// ---------- protractor around the contact point ----------
function protractor(lean, c, zone, zoneC, a = 1) {
  if (a <= 0) return;
  const R0 = 510;
  x.save(); x.globalAlpha = a;
  x.strokeStyle = rgba(WHITE, 0.35); x.lineWidth = 3; x.setLineDash([10, 10]);
  x.beginPath(); x.moveTo(CP[0], CP[1]); x.lineTo(CP[0], CP[1] - R0); x.stroke(); x.setLineDash([]);
  if (zone > 0) { x.strokeStyle = rgba(zoneC, 0.35); x.lineWidth = 46; x.beginPath(); x.arc(CP[0], CP[1], R0 - 30, -Math.PI / 2, -Math.PI / 2 + zone); x.stroke(); }
  x.strokeStyle = rgba(CYAN, 0.6); x.lineWidth = 4;
  x.beginPath(); x.arc(CP[0], CP[1], R0, -Math.PI / 2, 0); x.stroke();
  for (let dg = 0; dg <= 90; dg += 10) {
    const an = -Math.PI / 2 + dg * D2R, L = dg % 30 === 0 ? 34 : 18;
    x.beginPath(); x.moveTo(CP[0] + Math.cos(an) * R0, CP[1] + Math.sin(an) * R0); x.lineTo(CP[0] + Math.cos(an) * (R0 - L), CP[1] + Math.sin(an) * (R0 - L)); x.stroke();
  }
  x.font = FONT(30); x.fillStyle = rgba(CYAN, 0.85); x.textAlign = "center"; x.textBaseline = "middle";
  for (const dg of [30, 60]) { const an = -Math.PI / 2 + dg * D2R; x.fillText(dg + "°", CP[0] + Math.cos(an) * (R0 + 38), CP[1] + Math.sin(an) * (R0 + 38)); }
  if (lean > 0.02) glow(c, 20, () => { x.strokeStyle = c; x.lineWidth = 10; x.beginPath(); x.arc(CP[0], CP[1], R0, -Math.PI / 2, -Math.PI / 2 + lean); x.stroke();
    const an = -Math.PI / 2 + lean; x.fillStyle = c; x.beginPath(); x.arc(CP[0] + Math.cos(an) * R0, CP[1] + Math.sin(an) * R0, 14, 0, Math.PI * 2); x.fill(); });
  x.restore();
}
function readout(lean, c, a = 1) {
  if (a <= 0) return;
  const txt = Math.round(lean / D2R) + "°";
  x.save(); x.globalAlpha = a; x.font = FONT(96); x.textAlign = "left"; x.textBaseline = "middle";
  x.lineWidth = 14; x.strokeStyle = INK; x.strokeText(txt, 120, 560);
  glow(c, 20, () => { x.fillStyle = c; x.fillText(txt, 120, 560); });
  x.font = FONT(30); x.fillStyle = rgba(WHITE, 0.75); x.fillText("LEAN", 124, 492);
  x.restore();
}
// s4: speed bar on the left
function speedBar(k, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a;
  const X0 = 110, Y0 = 640, Hh = 460;
  x.fillStyle = "rgba(5,11,24,0.9)"; rr(X0 - 16, Y0 - 16, 92, Hh + 32, 18); x.fill();
  glow(GREEN, 18, () => { x.fillStyle = GREEN; rr(X0, Y0 + Hh * (1 - k), 60, Hh * k, 10); x.fill(); });
  x.font = FONT(30); x.fillStyle = WHITE; x.textAlign = "left"; x.fillText("SPEED", X0 - 14, Y0 + Hh + 60);
  x.restore();
}
// s5 / s6: tyre cross-section panel
function tyrePanel(kind, lean, a) {
  if (a <= 0) return;
  const cx = 510, cy = 820;
  x.save(); x.globalAlpha = a;
  x.fillStyle = "rgba(5,11,24,0.94)"; rr(130, 520, 760, 620, 30); x.fill();
  x.strokeStyle = rgba(kind === "race" ? GREEN : RED, 0.8); x.lineWidth = 5; rr(130, 520, 760, 620, 30); x.stroke();
  // ground line
  const gy = 1030;
  x.fillStyle = kind === "race" ? "#262b36" : "#2a2a2a"; x.fillRect(170, gy, 680, 60);
  if (kind !== "race") for (let i = 0; i < 26; i++) { x.fillStyle = "rgba(170,150,110,0.8)"; x.beginPath(); x.arc(185 + i * 26 + (i % 3) * 5, gy + 6 + (i % 4) * 4, 5 + (i % 3), 0, Math.PI * 2); x.fill(); }
  // tyre section: rotated around its contact point on the ground
  x.save(); x.translate(cx, gy); x.rotate(lean);
  const w = 130, h = 220;
  x.beginPath();
  if (kind === "race") { x.moveTo(-w / 2, -h); x.lineTo(-w / 2, -95); x.arc(0, -95, w / 2 + 30, Math.PI, 0, true); x.lineTo(w / 2, -h); }
  else { x.moveTo(-w / 2, -h); x.lineTo(-w / 2, -48); x.quadraticCurveTo(-w / 2, 0, -w / 4, 0); x.lineTo(w / 4, 0); x.quadraticCurveTo(w / 2, 0, w / 2, -48); x.lineTo(w / 2, -h); }
  x.closePath(); x.fillStyle = "#0b0d12"; x.fill(); x.strokeStyle = "#566078"; x.lineWidth = 6; x.stroke();
  x.fillStyle = "#8995ad"; x.fillRect(-w / 2 - 10, -h - 20, w + 20, 24);   // rim
  x.restore();
  // contact patch where the rotated profile meets the ground
  const patchW = kind === "race" ? 120 : 34;
  const px0 = cx + (kind === "race" ? 70 * Math.sin(lean) + 10 : 92 * Math.sin(lean));
  glow(kind === "race" ? GREEN : RED, 24, () => { x.fillStyle = kind === "race" ? GREEN : RED; rr(px0 - patchW / 2, gy - 6, patchW, 14, 6); x.fill(); });
  x.restore();
}

function frame(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  const L = [];
  let lean = 0, hang = 0.6, spark = 0, outline = null, pc = CYAN, zone = 0, zoneC = GREEN, showP = true, showR = true, dirty = false, panel = null;

  if (id === "s1") {
    const Le = at("s1", "lean"), Si = at("s1", "sixty");
    lean = lerp(4, 62, sm(Le - 0.2, Si + 0.6, u)) * D2R; hang = sm(Le - 0.3, Si, u);
  }
  if (id === "s2") {
    const Ti = at("s2", "tips"), Si = at("s2", "sixty"), El = at("s2", "elbow"), Ta = at("s2", "tarmac");
    lean = lerp(62, 64, sm(Ti, Si + 0.3, u)) * D2R; hang = 1; pc = RED; outline = RED;
    spark = sm(El - 0.2, El + 0.1, u);
    L.push(() => tag("PAST 60°", 510, TY, RED, sm(Si - 0.15, Si + 0.1, u) * (1 - sm(El - 0.25, El - 0.05, u))));
    L.push(() => tag("ELBOW ON TARMAC", 510, TY, RED, sm(El - 0.1, El + 0.15, u)));
    void Ta;
  }
  if (id === "s3") {
    const Gr = at("s3", "gravity"), Co = at("s3", "corner"), Ca = at("s3", "cancel");
    lean = 63 * D2R; hang = 1; pc = RED; showR = false;
    L.push(() => {
      const m = com(lean), aG = sm(Gr - 0.15, Gr + 0.2, u), aC = sm(Co - 0.15, Co + 0.2, u), aK = sm(Ca - 0.2, Ca + 0.2, u);
      vec(m[0], m[1], 0, 190 * aG, RED, aG);                                 // gravity: down, tips the bike in
      vec(m[0], m[1], -330 * aC, 0, ORANGE, aC);                             // corner: outward pull
      if (aK > 0) { x.save(); x.globalAlpha = aK; x.strokeStyle = GREEN; x.lineWidth = 10; x.setLineDash([22, 14]); x.shadowColor = GREEN; x.shadowBlur = 20;
        x.beginPath(); x.moveTo(m[0], m[1]); x.lineTo(CP[0], CP[1]); x.stroke(); x.restore(); }
      x.save(); x.fillStyle = WHITE; x.shadowColor = WHITE; x.shadowBlur = 20; x.beginPath(); x.arc(m[0], m[1], 16, 0, Math.PI * 2); x.fill(); x.restore();
    });
    L.push(() => tag("GRAVITY PULLS IN", 510, TY, RED, sm(Gr - 0.1, Gr + 0.15, u) * (1 - sm(Co - 0.25, Co - 0.05, u))));
    L.push(() => tag("CORNER PULLS OUT", 510, TY, RED, sm(Co - 0.1, Co + 0.15, u) * (1 - sm(Ca - 0.25, Ca - 0.05, u))));
    L.push(() => tag("THEY CANCEL", 510, TY, GREEN, sm(Ca - 0.1, Ca + 0.15, u)));
  }
  if (id === "s4") {
    const Fa = at("s4", "faster"), Mo = at("s4", "more"), Ba = at("s4", "balanced");
    const k = sm(Fa - 0.1, Ba + 0.2, u);
    lean = lerp(25, 62, k) * D2R; hang = lerp(0.2, 1, k); pc = GREEN;
    L.push(() => speedBar(lerp(0.3, 1, k), sm(-0.1, 0.15, u)));
    L.push(() => tag("FASTER CORNER", 510, TY, GREEN, sm(Fa - 0.1, Fa + 0.15, u) * (1 - sm(Mo - 0.25, Mo - 0.05, u))));
    L.push(() => tag("MORE LEAN", 510, TY, VIOLET, sm(Mo - 0.1, Mo + 0.15, u)));
  }
  if (id === "s5") {
    const Ro = at("s5", "round"), Ru = at("s5", "rubber");
    lean = 62 * D2R; hang = 1; pc = GREEN; showP = false; showR = false;
    panel = () => tyrePanel("race", lerp(0, 62 * D2R, sm(0.1, Ro + 0.6, u)), sm(-0.1, 0.2, u));
    L.push(() => tag("ROUND AND SOFT", 510, TY, GREEN, sm(Ro - 0.1, Ro + 0.15, u) * (1 - sm(Ru - 0.25, Ru - 0.05, u))));
    L.push(() => tag("STILL TOUCHING", 510, TY, GREEN, sm(Ru - 0.1, Ru + 0.15, u)));
  }
  if (id === "s6") {
    const St = at("s6", "street"), Di = at("s6", "dirty"), Le = at("s6", "less");
    dirty = true; pc = VIOLET; hang = 0.1;
    lean = lerp(45, 30, sm(Le - 0.4, Le + 0.3, u)) * D2R;
    zone = lerp(62, 30, sm(Di - 0.2, Le + 0.3, u)) * D2R; zoneC = GREEN; showR = false;
    L.push(() => tag("ROAD TYRES", 510, TY, VIOLET, sm(St - 0.1, St + 0.15, u) * (1 - sm(Di - 0.25, Di - 0.05, u))));
    L.push(() => tag("DIRTY TARMAC", 510, TY, VIOLET, sm(Di - 0.1, Di + 0.15, u) * (1 - sm(Le - 0.35, Le - 0.15, u))));
    L.push(() => tag("FAR LESS GRIP", 510, TY, GREEN, sm(Le - 0.25, Le, u)));
  }
  if (id === "s7" || id === "s8") { dirty = true; lean = 25 * D2R; hang = 0.1; zone = 30 * D2R; pc = GREEN; showR = false; }

  track(t, dirty);
  if (showP) protractor(lean, pc, zone, zoneC);
  bike(lean, hang, spark, outline);
  if (showR) readout(lean, pc);
  if (panel) panel();
  L.forEach((f) => f());

  if (id === "s1") words(["HOW DO THEY", "LEAN SO FAR?"], RED, 400, -0.6, 1, 150, Math.max(flash(u, at("s1", "lean")), flash(u, at("s1", "sixty"))));
  if (id === "s7") {
    x.save(); x.fillStyle = "rgba(5,11,24,0.8)"; x.fillRect(0, 0, 1080, 1920); x.restore();
    words(["LEAN IS PHYSICS,", "NOT BRAVERY."], ORANGE, 640, 0.0, 1, 140, flash(u, at("s7", "physics")));
    words(["KEEP PLENTY", "IN RESERVE."], ORANGE, 990, at("s7", "keep") - 0.05, 1, 140, flash(u, at("s7", "reserve")));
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
window.__hf.buildReady["motogp-lean"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
