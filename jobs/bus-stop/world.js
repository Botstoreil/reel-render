// bus-stop (Apex 68, TikTok, NEVER) - TOP-DOWN STREET MAP with SIGHT CONES: a two-lane street from above, a bus stopped at
// the kerb. The rider's view is a cone; the bus throws a red BLIND ZONE in front of it. s2-s3 the red bike passes fast,
// a person steps out of the blind zone in front of the bus. s4 the green bike slows and moves away (blind zone shrinks),
// s5 a side-view bubble shows feet under the bus, s6 the bus becomes a parked truck and van, someone walks out behind
// the van. Generic vehicles and people only. Time only from hf-seek.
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
const TY = 330;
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

// ---------- street ----------
const RL = 180, RR = 870, MID = 525;          // road edges and centre line
function street(t, scroll) {
  x.fillStyle = "#030a16"; x.fillRect(0, 0, 1080, 1920);
  x.fillStyle = "#0e1828"; x.fillRect(RR, 0, 1080 - RR, 1920); x.fillRect(0, 0, RL, 1920);       // pavements
  x.fillStyle = "#18233a"; x.fillRect(RL, 0, RR - RL, 1920);
  glow(CYAN, 12, () => { x.strokeStyle = rgba(CYAN, 0.7); x.lineWidth = 5; x.beginPath(); x.moveTo(RL, 0); x.lineTo(RL, 1920); x.moveTo(RR, 0); x.lineTo(RR, 1920); x.stroke(); });
  x.strokeStyle = rgba(WHITE, 0.55); x.lineWidth = 7; x.setLineDash([50, 50]); x.lineDashOffset = -scroll; x.beginPath(); x.moveTo(MID, 0); x.lineTo(MID, 1920); x.stroke(); x.setLineDash([]);
  x.font = FONT(26); x.fillStyle = rgba(CYAN, 0.55); x.textAlign = "left"; x.textBaseline = "top"; x.fillText("STREET  /  TOP VIEW", 200, 1420);
}
function vehicle(X, Y, w, h, kind, a = 1) {   // X,Y = top-left; front faces up
  if (a <= 0) return;
  x.save(); x.globalAlpha = a;
  glow(CYAN, 16, () => { x.fillStyle = "#22324d"; rr(X, Y, w, h, 18); x.fill(); x.strokeStyle = CYAN; x.lineWidth = 5; rr(X, Y, w, h, 18); x.stroke(); });
  x.fillStyle = rgba(CYAN, 0.35); rr(X + 12, Y + 12, w - 24, 34, 10); x.fill();                    // windscreen
  if (kind === "bus") { for (let i = 0; i < 3; i++) { x.fillStyle = "#2f4466"; rr(X + 22, Y + 110 + i * 100, w - 44, 60, 8); x.fill(); } }
  if (kind === "truck") { x.strokeStyle = rgba(CYAN, 0.6); x.lineWidth = 4; x.beginPath(); x.moveTo(X, Y + 90); x.lineTo(X + w, Y + 90); x.stroke(); }
  x.font = FONT(kind === "bus" ? 40 : 30); x.fillStyle = rgba(WHITE, 0.6); x.textAlign = "center"; x.textBaseline = "middle";
  x.save(); x.translate(X + w / 2, Y + h * 0.6); x.rotate(-Math.PI / 2); x.fillText(kind.toUpperCase(), 0, 0); x.restore();
  x.restore();
}
function person(X, Y, phase, c = ORANGE, a = 1) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(X, Y); x.scale(1.6, 1.6);   // round 2: person read too small
  const s = Math.sin(phase) * 14;
  x.fillStyle = c; x.beginPath(); x.ellipse(s, -14, 9, 16, 0, 0, Math.PI * 2); x.fill(); x.beginPath(); x.ellipse(-s, 14, 9, 16, 0, 0, Math.PI * 2); x.fill(); // feet
  glow(c, 20, () => { x.fillStyle = c; x.beginPath(); x.ellipse(0, 0, 18, 34, 0, 0, Math.PI * 2); x.fill(); });
  x.fillStyle = INK; x.beginPath(); x.arc(0, 0, 15, 0, Math.PI * 2); x.fill(); x.fillStyle = WHITE; x.beginPath(); x.arc(0, 0, 11, 0, Math.PI * 2); x.fill();
  x.restore();
}
function bike(X, Y, c, speed = 0) {
  if (speed > 0) { x.strokeStyle = rgba(c, 0.5 * speed); x.lineWidth = 5; for (const o of [-18, 0, 18]) { x.beginPath(); x.moveTo(X + o, Y + 70); x.lineTo(X + o, Y + 70 + 140 * speed); x.stroke(); } }
  x.save(); x.translate(X, Y); x.rotate(-Math.PI / 2);
  x.fillStyle = "#2a3a55"; rr(22, -9, 34, 18, 9); x.fill(); rr(-56, -10, 34, 20, 9); x.fill();
  glow(c, 18, () => { x.fillStyle = c; x.beginPath(); x.moveTo(40, 0); x.lineTo(14, -22); x.lineTo(-40, -18); x.lineTo(-48, 0); x.lineTo(-40, 18); x.lineTo(14, 22); x.closePath(); x.fill(); });
  x.fillStyle = INK; x.beginPath(); x.arc(-6, 0, 13, 0, Math.PI * 2); x.fill(); x.fillStyle = CYAN; x.beginPath(); x.arc(-4, 0, 9, 0, Math.PI * 2); x.fill();
  x.restore();
}
// sight cone from the rider, and the blind zone the vehicle casts (rays through its front-left and rear-left corners)
function sight(B, a, c = GREEN) {
  if (a <= 0) return;
  const g = x.createRadialGradient(B[0], B[1], 20, B[0], B[1], 900);
  g.addColorStop(0, rgba(c, 0.28 * a)); g.addColorStop(1, rgba(c, 0));
  x.fillStyle = g; x.beginPath(); x.moveTo(B[0], B[1]); x.arc(B[0], B[1], 900, -Math.PI / 2 - 0.5, -Math.PI / 2 + 0.5); x.closePath(); x.fill();
}
function blind(B, V, a) {
  if (a <= 0) return;
  const C1 = [V[0], V[1]], C2 = [V[0], V[1] + V[3]], far = (C) => [C[0] + (C[0] - B[0]) * 6, C[1] + (C[1] - B[1]) * 6];
  if (B[1] < C1[1] + 40) return;   // round 2: was C2 (rear corner), which hid the zone exactly while the bike passed the bus
  const F1 = far(C1);
  x.save(); x.beginPath(); x.rect(RL, 0, 1080 - RL, 1920); x.clip();
  x.fillStyle = rgba(RED, 0.22 * a); x.beginPath(); x.moveTo(C1[0], C1[1]); x.lineTo(F1[0], F1[1]); x.lineTo(1080, F1[1]); x.lineTo(1080, C1[1]); x.lineTo(V[0] + V[2], C1[1]); x.closePath(); x.fill();
  x.strokeStyle = rgba(RED, 0.8 * a); x.lineWidth = 4; x.setLineDash([14, 10]); x.beginPath(); x.moveTo(C1[0], C1[1]); x.lineTo(F1[0], F1[1]); x.stroke(); x.setLineDash([]);
  x.restore();
  void C2;
}
// s5: side-view bubble under the bus: wheels, the dark gap, two feet behind it
function feetBubble(a, t) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(355, 820); const s = 0.6 + 0.4 * back(0, 1, a); x.scale(s, s);
  x.fillStyle = "rgba(5,11,24,0.96)"; x.beginPath(); x.arc(0, 0, 150, 0, Math.PI * 2); x.fill();
  x.save(); x.beginPath(); x.arc(0, 0, 146, 0, Math.PI * 2); x.clip();
  x.fillStyle = "#22324d"; x.fillRect(-200, -150, 400, 150); x.strokeStyle = CYAN; x.lineWidth = 5; x.strokeRect(-200, -150, 400, 150);
  x.fillStyle = "#0b1220"; x.fillRect(-200, 0, 400, 60);
  for (const wx of [-110, 110]) { x.fillStyle = "#0a0f18"; x.beginPath(); x.arc(wx, 25, 38, 0, Math.PI * 2); x.fill(); x.strokeStyle = CYAN; x.lineWidth = 5; x.stroke(); }
  const k = Math.sin(t * 6) * 6;
  glow(ORANGE, 20, () => { x.fillStyle = ORANGE; rr(-18 + k, 30, 34, 26, 8); x.fill(); rr(14 - k, 34, 34, 22, 8); x.fill(); x.fillRect(-12 + k, -4, 14, 36); x.fillRect(20 - k, 0, 14, 36); });
  x.strokeStyle = rgba(CYAN, 0.6); x.lineWidth = 3; x.beginPath(); x.moveTo(-200, 62); x.lineTo(200, 62); x.stroke();
  x.restore();
  glow(CYAN, 18, () => { x.strokeStyle = CYAN; x.lineWidth = 6; x.beginPath(); x.arc(0, 0, 150, 0, Math.PI * 2); x.stroke(); });
  x.font = FONT(28); x.fillStyle = CYAN; x.textAlign = "center"; x.fillText("UNDER THE BUS", 0, -110);
  x.restore();
}

