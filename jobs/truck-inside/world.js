// truck-inside (Apex 89, TikTok, NEVER) - TOP-DOWN MAP style: a clean sat-nav view of a junction at dusk, flat asphalt,
// lane paint, the truck and the rider seen from above. An articulated truck (cab + trailer that follows its hitch, so the
// trailer really cuts the corner) turns right into a side road. s2 it swings out wide and a gap opens on its right.
// s3 red: the rider rides up into that gap, the trailer sweeps across it, the cab's blind zone lights up, red X.
// s4-s6 green: the rider waits behind the trailer, the indicator blinks, the swept area is outlined, the truck
// finishes the turn and the rider then goes straight on, tick. Time only from hf-seek.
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
const VIOLET = "#b98cff", RED = "#ff4d4d", GREEN = "#62ff9a", ORANGE = "#ffb13b", WHITE = "#f4f7fa", CYAN = "#5ee7ff", BG = "#16191f";
const ASPH = "#2b2f37", PAINT = "rgba(240,240,230,0.8)";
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
      x.lineWidth = Math.max(12, px * 0.16); x.strokeStyle = BG; x.strokeText(p, 0, 0);
      x.shadowColor = color; x.shadowBlur = 20; x.fillStyle = flashK > 0.05 ? WHITE : color; x.fillText(p, 0, 0);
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
  X = cl(X, 80 + w / 2, 925 - w / 2); Y = cl(Y, 260, 1360);
  x.translate(X, Y); x.scale(s, s); x.globalAlpha = Math.min(1, a * 1.5);
  x.fillStyle = "rgba(22,25,31,0.94)"; rr(-w / 2, -h / 2, w, h, 8); x.fill();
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

// ---------- the junction (main road runs up, side road goes off to the right) ----------
const RL = 380, RR = 760, CL = 570, SR0 = 420, SR1 = 760, SC = 590;
function junction() {
  x.fillStyle = "#1e3328"; x.fillRect(0, 0, 1080, 1920);                  // verges
  x.save(); x.fillStyle = "rgba(255,255,255,0.03)"; for (let i = 0; i < 60; i++) { x.fillRect((i * 173) % 1080, (i * 331) % 1920, 40, 40); } x.restore();
  x.fillStyle = ASPH; x.fillRect(RL, 0, RR - RL, 1920); x.fillRect(RR - 2, SR0, 1100 - RR, SR1 - SR0);
  // kerb radius at the inside corner
  x.fillStyle = ASPH; x.beginPath(); x.moveTo(RR, SR1); x.lineTo(RR + 80, SR1); x.arc(RR + 80, SR1 + 80, 80, -Math.PI / 2, Math.PI, true); x.closePath(); x.fill();
  x.strokeStyle = "rgba(200,200,200,0.5)"; x.lineWidth = 6;
  x.beginPath(); x.moveTo(RR, 1920); x.lineTo(RR, SR1 + 80); x.arc(RR + 80, SR1 + 80, 80, Math.PI, -Math.PI / 2); x.lineTo(1080, SR1); x.stroke();
  x.beginPath(); x.moveTo(RR, 0); x.lineTo(RR, SR0); x.lineTo(1080, SR0); x.stroke();
  x.beginPath(); x.moveTo(RL, 0); x.lineTo(RL, 1920); x.stroke();
  // centre lines
  x.strokeStyle = PAINT; x.lineWidth = 6; x.setLineDash([40, 34]);
  x.beginPath(); x.moveTo(CL, 1920); x.lineTo(CL, SR1 + 40); x.moveTo(CL, SR0 - 40); x.lineTo(CL, 0); x.stroke();
  x.beginPath(); x.moveTo(RR + 40, SC); x.lineTo(1080, SC); x.stroke(); x.setLineDash([]);
  // stop line on the side road and a giveway triangle feel
  x.lineWidth = 8; x.beginPath(); x.moveTo(RR + 20, SR0 + 10); x.lineTo(RR + 20, SC - 10); x.stroke();
}

