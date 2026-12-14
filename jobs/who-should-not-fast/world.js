// who-should-not-fast (DoFast 13 = plan topic 12: who should not fast).
// STYLE: CLIPBOARD CHECKLIST - a medical-form clipboard on a dark desk, rows written in ink with a yellow
// highlighter, red X ticks, rubber-stamp labels that slam in. Red = do not fast, green/violet = what to do, orange = rule.
// Same voice (af_heart 1.2) and brand card text as reels 2-10. Time only from hf-seek.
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
const sceneOf = (t) => { let id = IDS[0]; for (const k of IDS) if (t >= S[k][0]) id = k; return { id, u: t - S[id][0] - LEAD, d: S[id][1] }; };

const cv = document.getElementById("world");
const x = cv.getContext("2d");

const BG1 = "#1e2a2f", BG2 = "#11181b", INK = "#1d2233", PAPER = "#f5f1e6", LINE = "#f4f6ff";
const RED = "#e5383b", GRN = "#1f9d68", VIO = "#6d4cff", ORG = "#ff9f1c", YEL = "#ffd84a";
const CX = 480, TAU = Math.PI * 2;
const FONT = (px, w = 900) => `${w} ${px}px Inter, "Helvetica Neue", Arial, sans-serif`;

function rr(X, Y, w, h, r) {
  x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r);
  x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath();
}

function bg() {
  const g = x.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, BG1); g.addColorStop(1, BG2);
  x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
  // desk grain
  x.strokeStyle = "rgba(255,255,255,0.035)"; x.lineWidth = 3;
  for (let i = 0; i < 40; i++) { const y = 40 + i * 48; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(300, y + 14, 700, y - 14, 1080, y + 6); x.stroke(); }
}

const flashScale = (u, T) => 1 + 0.14 * Math.exp(-Math.pow((u - T - 0.12) / 0.12, 2));

// rubber stamp label that slams in at T (scale 1.6 -> 1)
function stamp(txt, X, Y, px, fill, fg, T, u, rot = -0.03, maxW = 760, fs = 1) {
  const p = cl((u - T + 0.05) / 0.2); if (p <= 0.01) return;
  x.save(); x.font = FONT(px); const w = x.measureText(txt).width; let s = 1; if (w + 70 > maxW) s = maxW / (w + 70);
  const k = 1 + 0.6 * (1 - p) * (1 - p);
  x.translate(X, Y); x.rotate(rot); x.scale(s * k * fs, s * k * fs); x.globalAlpha *= cl(p * 2);
  const W2 = w / 2 + 35, H2 = px * 0.7;
  x.fillStyle = "rgba(0,0,0,0.35)"; rr(-W2 + 8, -H2 + 10, W2 * 2, H2 * 2, 16); x.fill();
  x.fillStyle = fill; rr(-W2, -H2, W2 * 2, H2 * 2, 16); x.fill();
  x.strokeStyle = fg; x.lineWidth = 5; rr(-W2 + 10, -H2 + 10, W2 * 2 - 20, H2 * 2 - 20, 10); x.stroke();
  x.fillStyle = fg; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(txt, 0, px * 0.05);
  x.restore();
}
function note(txt, X, Y, T, u, color = LINE, px = 36) {
  const k = sm(T, T + 0.25, u); if (k <= 0.01) return;
  x.save(); x.globalAlpha *= k; x.font = FONT(px, 800); x.textAlign = "center"; x.textBaseline = "middle";
  const w = Math.min(x.measureText(txt).width, 820);
  x.fillStyle = "rgba(8,12,14,0.82)"; rr(X - w / 2 - 20, Y - px * 0.8, w + 40, px * 1.6, 12); x.fill();
  x.fillStyle = color; x.fillText(txt, X, Y, 820); x.restore();
}

