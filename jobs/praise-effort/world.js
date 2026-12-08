// praise-effort (YogaFlow 57): same realistic daylight studio and look as ask-first (34) / easy-first (56).
// Teacher on the left faces the class (+x); 4 students in a column on the right face her (-x), so every fold reads in profile.
// Wrong: she praises only the bendiest student, the others push too far. Right: praise breath, steady feet, resting, to the whole room.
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
sun.shadow.bias = -0.0004; sun.shadow.radius = 5; scene.add(sun);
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
plant(-3.6, -4.0, 1.1, 3); plant(3.7, -4.0, 1.0, 8); plant(-3.7, 0.9, 0.9, 13);
const shelf = new THREE.Group();
put(rb(0.45, 1.2, 2.0, M.oak, 0.02), 0, 0.6, 0, shelf);
[0.4, 0.8].forEach((y) => put(rb(0.42, 0.03, 1.92, M.oak, 0.005), 0, y, 0, shelf));
[0x7f6fd6, 0x5aa58f, 0xc98b6b, 0x4f6d9a].forEach((c, i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.62, 20), std({ color: c, roughness: 0.85 })); m.castShadow = true; put(m, 0, 1.51, -0.7 + i * 0.16, shelf); });
[0, 1, 2].forEach((i) => put(rb(0.22, 0.12, 0.3, M.cork, 0.02), 0, 0.88, 0.2 + i * 0.25, shelf));
const bol = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.6, 24), M.bolster); bol.rotation.x = Math.PI / 2; bol.castShadow = true; put(bol, 0, 0.53, -0.4, shelf);
put(shelf, 4.05, 0, -3.9);

// ---------- people (capsule mannequins, side profile, face local +x, feet at the origin) ----------
const STAND = { head: [0.02, 1.6], sh: [0, 1.42], hip: [0, 0.95], kn: [0.02, 0.5], ft: [0, 0.07], toe: [0.19, 0.04], el: [0.03, 1.15], hd: [0.05, 0.88] };
const TALK = { ...STAND, elR: [0.16, 1.17], hdR: [0.4, 1.24] };
// deepest: straight legs, palms flat on the floor
const FOLD = { head: [0.22, 0.33], sh: [0.2, 0.5], hip: [-0.1, 0.88], kn: [0.08, 0.48], ft: [0, 0.07], toe: [0.19, 0.04], el: [0.24, 0.27], hd: [0.26, 0.06] };
// copying it without the range: locked knees, rounded back, hands grabbing at the shins
const FORCE = { head: [0.07, 0.33], sh: [0.12, 0.49], hip: [-0.12, 0.92], kn: [0.0, 0.5], ft: [0, 0.07], toe: [0.19, 0.04], el: [0.17, 0.28], hd: [0.05, 0.13] };
const ROUND = { head: [0.04, 0.42], sh: [0.15, 0.57], hip: [-0.1, 0.93], kn: [0.01, 0.5], ft: [0, 0.07], toe: [0.19, 0.04], el: [0.18, 0.36], hd: [0.12, 0.17] };
// easiest: soft knees, flat back, hands on two blocks (top 0.23 m)
const EASY = { head: [0.5, 0.86], sh: [0.34, 0.88], hip: [-0.12, 0.82], kn: [0.12, 0.48], ft: [0, 0.07], toe: [0.19, 0.04], el: [0.36, 0.58], hd: [0.38, 0.28] };
// step 2: bent knees, hands down to the floor
const BENT = { head: [0.42, 0.52], sh: [0.28, 0.58], hip: [-0.18, 0.66], kn: [0.2, 0.45], ft: [0, 0.07], toe: [0.19, 0.04], el: [0.3, 0.32], hd: [0.33, 0.07] };
// child's pose (resting), teacher pointing at one student, teacher with both arms open to the room
const CHILD = { head: [0.58, 0.16], sh: [0.42, 0.24], hip: [-0.04, 0.32], kn: [0.36, 0.07], ft: [-0.1, 0.06], toe: [-0.28, 0.03], el: [0.7, 0.13], hd: [0.95, 0.06] };
const POINT = { ...STAND, elR: [0.2, 1.3], hdR: [0.5, 1.42] };
const OPEN = { ...STAND, el: [0.18, 1.22], hd: [0.42, 1.3] };
const KEYS = ["head", "sh", "hip", "kn", "ft", "toe", "el", "hd", "elR", "hdR", "knR", "ftR", "toeR"];
const baseJ = (j) => (j.length > 2 && j.endsWith("R") ? j.slice(0, -1) : null);
function pose(a, b, k, arc = 0) {
  const o = {};
  for (const j of KEYS) {
    const A = a[j] || (baseJ(j) ? a[baseJ(j)] : null), B = b[j] || (baseJ(j) ? b[baseJ(j)] : null);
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
    const knR = p.knR ? "knR" : "kn", ftR = p.ftR ? "ftR" : "ft", toeR = p.toeR ? "toeR" : "toe";
    seg(P.thighL, hipL, J(p, "kn", -0.1), 0.075); seg(P.thighR, hipR, J(p, knR, 0.1), 0.075);
    seg(P.shinL, J(p, "kn", -0.1), J(p, "ft", -0.1), 0.058); seg(P.shinR, J(p, knR, 0.1), J(p, ftR, 0.1), 0.058);
    seg(P.footL, J(p, "ft", -0.1), J(p, "toe", -0.1), 0.04); seg(P.footR, J(p, ftR, 0.1), J(p, toeR, 0.1), 0.04);
    const elR = p.elR ? "elR" : "el", hdR = p.hdR ? "hdR" : "hd";
    seg(P.uarmL, shL, J(p, "el", -0.22, sx), 0.05); seg(P.farmL, J(p, "el", -0.22, sx), J(p, "hd", -0.22), 0.042);
    seg(P.uarmR, shR, J(p, elR, 0.22, sx), 0.05); seg(P.farmR, J(p, elR, 0.22, sx), J(p, hdR, 0.22), 0.042);
    hands[0].position.copy(J(p, "hd", -0.22)); hands[1].position.copy(J(p, hdR, 0.22));
  };
  g.world = (j, z = 0) => { g.updateMatrixWorld(); return g.localToWorld(V(cur[j][0], cur[j][1], z)); };
  g.setPose(STAND);
  return g;
}