// ---------- truck path, sampled every 2 px ----------
const PTS = (() => {
  const P = [];
  const seg = (ax, ay, bx, by) => { const L = Math.hypot(bx - ax, by - ay), n = Math.ceil(L / 2); for (let i = 0; i < n; i++) P.push([lerp(ax, bx, i / n), lerp(ay, by, i / n)]); };
  seg(665, 1500, 665, 930);
  // swing out: ease to x 600
  for (let i = 0; i < 70; i++) { const k = i / 70, e = k * k * (3 - 2 * k); P.push([lerp(665, 600, e), lerp(930, 790, k)]); }
  // right turn, centre (600 + R, 790), R = 180 -> ends heading east at y 610
  const R = 180, cx = 600 + R, cy = 790;
  for (let i = 0; i <= 140; i++) { const th = Math.PI + (i / 140) * (Math.PI / 2); P.push([cx + R * Math.cos(th), cy + R * Math.sin(th)]); }
  seg(780, 610, 1700, 610);
  // arc-length table
  const A = [0]; for (let i = 1; i < P.length; i++) A.push(A[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  return { P, A };
})();
function pos(s) {
  const { P, A } = PTS; s = cl(s, 0, A[A.length - 1]);
  let lo = 0, hi = A.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (A[m] <= s) lo = m; else hi = m; }
  const k = (s - A[lo]) / Math.max(1e-6, A[hi] - A[lo]);
  return [lerp(P[lo][0], P[hi][0], k), lerp(P[lo][1], P[hi][1], k)];
}
const CAB = 100, TRL = 300, TW = 74;
// trailer rear position for a cab-front arc length s: integrate the hitch from the start (deterministic)
function truckAt(s) {
  const head = (q) => { const a = pos(q), b = pos(q - 4); return Math.atan2(a[1] - b[1], a[0] - b[0]); };
  const s0 = 300;   // cab front where the integration starts (straight road, so the trailer is straight behind)
  let H = pos(s0 - CAB), Rr = [H[0], H[1] + TRL];
  for (let q = s0; q <= s; q += 3) { H = pos(q - CAB); const dx = H[0] - Rr[0], dy = H[1] - Rr[1], L = Math.hypot(dx, dy); Rr = [H[0] - (dx / L) * TRL, H[1] - (dy / L) * TRL]; }
  H = pos(s - CAB);
  return { F: pos(s), H, R: Rr, hc: head(s) };
}
function drawTruck(T, col, blink) {
  const { F, H, R, hc } = T;
  // trailer: rectangle from R to H
  const ta = Math.atan2(H[1] - R[1], H[0] - R[0]);
  x.save(); x.translate(R[0], R[1]); x.rotate(ta);
  x.fillStyle = "#d9dde3"; x.strokeStyle = col; x.lineWidth = 5; x.shadowColor = col; x.shadowBlur = 10;
  rr(-6, -TW / 2, TRL + 18, TW, 6); x.fill(); x.stroke();
  x.shadowBlur = 0; x.strokeStyle = "rgba(0,0,0,0.15)"; x.lineWidth = 3; for (let i = 1; i < 6; i++) { x.beginPath(); x.moveTo((TRL * i) / 6, -TW / 2 + 6); x.lineTo((TRL * i) / 6, TW / 2 - 6); x.stroke(); }
  x.restore();
  // cab
  x.save(); x.translate(F[0], F[1]); x.rotate(hc);
  x.fillStyle = "#3c74c9"; x.strokeStyle = col; x.lineWidth = 5; x.shadowColor = col; x.shadowBlur = 10;
  rr(-CAB, -TW / 2 + 4, CAB, TW - 8, 10); x.fill(); x.stroke();
  x.fillStyle = "#9fd3ff"; x.shadowBlur = 0; rr(-30, -TW / 2 + 10, 22, TW - 20, 4); x.fill();
  // right indicators (front + rear of cab) blink
  if (blink) { x.fillStyle = ORANGE; x.shadowColor = ORANGE; x.shadowBlur = 24; x.beginPath(); x.arc(-6, TW / 2 - 6, 10, 0, Math.PI * 2); x.fill(); x.beginPath(); x.arc(-CAB + 6, TW / 2 - 6, 10, 0, Math.PI * 2); x.fill(); }
  x.restore();
  if (blink) { x.save(); x.translate(R[0], R[1]); x.rotate(ta); x.fillStyle = ORANGE; x.shadowColor = ORANGE; x.shadowBlur = 24; x.beginPath(); x.arc(0, TW / 2 - 8, 10, 0, Math.PI * 2); x.fill(); x.restore(); }
  void H;
}
// rider seen from above, heading up (ang = 0 means north)
function rider(X, Y, col, ang = 0, a = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(X, Y); x.rotate(ang);
  x.fillStyle = "#111"; x.strokeStyle = col; x.lineWidth = 4; x.shadowColor = col; x.shadowBlur = 18;
  rr(-12, -44, 24, 88, 12); x.fill(); x.stroke();
  x.fillStyle = col; x.beginPath(); x.arc(0, 2, 15, 0, Math.PI * 2); x.fill();            // helmet
  x.strokeStyle = col; x.lineWidth = 6; x.beginPath(); x.moveTo(-26, -22); x.lineTo(26, -22); x.stroke();   // bars
  x.restore();
}
// area the trailer swept from s0 to s1 (drawn as the union of trailer footprints)
function swept(s0, s1, col, a, fill) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a;
  for (let s = s0; s <= s1; s += 24) {
    const { H, R } = truckAt(s); const ta = Math.atan2(H[1] - R[1], H[0] - R[0]);
    x.save(); x.translate(R[0], R[1]); x.rotate(ta); x.fillStyle = rgba(fill, 0.07); x.fillRect(0, -TW / 2, TRL, TW); x.restore();
  }
  x.restore();
  void col;
}
function blindZone(T, a) {
  if (a <= 0) return;
  const { H, R } = T; const ta = Math.atan2(H[1] - R[1], H[0] - R[0]);
  x.save(); x.globalAlpha = a; x.translate(R[0], R[1]); x.rotate(ta);
  x.fillStyle = rgba(RED, 0.28 + 0.12 * Math.sin(curU * 10)); x.strokeStyle = RED; x.lineWidth = 4; x.setLineDash([12, 8]);
  x.beginPath(); x.moveTo(0, TW / 2 + 4); x.lineTo(TRL, TW / 2 + 4); x.lineTo(TRL - 40, TW / 2 + 130); x.lineTo(-30, TW / 2 + 130); x.closePath(); x.fill(); x.stroke();
  x.restore();
}
function gapZone(a) {   // the gap the swing opens on the truck's right
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.strokeStyle = RED; x.lineWidth = 5; x.setLineDash([14, 10]); x.fillStyle = rgba(RED, 0.18);
  x.beginPath(); x.rect(645, 800, 110, 300); x.fill(); x.stroke(); x.restore();
}

