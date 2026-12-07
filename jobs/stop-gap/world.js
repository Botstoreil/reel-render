// stop-gap (Apex 38, TikTok) - CCTV TOP CAMERA style: a traffic camera looks straight down on a red-light queue, grey-green
// footage with a CAM / REC bug, timestamp, grain and scanlines; the story is drawn over it in colour. Wrong: the bike rolls
// right up to the car's bumper, neutral, eyes on the light; a car behind comes in fast and the bike is boxed in (car ahead,
// kerb, traffic beside). Right: the bike stops with a car-length gap, offset to one side, first gear, mirror checks; the car
// behind is not stopping, the bike rides into the gap and up beside the car ahead, the late car stops where the bike was.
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
const RED = "#ff4d5e", GREEN = "#3dffa0", VIOLET = "#a98bff", ORANGE = "#ffa733", WHITE = "#f2f6ff", INK = "#060a0a";
const FONT = (px) => `900 ${px}px Inter, Arial, sans-serif`;
function rr(X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
function mix(a, b, k) { const A = hx(a), B = hx(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], k))).join(",")})`; }
const rgba = (h, a) => { const [r, g, b] = hx(h); return `rgba(${r},${g},${b},${a})`; };
function glow(c, b, f) { x.save(); x.shadowColor = c; x.shadowBlur = b; f(); x.restore(); }
const hash = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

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
function tag(txt, X, Y, color, a, px = 54) {
  if (a <= 0) return;
  x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.font = FONT(px);
  const w = x.measureText(txt).width + 56, h = px * 1.6, s = 0.7 + 0.3 * back(0, 1, a);
  X = cl(X, 80 + w / 2, 925 - w / 2); Y = cl(Y, 330, 1200);
  x.translate(X, Y); x.scale(s, s); x.globalAlpha = Math.min(1, a * 1.5);
  x.fillStyle = "rgba(6,10,10,0.92)"; rr(-w / 2, -h / 2, w, h, 8); x.fill();
  glow(color, 18, () => { x.strokeStyle = color; x.lineWidth = 5; rr(-w / 2, -h / 2, w, h, 8); x.stroke(); });
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = color; x.fillText(txt, 0, 3);
  x.restore();
}
function stamp(kind, X, Y, s, c) {
  if (s <= 0) return;
  x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.translate(X, Y); x.scale(s, s);
  x.fillStyle = "rgba(6,10,10,0.9)"; x.beginPath(); x.arc(0, 0, 80, 0, Math.PI * 2); x.fill();
  glow(c, 24, () => { x.strokeStyle = c; x.lineWidth = 12; x.beginPath(); x.arc(0, 0, 66, 0, Math.PI * 2); x.stroke();
    x.lineWidth = 20; x.lineCap = "round"; x.beginPath();
    if (kind === "x") { x.moveTo(-30, -30); x.lineTo(30, 30); x.moveTo(30, -30); x.lineTo(-30, 30); } else { x.moveTo(-34, 4); x.lineTo(-10, 28); x.lineTo(36, -24); }
    x.stroke(); });
  x.restore();
}
// CCTV tracking box (corner brackets) around a moving object
function track(X, Y, w, h, c, a, label) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.strokeStyle = c; x.lineWidth = 6; x.shadowColor = c; x.shadowBlur = 14;
  const L = 34, x0 = X - w / 2, y0 = Y - h / 2, x1 = X + w / 2, y1 = Y + h / 2;
  for (const [px, py, dx, dy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) {
    x.beginPath(); x.moveTo(px, py + dy * L); x.lineTo(px, py); x.lineTo(px + dx * L, py); x.stroke();
  }
  if (label) { x.shadowBlur = 0; x.font = FONT(30); x.fillStyle = c; x.textBaseline = "bottom"; x.fillText(label, x0, y0 - 8); }
  x.restore();
}

// ---------- street from above ----------
const STOP = 600, LANE0 = 260, LANE1 = 720, KERB = 260, CAR_W = 190, CAR_L = 260;
const Z = 1.3, worldT = () => { x.translate(450 - 460 * Z, 480 - 600 * Z); x.scale(Z, Z); };
const AX = 460, A_FRONT = STOP + 8;                  // car ahead, waiting at the line
const BIKE_W = 54, BIKE_L = 150;
function street(t, lightK) {
  x.fillStyle = "#2b302e"; x.fillRect(0, 0, 1080, 1920);
  // pavement left, with slabs
  x.fillStyle = "#4a504c"; x.fillRect(0, 0, KERB - 14, 1920);
  x.strokeStyle = "rgba(0,0,0,0.25)"; x.lineWidth = 3; for (let y = 0; y < 1920; y += 120) { x.beginPath(); x.moveTo(0, y); x.lineTo(KERB - 14, y); x.stroke(); }
  x.fillStyle = "#6d746f"; x.fillRect(KERB - 14, 0, 14, 1920);
  // lanes
  x.fillStyle = "#c9cfc6"; for (let y = -40; y < 1920; y += 140) x.fillRect(LANE1 - 5, y, 10, 80);
  x.fillStyle = "#353b38"; x.fillRect(LANE1 + 5, 0, 1080, 1920);
  // stop line + crossing
  x.fillStyle = "#d9ded5"; x.fillRect(LANE0, STOP - 10, LANE1 - LANE0, 16);
  for (let X = KERB; X < 1080; X += 70) x.fillRect(X, STOP - 170, 40, 130);
  // tyre marks / oil patches for texture
  x.fillStyle = "rgba(0,0,0,0.18)"; for (let i = 0; i < 9; i++) { x.beginPath(); x.ellipse(AX + (hash(i) - 0.5) * 120, 700 + i * 140, 40, 70, 0, 0, Math.PI * 2); x.fill(); }
}
function car(X, Yfront, body, hl, brake) {
  x.save(); x.translate(X, Yfront);
  x.fillStyle = "rgba(0,0,0,0.35)"; rr(-CAR_W / 2 - 8, 12, CAR_W + 16, CAR_L, 34); x.fill();
  x.fillStyle = body; rr(-CAR_W / 2, 0, CAR_W, CAR_L, 34); x.fill();
  x.fillStyle = "#1a1f22"; rr(-CAR_W / 2 + 18, 70, CAR_W - 36, 70, 14); x.fill();          // windscreen
  x.fillStyle = mix(body, "#ffffff", 0.12); rr(-CAR_W / 2 + 18, 140, CAR_W - 36, 110, 10); x.fill(); // roof
  x.fillStyle = "#1a1f22"; rr(-CAR_W / 2 + 22, 250, CAR_W - 44, 44, 10); x.fill();         // rear window
  if (hl) { x.fillStyle = "#fff6d0"; x.fillRect(-CAR_W / 2 + 14, 0, 40, 10); x.fillRect(CAR_W / 2 - 54, 0, 40, 10); }
  const bc = brake ? RED : "#6a2a2e";
  const lamp = () => { x.fillStyle = bc; x.fillRect(-CAR_W / 2 + 12, CAR_L - 12, 44, 12); x.fillRect(CAR_W / 2 - 56, CAR_L - 12, 44, 12); };
  if (brake) glow(RED, 30, lamp); else lamp();
  x.restore();
}
function bike(X, Yfront, outline, ang = 0) {
  x.save(); x.translate(X, Yfront + BIKE_L / 2); x.rotate(ang); x.translate(0, -BIKE_L / 2);
  x.fillStyle = "rgba(0,0,0,0.35)"; rr(-BIKE_W / 2 - 4, 10, BIKE_W + 8, BIKE_L, 22); x.fill();
  x.fillStyle = "#111"; rr(-11, -6, 22, 40, 8); x.fill(); rr(-11, BIKE_L - 34, 22, 40, 8); x.fill();          // tyres
  x.fillStyle = "#dfe4dc"; rr(-BIKE_W / 2, 20, BIKE_W, BIKE_L - 40, 20); x.fill();                           // body
  x.strokeStyle = "#9aa19b"; x.lineWidth = 10; x.lineCap = "round"; x.beginPath(); x.moveTo(-58, 34); x.lineTo(58, 34); x.stroke(); // bars
  x.fillStyle = "#30363a"; x.beginPath(); x.ellipse(-46, 70, 26, 18, -0.3, 0, Math.PI * 2); x.fill(); x.beginPath(); x.ellipse(46, 70, 26, 18, 0.3, 0, Math.PI * 2); x.fill(); // shoulders
  x.fillStyle = "#f4f6f2"; x.beginPath(); x.arc(0, 66, 26, 0, Math.PI * 2); x.fill();                        // helmet
  x.fillStyle = VIOLET; x.fillRect(-5, 44, 10, 44);
  if (outline) glow(outline, 22, () => { x.strokeStyle = outline; x.lineWidth = 6; rr(-BIKE_W / 2 - 34, -14, BIKE_W + 68, BIKE_L + 28, 24); x.stroke(); });
  x.restore();
}
function cctv(t, id) {
  // monochrome green-grey grade
  x.save(); x.globalCompositeOperation = "color"; x.fillStyle = "rgba(120,150,130,0.55)"; x.fillRect(0, 0, 1080, 1920); x.restore();
  // grain
  const f = Math.floor(t * 30);
  x.fillStyle = "rgba(255,255,255,0.05)"; for (let i = 0; i < 260; i++) x.fillRect(hash(i + f * 7.3) * 1080, hash(i * 3.1 + f) * 1920, 3, 3);
  x.fillStyle = "rgba(0,0,0,0.13)"; for (let y = 0; y < 1920; y += 5) x.fillRect(0, y, 1080, 2);
  const vg = x.createRadialGradient(540, 900, 300, 540, 900, 1200); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,0.6)");
  x.fillStyle = vg; x.fillRect(0, 0, 1080, 1920);
}
function bug(t) {
  x.save(); x.font = FONT(34); x.textBaseline = "middle";
  x.fillStyle = "rgba(6,10,10,0.8)"; rr(80, 258, 520, 56, 6); x.fill();
  if (Math.sin(t * 6) > -0.2) { x.fillStyle = RED; x.beginPath(); x.arc(108, 286, 11, 0, Math.PI * 2); x.fill(); }
  const s = 13 + Math.floor(t);
  x.fillStyle = WHITE; x.fillText(`REC  CAM 04   19:02:${String(s).padStart(2, "0")}`, 130, 288);
  x.restore();
}
function streaks(X, Y, a) {
  if (a <= 0) return;
  x.save(); x.strokeStyle = rgba(RED, a); x.lineWidth = 6; x.lineCap = "round";
  for (let i = 0; i < 6; i++) { const dx = -80 + i * 32; x.beginPath(); x.moveTo(X + dx, Y + 40 + (i % 2) * 30); x.lineTo(X + dx, Y + 200 + (i % 3) * 40); x.stroke(); }
  x.restore();
}

function frame(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  const L = [];
  // defaults: car ahead waiting, bike at the wrong spot, nobody behind
  const WRONG_Y = A_FRONT + CAR_L + 14, RIGHT_Y = A_FRONT + CAR_L + 130, RIGHT_X = 610;
  let bx = AX, by = WRONG_Y, bOut = null, bAng = 0;
  let cbY = 2100, cbBrake = false, cbX = AX, light = 0, shake = 0;
  const preBack = []; // drawn under the cars (zones)

  if (id === "s1") {
    const St = at("s1", "stop"), Be = at("s1", "behind");
    by = lerp(1500, WRONG_Y, sm(-0.1, St + 0.2, u));
    bOut = sm(Be - 0.2, Be + 0.1, u) > 0.5 ? RED : null;
    L.push(() => track(bx, by + BIKE_L / 2, 150, 200, RED, sm(Be - 0.2, Be + 0.1, u), "TOO CLOSE"));
  }
  if (id === "s2") {
    const Cl = at("s2", "close"), Ne = at("s2", "neutral"), Ey = at("s2", "eyes");
    bOut = RED;
    preBack.push(() => { const a = sm(Cl - 0.2, Cl + 0.1, u); if (a > 0) { x.fillStyle = rgba(RED, 0.35 * a); x.fillRect(AX - 110, A_FRONT + CAR_L - 4, 220, 22); } });
    L.push(() => tag("NO GAP", 510, TY, RED, sm(Cl - 0.1, Cl + 0.15, u) * (1 - sm(Ne - 0.2, Ne, u))));
    L.push(() => tag("IN NEUTRAL", 510, TY, RED, sm(Ne - 0.05, Ne + 0.2, u) * (1 - sm(Ey - 0.2, Ey, u))));
    L.push(() => tag("EYES ON THE LIGHT", 510, TY, RED, sm(Ey - 0.05, Ey + 0.2, u)));
    L.push(() => { const a = sm(Ey - 0.1, Ey + 0.2, u); if (a > 0) { x.save(); x.globalAlpha = a; x.setLineDash([14, 12]); x.strokeStyle = RED; x.lineWidth = 6; x.beginPath(); x.moveTo(bx, by + 60); x.lineTo((78 - 450) / Z + 460, (520 - 480) / Z + 600); x.stroke(); x.restore(); } });
  }
  if (id === "s3") {
    const Ca = at("s3", "car"), Fa = at("s3", "fast"), No = at("s3", "nowhere");
    bOut = RED;
    const k = sm(Ca - 0.1, No + 0.1, u);
    cbY = lerp(2000, WRONG_Y + BIKE_L + 12, k * k * (2 - k));
    cbBrake = u > No - 0.2;
    shake = 10 * flash(u, No + 0.1) * Math.sin(u * 80);
    L.push(() => streaks(cbX, cbY, sm(Fa - 0.3, Fa, u) * (1 - sm(No, No + 0.3, u))));
    L.push(() => track(cbX, cbY + CAR_L / 2, CAR_W + 50, CAR_L + 30, RED, sm(Ca, Ca + 0.2, u), "TOO FAST"));
    L.push(() => tag("CAR BEHIND", 510, TY, RED, sm(Ca, Ca + 0.2, u) * (1 - sm(No - 0.25, No - 0.05, u))));
    L.push(() => tag("NOWHERE TO GO", 510, TY, RED, sm(No - 0.1, No + 0.15, u)));
    preBack.push(() => { const a = sm(No - 0.2, No + 0.1, u); if (a > 0) { x.save(); x.globalAlpha = a; x.fillStyle = rgba(RED, 0.28); x.fillRect(LANE0, A_FRONT, LANE1 - LANE0, cbY - A_FRONT + 40); x.restore(); } });
    L.push(() => stamp("x", 840, 1020, back(No + 0.2, No + 0.5, u) * 0.7, RED));
  }
  if (id === "s4") {
    const St = at("s4", "stop"), Sp = at("s4", "space"), Si = at("s4", "side");
    const k = sm(-0.1, Sp, u), k2 = sm(Si - 0.3, Si + 0.2, u);
    bx = lerp(AX, RIGHT_X, k2); by = lerp(1500, RIGHT_Y, k);
    bOut = GREEN;
    preBack.push(() => { const a = sm(Sp - 0.2, Sp + 0.2, u); if (a > 0) { x.save(); x.globalAlpha = a; x.fillStyle = rgba(GREEN, 0.25); x.fillRect(LANE0 + 10, A_FRONT + CAR_L + 10, LANE1 - LANE0 - 20, RIGHT_Y - A_FRONT - CAR_L - 20); x.strokeStyle = GREEN; x.lineWidth = 5; x.setLineDash([16, 12]); x.strokeRect(LANE0 + 10, A_FRONT + CAR_L + 10, LANE1 - LANE0 - 20, RIGHT_Y - A_FRONT - CAR_L - 20); x.restore(); } });
    L.push(() => tag("SPACE AHEAD", 510, TY, GREEN, sm(Sp - 0.1, Sp + 0.15, u) * (1 - sm(Si - 0.3, Si - 0.1, u))));
    L.push(() => tag("ONE SIDE", 510, TY, GREEN, sm(Si - 0.1, Si + 0.15, u)));
    void St;
  }
  if (id === "s5" || id === "s6" || id === "s7" || id === "s8") { bx = RIGHT_X; by = RIGHT_Y; bOut = GREEN; }
  if (id === "s5") {
    const Fi = at("s5", "first"), Mi = at("s5", "mirror"), Ch = at("s5", "checking");
    L.push(() => tag("FIRST GEAR", 510, TY, GREEN, sm(Fi - 0.1, Fi + 0.15, u) * (1 - sm(Ch - 0.25, Ch - 0.05, u))));
    L.push(() => tag("CHECK MIRROR", 510, TY, VIOLET, sm(Ch - 0.05, Ch + 0.2, u)));
    L.push(() => { const a = sm(Fi - 0.1, Fi + 0.15, u); if (a > 0) { x.save(); x.globalAlpha = a; x.fillStyle = "rgba(6,10,10,0.9)"; rr(bx + 70, by + 10, 74, 84, 12); x.fill(); x.strokeStyle = GREEN; x.lineWidth = 5; rr(bx + 70, by + 10, 74, 84, 12); x.stroke(); x.fillStyle = GREEN; x.font = FONT(60); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("1", bx + 107, by + 55); x.restore(); } });
    // mirror view: a violet cone looking back down the lane, sweeping
    preBack.push(() => { const a = sm(Ch - 0.2, Ch + 0.1, u); if (a > 0) { const sw = 0.12 * Math.sin(u * 5); x.save(); x.globalAlpha = a * 0.9; const g = x.createLinearGradient(0, by + BIKE_L, 0, 1500); g.addColorStop(0, rgba(VIOLET, 0.45)); g.addColorStop(1, rgba(VIOLET, 0)); x.fillStyle = g; x.beginPath(); x.moveTo(bx, by + 40); x.lineTo(bx - 260 + 300 * sw, 1500); x.lineTo(bx + 160 + 300 * sw, 1500); x.closePath(); x.fill(); x.restore(); } });
    void Mi;
  }
  if (id === "s6") {
    const No = at("s6", "not"), Ri = at("s6", "ride"), Sp = at("s6", "space"), Ou = at("s6", "out");
    const kc = sm(No - 0.3, Ou + 0.1, u);
    cbY = lerp(2000, A_FRONT + CAR_L + 16, kc); cbBrake = u > Sp;
    // bike rides into the gap, then up beside the car ahead
    const k1 = sm(Ri - 0.3, Sp, u), k2 = sm(Sp - 0.2, Ou, u);
    by = lerp(RIGHT_Y, A_FRONT + 60, lerp(k1 * 0.45, 1, k2)); bx = lerp(RIGHT_X, 645, k2); bAng = 0.08 * Math.sin(Math.PI * k1);
    L.push(() => streaks(cbX, cbY, sm(No - 0.3, No, u) * (1 - sm(Sp, Sp + 0.3, u))));
    L.push(() => track(cbX, cbY + CAR_L / 2, CAR_W + 50, CAR_L + 30, RED, sm(No - 0.2, No, u) * (1 - sm(Ou, Ou + 0.3, u)), "NOT STOPPING"));
    preBack.push(() => { const a = sm(Ri - 0.2, Ri + 0.1, u) * (1 - sm(Ou + 0.2, Ou + 0.5, u)); if (a > 0) { x.save(); x.globalAlpha = a; x.strokeStyle = GREEN; x.lineWidth = 12; x.lineCap = "round"; x.setLineDash([24, 18]); x.beginPath(); x.moveTo(RIGHT_X, RIGHT_Y); x.quadraticCurveTo(650, A_FRONT + CAR_L + 60, 645, A_FRONT + 80); x.stroke(); x.restore(); } });
    L.push(() => tag("INTO THE SPACE", 510, TY, GREEN, sm(Ri - 0.1, Ri + 0.15, u) * (1 - sm(Ou - 0.25, Ou - 0.05, u))));
    L.push(() => tag("OUT OF THE WAY", 510, TY, GREEN, sm(Ou - 0.1, Ou + 0.15, u)));
    L.push(() => stamp("v", 840, 1020, back(Ou + 0.3, Ou + 0.6, u) * 0.7, GREEN));
  }
  if (id === "s7" || id === "s8") { bx = 645; by = A_FRONT + 60; cbY = A_FRONT + CAR_L + 16; }

  x.save(); x.translate(shake, 0); worldT();
  street(t, light);
  car(AX, A_FRONT, "#7d8580", false, false);
  car(870, 520, "#5b625e", false, false);       // traffic in the next lane (boxed in on that side)
  if (cbY < 1950) car(cbX, cbY, "#a3aba5", true, false);
  bike(bx, by, null, bAng);
  x.restore();
  cctv(t, id);
  x.save(); x.translate(shake, 0); worldT();
  // colour kept through the grade: brake lights, zones, bike outline, overlays
  const brakes = (X, Y) => glow(RED, 26, () => { x.fillStyle = RED; x.fillRect(X - CAR_W / 2 + 12, Y + CAR_L - 12, 44, 12); x.fillRect(X + CAR_W / 2 - 56, Y + CAR_L - 12, 44, 12); });
  brakes(AX, A_FRONT); brakes(870, 520); if (cbY < 1950 && cbBrake) brakes(cbX, cbY);
  preBack.forEach((f) => f());
  if (bOut) { x.save(); x.translate(bx, by + BIKE_L / 2); x.rotate(bAng); glow(bOut, 22, () => { x.strokeStyle = bOut; x.lineWidth = 6; rr(-BIKE_W / 2 - 34, -BIKE_L / 2 - 14, BIKE_W + 68, BIKE_L + 28, 24); x.stroke(); }); x.restore(); }
  L.forEach((f) => f());
  x.restore();
  // traffic light on the pavement (top view: a box with three lamps), red the whole time
  x.fillStyle = "#111514"; rr(28, 470, 100, 270, 18); x.fill();
  glow(RED, 40, () => { x.fillStyle = RED; x.beginPath(); x.arc(78, 520, 30, 0, Math.PI * 2); x.fill(); });
  x.fillStyle = "#2a2f2d"; x.beginPath(); x.arc(78, 605, 30, 0, Math.PI * 2); x.fill(); x.beginPath(); x.arc(78, 690, 30, 0, Math.PI * 2); x.fill();
  bug(t);

  if (id === "s1") words(["NEVER STOP RIGHT", "BEHIND THE CAR"], RED, 400, 0.0, 1, 140, Math.max(flash(u, 0.05), flash(u, at("s1", "never")), flash(u, at("s1", "behind"))));
  if (id === "s7") {
    x.save(); x.fillStyle = "rgba(4,8,8,0.8)"; x.fillRect(0, 0, 1080, 1920); x.restore();
    words(["LEAVE SPACE."], ORANGE, 680, 0.0, 1, 170, flash(u, 0.05));
    words(["WATCH YOUR MIRROR."], ORANGE, 940, at("s7", "watch") - 0.05, 1, 140, flash(u, at("s7", "mirror")));
  }
  if (id === "s8") {
    x.save(); x.fillStyle = "rgba(4,8,8,0.9)"; x.fillRect(0, 0, 1080, 1920); x.restore();
    const [c1 = "DOWNLOAD", c2 = "APEX"] = BRAND.cta || [];
    words([c1], WHITE, 720, 0.1, 1, 130);
    words([c2], RED, 920, 0.25, 1, 170);
    if (BRAND.sub) tag(BRAND.sub, 510, 1110, GREEN, sm(0.5, 0.75, u), 50);
  }
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["stop-gap-cctv"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
