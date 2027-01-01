// ask-first (YogaFlow 34): REALISTIC RENDER look (like Apex 171K), same daylight studio as new-student.
// A teacher and a student side-on: sudden hands-on adjustment (wrong) vs ask, cue first, light touch with a yes. No CTA: s8 is a share card.
// Screen text is a 2D overlay canvas. Time only from hf-seek.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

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
const flash = (u, T) => Math.max(0, 1 - Math.abs(u - T) / 0.25);
const lerp = (a, b, k) => a + (b - a) * k;
const sceneOf = (t) => { let id = IDS[0]; for (const k of IDS) if (t >= S[k][0]) id = k; return { id, u: t - S[id][0] - LEAD, d: S[id][1] }; };
const V = (a, b, c) => new THREE.Vector3(a, b, c);

// ---------- renderer ----------
const canvas = document.getElementById("world");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(1080, 1920, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xe9e2d6);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
const FOV = 40;
const camera = new THREE.PerspectiveCamera(FOV, 1080 / 1920, 0.05, 200);

const hemi = new THREE.HemisphereLight(0xfff8ee, 0x8a7258, 0.6); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff0dc, 2.1);
sun.position.set(-5, 8, 6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 40 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 5; scene.add(sun);
sun.target.position.set(0, 0, -1.5); scene.add(sun.target);

// ---------- materials + textures ----------
function canvasTex(w, h, draw, rep = [1, 1]) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; return t;
}
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const woodTex = canvasTex(1024, 1024, (g, w, h) => {
  const r = rng(7); const rows = 10;
  for (let i = 0; i < rows; i++) {
    let x0 = -r() * 400;
    while (x0 < w) {
      const L = 300 + r() * 380, tone = 175 + r() * 30;
      g.fillStyle = `rgb(${tone + 25},${tone - 10},${tone - 50})`; g.fillRect(x0, i * h / rows, L, h / rows);
      for (let k = 0; k < 12; k++) { g.strokeStyle = `rgba(110,70,35,${0.04 + r() * 0.07})`; g.lineWidth = 1 + r() * 2; const y = i * h / rows + r() * h / rows; g.beginPath(); g.moveTo(x0, y); g.bezierCurveTo(x0 + L / 3, y + 4 - r() * 8, x0 + 2 * L / 3, y + 4 - r() * 8, x0 + L, y); g.stroke(); }
      g.fillStyle = "rgba(60,35,15,0.4)"; g.fillRect(x0, i * h / rows, 2, h / rows);
      x0 += L;
    }
    g.fillStyle = "rgba(60,35,15,0.35)"; g.fillRect(0, i * h / rows, w, 2);
  }
}, [3, 3]);
const plasterTex = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = "#f1ece3"; g.fillRect(0, 0, w, h);
  const r = rng(5); for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(120,110,95,${r() * 0.05})`; g.fillRect(r() * w, r() * h, 3, 3); }
}, [4, 2]);
const matTex = (hex) => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = hex; g.fillRect(0, 0, w, h);
  const r = rng(11); for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.06})`; g.fillRect(r() * w, r() * h, 2, 2); }
});
const std = (o) => new THREE.MeshStandardMaterial(o);
const M = {
  floor: std({ map: woodTex, roughness: 0.5, metalness: 0 }),
  wall: std({ map: plasterTex, roughness: 0.92 }),
  white: std({ color: 0xf6f6f4, roughness: 0.35 }),
  glass: std({ color: 0xd8e8f2, roughness: 0.05, metalness: 0.1, emissive: 0xe8f2fa, emissiveIntensity: 0.75 }),
  leaf: std({ color: 0x3f7a3a, roughness: 0.7 }),
  pot: std({ color: 0xd9cbb4, roughness: 0.8 }),
  oak: std({ color: 0xb08458, roughness: 0.6 }),
  cork: std({ color: 0xb98d5e, roughness: 0.9 }),
  bolster: std({ color: 0x5b6b8a, roughness: 0.95 }),
};

const geoCache = {};
const rbg = (w, h, d, r) => { const k = [w, h, d, r].map((v) => v.toFixed(3)).join("|"); return geoCache[k] || (geoCache[k] = new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1))); };
function rb(w, h, d, mat, r = 0.03) { const m = new THREE.Mesh(rbg(w, h, d, r), mat); m.castShadow = true; m.receiveShadow = true; return m; }
function put(o, x, y, z, parent = scene) { o.position.set(x, y, z); parent.add(o); return o; }

