// locked-elbows (Apex 36, TikTok) - HOLOGRAM WIREFRAME style: a rider and bike projected as a cyan hologram in side view
// over a projector disc, joints as glowing nodes, scanlines and flicker. Wrong: arms straight, grip tight (red joints), a
// bump travels up the fork, through the bars and straight arms into the body, the bike wobbles. Right: the rider leans in,
// elbows bend (green), knees glow on the tank, hands go light; the next bump stops at the bent elbows and the bike runs
// straight. Time only from hf-seek.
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
const RED = "#ff4d5e", GREEN = "#3dffa0", VIOLET = "#a98bff", ORANGE = "#ffa733", WHITE = "#f2f6ff", INK = "#04121a", CYAN = "#5ff3ff";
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

// ---------- hologram stage ----------
const GY = 1110, SC = 1.45, TY = 1196, SPEED = 520;
function stage(dist, t, bumps) {
  x.fillStyle = "#01070c"; x.fillRect(0, 0, 1080, 1920);
  const vg = x.createRadialGradient(540, 900, 100, 540, 900, 900); vg.addColorStop(0, "rgba(40,200,230,0.16)"); vg.addColorStop(1, "rgba(0,0,0,0)");
  x.fillStyle = vg; x.fillRect(0, 0, 1080, 1920);
  // projector disc and light cone
  const cg = x.createLinearGradient(0, GY + 40, 0, 520); cg.addColorStop(0, "rgba(95,243,255,0.16)"); cg.addColorStop(1, "rgba(95,243,255,0)");
  x.fillStyle = cg; x.beginPath(); x.moveTo(250, GY + 60); x.lineTo(830, GY + 60); x.lineTo(1000, 520); x.lineTo(80, 520); x.closePath(); x.fill();
  glow(CYAN, 30, () => { x.strokeStyle = rgba(CYAN, 0.8); x.lineWidth = 6; x.beginPath(); x.ellipse(540, GY + 70, 300, 40, 0, 0, Math.PI * 2); x.stroke(); });
  x.strokeStyle = rgba(CYAN, 0.3); x.lineWidth = 3; x.beginPath(); x.ellipse(540, GY + 70, 220, 28, 0, 0, Math.PI * 2); x.stroke();
  // ground line with moving ticks and bumps
  glow(CYAN, 14, () => {
    x.strokeStyle = rgba(CYAN, 0.75); x.lineWidth = 5; x.beginPath(); x.moveTo(60, GY);
    for (let X = 60; X <= 1020; X += 6) {
      let y = GY; for (const b of bumps) { const dx = X - b; if (Math.abs(dx) < 50) y -= 22 * (0.5 + 0.5 * Math.cos((dx / 50) * Math.PI)); }
      x.lineTo(X, y);
    }
    x.stroke();
  });
  x.strokeStyle = rgba(CYAN, 0.3); x.lineWidth = 3;
  for (let X = 60 - (dist % 80); X < 1020; X += 80) { if (X < 60) continue; x.beginPath(); x.moveTo(X, GY + 12); x.lineTo(X - 20, GY + 30); x.stroke(); }
  for (const b of bumps) if (b > 60 && b < 1020) tag("BUMP", b, GY + 100, ORANGE, 0.0);
}
function scan(t) {
  x.fillStyle = "rgba(0,0,0,0.18)"; for (let y = 0; y < 1920; y += 6) x.fillRect(0, y, 1080, 2);
  const sy = (t * 420) % 2200 - 140;
  const g = x.createLinearGradient(0, sy - 60, 0, sy); g.addColorStop(0, "rgba(95,243,255,0)"); g.addColorStop(1, "rgba(95,243,255,0.12)");
  x.fillStyle = g; x.fillRect(0, sy - 60, 1080, 60);
}

