// mirror-set (Apex 82, TikTok, NEVER) - TOP-DOWN TRAFFIC MAP style: a night road seen from straight above, magenta/cyan
// map look, with the bike in the middle lane and each mirror's field of view drawn as a light cone. Top: a big oval
// MIRROR VIEW panel showing what the right mirror actually shows. s2-s3 red: both mirrors aimed at the rider's own elbows,
// the panel shows an elbow and the sky, a car rolls up right behind outside every cone, red X. s4-s6 green/violet: bike
// stopped, rider sits in position, the mirrors swing back, the panel fills with the lane behind (a sliver of arm at the
// edge), a car behind-right lights up inside the cone; then the rider turns the head and a violet cone covers the blind
// spot next to the bike, tick. Time only from hf-seek.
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
const P = { RED: [255, 77, 77], GREEN: [98, 255, 154], ORANGE: [255, 177, 59], WHITE: [244, 240, 255], CYAN: [90, 225, 255],
  MAG: [255, 90, 220], VIOLET: [170, 120, 255], ROAD: [22, 16, 38], BG: [8, 5, 18], SKY: [120, 190, 255], SKIN: [235, 170, 130] };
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
const TY = 300;
function tag(txt, X, Y, color, a, px = 56) {
  if (a <= 0) return;
  x.save(); x.font = FONT(px);
  const w = x.measureText(txt).width + 56, h = px * 1.6, s = 0.7 + 0.3 * back(0, 1, a);
  X = cl(X, 80 + w / 2, 925 - w / 2); Y = cl(Y, 300, 1360);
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

// ---------- road motion: the bike rides, stops for s4-s5, rides again in s6 ----------
let M = null;
function speed(t) {
  const st = S.s4[0], go = S.s6[0] + LEAD + 0.2;
  return 420 * (1 - sm(st - 0.5, st + 0.3, t) + sm(go, go + 0.8, t));
}
function model() {
  if (M) return M;
  M = { dt: 1 / 120, off: [0] };
  let p = 0; const end = S.s8[0] + S.s8[1] + 1;
  for (let i = 1; i * M.dt <= end; i++) { p += speed(i * M.dt) * M.dt; M.off.push(p); }
  return M;
}
function offset(t) { const m = model(); const f = cl(t / m.dt, 0, m.off.length - 1.001); const i = Math.floor(f); return lerp(m.off[i], m.off[i + 1], f - i); }

// ---------- layout ----------
const RT = 690, RB = 1400;                // road band on screen
const L1 = 330, L2 = 610, EDGE_L = 60, EDGE_R = 890;
const BX = 470, BY = 820;                   // bike centre, facing up
const ML = [BX - 82, BY - 62], MR = [BX + 82, BY - 62];
const AIM_BAD_L = Math.atan2(52, 30), AIM_BAD_R = Math.atan2(52, -30);   // into the elbows
const AIM_OK_L = Math.PI / 2 + 0.15, AIM_OK_R = Math.PI / 2 - 0.15;      // back and a little out

function road(t, wrongK) {
  x.save(); x.beginPath(); x.rect(0, RT, 1080, RB - RT); x.clip();
  x.fillStyle = C(P.ROAD); x.fillRect(EDGE_L, RT, EDGE_R - EDGE_L, RB - RT);
  // map grid outside the road
  x.strokeStyle = C(P.MAG, 0.07); x.lineWidth = 2;
  const o = offset(t);
  for (let Y = RT - 60 + (o % 60); Y < RB + 60; Y += 60) { x.beginPath(); x.moveTo(0, Y); x.lineTo(EDGE_L, Y); x.moveTo(EDGE_R, Y); x.lineTo(1080, Y); x.stroke(); }
  glow([[EDGE_L, RT], [EDGE_L, RB]], P.MAG, 6, 0.8); glow([[EDGE_R, RT], [EDGE_R, RB]], P.MAG, 6, 0.8);
  for (const LX of [L1, L2]) for (let Y = RT - 120 + (o % 120); Y < RB + 120; Y += 120) glow([[LX, Y], [LX, Y + 60]], P.WHITE, 6, 0.55);
  x.restore();
  void wrongK;
}
function cone(X, Y, ang, len, half, col, a) {
  if (a <= 0.01) return;
  x.save(); x.globalAlpha = a;
  const g = x.createRadialGradient(X, Y, 10, X, Y, len); g.addColorStop(0, C(col, 0.55)); g.addColorStop(1, C(col, 0.04));
  x.fillStyle = g; x.beginPath(); x.moveTo(X, Y); x.arc(X, Y, len, ang - half, ang + half); x.closePath(); x.fill();
  x.shadowColor = C(col); x.shadowBlur = 12; x.strokeStyle = C(col, 0.9); x.lineWidth = 4;
  x.beginPath(); x.moveTo(X + Math.cos(ang - half) * len, Y + Math.sin(ang - half) * len); x.lineTo(X, Y); x.lineTo(X + Math.cos(ang + half) * len, Y + Math.sin(ang + half) * len); x.stroke();
  x.restore();
}
function car(X, Y, col, a = 1, lit = 0) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(X, Y);
  x.fillStyle = C(P.BG, 0.95); rr(-56, -96, 112, 192, 22); x.fill();
  if (lit > 0) { x.fillStyle = C(col, 0.18 * lit); rr(-56, -96, 112, 192, 22); x.fill(); }
  x.shadowColor = C(col); x.shadowBlur = 18; x.strokeStyle = C(col); x.lineWidth = 6; rr(-56, -96, 112, 192, 22); x.stroke();
  x.lineWidth = 4; rr(-42, -62, 84, 40, 10); x.stroke(); rr(-42, 40, 84, 30, 10); x.stroke();
  x.fillStyle = C(P.WHITE, 0.9); x.beginPath(); x.arc(-34, -90, 7, 0, 7); x.arc(34, -90, 7, 0, 7); x.fill();   // headlights (car faces up)
  x.restore();
}
function bike(t, o) {
  const { aimL, aimR, mirrorCol, head, seat } = o;
  x.save();
  // tyres + body
  glow([[BX, BY - 120], [BX, BY - 84]], P.WHITE, 14, 0.9); glow([[BX, BY + 84], [BX, BY + 124]], P.WHITE, 16, 0.9);
  x.fillStyle = C(P.BG, 0.95); rr(BX - 26, BY - 90, 52, 180, 22); x.fill();
  x.shadowColor = C(P.CYAN); x.shadowBlur = 16; x.strokeStyle = C(P.CYAN); x.lineWidth = 6; rr(BX - 26, BY - 90, 52, 180, 22); x.stroke(); x.restore();
  x.save();
  // handlebar + mirror stalks + mirror heads aimed
  glow([[BX - 66, BY - 52], [BX + 66, BY - 52]], P.CYAN, 8);
  for (const [M0, aim, sx] of [[ML, aimL, -1], [MR, aimR, 1]]) {
    glow([[BX + sx * 58, BY - 52], M0], P.CYAN, 5);
    x.save(); x.translate(M0[0], M0[1]); x.rotate(aim + Math.PI / 2);
    x.fillStyle = C(P.BG); rr(-20, -7, 40, 14, 6); x.fill(); x.shadowColor = C(mirrorCol); x.shadowBlur = 14; x.strokeStyle = C(mirrorCol); x.lineWidth = 5; rr(-20, -7, 40, 14, 6); x.stroke();
    x.restore();
  }
  // rider: shoulders, arms to the grips, helmet with a visor that shows where he looks
  const RY = BY + 18 + (1 - seat) * 40, ra = 0.35 + 0.65 * seat;
  x.globalAlpha = ra;
  x.fillStyle = C(P.BG, 0.95); x.beginPath(); x.ellipse(BX, RY, 70, 30, 0, 0, 7); x.fill();
  glow([[BX - 66, RY], [BX + 66, RY]], P.MAG, 8);
  const EL = [BX - 60, RY - 30], ER = [BX + 60, RY - 30];
  glow([[BX - 62, RY - 4], EL, [BX - 62, BY - 52]], P.MAG, 7); glow([[BX + 62, RY - 4], ER, [BX + 62, BY - 52]], P.MAG, 7);
  x.fillStyle = C(P.BG); x.beginPath(); x.arc(BX, RY, 30, 0, 7); x.fill(); ring(BX, RY, 30, P.WHITE, 6);
  x.save(); x.translate(BX, RY); x.rotate(head); glow([[18, -16], [30, 0], [18, 16]], P.WHITE, 7); x.restore();
  x.restore();
  return { EL, ER, RY };
}
// ---------- the big mirror panel ----------
const IX = 510, IY = 520, IRX = 300, IRY = 128;
function panel(t, roadK, carK, carCol, armSliver, frameCol, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a;
  x.beginPath(); x.ellipse(IX, IY, IRX, IRY, 0, 0, 7); x.save(); x.clip();
  // sky view (wrong aim)
  const g = x.createLinearGradient(0, IY - IRY, 0, IY + IRY); g.addColorStop(0, C(P.SKY, 0.95)); g.addColorStop(1, C([200, 225, 255], 0.9));
  x.fillStyle = g; x.fillRect(IX - IRX, IY - IRY, 2 * IRX, 2 * IRY);
  for (let i = 0; i < 4; i++) { const cx = IX - IRX + ((H(i) * 600 + t * 30) % 700) - 50, cy = IY - 70 + H(i + 4) * 90; x.fillStyle = "rgba(255,255,255,0.85)"; x.beginPath(); x.ellipse(cx, cy, 70, 22, 0, 0, 7); x.ellipse(cx + 40, cy - 12, 44, 20, 0, 0, 7); x.fill(); }
  // elbow filling the lower half (jacket + elbow pad)
  x.fillStyle = C([40, 30, 60]); x.beginPath(); x.ellipse(IX - 60, IY + 150, 280, 130, -0.15, 0, 7); x.fill();
  x.strokeStyle = C(P.MAG, 0.8); x.lineWidth = 8; x.beginPath(); x.ellipse(IX - 60, IY + 150, 280, 130, -0.15, 0, 7); x.stroke();
  x.fillStyle = C([70, 55, 95]); x.beginPath(); x.ellipse(IX - 20, IY + 70, 90, 50, -0.2, 0, 7); x.fill();
  // road view behind (right aim) fades over it
  if (roadK > 0.01) {
    x.globalAlpha = a * roadK;
    x.fillStyle = C([30, 26, 52]); x.fillRect(IX - IRX, IY - IRY, 2 * IRX, 2 * IRY);
    const vx = IX + 40, vy = IY - 60;   // vanishing point
    x.fillStyle = C([60, 60, 90]); x.fillRect(IX - IRX, IY - IRY, 2 * IRX, vy - (IY - IRY));
    x.fillStyle = C(P.ROAD); x.beginPath(); x.moveTo(vx - 8, vy); x.lineTo(vx + 8, vy); x.lineTo(IX + IRX + 120, IY + IRY); x.lineTo(IX - IRX - 60, IY + IRY); x.closePath(); x.fill();
    const o = offset(t);
    for (const side of [-1, 1]) for (let k = 0; k < 6; k++) {
      const f = ((k / 6 + o / 1400) % 1), f2 = f + 0.06, pw = (q) => q * q;
      const lx = (q) => lerp(vx, side < 0 ? IX - 120 : IX + 260, pw(q)), ly = (q) => lerp(vy, IY + IRY, pw(q));
      glow([[lx(f), ly(f)], [lx(f2), ly(f2)]], P.WHITE, 2 + 8 * pw(f), 0.8);
    }
    if (carK > 0.01) {   // car behind, seen from the front, getting bigger
      const s = 0.5 + 0.9 * carK, cx = vx + 90 * s, cy = vy + 70 * s;
      x.save(); x.translate(cx, cy); x.scale(s, s);
      x.fillStyle = C(P.BG); rr(-60, -30, 120, 60, 14); x.fill(); x.shadowColor = C(carCol); x.shadowBlur = 16; x.strokeStyle = C(carCol); x.lineWidth = 6; rr(-60, -30, 120, 60, 14); x.stroke();
      x.fillStyle = C(P.WHITE); x.beginPath(); x.arc(-40, 8, 10, 0, 7); x.arc(40, 8, 10, 0, 7); x.fill();
      x.restore();
    }
    // a sliver of the rider's own arm on the inner edge
    if (armSliver > 0.01) { x.fillStyle = C([40, 30, 60]); x.beginPath(); x.ellipse(IX - IRX + 10, IY + 40, 70 * armSliver, 160, 0, 0, 7); x.fill(); x.strokeStyle = C(P.MAG, 0.8); x.lineWidth = 6; x.stroke(); }
  }
  x.restore();
  x.globalAlpha = a;
  x.fillStyle = C(P.BG); x.beginPath(); x.ellipse(IX, IY, IRX + 22, IRY + 22, 0, 0, 7); x.ellipse(IX, IY, IRX, IRY, 0, 0, 7); x.fill("evenodd");
  x.shadowColor = C(frameCol); x.shadowBlur = 20; x.strokeStyle = C(frameCol); x.lineWidth = 7; x.beginPath(); x.ellipse(IX, IY, IRX + 18, IRY + 18, 0, 0, 7); x.stroke();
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
const ZOOM = { s1: [540, 900, 1.0], s2: [510, 640, 1.05], s3: [470, 1000, 1.06], s4: [470, 860, 1.06], s5: [520, 700, 1.03], s6: [620, 900, 1.05], s7: [540, 900, 1.0], s8: [540, 900, 1.0] };

function frame(t) {
  const { id, u } = sceneOf(t);
  curU = u;
  const L = [];
  const wr = t < S.s4[0];
  let aimK = 0, roadK = 0, carK = 0, armS = 0, seat = 1, head = -Math.PI / 2, headCone = 0;
  let behind = { y: 1500, a: 0, col: P.RED, lit: 0 }, side = { y: 1500, a: 0, lit: 0 }, rcar = { y: 1500, a: 0, lit: 0 };
  let mirrorCol = P.RED, coneCol = P.RED, frameCol = P.RED, panelA = 1;

  if (id === "s1") { panelA = sm(1.6, 2.4, u); mirrorCol = mix(P.CYAN, P.RED, sm(2.0, 2.6, u)); coneCol = mirrorCol; frameCol = mirrorCol; }
  if (id === "s2") {
    const Mi = at("s2", "mirrors", 1, 0.1), El = at("s2", "elbows", 1, 0.55), Sk = at("s2", "sky", 1, 0.85);
    L.push(() => tag("AIMED AT ELBOWS", 510, TY, P.RED, sm(El - 0.4, El - 0.1, u) * (1 - sm(Sk - 0.25, Sk - 0.05, u)), 58));
    L.push(() => tag("AND THE SKY", 510, TY, P.RED, sm(Sk - 0.1, Sk + 0.15, u), 66));
    void Mi;
  }
  if (id === "s3") {
    const Ca = at("s3", "car", 1, 0.05), Be = at("s3", "behind", 1, 0.3), Cn = at("s3", "can't", 1, 0.6), Al = at("s3", "all", 1, 0.85);
    behind = { y: lerp(1420, 1080, sm(Ca - 0.2, Be + 0.4, u)), a: sm(Ca - 0.3, Ca, u), col: P.RED, lit: 0 };
    L.push(() => tag("CAR RIGHT BEHIND", 510, TY, P.RED, sm(Ca - 0.1, Ca + 0.15, u) * (1 - sm(Cn - 0.25, Cn - 0.05, u)), 56));
    L.push(() => tag("YOU CAN'T SEE IT", 510, TY, P.RED, sm(Cn - 0.1, Cn + 0.15, u), 58));
    L.push(() => stampX(IX, IY, sm(Al - 0.05, Al + 0.25, u)));
  }
  if (id === "s4") {
    const Si = at("s4", "sit", 1, 0.15), Ri = at("s4", "riding", 1, 0.55), Fi = at("s4", "first", 1, 0.85);
    behind = { y: 1080 + 400 * sm(0, 0.6, u), a: 1 - sm(0.1, 0.6, u), col: P.RED, lit: 0 };
    seat = lerp(0, 1, sm(Si, Ri + 0.2, u));
    mirrorCol = P.VIOLET; coneCol = P.VIOLET; frameCol = mix(P.RED, P.VIOLET, sm(0, 0.4, u));
    L.push(() => tag("STOP. SIT ON IT", 510, TY, P.GREEN, sm(Si - 0.15, Si + 0.1, u) * (1 - sm(Ri - 0.25, Ri - 0.05, u)), 58));
    L.push(() => tag("RIDING POSITION", 510, TY, P.GREEN, sm(Ri - 0.1, Ri + 0.15, u), 58));
    void Fi;
  }
  if (id === "s5") {
    const Tu = at("s5", "turn", 1, 0.02), Un = at("s5", "until", 1, 0.2), Se = at("s5", "see", 1, 0.3), La = at("s5", "lane", 1, 0.4), Sl = at("s5", "sliver", 1, 0.7), Ar = at("s5", "arm", 1, 0.9);
    aimK = sm(Tu, Se + 0.1, u); roadK = sm(Un, La, u); armS = sm(Sl - 0.15, Sl + 0.2, u);
    carK = sm(La, Sl, u); rcar = { y: lerp(1300, 1130, sm(La - 0.3, Sl, u)), a: sm(La - 0.4, La, u), lit: sm(La, La + 0.3, u) };
    mirrorCol = mix(P.VIOLET, P.GREEN, sm(Se, La, u)); coneCol = mirrorCol; frameCol = mirrorCol;
    L.push(() => tag("TURN EACH MIRROR", 510, TY, P.GREEN, sm(Tu - 0.1, Tu + 0.15, u) * (1 - sm(Se - 0.25, Se - 0.05, u)), 56));
    L.push(() => tag("SEE THE LANE BEHIND", 510, TY, P.GREEN, sm(Se - 0.1, Se + 0.15, u) * (1 - sm(Sl - 0.25, Sl - 0.05, u)), 52));
    L.push(() => tag("A SLIVER OF ARM", 510, TY, P.GREEN, sm(Sl - 0.1, Sl + 0.15, u), 58));
    void Ar;
  }
  if (id === "s6" || id === "s7" || id === "s8") {
    aimK = 1; roadK = 1; armS = 1; carK = 1; mirrorCol = P.GREEN; coneCol = P.GREEN; frameCol = P.GREEN;
    rcar = { y: 1130 + 200 * sm(0, 1.2, u), a: 1 - sm(0.3, 1.2, u), lit: 1 };
  }
  if (id === "s6") {
    const St = at("s6", "still", 1, 0.1), Tu = at("s6", "turn", 1, 0.2), He = at("s6", "head", 1, 0.35), Ch = at("s6", "change", 1, 0.7), La = at("s6", "lanes", 1, 0.85);
    side = { y: lerp(1330, 960, sm(0, Tu + 0.1, u)), a: sm(0, 0.3, u), lit: sm(He, He + 0.3, u) };
    head = lerp(-Math.PI / 2, 0.55, sm(Tu - 0.05, He + 0.1, u)); headCone = sm(Tu, He + 0.15, u);
    L.push(() => tag("TURN YOUR HEAD", 510, TY, P.VIOLET, sm(Tu - 0.15, Tu + 0.1, u) * (1 - sm(Ch - 0.25, Ch - 0.05, u)), 60));
    L.push(() => tag("BEFORE LANE CHANGE", 510, TY, P.VIOLET, sm(Ch - 0.1, Ch + 0.15, u), 54));
    L.push(() => check(780, 760, sm(La - 0.05, La + 0.25, u)));
  }
  if (id === "s7" || id === "s8") { side = { y: 960, a: 1, lit: 1 }; head = 0.55; headCone = 1; }

  const aimL = lerp(AIM_BAD_L, AIM_OK_L, aimK), aimR = lerp(AIM_BAD_R, AIM_OK_R, aimK);
  const len = lerp(105, 470, aimK), half = lerp(0.32, 0.3, aimK);

  const prev = IDS[Math.max(0, IDS.indexOf(id) - 1)], k = sm(0, 0.5, u + LEAD);
  const Z = ZOOM[id].map((v, i) => lerp(ZOOM[prev][i], v, k));
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.fillStyle = C(P.BG); x.fillRect(0, 0, 1080, 1920);
  const gg = x.createRadialGradient(540, 900, 100, 540, 900, 1100); gg.addColorStop(0, "rgba(255,90,220,0.08)"); gg.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = gg; x.fillRect(0, 0, 1080, 1920);
  x.setTransform(Z[2], 0, 0, Z[2], Z[0] * (1 - Z[2]), Z[1] * (1 - Z[2]));
  road(t, wr);
  x.save(); x.beginPath(); x.rect(0, RT, 1080, RB - RT); x.clip();
  car(BX, behind.y, behind.col, behind.a, behind.lit);
  car(750, rcar.y, P.GREEN, rcar.a, rcar.lit);
  car(750, side.y, side.lit > 0.5 ? P.VIOLET : P.WHITE, side.a, side.lit);
  cone(ML[0], ML[1], aimL, len, half, coneCol, 0.9);
  cone(MR[0], MR[1], aimR, len, half, coneCol, 0.9);
  if (headCone > 0.01) cone(BX, BY + 18, head + 0.15, 380, 0.42, P.VIOLET, 0.8 * headCone);
  x.restore();
  bike(t, { aimL, aimR, mirrorCol, head, seat });
  if (aimK < 0.5) {   // wrong aim: show the short red cones on top of the rider so the viewer sees them hit the elbows
    const ca = (1 - aimK * 2) * (id === "s1" ? sm(2.0, 2.6, u) : 1);
    cone(ML[0], ML[1], aimL, len, half, coneCol, 0.85 * ca);
    cone(MR[0], MR[1], aimR, len, half, coneCol, 0.85 * ca);
  }
  panel(t, roadK, carK, P.GREEN, armS, frameCol, panelA);
  x.setTransform(1, 0, 0, 1, 0, 0);
  L.forEach((fn) => fn());

  if (id === "s1") {
    x.save(); const g = x.createLinearGradient(0, 230, 0, 620); g.addColorStop(0, C(P.BG, 0)); g.addColorStop(0.3, C(P.BG, 0.8)); g.addColorStop(0.8, C(P.BG, 0.8)); g.addColorStop(1, C(P.BG, 0));
    x.fillStyle = g; x.fillRect(0, 230, 1080, 390); x.restore();
    words(["NEVER RIDE WITH", "BAD MIRRORS"], P.RED, 420, -0.6, 1, 150, Math.max(flash(u, at("s1", "never", 1, 0.4)), flash(u, at("s1", "wrong", 1, 0.85))));
  }
  if (id === "s7") {
    x.save(); x.fillStyle = C(P.BG, 0.9); x.fillRect(0, 0, 1080, 1920); x.restore();
    words(["SET THE MIRRORS."], P.ORANGE, 660, 0.0, 1, 150, flash(u, at("s7", "mirrors", 1, 0.2)));
    words(["THEN HEAD CHECK."], P.ORANGE, 900, at("s7", "then", 1, 0.35) - 0.05, 1, 150, flash(u, at("s7", "shoulder", 1, 0.75)));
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
window.__hf.buildReady["mirror-set"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