// ---------- studio ----------
const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), M.floor); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, 2); floor.receiveShadow = true; scene.add(floor);
put(rb(16, 4.0, 0.2, M.wall, 0.01), 0, 2.0, -4.6);                       // back wall
put(rb(0.2, 4.0, 14, M.wall, 0.01), -4.2, 2.0, 1.0);                      // left wall
put(rb(0.2, 4.0, 14, M.wall, 0.01), 4.4, 2.0, 1.0);                       // right wall
// tall windows on the back wall
for (const wx of [-2.3, 0.0, 2.3]) {
  put(rb(1.7, 2.5, 0.06, M.glass, 0.01), wx, 1.85, -4.48);
  [[wx, 3.12, 1.8, 0.08], [wx, 0.58, 1.8, 0.08], [wx, 1.85, 1.8, 0.05]].forEach(([x, y, w, h]) => put(rb(w, h, 0.1, M.white, 0.01), x, y, -4.44));
  [wx - 0.88, wx + 0.88, wx].forEach((x) => put(rb(0.07, 2.6, 0.1, M.white, 0.01), x, 1.85, -4.44));
}
function plant(x, z, s = 1, seed = 1) {
  const g = new THREE.Group();
  put(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.46, 24), M.pot), 0, 0.23, 0, g).castShadow = true;
  const r = rng(seed);
  for (let i = 0; i < 11; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.2 + r() * 0.12, 16, 12), M.leaf); l.scale.set(1, 1.6, 0.45); l.rotation.set(r() - 0.5, r() * 6, r() - 0.5); put(l, (r() - 0.5) * 0.45, 0.7 + r() * 0.65, (r() - 0.5) * 0.45, g).castShadow = true; }
  g.scale.setScalar(s); put(g, x, 0, z); return g;
}
plant(-3.6, -4.0, 1.1, 3); plant(3.7, -4.0, 1.0, 8); plant(-3.7, 0.5, 0.9, 13);
// shelf with rolled mats, cork blocks and a bolster on the right wall
const shelf = new THREE.Group();
put(rb(0.45, 1.2, 2.0, M.oak, 0.02), 0, 0.6, 0, shelf);
[0.4, 0.8].forEach((y) => put(rb(0.42, 0.03, 1.92, M.oak, 0.005), 0, y, 0, shelf));
const rollCols = [0x7f6fd6, 0x5aa58f, 0xc98b6b, 0x4f6d9a];
rollCols.forEach((c, i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.62, 20), std({ color: c, roughness: 0.85 })); m.rotation.x = Math.PI / 2; m.castShadow = true; put(m, 0, 1.28, -0.7 + i * 0.16, shelf); m.rotation.set(0, 0, 0); m.position.y = 1.51; });
[0, 1, 2].forEach((i) => put(rb(0.22, 0.12, 0.3, M.cork, 0.02), 0, 0.88, 0.2 + i * 0.25, shelf));
const bol = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.6, 24), M.bolster); bol.rotation.x = Math.PI / 2; bol.castShadow = true; put(bol, 0, 0.53, -0.4, shelf);
put(shelf, 4.05, 0, -2.4);