function frame(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  const L = [];
  let s = 400, col = WHITE, blink = Math.floor(t * 2.6) % 2 === 0, rx = 665, ry = 1220, rc = VIOLET, rang = 0, ra = 1;
  let gapA = 0, blindA = 0, sweptA = 0, sweptC = RED, sw0 = 640, sw1 = 640;

  if (id === "s1") { s = lerp(300, 430, sm(0, d, u)); ra = 0; L.push(() => tag("TRUCK TURNING RIGHT", 510, 1150, ORANGE, sm(0.3, 0.6, u) * (1 - sm(1.0, 1.2, u)), 46)); }
  if (id === "s2") {
    const Sw = at("s2", "swings", 1, 0.15), Tu = at("s2", "turns", 1, 0.5), Ga = at("s2", "gap", 1, 0.85);
    s = lerp(430, 725, sm(Sw - 0.1, Tu, u)); rx = 712; ry = lerp(1420, 1300, sm(0, d, u)); ra = sm(0, 0.4, u); gapA = sm(Ga - 0.3, Ga + 0.1, u);
    L.push(() => tag("SWINGS OUT WIDE", 510, TY, RED, sm(Sw - 0.15, Sw + 0.1, u) * (1 - sm(Ga - 0.25, Ga - 0.05, u)), 62));
    L.push(() => tag("A GAP OPENS", 510, TY, RED, sm(Ga - 0.15, Ga + 0.1, u), 68));
  }
  if (id === "s3") {
    const Tr = at("s3", "trailer", 1, 0.05), Cu = at("s3", "cuts", 1, 0.15), Dr = at("s3", "driver", 1, 0.55), Th = at("s3", "there", 1, 0.9);
    col = RED; rc = RED; s = lerp(725, 1100, sm(Tr, Dr + 0.6, u));
    rx = 712; ry = lerp(1300, 860, sm(0, Cu + 0.6, u));
    sweptA = sm(Cu, Cu + 0.4, u); sw0 = 725; sw1 = s; blindA = sm(Dr - 0.2, Dr + 0.1, u);
    L.push(() => tag("TRAILER CUTS ACROSS", 510, TY, RED, sm(Cu - 0.15, Cu + 0.1, u) * (1 - sm(Dr - 0.25, Dr - 0.05, u)), 56));
    L.push(() => tag("DRIVER MAY NOT SEE YOU", 510, TY, RED, sm(Dr - 0.15, Dr + 0.1, u), 50));
    L.push(() => stampX(712, 750, sm(Th, Th + 0.3, u)));
  }
  if (id >= "s4") { col = WHITE; rc = GREEN; rx = 640; }
  if (id === "s4") {
    const St = at("s4", "stay", 1, 0.2), Wa = at("s4", "wait", 1, 0.55);
    s = 725; ry = lerp(1340, 1290, sm(St, Wa, u));
    L.push(() => tag("STAY BACK", 510, TY, GREEN, sm(St - 0.15, St + 0.1, u) * (1 - sm(Wa - 0.25, Wa - 0.05, u)), 70));
    L.push(() => tag("WAIT BEHIND THE TRUCK", 510, TY, GREEN, sm(Wa - 0.15, Wa + 0.1, u), 50));
  }
  if (id === "s5") {
    const In = at("s5", "indicator", 1, 0.2), Ro = at("s5", "room", 1, 0.75);
    s = lerp(725, 1100, sm(In + 0.3, d, u)); ry = 1290; sweptA = sm(Ro - 0.6, Ro, u); sweptC = GREEN; sw0 = 725; sw1 = 1100;
    L.push(() => tag("WATCH THE INDICATOR", 510, TY, ORANGE, sm(In - 0.15, In + 0.1, u) * (1 - sm(Ro - 0.45, Ro - 0.25, u)), 52));
    L.push(() => tag("GIVE THE TRAILER ROOM", 510, TY, GREEN, sm(Ro - 0.35, Ro - 0.1, u), 50));
  }
  if (id === "s6") {
    const Pa = at("s6", "pass", 1, 0.1), Fi = at("s6", "finished", 1, 0.6);
    s = lerp(1100, 1600, sm(0, Fi, u)); blink = false; rx = lerp(640, 665, sm(Fi - 0.2, Fi + 0.4, u)); ry = lerp(1290, 760, sm(Fi - 0.1, d + 0.4, u));
    L.push(() => tag("TURN DONE? NOW PASS", 510, TY, GREEN, sm(Pa - 0.15, Pa + 0.1, u), 52));
    L.push(() => check(860, 1040, sm(Fi + 0.3, Fi + 0.6, u)));
  }
  if (id === "s7" || id === "s8") { s = 1600; ra = 0; }

  // the template's caption pill sits at y ~1240-1340: lift the map 110 px
  x.fillStyle = "#1e3328"; x.fillRect(0, 0, 1080, 1920);
  x.save(); x.translate(0, -110);
  junction();
  const T = truckAt(s);
  swept(sw0, sw1, sweptC, sweptA, sweptC);
  gapZone(gapA);
  blindZone(T, blindA);
  drawTruck(T, col, blink);
  rider(rx, ry, rc, rang, ra);
  x.restore();
  L.forEach((fn) => fn());
  void d;

  if (id === "s1") words(["NEVER PASS A", "TURNING TRUCK", "ON THE INSIDE"], RED, 400, -0.6, 1, 115, Math.max(flash(u, at("s1", "never", 1, 0.3)), flash(u, at("s1", "inside", 1, 0.85))));
  if (id === "s7") {
    x.save(); x.fillStyle = rgba(BG, 0.92); x.fillRect(0, 0, 1080, 1920); x.restore();
    words(["STAY BACK."], ORANGE, 660, 0.0, 1, 150, flash(u, at("s7", "back", 1, 0.3)));
    words(["LET IT TURN."], ORANGE, 900, at("s7", "let", 1, 0.5) - 0.05, 1, 150, flash(u, at("s7", "turn", 1, 0.85)));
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
window.__hf.buildReady["truck-inside"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
