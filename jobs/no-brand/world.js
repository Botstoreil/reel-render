// NEVER IGNORE A GADGET WITH NO BRAND (Hidden Cam 66). Rental room at night: a wall shelf with a branded speaker on the left
// (logo bar, model label, buttons) and a blank white cube on the right, plugged in by a cord running down to a socket.
// s1 medium on the shelf, red ring on the blank cube on "brand". s2 close on the speaker: logo / model label / button glow on
// their words. s3 close on the cube: rings on "blank", tags CHARGER? / CLOCK?. s4 the cube lifts on "pick" and turns its bottom
// to the camera on "turn"/"over": blank bottom, NO LABEL? NO BUTTONS?. s5 back down, front close: hole ring + red glint.
// s6 cord fades on "unplug", towel drops on "cover", green phone on "host". s7-s8 calm medium, cube covered.
import { THREE, S, g, sm, flash, scene, camera, bloom, glow, box, VIOLET, RED, GREEN, mSolid, shoot, run } from "./kit.js";
import { title, cap, endCard, overlays } from "./extra.js";
import { room, unclip } from "./parts.js";

room({ w: 10, d: 8, wallZ: -3 });
scene.fog.density = 0.016;
const mat = (hex, em = 0.25) => { const m = mSolid.clone(); m.color.set(hex).multiplyScalar(0.6); m.emissive.set(hex).multiplyScalar(em); return m; };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- timing (every word from words.json) ----------
const T = {
  brand1: g("s1", "brand"), ignore: g("s1", "ignore"),
  s2: S.s2[0], logo: g("s2", "logo"), model: g("s2", "model"), button: g("s2", "button"),
  s3: S.s3[0], blank: g("s3", "blank"), charger: g("s3", "charger"), clock: g("s3", "clock"),
  s4: S.s4[0], pick: g("s4", "pick"), turn: g("s4", "turn"), over: g("s4", "over"), label: g("s4", "label"), buttons: g("s4", "buttons"),
  s5: S.s5[0], front: g("s5", "front"), hole: g("s5", "hole"), glint: g("s5", "glint"),
  s6: S.s6[0], unplug: g("s6", "unplug"), cover: g("s6", "cover"), host: g("s6", "host"),
  s7: S.s7[0], s8: S.s8[0],
};

// ---------- ceiling lamp + a side wall so it reads as a room ----------
scene.add(box(0.1, 3.2, 8, -2.65, 1.6, 1.0, mat(0x15123f, 0.1), false));
scene.add(box(0.5, 0.04, 0.5, 0.6, 3.15, -1.2, glow(0xfff0d8, 0.6), false));

// ---------- the shelf ----------
const SH_Y = 1.15, SH_Z = -2.78;
scene.add(box(1.5, 0.05, 0.34, 1.05, SH_Y, SH_Z, mat(0xc89a60, 0.3)));
scene.add(box(0.04, 0.16, 0.2, 0.4, SH_Y - 0.1, SH_Z - 0.05, mat(0xa07840, 0.2), false), box(0.04, 0.16, 0.2, 1.7, SH_Y - 0.1, SH_Z - 0.05, mat(0xa07840, 0.2), false));

// ---------- branded speaker (left): grille, glowing logo bar, model label, 3 buttons on top ----------
const SPK = V3(0.68, SH_Y + 0.115, SH_Z + 0.02);
scene.add(box(0.34, 0.18, 0.14, SPK.x, SPK.y, SPK.z, mat(0x2a2660, 0.2)));
scene.add(box(0.3, 0.11, 0.004, SPK.x, SPK.y + 0.01, SPK.z + 0.071, mat(0x15123a, 0.1), false)); // grille
const logoM = glow(VIOLET, 1.2);
scene.add(box(0.12, 0.022, 0.004, SPK.x, SPK.y + 0.01, SPK.z + 0.075, logoM, false)); // logo bar
const labelM = glow(0xf4f2ff, 0.7);
scene.add(box(0.07, 0.016, 0.003, SPK.x + 0.1, SPK.y - 0.068, SPK.z + 0.073, labelM, false)); // model label
const btnM = glow(0xffb070, 0.6);
for (let i = 0; i < 3; i++) scene.add(box(0.032, 0.012, 0.032, SPK.x - 0.06 + i * 0.06, SPK.y + 0.096, SPK.z, btnM, false));

