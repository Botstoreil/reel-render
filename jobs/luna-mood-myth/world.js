// luna-mood-myth (Luna 35) - NIGHT SKY storybook style, helpers copied from luna-good-days.
// Story: told your mood swings are all in your head? never believe that myth -> you blame yourself, "dramatic" ->
// the same low days come back next month, you feel worse -> hormones shift across your cycle, many people feel it
// before their period -> log your mood daily, the low days start to make sense -> if mood gets in the way of your
// life, talk to a doctor -> it's real, be kind to yourself.
const { S, W, LEAD, BRAND = {} } = window.__EV;
const IDS = Object.keys(S);
const at = (id, word, n = 1, frac = 0.5) => {
  const k = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
  const hits = (W[id] ? W[id].words : []).filter((w) => k(w.text).startsWith(k(word)));
  if (!hits[n - 1]) return (S[id] ? S[id][1] : 2) * frac; // safe fallback, never break the render
  return hits[n - 1].start;
};
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const back = (a, b, x) => { const t = cl((x - a) / (b - a)); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const flash = (u, T) => Math.max(0, 1 - Math.abs(u - T) / 0.25);
const lerp = (a, b, k) => a + (b - a) * k;
const sceneOf = (t) => { let id = IDS[0]; for (const k of IDS) if (t >= S[k][0]) id = k; return { id, u: t - S[id][0] - LEAD, d: S[id][1] }; };
const on = (id, w, u, a = 0.1, b = 0.15, n = 1, frac = 0.5) => sm(at(id, w, n, frac) - a, at(id, w, n, frac) + b, u);

const RED = "#ff6f8a", GREEN = "#7ef0b0", VIOLET = "#c8a8ff", ORANGE = "#ffb86b", WHITE = "#ffffff", GOLD = "#ffe08a", DIM = "#6b5a99";
const CX = 510;
const cv = document.getElementById("world");
const x = cv.getContext("2d");
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const STARS = (() => { const r = rng(35), a = []; for (let i = 0; i < 140; i++) a.push([r() * 1080, r() * 1920, 0.8 + r() * 2.4, r() * 6.28]); return a; })();
function sky(t) {
  const g = x.createLinearGradient(0, 0, 0, 1920);
  g.addColorStop(0, "#120a2a"); g.addColorStop(0.55, "#22124a"); g.addColorStop(1, "#3a1a4f");
  x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
  for (const [sx, sy, r, p] of STARS) { x.globalAlpha = 0.35 + 0.35 * Math.sin(t * 1.7 + p); x.fillStyle = WHITE; x.beginPath(); x.arc(sx, sy, r, 0, 6.28); x.fill(); }
  x.globalAlpha = 1;
  x.fillStyle = "#2a1546"; x.beginPath(); x.moveTo(0, 1560); x.quadraticCurveTo(300, 1470, 620, 1540); x.quadraticCurveTo(880, 1600, 1080, 1520); x.lineTo(1080, 1920); x.lineTo(0, 1920); x.fill();
}
const FONT = (px) => `900 ${px}px Inter, Arial, sans-serif`;
function rr(X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
function mix(a, b, k) { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], k))).join(",")})`; }
function glow(c, b) { x.shadowColor = c; x.shadowBlur = b; }

let curU = 0;
function words(lines, color, cy, t0, a = 1, maxPx = 140, flashK = 0) {
  if (a <= 0) return;
  x.save(); x.textAlign = "center"; x.textBaseline = "middle";
  const sizes = lines.map((L) => { x.font = FONT(100); return Math.min(maxPx, (800 / x.measureText(L).width) * 100); });
  const tot = sizes.reduce((s, p) => s + p * 1.05, 0);
  let y = cy - tot / 2, wi = 0;
  lines.forEach((L, li) => {
    const px = sizes[li]; x.font = FONT(px);
    const parts = L.split(" "), sp = x.measureText(" ").width;
    const ws = parts.map((p) => x.measureText(p).width), full = ws.reduce((s, w) => s + w, 0) + sp * (parts.length - 1);
    let X = CX - full / 2; const Y = y + px * 0.52;
    parts.forEach((p, i) => {
      const k = back(t0 + wi * 0.07, t0 + wi * 0.07 + 0.32, curU), o = sm(t0 + wi * 0.07, t0 + wi * 0.07 + 0.12, curU);
      const s = 0.4 + 0.6 * k;
      x.save(); x.translate(X + ws[i] / 2, Y + (1 - k) * 40); x.scale(s, s); x.globalAlpha = a * o;
      x.lineWidth = px * 0.16; x.strokeStyle = "#120a2a"; x.lineJoin = "round"; x.strokeText(p, 0, 0);
      x.fillStyle = flashK > 0.05 ? mix(color, WHITE, flashK * 0.8) : color;
      glow(color, 18); x.fillText(p, 0, 0);
      x.restore();
      X += ws[i] + sp; wi++;
    });
    y += px * 1.05;
  });
  x.restore();
}
function tag(txt, X, Y, color, a, px = 42) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.font = FONT(px); x.textAlign = "center"; x.textBaseline = "middle";
  const w = x.measureText(txt).width + 44, s = 0.6 + 0.4 * cl(a);
  X = Math.min(X, 920 - w / 2); X = Math.max(X, 60 + w / 2);
  x.translate(X, Y); x.scale(s, s);
  x.fillStyle = "rgba(18,10,42,0.9)"; rr(-w / 2, -px * 0.75, w, px * 1.5, px * 0.75); x.fill();
  x.lineWidth = 5; x.strokeStyle = color; x.stroke();
  x.fillStyle = color; x.fillText(txt, 0, 3); x.restore();
}
function check(X, Y, s, a, c = GREEN) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s); x.lineCap = "round"; x.strokeStyle = c; x.lineWidth = 20; glow(c, 16);
  x.beginPath(); x.arc(0, 0, 70, 0, Math.PI * 2 * cl(a * 1.3)); x.stroke(); x.beginPath(); x.moveTo(-36, 4); x.lineTo(-10, 30); x.lineTo(38, -26); x.stroke(); x.restore();
}
function cross(X, Y, r, a, c = RED) {
  if (a <= 0) return;
  const k = cl(a);
  x.save(); x.strokeStyle = c; x.lineWidth = 22; x.lineCap = "round"; glow(c, 18);
  x.beginPath(); x.moveTo(X - r, Y - r); x.lineTo(X - r + 2 * r * cl(k * 2), Y - r + 2 * r * cl(k * 2)); x.stroke();
  if (k > 0.5) { const k2 = cl(k * 2 - 1); x.beginPath(); x.moveTo(X + r, Y - r); x.lineTo(X + r - 2 * r * k2, Y - r + 2 * r * k2); x.stroke(); }
  x.restore();
}
function moon(X, Y, r, a = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(X, Y);
  x.fillStyle = "#f4ecff"; glow("#f4ecff", 30); x.beginPath(); x.arc(0, 0, r, 0, 6.28); x.fill();
  x.shadowBlur = 0; x.fillStyle = "#22124a"; x.beginPath(); x.arc(r * 0.42, -r * 0.27, r * 0.86, 0, 6.28); x.fill();
  x.restore();
}

// ---- props for this reel ----
const STEP = 122, CW = 104;
const DX = (i) => CX - 3 * STEP + i * STEP;
function cell(i, Y, c, a, hi = 0) {
  if (a <= 0) return;
  const X = DX(i);
  x.save(); x.globalAlpha = cl(a);
  x.fillStyle = hi > 0 ? mix("#1a0f36", c, 0.25 * cl(hi)) : "rgba(18,10,42,0.88)"; rr(X - CW / 2, Y - CW / 2, CW, CW, 18); x.fill();
  x.lineWidth = 4 + 4 * cl(hi); x.strokeStyle = hi > 0 ? c : DIM; glow(c, 6 + 18 * cl(hi)); x.stroke();
  x.restore();
}
function phone(X, Y, w, h, a) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.fillStyle = "rgba(18,10,42,0.92)"; rr(X - w / 2, Y - h / 2, w, h, 54); x.fill();
  x.lineWidth = 8; x.strokeStyle = VIOLET; glow(VIOLET, 18); x.stroke();
  x.fillStyle = DIM; rr(X - 60, Y - h / 2 + 22, 120, 14, 7); x.fill(); x.restore();
}
// mood: 1 smile, 0 flat, -1 frown
function face(X, Y, r, mood, c, a = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.strokeStyle = c; x.lineWidth = 9; x.lineCap = "round"; glow(c, 12);
  x.fillStyle = "rgba(18,10,42,0.9)"; x.beginPath(); x.arc(X, Y, r, 0, 6.28); x.fill(); x.stroke();
  x.fillStyle = c; x.beginPath(); x.arc(X - r * 0.35, Y - r * 0.2, Math.max(4, r * 0.07), 0, 6.28); x.arc(X + r * 0.35, Y - r * 0.2, Math.max(4, r * 0.07), 0, 6.28); x.fill();
  x.beginPath();
  if (mood > 0) x.arc(X, Y + r * 0.1, r * 0.45, 0.3, Math.PI - 0.3);
  else if (mood < 0) x.arc(X, Y + r * 0.6, r * 0.4, Math.PI + 0.4, -0.4);
  else { x.moveTo(X - r * 0.32, Y + r * 0.38); x.lineTo(X + r * 0.32, Y + r * 0.38); }
  x.stroke();
  x.restore();
}
// a small storm cloud with a lightning bolt over a head
function cloud(X, Y, s, a, c = RED, bolt = 0) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s);
  x.fillStyle = "#3d2a66"; x.strokeStyle = c; x.lineWidth = 6; glow(c, 14);
  x.beginPath(); x.arc(-60, 10, 50, Math.PI * 0.5, Math.PI * 1.5); x.arc(-10, -30, 62, Math.PI, Math.PI * 1.85); x.arc(55, 0, 52, Math.PI * 1.3, Math.PI * 0.5); x.closePath(); x.fill(); x.stroke();
  if (bolt > 0) {
    x.globalAlpha = cl(a) * cl(bolt); x.fillStyle = GOLD; glow(GOLD, 24);
    x.beginPath(); x.moveTo(5, 50); x.lineTo(-25, 120); x.lineTo(0, 118); x.lineTo(-18, 185); x.lineTo(35, 100); x.lineTo(8, 102); x.lineTo(28, 50); x.closePath(); x.fill();
  }
  x.restore();
}
// a curved arrow from a tag back onto a face (blaming yourself)
function arcArrow(X0, Y0, X1, Y1, bend, k, c = RED) {
  if (k <= 0) return;
  x.save(); x.strokeStyle = c; x.fillStyle = c; x.lineWidth = 10; x.lineCap = "round"; glow(c, 14);
  const mx = (X0 + X1) / 2 + bend, my = (Y0 + Y1) / 2;
  const N = 24, e = cl(k);
  x.beginPath();
  let px = X0, py = Y0, qx = X0, qy = Y0;
  for (let i = 0; i <= N * e; i++) { const s = i / N; qx = px; qy = py; px = (1 - s) * (1 - s) * X0 + 2 * (1 - s) * s * mx + s * s * X1; py = (1 - s) * (1 - s) * Y0 + 2 * (1 - s) * s * my + s * s * Y1; if (i === 0) x.moveTo(px, py); else x.lineTo(px, py); }
  x.stroke();
  if (e > 0.9) { const an = Math.atan2(py - qy, px - qx); x.translate(px, py); x.rotate(an); x.beginPath(); x.moveTo(14, 0); x.lineTo(-16, -16); x.lineTo(-16, 16); x.closePath(); x.fill(); }
  x.restore();
}
// a soft wave over the cycle bar ("hormones shift")
function wave(X0, X1, Y, amp, k, c = VIOLET, ph = 0) {
  if (k <= 0) return;
  x.save(); x.strokeStyle = c; x.lineWidth = 10; x.lineCap = "round"; glow(c, 18);
  x.beginPath();
  const end = lerp(X0, X1, cl(k));
  for (let X = X0; X <= end; X += 6) { const s = (X - X0) / (X1 - X0); const Yv = Y - amp * Math.sin(s * Math.PI * 2 - 0.6 + ph * 0.15) * (0.7 + 0.3 * Math.sin(s * Math.PI * 4)); if (X === X0) x.moveTo(X, Yv); else x.lineTo(X, Yv); }
  x.stroke(); x.restore();
}
function mini(X, Y, s, c, a, ph = 0) {
  // small standing person icon
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y + Math.sin(ph) * 4); x.scale(s, s); x.fillStyle = c; x.strokeStyle = c; x.lineWidth = 12; x.lineCap = "round"; glow(c, 12);
  x.beginPath(); x.arc(0, -70, 26, 0, 6.28); x.fill();
  x.beginPath(); x.moveTo(-40, 50); x.quadraticCurveTo(-40, -30, 0, -30); x.quadraticCurveTo(40, -30, 40, 50); x.closePath(); x.fill();
  x.restore();
}
function doc(X, Y, s, a) {
  // a green medical cross in a circle + a chat bubble: "talk to a doctor"
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s);
  x.fillStyle = "rgba(18,10,42,0.9)"; x.strokeStyle = GREEN; x.lineWidth = 10; glow(GREEN, 18);
  x.beginPath(); x.arc(0, 0, 110, 0, 6.28); x.fill(); x.stroke();
  x.fillStyle = GREEN; rr(-22, -70, 44, 140, 10); x.fill(); rr(-70, -22, 140, 44, 10); x.fill();
  x.restore();
}
function bubble(X, Y, w, h, a, c = VIOLET) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.fillStyle = "rgba(18,10,42,0.92)"; x.strokeStyle = c; x.lineWidth = 7; glow(c, 14);
  rr(X - w / 2, Y - h / 2, w, h, 40); x.fill(); x.stroke();
  x.beginPath(); x.moveTo(X - w / 4, Y + h / 2 - 2); x.lineTo(X - w / 4 - 30, Y + h / 2 + 46); x.lineTo(X - w / 4 + 30, Y + h / 2 - 2); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = c; for (let i = -1; i <= 1; i++) { x.beginPath(); x.arc(X + i * 46, Y, 13, 0, 6.28); x.fill(); }
  x.restore();
}
function heart(X, Y, s, a, c = GOLD) {
  if (a <= 0) return;
  const k = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s * k, s * k); x.fillStyle = c; glow(c, 22);
  x.beginPath(); x.moveTo(0, 40); x.bezierCurveTo(-90, -20, -50, -90, 0, -45); x.bezierCurveTo(50, -90, 90, -20, 0, 40); x.fill();
  x.restore();
}

function draw(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  sky(t);
  const cut = 1 - sm(-LEAD, 0.22 - LEAD, u);
  const z = 1 + 0.035 * cl(u / Math.max(1, d)) + 0.05 * cut * cut;
  x.save(); x.translate(CX, 900); x.scale(z, z); x.translate(-CX, -900);

  if (id === "s1") {
    // a face under a storm cloud; "IN YOUR HEAD?" bubble; on "never" a red MYTH stamp is crossed out
    const Mo = on("s1", "mood", u, 0.05, 0.3), He = on("s1", "head", u, 0.05, 0.3), Ne = on("s1", "never", u, 0.05, 0.3), My = on("s1", "myth", u, 0.05, 0.35);
    face(CX, 860, 130, -1, VIOLET, sm(0, 0.25, u));
    cloud(CX, 640, 0.9, Mo, RED, Mo * (0.6 + 0.4 * Math.sin(u * 18)));
    tag("ALL IN YOUR HEAD?", CX, 1080, RED, He * (1 - 0.5 * Ne), 50);
    tag("MYTH", 780, 1200, RED, Ne, 64);
    cross(780, 1200, 70, My);
  }
  if (id === "s2") {
    // the face blames itself: DRAMATIC and MY FAULT tags arrow back onto it
    const Bl = on("s2", "blame", u, 0.05, 0.3), Dr = on("s2", "dramatic", u, 0.05, 0.3);
    face(CX, 880, 120, -1, RED, sm(0, 0.25, u));
    tag("MY FAULT", 250, 650, RED, Bl, 46);
    arcArrow(250, 700, CX - 120, 830, -80, sm(at("s2", "blame"), at("s2", "blame") + 0.4, u));
    tag("SO DRAMATIC", 760, 1130, RED, Dr, 46);
    arcArrow(760, 1080, CX + 120, 940, 90, sm(at("s2", "dramatic"), at("s2", "dramatic") + 0.4, u));
  }
  if (id === "s3") {
    // two months stacked: low days in the same spot in both; month 2 lights on "back", AGAIN?! on "worse"
    const Sa = on("s3", "same", u, 0.05, 0.3), Ba = on("s3", "back", u, 0.05, 0.3), Wo = on("s3", "worse", u, 0.05, 0.3);
    const rows = [[720, "MONTH 1", sm(0, 0.3, u)], [940, "MONTH 2", Ba]];
    rows.forEach(([Y, lab, ra]) => {
      tag(lab, 160, Y - 82, VIOLET, ra, 30);
      for (let i = 0; i < 7; i++) { const low = i === 4 || i === 5; cell(i, Y, low ? RED : DIM, ra, low ? Math.max(Sa, Y > 800 ? Ba : 0) : 0); if (low) face(DX(i), Y, 32, -1, RED, ra * Math.max(0.4, Sa)); }
    });
    x.save(); x.globalAlpha = Ba * 0.9; x.strokeStyle = RED; x.lineWidth = 6; x.setLineDash([16, 14]); glow(RED, 14); rr(DX(4) - 70, 640, DX(5) - DX(4) + 140, 380, 30); x.stroke(); x.restore();
    tag("AGAIN?!", CX, 1140, RED, Wo, 60 * (1 + 0.1 * flash(u, at("s3", "worse"))));
  }
  if (id === "s4") {
    // a 28-day cycle bar; a hormone wave draws across it on "shift"; three people light up on "many";
    // the days before the period glow violet with BEFORE PERIOD
    const Ho = on("s4", "hormones", u, 0.05, 0.3), Sh = sm(at("s4", "shift") - 0.05, at("s4", "cycle") + 0.3, u), Ma = on("s4", "many", u, 0.05, 0.3), Be = on("s4", "before", u, 0.05, 0.3);
    const X0 = 130, X1 = 890, Yb = 1000;
    x.save(); x.globalAlpha = sm(0, 0.3, u);
    for (let i = 0; i < 28; i++) { const Xc = X0 + (i + 0.5) * ((X1 - X0) / 28); const pre = i >= 22; x.fillStyle = pre && Be > 0 ? mix("#3d2a66", VIOLET, Be) : "#3d2a66"; if (pre && Be > 0) glow(VIOLET, 14 * Be); else x.shadowBlur = 0; rr(Xc - 11, Yb - 20, 22, 40, 8); x.fill(); }
    x.restore();
    moon(X0 + (X1 - X0) * cl(u / Math.max(1, d)), Yb - 70, 22, sm(0, 0.3, u));
    tag("HORMONES", CX, 640, VIOLET, Ho, 50);
    wave(X0, X1, 800, 90, Sh, VIOLET, u);
    for (let p = 0; p < 3; p++) mini(CX - 160 + p * 160, 1190, 0.7, GREEN, sm(at("s4", "many") - 0.05 + p * 0.08, at("s4", "many") + 0.25 + p * 0.08, u) * (1 - 0.7 * Be), u * 4 + p);
    tag("BEFORE PERIOD", 700, 1130, VIOLET, Be, 40);
  }
  if (id === "s5") {
    // the Luna log: a mood face per day fills in on "log"; the low days get a gold ring and +XP; IT MAKES SENSE + check
    const Lo = on("s5", "log", u, 0.05, 0.3), Lw = on("s5", "low", u, 0.05, 0.3), Se = on("s5", "sense", u, 0.05, 0.3);
    phone(CX, 820, 880, 520, sm(0, 0.3, u));
    moon(CX - 330, 640, 26, sm(0, 0.3, u));
    tag("MOOD LOG", CX - 110, 640, VIOLET, sm(0, 0.3, u), 34);
    const moods = [1, 1, 0, 1, -1, -1, 0];
    for (let i = 0; i < 7; i++) { const k = sm(at("s5", "log") - 0.1 + i * 0.12, at("s5", "log") + 0.15 + i * 0.12, u); const low = moods[i] < 0; cell(i, 820, low ? GOLD : VIOLET, sm(0.05, 0.3, u), low ? Lw : 0); face(DX(i), 820, 34, moods[i], low ? mix(VIOLET, GOLD, Lw) : GREEN, k); }
    tag("+XP", DX(5) + 60, 700, GOLD, Lo * (1 - 0.3 * Lw), 44);
    tag("PRE-PERIOD",DX(4) + 61, 950, GOLD, Lw, 38);
    tag("IT MAKES SENSE", CX, 1150, GREEN, Se, 48);
    check(830, 1040, 0.45, Se);
  }
  if (id === "s6") {
    // a calm face, a chat bubble and a green medical cross: TALK TO A DOCTOR
    const Mo = on("s6", "mood", u, 0.05, 0.3), Li = on("s6", "life", u, 0.05, 0.3), Do = on("s6", "doctor", u, 0.05, 0.3), Ta = on("s6", "talk", u, 0.05, 0.3);
    face(300, 860, 100, Do > 0.5 ? 0 : -1, mix(VIOLET, GREEN, Do), sm(0, 0.25, u));
    tag("IN THE WAY?", 300, 1030, RED, Li * (1 - Do), 40);
    bubble(560, 680, 220, 120, Ta, VIOLET);
    doc(760, 880, 0.9, Do);
    tag("TALK TO A DOCTOR", CX, 1150, GREEN, Do, 46);
    cloud(300, 680, 0.55, Mo * (1 - Ta), RED, 0);
  }
  if (id === "s7") {
    const Ki = on("s7", "kind", u, 0.05, 0.3);
    heart(CX, 1160, 1.1, Ki);
  }
  x.restore();

  if (id === "s1") words(["MYTH: IT'S ALL", "IN YOUR HEAD"], RED, 390, 0.0, 1, 130, Math.max(flash(u, 0.05), flash(u, at("s1", "never"))));
  if (id === "s2") words(["\"I'M JUST", "DRAMATIC\""], RED, 400, 0.0, 1, 140, flash(u, at("s2", "dramatic")) * 0.6);
  if (id === "s3") words(["SAME LOW", "DAYS AGAIN"], RED, 400, 0.0, 1, 140, flash(u, at("s3", "back")) * 0.6);
  if (id === "s4") words(["IT'S YOUR", "CYCLE"], GREEN, 400, 0.0, 1, 140, flash(u, at("s4", "cycle")) * 0.6);
  if (id === "s5") words(["LOG YOUR", "MOOD"], GREEN, 400, 0.0, 1, 140, flash(u, at("s5", "mood")) * 0.6);
  if (id === "s6") words(["GETTING IN", "THE WAY?"], GREEN, 400, 0.0, 1, 140, flash(u, at("s6", "doctor")) * 0.6);
  if (id === "s7") {
    words(["IT'S REAL."], ORANGE, 500, 0.0, 1, 150, flash(u, at("s7", "real")));
    words(["BE KIND TO", "YOURSELF."], ORANGE, 820, at("s7", "be") - 0.05, 1, 130, flash(u, at("s7", "kind")));
  }
  if (id === "s8") {
    const [c1 = "GET LUNA", c2 = "PERIOD RPG"] = BRAND.cta || [];
    const k = back(0.0, 0.35, u);
    x.save(); x.translate(CX, 590); x.scale(k, k);
    moon(0, 0, 130);
    x.strokeStyle = VIOLET; x.lineWidth = 10; x.beginPath(); x.arc(0, 0, 170, u * 2, u * 2 + 1.4); x.stroke();
    x.restore();
    words([c1], WHITE, 840, 0.15, 1, 130);
    words([c2], VIOLET, 990, 0.3, 1, 140);
    if (BRAND.sub) tag(BRAND.sub, CX, 1150, GREEN, sm(0.5, 0.75, u), 40);
  }
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["luna-mood-myth"] = Promise.resolve().then(() => draw(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => draw(e.detail.time));
