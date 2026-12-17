// fuel-reserve (Apex 77, TikTok, NEVER) - 8-BIT ARCADE style: a top-down pixel highway like an old racing game,
// chunky sprites on a 10 px grid, a FUEL gauge HUD with a blinking pump light, GAME OVER on the wrong way.
// s2-s3 red: the bike scrolls past a gas station, moves to the fast lane, the gauge hits E, the scroll stops, cars
// close in from behind, GAME OVER + red X. s4-s6 green: the light comes on and the bike pulls straight into a station,
// the gauge fills; a pixel route map with the next pump before half a tank; a range bar from FULL to EMPTY. Time only
// from hf-seek.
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
const RED = "#ff4d4d", GREEN = "#4dff7a", VIOLET = "#b48cff", ORANGE = "#ffa62b", WHITE = "#f8f8f8", INK = "#0c0a1c", NIGHT = "#140f2e", ASPH = "#3b3a4f", GRASS = "#1f7a3a", GRASS2 = "#2a9a4a", YEL = "#ffe14d";
const FONT = (px) => `900 ${px}px Inter, Arial, sans-serif`;
const MONO = (px) => `900 ${px}px "Courier New", Courier, monospace`;
const P = 10;
const sn = (v) => Math.round(v / P) * P;
function px(X, Y, w, h, c) { x.fillStyle = c; x.fillRect(sn(X), sn(Y), sn(w), sn(h)); }
function rr(X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }

let curU = 0;
function words(lines, color, cy, t0, a = 1, maxPx = 150, flashK = 0) {
  if (a <= 0) return;
  x.save(); x.textAlign = "center"; x.textBaseline = "middle"; x.lineJoin = "miter";
  const sizes = lines.map((L) => { x.font = FONT(100); return Math.min(maxPx, (830 / x.measureText(L).width) * 100); });
  const tot = sizes.reduce((s, p) => s + p * 1.06, 0);
  let y = cy - tot / 2, wi = 0;
  lines.forEach((L, li) => {
    const pxs = sizes[li]; x.font = FONT(pxs);
    const parts = L.split(" "), sp = x.measureText(" ").width;
    const ws = parts.map((p) => x.measureText(p).width), full = ws.reduce((s, w) => s + w, 0) + sp * (parts.length - 1);
    let X = 510 - full / 2; const Y = y + pxs * 0.53;
    parts.forEach((p, i) => {
      const s0 = t0 + wi * 0.07, on = curU >= s0 ? 1 : 0;      // arcade: words pop in hard, no ease
      if (on) {
        x.save(); x.translate(X + ws[i] / 2, Y); x.globalAlpha = a;
        x.fillStyle = INK; x.fillText(p, 8, 8);                // hard drop shadow
        x.lineWidth = Math.max(10, pxs * 0.12); x.strokeStyle = INK; x.strokeText(p, 0, 0);
        x.fillStyle = flashK > 0.05 ? WHITE : color; x.fillText(p, 0, 0);
        x.restore();
      }
      X += ws[i] + sp; wi++;
    });
    y += pxs * 1.06;
  });
  x.restore();
}
const TY = 330;
function tag(txt, X, Y, color, a, pxs = 56) {   // arcade dialog box: square corners, double pixel border
  if (a <= 0.02) return;
  x.save(); x.font = FONT(pxs);
  const w = x.measureText(txt).width + 64, h = pxs * 1.6;
  X = cl(X, 80 + w / 2, 925 - w / 2); Y = cl(Y, 300, 1360);
  const s = a < 0.5 ? 0.85 : 1;                                  // stepped pop, like a sprite
  x.translate(X, Y); x.scale(s, s); x.globalAlpha = Math.min(1, a * 1.5);
  x.fillStyle = INK; x.fillRect(-w / 2, -h / 2, w, h);
  x.fillStyle = color; x.fillRect(-w / 2, -h / 2, w, 8); x.fillRect(-w / 2, h / 2 - 8, w, 8); x.fillRect(-w / 2, -h / 2, 8, h); x.fillRect(w / 2 - 8, -h / 2, 8, h);
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = color; x.fillText(txt, 0, 3);
  x.restore();
}