// ---------- people (capsule mannequins, side profile, face local +x, feet at the origin) ----------
// pose joints [x forward, y up] in metres. Optional elR/hdR = the near (+z) arm on its own.
const STAND = { head: [0.02, 1.6], sh: [0, 1.42], hip: [0, 0.95], kn: [0.02, 0.5], ft: [0, 0.07], toe: [0.19, 0.04], el: [0.03, 1.15], hd: [0.05, 0.88] };
const UP = { ...STAND, el: [0.0, 1.7], hd: [0.02, 1.95] };
const FOLD = { head: [0.22, 0.33], sh: [0.2, 0.5], hip: [-0.1, 0.88], kn: [0.08, 0.48], ft: [0, 0.07], toe: [0.19, 0.04], el: [0.24, 0.27], hd: [0.26, 0.06] };
const FORCE = { head: [0.07, 0.33], sh: [0.12, 0.49], hip: [-0.12, 0.92], kn: [0.0, 0.5], ft: [0, 0.07], toe: [0.19, 0.04], el: [0.17, 0.28], hd: [0.05, 0.13] };
const KNEEL = { head: [0.1, 1.15], sh: [0.08, 0.97], hip: [0.05, 0.5], kn: [0.32, 0.07], ft: [-0.12, 0.06], toe: [-0.3, 0.03], el: [0.1, 0.72], hd: [0.28, 0.56] };
const CHILD = { head: [0.58, 0.16], sh: [0.42, 0.24], hip: [-0.04, 0.32], kn: [0.36, 0.07], ft: [-0.1, 0.06], toe: [-0.28, 0.03], el: [0.7, 0.13], hd: [0.95, 0.06] };
const HALF = { head: [0.55, 0.88], sh: [0.38, 0.85], hip: [-0.06, 0.93], kn: [0.05, 0.5], ft: [0, 0.07], toe: [0.19, 0.04], el: [0.4, 0.62], hd: [0.42, 0.42] };
const TALK = { ...STAND, elR: [0.16, 1.17], hdR: [0.4, 1.24] };
// teacher leaning deeper to reach a student in the bent-knee fold (lower back ~0.8 m)
const LEANB = { head: [0.42, 1.36], sh: [0.32, 1.22], hip: [-0.05, 0.95], kn: [0.02, 0.5], ft: [0, 0.07], toe: [0.19, 0.04], el: [0.45, 1.0], hd: [0.62, 0.82] };
const HOVERB = { ...LEANB, el: [0.45, 1.1], hd: [0.62, 0.96] };
// student folds (same as bend-knees 33)
const ROUND = { head: [0.04, 0.42], sh: [0.15, 0.57], hip: [-0.1, 0.93], kn: [0.01, 0.5], ft: [0, 0.07], toe: [0.19, 0.04], el: [0.18, 0.36], hd: [0.12, 0.17] };
const BENT = { head: [0.42, 0.52], sh: [0.28, 0.58], hip: [-0.18, 0.66], kn: [0.2, 0.45], ft: [0, 0.07], toe: [0.19, 0.04], el: [0.3, 0.32], hd: [0.33, 0.07] };
// teacher behind the student, facing +x: arms out, leaning with both hands on the student's lower back, hands hovering
const REACH = { ...STAND, el: [0.2, 1.2], hd: [0.42, 1.2] };
const LEAN = { head: [0.33, 1.48], sh: [0.25, 1.32], hip: [-0.05, 0.95], kn: [0.02, 0.5], ft: [0, 0.07], toe: [0.19, 0.04], el: [0.42, 1.1], hd: [0.6, 0.94] };
const HOVER = { ...LEAN, el: [0.42, 1.2], hd: [0.6, 1.1] };const KEYS = ["head", "sh", "hip", "kn", "ft", "toe", "el", "hd", "elR", "hdR"];
function pose(a, b, k, arc = 0) {
  const o = {};
  for (const j of KEYS) {
    const A = a[j] || (j === "elR" ? a.el : j === "hdR" ? a.hd : null), B = b[j] || (j === "elR" ? b.el : j === "hdR" ? b.hd : null);
    if (!A || !B) continue;
    const bump = (j === "el" || j === "hd" || j === "elR" || j === "hdR") ? arc * Math.sin(Math.PI * k) : 0;
    o[j] = [lerp(A[0], B[0], k) + bump, lerp(A[1], B[1], k)];
  }
  return o;
}
const capCache = {};
const capGeo = (r, L) => { const k = r.toFixed(3) + "|" + L.toFixed(2); return capCache[k] || (capCache[k] = new THREE.CapsuleGeometry(r, Math.max(0.01, L), 5, 14)); };
const UPV = V(0, 1, 0), tmpD = V(0, 0, 0);
function seg(mesh, A, B, r) {
  tmpD.copy(B).sub(A); const L = Math.round(tmpD.length() * 100) / 100;
  mesh.geometry = capGeo(r, L);
  mesh.position.copy(A).addScaledVector(tmpD, 0.5);
  mesh.quaternion.setFromUnitVectors(UPV, tmpD.normalize());
}
function person(o) {
  const g = new THREE.Group();
  const shirt = std({ color: o.shirt, roughness: 0.85 }), pants = std({ color: o.pants, roughness: 0.9 });
  const skin = std({ color: o.skin, roughness: 0.6 }), hair = std({ color: o.hair, roughness: 0.75 });
  const mk = (mat) => { const m = new THREE.Mesh(capGeo(0.05, 0.1), mat); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
  const P = {
    torsoA: mk(shirt), torsoB: mk(shirt), shoulders: mk(shirt), pelvis: mk(pants), neck: mk(skin),
    thighL: mk(pants), thighR: mk(pants), shinL: mk(pants), shinR: mk(pants), footL: mk(skin), footR: mk(skin),
    uarmL: mk(shirt), uarmR: mk(shirt), farmL: mk(skin), farmR: mk(skin),
  };
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.105, 24, 18), skin); head.castShadow = true; g.add(head);
  const hairM = new THREE.Mesh(new THREE.SphereGeometry(0.112, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.55), hair); hairM.castShadow = true; g.add(hairM);
  const bun = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 12), hair); bun.castShadow = true; g.add(bun);
  const hands = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 10), skin); m.castShadow = true; g.add(m); return m; });
  scene.add(g);
  let cur = STAND;
  const J = (p, j, z, dx = 0) => V(p[j][0] + dx, p[j][1], z);
  g.setPose = (p, shake = 0) => {
    cur = p;
    const sx = shake;
    const hipL = J(p, "hip", -0.1), hipR = J(p, "hip", 0.1);
    const shL = J(p, "sh", -0.17, sx), shR = J(p, "sh", 0.17, sx), shC = J(p, "sh", 0, sx);
    seg(P.torsoA, J(p, "hip", -0.07), J(p, "sh", -0.07, sx), 0.12);
    seg(P.torsoB, J(p, "hip", 0.07), J(p, "sh", 0.07, sx), 0.12);
    seg(P.shoulders, shL, shR, 0.075);
    seg(P.pelvis, hipL, hipR, 0.115);
    const hd = J(p, "head", 0, sx);
    seg(P.neck, shC, shC.clone().lerp(hd, 0.6), 0.05);
    head.position.copy(hd);
    const n = hd.clone().sub(shC).normalize();
    hairM.position.copy(hd).addScaledVector(n, 0.012); hairM.quaternion.setFromUnitVectors(UPV, n);
    bun.position.copy(hd).addScaledVector(n, 0.1).add(V(-0.05 * n.y, 0.05 * n.x, 0));
    seg(P.thighL, hipL, J(p, "kn", -0.1), 0.075); seg(P.thighR, hipR, J(p, "kn", 0.1), 0.075);
    seg(P.shinL, J(p, "kn", -0.1), J(p, "ft", -0.1), 0.058); seg(P.shinR, J(p, "kn", 0.1), J(p, "ft", 0.1), 0.058);
    seg(P.footL, J(p, "ft", -0.1), J(p, "toe", -0.1), 0.04); seg(P.footR, J(p, "ft", 0.1), J(p, "toe", 0.1), 0.04);
    const elR = p.elR ? "elR" : "el", hdR = p.hdR ? "hdR" : "hd";
    seg(P.uarmL, shL, J(p, "el", -0.22, sx), 0.05); seg(P.farmL, J(p, "el", -0.22, sx), J(p, "hd", -0.22), 0.042);
    seg(P.uarmR, shR, J(p, elR, 0.22, sx), 0.05); seg(P.farmR, J(p, elR, 0.22, sx), J(p, hdR, 0.22), 0.042);
    hands[0].position.copy(J(p, "hd", -0.22)); hands[1].position.copy(J(p, hdR, 0.22));
  };
  g.world = (j, z = 0) => { g.updateMatrixWorld(); return g.localToWorld(V(cur[j][0], cur[j][1], z)); };
  g.setPose(STAND);
  return g;
}
function mat(hex, x, z, dir = 1) { const m = put(rb(1.83, 0.008, 0.62, std({ map: matTex(hex), roughness: 0.95 }), 0.004), x + 0.6 * dir, 0.004, z); m.castShadow = false; return m; }