// ---------- the blank cube (right): group so it can lift and turn; tiny hole + glint on its front ----------
const P_BOX = V3(1.38, SH_Y + 0.085, SH_Z + 0.02);
const cube = new THREE.Group(); scene.add(cube); cube.position.copy(P_BOX);
cube.add(box(0.12, 0.12, 0.12, 0, 0, 0, mat(0xe8e6f4, 0.28)));
const hole = new THREE.Mesh(new THREE.CircleGeometry(0.006, 16), new THREE.MeshBasicMaterial({ color: 0x000000 }));
hole.position.set(0.025, 0.02, 0.0612); cube.add(hole);
const glintM = new THREE.MeshBasicMaterial({ color: new THREE.Color(RED), toneMapped: false, transparent: true, opacity: 0 });
const glintO = new THREE.Mesh(new THREE.SphereGeometry(0.004, 10, 8), glintM); glintO.position.set(0.025, 0.02, 0.063); cube.add(glintO);

// ---------- cord: from the back of the cube, over the shelf's back edge, down the wall to a socket ----------
const SOCK = V3(1.38, 0.55, -2.94);
scene.add(box(0.16, 0.22, 0.03, SOCK.x, SOCK.y, SOCK.z, mat(0x8a86b0, 0.08), false));
scene.add(box(0.1, 0.12, 0.08, SOCK.x, SOCK.y, SOCK.z + 0.05, mat(0x9a96c0, 0.1), false));
const cordM = mat(0xf4f2ff, 0.45); cordM.transparent = true;
const cord = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
  V3(P_BOX.x, P_BOX.y - 0.03, P_BOX.z - 0.06), V3(P_BOX.x, SH_Y + 0.035, -2.93), V3(P_BOX.x, SH_Y - 0.08, -2.94),
  V3(P_BOX.x + 0.02, 0.85, -2.94), V3(SOCK.x, SOCK.y + 0.05, -2.9),
], false, "centripetal"), 80, 0.009, 8, false), cordM);
scene.add(cord);

// ---------- towel, phone ----------
const towel = new THREE.Group(); scene.add(towel);
const towelM = mat(0xd8d2ff, 0.08);
towel.add(box(0.22, 0.01, 0.2, 0, 0.065, 0, towelM, false), box(0.22, 0.1, 0.01, 0, 0.015, 0.1, towelM, false));
function bigPhone(hex) {
  const G = new THREE.Group(); G.add(box(0.12, 0.24, 0.018, 0, 0, 0, mat(0x1a1830, 0.1), false));
  const s = box(0.105, 0.21, 0.002, 0, 0, 0.01, glow(hex, 1.6), false); G.add(s); G.userData.screen = s; scene.add(G); return G;
}
const GPH = V3(1.17, 1.42, -2.45);
const gph = bigPhone(GREEN);

// rings (face the camera every frame)
const RINGS = [];
function ringOf(hex, r, tube = 0.008) {
  const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(2), toneMapped: false, transparent: true, opacity: 0, depthTest: false });
  const o = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 8, 48), m); o.renderOrder = 21; scene.add(o); RINGS.push(o); return o;
}
const rCube1 = ringOf(RED, 0.13), rLogo = ringOf(VIOLET, 0.07, 0.004), rLabel = ringOf(VIOLET, 0.05, 0.003), rBtn = ringOf(VIOLET, 0.05, 0.003),
  rCube3 = ringOf(RED, 0.11, 0.005), rBottom = ringOf(RED, 0.072, 0.004), rHole = ringOf(RED, 0.016, 0.0015), rG = ringOf(GREEN, 0.075, 0.005);