// ---------- road ----------
const RL = 140, RR = 800, LANES = [250, 470, 690], BY = 900;   // round 2: bigger sprites   // fast lane = left
function road(p) {
  x.fillStyle = NIGHT; x.fillRect(0, 0, 1080, 1920);
  // grass with scrolling pixel tufts
  px(0, 0, RL, 1920, GRASS); px(RR, 0, 1080 - RR, 1920, GRASS);
  for (let i = 0; i < 40; i++) { const Y = ((i * 170 + p) % 1960) - 40; px((i * 53) % (RL - 30), Y, 20, 20, GRASS2); px(RR + 20 + ((i * 71) % 220), (Y + 80) % 1960, 20, 20, GRASS2); }
  px(RL, 0, RR - RL, 1920, ASPH);
  px(RL, 0, 10, 1920, WHITE); px(RR - 10, 0, 10, 1920, WHITE);
  for (const lx of [360, 580]) for (let k = -1; k < 18; k++) px(lx - 5, k * 120 + (p % 120), 10, 60, "#d8d8e8");
}
function bikeSprite(cx, cy, col, dead = 0) {
  x.save(); x.translate(sn(cx), sn(cy)); x.scale(1.8, 1.8);
  px(-15, -90, 30, 40, "#111"); px(-15, 50, 30, 40, "#111");         // tyres
  px(-25, -50, 50, 100, col);                                        // body
  px(-50, -60, 100, 15, "#9a9aa8");                                  // bars
  px(-40, 0, 80, 30, "#262640");                                     // shoulders
  px(-20, -10, 40, 40, WHITE); px(-20, -10, 40, 10, "#c8c8d0");      // helmet
  px(-10, -100, 20, 10, dead ? "#444" : YEL);                        // headlight
  px(-10, 90, 20, 10, RED);                                          // tail light
  x.restore();
}
function carSprite(cx, cy, col) {
  x.save(); x.translate(sn(cx), sn(cy)); x.scale(1.5, 1.5);
  px(-55, -95, 110, 190, col); px(-45, -70, 90, 40, "#1a2a44"); px(-45, 40, 90, 30, "#1a2a44");
  px(-55, -95, 20, 10, YEL); px(35, -95, 20, 10, YEL);
  px(-65, -70, 10, 30, "#111"); px(55, -70, 10, 30, "#111"); px(-65, 40, 10, 30, "#111"); px(55, 40, 10, 30, "#111");
  x.restore();
}
function station(cx, cy, a = 1, hi = 0) {   // pixel gas station on the right shoulder
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(sn(cx), sn(cy));
  px(-110, -80, 220, 70, hi ? GREEN : RED); px(-110, -20, 220, 10, INK);
  x.font = MONO(40); x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = WHITE; x.fillText("FUEL", 0, -44);
  px(-80, 0, 30, 70, "#d0d0d8"); px(50, 0, 30, 70, "#d0d0d8");
  px(-75, 10, 20, 20, INK); px(55, 10, 20, 20, INK);
  x.restore();
}
function pumpIcon(cx, cy, col, s = 1) {
  x.save(); x.translate(cx, cy); x.scale(s, s);
  px(-20, -30, 40, 60, col); px(-10, -20, 20, 15, INK); px(20, -20, 10, 10, col); px(30, -20, 10, 40, col);
  x.restore();
}
function hud(seg, blink, a = 1) {   // FUEL gauge, 10 segments, pump light
  if (a <= 0) return;
  x.save(); x.globalAlpha = a;
  const X0 = 0, Y0 = 0; x.translate(390, 1095); x.scale(1.3, 1.3);
  px(X0, Y0, 410, 100, INK); px(X0, Y0, 410, 8, "#6a6a8a"); px(X0, Y0 + 92, 410, 8, "#6a6a8a");
  x.font = MONO(28); x.fillStyle = WHITE; x.textAlign = "left"; x.textBaseline = "middle";
  x.fillText("E", X0 + 14, Y0 + 50); x.fillText("F", X0 + 300, Y0 + 50);
  for (let i = 0; i < 10; i++) {
    const on = i < Math.round(seg), c = seg <= 1.5 ? RED : seg <= 5.5 ? ORANGE : GREEN;
    px(X0 + 40 + i * 25, Y0 + 30, 20, 40, on ? c : "#2a2a3a");
  }
  pumpIcon(X0 + 365, Y0 + 50, blink ? (seg <= 1.5 ? RED : ORANGE) : "#3a3a4a", 0.9);
  x.restore();
}
function stampX(X, Y, a) {
  if (a <= 0) return;
  x.save(); x.translate(X, Y); x.globalAlpha = cl(a * 1.3);
  for (let i = -8; i <= 8; i++) { px(i * 10 - 15, i * 10 - 15, 30, 30, RED); px(-i * 10 - 15, i * 10 - 15, 30, 30, RED); }
  x.restore();
}
function check(X, Y, a) {
  if (a <= 0) return;
  x.save(); x.translate(X, Y); x.globalAlpha = cl(a * 1.3);
  for (let i = 0; i <= 5; i++) px(-70 + i * 10, -10 + i * 10, 30, 30, GREEN);
  for (let i = 0; i <= 10; i++) px(-10 + i * 10, 40 - i * 10, 30, 30, GREEN);
  x.restore();
}
function integ(vf, u) { let p = 0; const dt = 1 / 60; for (let t = 0; t < u; t += dt) p += vf(t) * dt; return p; }

