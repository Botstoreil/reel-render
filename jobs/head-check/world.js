// head-check (Apex 69, TikTok, NEVER) - RADAR SCREEN style: a green phosphor radar with a sweeping beam, the road from
// above inside it, the rider as the centre blip. Mirror coverage = two cyan cones behind the bike. s2-s3 the red bike
// trusts the mirror and drifts left into a car sitting in the red BLIND SPOT wedge. s4-s6 the green bike adds a violet
// shoulder-check cone that sweeps the blind spot, the car passes, signal, check, look, then move. Generic car only.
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
const RED = "#ff4d5e", GREEN = "#3dffa0", VIOLET = "#b49bff", ORANGE = "#ffa733", WHITE = "#f2f6ff", INK = "#020a07", CYAN = "#6fe8ff", PH = "#39ff88";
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
const TY = 330;
function tag(txt, X, Y, color, a, px = 56) {
  if (a <= 0) return;
  x.save(); x.font = FONT(px);
  const w = x.measureText(txt).width + 56, h = px * 1.6, s = 0.7 + 0.3 * back(0, 1, a);
  X = cl(X, 80 + w / 2, 925 - w / 2); Y = cl(Y, 300, 1360);
  x.translate(X, Y); x.scale(s, s); x.globalAlpha = Math.min(1, a * 1.5);
  x.fillStyle = "rgba(2,10,7,0.92)"; rr(-w / 2, -h / 2, w, h, 14); x.fill();
  glow(color, 20, () => { x.strokeStyle = color; x.lineWidth = 5; rr(-w / 2, -h / 2, w, h, 14); x.stroke(); });
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = color; x.fillText(txt, 0, 3);
  x.restore();
}