// ---------- text ----------
title("NEVER IGNORE A GADGET WITH NO BRAND");
cap("s2", "logo", "LOGO", VIOLET);
cap("s2", "model", "MODEL NUMBER", VIOLET);
cap("s2", "button", "BUTTONS = REAL", VIOLET, { boom: 0.3 });
cap("s3", "blank", "A BLANK BOX", RED);
cap("s3", "charger", "A CHARGER?", RED);
cap("s3", "clock", "A CLOCK?", RED, { boom: 0.3 });
cap("s4", "turn", "TURN IT OVER", VIOLET);
cap("s4", "label", "NO LABEL?", RED);
cap("s4", "buttons", "NO BUTTONS?", RED, { boom: 0.3 });
cap("s5", "front", "CHECK THE FRONT", VIOLET);
cap("s5", "hole", "TINY HOLE? GLINT?", RED, { boom: 0.3 });
cap("s6", "unplug", "UNPLUG IT", GREEN);
cap("s6", "cover", "COVER IT", GREEN, { boom: 0.3 });
cap("s6", "host", "TELL THE HOST", GREEN);
endCard([["NO BRAND?", 1], ["LOOK CLOSER.", 1]]);

// ---------- shots: [cx, cy, cz, lookx, looky, lookz, fov] ----------
const st = (a, b = a) => [[0, a], [3, b]];
const MED = [1.05, 1.5, -0.55, 1.05, 1.2, -2.78, 54];
const SH = [
  { at: 0, K: [[0, [1.05, 1.52, -0.3, 1.05, 1.2, -2.78, 56]], [2.8, [1.05, 1.5, -0.6, 1.05, 1.2, -2.78, 54]]] },
  // s2: the branded speaker, straight on
  { at: T.s2, K: st([0.68, 1.36, -1.7, 0.68, 1.26, -2.78, 50], [0.68, 1.35, -1.85, 0.68, 1.26, -2.78, 48]) },
  // s3: the blank cube
  { at: T.s3, K: st([1.38, 1.34, -1.95, 1.38, 1.23, -2.78, 48], [1.38, 1.33, -2.05, 1.38, 1.23, -2.78, 46]) },
  // s4: close, the cube lifts and turns
  { at: T.s4, K: st([1.38, 1.4, -2.05, 1.38, 1.32, -2.78, 48], [1.38, 1.4, -2.1, 1.38, 1.32, -2.78, 46]) },
  // s5: back down, front close, pushing in on "hole"
  { at: T.s5, K: [[0, [1.38, 1.3, -2.1, 1.38, 1.24, -2.78, 46]], [T.hole - T.s5, [1.4, 1.27, -2.4, 1.4, 1.255, -2.78, 42]], [6, [1.4, 1.265, -2.45, 1.4, 1.255, -2.78, 42]]] },
  // s6: pull back for the cord, the towel and the phone
  { at: T.s6, K: st([1.25, 1.45, -1.55, 1.25, 1.28, -2.78, 52], [1.25, 1.45, -1.6, 1.25, 1.28, -2.78, 52]) },
  // s7-s8: calm medium
  { at: T.s7, calm: 1, K: [[0, MED], [5, [1.05, 1.55, -0.3, 1.05, 1.2, -2.78, 56]]] },
];