// student = new student, front row. A/B = classmates behind. T = teacher at the front, facing the class (-x).
const ST = { x: -0.5, z: -0.5 }, CA = { x: -0.9, z: -1.9 }, CB = { x: -0.15, z: -3.1 }, TE = { x: 1.25, z: -3.7 };
mat("#5aa58f", ST.x, ST.z); mat("#7f6fd6", CA.x, CA.z); mat("#c98b6b", CB.x, CB.z); mat("#4f6d9a", TE.x, TE.z, -1);
const student = person({ shirt: 0xe07a5f, pants: 0x2d3142, skin: 0xd9a37e, hair: 0x3b2418 }); student.position.set(ST.x, 0, ST.z);
const clA = person({ shirt: 0x6b7fa8, pants: 0x3a3a3a, skin: 0xb07c58, hair: 0x1d1612 }); clA.position.set(CA.x, 0, CA.z);
const clB = person({ shirt: 0x8a9a5b, pants: 0x2b2b33, skin: 0xe6bc9a, hair: 0x8a5a2b }); clB.position.set(CB.x, 0, CB.z);
const teacher = person({ shirt: 0xf1efe9, pants: 0x3c4a5c, skin: 0xc6916b, hair: 0x2a1c14 }); teacher.position.set(TE.x, 0, TE.z); teacher.rotation.y = Math.PI;

// ---------- camera shots: target, half-height of the view in metres, side offset ----------
const TAN = Math.tan((FOV / 2) * Math.PI / 180);
const shot = (tx, ty, tz, halfH, side = 0, elev = 0.3, push = 0.08) => { const d = halfH / TAN; return { to: V(tx, ty, tz), from: V(tx + side * d, ty + elev * d, tz + d), push }; };
// one-on-one scenes: student on her mat at the origin (faces +x), teacher right behind her (-x), same depth.
// student stays on her own mat (ST); classmates fold quietly in the background.
const P1 = { sx: ST.x, sz: ST.z, tx: ST.x - 0.6, tz: ST.z };
const one = (dx, ty, halfH, side, elev, push) => shot(ST.x + dx, ty, ST.z, halfH, side, elev, push);
const SH = {
  s1: one(-0.15, 0.7, 2.0, 0.06, 0.16, 0.08),
  s2: one(-0.12, 0.68, 1.8, -0.08, 0.16, 0.12),
  s3: one(0.05, 0.8, 1.5, 0.12, 0.12, 0.1),
  s4: shot(0.15, 0.55, -2.0, 2.5, 0.05, 0.32, 0.07),       // the whole class, like new-student s1
  s5: one(-0.35, 0.68, 1.85, 0.08, 0.16, 0.1),
  s6: one(-0.12, 0.66, 1.6, -0.1, 0.16, 0.12),
  s7: one(-0.25, 0.7, 2.0, 0.05, 0.16, 0.03),
};
SH.s8 = SH.s7;
function shoot(id, k) {
  const s = SH[id];
  camera.position.lerpVectors(s.from, s.to, s.push * sm(0, 1, k));
  camera.lookAt(s.to); camera.updateMatrixWorld();
}
const tv = V(0, 0, 0);
const scr = (v) => { tv.copy(v).project(camera); return [(tv.x + 1) * 540, (1 - tv.y) * 960]; };