// ---- clipboard ----
const BX = 150, BY = 380, BW = 660, BH = 840; // board (right edge 810 < 940)
function clipboard(dy) {
  x.save(); x.translate(0, dy);
  x.fillStyle = "rgba(0,0,0,0.4)"; rr(BX + 14, BY + 18, BW, BH, 30); x.fill();
  x.fillStyle = "#8a5a3b"; rr(BX, BY, BW, BH, 30); x.fill();
  x.strokeStyle = "#5e3b25"; x.lineWidth = 6; rr(BX + 3, BY + 3, BW - 6, BH - 6, 28); x.stroke();
  // paper
  x.fillStyle = PAPER; x.fillRect(BX + 30, BY + 40, BW - 60, BH - 70);
  x.strokeStyle = "rgba(70,110,190,0.22)"; x.lineWidth = 2;
  for (let y = BY + 150; y < BY + BH - 40; y += 90) { x.beginPath(); x.moveTo(BX + 30, y + 45); x.lineTo(BX + BW - 30, y + 45); x.stroke(); }
  x.strokeStyle = "rgba(229,56,59,0.35)"; x.beginPath(); x.moveTo(BX + 105, BY + 40); x.lineTo(BX + 105, BY + BH - 30); x.stroke();
  // metal clip
  x.fillStyle = "#9aa3b2"; rr(CX - 110, BY - 30, 220, 90, 18); x.fill();
  x.fillStyle = "#c9d0dc"; rr(CX - 95, BY - 22, 190, 40, 12); x.fill();
  x.fillStyle = "#5c6473"; x.beginPath(); x.arc(CX, BY - 4, 12, 0, TAU); x.fill();
  // form header
  x.fillStyle = INK; x.font = FONT(44); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("BEFORE YOU FAST", CX, BY + 100);
  x.fillRect(CX - 200, BY + 130, 400, 5);
  x.restore();
}

// ---- icons (centred, s = 1 is ~50 px) ----
function icon(kind, X, Y, s) {
  x.save(); x.translate(X, Y); x.scale(s, s); x.lineWidth = 3; x.strokeStyle = INK;
  if (kind === "bottle") {
    x.fillStyle = "#e8f1ff"; rr(-14, -8, 28, 34, 7); x.fill(); x.stroke();
    x.fillStyle = "#ffffff"; x.fillRect(-12, 8, 24, 16);
    x.fillStyle = "#7fb2ff"; x.fillRect(-16, -14, 32, 7); x.strokeRect(-16, -14, 32, 7);
    x.fillStyle = "#f2c29b"; x.beginPath(); x.moveTo(-8, -14); x.quadraticCurveTo(0, -34, 8, -14); x.closePath(); x.fill(); x.stroke();
  } else if (kind === "meter") {
    x.fillStyle = "#3b4252"; rr(-18, -24, 36, 48, 8); x.fill();
    x.fillStyle = "#cfe8d8"; x.fillRect(-12, -18, 24, 18);
    x.strokeStyle = RED; x.lineWidth = 3; x.beginPath(); x.moveTo(-8, -15); x.lineTo(0, -6); x.lineTo(8, -3); x.stroke();
    x.fillStyle = "#9aa3b2"; x.beginPath(); x.arc(0, 12, 6, 0, TAU); x.fill();
  } else if (kind === "heart") {
    x.fillStyle = "#ff8fa3"; x.beginPath(); x.moveTo(0, 18); x.bezierCurveTo(-30, -2, -16, -26, 0, -10); x.bezierCurveTo(16, -26, 30, -2, 0, 18); x.fill(); x.stroke();
  } else if (kind === "18") {
    x.fillStyle = "#ffffff"; x.beginPath(); x.arc(0, 0, 22, 0, TAU); x.fill(); x.strokeStyle = RED; x.lineWidth = 4; x.stroke();
    x.fillStyle = INK; x.font = FONT(20); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("18", 0, 1);
  } else if (kind === "pill") {
    x.rotate(-0.6);
    x.fillStyle = VIO; rr(-22, -10, 22, 20, 10); x.fill();
    x.fillStyle = "#ffffff"; rr(0, -10, 22, 20, 10); x.fill(); x.fillRect(0, -10, 6, 20);
    x.fillStyle = VIO; x.fillRect(-6, -10, 6, 20);
    rr(-22, -10, 44, 20, 10); x.stroke();
  }
  x.restore();
}

