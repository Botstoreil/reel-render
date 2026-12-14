// wittly-names-masked (Wittly reel 11, series D trust: names and numbers are masked automatically + the real import screen).
// STYLE: REDACTED FILE - a chat screenshot clipped to a manila case file; the risky bits glow red, then thick black
// marker strokes redact them into lime [Name 1] chips. Different from reels 1-9. Same voice (af_heart 1.3) and brand card.
// All chat content is invented (555-01xx is a fictional number range, example.com a reserved domain).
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
const back = (a, b, v) => { const t = cl((v - a) / (b - a)); const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const sceneOf = (t) => { let id = IDS[0]; for (const k of IDS) if (t >= S[k][0]) id = k; return { id, u: t - S[id][0] - LEAD, d: S[id][1] }; };

const cv = document.getElementById("world");
const x = cv.getContext("2d");

const BG = "#120d22", BG2 = "#0b0814";
const LIME = "#c8ff3d", VIOLET = "#b9a4ff", MINT = "#7ff0b8", CYAN = "#8fe4ff", RED = "#ff4d5a", ORANGE = "#ffa040", WHITE = "#ffffff";
const CX = 480, TAU = Math.PI * 2;
const FONT = (px, w = 900) => `${w} ${px}px Inter, "Helvetica Neue", Arial, sans-serif`;

const SHOT = new Image(); SHOT.src = "assets/mask.png";
const shotReady = new Promise((res) => { if (SHOT.complete && SHOT.naturalWidth) res(); else { SHOT.onload = res; SHOT.onerror = res; } });
const rr = (c, X, Y, w, h, r) => { c.beginPath(); c.moveTo(X + r, Y); c.arcTo(X + w, Y, X + w, Y + h, r); c.arcTo(X + w, Y + h, X, Y + h, r); c.arcTo(X, Y + h, X, Y, r); c.arcTo(X, Y, X + w, Y, r); c.closePath(); };

const ROOM = document.createElement("canvas"); ROOM.width = 1080; ROOM.height = 1920;
(() => {
  const b = ROOM.getContext("2d");
  const g = b.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, "#1b1230"); g.addColorStop(1, "#0b0814");
  b.fillStyle = g; b.fillRect(0, 0, 1080, 1920);
  b.strokeStyle = "rgba(185,164,255,0.05)"; b.lineWidth = 2;
  for (let X = 0; X < 1080; X += 60) { b.beginPath(); b.moveTo(X, 0); b.lineTo(X, 1920); b.stroke(); }
  for (let Y = 0; Y < 1920; Y += 60) { b.beginPath(); b.moveTo(0, Y); b.lineTo(1080, Y); b.stroke(); }
  const v = b.createRadialGradient(480, 800, 300, 480, 800, 1250); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,0.6)");
  b.fillStyle = v; b.fillRect(0, 0, 1080, 1920);
})();

function txt(s, X, Y, px, color, maxW = 860, w = 900, align = "center") {
  x.save(); x.font = FONT(px, w); const m = x.measureText(s).width; const sc = m > maxW ? maxW / m : 1;
  x.translate(X, Y); x.scale(sc, sc); x.fillStyle = color; x.textAlign = align; x.textBaseline = "middle"; x.fillText(s, 0, 0); x.restore();
}
function sign(s, X, Y, px, color, T, u, P = null, maxW = 860, alpha = 1) {
  if (u < T || alpha <= 0) return;
  let k = back(T, T + 0.25, u);
  if (P !== null) k *= 1 + 0.12 * Math.exp(-Math.pow((u - P - 0.1) / 0.12, 2));
  x.save(); x.translate(X, Y); x.scale(k, k); x.globalAlpha = cl((u - T) / 0.1) * alpha;
  x.shadowColor = color; x.shadowBlur = 28; txt(s, 0, 0, px, color, maxW); x.shadowBlur = 0; txt(s, 0, 0, px, color, maxW);
  x.restore();
}

