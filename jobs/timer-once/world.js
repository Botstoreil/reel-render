// office-cake (DoFast 38) - night-office neon, 2D canvas. Helpers from luna-hungry-week.
// Story: cake at the office while fasting? never feel you have to pick a side -> wrong 1: eat it anyway so no one
// feels awkward -> wrong 2: a cold no, the afternoon feeling left out -> right: smile, take a slice, save it for the
// eating window -> "thanks, I'll have mine at lunch", nobody minds -> the timer keeps running and you still get the
// cake -> take the slice, eat it later. No body claims; disclaimer on the brand card.
// FRAME 0 = the Instagram grid cover: the s1 title and props are fully drawn at t=0 (no fade-in).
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
const on = (id, w, u, a = 0.1, b = 0.15, n = 1, frac = 0.5) => sm(at(id, w, n, frac) - a, at(id, w, n, frac) + b, u);

const RED = "#ff5a6e", GREEN = "#5ef2a0", VIOLET = "#b49cff", ORANGE = "#ff9f43", WHITE = "#ffffff", GOLD = "#ffd84a", DIM = "#4a4f7a", PINK = "#ff9fc8";
const CX = 510;
const cv = document.getElementById("world");
const x = cv.getContext("2d");
// dark office at night: gradient, a window grid with a moon, a desk line
function room(t) {
  const g = x.createLinearGradient(0, 0, 0, 1920);
  g.addColorStop(0, "#0d1024"); g.addColorStop(0.6, "#161a38"); g.addColorStop(1, "#1d1432");
  x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
  x.save(); x.globalAlpha = 0.5; x.strokeStyle = "#2a2f5a"; x.lineWidth = 8;
  x.strokeRect(700, 180, 300, 300); x.beginPath(); x.moveTo(850, 180); x.lineTo(850, 480); x.moveTo(700, 330); x.lineTo(1000, 330); x.stroke();
  x.fillStyle = "#f4e9c8"; x.beginPath(); x.arc(930, 250, 30, 0, 6.28); x.fill(); x.fillStyle = "#161a38"; x.beginPath(); x.arc(945, 240, 26, 0, 6.28); x.fill();
  x.restore();
  x.fillStyle = "#231a3c"; x.fillRect(0, 1380, 1080, 540);
  x.fillStyle = "#2e2350"; x.fillRect(0, 1370, 1080, 16);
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
    const parts = L.split(" "), sp = Math.max(x.measureText(" ").width, px * 0.32);
    const ws = parts.map((p) => x.measureText(p).width), full = ws.reduce((s, w) => s + w, 0) + sp * (parts.length - 1);
    let X = CX - full / 2; const Y = y + px * 0.52;
    parts.forEach((p, i) => {
      const k = back(t0 + wi * 0.07, t0 + wi * 0.07 + 0.32, curU), o = sm(t0 + wi * 0.07, t0 + wi * 0.07 + 0.12, curU);
      const s = 0.4 + 0.6 * k;
      x.save(); x.translate(X + ws[i] / 2, Y + (1 - k) * 40); x.scale(s, s); x.globalAlpha = a * o;
      x.lineWidth = px * 0.16; x.strokeStyle = "#0d1024"; x.lineJoin = "round"; x.strokeText(p, 0, 0);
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
  x.fillStyle = "rgba(13,16,36,0.92)"; rr(-w / 2, -px * 0.75, w, px * 1.5, px * 0.75); x.fill();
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

// ---- props ----
// a neon outline person (head + shoulders), mood: 1 smile, 0 flat, -1 sad
function person(X, Y, s, c, a, mood = 0) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s); x.strokeStyle = c; x.lineWidth = 10; x.lineCap = "round"; glow(c, 16);
  x.beginPath(); x.arc(0, -70, 46, 0, 6.28); x.stroke();
  x.beginPath(); x.moveTo(-80, 60); x.quadraticCurveTo(-80, -10, 0, -10); x.quadraticCurveTo(80, -10, 80, 60); x.stroke();
  x.lineWidth = 7; x.beginPath();
  if (mood > 0) x.arc(0, -72, 20, 0.2 * Math.PI, 0.8 * Math.PI); else if (mood < 0) x.arc(0, -48, 20, 1.2 * Math.PI, 1.8 * Math.PI); else { x.moveTo(-16, -60); x.lineTo(16, -60); }
  x.stroke();
  x.fillStyle = c; x.beginPath(); x.arc(-16, -80, 5, 0, 6.28); x.arc(16, -80, 5, 0, 6.28); x.fill();
  x.restore();
}
// a whole cake with a candle; cut = a wedge missing (0..1)
function cake(X, Y, s, a, cut = 0) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s);
  x.fillStyle = "#e8e2ff"; glow(VIOLET, 14); x.beginPath(); x.ellipse(0, 70, 170, 34, 0, 0, 6.28); x.fill(); // plate
  x.shadowBlur = 0;
  x.fillStyle = "#f3c6a0"; rr(-130, -40, 260, 110, 14); x.fill();
  x.fillStyle = PINK; rr(-136, -60, 272, 40, 20); x.fill();
  x.fillStyle = "#b05a7a"; rr(-130, 8, 260, 14, 6); x.fill();
  if (cut > 0) { x.fillStyle = "#161a38"; x.beginPath(); x.moveTo(40, -64); x.lineTo(40 + 100 * cl(cut), -64); x.lineTo(40 + 100 * cl(cut), 74); x.lineTo(40, 74); x.fill(); }
  x.fillStyle = WHITE; rr(-8, -120, 16, 60, 6); x.fill();
  x.fillStyle = GOLD; glow(GOLD, 24); x.beginPath(); x.ellipse(0, -136, 10, 18 + 2 * Math.sin(curU * 14), 0, 0, 6.28); x.fill();
  x.restore();
}
// one slice on a small plate; wrap = a napkin/box around it (0..1)
function slice(X, Y, s, a, wrap = 0) {
  if (a <= 0) return;
  const q = back(0, 1, cl(a));
  x.save(); x.globalAlpha = cl(a * 2); x.translate(X, Y); x.scale(s * q, s * q);
  x.fillStyle = "#e8e2ff"; glow(VIOLET, 12); x.beginPath(); x.ellipse(0, 50, 110, 24, 0, 0, 6.28); x.fill();
  x.shadowBlur = 0;
  x.fillStyle = "#f3c6a0"; x.beginPath(); x.moveTo(-80, 40); x.lineTo(80, 40); x.lineTo(80, -30); x.lineTo(-80, 10); x.closePath(); x.fill();
  x.fillStyle = PINK; x.beginPath(); x.moveTo(-84, 8); x.lineTo(84, -34); x.lineTo(84, -50); x.lineTo(-84, -8); x.closePath(); x.fill();
  if (wrap > 0) { x.globalAlpha = cl(wrap) * 0.9; x.fillStyle = "#2a6b55"; rr(-104, -70, 208, 124, 18); x.fill(); x.globalAlpha = cl(wrap); x.strokeStyle = GREEN; x.lineWidth = 6; glow(GREEN, 14); rr(-104, -70, 208, 124, 18); x.stroke(); x.shadowBlur = 0; x.fillStyle = GREEN; x.font = FONT(36); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("LATER", 0, -6); }
  x.restore();
}
// speech bubble with text
function bubble(txt, X, Y, c, a, px = 44, tail = -1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.font = FONT(px); x.textAlign = "center"; x.textBaseline = "middle";
  const w = x.measureText(txt).width + 70, h = px * 1.9, s = 0.6 + 0.4 * back(0, 1, cl(a));
  x.translate(X, Y); x.scale(s, s);
  x.fillStyle = "rgba(13,16,36,0.94)"; rr(-w / 2, -h / 2, w, h, h / 2); x.fill(); x.lineWidth = 6; x.strokeStyle = c; glow(c, 14); x.stroke();
  x.beginPath(); x.moveTo(tail * w * 0.22 - 20, h / 2 - 2); x.lineTo(tail * w * 0.3, h / 2 + 34); x.lineTo(tail * w * 0.22 + 20, h / 2 - 2); x.closePath(); x.fillStyle = "rgba(13,16,36,0.94)"; x.fill(); x.stroke();
  x.shadowBlur = 0; x.fillStyle = c; x.fillText(txt, 0, 3); x.restore();
}
// DoFast-style timer ring: progress k (0..1), label inside
function timer(X, Y, r, a, k, label, c = GREEN) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.lineCap = "round";
  x.strokeStyle = DIM; x.lineWidth = 26; x.beginPath(); x.arc(X, Y, r, 0, 6.28); x.stroke();
  x.strokeStyle = c; glow(c, 20); x.beginPath(); x.arc(X, Y, r, -Math.PI / 2, -Math.PI / 2 + 6.28 * cl(k)); x.stroke();
  x.shadowBlur = 0; x.fillStyle = WHITE; x.font = FONT(r * 0.36); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(label, X, Y + 4);
  x.restore();
}
// rain-cloud of "left out": three grey dots drifting
function lonely(X, Y, a, u) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a) * 0.9; x.fillStyle = "#59607f";
  for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(X - 50 + i * 50, Y - 10 * Math.sin(u * 3 + i), 26, 0, 6.28); x.fill(); }
  x.strokeStyle = "#7e8bc8"; x.lineWidth = 5; for (let i = 0; i < 4; i++) { const yy = Y + 40 + ((u * 160 + i * 40) % 120); x.beginPath(); x.moveTo(X - 60 + i * 40, yy); x.lineTo(X - 66 + i * 40, yy + 22); x.stroke(); }
  x.restore();
}