// route map (s5)
const ROUTE = [[200, 1180], [200, 1000], [420, 940], [420, 760], [700, 700], [700, 560], [860, 520]];
function routeAt(k) {
  const segs = []; let tot = 0;
  for (let i = 1; i < ROUTE.length; i++) { const l = Math.hypot(ROUTE[i][0] - ROUTE[i - 1][0], ROUTE[i][1] - ROUTE[i - 1][1]); segs.push(l); tot += l; }
  let d = k * tot;
  for (let i = 0; i < segs.length; i++) { if (d <= segs[i]) { const f = d / segs[i]; return [lerp(ROUTE[i][0], ROUTE[i + 1][0], f), lerp(ROUTE[i][1], ROUTE[i + 1][1], f)]; } d -= segs[i]; }
  return ROUTE[ROUTE.length - 1];
}

const V = 900;
function frame(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  const blink = Math.floor((u + 10) * 4) % 2 === 0;
  const L = [];
  let mode = "road", p = V * Math.max(0, u), bx = LANES[1], col = RED, seg = 1, hudA = 1, dead = 0;
  const cars = [];
  let st = null;

  if (id === "s2") {
    const Pl = at("s2", "plenty", 1, 0.3), Sk = at("s2", "skip", 1, 0.7), Stn = at("s2", "station", 1, 0.85) + 0.25;
    st = [910, BY + V * (u - Stn), 1, 0];
    L.push(() => tag("PLENTY LEFT?", 510, TY, RED, sm(Pl - 0.1, Pl + 0.1, u) * (1 - sm(Sk - 0.25, Sk - 0.05, u)), 66));
    L.push(() => tag("SKIPS THE STATION", 510, TY, RED, sm(Sk - 0.1, Sk + 0.1, u), 56));
  }
  if (id === "s3") {
    const Di = at("s3", "dies", 1, 0.25), Fa = at("s3", "fast", 1, 0.45), Tr = at("s3", "traffic", 1, 0.75);
    p = integ((tt) => V * (1 - sm(Di - 0.2, Di + 0.9, tt)), u);
    bx = lerp(LANES[1], LANES[0], sm(0, Math.max(0.4, Di - 0.1), u));
    seg = u < Di ? 1 : 0; dead = u > Di ? 1 : 0;
    cars.push([LANES[0], lerp(2150, 1250, sm(Tr - 0.7, Tr + 0.4, u)), "#4d7cff"]);
    cars.push([LANES[1], lerp(2200, -300, sm(Fa, Fa + 1.4, u)), "#ffd24d"]);
    L.push(() => tag("ENGINE DIES", 510, TY, RED, sm(Di - 0.1, Di + 0.1, u) * (1 - sm(Fa - 0.25, Fa - 0.05, u)), 66));
    L.push(() => tag("IN THE FAST LANE", 510, TY, RED, sm(Fa - 0.1, Fa + 0.1, u) * (1 - sm(Tr - 0.25, Tr - 0.05, u)), 58));
    L.push(() => tag("TRAFFIC BEHIND YOU", 510, TY, RED, sm(Tr - 0.1, Tr + 0.1, u), 54));
    L.push(() => { if (u > Tr + 0.4 && blink) words(["!!"], YEL, 1110, -9, 1, 90); });
    L.push(() => { if (u > Tr + 0.6) words(["GAME OVER"], RED, 560, Tr + 0.6, 1, 150); });
    L.push(() => stampX(LANES[0] + 140, BY - 160, sm(Tr + 0.9, Tr + 1.1, u)));
  }
  if (["s4", "s5", "s6", "s7", "s8"].includes(id)) col = GREEN;
  if (id === "s4") {
    const Li = at("s4", "light", 1, 0.5), Fi = at("s4", "fill", 1, 0.3);
    bx = LANES[2];
    // round 2: "light" is spoken AFTER "fill" - pull in on "fill", the light tag lands on "light"
    const stop = Fi + 1.0;
    p = integ((tt) => V * (1 - sm(stop - 0.8, stop, tt)), u);
    const k = sm(Fi - 0.1, stop, u);
    bx = lerp(LANES[2], 870, k);
    st = [910, lerp(-200, BY - 260, sm(-0.2, stop, u)), 1, 1];
    seg = u < stop + 0.1 ? 1 : 1 + 9 * sm(stop + 0.1, d + 0.1, u);
    L.push(() => tag("FILL UP RIGHT AWAY", 510, TY, GREEN, sm(Fi - 0.1, Fi + 0.1, u) * (1 - sm(Li - 0.25, Li - 0.05, u)), 56));
    L.push(() => tag("AS SOON AS THE LIGHT IS ON", 510, TY, ORANGE, sm(Li - 0.1, Li + 0.1, u), 42));
  }
  if (id === "s5") {
    mode = "map";
    const Lo = at("s5", "long", 1, 0.2), Ha = at("s5", "half", 1, 0.8);
    const k = 0.46 * sm(0, Ha + 0.1, u) + 0.5 * sm(Ha + 0.5, d + 1.5, u);
    seg = k <= 0.46 ? 10 - 10 * (k / 0.46) * 0.5 : 10;
    L.push(() => {
      x.fillStyle = "#0a1630"; x.fillRect(0, 0, 1080, 1920);
      x.fillStyle = "#13264a"; for (let i = 0; i < 1080; i += 60) x.fillRect(i, 0, 4, 1920); for (let j = 0; j < 1920; j += 60) x.fillRect(0, j, 1080, 4);
      for (let i = 0; i < 300; i++) { const [X, Y] = routeAt(i / 300); px(X - 10, Y - 10, 20, 20, i / 300 < k ? GREEN : "#6a6a8a"); }
      const near = sm(Ha - 0.2, Ha + 0.1, u);
      const [p1x, p1y] = routeAt(0.46); pumpIcon(p1x + 60, p1y - 10, near ? GREEN : WHITE, 1.2 + 0.2 * near);
      const [p2x, p2y] = routeAt(0.92); pumpIcon(p2x - 10, p2y + 70, WHITE, 1.2);
      const [bxm, bym] = routeAt(k); px(bxm - 25, bym - 25, 50, 50, YEL); px(bxm - 15, bym - 15, 30, 30, INK);
      x.font = MONO(34); x.fillStyle = WHITE; x.textAlign = "left"; x.fillText("ROUTE MAP", 90, 470);
    });
    L.push(() => tag("LONG RIDE", 510, TY, GREEN, sm(Lo - 0.1, Lo + 0.1, u) * (1 - sm(Ha - 0.35, Ha - 0.15, u)), 72));
    L.push(() => tag("STOP BEFORE HALF A TANK", 510, TY, GREEN, sm(Ha - 0.15, Ha + 0.05, u), 46));
  }
  if (id === "s6") {
    mode = "range";
    const Kn = at("s6", "know", 1, 0.1), Fu = at("s6", "full", 1, 0.75);
    const k = sm(0.1, d - 0.2, u);
    seg = 10 - 9 * k;
    L.push(() => {
      x.fillStyle = NIGHT; x.fillRect(0, 0, 1080, 1920);
      px(100, 760, 820, 20, "#6a6a8a");
      for (let i = 0; i <= 8; i++) px(100 + i * 102, 740, 10, 60, "#6a6a8a");
      x.font = MONO(40); x.textBaseline = "middle"; x.textAlign = "left"; x.fillStyle = GREEN; x.fillText("FULL", 90, 850);
      x.textAlign = "right"; x.fillStyle = RED; x.fillText("EMPTY", 930, 850);
      px(100, 760, 820 * k, 20, ORANGE);
      x.save(); x.translate(100 + 820 * k, 690); x.rotate(Math.PI / 2); x.scale(0.5, 0.5); bikeSprite(0, 0, GREEN); x.restore();
      px(250, 930, 520, 110, INK); px(250, 930, 520, 8, "#6a6a8a");
      x.font = MONO(62); x.textAlign = "center"; x.fillStyle = YEL; x.fillText("= YOUR RANGE", 510, 990);   // no invented km number
    });
    L.push(() => tag("KNOW YOUR RANGE", 510, TY, GREEN, sm(Kn - 0.1, Kn + 0.1, u) * (1 - sm(Fu - 0.25, Fu - 0.05, u)), 60));
    L.push(() => tag("ON ONE FULL TANK", 510, TY, GREEN, sm(Fu - 0.1, Fu + 0.1, u), 58));
    L.push(() => check(830, 560, sm(d - 0.6, d - 0.3, u)));
  }
  if (id === "s7" || id === "s8") { p = 0; seg = 10; }

  if (mode === "road") {
    road(p);
    if (st) station(st[0], st[1], st[2], st[3]);
    cars.forEach(([cx, cy, c]) => carSprite(cx, cy, c));
    bikeSprite(bx, BY, col, dead);
  }
  L.forEach((fn) => fn());
  hud(seg, seg <= 1.5 ? blink : true, hudA);

  if (id === "s1") words(["NEVER RIDE", "ON RESERVE"], RED, 520, -0.6, 1, 170, Math.max(flash(u, at("s1", "never", 1, 0.4)), flash(u, at("s1", "reserve", 1, 0.85))));
  if (id === "s7") {
    x.save(); x.fillStyle = "rgba(12,10,28,0.94)"; x.fillRect(0, 0, 1080, 1920); x.restore();
    words(["LIGHT ON?"], ORANGE, 660, 0.0, 1, 170, flash(u, at("s7", "on", 1, 0.3)));
    words(["FILL UP NOW."], ORANGE, 900, at("s7", "fill", 1, 0.55) - 0.05, 1, 160, flash(u, at("s7", "now", 1, 0.8)));
  }
  if (id === "s8") {
    x.save(); x.fillStyle = "rgba(12,10,28,0.97)"; x.fillRect(0, 0, 1080, 1920); x.restore();
    const [c1 = "DOWNLOAD", c2 = "APEX"] = BRAND.cta || [];
    words([c1], WHITE, 720, 0.1, 1, 130);
    words([c2], RED, 920, 0.25, 1, 170);
    if (BRAND.sub) tag(BRAND.sub, 510, 1110, GREEN, sm(0.5, 0.75, u), 50);
  }
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["fuel-reserve"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