run("no-brand", (t) => {
  const pul = 0.8 + 0.2 * Math.sin(t * 8);
  const on = (a, b) => sm(a - 0.05, a + 0.12, t) * (1 - sm(b - 0.15, b, t)) * pul;

  // ---- s1: ring on the blank cube on "brand" ----
  rCube1.position.set(P_BOX.x, P_BOX.y, P_BOX.z + 0.1);
  rCube1.material.opacity = on(T.brand1, T.s2);
  rCube1.scale.setScalar(1 + 0.3 * flash(t, T.brand1) + 0.3 * flash(t, T.ignore));

  // ---- s2: speaker parts glow on their words ----
  logoM.color.set(VIOLET).multiplyScalar(1.2 + 1.6 * flash(t, T.logo));
  labelM.color.set(0xf4f2ff).multiplyScalar(0.7 + 1.2 * flash(t, T.model));
  btnM.color.set(0xffb070).multiplyScalar(0.6 + 1.4 * flash(t, T.button));
  rLogo.position.set(SPK.x, SPK.y + 0.01, SPK.z + 0.09); rLogo.material.opacity = on(T.logo, T.s3); rLogo.scale.setScalar(1 + 0.3 * flash(t, T.logo));
  rLabel.position.set(SPK.x + 0.1, SPK.y - 0.068, SPK.z + 0.09); rLabel.material.opacity = on(T.model, T.s3); rLabel.scale.setScalar(1 + 0.3 * flash(t, T.model));
  rBtn.position.set(SPK.x, SPK.y + 0.1, SPK.z + 0.06); rBtn.material.opacity = on(T.button, T.s3); rBtn.scale.setScalar(1 + 0.3 * flash(t, T.button));

  // ---- s3: ring on the blank cube ----
  rCube3.position.set(P_BOX.x, P_BOX.y, P_BOX.z + 0.09);
  rCube3.material.opacity = on(T.blank, T.s4);
  rCube3.scale.setScalar(1 + 0.25 * (flash(t, T.blank) + flash(t, T.charger) + flash(t, T.clock)));

  // ---- s4: lift on "pick", bottom turns to the camera on "turn"/"over", back down before s5 ----
  const lift = sm(T.pick - 0.1, T.pick + 0.3, t) * (1 - sm(T.s5 - 0.5, T.s5 - 0.05, t));
  const turnK = sm(T.turn - 0.05, T.over + 0.2, t) * (1 - sm(T.s5 - 0.5, T.s5 - 0.05, t));
  cube.position.set(P_BOX.x, P_BOX.y + 0.13 * lift, P_BOX.z + 0.12 * lift);
  cube.rotation.x = -Math.PI / 2 * turnK;
  rBottom.position.set(cube.position.x, cube.position.y, cube.position.z + 0.08);
  rBottom.material.opacity = on(T.label, T.s5 - 0.4);
  rBottom.scale.setScalar(1 + 0.3 * (flash(t, T.label) + flash(t, T.buttons)));
  // cord hides while it is lifted, comes back, then fades for good on "unplug"
  cordM.opacity = (1 - lift) * (1 - sm(T.unplug - 0.05, T.unplug + 0.3, t));
  cord.visible = cordM.opacity > 0.02;

  // ---- s5: hole ring, red glint ----
  rHole.position.set(P_BOX.x + 0.025, P_BOX.y + 0.02, P_BOX.z + 0.075);
  rHole.material.opacity = on(T.hole, T.s6);
  rHole.scale.setScalar(1 + 0.4 * flash(t, T.hole));
  glintM.opacity = sm(T.glint - 0.1, T.glint + 0.05, t) * (1 - sm(T.cover - 0.1, T.cover + 0.1, t)) * (0.6 + 0.4 * Math.sin(t * 14));
  glintO.scale.setScalar(1 + 1.2 * flash(t, T.glint));

  // ---- s6: towel drops on "cover", green phone on "host" ----
  const drop = sm(T.cover - 0.05, T.cover + 0.35, t);
  towel.visible = drop > 0.01;
  towel.position.set(P_BOX.x, P_BOX.y + 0.22 * (1 - drop), P_BOX.z);
  const gA = sm(T.host - 0.35, T.host - 0.05, t) * (1 - sm(T.s7 - 0.15, T.s7, t));
  gph.visible = gA > 0.15; gph.scale.setScalar(Math.max(0.001, 0.8 * gA));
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