const BUS = [700, 560, 150, 470];    // x, y, w, h at the kerb in the right lane
function frame(t) {
  const { id, u, d } = sceneOf(t);
  curU = u;
  x.setTransform(1, 0, 0, 1, 0, 0);
  let bx = 610, by = 1500, col = RED, speed = 0, busA = 1, coneA = 0, blindA = 0, scroll = 0;
  let ped = null;
  const L = [];

  if (id === "s1") { by = lerp(1650, 1380, cl(u / d)); speed = 0.6; coneA = sm(1, 2, u); }
  if (id === "s2") {
    const Pa = at("s2", "pass"), Sp = at("s2", "speed"), La = at("s2", "lane"), Em = at("s2", "empty");
    by = lerp(1380, 1060, cl(u / d)); speed = 1; coneA = 1; blindA = sm(La - 0.2, Em, u);
    L.push(() => tag("FAST PAST THE BUS", 510, TY, RED, sm(Pa - 0.1, Pa + 0.15, u) * (1 - sm(La - 0.25, La - 0.05, u)), 52));
    L.push(() => tag("LANE LOOKS EMPTY", 510, TY, ORANGE, sm(La - 0.1, La + 0.15, u), 52));
    void Sp;
  }
  if (id === "s3") {
    const St = at("s3", "steps"), Fr = at("s3", "front"), Pa = at("s3", "path");
    by = lerp(1060, 760, sm(0, Pa + 0.3, u)); speed = 1 - sm(Pa, Pa + 0.4, u); coneA = 1; blindA = 1;
    const w = sm(St - 0.2, Pa + 0.1, u); ped = { X: lerp(790, 630, w), Y: 520, ph: u * 9, c: ORANGE, a: sm(St - 0.4, St - 0.1, u) };
    L.push(() => tag("HIDDEN BY THE BUS", 510, TY, RED, sm(St - 0.1, St + 0.15, u) * (1 - sm(Pa - 0.45, Pa - 0.25, u)), 52));
    L.push(() => tag("RIGHT INTO YOUR PATH", 510, TY, RED, sm(Pa - 0.3, Pa, u), 52));
    L.push(() => { const a = flash(u, Pa + 0.25) * 1.2; if (a <= 0) return; glow(RED, 40, () => { x.globalAlpha = cl(a); x.strokeStyle = RED; x.lineWidth = 10; x.beginPath(); x.arc(625, 620, 90 + 40 * a, 0, Math.PI * 2); x.stroke(); x.globalAlpha = 1; }); });
  }
  if (id === "s4") {
    const Sl = at("s4", "slow"), Mo = at("s4", "move"), Aw = at("s4", "away");
    col = GREEN; const k = cl(u / d); by = lerp(1500, 1180, 1 - (1 - k) * (1 - k)); bx = lerp(640, 570, sm(Mo - 0.1, Aw + 0.4, u)); speed = 0.2 * (1 - sm(Sl, Sl + 0.5, u)); coneA = 1; blindA = 1;
    L.push(() => tag("SLOW DOWN", 510, TY, GREEN, sm(Sl - 0.1, Sl + 0.15, u) * (1 - sm(Mo - 0.25, Mo - 0.05, u)), 60));
    L.push(() => tag("MOVE AWAY FROM IT", 510, TY, GREEN, sm(Mo - 0.1, Mo + 0.15, u), 52));
  }
  if (id === "s5") {
    const Wa = at("s5", "watch"), Fe = at("s5", "feet"), Co = at("s5", "cover"), Br = at("s5", "brakes");
    col = GREEN; by = lerp(1180, 1110, cl(u / d)); bx = 570; coneA = 1; blindA = 1;
    L.push(() => feetBubble(sm(Wa - 0.1, Wa + 0.3, u), t));
    L.push(() => tag("WATCH FOR FEET", 510, TY, ORANGE, sm(Fe - 0.4, Fe - 0.1, u) * (1 - sm(Co - 0.25, Co - 0.05, u)), 56));
    L.push(() => tag("COVER YOUR BRAKES", 510, TY, GREEN, sm(Co - 0.1, Co + 0.15, u), 52));
    L.push(() => { const a = sm(Br - 0.3, Br, u); if (a <= 0) return; glow(ORANGE, 24, () => { x.globalAlpha = a; x.strokeStyle = ORANGE; x.lineWidth = 6; x.beginPath(); x.arc(bx, by - 30, 48, 0, Math.PI * 2); x.stroke(); x.globalAlpha = 1; }); });
  }
  if (id === "s6") {
    const Tr = at("s6", "trucks"), Va = at("s6", "vans"), Pe = at("s6", "people"), Be = at("s6", "behind");
    col = GREEN; busA = 1 - sm(0, 0.35, u); by = lerp(1450, 1300, cl(u / d)); bx = 570; speed = 0.15; coneA = 1;
    L.push(() => { vehicle(705, 380, 140, 330, "truck", sm(Tr - 0.3, Tr, u)); vehicle(715, 820, 120, 220, "van", sm(Va - 0.3, Va, u)); });
    const w = sm(Pe - 0.1, Be + 0.5, u); ped = { X: lerp(790, 650, w), Y: 1090, ph: u * 9, c: ORANGE, a: sm(Pe - 0.3, Pe, u) };
    L.push(() => tag("PARKED TRUCKS", 510, TY, ORANGE, sm(Tr - 0.1, Tr + 0.15, u) * (1 - sm(Va - 0.25, Va - 0.05, u)), 56));
    L.push(() => tag("AND VANS", 510, TY, ORANGE, sm(Va - 0.1, Va + 0.15, u) * (1 - sm(Pe - 0.25, Pe - 0.05, u)), 60));
    L.push(() => tag("PEOPLE WALK OUT BEHIND", 510, TY, RED, sm(Pe - 0.1, Pe + 0.15, u), 48));
  }
  if (id === "s7" || id === "s8") { col = GREEN; by = 1300; bx = 570; }

  scroll = t * 300;
  street(t, scroll);
  // bus stop shelter on the pavement
  x.fillStyle = "#16233a"; x.fillRect(890, 640, 70, 260); x.strokeStyle = rgba(CYAN, 0.6); x.lineWidth = 3; x.strokeRect(890, 640, 70, 260);
  const B = [bx, by - 40];
  sight(B, coneA);
  if (busA > 0) blind(B, BUS, blindA * busA);
  vehicle(BUS[0], BUS[1], BUS[2], BUS[3], "bus", busA);
  if (ped) person(ped.X, ped.Y, ped.ph, ped.c, ped.a);
  bike(bx, by, col, speed);
  L.forEach((f) => f());

  if (id === "s1") words(["NEVER RIDE FAST", "PAST A STOPPED BUS"], RED, 400, -0.6, 1, 150, Math.max(flash(u, at("s1", "never")), flash(u, at("s1", "fast"))));
  if (id === "s7") {
    x.save(); x.fillStyle = "rgba(5,11,24,0.82)"; x.fillRect(0, 0, 1080, 1920); x.restore();
    words(["BIG VEHICLE?"], ORANGE, 620, 0.0, 1, 160, flash(u, at("s7", "vehicle")));
    words(["HIDDEN PERSON."], ORANGE, 900, at("s7", "hidden") - 0.05, 1, 160, flash(u, at("s7", "person")));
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
window.__hf.buildReady["bus-stop"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
