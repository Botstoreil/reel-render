// NEVER IGNORE A STRAY CABLE (Hidden Cam 65). Rental living room at night: a wall socket low on the left of the back wall,
// a white cord runs from it along the floor and up to a wall shelf on the right with a plant, a photo frame and a small box.
// The cord ends at the box. s1 wide, cord draws itself from the socket on "cable", red ring on the box on "nowhere".
// s2 close on the socket + plug, cord glows on "power"/"cord". s3 the shelf: rings on "plant", "frame", "box".
// s4 the camera follows a violet dot along the cord from "socket" to "end". s5 ring on the box on "power", push in on "closer".
// s6 extreme close on the box: a tiny hole, red glint on "glint", a towel drops over it on "Cover", green phone on "host".
// s7-s8 calm wide, box covered.
import { THREE, S, g, sm, flash, scene, camera, bloom, glow, box, VIOLET, RED, GREEN, WHITE, mSolid, shoot, run } from "./kit.js";
import { title, cap, endCard, overlays } from "./extra.js";
import { room, unclip } from "./parts.js";

room({ w: 10, d: 8, wallZ: -3 });
scene.fog.density = 0.016;
const mat = (hex, em = 0.25) => { const m = mSolid.clone(); m.color.set(hex).multiplyScalar(0.6); m.emissive.set(hex).multiplyScalar(em); return m; };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- timing (every word from words.json) ----------
const T = {
  cable: g("s1", "cable"), nowhere: g("s1", "nowhere"),
  s2: S.s2[0], power2: g("s2", "power"), cord2: g("s2", "cord"),
  s3: S.s3[0], plant: g("s3", "plant"), frame: g("s3", "frame"), boxW: g("s3", "box"),
  s4: S.s4[0], follow: g("s4", "follow"), socket: g("s4", "socket"), end4: g("s4", "end"),
  s5: S.s5[0], power5: g("s5", "power"), closer: g("s5", "closer"),
  s6: S.s6[0], hole: g("s6", "hole"), glint: g("s6", "glint"), cover: g("s6", "cover"), host: g("s6", "host"),
  s7: S.s7[0], s8: S.s8[0],
};

// ---------- left wall + ceiling lamp + a sofa so it reads as a living room ----------
scene.add(box(0.1, 3.2, 8, -2.65, 1.6, 1.0, mat(0x15123f, 0.1), false));
scene.add(box(0.5, 0.04, 0.5, 0.2, 3.15, -0.6, glow(0xfff0d8, 0.6), false));
const sofa = new THREE.Group(); scene.add(sofa);
sofa.add(box(2.2, 0.42, 0.9, -0.6, 0.21, 0.6, mat(0x4a40c0)), box(2.2, 0.6, 0.2, -0.6, 0.6, 1.0, mat(0x3a32a0)));
sofa.add(box(0.2, 0.55, 0.9, -1.75, 0.28, 0.6, mat(0x3a32a0)), box(0.2, 0.55, 0.9, 0.55, 0.28, 0.6, mat(0x3a32a0)));
sofa.add(box(0.5, 0.12, 0.35, -1.1, 0.48, 0.75, mat(0xff8a3d, 0.25), false));

// ---------- socket on the back wall ----------
const SOCK = V3(-1.6, 0.35, -2.94);
scene.add(box(0.16, 0.22, 0.03, SOCK.x, SOCK.y, SOCK.z, mat(0xf0f0ff, 0.45), false));
scene.add(box(0.1, 0.12, 0.08, SOCK.x, SOCK.y, SOCK.z + 0.05, mat(0xffffff, 0.5), false)); // the plug