// ---------- rider + bike (local units, ground y=0, forward = right) ----------
const RW = [-170, -72], FW = [178, -72], WR = 72, G0 = [100, -258], H0 = [-70, -205];
const SH_STRAIGHT = [-5, -350], SH_BENT = [10, -340], UA = 70, FA = 70;
function elbowOf(sh, g) {
  const dx = g[0] - sh[0], dy = g[1] - sh[1], d = Math.min(UA + FA - 0.01, Math.hypot(dx, dy));
  const m = [sh[0] + dx / 2, sh[1] + dy / 2], h = Math.sqrt(Math.max(0, UA * UA - (d / 2) * (d / 2)));
  const nx = -dy / Math.hypot(dx, dy), ny = dx / Math.hypot(dx, dy);   // perpendicular, pointing down/back
  return [m[0] + nx * h, m[1] + ny * h];
}
function wheel(c, cx, cy, rot) {
  x.strokeStyle = c; x.lineWidth = 7; x.beginPath(); x.arc(cx, cy, WR, 0, Math.PI * 2); x.stroke();
  x.lineWidth = 3; x.beginPath(); x.arc(cx, cy, WR - 16, 0, Math.PI * 2); x.stroke();
  for (let k = 0; k < 6; k++) { const a = rot + (k * Math.PI) / 3; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * (WR - 16), cy + Math.sin(a) * (WR - 16)); x.stroke(); }
}
function node(p, c, r, k) { glow(c, 16 + 24 * k, () => { x.fillStyle = c; x.beginPath(); x.arc(p[0], p[1], r + 4 * k, 0, Math.PI * 2); x.fill(); }); if (k > 0.05) { x.strokeStyle = rgba(c, 0.6 * k); x.lineWidth = 3; x.beginPath(); x.arc(p[0], p[1], r + 10 + 14 * k, 0, Math.PI * 2); x.stroke(); } }
// o: {bend 0..1, fLift, rLift, wob, rot, armC, jointC, jointK, gripK (tight rings), kneeK, hold (hand lightness), body (torso jolt dy)}
function rig(o) {
  x.save(); x.translate(CX, GY); x.scale(SC, SC);
  const pv = [0, 0]; x.rotate(o.wob || 0);
  const fl = o.fLift || 0, rl = o.rLift || 0, pitch = Math.atan2(rl - fl, FW[0] - RW[0]);
  x.translate(0, -(fl + rl) / 2); x.rotate(pitch);
  const c = CYAN; x.lineCap = "round"; x.lineJoin = "round";
  x.globalAlpha = 0.92 + 0.08 * Math.sin(curU * 31);
  glow(c, 18, () => {
    wheel(c, RW[0], RW[1], o.rot); wheel(c, FW[0], FW[1], o.rot);
    x.strokeStyle = c; x.lineWidth = 7;
    x.beginPath(); x.moveTo(RW[0], RW[1]); x.lineTo(-40, -112); x.stroke();
    x.beginPath(); x.moveTo(-10, -118); x.lineTo(118, -212); x.stroke();
    x.beginPath(); x.moveTo(118, -212); x.lineTo(FW[0], FW[1]); x.stroke();
    x.beginPath(); x.moveTo(-150, -180); x.lineTo(-20, -190); x.stroke();
    x.beginPath(); x.moveTo(-25, -195); x.quadraticCurveTo(40, -250, 112, -215); x.lineTo(-25, -170); x.closePath(); x.stroke();
    x.beginPath(); x.moveTo(112, -232); x.lineTo(G0[0], G0[1]); x.stroke();
    x.beginPath(); x.moveTo(-15, -92); x.lineTo(-215, -118); x.stroke();
    x.beginPath(); x.moveTo(-150, -180); x.lineTo(-210, -160); x.stroke();
    rr(-62, -160, 112, 76, 14); x.stroke();
  });
  // tank grip zone (knees)
  if (o.kneeK > 0) { x.fillStyle = rgba(GREEN, 0.3 * o.kneeK); x.beginPath(); x.ellipse(28, -200, 52, 24, -0.4, 0, Math.PI * 2); x.fill(); }
  // rider
  const sh0 = [lerp(SH_STRAIGHT[0], SH_BENT[0], o.bend), lerp(SH_STRAIGHT[1], SH_BENT[1], o.bend) + (o.body || 0)];
  const sh = sh0, el = elbowOf(sh, G0), hip = H0, knee = [30, -182], foot = [-5, -100];
  const head = [sh[0] + 28 + 10 * o.bend, sh[1] - 52 + 6 * o.bend];
  glow(c, 16, () => { x.strokeStyle = c; x.lineWidth = 10;
    x.beginPath(); x.moveTo(hip[0], hip[1]); x.lineTo(sh[0], sh[1]); x.stroke();
    x.beginPath(); x.moveTo(hip[0], hip[1]); x.lineTo(knee[0], knee[1]); x.lineTo(foot[0], foot[1]); x.stroke();
    x.lineWidth = 7; x.beginPath(); x.arc(head[0], head[1], 34, 0, Math.PI * 2); x.stroke();
    x.beginPath(); x.moveTo(head[0] + 10, head[1] - 4); x.lineTo(head[0] + 36, head[1] - 4); x.stroke(); });
  glow(o.armC, 20, () => { x.strokeStyle = o.armC; x.lineWidth = 10; x.beginPath(); x.moveTo(sh[0], sh[1]); x.lineTo(el[0], el[1]); x.lineTo(G0[0], G0[1]); x.stroke(); });
  node(sh, o.jointC, 7, 0); node(el, o.jointC, 9, o.jointK || 0); node(hip, c, 7, 0); node(knee, o.kneeK > 0.1 ? GREEN : c, 8, o.kneeK || 0);
  node(G0, o.gripC || o.jointC, 8, o.gripK || 0);
  if (o.gripK > 0.05) { x.strokeStyle = rgba(o.gripC || RED, o.gripK); x.lineWidth = 4; for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(G0[0], G0[1], 16 + i * 8 - 6 * Math.sin(curU * 12), 0, Math.PI * 2); x.stroke(); } }
  // jolt pulse travelling along the path
  if (o.pulse != null && o.pulse >= 0 && o.pulse <= 1) {
    const path = o.absorb ? [[FW[0], 0], [118, -212], G0, el] : [[FW[0], 0], [118, -212], G0, el, sh, head];
    const segs = []; let tot = 0; for (let i = 1; i < path.length; i++) { const l = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); segs.push(l); tot += l; }
    let d = o.pulse * tot, i = 0; while (i < segs.length - 1 && d > segs[i]) { d -= segs[i]; i++; }
    const k = cl(d / segs[i]), p = [lerp(path[i][0], path[i + 1][0], k), lerp(path[i][1], path[i + 1][1], k)];
    const pc = o.absorb ? ORANGE : RED;
    glow(pc, 40, () => { x.fillStyle = pc; x.beginPath(); x.arc(p[0], p[1], 15, 0, Math.PI * 2); x.fill(); });
  }
  const M = x.getTransform();
  x.restore();
  const toS = (p) => [M.a * p[0] + M.c * p[1] + M.e, M.b * p[0] + M.d * p[1] + M.f];
  return { el: toS(el), grip: toS(G0), knee: toS(knee), fw: toS(FW), head: toS(head) };
}
function zig(X, Y, k, t) {
  if (k <= 0) return;
  x.save(); x.strokeStyle = rgba(RED, k); x.lineWidth = 6; x.lineJoin = "round";
  for (const s of [-1, 1]) { x.beginPath(); for (let i = 0; i <= 6; i++) { const yy = Y - 60 + i * 20; x.lineTo(X + s * (110 + (i % 2 ? 18 : -18) + 6 * Math.sin(t * 40)), yy); } x.stroke(); }
  x.restore();
}
// bump profile under a wheel at screen x wx: bump b (screen x)
const liftAt = (wx, bumps) => bumps.reduce((s, b) => { const dx = wx - b; return s + (Math.abs(dx) < 50 ? 22 * (0.5 + 0.5 * Math.cos((dx / 50) * Math.PI)) : 0); }, 0) / SC;

