// motogp-trailbrake (Apex 65, TikTok, MotoGP explainer M5) - TOP-DOWN TRACK MAP style: a generic bike (top view) on a
// glowing track map (long straight into a right hairpin), a FRONT BRAKE pressure bar on the right, a side-view magnifier
// bubble showing the fork dive, and a brake "trail" painted on the track behind the bike. s5 a red wide line (brake
// dropped at turn-in) against the green tight line, s6 a brake-pressure graph (green smooth release vs red snap).
// Generic bike and rider only, no logos. Time only from hf-seek.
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
const RED = "#ff4d5e", GREEN = "#3dffa0", VIOLET = "#a98bff", ORANGE = "#ffa733", WHITE = "#f2f6ff", INK = "#050b18", CYAN = "#6fd8ff";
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
const TY = 370;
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

// ---------- track: straight up x=330 (y 1380 -> 700), right hairpin over the top (centre 530,700 r 200), exit down x=730 ----------
const SX = 330, Y0 = 1380, YT = 700, CX = 530, R = 200, EX = 730, YE = 960;
const L1 = Y0 - YT, L2 = Math.PI * R, L3 = YE - YT, LT = L1 + L2 + L3;
const S_TURN = L1 / LT, S_APEX = (L1 + L2 / 2) / LT, S_BRK = 0.2;
function pos(s) {
  let d = cl(s) * LT;
  if (d <= L1) return [SX, Y0 - d, -Math.PI / 2];
  d -= L1;
  if (d <= L2) { const a = Math.PI + d / R; return [CX + R * Math.cos(a), YT + R * Math.sin(a), a + Math.PI / 2]; }
  d -= L2; return [EX, YT + d, Math.PI / 2];
}
// ideal (trail braking) front brake pressure along the lap
const brakeAt = (s) => (s < S_BRK ? 0 : s < S_TURN ? sm(S_BRK, S_BRK + 0.02, s) : 1 - 0.15 * sm(S_TURN, S_TURN + 0.04, s) - 0.85 * sm(S_TURN + 0.03, S_APEX, s));