// ---- the case file with the chat screenshot. Segments: [text, kind] kind: null | "name" | "num" | "mail"
const ROWS = [
  [["Them: hey ", null], ["Maya", "name"], [", you around Friday?", null]],
  [["Them: ", null], ["Jordan", "name"], [" is having people over", null]],
  [["Them: call me ", null], ["555-0142", "num"]],
  [["Me: sure, ", null], ["maya@example.com", "mail"]],
];
const CHIP = { name: ["[Name 1]", "[Name 2]"], num: ["[Number]"], mail: ["[Email]"] };
// st: {hot: {kind: 0..1}, mark: {kind: 0..1}, chip: 0..1, scan: -1..1, fly: 0..1}
function caseFile(u, st, Y0 = 470) {
  // manila folder
  x.save();
  x.fillStyle = "#c9a66b"; rr(x, 70, Y0 - 40, 820, 700, 26); x.fill();
  x.fillStyle = "#b8935a"; rr(x, 90, Y0 - 78, 260, 60, 18); x.fill();
  txt("CHAT.PNG", 220, Y0 - 50, 30, "#5a3e1a", 220, 900);
  // screenshot paper
  x.shadowColor = "rgba(0,0,0,0.5)"; x.shadowBlur = 30; x.fillStyle = "#1d1630"; rr(x, 100, Y0, 760, 610, 22); x.fill(); x.shadowBlur = 0;
  x.fillStyle = "#2a2142"; rr(x, 100, Y0, 760, 90, 22); x.fill(); x.fillRect(100, Y0 + 60, 760, 30);
  // header: contact name (also a name)
  const rows = [[["Screenshot", null]], ...ROWS];
  rows.forEach((row, ri) => {
    const px = ri === 0 ? 44 : 38, Y = ri === 0 ? Y0 + 46 : Y0 + 150 + (ri - 1) * 118;
    let X = ri === 0 ? 140 : 130;
    x.font = FONT(px, 800); x.textBaseline = "middle"; x.textAlign = "left";
    // row width in its current state (chips are wider than the words): scale the row down so it stays inside the paper
    const chipOn = (st.chip ?? 0) > 0.5;
    const segW = ([s, kind]) => {
      if (kind && chipOn) { const label = kind === "name" ? CHIP.name[s === "Maya" ? 0 : 1] : CHIP[kind][0]; x.font = FONT(px - 4, 900); const v = x.measureText(label).width + 26; x.font = FONT(px, 800); return v; }
      return x.measureText(s).width;
    };
    const wsum = row.reduce((a, sg) => a + segW(sg), 0);
    const rs = ri > 0 ? Math.min(1, 690 / wsum) : 1;
    x.save(); x.translate(X, Y); x.scale(rs, rs); x.translate(-X, -Y);
    if (ri > 0) { // bubble behind the row
      x.fillStyle = row[0][0].startsWith("Me") ? "rgba(255,143,191,0.18)" : "rgba(143,228,255,0.14)"; rr(x, X - 14, Y - 40, wsum + 40, 80, 26); x.fill();
    }
    for (const [s, kind0] of row) {
      const kind = kind0;
      x.font = FONT(px, 800); const w = x.measureText(s).width;
      if (!kind) { x.fillStyle = "#e8e2ff"; x.fillText(s, X, Y); X += w; continue; }
      const hot = st.hot?.[kind] ?? 0, mark = st.mark?.[kind] ?? 0, chip = st.chip ?? 0;
      const label = kind === "name" ? CHIP.name[s === "Maya" ? 0 : 1] : CHIP[kind][0];
      if (chip > 0.5) { // lime chip replaces the redaction
        x.font = FONT(px - 4, 900); const cw = x.measureText(label).width + 24;
        x.save(); x.globalAlpha = sm(0.5, 1, chip); x.fillStyle = "rgba(200,255,61,0.18)"; rr(x, X - 4, Y - 26, cw, 52, 12); x.fill();
        x.fillStyle = LIME; x.fillText(label, X + 8, Y + 1); x.restore(); X += cw + 2; continue;
      }
      if (hot > 0) { x.save(); x.globalAlpha = hot; x.shadowColor = RED; x.shadowBlur = 20; x.strokeStyle = RED; x.lineWidth = 5; rr(x, X - 8, Y - 28, w + 16, 56, 12); x.stroke(); x.fillStyle = "rgba(255,77,90,0.22)"; x.fill(); x.restore(); }
      x.fillStyle = hot > 0 ? "#ffd0d4" : "#e8e2ff"; x.fillText(s, X, Y);
      if (st.fly > 0) { x.save(); x.globalAlpha = (1 - st.fly) * 0.9; x.fillStyle = RED; x.fillText(s, X + 60 * st.fly, Y - 380 * st.fly); x.restore(); }
      if (mark > 0) { // marker stroke drawn left to right, slightly wobbly
        x.save(); x.fillStyle = "#050308"; const mw = (w + 16) * mark;
        x.beginPath(); x.moveTo(X - 8, Y - 24); x.lineTo(X - 8 + mw, Y - 27); x.lineTo(X - 8 + mw, Y + 27); x.lineTo(X - 8, Y + 24); x.closePath(); x.fill(); x.restore();
      }
      X += w;
    }
    x.restore();
  });
  // scan line
  if (st.scan > -1 && st.scan < 1) {
    const sy = Y0 + 610 * cl(st.scan); x.save(); x.shadowColor = MINT; x.shadowBlur = 30; x.fillStyle = MINT; x.fillRect(110, sy - 3, 740, 6);
    const gg = x.createLinearGradient(0, sy - 120, 0, sy); gg.addColorStop(0, "rgba(127,240,184,0)"); gg.addColorStop(1, "rgba(127,240,184,0.25)"); x.fillStyle = gg; x.fillRect(110, sy - 120, 740, 120); x.restore();
  }
  x.restore();
}
// phone outline around the file (s4-s5): "on your phone"
function phoneRing(a, Y0 = 470) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.strokeStyle = MINT; x.lineWidth = 10; x.shadowColor = MINT; x.shadowBlur = 30;
  rr(x, 50, Y0 - 120, 860, 790, 60); x.stroke(); x.fillStyle = MINT; rr(x, 400, Y0 - 104, 160, 16, 8); x.fill(); x.restore();
}