// ---------- overlay ----------
const ov = document.createElement("canvas");
ov.width = 1080; ov.height = 1920;
ov.style.cssText = "position:absolute;left:0;top:0;width:1080px;height:1920px;pointer-events:none;z-index:2";
document.getElementById("stage").appendChild(ov);
const x = ov.getContext("2d");
const RED = "#ff3b3b", GREEN = "#2fd47a", ORANGE = "#ff8a1f", WHITE = "#ffffff", INK = "#0e1116", YELLOW = "#ffd23f", VIOLET = "#7c4dff";
const CX = 500;
const FONT = (px) => `900 ${px}px Inter, Arial, sans-serif`;
function rr(X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
let curU = 0;
function words(lines, color, cy, t0, a = 1, maxPx = 140, flashK = 0) {
  if (a <= 0) return;
  x.save(); x.textAlign = "center"; x.textBaseline = "middle"; x.lineJoin = "round";
  const sizes = lines.map((L) => { x.font = FONT(100); const n = L.split(" ").length - 1; return Math.min(maxPx, (800 / (x.measureText(L).width + n * x.measureText(" ").width * 0.6)) * 100); });
  const tot = sizes.reduce((s, p) => s + p * 1.08, 0);
  let y = cy - tot / 2, wi = 0;
  lines.forEach((L, li) => {
    const px = sizes[li]; x.font = FONT(px);
    const parts = L.split(" "), sp = x.measureText(" ").width * 1.6;
    const ws = parts.map((p) => x.measureText(p).width), full = ws.reduce((s, w) => s + w, 0) + sp * (parts.length - 1);
    let X = CX - full / 2; const Y = y + px * 0.54;
    parts.forEach((p, i) => {
      const s0 = t0 + wi * 0.07, k = back(s0, s0 + 0.28, curU), o = sm(s0, s0 + 0.1, curU);
      const sc = 1 + 0.12 * flashK;
      x.save(); x.translate(X + ws[i] / 2, Y + (1 - k) * 40); x.scale(sc, sc); x.globalAlpha = a * o;
      x.shadowColor = "rgba(0,0,0,0.45)"; x.shadowBlur = 24; x.shadowOffsetY = 6;
      x.lineWidth = Math.max(10, px * 0.16); x.strokeStyle = INK; x.strokeText(p, 0, 0);
      x.shadowColor = "transparent"; x.fillStyle = color; x.fillText(p, 0, 0);
      x.restore();
      X += ws[i] + sp; wi++;
    });
    y += px * 1.08;
  });
  x.restore();
}
function tag(txt, X, Y, color, a, px = 40) {
  if (a <= 0) return;
  x.save(); x.font = FONT(px);
  const w = x.measureText(txt).width + 48, h = px * 1.55;
  X = cl(X, 60 + w / 2, 930 - w / 2); Y = cl(Y, 300, 1190);   // never under the captions (~1260-1320)
  const s = 0.75 + 0.25 * back(0, 1, a);
  x.globalAlpha = Math.min(1, a * 1.4); x.textAlign = "center"; x.textBaseline = "middle";
  x.translate(X, Y); x.scale(s, s);
  x.shadowColor = "rgba(0,0,0,0.35)"; x.shadowBlur = 18; x.shadowOffsetY = 5;
  x.fillStyle = color; rr(-w / 2, -h / 2, w, h, h / 2); x.fill();
  x.shadowColor = "transparent"; x.fillStyle = WHITE; x.fillText(txt, 0, 3); x.restore();
}
function stamp(kind, X, Y, s, a, color) {
  if (a <= 0 || s <= 0.01) return;
  x.save(); x.globalAlpha = a; x.translate(X, Y); x.scale(s, s); x.lineCap = "round"; x.lineJoin = "round";
  for (const [lw, c] of [[40, INK], [24, color]]) {
    x.strokeStyle = c; x.lineWidth = lw; x.beginPath(); x.arc(0, 0, 80, 0, Math.PI * 2); x.stroke();
    x.beginPath();
    if (kind === "x") { x.moveTo(-40, -40); x.lineTo(40, 40); x.moveTo(40, -40); x.lineTo(-40, 40); } else { x.moveTo(-42, 4); x.lineTo(-12, 34); x.lineTo(44, -30); }
    x.stroke();
  }
  x.restore();
}
function ring(X, Y, r, a, color) {
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.lineWidth = 18; x.strokeStyle = INK; x.beginPath(); x.arc(X, Y, r, 0, Math.PI * 2); x.stroke();
  x.lineWidth = 10; x.strokeStyle = color; x.stroke(); x.restore();
}
// slow breath: rings that grow out of the chest and fade (period in seconds)
function breath(X, Y, u, a, color, period = 1.4) {
  if (a <= 0) return;
  x.save(); x.lineWidth = 9; x.strokeStyle = color;
  for (let i = 0; i < 2; i++) { const f = ((u / period) + i * 0.5) % 1; x.globalAlpha = a * (1 - f) * 0.9; x.beginPath(); x.arc(X, Y, 40 + 150 * f, 0, Math.PI * 2); x.stroke(); }
  x.restore();
}

// ===== invite-rest (YogaFlow 59): story part. Studio, people, cameras and overlay kit above are shared with ask-first (34). =====
// Story: "if you can't keep up, just rest" makes rest look like quitting -> offer child's pose any time, cue it in hard flows, take it yourself.

const PLANK = { head: [0.78, 0.66], sh: [0.55, 0.6], hip: [-0.12, 0.45], kn: [-0.5, 0.27], ft: [-0.88, 0.12], toe: [-0.82, 0.02], el: [0.55, 0.33], hd: [0.56, 0.06] };
const DOWNDOG = { head: [0.36, 0.34], sh: [0.4, 0.5], hip: [-0.18, 0.92], kn: [-0.38, 0.5], ft: [-0.58, 0.08], toe: [-0.42, 0.03], el: [0.5, 0.27], hd: [0.62, 0.06] };

const CLASS = shot(0.15, 0.55, -2.0, 2.5, 0.05, 0.32, 0.07);
SH.s1 = CLASS;
SH.s2 = shot(0.05, 0.55, -2.1, 2.3, -0.06, 0.3, 0.1);
SH.s3 = one(0.2, 0.45, 1.3, 0.14, 0.22, 0.1);
SH.s4 = shot(0.1, 0.5, -2.1, 2.4, 0.07, 0.34, 0.08);
SH.s5 = CLASS;
SH.s6 = shot(0.3, 0.5, -2.4, 2.4, -0.05, 0.32, 0.08);
SH.s7 = CLASS; SH.s8 = CLASS;

// ===== pose-not-person (YogaFlow 90): calling one student out in front of the room (wrong) vs one cue for everyone + a quiet word. =====
const SAG = { ...PLANK, hip: [-0.12, 0.3], kn: [-0.5, 0.18] };
const KPLANK = { head: [0.74, 0.6], sh: [0.52, 0.55], hip: [-0.1, 0.34], kn: [-0.42, 0.07], ft: [-0.8, 0.12], toe: [-0.84, 0.03], el: [0.53, 0.3], hd: [0.55, 0.06] };
const POINT = { ...STAND, elR: [0.25, 1.32], hdR: [0.52, 1.36] };
SH.s1 = shot(0.15, 0.77, -2.0, 2.5, 0.05, 0.32, 0.07); // CLASS lifted: keeps the teacher's head below the title
SH.s2 = shot(0.05, 0.75, -2.1, 2.3, -0.06, 0.3, 0.1);
SH.s3 = one(0.2, 0.45, 1.3, 0.14, 0.22, 0.1);
SH.s4 = shot(0.1, 0.5, -2.1, 2.4, 0.07, 0.34, 0.08);
SH.s5 = CLASS;
SH.s6 = one(0.55, 0.55, 1.8, 0.08, 0.2, 0.08);
SH.s7 = CLASS; SH.s8 = CLASS;

function frame_old(t) { // invite-rest story, kept for reference, never called
  const { id, u, d } = sceneOf(t);
  const U = (w, n) => at(id, w, n);
  shoot(id, cl(u / Math.max(0.5, d)));
  student.visible = clA.visible = clB.visible = teacher.visible = true;
  student.position.set(ST.x, 0, ST.z); student.rotation.y = 0;
  clA.position.set(CA.x, 0, CA.z); clB.position.set(CB.x, 0, CB.z);
  teacher.position.set(TE.x, 0, TE.z); teacher.rotation.y = Math.PI;
  const talk = (amp = 1) => teacher.setPose(pose(STAND, TALK, 0.55 + 0.45 * amp * Math.sin(u * 3.2)));
  const shake = (seed) => 0.014 * Math.sin(u * 38 + seed);
  const RY = -0.55;

  if (id === "s1") {
    // the class in plank; on "child's" the student drops to child's pose, alone
    talk(0.5);
    clA.setPose(PLANK); clB.setPose(PLANK);
    student.setPose(pose(PLANK, CHILD, sm(U("child's") - 0.1, U("pose") + 0.2, u)));
  }
  if (id === "s2") {
    // "if you can't keep up, just rest": the teacher says it, the resting student is singled out
    talk();
    clA.setPose(PLANK); clB.setPose(PLANK); student.setPose(CHILD);
  }
  if (id === "s3") {
    // close: a tired student shaking in plank, pushing on
    teacher.visible = false;
    student.rotation.y = RY; student.position.set(P1.sx, 0, P1.sz);
    student.setPose(PLANK, shake(0) * (0.6 + 0.4 * sm(U("push") - 0.2, U("push"), u)));
    clA.setPose(PLANK); clB.setPose(PLANK);
  }
  if (id === "s4") {
    // offered as an option: one classmate takes child's pose, another keeps going - both fine
    talk();
    student.setPose(PLANK);
    clA.setPose(pose(PLANK, CHILD, sm(U("option") - 0.2, U("option") + 0.3, u)));
    clB.setPose(pose(PLANK, CHILD, sm(U("anyone") - 0.2, U("anyone") + 0.3, u)));
  }
  if (id === "s5") {
    // a hard flow in down dog; on the cue the student rests and it looks normal
    talk(0.7);
    clA.setPose(DOWNDOG); clB.setPose(DOWNDOG);
    student.setPose(pose(DOWNDOG, CHILD, sm(U("resting") - 0.2, U("resting") + 0.3, u)));
  }
  if (id === "s6") {
    // the teacher takes child's pose herself; the room follows
    const kt = sm(U("take") - 0.15, U("yourself") + 0.1, u), kf = sm(U("room") - 0.1, U("follows") + 0.3, u);
    teacher.setPose(kt < 0.5 ? pose(STAND, KNEEL, kt * 2) : pose(KNEEL, CHILD, kt * 2 - 1));
    student.setPose(pose(DOWNDOG, CHILD, kf)); clA.setPose(pose(DOWNDOG, CHILD, sm(U("follows") - 0.1, U("follows") + 0.4, u))); clB.setPose(pose(DOWNDOG, CHILD, kf));
  }
  if (id === "s7" || id === "s8") {
    teacher.setPose(CHILD); student.setPose(CHILD); clA.setPose(CHILD); clB.setPose(CHILD);
  }
  renderer.render(scene, camera);

  // ---------- text ----------
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 1080, 1920); curU = u;
  if (id === "s1") {
    words(["NEVER SHAME", "CHILD'S POSE"], RED, 400, 0.0, 1, 160, flash(u, 0.05) + flash(u, U("child's")) * 0.7);
    tag("TEACHING YOGA?", CX, 1180, RED, 1 - sm(U("never") - 0.05, U("never") + 0.1, u), 46);
    const [hx, hy] = scr(student.world("hip"));
    tag("GIVING UP?", hx + 40, hy - 150, RED, sm(U("giving") - 0.1, U("up") + 0.1, u), 42);
  }
  if (id === "s2") {
    words(["\"JUST REST\""], RED, 380, 0.0, 1, 160, flash(u, U("rest")) * 0.7);
    const [hx, hy] = scr(teacher.world("head"));
    tag("CAN'T KEEP UP?", CX, 500, VIOLET, sm(U("can't") - 0.1, U("keep") + 0.1, u), 40);
    const [sx2, sy2] = scr(student.world("hip"));
    ring(sx2, sy2, 70, sm(U("rest") - 0.1, U("rest") + 0.15, u), RED);
    tag("LEFT BEHIND", CX, 1180, RED, sm(U("rest") - 0.05, U("rest") + 0.2, u), 46);
  }
  if (id === "s3") {
    words(["THEY PUSH ON"], RED, 360, 0.0, 1, 150, flash(u, U("push")) * 0.7);
    const [hx, hy] = scr(student.world("head"));
    tag("TIRED", hx + 120, hy - 120, RED, sm(U("tired") - 0.1, U("tired") + 0.15, u), 44);
    tag("NOBODY STOPS", CX, 1180, RED, sm(U("nobody") - 0.1, U("stop") + 0.1, u), 46);
    stamp("x", 800, 1040, back(U("stop"), U("stop") + 0.3, u) * 0.5, u > U("stop") ? 1 : 0, RED);
  }
  if (id === "s4") {
    words(["OFFER IT", "AS AN OPTION"], GREEN, 400, 0.0, 1, 150, flash(u, U("option")) * 0.7);
    const [ax, ay] = scr(clA.world("hip"));
    ring(ax, ay, 60, sm(U("option") - 0.1, U("option") + 0.2, u), GREEN);
    tag("ANY TIME", 300, 1180, GREEN, sm(U("any") - 0.1, U("time") + 0.1, u), 44);
    tag("FOR ANYONE", 720, 1180, GREEN, sm(U("anyone") - 0.15, U("anyone") + 0.1, u), 44);
  }
  if (id === "s5") {
    words(["CUE IT IN", "A HARD FLOW"], GREEN, 400, 0.0, 1, 150, flash(u, U("hard")) * 0.7);
    const [hx, hy] = scr(teacher.world("head"));
    tag("CHILD'S POSE ANY TIME", CX, 600, VIOLET, sm(U("cue") - 0.1, U("flow"), u), 34);
    const [sx2, sy2] = scr(student.world("hip"));
    stamp("v", sx2, sy2 - 60, back(U("normal") - 0.1, U("normal") + 0.2, u) * 0.4, u > U("normal") - 0.1 ? 1 : 0, GREEN);
    tag("LOOKS NORMAL", CX, 1180, GREEN, sm(U("looks") - 0.1, U("normal") + 0.1, u), 46);
  }
  if (id === "s6") {
    words(["TAKE IT", "YOURSELF"], GREEN, 400, 0.0, 1, 160, flash(u, U("yourself")) * 0.7);
    const [hx, hy] = scr(teacher.world("hip"));
    ring(hx, hy, 70, sm(U("take") - 0.1, U("yourself"), u), GREEN);
    tag("THE ROOM FOLLOWS", CX, 1180, GREEN, sm(U("room") - 0.1, U("follows") + 0.1, u), 44);
  }
  if (id === "s7") {
    x.save(); x.fillStyle = "rgba(10,14,22,0.5)"; x.fillRect(0, 0, 1080, 1920); x.restore();
    words(["REST IS PRACTICE"], ORANGE, 580, 0.0, 1, 150, flash(u, U("practice")));
    words(["TEACH IT", "THAT WAY"], WHITE, 820, U("teach") - 0.05, 1, 140, flash(u, U("way")) * 0.6);
  }
  if (id === "s8") {
    x.save(); x.fillStyle = "rgba(10,14,22,0.75)"; x.fillRect(0, 0, 1080, 1920); x.restore();
    words(["SEND THIS TO"], WHITE, 640, 0.0, 1, 130);
    words(["A YOGA", "TEACHER"], YELLOW, 860, 0.2, 1, 150);
    const c2 = (BRAND.cta || [])[1] || "YOGAFLOW";
    x.save(); x.globalAlpha = sm(0.6, 0.9, u); x.font = FONT(44); x.textAlign = "center"; x.fillStyle = "rgba(255,255,255,0.75)"; x.fillText(c2, CX, 1110); x.restore();
  }
}

