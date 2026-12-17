// disc-lock (Apex 76, TikTok, NEVER) - COMIC BOOK style: yellow halftone page, black ink outlines, a panel frame,
// onomatopoeia bursts. Side view of a bike with a red disc lock on the front brake disc.
// s2-s3 red: engine starts, the bike pulls away, the lock rides round with the wheel into the fork, the wheel stops dead,
// stoppie, the bike goes down, CRASH burst + red X. s4-s6 green: an orange coiled reminder cable runs from the lock to
// the handlebar, a gloved hand reaches the bars and meets the cable, the lock comes off first, then the bike rides away.
// Time only from hf-seek.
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
const RED = "#ff3b3b", GREEN = "#2fe06a", VIOLET = "#b9a2ff", ORANGE = "#ff9a1f", WHITE = "#ffffff", INK = "#111111", PAGE = "#ffd84a", PAGE2 = "#ffbf2e";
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
      x.lineWidth = Math.max(14, px * 0.2); x.strokeStyle = INK; x.strokeText(p, 0, 0);
      x.fillStyle = flashK > 0.05 ? WHITE : color; x.fillText(p, 0, 0);
      x.restore();
      X += ws[i] + sp; wi++;
    });
    y += px * 1.06;
  });
  x.restore();
}
const TY = 330;
function tag(txt, X, Y, color, a, px = 56) {   // comic caption box: ink fill, colored words, white border
  if (a <= 0) return;
  x.save(); x.font = FONT(px);
  const w = x.measureText(txt).width + 60, h = px * 1.6, s = 0.7 + 0.3 * back(0, 1, a);
  X = cl(X, 80 + w / 2, 925 - w / 2); Y = cl(Y, 300, 1360);
  x.translate(X, Y); x.rotate(-0.025); x.scale(s, s); x.globalAlpha = Math.min(1, a * 1.5);
  x.fillStyle = INK; rr(-w / 2, -h / 2, w, h, 10); x.fill();
  x.strokeStyle = color; x.lineWidth = 6; rr(-w / 2 + 8, -h / 2 + 8, w - 16, h - 16, 6); x.stroke();
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = color; x.fillText(txt, 0, 3);
  x.restore();
}
function burst(txt, X, Y, color, a, px = 90, rot = -0.12) {   // jagged onomatopoeia star
  if (a <= 0) return;
  x.save(); x.translate(X, Y); x.rotate(rot); const s = 0.4 + 0.6 * back(0, 1, a); x.scale(s, s); x.globalAlpha = cl(a * 1.6);
  x.font = FONT(px); const w = x.measureText(txt).width;
  const Rx = w * 0.75 + 40, Ry = px * 1.25;
  x.beginPath();
  for (let i = 0; i < 28; i++) { const an = (i / 28) * Math.PI * 2, k = i % 2 ? 0.72 : 1; const px2 = Math.cos(an) * Rx * k, py2 = Math.sin(an) * Ry * k; i ? x.lineTo(px2, py2) : x.moveTo(px2, py2); }
  x.closePath(); x.fillStyle = WHITE; x.fill(); x.lineWidth = 10; x.strokeStyle = INK; x.stroke();
  x.textAlign = "center"; x.textBaseline = "middle"; x.lineJoin = "round"; x.lineWidth = 16; x.strokeStyle = INK; x.strokeText(txt, 0, 4);
  x.fillStyle = color; x.fillText(txt, 0, 4);
  x.restore();
}