// ---------- wall shelf on the right: plant, photo frame, small box ----------
const SH_Y = 1.15, SH_Z = -2.78;
scene.add(box(1.6, 0.05, 0.36, 1.15, SH_Y, SH_Z, mat(0xc89a60, 0.3)));
scene.add(box(0.04, 0.16, 0.2, 0.45, SH_Y - 0.1, SH_Z - 0.05, mat(0xa07840, 0.2), false), box(0.04, 0.16, 0.2, 1.85, SH_Y - 0.1, SH_Z - 0.05, mat(0xa07840, 0.2), false));
// plant: pot + leaves
const P_PLANT = V3(0.65, SH_Y + 0.25, SH_Z + 0.02);
scene.add(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.16, 16), mat(0xe8e4ff, 0.3)).translateX(0.65).translateY(SH_Y + 0.105).translateZ(SH_Z + 0.02));
for (let i = 0; i < 6; i++) {
  const lf = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), mat(0x3dd68c, 0.25));
  lf.scale.set(0.6, 1.5, 0.4); lf.position.set(0.65 + Math.cos(i) * 0.06, SH_Y + 0.27 + (i % 3) * 0.04, SH_Z + 0.02 + Math.sin(i) * 0.05); lf.rotation.z = (i - 2.5) * 0.35; scene.add(lf);
}
// photo frame leaning on the wall
const P_FRAME = V3(1.12, SH_Y + 0.17, SH_Z - 0.06);
const frame = new THREE.Group(); scene.add(frame);
frame.add(box(0.3, 0.24, 0.025, 0, 0, 0, mat(0xd8b060, 0.35), false), box(0.25, 0.19, 0.005, 0, 0, 0.014, glow(0x7b6cff, 0.55), false));
frame.add(box(0.1, 0.06, 0.004, -0.05, -0.03, 0.018, glow(0xff8a3d, 0.6), false));
frame.position.copy(P_FRAME); frame.rotation.x = -0.12;
// the small box (tissue-box size) where the cord ends
const P_BOX = V3(1.58, SH_Y + 0.085, SH_Z + 0.02);
scene.add(box(0.26, 0.12, 0.16, P_BOX.x, P_BOX.y, P_BOX.z, mat(0x2e2890, 0.25)));
scene.add(box(0.26, 0.01, 0.16, P_BOX.x, P_BOX.y + 0.065, P_BOX.z, mat(0x7d6cff, 0.3), false));
// tiny hole on its front face + the glint inside
const P_HOLE = V3(P_BOX.x + 0.05, P_BOX.y + 0.02, P_BOX.z + 0.081);
const hole = new THREE.Mesh(new THREE.CircleGeometry(0.008, 16), new THREE.MeshBasicMaterial({ color: 0x000000 })); hole.position.copy(P_HOLE); scene.add(hole);
const glintM = new THREE.MeshBasicMaterial({ color: new THREE.Color(RED), toneMapped: false, transparent: true, opacity: 0 });
const glintO = new THREE.Mesh(new THREE.SphereGeometry(0.005, 10, 8), glintM); glintO.position.copy(P_HOLE); glintO.position.z += 0.002; scene.add(glintO);

// ---------- the cord: socket -> down -> along the floor -> up the wall -> across the shelf -> into the back of the box ----------
const PTS = [
  V3(SOCK.x, SOCK.y, -2.86), V3(SOCK.x, 0.05, -2.86), V3(SOCK.x + 0.15, 0.015, -2.86), V3(-0.4, 0.015, -2.88), V3(0.3, 0.015, -2.9),
  V3(0.48, 0.05, -2.92), V3(0.5, 0.6, -2.93), V3(0.52, SH_Y - 0.1, -2.93), V3(0.6, SH_Y + 0.035, -2.9),
  V3(0.95, SH_Y + 0.035, -2.9), V3(1.35, SH_Y + 0.035, -2.9), V3(P_BOX.x - 0.02, SH_Y + 0.05, P_BOX.z - 0.08),
];
const curve = new THREE.CatmullRomCurve3(PTS, false, "centripetal");
const SEG = 300, RAD = 8;
const cordG = new THREE.TubeGeometry(curve, SEG, 0.011, RAD, false);
const cordM = mat(0xf4f2ff, 0.45);
const cord = new THREE.Mesh(cordG, cordM); scene.add(cord);
const setCord = (k) => cordG.setDrawRange(0, Math.max(6, Math.floor(SEG * k) * RAD * 6));
// glowing copy for the "power" pulse
const cordGlowM = new THREE.MeshBasicMaterial({ color: new THREE.Color(VIOLET).multiplyScalar(2), toneMapped: false, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
const cordGlow = new THREE.Mesh(new THREE.TubeGeometry(curve, SEG, 0.02, RAD, false), cordGlowM); scene.add(cordGlow);
// the violet tracer dot that follows the cord in s4
const dot = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 12), glow(VIOLET, 2.2)); scene.add(dot);

// ---------- towel that drops over the box, scan, phone ----------
const towel = new THREE.Group(); scene.add(towel);
const towelM = mat(0xd8d2ff, 0.08);
towel.add(box(0.36, 0.01, 0.26, 0, 0.075, 0, towelM, false), box(0.36, 0.11, 0.01, 0, 0.02, 0.125, towelM, false));
function bigPhone(hex) {
  const G = new THREE.Group(); G.add(box(0.12, 0.24, 0.018, 0, 0, 0, mat(0x1a1830, 0.1), false));
  const s = box(0.105, 0.21, 0.002, 0, 0, 0.01, glow(hex, 1.6), false); G.add(s); G.userData.screen = s; scene.add(G); return G;
}
const GPH = V3(1.22, 1.44, -2.6);
const gph = bigPhone(GREEN);