function frame(t) {
  const { id, u } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  const dist = SPEED * t;
  const right = ["s4", "s5", "s6", "s7", "s8"].includes(id);
  const o = { bend: right ? 1 : 0, rot: dist / (WR * SC), armC: right ? GREEN : CYAN, jointC: right ? GREEN : CYAN, jointK: 0, gripK: 0, kneeK: 0, wob: 0 };
  let bumps = [], wob = 0;
  const L = [];
  const fwX = CX + FW[0] * SC, rwX = CX + RW[0] * SC;
  const bumpAt = (T) => fwX + (T - u) * SPEED;   // screen x of a bump that reaches the front wheel at u=T

  if (id === "s1") {
    const Lo = at("s1", "locked"), St = at("s1", "stiff");
    o.armC = mix("#5ff3ff", RED, sm(St - 0.1, St + 0.2, u)); o.jointC = RED; o.jointK = flash(u, Lo) + 0.5 * sm(Lo, Lo + 0.2, u);
    L.push((r) => tag("ELBOWS LOCKED", r.el[0], TY, RED, sm(Lo - 0.1, Lo + 0.2, u)));
  }
  if (id === "s2") {
    const Ho = at("s2", "hold"), Ti = at("s2", "tight"), Sr = at("s2", "straight");
    o.armC = RED; o.jointC = RED; o.gripC = RED; o.gripK = sm(Ho, Ti + 0.1, u); o.jointK = flash(u, Sr) + 0.4;
    L.push(() => tag("TIGHT GRIP", CX, TY, RED, sm(Ti - 0.1, Ti + 0.15, u) * (1 - sm(Sr - 0.2, Sr, u))));
    L.push(() => tag("STRAIGHT ARMS", CX, TY, RED, sm(Sr - 0.05, Sr + 0.2, u)));
  }
  if (id === "s3") {
    const Bu = at("s3", "bump"), Ba = at("s3", "bars"), Wo = at("s3", "wobbles");
    o.armC = RED; o.jointC = RED; o.gripC = RED; o.gripK = 0.6; o.jointK = 0.4;
    const T = Bu + 0.15; bumps = [bumpAt(T), bumpAt(T + 1.9)];
    o.fLift = liftAt(fwX, bumps); o.rLift = liftAt(rwX, bumps);
    o.pulse = (u - T) / 0.7; o.body = -10 * flash(u, T + 0.6);
    wob = sm(Wo - 0.2, Wo + 0.1, u) * 0.035 * Math.sin(u * 26);
    L.push(() => tag("BUMP INTO THE BARS", CX, TY, RED, sm(Ba - 0.2, Ba + 0.1, u) * (1 - sm(Wo - 0.3, Wo - 0.1, u))));
    L.push((r) => zig(r.fw[0], r.fw[1] - 120, sm(Wo - 0.2, Wo + 0.1, u), t));
    L.push(() => tag("BIKE WOBBLES", CX, TY, RED, sm(Wo - 0.1, Wo + 0.15, u)));
    L.push(() => stamp("x", 810, 640, back(Wo + 0.2, Wo + 0.5, u) * 0.75, RED));
  }
  if (id === "s4") {
    const Ke = at("s4", "keep"), Be = at("s4", "bent"), Lo = at("s4", "loose");
    o.bend = sm(Ke, Be + 0.2, u); o.armC = mix("#5ff3ff", GREEN, o.bend); o.jointC = GREEN; o.jointK = flash(u, Be + 0.1) + 0.3 * o.bend;
    L.push((r) => tag("ELBOWS BENT", r.el[0], TY, GREEN, sm(Be - 0.1, Be + 0.15, u) * (1 - sm(Lo - 0.2, Lo, u))));
    L.push(() => tag("AND LOOSE", CX, TY, GREEN, sm(Lo - 0.05, Lo + 0.2, u)));
  }
  if (id === "s5") {
    const Kn = at("s5", "knees"), Ta = at("s5", "tank"), No = at("s5", "not"), Ha = at("s5", "hands");
    o.kneeK = sm(Kn - 0.1, Kn + 0.2, u) * (0.75 + 0.25 * Math.sin(u * 8));
    o.gripC = VIOLET; o.gripK = 0;
    L.push(() => tag("KNEES ON THE TANK", CX, TY, GREEN, sm(Kn - 0.1, Kn + 0.2, u) * (1 - sm(No - 0.2, No, u))));
    L.push(() => tag("LIGHT HANDS", CX, TY, VIOLET, sm(Ha - 0.2, Ha + 0.1, u)));
    L.push((r) => { const a = sm(No - 0.1, No + 0.2, u); if (a > 0) { x.save(); x.globalAlpha = a; x.setLineDash([10, 8]); x.strokeStyle = VIOLET; x.lineWidth = 5; x.beginPath(); x.arc(r.grip[0], r.grip[1], 44, 0, Math.PI * 2); x.stroke(); x.restore(); } });
  }
  if (id === "s6") {
    const Li = at("s6", "light"), St = at("s6", "steer"), Bu = at("s6", "bumps");
    o.kneeK = 0.8;
    const T = Li + 0.05; bumps = [bumpAt(T), bumpAt(Bu)];
    o.fLift = liftAt(fwX, bumps); o.rLift = liftAt(rwX, bumps);
    o.pulse = (u - T) / 0.5; o.absorb = true;
    o.bend = 1; o.jointK = flash(u, T + 0.45) + flash(u, Bu + 0.45);
    L.push((r) => tag("ABSORBED", r.el[0], TY, GREEN, sm(T + 0.35, T + 0.55, u) * (1 - sm(St - 0.3, St - 0.1, u))));
    L.push(() => tag("BIKE STEERS ITSELF", CX, TY, GREEN, sm(St - 0.1, St + 0.15, u)));
    L.push(() => stamp("v", 810, 640, back(Bu, Bu + 0.3, u) * 0.75, GREEN));
  }
  if (id === "s7" || id === "s8") { o.kneeK = 0.8; }
  o.wob = wob;

  stage(dist, t, bumps);
  const r = rig(o);
  L.forEach((f) => f(r));
  scan(t);

  if (id === "s1") words(["NEVER RIDE WITH", "LOCKED ELBOWS"], RED, 380, 0.0, 1, 150, Math.max(flash(u, 0.05), flash(u, at("s1", "never")), flash(u, at("s1", "locked"))));
  if (id === "s2") words(["STIFF ARMS.", "TIGHT GRIP."], RED, 380, 0.0, 1, 160, flash(u, at("s2", "tight")) * 0.6);
  if (id === "s3") words(["BUMPS GO", "INTO THE BARS"], RED, 380, 0.0, 1, 160, flash(u, at("s3", "wobbles")) * 0.6);
  if (id === "s4") words(["BENT", "AND LOOSE"], GREEN, 380, 0.0, 1, 170, flash(u, at("s4", "bent")) * 0.6);
  if (id === "s5") words(["GRIP WITH", "YOUR KNEES"], GREEN, 380, 0.0, 1, 160, flash(u, at("s5", "knees")) * 0.6);
  if (id === "s6") words(["LIGHT HANDS.", "STEADY BIKE."], GREEN, 380, 0.0, 1, 160, flash(u, at("s6", "steer")) * 0.6);
  if (id === "s7") {
    x.save(); x.fillStyle = "rgba(1,7,12,0.78)"; x.fillRect(0, 0, 1080, 1920); x.restore();
    words(["LOOSE ARMS."], ORANGE, 680, 0.0, 1, 170, flash(u, 0.05));
    words(["GRIP WITH KNEES."], ORANGE, 960, at("s7", "grip") - 0.05, 1, 150, flash(u, at("s7", "knees")));
  }
  if (id === "s8") {
    x.save(); x.fillStyle = "rgba(1,7,12,0.88)"; x.fillRect(0, 0, 1080, 1920); x.restore();
    const [c1 = "DOWNLOAD", c2 = "APEX"] = BRAND.cta || [];
    words([c1], WHITE, 720, 0.1, 1, 130);
    words([c2], RED, 920, 0.25, 1, 170);
    if (BRAND.sub) tag(BRAND.sub, CX, 1110, GREEN, sm(0.5, 0.75, u), 50);
  }
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["locked-elbows-holo"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