// ---------- class: mats long along x. Teacher on the left faces +x; students in a column on the right face -x ----------
const MAT_L = 1.83, MAT_W = 0.62;
function mat(cx, cz, hex) { const m = put(rb(MAT_L, 0.008, MAT_W, std({ map: matTex(hex), roughness: 0.95 }), 0.004), cx, 0.004, cz); m.castShadow = false; return m; }
const TX = -1.7, TZ = -1.78;                         // teacher's feet
const SX = 1.6, ROWZ = [-3.2, -2.25, -1.3, -0.35];   // students' feet (one per mat, mats 0.95 m apart)
mat(TX - 0.2 + MAT_L / 2, TZ, "#7f6fd6");
const SKIN = [0xd9a37e, 0xb07c58, 0xe6bc9a, 0x8d5a3b];
const studs = ROWZ.map((z, i) => {
  mat(SX + 0.2 - MAT_L / 2, z, ["#5aa58f", "#c98b6b", "#4f6d9a", "#5aa58f"][i]);
  const p = person({ shirt: [0xe07a5f, 0x6b7fa8, 0xd4a24c, 0x4f9da6][i], pants: [0x2d3142, 0x3a3a3a, 0x44403c, 0x2d3142][i], skin: SKIN[i], hair: [0x3b2418, 0x1d1612, 0x2a1c14, 0x5a3a20][i] });
  p.position.set(SX, 0, z); p.rotation.y = Math.PI;  // local +x -> world -x (toward the teacher)
  return p;
});
const teacher = person({ shirt: 0xf1efe9, pants: 0x3c4a5c, skin: 0xc6916b, hair: 0x2a1c14 });
teacher.position.set(TX, 0, TZ); teacher.rotation.y = 0;
// two cork blocks per person (children of the person, local coords). k: 0 = beside the mat (toward camera), 1 = under the hands
const blockMat = std({ color: 0xc89a66, roughness: 0.9 });
function addBlocks(p, side) {
  const b = [0, 1].map(() => { const m = rb(0.15, 0.23, 0.1, blockMat, 0.015); p.add(m); return m; });
  p.setBlocks = (k) => b.forEach((m, i) => m.position.set(lerp(0.28 + 0.2 * i, 0.38, k), 0.115, lerp(side * 0.47, i ? 0.21 : -0.21, k)));
  p.blocks = b; p.setBlocks(0); return b;
}
addBlocks(teacher, 1);
studs.forEach((p) => addBlocks(p, -1));   // students are turned 180 deg: local -z is toward the camera
const STAR = 1;                            // the bendiest student (second row)
const LEVEL = [BENT, FOLD, EASY, EASY];    // each student's own version
const PUSH = [FORCE, FOLD, ROUND, FORCE];  // s3: the others push past their range to catch up
const uses = (i) => LEVEL[i] === EASY;      // blocks under the hands
const wp = new THREE.Vector3();
const blockAt = (p, i = 0) => { p.blocks[i].getWorldPosition(wp); return wp.clone(); };