// ---- checklist rows ----
const ROWS = [
  { s: "s2", w: "pregnant", m: "skip", icon: "bottle", txt: "PREGNANT OR BREASTFEEDING", mk: "x" },
  { s: "s3", w: "diabetes", m: "meds", icon: "meter", txt: "DIABETES ON MEDS", mk: "x" },
  { s: "s4", w: "past", m: "disorder", icon: "heart", txt: "PAST EATING DISORDER", mk: "x" },
  { s: "s4", w: "under", m: "not", icon: "18", txt: "UNDER 18", mk: "x" },
  { s: "s5", w: "any", m: "ask", icon: "pill", txt: "OTHER CONDITION OR MEDS", mk: "q" },
];
const rowY = (i) => BY + 195 + i * 90;
function row(r, i, cur, u) {
  const si = IDS.indexOf(r.s), ci = IDS.indexOf(cur);
  if (si > ci) return;
  const live = si === ci;
  const T = live ? at(r.s, r.w) : -99, M = live ? at(r.s, r.m) : -99;
  const y = rowY(i), wr = live ? sm(T - 0.05, T + 0.45, u) : 1;
  if (wr <= 0.01) return;
  // highlighter sweep on the live row
  if (live) {
    const hl = sm(T, T + 0.5, u) * (1 - 0.5 * sm(M + 0.4, M + 0.9, u));
    x.fillStyle = `rgba(255,216,74,${0.6 * hl})`; x.fillRect(BX + 120, y - 30, (BW - 165) * sm(T, T + 0.45, u), 60);
  }
  // checkbox
  x.strokeStyle = INK; x.lineWidth = 4; x.strokeRect(BX + 52, y - 20, 40, 40);
  icon(r.icon, BX + 150, y, live ? 1 + 0.15 * Math.exp(-Math.pow((u - T - 0.2) / 0.15, 2)) : 1);
  // ink text, written left to right
  x.save(); x.beginPath(); x.rect(BX + 185, y - 40, (BW - 230) * wr, 80); x.clip();
  x.font = FONT(36, 800); const tw = x.measureText(r.txt).width; const fp = Math.min(36, 36 * (BW - 240) / tw);
  x.fillStyle = INK; x.font = FONT(fp, 800); x.textAlign = "left"; x.textBaseline = "middle"; x.fillText(r.txt, BX + 190, y + 2);
  x.restore();
  // mark
  const mk = live ? sm(M - 0.05, M + 0.25, u) : 1;
  if (mk > 0.01) {
    const cx0 = BX + 72, cy0 = y;
    x.lineCap = "round";
    if (r.mk === "x") {
      x.strokeStyle = RED; x.lineWidth = 9;
      const a = cl(mk * 2), b = cl(mk * 2 - 1);
      x.beginPath(); x.moveTo(cx0 - 22, cy0 - 22); x.lineTo(cx0 - 22 + 44 * a, cy0 - 22 + 44 * a); x.stroke();
      if (b > 0) { x.beginPath(); x.moveTo(cx0 + 22, cy0 - 22); x.lineTo(cx0 + 22 - 44 * b, cy0 - 22 + 44 * b); x.stroke(); }
    } else {
      x.globalAlpha = mk; x.fillStyle = VIO; x.font = FONT(46); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("?", cx0, cy0 + 2); x.globalAlpha = 1;
    }
  }
}