function frame(t) {
  const { id, u } = sceneOf(t);
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.setLineDash([]); x.clearRect(0, 0, 1080, 1920);
  if (id === "s8") return cta(u);
  x.drawImage(ROOM, 0, 0);
  x.save(); const z = 1 + 0.012 * Math.max(0, u); x.translate(CX, 760); x.scale(z, z); x.translate(-CX, -760);

  if (id === "s1") {
    const SC = at("s1", "scared"), SH = at("s1", "screenshot"), WA = at("s1", "watch");
    sign("SCARED TO SHARE", CX, 250, 104, RED, Math.min(SC, 0.05), u, SC, 740);
    sign("YOUR CHAT?", CX, 360, 104, RED, SH - 0.1, u, at("s1", "chat"), 820);
    if (u > -LEAD) { x.save(); const k = back(-LEAD, 0.35, u); x.translate(CX, 800); x.scale(k, k); x.translate(-CX, -800); caseFile(u, { scan: -1, fly: 0 }, 520); x.restore(); }
  }
  if (id === "s2") {
    const NA = at("s2", "names"), NU = at("s2", "numbers"), EM = at("s2", "email");
    sign("NAMES. NUMBERS.", CX, 250, 96, RED, NA - 0.05, u, NU, 820);
    sign("EMAILS.", CX, 360, 96, RED, EM - 0.1, u, EM, 820);
    caseFile(u, { hot: { name: sm(NA - 0.05, NA + 0.1, u), num: sm(NU - 0.05, NU + 0.1, u), mail: sm(EM - 0.05, EM + 0.1, u) }, scan: -1, fly: 0 }, 520);
  }
  if (id === "s3") {
    const GO = at("s3", "going"), AN = at("s3", "anywhere");
    sign("SENT ANYWHERE?", CX, 300, 104, RED, -LEAD, u, AN, 820);
    caseFile(u, { hot: { name: 1, num: 1, mail: 1 }, scan: -1, fly: sm(GO - 0.1, GO + 0.6, u) }, 520);
    if (u > AN - 0.05) { const f = Math.exp(-Math.pow((u - AN - 0.05) / 0.08, 2)); x.fillStyle = `rgba(255,77,90,${0.16 * f})`; x.fillRect(0, 0, 1080, 1920); }
  }
  if (id === "s4") {
    const RE = at("s4", "reads"), PH = at("s4", "phone");
    sign("READ ON", CX, 230, 96, MINT, -LEAD, u, RE, 820);
    sign("YOUR PHONE", CX, 330, 96, MINT, PH - 0.1, u, PH, 820);
    phoneRing(sm(-0.1, 0.3, u), 560);
    caseFile(u, { hot: { name: 1 - sm(0, 0.3, u), num: 1 - sm(0, 0.3, u), mail: 1 - sm(0, 0.3, u) }, scan: (u - 0.3) / 1.3, fly: 0 }, 560);
  }
  if (id === "s5") {
    const NA = at("s5", "names"), NU = at("s5", "numbers"), MA = at("s5", "masked"), BE = at("s5", "before");
    sign("MASKED FIRST", CX, 280, 116, LIME, MA - 0.1, u, BE, 820);
    phoneRing(1, 560);
    const mk = (T) => sm(T, T + 0.3, u);
    caseFile(u, { hot: {}, mark: { name: mk(NA), num: mk(NU), mail: mk(NU + 0.25) }, chip: sm(BE, BE + 0.5, u), scan: -1, fly: 0 }, 560);
  }
  if (id === "s6") {
    const TW = at("s6", "two"), MA = at("s6", "masked");
    sign("2 MASKED", CX, 270, 110, LIME, -LEAD, u, TW);
    const sh = 820, sw = sh * 322 / 700, pk = (0.6 + 0.4 * back(-LEAD, 0.3, u)) * (1 + 0.03 * sm(0, 1.1, u));
    const X0 = CX - sw / 2, Y0 = 360, sc = sh / 700;
    x.save(); x.translate(CX, Y0 + 400); x.scale(pk, pk); x.translate(-CX, -(Y0 + 400));
    x.shadowColor = LIME; x.shadowBlur = 40; x.fillStyle = "#000"; rr(x, X0 - 14, Y0 - 14, sw + 28, sh + 28, 34); x.fill(); x.shadowBlur = 0;
    x.save(); rr(x, X0, Y0, sw, sh, 24); x.clip(); if (SHOT.naturalWidth) x.drawImage(SHOT, X0, Y0, sw, sh); x.restore();
    const rx = X0 + 262 * sc, ry = Y0 + 400 * sc;
    if (u > TW - 0.1) { const p = sm(TW - 0.1, MA, u); x.save(); x.strokeStyle = ORANGE; x.lineWidth = 8; x.shadowColor = ORANGE; x.shadowBlur = 20; x.beginPath(); x.ellipse(rx, ry, 62 * sc * 1.2, 20 * sc * 1.6, 0, -Math.PI / 2, -Math.PI / 2 + TAU * p); x.stroke(); x.restore(); }
    x.restore();
    sign("SAMPLE", 830, 1180, 30, VIOLET, 0.2, u, null, 200);
  }
  if (id === "s7") {
    const fo = 1 - sm(-LEAD, 0.25, u); // the file fades out so the title stands on a clean background
    if (fo > 0) { x.save(); x.globalAlpha = fo; caseFile(u, { chip: 1, scan: -1, fly: 0 }, 560); x.restore(); }
    x.fillStyle = "rgba(11,8,20,0.5)"; x.fillRect(0, 0, 1080, 1920);
    sign("YOUR CHAT", CX, 640, 140, ORANGE, -LEAD, u, at("s7", "chat"));
    sign("STAYS YOURS", CX, 840, 140, ORANGE, at("s7", "stays") - 0.1, u, at("s7", "yours"));
  }
  x.restore();
}