// ---------- radar ----------
const CX = 510, CY = 860, R = 420;        // radar disc
const LANE = 190, LX = [CX - LANE, CX, CX + LANE];
function radarBase(t) {
  x.fillStyle = INK; x.fillRect(0, 0, 1080, 1920);
  // faint phosphor scanlines over the whole screen
  x.fillStyle = rgba(PH, 0.035); for (let y = 0; y < 1920; y += 6) x.fillRect(0, y, 1080, 2);
  x.save(); x.beginPath(); x.arc(CX, CY, R, 0, Math.PI * 2); x.clip();
  const g = x.createRadialGradient(CX, CY, 10, CX, CY, R); g.addColorStop(0, "#06331c"); g.addColorStop(1, "#021409");
  x.fillStyle = g; x.fillRect(CX - R, CY - R, 2 * R, 2 * R);
  // road: lane lines scrolling down (we ride up)
  const scroll = (t * 420) % 100;
  x.strokeStyle = rgba(PH, 0.35); x.lineWidth = 6; x.setLineDash([55, 45]); x.lineDashOffset = -scroll;
  for (const lx of [CX - LANE / 2, CX + LANE / 2]) { x.beginPath(); x.moveTo(lx, CY - R); x.lineTo(lx, CY + R); x.stroke(); }
  x.setLineDash([]); x.strokeStyle = rgba(PH, 0.55); x.lineWidth = 5;
  for (const lx of [CX - LANE * 1.5, CX + LANE * 1.5]) { x.beginPath(); x.moveTo(lx, CY - R); x.lineTo(lx, CY + R); x.stroke(); }
  // grid rings + cross
  x.strokeStyle = rgba(PH, 0.22); x.lineWidth = 2;
  for (const r of [R * 0.33, R * 0.66]) { x.beginPath(); x.arc(CX, CY, r, 0, Math.PI * 2); x.stroke(); }
  x.beginPath(); x.moveTo(CX - R, CY); x.lineTo(CX + R, CY); x.moveTo(CX, CY - R); x.lineTo(CX, CY + R); x.stroke();
  x.restore();
}
function sweep(t) {
  const a0 = t * 2.4;
  x.save(); x.beginPath(); x.arc(CX, CY, R, 0, Math.PI * 2); x.clip();
  for (let i = 0; i < 14; i++) {
    const a = a0 - i * 0.05;
    x.fillStyle = rgba(PH, 0.11 * (1 - i / 14)); x.beginPath(); x.moveTo(CX, CY); x.arc(CX, CY, R, a - 0.05, a); x.closePath(); x.fill();
  }
  glow(PH, 16, () => { x.strokeStyle = rgba(PH, 0.8); x.lineWidth = 4; x.beginPath(); x.moveTo(CX, CY); x.lineTo(CX + Math.cos(a0) * R, CY + Math.sin(a0) * R); x.stroke(); });
  x.restore();
  glow(PH, 22, () => { x.strokeStyle = PH; x.lineWidth = 7; x.beginPath(); x.arc(CX, CY, R, 0, Math.PI * 2); x.stroke(); });
  // bezel ticks
  x.strokeStyle = rgba(PH, 0.6); x.lineWidth = 3;
  for (let i = 0; i < 36; i++) { const a = i * Math.PI / 18, r2 = i % 3 ? R + 14 : R + 26; x.beginPath(); x.moveTo(CX + Math.cos(a) * (R + 6), CY + Math.sin(a) * (R + 6)); x.lineTo(CX + Math.cos(a) * r2, CY + Math.sin(a) * r2); x.stroke(); }
}
// a cone from the bike, angles in canvas radians (PI/2 = straight back)
function cone(B, a1, a2, r, c, a) {
  if (a <= 0) return;
  x.save(); x.beginPath(); x.arc(CX, CY, R, 0, Math.PI * 2); x.clip();
  const g = x.createRadialGradient(B[0], B[1], 10, B[0], B[1], r);
  g.addColorStop(0, rgba(c, 0.5 * a)); g.addColorStop(1, rgba(c, 0.04 * a));
  x.fillStyle = g; x.beginPath(); x.moveTo(B[0], B[1]); x.arc(B[0], B[1], r, a1, a2); x.closePath(); x.fill();
  x.strokeStyle = rgba(c, 0.85 * a); x.lineWidth = 4; x.stroke();
  x.restore();
}
function car(X, Y, c, a = 1) {   // centre X,Y; front faces up
  if (a <= 0) return;
  const w = 120, h = 210;
  x.save(); x.globalAlpha = a;
  glow(c, 26, () => { x.fillStyle = rgba(c, 0.35); rr(X - w / 2, Y - h / 2, w, h, 26); x.fill(); x.strokeStyle = c; x.lineWidth = 6; rr(X - w / 2, Y - h / 2, w, h, 26); x.stroke(); });
  x.fillStyle = rgba(c, 0.55); rr(X - w / 2 + 14, Y - h / 2 + 30, w - 28, 40, 10); x.fill();      // windscreen
  x.fillStyle = rgba(c, 0.3); rr(X - w / 2 + 16, Y + h / 2 - 50, w - 32, 28, 8); x.fill();        // rear window
  x.fillStyle = WHITE; for (const o of [-34, 34]) { x.beginPath(); x.arc(X + o, Y - h / 2 + 8, 8, 0, Math.PI * 2); x.fill(); } // headlights
  x.restore();
}
function bike(X, Y, c, lean = 0) {
  x.save(); x.translate(X, Y); x.rotate(-Math.PI / 2 + lean); x.scale(1.35, 1.35);
  x.fillStyle = "#1c3a2c"; rr(22, -9, 34, 18, 9); x.fill(); rr(-56, -10, 34, 20, 9); x.fill();
  glow(c, 20, () => { x.fillStyle = c; x.beginPath(); x.moveTo(40, 0); x.lineTo(14, -22); x.lineTo(-40, -18); x.lineTo(-48, 0); x.lineTo(-40, 18); x.lineTo(14, 22); x.closePath(); x.fill(); });
  x.fillStyle = WHITE; for (const s of [-1, 1]) { x.fillRect(16, s * 26 - 4, 10, 8); }   // mirrors
  x.fillStyle = INK; x.beginPath(); x.arc(-6, 0, 13, 0, Math.PI * 2); x.fill(); x.fillStyle = WHITE; x.beginPath(); x.arc(-4, 0, 9, 0, Math.PI * 2); x.fill();
  x.restore();
}
function head(X, Y, turn, c) {   // rider's helmet seen from above, with a nose tick showing where he looks
  const a = -Math.PI / 2 - turn;
  glow(c, 14, () => { x.strokeStyle = c; x.lineWidth = 6; x.beginPath(); x.moveTo(X + Math.cos(a) * 8, Y + Math.sin(a) * 8); x.lineTo(X + Math.cos(a) * 30, Y + Math.sin(a) * 30); x.stroke(); });
}