// big pictures in the free lower part of the paper
function fastClock(X, Y, R, k, cross) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= cl(k * 2); x.translate(X, Y); x.scale(k, k);
  x.fillStyle = "#ffffff"; x.beginPath(); x.arc(0, 0, R, 0, TAU); x.fill(); x.strokeStyle = INK; x.lineWidth = 6; x.stroke();
  x.fillStyle = "rgba(31,157,104,0.25)"; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, R - 8, -Math.PI / 2, Math.PI * 0.85); x.closePath(); x.fill();
  x.strokeStyle = INK; x.lineWidth = 6; x.lineCap = "round";
  x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -R * 0.6); x.stroke(); x.beginPath(); x.moveTo(0, 0); x.lineTo(R * 0.45, R * 0.2); x.stroke();
  if (cross > 0.01) {
    x.strokeStyle = RED; x.lineWidth = 14; const c = R * 1.05;
    const a = cl(cross * 2), b = cl(cross * 2 - 1);
    x.beginPath(); x.moveTo(-c, -c); x.lineTo(-c + 2 * c * a, -c + 2 * c * a); x.stroke();
    if (b > 0) { x.beginPath(); x.moveTo(c, -c); x.lineTo(c - 2 * c * b, -c + 2 * c * b); x.stroke(); }
  }
  x.restore();
}
function bigMeter(X, Y, k, prog, low) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= cl(k * 2); x.translate(X, Y); x.scale(k, k);
  x.fillStyle = "rgba(0,0,0,0.25)"; rr(-150, -95, 310, 200, 26); x.fill();
  x.fillStyle = "#3b4252"; rr(-160, -105, 310, 200, 26); x.fill();
  x.fillStyle = "#d9f0e2"; x.fillRect(-135, -82, 210, 130);
  x.strokeStyle = low > 0 ? RED : GRN; x.lineWidth = 7; x.lineCap = "round"; x.lineJoin = "round"; x.beginPath();
  for (let i = 0; i <= 30; i++) { const f = i / 30; if (f > prog) break; const px = -122 + f * 184, py = -50 + 18 * Math.sin(f * 9) * (1 - f) + 80 * f * f; i ? x.lineTo(px, py) : x.moveTo(px, py); }
  x.stroke();
  if (low > 0.01) { x.globalAlpha *= low; x.fillStyle = RED; x.font = FONT(40); x.textAlign = "right"; x.textBaseline = "top"; x.fillText("LOW", 70, -76); }
  x.globalAlpha = cl(k * 2);
  x.fillStyle = "#9aa3b2"; x.beginPath(); x.arc(115, 0, 18, 0, TAU); x.fill();
  x.restore();
}
function plate(X, Y, k) {
  if (k <= 0.01) return;
  x.save(); x.globalAlpha *= cl(k * 2); x.translate(X, Y); x.scale(k, k);
  x.fillStyle = "rgba(0,0,0,0.18)"; x.beginPath(); x.ellipse(8, 12, 170, 120, 0, 0, TAU); x.fill();
  x.fillStyle = "#ffffff"; x.beginPath(); x.ellipse(0, 0, 170, 120, 0, 0, TAU); x.fill(); x.strokeStyle = "#c9d0dc"; x.lineWidth = 5; x.stroke();
  x.strokeStyle = GRN; x.lineWidth = 6; x.beginPath(); x.ellipse(0, 0, 125, 86, 0, 0, TAU); x.stroke();
  x.fillStyle = "#e07a5f"; rr(-90, -30, 70, 46, 16); x.fill();
  x.fillStyle = GRN; x.beginPath(); x.arc(30, -20, 30, 0, TAU); x.fill(); x.beginPath(); x.arc(55, 5, 24, 0, TAU); x.fill();
  x.fillStyle = YEL; x.beginPath(); x.ellipse(-10, 40, 50, 22, 0, 0, TAU); x.fill();
  x.fillStyle = "#9aa3b2"; rr(-235, -100, 16, 200, 8); x.fill(); rr(220, -100, 16, 200, 8); x.fill();
  x.restore();
}