// ---------- page ----------
const GY = 1240;
const K = 1.35;          // round 2: bike 35% bigger so the lock reads; the road scrolls instead of the bike leaving frame
let roadOff = 0;
function page() {
  const g = x.createRadialGradient(520, 880, 60, 520, 880, 1150); g.addColorStop(0, PAGE); g.addColorStop(1, PAGE2);
  x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
  x.fillStyle = "rgba(200,110,0,0.22)";               // halftone dots, bigger toward the corners
  for (let j = 0; j < 56; j++) for (let i = 0; i < 32; i++) {
    const X = i * 36 + (j % 2) * 18, Y = j * 36, r = 2 + 6 * cl(Math.hypot(X - 520, Y - 880) / 1100);
    x.beginPath(); x.arc(X, Y, r, 0, Math.PI * 2); x.fill();
  }
  // road strip + kerb
  x.fillStyle = "#3a3a3a"; x.fillRect(0, GY, 1080, 260);
  x.fillStyle = INK; x.fillRect(0, GY - 6, 1080, 12);
  x.fillStyle = WHITE; for (let i = 0; i < 10; i++) x.fillRect(i * 140 - 20 - (((roadOff % 140) + 140) % 140), GY + 120, 80, 14);
  // panel frame
  x.strokeStyle = INK; x.lineWidth = 16; x.strokeRect(34, 236, 1012, 1340);
}
function ink(pts, col, w = 8, close = false, fill = null) {
  x.beginPath(); pts.forEach(([X, Y], i) => (i ? x.lineTo(X, Y) : x.moveTo(X, Y))); if (close) x.closePath();
  if (fill) { x.fillStyle = fill; x.fill(); }
  x.lineJoin = "round"; x.lineCap = "round"; x.strokeStyle = INK; x.lineWidth = w + 8; x.stroke();
  if (col !== INK) { x.strokeStyle = col; x.lineWidth = w; x.stroke(); }
}
const R = 95, LA0 = Math.PI / 2;
// origin = front tyre contact point; the bike faces right and extends to the left
function lockPos(ang) { return [58 * Math.cos(LA0 + ang), -R + 58 * Math.sin(LA0 + ang)]; }
function wheel(cx, ang, disc) {
  x.save(); x.translate(cx, -R);
  x.strokeStyle = INK; x.lineWidth = 26; x.beginPath(); x.arc(0, 0, R - 13, 0, Math.PI * 2); x.stroke();
  x.strokeStyle = "#555"; x.lineWidth = 4; x.beginPath(); x.arc(0, 0, R - 2, 0, Math.PI * 2); x.stroke();
  x.fillStyle = WHITE; x.beginPath(); x.arc(0, 0, R - 26, 0, Math.PI * 2); x.fill();
  x.rotate(ang);
  if (disc) {
    x.fillStyle = "#c9c9c9"; x.beginPath(); x.arc(0, 0, 62, 0, Math.PI * 2); x.fill(); x.lineWidth = 6; x.strokeStyle = INK; x.stroke();
    x.fillStyle = "#777"; for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; x.beginPath(); x.arc(Math.cos(a) * 46, Math.sin(a) * 46, 5, 0, Math.PI * 2); x.fill(); }
  }
  x.strokeStyle = INK; x.lineWidth = 7;
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; x.beginPath(); x.moveTo(Math.cos(a) * 16, Math.sin(a) * 16); x.lineTo(Math.cos(a) * (R - 28), Math.sin(a) * (R - 28)); x.stroke(); }
  x.fillStyle = INK; x.beginPath(); x.arc(0, 0, 15, 0, Math.PI * 2); x.fill();
  x.restore();
}
function lockShape(X, Y, a, col) {
  x.save(); x.translate(X, Y); x.globalAlpha = a;
  x.lineWidth = 14; x.strokeStyle = INK; x.beginPath(); x.arc(0, -16, 17, Math.PI, 0); x.stroke();
  x.lineWidth = 7; x.strokeStyle = "#ddd"; x.beginPath(); x.arc(0, -16, 17, Math.PI, 0); x.stroke();
  x.fillStyle = col; rr(-28, -18, 56, 42, 8); x.fill(); x.lineWidth = 6; x.strokeStyle = INK; x.stroke();
  x.fillStyle = INK; x.beginPath(); x.arc(0, 2, 6, 0, Math.PI * 2); x.fill();
  x.restore();
}
const BAR = [-40, -352];
function cable(L, k, a) {   // orange coiled cable from the lock L to the handlebar, drawn up to k
  if (a <= 0 || k <= 0) return;
  const N = 60, pts = [];
  for (let i = 0; i <= N * k; i++) {
    const t = i / N, X = lerp(L[0], BAR[0], t) + Math.sin(t * Math.PI * 16) * 13 * Math.sin(t * Math.PI), Y = lerp(L[1], BAR[1], t) - Math.sin(t * Math.PI) * 60;
    pts.push([X, Y]);
  }
  x.save(); x.globalAlpha = a;
  x.beginPath(); pts.forEach(([X, Y], i) => (i ? x.lineTo(X, Y) : x.moveTo(X, Y)));
  x.lineCap = "round"; x.lineJoin = "round"; x.strokeStyle = INK; x.lineWidth = 15; x.stroke(); x.strokeStyle = ORANGE; x.lineWidth = 8; x.stroke();
  if (k >= 1) { x.fillStyle = ORANGE; x.strokeStyle = INK; x.lineWidth = 5; x.beginPath(); x.arc(BAR[0], BAR[1], 13, 0, Math.PI * 2); x.fill(); x.stroke(); }
  x.restore();
}
// bx = front contact x; ang = wheel turn; pitch = stoppie; fall 0..1 = lying down; lockA = lock alpha; lift = lock taken off
function bike(bx, ang, pitch, fall, col, lockA, lockCol, cab, lift) {
  x.save(); x.translate(bx, GY); x.rotate(pitch); x.scale(1, 1 - 0.6 * fall); x.rotate(-0.08 * fall); x.scale(K, K);
  // body
  ink([[-240, -140], [-440, -150]], "#9a9a9a", 12);                                                          // exhaust
  ink([[-340, -R], [-230, -165]], INK, 10);                                                                // swingarm
  ink([[-260, -250], [-120, -250], [-120, -140], [-260, -140]], INK, 6, true, "#8c8c8c");                 // engine
  ink([[-60, -290], [-230, -165], [-262, -270]], INK, 10);                                                   // frame
  ink([[-262, -290], [-430, -296], [-452, -268], [-262, -262]], INK, 6, true, "#2a2a2a");                  // seat + tail
  ink([[-90, -300], [-150, -338], [-252, -326], [-262, -282], [-110, -270]], INK, 6, true, col);           // tank
  wheel(-340, ang, false);
  wheel(0, ang, true);
  ink([[0, -R], [-60, -300]], "#cfcfcf", 12);                                                                // fork
  ink([[-60, -300], [-92, -342], [-20, -356]], INK, 10);                                                     // bars
  x.fillStyle = WHITE; x.strokeStyle = INK; x.lineWidth = 6; x.beginPath(); x.arc(-28, -292, 18, 0, Math.PI * 2); x.fill(); x.stroke();   // headlight
  const L = lockPos(ang);
  cable(L, cab, lockA * (1 - lift));
  if (lockA > 0) lockShape(L[0] + lift * 260, L[1] - lift * 420, lockA * (1 - sm(0.6, 1, lift)), lockCol);
  x.restore();
}
function speedLines(X, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.strokeStyle = INK; x.lineCap = "round";
  for (let i = 0; i < 6; i++) { x.lineWidth = 8 - i * 0.6; const y = GY - 470 - i * 45; x.beginPath(); x.moveTo(X - 560 + (i % 2) * 60, y); x.lineTo(X - 380 + (i % 3) * 40, y); x.stroke(); }
  x.restore();
}
function puffs(X, a, u) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.fillStyle = WHITE; x.strokeStyle = INK; x.lineWidth = 6;
  for (let i = 0; i < 4; i++) { const k = (u * 1.6 + i * 0.25) % 1; x.beginPath(); x.arc(X - 600 - k * 60, GY - 200 - k * 120, 14 + k * 26, 0, Math.PI * 2); x.fill(); x.stroke(); }
  x.restore();
}
function glove(X, Y, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(X, Y); x.rotate(-0.5);
  ink([[0, 0], [170, -120]], INK, 46);                                   // forearm (jacket sleeve)
  x.fillStyle = "#2b2b2b"; rr(-46, -30, 80, 64, 22); x.fill(); x.lineWidth = 8; x.strokeStyle = INK; x.stroke();
  x.restore();
}
function stampX(X, Y, a) {
  if (a <= 0) return;
  x.save(); x.translate(X, Y); const s = 1.6 - 0.6 * back(0, 1, a); x.scale(s, s); x.globalAlpha = cl(a * 1.3);
  x.lineCap = "round"; x.strokeStyle = INK; x.lineWidth = 40;
  x.beginPath(); x.moveTo(-80, -80); x.lineTo(80, 80); x.moveTo(80, -80); x.lineTo(-80, 80); x.stroke();
  x.strokeStyle = RED; x.lineWidth = 26; x.stroke(); x.restore();
}
function check(X, Y, a) {
  if (a <= 0) return;
  x.save(); x.translate(X, Y); const s = 0.6 + 0.4 * back(0, 1, a); x.scale(s, s); x.globalAlpha = cl(a * 1.3);
  x.lineCap = "round"; x.lineJoin = "round";
  x.beginPath(); x.moveTo(-70, 0); x.lineTo(-20, 50); x.lineTo(80, -60);
  x.strokeStyle = INK; x.lineWidth = 40; x.stroke(); x.strokeStyle = GREEN; x.lineWidth = 26; x.stroke(); x.restore();
}