function drawOld_unused(t) { // DoFast 38 scenes, kept as helper reference; draw() below is this reel
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  room(t);
  const first = id === "s1";
  const cut = first ? 0 : 1 - sm(-LEAD, 0.22 - LEAD, u);
  const z = 1 + 0.035 * cl(u / Math.max(1, d)) + 0.05 * cut * cut;
  x.save(); x.translate(CX, 900); x.scale(z, z); x.translate(-CX, -900);
  const In = first ? 1 : sm(-LEAD, 0.25 - LEAD, u);

  if (id === "s1") {
    // cake (cover-ready at t=0) and a timer ring; PICK A SIDE? on "side"
    const Fa = on("s1", "fasting", u, 0.05, 0.3), Si = on("s1", "side", u, 0.05, 0.3);
    cake(CX - 120, 880, 1.05, 1);
    timer(CX + 250, 820, 95, 1, 0.55 + 0.05 * Fa, "FAST");
    tag("FASTING", CX + 250, 960, GREEN, Fa, 36);
    tag("PICK A SIDE?", CX, 1130, RED, Si, 44);
  }
  if (id === "s2") {
    // wrong 1: you eat it anyway; the timer breaks (red X) on "anyway"; AWKWARD? on "awkward"
    const Ea = on("s2", "eat", u, 0.05, 0.3), An = on("s2", "anyway", u, 0.05, 0.3), Aw = on("s2", "awkward", u, 0.05, 0.3);
    person(CX - 180, 960, 1.2, ORANGE, In, 0);
    slice(CX + 70, 940, 0.9, In * (1 - 0.6 * Ea));
    timer(CX + 250, 700, 80, In, 0.55 * (1 - An), "FAST", An > 0.5 ? RED : GREEN);
    cross(CX + 250, 700, 70, An);
    tag("WRONG", CX - 280, 700, RED, In, 40);
    tag("JUST TO BE POLITE", CX, 1160, RED, Aw, 40);
  }
  if (id === "s3") {
    // wrong 2: a cold NO bubble, then the afternoon alone with a grey cloud on "left out"
    const Co = on("s3", "cold", u, 0.05, 0.3), Le = on("s3", "left", u, 0.05, 0.35), Af = on("s3", "afternoon", u, 0.05, 0.3);
    person(CX - 160, 1000, 1.2, ORANGE, In, Le > 0.5 ? -1 : 0);
    bubble("NO.", CX - 40, 760, RED, Co * (1 - Le), 60, -1);
    lonely(CX - 160, 720, Le, u);
    cake(CX + 250, 1020, 0.6, In * (1 - 0.5 * Le));
    tag("WRONG", CX - 280, 620, RED, In, 40);
    tag("LEFT OUT ALL AFTERNOON", CX, 1180, RED, Af * 0.4 + Le * 0.6, 38);
  }
  if (id === "s4") {
    // right: smile, a slice comes out of the cake on "take", it gets wrapped LATER on "save", window tag on "window"
    const Sm = on("s4", "smile", u, 0.05, 0.3), Ta = sm(at("s4", "take") - 0.05, at("s4", "slice") + 0.4, u), Sa = on("s4", "save", u, 0.05, 0.35), Wi = on("s4", "window", u, 0.05, 0.3);
    person(CX - 200, 1000, 1.2, GREEN, In, Sm > 0.3 ? 1 : 0);
    cake(CX + 230, 760, 0.6, In, Ta);
    slice(lerp(CX + 280, CX + 60, Ta), lerp(760, 990, Ta), 0.85, Ta, Sa);
    tag("RIGHT", CX - 280, 700, GREEN, In, 40);
    tag("FOR YOUR EATING WINDOW", CX, 1170, GREEN, Wi, 36);
  }
  if (id === "s5") {
    // the line: a green speech bubble, coworker smiles on "nobody minds"
    const Th = on("s5", "thanks", u, 0.05, 0.3), Lu = on("s5", "lunch", u, 0.05, 0.3), No = on("s5", "nobody", u, 0.05, 0.35);
    person(CX - 220, 1040, 1.1, GREEN, In, 1);
    person(CX + 230, 1040, 1.1, VIOLET, In, No > 0.3 ? 1 : 0);
    bubble("THANKS!", CX - 150, 700, GREEN, Th * (1 - Lu), 50, -1);
    bubble("MINE AT LUNCH", CX - 90, 700, GREEN, Lu, 44, -1);
    check(CX + 230, 800, 0.5, No, GREEN);
    tag("NOBODY MINDS", CX, 1190, GREEN, No, 42);
  }
  if (id === "s6") {
    // timer keeps running (ring keeps filling), the wrapped slice sits next to it, STILL GET THE CAKE on "cake"
    const Ti = on("s6", "timer", u, 0.05, 0.3), Ca = on("s6", "cake", u, 0.05, 0.35);
    timer(CX - 150, 860, 150, In, 0.6 + 0.25 * cl(u / Math.max(1, d)), "FASTING", GREEN);
    slice(CX + 240, 900, 0.9, In, 1);
    tag("STILL RUNNING", CX - 150, 1080, GREEN, Ti, 38);
    tag("+ YOU GET THE CAKE", CX + 110, 1180, GOLD, Ca, 38);
  }
  if (id === "s7") {
    const Ea = on("s7", "eat", u, 0.05, 0.3);
    slice(CX, 1100, 0.9, In, Ea);
  }
  x.restore();

  if (id === "s1") words(["OFFICE CAKE?", "YOU'RE FASTING"], RED, 380, -LEAD - 0.8, 1, 130, flash(u, at("s1", "never")) * 0.7);
  if (id === "s2") words(["EAT IT", "ANYWAY?"], RED, 400, -LEAD, 1, 140, flash(u, at("s2", "anyway")) * 0.6);
  if (id === "s3") words(["A COLD", "\"NO\"?"], RED, 400, -LEAD, 1, 140, flash(u, at("s3", "cold")) * 0.6);
  if (id === "s4") words(["TAKE IT.", "SAVE IT."], GREEN, 400, -LEAD, 1, 140, flash(u, at("s4", "save")) * 0.6);
  if (id === "s5") words(["ONE", "EASY LINE"], GREEN, 400, -LEAD, 1, 140, flash(u, at("s5", "lunch")) * 0.6);
  if (id === "s6") words(["BEST OF", "BOTH"], GOLD, 400, -LEAD, 1, 140, flash(u, at("s6", "cake")) * 0.6);
  if (id === "s7") words(["TAKE THE SLICE.", "EAT IT LATER."], ORANGE, 640, -LEAD, 1, 150, flash(u, at("s7", "eat")));
  if (id === "s8") {
    const [c1 = "DOWNLOAD", c2 = "DOFAST"] = BRAND.cta || [];
    const k = back(0.0, 0.35, u);
    x.save(); x.translate(CX, 590); x.scale(k, k);
    timer(0, 0, 130, 1, 0.75 + 0.1 * cl(u / 3), "", ORANGE);
    x.strokeStyle = WHITE; x.lineWidth = 12; x.lineCap = "round"; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -70); x.moveTo(0, 0); x.lineTo(50, 24); x.stroke();
    x.restore();
    words([c1], WHITE, 840, 0.15, 1, 130);
    words([c2], ORANGE, 990, 0.3, 1, 140);
    if (BRAND.sub) tag(BRAND.sub, CX, 1105, GREEN, sm(0.5, 0.75, u), 40);
    tag("GENERAL INFO, NOT MEDICAL ADVICE", CX, 1190, WHITE, sm(0.7, 0.95, u), 30);
  }
}