function trackDraw(a) {
  x.save(); x.globalAlpha = a; x.lineCap = "butt"; x.lineJoin = "round";
  const path = () => { x.beginPath(); x.moveTo(SX, Y0 + 40); x.lineTo(SX, YT); x.arc(CX, YT, R, Math.PI, 2 * Math.PI); x.lineTo(EX, YE + 40); };
  x.strokeStyle = "#16233a"; x.lineWidth = 112; path(); x.stroke();
  glow(CYAN, 14, () => { x.strokeStyle = rgba(CYAN, 0.75); x.lineWidth = 4;
    for (const o of [-56, 56]) { x.beginPath(); x.moveTo(SX + o, Y0 + 40); x.lineTo(SX + o, YT); x.arc(CX, YT, R - o, Math.PI, 2 * Math.PI); x.lineTo(EX - o, YE + 40); x.stroke(); } });
  // kerbs at the corner entry, apex and exit
  for (const [kx, ky] of [[SX - 56, YT], [CX, YT - R + 56], [EX - 56, YT]]) { x.fillStyle = RED; for (let i = 0; i < 4; i++) { x.fillStyle = i % 2 ? WHITE : RED; x.fillRect(kx - 9, ky - 30 + i * 15, 18, 15); } }
  x.restore();
}
function trail(s1, a, c = ORANGE) {
  if (a <= 0 || s1 <= S_BRK) return;
  x.save(); x.lineCap = "round";
  for (let s = S_BRK; s < s1; s += 0.004) {
    const b = brakeAt(s); if (b < 0.02) continue;
    const p = pos(s), q = pos(Math.min(s1, s + 0.005));
    x.globalAlpha = a * (0.25 + 0.75 * b); x.strokeStyle = c; x.lineWidth = 8 + 26 * b; x.shadowColor = c; x.shadowBlur = 20;
    x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(q[0], q[1]); x.stroke();
  }
  x.restore();
}
function bike(s, front, c = WHITE, a = 1) {
  const [X, Y, h] = pos(s);
  x.save(); x.globalAlpha = a; x.translate(X, Y); x.rotate(h);
  glow(ORANGE, 10 + 40 * front, () => { x.fillStyle = mix("#2a3a55", ORANGE, front); rr(22, -9, 34, 18, 9); x.fill(); }); // front tyre, glows with load
  x.fillStyle = "#2a3a55"; rr(-56, -10, 34, 20, 9); x.fill();                                                             // rear tyre
  glow(c, 18, () => { x.fillStyle = c; x.beginPath(); x.moveTo(40, 0); x.lineTo(14, -22); x.lineTo(-40, -18); x.lineTo(-48, 0); x.lineTo(-40, 18); x.lineTo(14, 22); x.closePath(); x.fill(); });
  x.fillStyle = INK; x.beginPath(); x.arc(-6, 0, 13, 0, Math.PI * 2); x.fill();                                         // helmet
  x.fillStyle = CYAN; x.beginPath(); x.arc(-4, 0, 9, 0, Math.PI * 2); x.fill();
  x.restore();
}
function brakeBar(b, a) {
  if (a <= 0) return;
  const X = 850, T = 520, H = 420;
  x.save(); x.globalAlpha = a;
  x.fillStyle = "rgba(5,11,24,0.9)"; rr(X - 8, T - 8, 66, H + 16, 16); x.fill();
  x.strokeStyle = rgba(CYAN, 0.6); x.lineWidth = 3; rr(X - 8, T - 8, 66, H + 16, 16); x.stroke();
  const hh = H * cl(b), col = mix(GREEN, RED, cl(b));
  glow(col, 24, () => { x.fillStyle = col; rr(X, T + H - hh, 50, Math.max(hh, 1), 10); x.fill(); });
  x.font = FONT(30); x.textAlign = "center"; x.fillStyle = WHITE; x.textBaseline = "top"; x.fillText("BRAKE", X + 25, T + H + 18);
  x.restore();
}
// side-view magnifier: dive 0..1 compresses the fork and drops the nose; load 0..1 = weight arrow on the front tyre
function bubble(dive, load, a, label = "SIDE VIEW") {
  if (a <= 0) return;
  // round 2: sits inside the hairpin (the auto captions live at y~1290 and covered it bottom-right)
  const BX = 530, BY = 845, BR = 175;
  x.save(); x.globalAlpha = a; x.translate(BX, BY); const k = (0.6 + 0.4 * back(0, 1, a)) * 0.74; x.scale(k, k);
  x.fillStyle = "rgba(5,11,24,0.95)"; x.beginPath(); x.arc(0, 0, BR, 0, Math.PI * 2); x.fill();
  glow(CYAN, 20, () => { x.strokeStyle = CYAN; x.lineWidth = 6; x.beginPath(); x.arc(0, 0, BR, 0, Math.PI * 2); x.stroke(); });
  x.save(); x.beginPath(); x.arc(0, 0, BR - 4, 0, Math.PI * 2); x.clip();
  const gY = 95; x.strokeStyle = rgba(CYAN, 0.5); x.lineWidth = 3; x.beginPath(); x.moveTo(-BR, gY); x.lineTo(BR, gY); x.stroke();
  const rw = [-85, gY - 42], fw = [85, gY - 42], drop = 26 * dive, pitch = Math.atan2(drop, 170);
  x.lineWidth = 7; x.strokeStyle = WHITE;
  for (const w of [rw, fw]) { x.beginPath(); x.arc(w[0], w[1], 42, 0, Math.PI * 2); x.stroke(); }
  const head = [52, -48 + drop];                                    // fork top moves down as it dives
  glow(ORANGE, 10 + 20 * dive, () => { x.strokeStyle = mix(WHITE, ORANGE, dive); x.lineWidth = 10; x.beginPath(); x.moveTo(fw[0], fw[1]); x.lineTo(head[0], head[1]); x.stroke(); });
  x.save(); x.translate(-85, gY - 42); x.rotate(pitch);
  x.fillStyle = rgba(CYAN, 0.25); x.strokeStyle = CYAN; x.lineWidth = 5;
  x.beginPath(); x.moveTo(0, 0); x.lineTo(40, -70); x.lineTo(150, -80); x.lineTo(150, -40); x.lineTo(60, -10); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = WHITE; x.beginPath(); x.arc(70, -105, 20, 0, Math.PI * 2); x.fill();          // rider helmet, tucked
  x.restore();
  if (load > 0) { x.globalAlpha = a * load; glow(GREEN, 18, () => { x.fillStyle = GREEN; rr(fw[0] - 36, gY - 6, 72, 12, 6); x.fill();
    x.strokeStyle = GREEN; x.lineWidth = 10; x.lineCap = "round"; x.beginPath(); x.moveTo(fw[0], -140); x.lineTo(fw[0], -70); x.stroke();
    x.beginPath(); x.moveTo(fw[0] - 22, -88); x.lineTo(fw[0], -62); x.lineTo(fw[0] + 22, -88); x.stroke(); }); }
  x.restore();
  x.font = FONT(26); x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = rgba(CYAN, 0.9); x.globalAlpha = a; x.fillText(label, 0, -BR + 30);
  x.restore();
}
function grid() {
  x.fillStyle = "#030a16"; x.fillRect(0, 0, 1080, 1920);
  x.strokeStyle = "rgba(111,216,255,0.05)"; x.lineWidth = 2;
  for (let X = 0; X <= 1080; X += 60) { x.beginPath(); x.moveTo(X, 0); x.lineTo(X, 1920); x.stroke(); }
  for (let Y = 0; Y <= 1920; Y += 60) { x.beginPath(); x.moveTo(0, Y); x.lineTo(1080, Y); x.stroke(); }
  x.font = FONT(26); x.fillStyle = rgba(CYAN, 0.55); x.textAlign = "left"; x.textBaseline = "top"; x.fillText("TRACK MAP  /  TOP VIEW", 90, 1410);
}
// wide line: brake dropped at turn-in, the front goes light and the bike runs wide past the outside of the hairpin
function widePath(k) {
  const P0 = [SX, YT], C1 = [SX - 10, YT - 330], C2 = [EX + 170, YT - 360], P1 = [EX + 150, YT + 40];
  const n = Math.max(2, Math.round(60 * k)), pts = [];
  for (let i = 0; i <= n; i++) { const t = (i / 60), m = 1 - t; pts.push([m * m * m * P0[0] + 3 * m * m * t * C1[0] + 3 * m * t * t * C2[0] + t * t * t * P1[0], m * m * m * P0[1] + 3 * m * m * t * C1[1] + 3 * m * t * t * C2[1] + t * t * t * P1[1]]); }
  return pts;
}
// s6 graph: brake pressure over time; upright zone then leaning zone
function graph(u, Br, Re, Ne, Sn) {
  const GX = 110, GT = 560, GW = 800, GH = 520, GB = GT + GH;
  x.save();
  x.fillStyle = "rgba(5,11,24,0.94)"; rr(GX - 30, GT - 90, GW + 60, GH + 190, 24); x.fill();
  x.strokeStyle = rgba(CYAN, 0.6); x.lineWidth = 3; rr(GX - 30, GT - 90, GW + 60, GH + 190, 24); x.stroke();
  const mid = GX + GW * 0.45;
  x.fillStyle = rgba(GREEN, 0.07); x.fillRect(GX, GT, mid - GX, GH);
  x.fillStyle = rgba(VIOLET, 0.08); x.fillRect(mid, GT, GX + GW - mid, GH);
  x.font = FONT(34); x.textAlign = "center"; x.textBaseline = "middle";
  x.fillStyle = GREEN; x.fillText("UPRIGHT", (GX + mid) / 2, GT - 45);
  x.fillStyle = VIOLET; x.fillText("LEANING", (mid + GX + GW) / 2, GT - 45);
  x.strokeStyle = WHITE; x.lineWidth = 5; x.beginPath(); x.moveTo(GX, GT); x.lineTo(GX, GB); x.lineTo(GX + GW, GB); x.stroke();
  x.font = FONT(28); x.fillStyle = WHITE; x.textAlign = "left"; x.fillText("BRAKE", GX + 14, GT + 24); x.textAlign = "right"; x.fillText("TIME", GX + GW, GB + 40);
  const Yb = (b) => GB - 30 - (GH - 80) * b;
  const gx = (k) => GX + GW * k;
  // green: on at 0.08, plateau to the lean point, then a smooth release to zero
  const gb = (k) => (k < 0.08 ? sm(0.02, 0.08, k) : k < 0.45 ? 1 : 1 - sm(0.45, 0.92, k));
  const gk = 0.45 * sm(Br - 0.3, Br + 0.6, u) + 0.55 * sm(Re - 0.2, Re + 0.7, u);
  if (gk > 0) glow(GREEN, 20, () => { x.strokeStyle = GREEN; x.lineWidth = 12; x.lineCap = "round"; x.lineJoin = "round"; x.beginPath();
    for (let k = 0; k <= gk; k += 0.005) { const X = gx(k), Y = Yb(gb(k)); k === 0 ? x.moveTo(X, Y) : x.lineTo(X, Y); } x.stroke(); });
  // red: same plateau, then snapped off to zero at the lean point
  const ra = sm(Ne - 0.2, Ne + 0.1, u);
  if (ra > 0) { x.save(); x.globalAlpha = ra; x.strokeStyle = RED; x.lineWidth = 9; x.setLineDash([22, 14]); x.lineCap = "round";
    const dk = sm(Sn - 0.15, Sn + 0.15, u);
    x.beginPath(); x.moveTo(gx(0.30), Yb(1)); x.lineTo(gx(0.45), Yb(1)); x.lineTo(gx(0.45), Yb(1 - dk)); if (dk > 0.98) x.lineTo(gx(0.6), Yb(0)); x.stroke(); x.restore(); }
  x.restore();
}