const BL1 = Math.PI / 2 + 0.38, BL2 = Math.PI + 0.12;    // left blind wedge (beside / just behind)
function frame(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  let bx = CX, by = CY, col = RED, mirA = 0.35, blindA = 0, lookA = 0, turn = 0, lean = 0;
  let cx = LX[0], cy = CY + 30, carA = 0, carC = ORANGE, blink = 0;
  const L = [];

  if (id === "s1") { mirA = 0.35 + 0.3 * sm(1.6, 2.2, u); }
  if (id === "s2") {
    const Mi = at("s2", "mirror"), Cl = at("s2", "clear"), Mo = at("s2", "move");
    mirA = 0.35 + 0.65 * sm(Mi - 0.3, Mi, u); carA = 0.12; carC = "#24543c";
    const k = sm(Mo - 0.1, d + 0.4, u); bx = lerp(CX, CX - 60, k); lean = -0.18 * k;
    L.push(() => tag("MIRROR: CLEAR", 510, TY, ORANGE, sm(Mi - 0.1, Mi + 0.15, u) * (1 - sm(Mo - 0.25, Mo - 0.05, u)), 56));
    L.push(() => tag("MOVE OVER", 510, TY, RED, sm(Mo - 0.1, Mo + 0.15, u), 60));
    void Cl;
  }
  if (id === "s3") {
    const Ca = at("s3", "car"), Be = at("s3", "beside"), No = at("s3", "no"), Se = at("s3", "see");
    mirA = 1; carC = RED; carA = lerp(0.12, 1, sm(Ca - 0.15, Ca + 0.2, u));
    const k = sm(0, Be + 0.4, u); bx = lerp(CX - 60, CX - 95, k) + Math.sin(u * 40) * 6 * flash(u, Se + 0.2); lean = -0.18;
    blindA = sm(No - 0.4, No, u);
    L.push(() => tag("CAR RIGHT BESIDE YOU", 510, TY, RED, sm(Ca - 0.1, Ca + 0.15, u) * (1 - sm(No - 0.25, No - 0.05, u)), 50));
    L.push(() => tag("NO MIRROR SEES IT", 510, TY, RED, sm(No - 0.1, No + 0.15, u), 52));
    L.push(() => { const a = flash(u, Se + 0.2) * 1.2; if (a <= 0) return; glow(RED, 40, () => { x.globalAlpha = cl(a); x.strokeStyle = RED; x.lineWidth = 10; x.beginPath(); x.arc((bx + cx) / 2 + 20, CY, 110 + 40 * a, 0, Math.PI * 2); x.stroke(); x.globalAlpha = 1; }); });
  }
  if (id === "s4") {
    const Mi = at("s4", "mirror"), Lo = at("s4", "look"), Sh = at("s4", "shoulder");
    col = GREEN; mirA = 0.35 + 0.65 * sm(Mi - 0.2, Mi + 0.1, u); carA = 1; carC = ORANGE; blindA = 0.6;
    turn = 1.9 * sm(Lo - 0.2, Lo + 0.25, u); lookA = sm(Lo - 0.1, Lo + 0.3, u);
    L.push(() => tag("MIRROR FIRST", 510, TY, GREEN, sm(Mi - 0.1, Mi + 0.15, u) * (1 - sm(Lo - 0.25, Lo - 0.05, u)), 58));
    L.push(() => tag("SHOULDER CHECK", 510, TY, VIOLET, sm(Lo - 0.1, Lo + 0.15, u), 58));
    void Sh;
  }
  if (id === "s5") {
    const Ga = at("s5", "gap"), Ey = at("s5", "eyes");
    col = GREEN; mirA = 0.6; blindA = 0.6 * (1 - sm(Ey - 0.3, Ey, u));
    turn = 1.9 * (1 - sm(Ey - 0.2, Ey + 0.2, u)); lookA = 1 - sm(Ey - 0.1, Ey + 0.3, u);
    carA = 1; carC = ORANGE; cy = lerp(CY + 30, CY - 520, sm(0.2, Ey + 0.2, u));
    L.push(() => tag("CHECK THE GAP", 510, TY, VIOLET, sm(Ga - 0.2, Ga + 0.05, u) * (1 - sm(Ey - 0.25, Ey - 0.05, u)), 58));
    L.push(() => tag("EYES FORWARD", 510, TY, GREEN, sm(Ey - 0.1, Ey + 0.15, u), 58));
  }
  if (id === "s6") {
    const Si = at("s6", "signal"), Ch = at("s6", "check"), Lo = at("s6", "look"), Mo = at("s6", "move");
    col = GREEN; blink = Math.floor((u - Si) * 4) % 2 === 0 && u >= Si ? 1 : 0;
    mirA = 0.35 + 0.65 * flash(u, Ch + 0.15) * 1.5; turn = 1.9 * (sm(Lo - 0.15, Lo + 0.1, u) - sm(Lo + 0.35, Lo + 0.6, u)); lookA = turn / 1.9;
    const k = sm(Mo - 0.1, d + 0.3, u); bx = lerp(CX, LX[0], k); lean = -0.2 * Math.sin(Math.PI * k);
    L.push(() => tag("SIGNAL", 510, TY, GREEN, sm(Si - 0.05, Si + 0.15, u) * (1 - sm(Ch - 0.15, Ch, u)), 64));
    L.push(() => tag("CHECK", 510, TY, GREEN, sm(Ch - 0.05, Ch + 0.1, u) * (1 - sm(Lo - 0.15, Lo, u)), 64));
    L.push(() => tag("LOOK", 510, TY, VIOLET, sm(Lo - 0.05, Lo + 0.1, u) * (1 - sm(Mo - 0.25, Mo - 0.05, u)), 64));
    L.push(() => tag("THEN MOVE", 510, TY, GREEN, sm(Mo - 0.1, Mo + 0.1, u), 64));
    // green "gap is clear" zone in the target lane
    L.push(() => { const a = sm(Lo, Lo + 0.3, u); if (a <= 0) return; x.save(); x.globalAlpha = 0.5 * a; x.fillStyle = rgba(GREEN, 0.35); rr(LX[0] - 80, CY - 170, 160, 360, 20); x.fill(); x.strokeStyle = GREEN; x.lineWidth = 4; x.setLineDash([16, 10]); x.stroke(); x.setLineDash([]); x.restore(); });
  }
  if (id === "s7" || id === "s8") { col = GREEN; bx = LX[0]; mirA = 0.5; }

  radarBase(t);
  const B = [bx, by];
  // mirror cones: what the two mirrors show, straight back
  cone(B, Math.PI / 2 - 0.36, Math.PI / 2 - 0.06, 380, CYAN, mirA);
  cone(B, Math.PI / 2 + 0.06, Math.PI / 2 + 0.36, 380, CYAN, mirA);
  cone(B, BL1, BL2, 300, RED, blindA);
  cone(B, Math.PI / 2 + 0.3, Math.PI + 0.35, 330, VIOLET, lookA);
  sweep(t);
  x.save(); x.beginPath(); x.arc(CX, CY, R - 4, 0, Math.PI * 2); x.clip(); car(cx, cy, carC, carA); x.restore();   // round 2: car left the disc into the tag
  bike(bx, by, col, lean);
  head(bx, by - 4, turn, WHITE);
  if (blink) glow(ORANGE, 24, () => { x.fillStyle = ORANGE; x.beginPath(); x.arc(bx - 30, by - 58, 13, 0, Math.PI * 2); x.fill(); });
  if (blindA > 0.3) { x.save(); x.globalAlpha = blindA; x.font = FONT(34); x.fillStyle = RED; x.textAlign = "center"; x.fillText("BLIND SPOT", Math.max(240, bx - 230), CY + 175); x.restore(); }
  L.forEach((f) => f());

  if (id === "s1") words(["NEVER TRUST YOUR", "MIRRORS ALONE"], RED, 400, -0.6, 1, 150, Math.max(flash(u, at("s1", "never")), flash(u, at("s1", "alone"))));
  if (id === "s7") {
    x.save(); x.fillStyle = "rgba(2,10,7,0.82)"; x.fillRect(0, 0, 1080, 1920); x.restore();
    words(["MIRROR. SHOULDER."], ORANGE, 640, 0.0, 1, 160, flash(u, at("s7", "shoulder")));
    words(["THEN GO."], ORANGE, 900, at("s7", "then") - 0.05, 1, 170, flash(u, at("s7", "go")));
  }
  if (id === "s8") {
    x.save(); x.fillStyle = "rgba(2,10,7,0.9)"; x.fillRect(0, 0, 1080, 1920); x.restore();
    const [c1 = "DOWNLOAD", c2 = "APEX"] = BRAND.cta || [];
    words([c1], WHITE, 720, 0.1, 1, 130);
    words([c2], RED, 920, 0.25, 1, 170);
    if (BRAND.sub) tag(BRAND.sub, 510, 1110, GREEN, sm(0.5, 0.75, u), 50);
  }
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["head-check"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