// s8 brand card (same as reels 1-9): wittly wordmark, FOLLOW / @WITTLYCHAT, APP COMING SOON. Text only.
function cta(u) {
  x.fillStyle = BG; x.fillRect(0, 0, 1080, 1920);
  const [c1 = "FOLLOW", c2 = "@WITTLYCHAT"] = BRAND.cta || [];
  const k0 = back(0, 0.35, u);
  const br = 1 + 0.02 * Math.sin(u * 3); x.save(); x.translate(CX, 800); x.scale(br, br); x.translate(-CX, -800);
  x.save(); x.translate(CX, 520); x.scale(k0, k0); txt("wittly", 0, 0, 130, LIME, 2000); x.restore();
  const k1 = sm(0.1, 0.35, u), k2 = sm(0.25, 0.5, u);
  x.save(); x.globalAlpha = k1; txt(c1, CX, 740 + (1 - k1) * 30, 120, "#fff", 2000); x.restore();
  x.save(); x.globalAlpha = k2; x.font = FONT(110); const w = Math.min(880, x.measureText(c2).width + 60);
  x.fillStyle = LIME; rr(x, CX - w / 2, 800 + (1 - k2) * 30, w, 160, 40); x.fill();
  txt(c2, CX, 884 + (1 - k2) * 30, 110, BG2, w - 60); x.restore();
  if (BRAND.sub) { const k3 = sm(0.4, 0.7, u); x.save(); x.globalAlpha = k3; x.font = FONT(44); const sw = x.measureText(BRAND.sub).width + 70;
    x.fillStyle = VIOLET; rr(x, CX - sw / 2, 1020, sw, 80, 40); x.fill(); txt(BRAND.sub, CX, 1062, 44, BG2, 2000); x.restore(); }
  x.restore();
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["wittly-redacted"] = shotReady.then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