function frame(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  grid();
  const L = [];
  let s = 0, mapA = 1, barA = 0, b = 0, dive = 0, load = 0, bubA = 0, trailA = 0;

  if (id === "s1") {
    s = lerp(0.0, 0.18, sm(0, d, u) * 0.6 + 0.4 * cl(u / d)); barA = sm(1.6, 2.2, u); b = 0;
  }
  if (id === "s2") {
    const Br = at("s2", "brakes"), St = at("s2", "straight"), Fo = at("s2", "fork"), Di = at("s2", "dives");
    const k = cl(u / d); s = lerp(0.18, 0.42, 1 - (1 - k) * (1 - k)); barA = 1; b = brakeAt(s) * sm(Br - 0.2, Br + 0.1, u);
    trailA = 1; bubA = sm(Fo - 0.5, Fo - 0.1, u); dive = sm(Di - 0.1, Di + 0.3, u);
    L.push(() => tag("HARD BRAKING", 510, TY, RED, sm(Br - 0.1, Br + 0.15, u) * (1 - sm(St + 0.3, St + 0.5, u))));
    L.push(() => tag("STRAIGHT LINE", 510, TY, ORANGE, sm(St + 0.35, St + 0.6, u) * (1 - sm(Fo - 0.25, Fo - 0.05, u))));
    L.push(() => tag("FORK DIVES", 510, TY, ORANGE, sm(Fo - 0.1, Fo + 0.15, u)));
  }
  if (id === "s3") {
    const Tu = at("s3", "turn"), Le = at("s3", "let"), Br = at("s3", "brake");
    s = lerp(0.42, 0.5, cl(u / d)); barA = 1; b = brakeAt(s); trailA = 1; bubA = 1; dive = 1 - 0.2 * sm(Le, d, u);
    L.push(() => tag("TURN IN", 510, TY, VIOLET, sm(Tu - 0.1, Tu + 0.15, u) * (1 - sm(Le - 0.25, Le - 0.05, u))));
    L.push(() => tag("STILL ON THE BRAKE", 510, TY, ORANGE, sm(Le - 0.1, Le + 0.15, u)));
    void Br;
  }
  if (id === "s4") {
    const Ea = at("s4", "ease"), Le = at("s4", "leaning"), Tr = at("s4", "trail"), Bk = at("s4", "braking");
    s = lerp(0.5, S_APEX, sm(0, Le + 0.6, u)); barA = 1; b = brakeAt(s); trailA = 1; bubA = 1 - sm(0, 0.4, u);
    L.push(() => tag("EASE OFF SLOWLY", 510, TY, ORANGE, sm(Ea - 0.1, Ea + 0.15, u) * (1 - sm(Tr - 0.45, Tr - 0.25, u))));
    L.push(() => tag("TRAIL BRAKING", 510, TY, VIOLET, back(Tr - 0.3, Tr + 0.1, u), 66 + 10 * flash(u, Bk)));
  }
  if (id === "s5") {
    const We = at("s5", "weight"), Gr = at("s5", "grips"), Tg = at("s5", "tighter");
    s = lerp(S_APEX, 0.93, cl(u / d)); barA = 1; b = brakeAt(s); trailA = 1;
    bubA = sm(We - 0.3, We, u) * (1 - sm(Gr + 0.1, Gr + 0.4, u)); load = sm(We, We + 0.4, u); dive = 0.6;
    const wk = sm(Gr - 0.3, Tg + 0.1, u);
    L.push(() => { if (wk <= 0) return; const pts = widePath(wk); x.save(); x.globalAlpha = 0.95; x.strokeStyle = RED; x.lineWidth = 10; x.setLineDash([22, 14]); x.lineCap = "round";
      x.shadowColor = RED; x.shadowBlur = 16; x.beginPath(); pts.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); x.stroke(); x.restore();
      if (wk > 0.6) tag("BRAKE DROPPED = WIDE", 560, 470, RED, sm(0.6, 0.8, wk), 40); });
    L.push(() => tag("WEIGHT ON THE FRONT", 510, TY, GREEN, sm(We - 0.1, We + 0.15, u) * (1 - sm(Gr - 0.25, Gr - 0.05, u))));
    L.push(() => tag("MORE GRIP", 510, TY, GREEN, sm(Gr - 0.1, Gr + 0.15, u) * (1 - sm(Tg - 0.25, Tg - 0.05, u))));
    L.push(() => tag("TIGHTER TURN", 510, TY, GREEN, sm(Tg - 0.1, Tg + 0.15, u)));
  }
  if (id === "s6") {
    s = 0.93; mapA = 0.18; barA = 0;
    const St = at("s6", "street"), Br = at("s6", "braking"), Re = at("s6", "release"), Ne = at("s6", "never"), Sn = at("s6", "snap");
    L.push(() => graph(u, Br, Re, Ne, Sn));
    L.push(() => tag("ON THE STREET", 510, 360, WHITE, sm(St - 0.3, St, u) * (1 - sm(Br - 0.2, Br, u)), 52));
    L.push(() => tag("BRAKE UPRIGHT", 510, 360, GREEN, sm(Br - 0.1, Br + 0.15, u) * (1 - sm(Re - 0.25, Re - 0.05, u)), 52));
    L.push(() => tag("RELEASE SMOOTHLY", 510, 360, GREEN, sm(Re - 0.1, Re + 0.15, u) * (1 - sm(Ne - 0.25, Ne - 0.05, u)), 52));
    L.push(() => tag("NEVER SNAP IT OFF", 510, 360, RED, sm(Ne - 0.1, Ne + 0.15, u), 52));
  }
  if (id === "s7" || id === "s8") { s = 0.93; trailA = 1; mapA = 0.6; }

  trackDraw(mapA);
  if (trailA > 0) trail(s, trailA * mapA);
  bike(s, b, WHITE, mapA < 0.5 ? mapA : 1);
  if (id === "s5") { /* nothing extra: the green trail is the tight line */ }
  L.forEach((f) => f());
  brakeBar(b, barA);
  bubble(dive, load, bubA, load > 0.2 ? "FRONT TYRE" : "SIDE VIEW");

  if (id === "s1") words(["HOW DO THEY", "BRAKE SO LATE?"], RED, 380, -0.6, 1, 160, Math.max(flash(u, at("s1", "brake")), flash(u, at("s1", "late"))));
  if (id === "s7") {
    x.save(); x.fillStyle = "rgba(5,11,24,0.82)"; x.fillRect(0, 0, 1080, 1920); x.restore();
    words(["RELEASE THE BRAKE", "SLOWLY."], ORANGE, 640, 0.0, 1, 150, flash(u, at("s7", "slowly")));
    words(["DON'T DROP IT."], ORANGE, 960, at("s7", "don't") - 0.05, 1, 140, flash(u, at("s7", "drop")));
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
window.__hf.buildReady["motogp-trailbrake"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
