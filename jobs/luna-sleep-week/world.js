// luna-sleep-week (Luna 31) - NIGHT SKY storybook style, helpers copied from luna-day-one.
// Story (topic 25 of the 28, "a day in the luteal phase, gently", told as sleep in the week before the period):
// sleeping badly the week before your period? never just fight through it -> lie awake, scroll the phone, up too
// late -> next day exhausted, blame yourself -> for many people sleep gets harder before a period, log it, see the
// pattern -> that week: wind down early, phone away, room cool -> bad sleep every night, every month? talk to a
// doctor -> rough nights coming? plan for them, go easy on yourself.
const { S, W, LEAD, BRAND = {} } = window.__EV;
const IDS = Object.keys(S);
const at = (id, word, n = 1, frac = 0.5) => {
  const k = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
  const hits = (W[id] ? W[id].words : []).filter((w) => k(w.text).startsWith(k(word)));
  if (!hits[n - 1]) return (S[id] ? S[id][1] : 2) * frac;
  return hits[n - 1].start;
};
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const back = (a, b, x) => { const t = cl((x - a) / (b - a)); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const flash = (u, T) => Math.max(0, 1 - Math.abs(u - T) / 0.25);
const lerp = (a, b, k) => a + (b - a) * k;
const sceneOf = (t) => { let id = IDS[0]; for (const k of IDS) if (t >= S[k][0]) id = k; return { id, u: t - S[id][0] - LEAD, d: S[id][1] }; };

const RED = "#ff6f8a", GREEN = "#7ef0b0", VIOLET = "#c8a8ff", ORANGE = "#ffb86b", WHITE = "#ffffff", GOLD = "#ffe08a", DIM = "#6b5a99", GRAY = "#8a8798", BLUE = "#8fd3ff";
const CX = 510;
const cv = document.getElementById("world");
const x = cv.getContext("2d");
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const STARS = (() => { const r = rng(31), a = []; for (let i = 0; i < 140; i++) a.push([r() * 1080, r() * 1920, 0.8 + r() * 2.4, r() * 6.28]); return a; })();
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
function mix(a, b, k) { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], cl(k)))).join(",")})`; }
function glow(c, b) { x.shadowColor = c; x.shadowBlur = b; }

let curU = 0, curT = 0;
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
  X = Math.min(X, 930 - w / 2); X = Math.max(X, 60 + w / 2);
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
function moon(X, Y, r, a = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(X, Y);
  x.fillStyle = "#f4ecff"; glow("#f4ecff", 30); x.beginPath(); x.arc(0, 0, r, 0, 6.28); x.fill();
  x.shadowBlur = 0; x.fillStyle = "#22124a"; x.beginPath(); x.arc(r * 0.42, -r * 0.27, r * 0.86, 0, 6.28); x.fill();
  x.restore();
}
function drop(X, Y, r, a, c = RED) {
  if (a <= 0) return;
  const s = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s); x.fillStyle = c; glow(c, 14);
  x.beginPath(); x.moveTo(0, -r * 1.5); x.bezierCurveTo(r * 0.9, -r * 0.4, r, r * 0.3, r, r * 0.45); x.arc(0, r * 0.45, r, 0, Math.PI); x.bezierCurveTo(-r, r * 0.3, -r * 0.9, -r * 0.4, 0, -r * 1.5); x.fill();
  x.restore();
}
function phone(X, Y, w, h, a, c = VIOLET) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.fillStyle = "rgba(18,10,42,0.92)"; rr(X - w / 2, Y - h / 2, w, h, Math.min(54, w * 0.2)); x.fill();
  x.lineWidth = 8; x.strokeStyle = c; glow(c, 18); x.stroke();
  x.fillStyle = DIM; rr(X - Math.min(60, w * 0.2), Y - h / 2 + 22, Math.min(120, w * 0.4), 14, 7); x.fill(); x.restore();
}
function star(X, Y, r, a, c = GOLD) {
  if (a <= 0) return;
  const k = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(k, k); x.rotate(curT * 0.6); x.fillStyle = c; glow(c, 18);
  x.beginPath(); for (let i = 0; i < 10; i++) { const rr_ = i % 2 ? r * 0.45 : r, an = i * Math.PI / 5 - Math.PI / 2; x.lineTo(Math.cos(an) * rr_, Math.sin(an) * rr_); } x.closePath(); x.fill();
  x.restore();
}
function cellAt(X, Y, sz, c, a, fill = 0, dashed = false, base = DIM) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a);
  if (dashed) x.setLineDash([12, 10]);
  x.fillStyle = fill > 0 ? mix("#1a0f36", c, 0.55 * cl(fill)) : "rgba(18,10,42,0.88)"; rr(X - sz / 2, Y - sz / 2, sz, sz, 16); x.fill();
  x.lineWidth = 4 + 4 * cl(fill); x.strokeStyle = fill > 0 ? c : base; glow(fill > 0 ? c : base, 4 + 16 * cl(fill)); x.stroke();
  x.restore();
}
function bar(X, Y, w, a, v, c) {
  if (a <= 0) return;
  const col = c || (v > 0.66 ? GREEN : v > 0.4 ? GOLD : RED);
  x.save(); x.globalAlpha = cl(a);
  x.fillStyle = "rgba(18,10,42,0.92)"; x.strokeStyle = col; x.lineWidth = 6; glow(col, 12);
  rr(X - w / 2, Y - 24, w, 48, 24); x.fill(); x.stroke();
  x.shadowBlur = 0; const ww = (w - 20) * cl(v);
  if (ww > 4) { x.fillStyle = col; rr(X - w / 2 + 10, Y - 14, Math.max(28, ww), 28, 14); x.fill(); }
  x.restore();
}
// face; mood 1 happy, -1 sad, 0 flat; eyes: "open" (wide awake), "shut" (sleeping), default dots
function face(X, Y, r, a, mood, c, eyes) {
  if (a <= 0) return;
  const col = c || (mood > 0 ? GOLD : mood < 0 ? RED : DIM);
  const k = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(k, k);
  x.fillStyle = mix("#1a0f36", col, 0.35); x.strokeStyle = col; x.lineWidth = r * 0.12; glow(col, 14);
  x.beginPath(); x.arc(0, 0, r, 0, 6.28); x.fill(); x.stroke();
  x.shadowBlur = 0; x.fillStyle = col; x.strokeStyle = col; x.lineCap = "round";
  if (eyes === "open") {
    x.lineWidth = r * 0.07;
    for (const s of [-1, 1]) { x.beginPath(); x.arc(s * r * 0.35, -r * 0.2, r * 0.2, 0, 6.28); x.stroke(); x.beginPath(); x.arc(s * r * 0.35, -r * 0.2, r * 0.08, 0, 6.28); x.fill(); }
  } else if (eyes === "shut") {
    x.lineWidth = r * 0.1;
    for (const s of [-1, 1]) { x.beginPath(); x.arc(s * r * 0.35, -r * 0.26, r * 0.16, 0.15 * Math.PI, 0.85 * Math.PI); x.stroke(); }
  } else {
    x.beginPath(); x.arc(-r * 0.35, -r * 0.2, r * 0.11, 0, 6.28); x.arc(r * 0.35, -r * 0.2, r * 0.11, 0, 6.28); x.fill();
  }
  x.lineWidth = r * 0.12; x.beginPath();
  if (mood > 0) x.arc(0, r * 0.05, r * 0.45, 0.2 * Math.PI, 0.8 * Math.PI);
  else if (mood < 0) x.arc(0, r * 0.62, r * 0.42, 1.2 * Math.PI, 1.8 * Math.PI);
  else { x.moveTo(-r * 0.38, r * 0.35); x.lineTo(r * 0.38, r * 0.35); }
  x.stroke(); x.restore();
}
function cross(X, Y, r, a, c = RED) {
  if (a <= 0) return;
  const k = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(k, k); x.strokeStyle = c; x.lineWidth = r * 0.28; x.lineCap = "round"; glow(c, 16);
  x.beginPath(); x.moveTo(-r, -r); x.lineTo(r, r); x.moveTo(r, -r); x.lineTo(-r, r); x.stroke(); x.restore();
}
function dline(x0, y0, x1, y1, a, c, k = 1, dash = true, lw = 6) {
  if (a <= 0 || k <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.strokeStyle = c; x.lineWidth = lw; x.lineCap = "round"; glow(c, 10);
  if (dash) x.setLineDash([14, 12]);
  x.beginPath(); x.moveTo(x0, y0); x.lineTo(lerp(x0, x1, cl(k)), lerp(y0, y1, cl(k))); x.stroke(); x.restore();
}
function month(X, Y, cs, a, lit = {}, litA = 1, base = DIM) {
  if (a <= 0) return;
  for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) {
    const i = r * 7 + c, L = lit[i];
    cellAt(X - 3 * (cs + 10) + c * (cs + 10), Y - 1.5 * (cs + 10) + r * (cs + 10), cs, L || RED, a, L ? litA : 0, false, base);
  }
}
const mPos = (X, Y, cs, i) => [X - 3 * (cs + 10) + (i % 7) * (cs + 10), Y - 1.5 * (cs + 10) + Math.floor(i / 7) * (cs + 10)];
function battery(X, Y, a, v) {
  if (a <= 0) return;
  const col = v > 0.6 ? GREEN : v > 0.3 ? GOLD : RED;
  x.save(); x.globalAlpha = cl(a); x.strokeStyle = col; x.lineWidth = 8; glow(col, 14); x.fillStyle = "rgba(18,10,42,0.92)";
  rr(X - 110, Y - 55, 200, 110, 20); x.fill(); x.stroke();
  x.fillStyle = col; rr(X + 90, Y - 22, 22, 44, 8); x.fill();
  x.shadowBlur = 0; const ww = 172 * cl(v); if (ww > 4) { rr(X - 96, Y - 41, Math.max(20, ww), 82, 12); x.fill(); }
  x.restore();
}
function clock(X, Y, r, a, hour, c = VIOLET) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.strokeStyle = c; x.lineWidth = 9; glow(c, 14); x.fillStyle = "rgba(18,10,42,0.92)";
  x.beginPath(); x.arc(0, 0, r, 0, 6.28); x.fill(); x.stroke();
  x.lineCap = "round"; const ha = (hour / 12) * 6.28 - Math.PI / 2, ma = (hour % 1) * 6.28 - Math.PI / 2;
  x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(ha) * r * 0.5, Math.sin(ha) * r * 0.5); x.stroke();
  x.lineWidth = 6; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(ma) * r * 0.78, Math.sin(ma) * r * 0.78); x.stroke();
  x.restore();
}
function medic(X, Y, r, a, c = GREEN) {
  if (a <= 0) return;
  const k = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(k, k);
  x.fillStyle = "rgba(18,10,42,0.92)"; x.strokeStyle = c; x.lineWidth = 9; glow(c, 16);
  x.beginPath(); x.arc(0, 0, r, 0, 6.28); x.fill(); x.stroke();
  x.fillStyle = c; const b = r * 0.22, L = r * 0.6;
  x.fillRect(-b, -L, 2 * b, 2 * L); x.fillRect(-L, -b, 2 * L, 2 * b);
  x.restore();
}

// ---- new props for the sleep week ----
// a bed seen from the side-front: headboard, mattress, pillow, blanket; the sleeper's head sits on the pillow
function bed(X, Y, w, a, c = VIOLET) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a);
  x.fillStyle = "rgba(18,10,42,0.95)"; x.strokeStyle = c; x.lineWidth = 8; glow(c, 14);
  rr(X - w / 2, Y - 190, 46, 270, 18); x.fill(); x.stroke();               // headboard (left)
  rr(X - w / 2 + 30, Y - 10, w - 30, 70, 22); x.fill(); x.stroke();         // mattress
  x.fillStyle = mix("#1a0f36", c, 0.35);
  rr(X - w / 2 + 160, Y - 70, w - 175, 80, 36); x.fill(); x.stroke();      // blanket over the body
  x.fillStyle = mix("#1a0f36", WHITE, 0.25); x.strokeStyle = WHITE;
  rr(X - w / 2 + 52, Y - 62, 120, 56, 26); x.fill(); x.stroke();           // pillow
  x.strokeStyle = c; x.fillStyle = "rgba(18,10,42,0.95)";
  x.fillRect(X - w / 2 + 40, Y + 60, 16, 50); x.fillRect(X + w / 2 - 26, Y + 60, 16, 50);
  x.restore();
}
// floating z letters
function zz(X, Y, a, c = VIOLET) {
  if (a <= 0) return;
  x.save(); x.font = FONT(56); x.textAlign = "center"; x.fillStyle = c; glow(c, 14);
  for (let i = 0; i < 3; i++) {
    const ph = (curT * 0.7 + i / 3) % 1;
    x.globalAlpha = cl(a) * Math.sin(ph * Math.PI);
    x.font = FONT(40 + i * 14);
    x.fillText("z", X + i * 46 + ph * 20, Y - i * 52 - ph * 40);
  }
  x.restore();
}
// a small phone glowing blue with feed lines scrolling upward (doom scroll)
function scrollPhone(X, Y, a, speed = 1, c = BLUE) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a);
  x.fillStyle = "rgba(143,211,255,0.10)"; glow(c, 60); x.beginPath(); x.arc(X, Y, 150, 0, 6.28); x.fill();
  x.restore();
  phone(X, Y, 170, 300, a, c);
  x.save(); x.globalAlpha = cl(a); rr(X - 70, Y - 120, 140, 240, 16); x.clip();
  const off = (curT * 160 * speed) % 70;
  for (let i = -1; i < 6; i++) {
    const yy = Y - 110 + i * 70 - off;
    x.fillStyle = mix("#1a0f36", c, 0.6); rr(X - 60, yy, 120, 44, 10); x.fill();
    x.fillStyle = c; rr(X - 52, yy + 8, 28, 28, 8); x.fill();
  }
  x.restore();
}
// a snowflake (cool room)
function snow(X, Y, r, a, c = BLUE) {
  if (a <= 0) return;
  const k = 0.5 + 0.5 * back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(k, k); x.rotate(curT * 0.3);
  x.strokeStyle = c; x.lineWidth = 10; x.lineCap = "round"; glow(c, 16);
  for (let i = 0; i < 6; i++) {
    x.save(); x.rotate(i * Math.PI / 3);
    x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -r); x.moveTo(0, -r * 0.6); x.lineTo(-r * 0.25, -r * 0.82); x.moveTo(0, -r * 0.6); x.lineTo(r * 0.25, -r * 0.82); x.stroke();
    x.restore();
  }
  x.restore();
}

function draw(t) {
  const { id, u, d } = sceneOf(t);
  curU = u; curT = t;
  x.setTransform(1, 0, 0, 1, 0, 0);
  sky(t);
  const cut = 1 - sm(-LEAD, 0.22 - LEAD, u);
  const z = 1 + 0.035 * cl(u / Math.max(1, d)) + 0.05 * cut * cut;
  x.save(); x.translate(CX, 900); x.scale(z, z); x.translate(-CX, -900);

  if (id === "s1") {
    // a bed at night; the face on the pillow is wide awake; a clock shows 2 AM; WEEK BEFORE tag with a drop; on "fight" the face shakes with red zaps
    const A = sm(-0.15, 0.1, u), Ba = at("s1", "badly"), We = at("s1", "week"), Fi = at("s1", "fight");
    bed(CX, 980, 640, A);
    const sh = Math.sin(curT * 40) * 8 * sm(Fi - 0.1, Fi + 0.1, u);
    face(CX - 192 + sh, 880, 62, A, 0, GOLD, "open");
    clock(CX + 230, 700, 90, A, 2.0);
    tag("2 AM", CX + 230, 830, VIOLET, sm(Ba - 0.1, Ba + 0.2, u), 34);
    tag("WEEK BEFORE", CX - 120, 640, RED, sm(We - 0.1, We + 0.2, u), 38);
    drop(CX + 60, 640, 20, sm(We, We + 0.25, u));
    tag("FIGHTING IT", CX, 1170, RED, sm(Fi, Fi + 0.3, u), 40);
  }
  if (id === "s2") {
    // still awake in bed; on "scroll" a blue phone lights up and scrolls fast; on "late" the clock races 11 -> 3 AM
    const A = sm(-0.1, 0.1, u), Aw = at("s2", "awake"), Sc = at("s2", "scroll"), La = at("s2", "late");
    bed(CX - 40, 1040, 560, A);
    face(CX - 208, 940, 56, A, 0, GOLD, "open");
    tag("AWAKE", CX - 208, 820, GOLD, sm(Aw - 0.1, Aw + 0.2, u), 34);
    scrollPhone(CX + 50, 760, sm(Sc - 0.2, Sc + 0.05, u), 1 + 2 * sm(Sc, La, u));
    clock(CX + 280, 640, 80, A, lerp(11, 15, sm(La - 0.4, La + 0.5, u)));
    tag("3 AM", CX + 280, 760, RED, sm(La + 0.2, La + 0.5, u), 34);
  }
  if (id === "s3") {
    // the next day: a battery drains to red under a tired face; on "blame" a red MY FAULT? tag and a ? burst
    const A = sm(-0.1, 0.15, u), Ex = at("s3", "exhausted"), Bl = at("s3", "blame");
    face(CX, 780, 130, A, -1, RED);
    zz(CX + 140, 660, A * 0.8, DIM);
    battery(CX, 1010, A, lerp(0.85, 0.1, sm(0.1, Ex + 0.3, u)));
    tag("NEXT DAY", CX - 230, 610, VIOLET, A, 34);
    tag("MY FAULT?", CX, 1170, RED, sm(Bl - 0.05, Bl + 0.25, u), 44);
  }
  if (id === "s4") {
    // Luna phone month; the week-before row lights with small moons (sleep logged) + XP; gold bracket YOUR PATTERN; FOR MANY PEOPLE tag
    const A = sm(-0.1, 0.15, u), Ma = at("s4", "many"), Lo = at("s4", "log"), Pa = at("s4", "pattern");
    phone(CX, 860, 620, 560, A, VIOLET);
    tag("FOR MANY PEOPLE", CX, 640, VIOLET, sm(Ma - 0.1, Ma + 0.2, u), 34);
    const lit = {}; for (let i = 21; i < 28; i++) lit[i] = VIOLET;
    month(CX, 890, 64, A, { 0: RED, 1: RED }, 1, DIM);
    const Ha = at("s4", "harder"), Lo2 = 1 - sm(Lo - 0.1, Lo + 0.1, u);
    const [r0x, r0y] = mPos(CX, 890, 64, 21), [r1x] = mPos(CX, 890, 64, 27);
    const Hk = sm(Ha - 0.2, Ha + 0.1, u);
    if (Hk > 0) { x.save(); x.globalAlpha = Hk; x.setLineDash([12, 10]); x.strokeStyle = VIOLET; x.lineWidth = 6; glow(VIOLET, 12); rr(r0x - 42, r0y - 42, r1x - r0x + 84, 84, 20); x.stroke(); x.restore(); }
    tag("WEEK BEFORE", CX, 1180, VIOLET, Hk * Lo2, 38);
    drop(r1x + 10, r0y + 80, 18, Hk * Lo2);
    for (let i = 21; i < 28; i++) {
      const k = sm(Lo + (i - 21) * 0.08, Lo + 0.2 + (i - 21) * 0.08, u);
      const [gx, gy] = mPos(CX, 890, 64, i);
      cellAt(gx, gy, 64, VIOLET, k, k);
      moon(gx, gy, 18, k);
    }
    tag("+XP", CX + 250, 760, GOLD, sm(Lo + 0.6, Lo + 0.9, u) * (1 - sm(Pa, Pa + 0.3, u)), 34);
    const [b0x, b0y] = mPos(CX, 890, 64, 21), [b1x] = mPos(CX, 890, 64, 27);
    const P = sm(Pa - 0.2, Pa + 0.2, u);
    dline(b0x - 32, b0y + 52, b1x + 32, b0y + 52, P, GOLD, P, false, 8);
    tag("YOUR PATTERN", CX, 1180, GOLD, sm(Pa - 0.05, Pa + 0.25, u), 40);
  }
  if (id === "s5") {
    // three kind things: on "wind" a moon + clock at 10 EARLY; on "phone" the blue phone dims and gets an X PHONE AWAY; on "cool" a snowflake COOL ROOM
    const A = sm(-0.1, 0.15, u), Wi = at("s5", "wind"), Ph = at("s5", "phone"), Co = at("s5", "cool");
    const a1 = sm(-0.1, 0.15, u), a2 = sm(Ph - 0.15, Ph + 0.15, u), a3 = sm(Co - 0.15, Co + 0.15, u);
    clock(CX - 280, 830, 90, a1, lerp(12.5, 10, sm(Wi - 0.3, Wi + 0.3, u)));
    moon(CX - 220, 740, 30, a1);
    tag("EARLY", CX - 280, 1010, GREEN, sm(Wi - 0.1, Wi + 0.2, u), 34);
    scrollPhone(CX, 840, a2 * (1 - 0.6 * sm(Ph + 0.3, Ph + 0.7, u)), 0.2);
    cross(CX, 840, 60, sm(Ph + 0.3, Ph + 0.55, u));
    tag("PHONE AWAY", CX, 1010, GREEN, sm(Ph + 0.2, Ph + 0.45, u), 34);
    snow(CX + 280, 840, 90, a3);
    tag("COOL ROOM", CX + 280, 1010, GREEN, a3, 34);
    for (let i = 0; i < 3; i++) check(CX - 280 + i * 280, 1130, 0.38, sm(Co + 0.2 + i * 0.12, Co + 0.5 + i * 0.12, u));
    tag("THAT WEEK", CX, 640, VIOLET, A, 34);
  }
  if (id === "s6") {
    // a tired face with open eyes and EVERY NIGHT? EVERY MONTH?; on "talk" a phone with a green medical cross + TALK TO A DOCTOR
    const A = sm(-0.1, 0.15, u), Ev = at("s6", "every"), Mo = at("s6", "month"), Ta = at("s6", "talk"), Do = at("s6", "doctor");
    const F = 1 - sm(Ta - 0.1, Ta + 0.15, u);
    face(CX, 800, 120, A * F, -1, GOLD, "open");
    tag("EVERY NIGHT?", CX - 140, 1000, GOLD, sm(Ev - 0.1, Ev + 0.2, u) * F, 38);
    tag("EVERY MONTH?", CX + 140, 1090, GOLD, sm(Mo - 0.1, Mo + 0.2, u) * F, 38);
    const P = sm(Ta - 0.15, Ta + 0.15, u);
    phone(CX, 840, 340, 480, P, GREEN);
    medic(CX, 820, 90, sm(Ta, Ta + 0.25, u));
    tag("TALK TO A DOCTOR", CX, 1170, GREEN, sm(Do - 0.1, Do + 0.25, u), 40);
  }
  if (id === "s7") {
    // the sleeper finally asleep: shut eyes, a smile, z letters and the moon
    const A = sm(-0.1, 0.2, u);
    bed(CX, 1120, 520, A);
    face(CX - 156, 1030, 48, A, 1, GOLD, "shut");
    zz(CX - 70, 1010, A);
    moon(CX + 200, 950, 46, A);
  }
  x.restore();

  if (id === "s1") words(["NEVER FIGHT", "PRE-PERIOD NIGHTS"], RED, 410, 0.0, 1, 140, Math.max(flash(u, at("s1", "never")), flash(u, at("s1", "fight")) * 0.6));
  if (id === "s2") words(["UP TOO LATE"], RED, 420, 0.0, 1, 140, flash(u, at("s2", "late")) * 0.6);
  if (id === "s3") words(["WIPED OUT"], RED, 420, 0.0, 1, 150, flash(u, at("s3", "blame")) * 0.6);
  if (id === "s4") words(["LOG YOUR SLEEP"], GREEN, 420, 0.0, 1, 130, flash(u, at("s4", "log")) * 0.6);
  if (id === "s5") words(["WIND DOWN"], GREEN, 420, 0.0, 1, 140, flash(u, at("s5", "cool")) * 0.6);
  if (id === "s6") words(["STILL NO SLEEP?"], VIOLET, 420, 0.0, 1, 130, flash(u, at("s6", "doctor")) * 0.6);
  if (id === "s7") {
    words(["ROUGH NIGHTS?"], ORANGE, 560, 0.0, 1, 130, flash(u, at("s7", "rough")));
    words(["PLAN FOR THEM."], GOLD, 760, at("s7", "plan") - 0.15, 1, 120, flash(u, at("s7", "easy")));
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
window.__hf.buildReady["luna-sleep-week"] = Promise.resolve().then(() => draw(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => draw(e.detail.time));