// ---------- camera ----------
const TAN = Math.tan((FOV / 2) * Math.PI / 180);
const shot = (tx, ty, tz, halfH, side = 0, elev = 0.3, push = 0.08) => { const d = halfH / TAN; return { to: V(tx, ty, tz), from: V(tx + side * d, ty + elev * d, tz + d), push }; };
// high wide (~62 deg down) so the column of mats spreads down the screen: every student stands on her own mat, no stacking
// pulled back 1.25x and aimed 0.25 m right, so the student column sits inside x<940 px instead of on the frame edge
const WIDE = (push) => ({ to: V(0.2, 0.3, -1.75), from: V(0.2, 11.59, 4.19), push });
const SH = {
  s1: WIDE(0.06), s2: WIDE(0.05),
  s3: { to: V(1.5, 0.5, -0.45), from: V(1.85, 1.65, 2.6), push: 0.1 },        // the nearest student alone, close
  s4: WIDE(0.05), s5: WIDE(0.04), s6: WIDE(0.04), s7: WIDE(0.03),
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
const RED = "#ff3b3b", GREEN = "#2fd47a", ORANGE = "#ff8a1f", WHITE = "#ffffff", INK = "#0e1116", YELLOW = "#ffd23f";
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

// ---------- one frame ----------
function frame(t) {
  const { id, u, d } = sceneOf(t);
  const U = (w, n) => at(id, w, n);
  shoot(id, cl(u / Math.max(0.5, d)));
  const strain = (i) => 0.014 * Math.sin(u * 38 + i * 1.7);
  studs.forEach((p, i) => { p.visible = id !== "s3" || i === 3; });   // s3 close: one student only, no heads over the title

  teacher.setBlocks(0);
  // each student in her own version (blocks under the hands for the EASY ones)
  const own = (p, i) => { p.setPose(LEVEL[i]); p.setBlocks(uses(i) ? 1 : 0); };
  if (id === "s1") {
    teacher.setPose(TALK);
    studs.forEach(own);
  }
  if (id === "s2") {
    // she points at the bendiest one only
    teacher.setPose(pose(TALK, POINT, sm(U("praise") - 0.2, U("most"), u)));
    studs.forEach(own);
  }
  if (id === "s3") {
    // the others drop their blocks and force a deeper fold, shaking
    teacher.setPose(POINT);
    const k = sm(U("pushes") - 0.2, U("far") + 0.1, u);
    studs.forEach((p, i) => {
      if (i === STAR) return own(p, i);
      p.setPose(pose(LEVEL[i], PUSH[i], k), strain(i) * k); p.setBlocks(uses(i) ? 1 - k : 0);
    });
  }
  if (id === "s4") {
    // back to their own versions; the first student takes a rest in child's pose
    teacher.setPose(pose(POINT, TALK, sm(0, U("praise"), u)));
    const back0 = sm(0, 0.45, u);
    studs.forEach((p, i) => {
      if (i === STAR) return own(p, i);
      p.setPose(pose(PUSH[i], LEVEL[i], back0), strain(i) * (1 - back0)); p.setBlocks(uses(i) ? back0 : 0);
    });
    studs[0].setPose(pose(LEVEL[0], CHILD, sm(U("taking") - 0.2, U("rest"), u)));
  }
  if (id === "s5" || id === "s6" || id === "s7" || id === "s8") {
    teacher.setPose(id === "s5" ? pose(TALK, OPEN, sm(U("say") - 0.1, U("whole"), u)) : OPEN);
    studs.forEach(own);
    studs[0].setPose(CHILD);
  }
  renderer.render(scene, camera);

  // ---------- text ----------
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 1080, 1920); curU = u;
  if (id === "s1") {
    words(["NEVER PRAISE", "ONLY DEPTH"], RED, 330, 0.0, 1, 150, flash(u, U("never")) + flash(u, U("deepest")) * 0.6);
    const [sx, sy] = scr(studs[STAR].world("hip"));
    ring(sx, sy, 90, sm(U("deepest") - 0.1, U("stretch") + 0.1, u), RED);
    tag("TEACHING YOGA?", CX, 1180, RED, 1 - sm(U("never") - 0.05, U("never") + 0.1, u), 46);
  }
  if (id === "s2") {
    words(["ONLY THE", "BENDIEST"], RED, 330, 0.0, 1, 160, flash(u, U("flexible")) * 0.7);
    const [hx, hy] = scr(teacher.world("head"));
    tag("WOW, AMAZING!", hx + 60, hy - 110, ORANGE, sm(U("praise") - 0.1, U("praise") + 0.2, u), 40);
    const [sx, sy] = scr(studs[STAR].world("hip"));
    ring(sx, sy, 90, sm(U("most") - 0.1, U("flexible") + 0.1, u), YELLOW);
    tag("MOST FLEXIBLE", sx + 60, sy + 120, RED, sm(U("flexible") - 0.1, U("student") + 0.1, u), 40);
  }
  if (id === "s3") {
    words(["PUSH TOO", "FAR"], RED, 330, 0.0, 1, 160, flash(u, U("pushes")) * 0.6);
    const P = studs[3];
    const [bx, by] = scr(P.world("sh"));
    tag("FEELS BEHIND", CX, 1180, RED, sm(U("feels") - 0.1, U("behind") + 0.1, u) * (1 - sm(U("pushes") - 0.1, U("pushes") + 0.05, u)), 44);
    ring(bx, by, 80, sm(U("pushes") - 0.1, U("far") + 0.1, u), RED);
    tag("TOO FAR", bx - 170, by - 130, RED, sm(U("far") - 0.1, U("far") + 0.2, u), 42);
    tag("TO CATCH UP", CX, 1180, RED, sm(U("catch") - 0.1, U("up") + 0.1, u), 44);
    stamp("x", 840, 980, back(U("catch"), U("catch") + 0.3, u) * 0.5, u > U("catch") ? 1 : 0, RED);
  }
  if (id === "s4") {
    words(["PRAISE WHAT", "ANYONE CAN DO"], GREEN, 330, 0.0, 1, 130, flash(u, U("anyone")) * 0.6);
    const [cx2, cy2] = scr(studs[2].world("sh"));
    breath(cx2, cy2, u, sm(U("slow") - 0.1, U("breath"), u), GREEN, 1.2);
    tag("SLOW BREATH", cx2 + 40, cy2 - 120, GREEN, sm(U("slow") - 0.1, U("breath") + 0.1, u), 40);
    const [fx, fy] = scr(studs[3].world("ft", -0.1));
    ring(fx, fy, 60, sm(U("steady") - 0.1, U("feet") + 0.1, u), GREEN);
    tag("STEADY FEET", fx - 60, fy + 100, GREEN, sm(U("steady") - 0.1, U("feet") + 0.1, u), 40);
    const [rx, ry] = scr(studs[0].world("hip"));
    tag("TAKING A REST", rx - 40, ry - 110, GREEN, sm(U("taking") - 0.1, U("rest") + 0.1, u), 40);
  }
  if (id === "s5") {
    words(["TO THE", "WHOLE ROOM"], GREEN, 330, 0.0, 1, 150, flash(u, U("whole")) * 0.6);
    // a soft arc from the teacher that reaches every mat
    const [tx2, ty2] = scr(teacher.world("sh"));
    const k = sm(U("whole") - 0.2, U("room") + 0.3, u);
    if (k > 0) studs.forEach((p) => { const [sx, sy] = scr(p.world("hip")); x.save(); x.globalAlpha = 0.85 * k; x.strokeStyle = GREEN; x.lineWidth = 8; x.setLineDash([18, 14]); x.beginPath(); x.moveTo(tx2, ty2); x.lineTo(lerp(tx2, sx, k), lerp(ty2, sy, k)); x.stroke(); x.restore(); });
    tag("NOT TO ONE STUDENT", CX, 1180, RED, sm(U("not") - 0.1, U("student") + 0.1, u), 40);
  }
  if (id === "s6") {
    words(["CALM +", "CONTROL"], GREEN, 330, 0.0, 1, 160, flash(u, U("calm")) * 0.6 + flash(u, U("control")) * 0.6);
    studs.forEach((p, i) => { const [bx, by] = scr(p.world("sh")); breath(bx, by, u + i * 0.3, sm(U("calm") - 0.2, U("calm") + 0.1, u), GREEN, 1.4); });
    tag("NOT DEPTH", CX, 1180, RED, sm(U("not") - 0.1, U("depth") + 0.1, u), 44);
  }
  if (id === "s7") {
    x.save(); x.fillStyle = "rgba(10,14,22,0.5)"; x.fillRect(0, 0, 1080, 1920); x.restore();
    words(["PRAISE THE EFFORT"], ORANGE, 580, 0.0, 1, 130, flash(u, U("effort")));
    words(["NOT THE", "STRETCH"], WHITE, 820, U("not") - 0.05, 1, 140, flash(u, U("stretch")) * 0.6);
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
window.__hf.buildReady["praise-effort-real"] = Promise.resolve().then(() => frame(window.__hfThreeTime || 0));
window.addEventListener("hf-seek", (e) => frame(e.detail.time));