function frame(t) {
  const { id, u } = sceneOf(t);
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, 1080, 1920);
  bg();
  if (id === "s8") return cta(u);
  x.save(); const z = 1 + 0.018 * Math.max(0, u); x.translate(CX, 780); x.scale(z, z); x.translate(-CX, -780);

  const ci = IDS.indexOf(id);
  const enter = id === "s1" ? sm(-LEAD, 0.45, u) : 1;
  const dim = id === "s6" || id === "s7" ? 0.12 : 1;
  x.save(); x.globalAlpha = enter; clipboard((1 - enter) * 500);
  if (ci >= 1) { x.save(); x.globalAlpha = dim; ROWS.forEach((r, i) => row(r, i, id, u)); x.restore(); }
  x.restore();

  if (id === "s1") {
    const NV = at("s1", "never"), IF = at("s1", "if");
    note("THINKING ABOUT FASTING?", CX, 290, -LEAD, u, YEL, 42);
    x.save(); const f1 = flashScale(u, NV); x.translate(CX, 690); x.scale(f1, f1); x.translate(-CX, -690);
    stamp("NEVER START", CX, 690, 112, RED, LINE, Math.min(NV, 0.5), u, -0.04); x.restore();
    stamp("IF THIS IS YOU", CX, 860, 92, PAPER, RED, Math.min(IF, 0.9), u, 0.03);
  }
  if (id === "s2") {
    const SK = at("s2", "skip");
    icon("bottle", 340, 880, 3.2 * sm(0.1, 0.45, u));
    fastClock(610, 870, 95, sm(0.3, 0.7, u), sm(SK, SK + 0.35, u));
    stamp("SKIP FASTING", CX, 1100, 96, RED, LINE, SK, u, -0.03);
  }
  if (id === "s3") {
    const SU = at("s3", "sugar"), LO = at("s3", "low");
    bigMeter(CX, 860, sm(0.1, 0.45, u), sm(0.3, LO + 0.1, u), sm(LO - 0.05, LO + 0.2, u));
    stamp("SUGAR CAN DROP", CX, 1045, 84, RED, LINE, SU, u, -0.03);
    x.save(); const f = flashScale(u, LO); x.translate(CX, 1160); x.scale(f, f); x.translate(-CX, -1160);
    stamp("TOO LOW", CX, 1160, 76, PAPER, RED, at("s3", "too"), u, 0.03); x.restore();
  }
  if (id === "s4") {
    const NT = at("s4", "not");
    x.save(); const f = flashScale(u, NT); x.translate(CX, 1100); x.scale(f, f); x.translate(-CX, -1100);
    stamp("NOT FOR YOU", CX, 1100, 104, RED, LINE, NT, u, -0.03); x.restore();
  }
  if (id === "s5") {
    const AS = at("s5", "ask"), FI = at("s5", "first");
    stamp("ASK YOUR DOCTOR", CX, 1055, 84, GRN, LINE, AS, u, -0.03);
    stamp("FIRST", CX, 1160, 72, PAPER, GRN, FI - 0.05, u, 0.03);
  }
  if (id === "s6") {
    const SK = at("s6", "skipping"), RG = at("s6", "regular"), WO = at("s6", "work");
    plate(CX, 640, sm(-LEAD, 0.4, u) * (0.95 + 0.05 * Math.sin(u * 3)));
    stamp("SKIPPING IS FINE", CX, 880, 84, GRN, LINE, Math.min(SK, 0.1), u, -0.03);
    stamp("REGULAR MEALS", CX, 1010, 84, VIO, LINE, RG - 0.05, u, 0.02);
    stamp("WORK TOO", CX, 1130, 76, PAPER, VIO, WO - 0.05, u, -0.02);
  }
  if (id === "s7") {
    const CH = at("s7", "check"), TH = at("s7", "then");
    stamp("NOT FOR", CX, 520, 112, ORG, INK, -LEAD, u, -0.03);
    stamp("EVERYONE.", CX, 665, 112, ORG, INK, 0.15, u, 0.02);
    stamp("CHECK FIRST,", CX, 860, 104, ORG, INK, CH - 0.1, u, -0.02);
    stamp("THEN FAST.", CX, 1000, 104, ORG, INK, TH - 0.1, u, 0.03);
    note("GENERAL INFO, NOT MEDICAL ADVICE.", CX, 1150, 0.3, u, LINE, 32);
  }
  x.restore();
}

// s8 brand card (same text as reels 2-10): DOWNLOAD / DOFAST, LINK IN BIO, disclaimer
function cta(u) {
  const [c1 = "DOWNLOAD", c2 = "DOFAST"] = BRAND.cta || [];
  const br = 1 + 0.015 * Math.sin(u * 3); x.save(); x.translate(CX, 800); x.scale(br, br); x.translate(-CX, -800);
  const G = at("s8", "general");
  note("HAVE A CONDITION? ASK A DOCTOR.", CX, 420, Math.min(G, 0.6), u, LINE, 34);
  stamp(c1, CX, 690, 110, PAPER, INK, 0.05, u, -0.02);
  stamp(c2, CX, 880, 170, GRN, LINE, 0.3, u, 0.02);
  if (BRAND.sub) stamp(BRAND.sub, CX, 1060, 64, YEL, INK, 0.5, u, -0.02);
  note("GENERAL INFO, NOT MEDICAL ADVICE.", CX, 1170, G, u, LINE, 32);
  x.restore();
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["clipboard"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