// rings (face the camera every frame)
const RINGS = [];
function ringOf(hex, r, tube = 0.008) {
  const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(2), toneMapped: false, transparent: true, opacity: 0, depthTest: false });
  const o = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 8, 48), m); o.renderOrder = 21; scene.add(o); RINGS.push(o); return o;
}
const rBox1 = ringOf(RED, 0.2), rSock = ringOf(VIOLET, 0.16), rPlant = ringOf(VIOLET, 0.2), rFrame = ringOf(VIOLET, 0.2), rBox3 = ringOf(RED, 0.2),
  rBox5 = ringOf(RED, 0.2), rHole = ringOf(RED, 0.022, 0.0018), rG = ringOf(GREEN, 0.075, 0.005);

// ---------- text ----------
title("NEVER IGNORE A STRAY CABLE");
cap("s2", "power", "CAMERAS NEED POWER", VIOLET);
cap("s2", "cord", "POWER = A CORD", VIOLET, { boom: 0.3 });
cap("s3", "plant", "A PLANT?", VIOLET);
cap("s3", "frame", "A FRAME?", VIOLET);
cap("s3", "box", "A SHELF BOX?", RED, { boom: 0.3 });
cap("s4", "follow", "FOLLOW IT", VIOLET);
cap("s4", "end", "TO THE VERY END", VIOLET, { boom: 0.3 });
cap("s5", "power", "NEEDS NO POWER?", RED);
cap("s5", "closer", "LOOK CLOSER", RED, { boom: 0.3 });
cap("s6", "hole", "TINY HOLE? GLINT?", RED);
cap("s6", "cover", "COVER IT", GREEN, { boom: 0.3 });
cap("s6", "host", "TELL THE HOST", GREEN);
endCard([["FOLLOW THE CORD.", 1], ["THEN LOOK CLOSER.", 1]]);

// ---------- shots: [cx, cy, cz, lookx, looky, lookz, fov] ----------
const st = (a, b = a) => [[0, a], [3, b]];
const WIDE = [0.1, 1.9, 3.2, 0.1, 0.9, -2.6, 62];
const SH = [
  { at: 0, K: [[0, [0.1, 1.85, 3.0, 0.1, 0.85, -2.7, 60]], [2.4, [0.1, 1.8, 2.75, 0.1, 0.85, -2.7, 60]]] },
  // s2: low and close on the socket, the cord running off to the right
  { at: T.s2, K: st([-1.0, 0.55, -1.6, -1.35, 0.25, -2.9, 50], [-1.05, 0.52, -1.8, -1.35, 0.25, -2.9, 48]) },
  // s3: the shelf, straight on
  { at: T.s3, K: st([1.13, 1.38, -0.5, 1.13, 1.25, -2.85, 56], [1.13, 1.36, -0.7, 1.13, 1.25, -2.85, 54]) },
  // s4: track along the cord with the dot (keys in absolute time below)
  { at: T.s4, K: [[0, [-1.2, 0.6, -1.7, -1.5, 0.15, -2.9, 52]], [T.end4 - T.s4 + 0.3, [1.2, 1.45, -1.6, 1.45, 1.15, -2.85, 52]], [6, [1.25, 1.45, -1.65, 1.5, 1.15, -2.85, 50]]] },
  // s5: the box, pushing in on "closer"
  { at: T.s5, K: [[0, [1.4, 1.42, -1.75, 1.55, 1.22, -2.8, 50]], [T.closer - T.s5, [1.55, 1.3, -2.25, 1.6, 1.22, -2.8, 44]], [6, [1.58, 1.28, -2.35, 1.6, 1.22, -2.8, 42]]] },
  // s6: extreme close on the hole, then back a bit for the towel + phone
  { at: T.s6, K: [[0, [1.63, 1.265, -2.28, 1.63, 1.255, -2.76, 42]], [T.cover - T.s6 - 0.1, [1.63, 1.265, -2.34, 1.63, 1.255, -2.76, 42]], [T.cover - T.s6 + 0.5, [1.4, 1.45, -1.7, 1.45, 1.25, -2.75, 52]], [8, [1.38, 1.45, -1.6, 1.45, 1.25, -2.75, 52]]] },
  // s7-s8: calm wide
  { at: T.s7, calm: 1, K: [[0, WIDE], [5, [0.4, 1.95, 2.6, 0.1, 0.85, -2.6, 62]]] },
];