function frame(t) {
  const { id, u, d } = sceneOf(t);
  const U = (w, n) => at(id, w, n);
  shoot(id, cl(u / Math.max(0.5, d)));
  student.visible = clA.visible = clB.visible = teacher.visible = true;
  student.position.set(ST.x, 0, ST.z); student.rotation.y = 0;
  clA.position.set(CA.x, 0, CA.z); clB.position.set(CB.x, 0, CB.z); clA.rotation.y = clB.rotation.y = 0;
  teacher.position.set(TE.x, 0, TE.z); teacher.rotation.y = Math.PI;
  const talk = (amp = 1) => teacher.setPose(pose(STAND, TALK, 0.55 + 0.45 * amp * Math.sin(u * 3.2)));
  const shake = (seed) => 0.014 * Math.sin(u * 38 + seed);
  const RY = -0.55;

  if (id === "s1") {
    // the class in plank, the student's hips sag; on "correct" the teacher points at her
    clA.setPose(PLANK); clB.setPose(PLANK); student.setPose(SAG);
    const kp = sm(U("correct") - 0.15, U("correct") + 0.25, u);
    teacher.setPose(pose(STAND, POINT, kp));
  }
  if (id === "s2") {
    // "you call her name": the classmates stop and turn to look at her
    teacher.setPose(POINT);
    student.setPose(SAG, shake(1) * 0.6);
    const kl = sm(U("turns") - 0.2, U("look") + 0.1, u);
    clA.setPose(pose(PLANK, KNEEL, kl)); clB.setPose(pose(PLANK, KNEEL, kl));
    clA.rotation.y = 0.7 * kl; clB.rotation.y = 1.0 * kl;
  }
  if (id === "s3") {
    // close: she freezes, shaking in the sagging plank
    teacher.visible = false;
    student.rotation.y = RY; student.position.set(P1.sx, 0, P1.sz);
    student.setPose(SAG, shake(0));
    clA.setPose(KNEEL); clB.setPose(KNEEL); clA.rotation.y = 0.7; clB.rotation.y = 1.0;
  }
  if (id === "s4") {
    // one cue for the whole room: everyone back in plank, the teacher talks to all
    talk();
    clA.setPose(PLANK); clB.setPose(PLANK); student.setPose(SAG);
  }
  if (id === "s5") {
    // "knees down is fine": a classmate drops the knees first, then she adjusts on her own
    talk(0.7);
    clB.setPose(PLANK);
    clA.setPose(pose(PLANK, KPLANK, sm(U("knees") - 0.15, U("knees") + 0.35, u)));
    student.setPose(pose(SAG, KPLANK, sm(U("adjusts") - 0.15, U("adjusts") + 0.4, u)));
  }
  if (id === "s6") {
    // the teacher kneels beside her mat and says it quietly
    // kneels at the head end of her mat (student faces +x, head at ~+0.78), facing her, a little behind so she never overlaps
    teacher.position.set(ST.x + 1.35, 0, ST.z - 0.45); teacher.rotation.y = Math.PI - 0.4;
    teacher.setPose(pose(STAND, KNEEL, sm(U("walk") - 0.2, U("walk") + 0.5, u)));
    student.setPose(KPLANK); clA.setPose(KPLANK); clB.setPose(PLANK);
  }
  if (id === "s7" || id === "s8") {
    talk(0.3); student.setPose(KPLANK); clA.setPose(KPLANK); clB.setPose(PLANK);
  }
  renderer.render(scene, camera);

  // ---------- text ----------
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 1080, 1920); curU = u;
  if (id === "s1") {
    words(["NEVER CALL", "ONE STUDENT OUT"], RED, 350, 0.0, 1, 150, flash(u, 0.05) + flash(u, U("correct")) * 0.7);
    tag("TEACHING YOGA?", CX, 1180, RED, 1 - sm(U("never") - 0.05, U("never") + 0.1, u), 46);
    const [hx, hy] = scr(student.world("hip"));
    tag("IN FRONT OF EVERYONE", CX, hy - 170, RED, sm(U("whole") - 0.1, U("room") + 0.1, u), 38);
  }
  if (id === "s2") {
    words(["\"MAYA, HIPS UP!\""], RED, 330, 0.0, 1, 140, flash(u, U("name")) * 0.7);
    const [sx2, sy2] = scr(student.world("hip").lerp(student.world("sh"), 0.3));
    ring(sx2, sy2, 70, sm(U("name") - 0.1, U("name") + 0.15, u), RED);
    tag("EVERYONE LOOKS", CX, 1180, RED, sm(U("turns") - 0.05, U("look") + 0.1, u), 46);
  }
  if (id === "s3") {
    words(["SHE FREEZES"], RED, 360, 0.0, 1, 150, flash(u, U("freezes")) * 0.7);
    tag("NEXT WEEK: BACK ROW", CX, 1180, RED, sm(U("next") - 0.1, U("back") + 0.1, u), 44);
    stamp("x", 800, 1040, back(U("back"), U("back") + 0.3, u) * 0.5, u > U("back") ? 1 : 0, RED);
  }
  if (id === "s4") {
    words(["ONE CUE", "FOR EVERYONE"], GREEN, 400, 0.0, 1, 150, flash(u, U("everyone")) * 0.7);
    tag("NO NAMES", CX, 1180, GREEN, sm(U("cue") - 0.1, U("everyone") + 0.1, u), 46);
  }
  if (id === "s5") {
    words(["\"KNEES DOWN", "IS FINE\""], GREEN, 400, 0.0, 1, 150, flash(u, U("knees")) * 0.7);
    const [sx2, sy2] = scr(student.world("hip"));
    stamp("v", sx2, sy2 - 80, back(U("own") - 0.1, U("own") + 0.2, u) * 0.4, u > U("own") - 0.1 ? 1 : 0, GREEN);
    tag("SHE ADJUSTS ON HER OWN", CX, 1180, GREEN, sm(U("adjusts") - 0.1, U("own") + 0.1, u), 38);
  }
  if (id === "s6") {
    words(["STILL NEED", "TO HELP?"], GREEN, 380, 0.0, 1, 150, flash(u, U("help")) * 0.7);
    const [hx, hy] = scr(teacher.world("head"));
    ring(hx, hy, 60, sm(U("walk") - 0.1, U("walk") + 0.3, u), GREEN);
    tag("KEEP YOUR VOICE LOW", CX, 1180, GREEN, sm(U("voice") - 0.1, U("low") + 0.1, u), 42);
  }
  if (id === "s7") {
    x.save(); x.fillStyle = "rgba(10,14,22,0.5)"; x.fillRect(0, 0, 1080, 1920); x.restore();
    words(["CORRECT THE POSE"], GREEN, 580, 0.0, 1, 150, flash(u, U("pose")));
    words(["NOT THE", "PERSON"], WHITE, 820, U("not") - 0.05, 1, 150, flash(u, U("person")) * 0.6);
  }
  if (id === "s8") {
    x.save(); x.fillStyle = "rgba(10,14,22,0.75)"; x.fillRect(0, 0, 1080, 1920); x.restore();
    words(["SEND THIS TO"], WHITE, 640, 0.0, 1, 130);
    words(["A YOGA", "TEACHER"], YELLOW, 860, 0.2, 1, 150);
    const c2 = (BRAND.cta || [])[1] || "YOGAFLOW";
    x.save(); x.globalAlpha = sm(0.6, 0.9, u); x.font = FONT(44); x.textAlign = "center"; x.fillStyle = "rgba(255,255,255,0.75)"; x.fillText(c2, CX, 1110); x.restore();
  }
}

window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["pose-not-person"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