const BX0 = 640;
const MV = (a) => { roadOff = R * K * a; return BX0 + 0.3 * R * K * a; };   // bike creeps, road scrolls                     // front contact x when parked
const HIT = (240 / 180) * Math.PI - Math.PI / 2;   // wheel turn that brings the lock from the bottom to the fork
function frame(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  roadOff = 0;
  let bx = BX0, ang = 0, pitch = 0, fall = 0, col = RED, lockA = 1, lockCol = RED, cab = 0, lift = 0, sl = 0, pu = 0;
  const L = [];

  if (id === "s1") { L.push(() => burst("CLICK", 860, 900, RED, sm(at("s1", "lock", 1, 0.4) - 0.1, at("s1", "lock", 1, 0.4) + 0.2, u) * (1 - sm(at("s1", "never", 1, 0.5) - 0.2, at("s1", "never", 1, 0.5), u)), 64, 0.1)); }
  if (id === "s2") {
    const St = at("s2", "start", 1, 0.3), Pu = at("s2", "pull", 1, 0.75);
    pu = sm(St, St + 0.2, u);
    const k = sm(Pu - 0.05, d + 0.4, u); ang = HIT * 0.45 * k; bx = MV(ang); sl = k;
    L.push(() => burst("VROOM", 300, 870, RED, sm(St - 0.05, St + 0.2, u) * (1 - sm(Pu - 0.1, Pu + 0.1, u)), 78));
    L.push(() => tag("ENGINE ON", 510, TY, RED, sm(St - 0.1, St + 0.15, u) * (1 - sm(Pu - 0.25, Pu - 0.05, u)), 66));
    L.push(() => tag("PULLS AWAY", 510, TY, RED, sm(Pu - 0.1, Pu + 0.15, u), 66));
  }
  if (id === "s3") {
    const Hi = at("s3", "hits", 1, 0.15), Sp = at("s3", "stops", 1, 0.45), Dn = at("s3", "down", 1, 0.85);
    const k = 0.45 + 0.55 * sm(-0.3, Hi, u); ang = HIT * k; bx = MV(ang); sl = 1 - sm(Hi, Hi + 0.2, u); pu = 1;
    pitch = 0.32 * sm(Hi, Sp, u) * (1 - sm(Dn - 0.3, Dn, u)); fall = sm(Dn - 0.3, Dn + 0.15, u);
    L.push(() => tag("LOCK HITS FORK", 510, TY, RED, sm(Hi - 0.1, Hi + 0.15, u) * (1 - sm(Sp - 0.25, Sp - 0.05, u)), 62));
    L.push(() => tag("WHEEL STOPS DEAD", 510, TY, RED, sm(Sp - 0.1, Sp + 0.15, u) * (1 - sm(Dn - 0.25, Dn - 0.05, u)), 56));
    L.push(() => tag("BIKE GOES DOWN", 510, TY, RED, sm(Dn - 0.1, Dn + 0.15, u), 60));
    L.push(() => burst("CLANG!", 780, 760, RED, sm(Hi - 0.05, Hi + 0.15, u) * (1 - sm(Dn - 0.3, Dn - 0.1, u)), 70, 0.12));
    L.push(() => burst("CRASH!", 520, 800, RED, sm(Dn, Dn + 0.2, u), 96));
    L.push(() => stampX(780, 640, sm(Dn + 0.25, Dn + 0.55, u)));
  }
  if (["s4", "s5", "s6", "s7", "s8"].includes(id)) { col = GREEN; }
  if (id === "s4") {
    const Ca = at("s4", "cable", 1, 0.5), Ha = at("s4", "handlebar", 1, 0.8);
    cab = sm(Ca - 0.5, Ha + 0.2, u);
    L.push(() => tag("REMINDER CABLE", 510, TY, ORANGE, sm(Ca - 0.6, Ca - 0.35, u) * (1 - sm(Ha - 0.25, Ha - 0.05, u)), 60));
    L.push(() => tag("LOCK TO HANDLEBAR", 510, TY, GREEN, sm(Ha - 0.1, Ha + 0.15, u), 54));
  }
  if (id === "s5") {
    const Gr = at("s5", "grab", 1, 0.25), Se = at("s5", "seeing", 1, 0.75);
    cab = 1;
    const gk = sm(-0.1, Gr + 0.3, u);
    L.push(() => glove(BX0 + K * BAR[0] + lerp(260, 40, gk), GY + K * BAR[1] + lerp(-260, -40, gk), sm(-0.2, 0.2, u)));
    L.push(() => tag("HAND ON THE BARS", 510, TY, GREEN, sm(Gr - 0.1, Gr + 0.15, u) * (1 - sm(Se - 0.25, Se - 0.05, u)), 56));
    L.push(() => tag("YOU SEE IT", 510, TY, ORANGE, sm(Se - 0.1, Se + 0.15, u), 72));
    L.push(() => burst("!", BX0 + K * BAR[0] - 150, GY + K * BAR[1] - 130, ORANGE, sm(Se - 0.05, Se + 0.2, u), 110, 0));
  }
  if (id === "s6") {
    const Of = at("s6", "off", 1, 0.3), St = at("s6", "start", 1, 0.7);
    cab = 1; lift = sm(Of - 0.3, Of + 0.4, u);
    const k = sm(St, d + 0.6, u); ang = 2.2 * k; bx = MV(ang); sl = k; pu = sm(St, St + 0.2, u);
    L.push(() => tag("LOCK OFF FIRST", 510, TY, GREEN, sm(Of - 0.4, Of - 0.15, u) * (1 - sm(St - 0.25, St - 0.05, u)), 62));
    L.push(() => tag("THEN START", 510, TY, GREEN, sm(St - 0.1, St + 0.15, u), 70));
    L.push(() => check(300, 640, sm(St + 0.3, St + 0.6, u)));
  }
  if (id === "s7" || id === "s8") { lockA = 0; }

  page();
  speedLines(bx, sl);
  puffs(bx, pu * (id === "s3" ? 1 - fall : 1), u);
  bike(bx, ang, pitch, fall, col, lockA, lockCol, cab, lift);
  L.forEach((fn) => fn());

  if (id === "s1") words(["NEVER RIDE OFF", "WITH THE LOCK ON"], RED, 470, -0.6, 1, 150, Math.max(flash(u, at("s1", "never", 1, 0.5)), flash(u, at("s1", "forget", 1, 0.85))));
  if (id === "s7") {
    x.save(); x.fillStyle = "rgba(17,17,17,0.92)"; x.fillRect(0, 0, 1080, 1920); x.restore();
    words(["LOCK OFF."], ORANGE, 660, 0.0, 1, 170, flash(u, at("s7", "off", 1, 0.3)));
    words(["THEN RIDE."], ORANGE, 900, at("s7", "then", 1, 0.55) - 0.05, 1, 170, flash(u, at("s7", "ride", 1, 0.8)));
  }
  if (id === "s8") {
    x.save(); x.fillStyle = "rgba(17,17,17,0.96)"; x.fillRect(0, 0, 1080, 1920); x.restore();
    const [c1 = "DOWNLOAD", c2 = "APEX"] = BRAND.cta || [];
    words([c1], WHITE, 720, 0.1, 1, 130);
    words([c2], RED, 920, 0.25, 1, 170);
    if (BRAND.sub) tag(BRAND.sub, 510, 1110, GREEN, sm(0.5, 0.75, u), 50);
  }
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["disc-lock"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