run("stray-cable", (t) => {
  const pul = 0.8 + 0.2 * Math.sin(t * 8);

  // ---- s1: the cord draws itself from the socket on "cable" ----
  setCord(sm(T.cable - 0.1, T.nowhere + 0.2, t));
  rBox1.position.set(P_BOX.x, P_BOX.y, P_BOX.z + 0.12);
  rBox1.material.opacity = sm(T.nowhere + 0.05, T.nowhere + 0.25, t) * (1 - sm(T.s2 - 0.15, T.s2, t)) * pul;
  rBox1.scale.setScalar(1 + 0.3 * flash(t, T.nowhere + 0.2));

  // ---- s2: socket ring, cord glows on "power" / "cord" ----
  rSock.position.set(SOCK.x, SOCK.y, SOCK.z + 0.1);
  rSock.material.opacity = sm(T.s2 + 0.1, T.s2 + 0.3, t) * (1 - sm(T.s3 - 0.15, T.s3, t)) * pul;
  cordGlowM.opacity = 0.35 * (flash(t, T.power2) + flash(t, T.cord2)) + 0.15 * sm(T.power2, T.power2 + 0.2, t) * (1 - sm(T.s3 - 0.15, T.s3, t));

  // ---- s3: rings on plant, frame, box ----
  const end3 = (x) => (1 - sm(T.s4 - 0.15, T.s4, t)) * pul * sm(x - 0.05, x + 0.12, t);
  rPlant.position.set(P_PLANT.x, P_PLANT.y - 0.05, P_PLANT.z + 0.15); rPlant.material.opacity = end3(T.plant); rPlant.scale.setScalar(1 + 0.3 * flash(t, T.plant));
  rFrame.position.set(P_FRAME.x, P_FRAME.y, P_FRAME.z + 0.15); rFrame.material.opacity = end3(T.frame); rFrame.scale.setScalar(1 + 0.3 * flash(t, T.frame));
  rBox3.position.set(P_BOX.x, P_BOX.y, P_BOX.z + 0.12); rBox3.material.opacity = end3(T.boxW); rBox3.scale.setScalar(1 + 0.3 * flash(t, T.boxW));

  // ---- s4: violet dot follows the cord from "socket" to "end" ----
  const k = sm(T.follow, T.end4 + 0.2, t);
  dot.visible = t > T.follow - 0.1 && t < T.s5;
  dot.position.copy(curve.getPointAt(Math.min(0.999, k)));
  dot.scale.setScalar(1 + 0.5 * flash(t, T.socket) + 0.6 * flash(t, T.end4 + 0.2));

  // ---- s5: red ring on the box on "power", pulse on "closer" ----
  rBox5.position.set(P_BOX.x, P_BOX.y, P_BOX.z + 0.12);
  rBox5.material.opacity = sm(T.power5 - 0.05, T.power5 + 0.12, t) * (1 - sm(T.s6 - 0.15, T.s6, t)) * pul;
  rBox5.scale.setScalar(1 + 0.3 * flash(t, T.power5) + 0.3 * flash(t, T.closer));

  // ---- s6: tiny hole ring, red glint, towel drops on "Cover" ----
  rHole.position.set(P_HOLE.x, P_HOLE.y, P_HOLE.z + 0.01);
  rHole.material.opacity = sm(T.hole - 0.05, T.hole + 0.12, t) * (1 - sm(T.cover - 0.15, T.cover, t)) * pul;
  rHole.scale.setScalar(1 + 0.4 * flash(t, T.hole));
  glintM.opacity = sm(T.glint - 0.1, T.glint + 0.05, t) * (1 - sm(T.cover - 0.1, T.cover + 0.1, t)) * (0.6 + 0.4 * Math.sin(t * 14));
  glintO.scale.setScalar(1 + 1.2 * flash(t, T.glint));
  const drop = sm(T.cover - 0.05, T.cover + 0.35, t);
  towel.visible = drop > 0.01;
  towel.position.set(P_BOX.x, P_BOX.y + 0.6 * (1 - drop), P_BOX.z);

  // ---- s6: the guest's green phone ----
  const gA = sm(T.host - 0.35, T.host - 0.05, t) * (1 - sm(T.s7 - 0.15, T.s7, t));
  gph.visible = gA > 0.01; gph.scale.setScalar(Math.max(0.001, 0.8 * gA));
  gph.position.set(GPH.x, GPH.y + 0.02 * Math.sin(t * 2.5), GPH.z);
  gph.userData.screen.material.color.set(GREEN).multiplyScalar(0.4 + 0.15 * flash(t, T.host));
  rG.position.copy(gph.position);
  rG.material.opacity = sm(T.host - 0.05, T.host + 0.1, t) * (1 - sm(T.s7 - 0.15, T.s7, t)) * pul;

  const { punch } = shoot(SH, t);
  for (const r of RINGS) r.quaternion.copy(camera.quaternion);
  gph.lookAt(camera.position);
  unclip();
  const spike = overlays(t);
  bloom.strength = 0.8 + 0.6 * punch * punch + spike;
});