// ---- DoFast 39: stop checking the timer ----
// a hand-held phone showing the timer ring; glance = a short bright flash
function phoneT(X, Y, s, a, k, label, c = GREEN) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = cl(a); x.translate(X, Y); x.scale(s, s);
  x.fillStyle = "rgba(13,16,36,0.95)"; rr(-150, -280, 300, 560, 44); x.fill(); x.lineWidth = 8; x.strokeStyle = VIOLET; glow(VIOLET, 16); x.stroke();
  x.shadowBlur = 0; x.fillStyle = DIM; rr(-40, -262, 80, 12, 6); x.fill();
  x.restore();
  timer(X, Y - 40 * s, 100 * s, a, k, label, c);
}
function alarm(X, Y, s, a) {
  if (a <= 0) return;
  const q = back(0, 1, cl(a)), w = Math.sin(curU * 30) * 0.08 * cl(a);
  x.save(); x.globalAlpha = cl(a * 2); x.translate(X, Y); x.rotate(w); x.scale(s * q, s * q); x.strokeStyle = GOLD; x.lineWidth = 12; x.lineCap = "round"; glow(GOLD, 18);
  x.beginPath(); x.arc(0, 0, 80, 0, 6.28); x.stroke();
  x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -46); x.moveTo(0, 0); x.lineTo(34, 18); x.stroke();
  x.beginPath(); x.arc(-62, -70, 26, Math.PI, 1.9 * Math.PI); x.stroke(); x.beginPath(); x.arc(62, -70, 26, 1.1 * Math.PI, 2 * Math.PI); x.stroke();
  x.restore();
}
function draw(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  room(t);
  const first = id === "s1";
  const cut = first ? 0 : 1 - sm(-LEAD, 0.22 - LEAD, u);
  const z = 1 + 0.035 * cl(u / Math.max(1, d)) + 0.05 * cut * cut;
  x.save(); x.translate(CX, 900); x.scale(z, z); x.translate(-CX, -900);
  const In = first ? 1 : sm(-LEAD, 0.25 - LEAD, u);

  if (id === "s1") {
    // cover-ready: a phone with the timer at 2:14 and a stack of "checked" ticks
    const Te = on("s1", "ten", u, 0.05, 0.3), Lo = on("s1", "longer", u, 0.05, 0.3);
    phoneT(CX, 900, 1, 1, 0.42, "9:46");
    tag("EVERY 10 MIN", CX, 1130, ORANGE, 1, 40);
    tag("FEELS LONGER", CX + 200, 620, RED, Lo, 38);
    for (let i = 0; i < 5; i++) { const k = sm(i * 0.1, i * 0.1 + 0.2, Te); tag("CHECK", CX - 300, 640 + i * 90, DIM, k * 0.9, 28); }
  }
  if (id === "s2") {
    // wrong: phone opens again and again (flashes on "again"), the count climbs
    const Op = on("s2", "open", u, 0.05, 0.2), Ag = on("s2", "again", u, 0.05, 0.3), Co = on("s2", "counting", u, 0.05, 0.3);
    const n = Math.floor(1 + 6 * Ag + 6 * Co);
    person(CX - 200, 1020, 1.1, ORANGE, In, 0);
    phoneT(CX + 170, 880, 0.75, In, 0.45 + 0.02 * n, "9:4" + Math.min(9, n), ORANGE);
    tag("WRONG", CX - 280, 660, RED, In, 40);
    tag("OPENED " + n + "x", CX + 170, 1160, RED, Op, 40);
  }
  if (id === "s3") {
    // food on the mind: a thought bubble with a burger-ish plate; DRAGS on "drags"
    const Fo = on("s3", "food", u, 0.05, 0.3), Dr = on("s3", "drags", u, 0.05, 0.35);
    person(CX - 160, 1040, 1.2, ORANGE, In, Dr > 0.4 ? -1 : 0);
    bubble("FOOD... FOOD...", CX + 40, 720, RED, Fo, 44, -1);
    timer(CX + 250, 980, 90, In, 0.47, "SLOW", RED);
    tag("THE AFTERNOON DRAGS", CX, 1190, RED, Dr, 38);
  }
  if (id === "s4") {
    // right: look once -> the window-opens time shows -> phone slides away on "close"
    const Lk = on("s4", "look", u, 0.05, 0.3), Wi = on("s4", "window", u, 0.05, 0.35), Cl = on("s4", "close", u, 0.05, 0.4);
    person(CX - 220, 1040, 1.1, GREEN, In, 1);
    phoneT(CX + 170, lerp(880, 1500, Cl), 0.75, In * (1 - Cl), 0.5, "", GREEN);
    tag("WINDOW OPENS 12:00", CX + 100, 700, GREEN, Wi, 38);
    tag("RIGHT", CX - 280, 660, GREEN, In, 40);
    tag("LOOK ONCE", CX - 220, 1170, GREEN, Lk, 38);
  }
  if (id === "s5") {
    // one alarm at 12:00 rings; busy icons (laptop line / walk) on "busy"
    const Al = on("s5", "alarm", u, 0.05, 0.35), Bu = on("s5", "busy", u, 0.05, 0.35);
    alarm(CX, 780, 1.1, Al);
    tag("ONE ALARM: 12:00", CX, 930, GOLD, Al, 40);
    person(CX, 1110, 0.9, GREEN, Bu, 1);
    tag("GET BUSY", CX + 260, 1110, GREEN, Bu, 36);
  }
  if (id === "s6") {
    // the timer keeps filling on its own, the phone face-down (no one watching)
    const Ti = on("s6", "timer", u, 0.05, 0.3), Wa = on("s6", "watch", u, 0.05, 0.3);
    timer(CX, 860, 170, In, 0.5 + 0.3 * cl(u / Math.max(1, d)), "FASTING", GREEN);
    tag("KEEPS COUNTING", CX, 1100, GREEN, Ti, 40);
    tag("EVEN UNWATCHED", CX, 1190, GOLD, Wa, 36);
  }
  if (id === "s7") {
    const Li = on("s7", "live", u, 0.05, 0.3);
    person(CX, 1110, 0.9, GREEN, In, 1);
    check(CX + 200, 1060, 0.4, Li);
  }
  x.restore();

  if (id === "s1") words(["STOP CHECKING", "THE TIMER"], RED, 380, -LEAD - 0.8, 1, 130, flash(u, at("s1", "longer")) * 0.7);
  if (id === "s2") words(["AGAIN.", "AND AGAIN."], RED, 400, -LEAD, 1, 140, flash(u, at("s2", "again")) * 0.6);
  if (id === "s3") words(["FOOD ON", "YOUR MIND"], RED, 400, -LEAD, 1, 140, flash(u, at("s3", "drags")) * 0.6);
  if (id === "s4") words(["LOOK", "ONCE"], GREEN, 400, -LEAD, 1, 140, flash(u, at("s4", "close")) * 0.6);
  if (id === "s5") words(["SET ONE", "ALARM"], GOLD, 400, -LEAD, 1, 140, flash(u, at("s5", "alarm")) * 0.6);
  if (id === "s6") words(["IT COUNTS", "FOR YOU"], GREEN, 400, -LEAD, 1, 140, flash(u, at("s6", "watch")) * 0.6);
  if (id === "s7") words(["LOOK ONCE.", "LIVE YOUR DAY."], ORANGE, 640, -LEAD, 1, 150, flash(u, at("s7", "live")));
  if (id === "s8") {
    const [c1 = "DOWNLOAD", c2 = "DOFAST"] = BRAND.cta || [];
    const k = back(0.0, 0.35, u);
    x.save(); x.translate(CX, 590); x.scale(k, k);
    timer(0, 0, 130, 1, 0.75 + 0.1 * cl(u / 3), "", ORANGE);
    x.strokeStyle = WHITE; x.lineWidth = 12; x.lineCap = "round"; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -70); x.moveTo(0, 0); x.lineTo(50, 24); x.stroke();
    x.restore();
    words([c1], WHITE, 840, 0.15, 1, 130);
    words([c2], ORANGE, 990, 0.3, 1, 140);
    if (BRAND.sub) tag(BRAND.sub, CX, 1105, GREEN, sm(0.5, 0.75, u), 40);
    tag("GENERAL INFO, NOT MEDICAL ADVICE", CX, 1190, WHITE, sm(0.7, 0.95, u), 30);
  }
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["timer-once"] = Promise.resolve().then(() => draw(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => draw(e.detail.time));
