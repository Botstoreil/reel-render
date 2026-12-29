// NEVER LEAVE THE CURTAINS OPEN (Hidden Cam 62). Rental bedroom at night: a window in the back wall (night outside: a
// neighbour wall with a door, a fence, a driveway strip), curtains open; the bed on the right, a bedside lamp.
// s1 wide, red ring on the window on "curtains". s2 close on the window: three outdoor cams pop in on "door", "yard",
// "driveway" (violet, normal). s3 the middle cam turns to the window on "aimed", red sight line through the window to the
// bed on "bedroom"/"window", ring on "see". s4 lamp brightens on "lights", the window glows out, red line pulses on "sees".
// s5 curtains slide shut on "close" (line cut), violet scan sweeps the room on "check". s6 green phone on "host".
// s7-s8 calm wide, curtains shut, lamp on.
import { THREE, S, g, sm, flash, scene, camera, bloom, glow, box, VIOLET, RED, GREEN, WHITE, mSolid, beam, shoot, run } from "./kit.js";
import { title, cap, endCard, overlays } from "./extra.js";
import { room, solid, unclip } from "./parts.js";

room({ w: 10, d: 8, wallZ: -3 });
scene.fog.density = 0.016;
const mat = (hex, em = 0.25) => { const m = mSolid.clone(); m.color.set(hex).multiplyScalar(0.6); m.emissive.set(hex).multiplyScalar(em); return m; };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- timing (every word from words.json) ----------
const T = {
  curtains1: g("s1", "curtains"),
  s2: S.s2[0], common: g("s2", "common"), door: g("s2", "door"), yard: g("s2", "yard"), drive: g("s2", "driveway"),
  s3: S.s3[0], aimed: g("s3", "aimed"), bedroom: g("s3", "bedroom"), window3: g("s3", "window"), see: g("s3", "see"),
  s4: S.s4[0], night: g("s4", "night"), lights: g("s4", "lights"), outside: g("s4", "outside"), sees: g("s4", "sees"),
  s5: S.s5[0], close: g("s5", "close"), check: g("s5", "check"), roomW: g("s5", "room"),
  s6: S.s6[0], camera6: g("s6", "camera"), ask: g("s6", "ask"), host: g("s6", "host"),
  s7: S.s7[0], s8: S.s8[0],
};

// ---------- left wall + ceiling lamp ----------
scene.add(box(0.1, 3.2, 8, -2.65, 1.6, 1.0, mat(0x15123f, 0.1), false));
scene.add(box(0.5, 0.04, 0.5, 0.6, 3.15, -0.8, glow(0xfff0d8, 0.6), false));

// ---------- the window in the back wall ----------
const WX = -0.6, WY = 1.6, WW = 1.6, WH = 1.2, WZ = -2.95;
const nightM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0x0c1240), toneMapped: false });
const nightP = new THREE.Mesh(new THREE.PlaneGeometry(WW, WH), nightM); nightP.position.set(WX, WY, WZ); scene.add(nightP);
// outside: neighbour wall on the left with a door + porch light, a fence, a driveway strip
const outM = (hex) => new THREE.MeshBasicMaterial({ color: new THREE.Color(hex), toneMapped: false });
const outside = new THREE.Group(); scene.add(outside);
const plane = (w, h, x, y, hex, z = WZ + 0.003) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), outM(hex)); o.position.set(x, y, z); outside.add(o); return o; };
plane(0.62, 0.95, WX - 0.49, WY - 0.12, 0x1d1a55);            // neighbour wall
plane(0.2, 0.42, WX - 0.5, WY - 0.38, 0x3a2f80, WZ + 0.005);    // its door
plane(0.05, 0.05, WX - 0.33, WY - 0.12, 0xffd890, WZ + 0.006);  // porch light
plane(WW, 0.12, WX, WY - 0.5, 0x141048);                        // fence
plane(0.5, 0.06, WX + 0.42, WY - 0.57, 0x2a2668, WZ + 0.005);   // driveway strip
for (let i = 0; i < 7; i++) plane(0.03, 0.17, WX - 0.75 + i * 0.25, WY - 0.47, 0x221d66, WZ + 0.004); // fence posts
// window frame + cross bar
const frameM = mat(0xe8e4ff, 0.35);
scene.add(box(WW + 0.12, 0.06, 0.08, WX, WY + WH / 2 + 0.03, WZ + 0.03, frameM, false), box(WW + 0.12, 0.06, 0.08, WX, WY - WH / 2 - 0.03, WZ + 0.03, frameM, false));
scene.add(box(0.06, WH + 0.12, 0.08, WX - WW / 2 - 0.03, WY, WZ + 0.03, frameM, false), box(0.06, WH + 0.12, 0.08, WX + WW / 2 + 0.03, WY, WZ + 0.03, frameM, false));
scene.add(box(0.03, WH, 0.04, WX, WY, WZ + 0.02, frameM, false));
scene.add(box(WW + 0.4, 0.03, 0.03, WX, WY + WH / 2 + 0.15, WZ + 0.12, mat(0xd8b060, 0.4), false)); // curtain rod

// outdoor cameras (small, far away): door, yard, driveway
function cam() {
  const G = new THREE.Group();
  G.add(box(0.09, 0.05, 0.06, 0, 0, 0, mat(0xf0f0ff, 0.5), false));
  G.add(box(0.012, 0.05, 0.012, -0.03, 0.045, -0.01, mat(0xb0b0d0, 0.3), false));
  const lens = new THREE.Mesh(new THREE.SphereGeometry(0.016, 12, 8), glow(VIOLET, 1.5)); lens.position.set(0.05, 0, 0); G.add(lens);
  G.userData.lens = lens; scene.add(G); return G;
}
const P_C1 = V3(WX - 0.3, WY + 0.25, WZ + 0.02), P_C2 = V3(WX + 0.12, WY + 0.38, WZ + 0.02), P_C3 = V3(WX + 0.3, WY - 0.3, WZ + 0.02);
const c1 = cam(), c2 = cam(), c3 = cam();
c1.position.copy(P_C1); c2.position.copy(P_C2); c3.position.copy(P_C3);

// curtains: two panels, bunched at the sides when open, meet in the middle when shut
const curM = mat(0x8a74ff, 0.3);
const curL = box(WW / 2 + 0.12, WH + 0.35, 0.04, 0, 0, 0, curM, false), curR = box(WW / 2 + 0.12, WH + 0.35, 0.04, 0, 0, 0, curM, false);
scene.add(curL, curR);
const setCurtains = (k) => { // k 0 open, 1 shut
  const half = WW / 4 + 0.06;
  curL.position.set(WX - half - (1 - k) * 0.62, WY + 0.02, WZ + 0.1); curR.position.set(WX + half + (1 - k) * 0.62, WY + 0.02, WZ + 0.1);
  curL.scale.x = curR.scale.x = 0.35 + 0.65 * k;
};

// ---------- bed on the right, lamp on a nightstand ----------
const BED = V3(1.4, 0.45, -1.3);
const bed = new THREE.Group(); scene.add(bed);
bed.add(box(2.1, 0.3, 1.4, BED.x, 0.15, BED.z, mat(0x4a40c0)), box(2.0, 0.18, 1.32, BED.x, 0.39, BED.z, mat(0xe8e4ff, 0.12)));
bed.add(box(0.35, 0.12, 0.8, BED.x + 0.78, 0.53, BED.z, mat(0xffffff, 0.2), false), box(0.08, 0.95, 1.4, BED.x + 1.08, 0.48, BED.z, mat(0x2e2890)));
bed.add(box(1.1, 0.04, 1.34, BED.x - 0.35, 0.49, BED.z, mat(0x7d6cff, 0.25), false));
solid(bed);
const P_PILLOW = V3(BED.x - 0.1, 0.56, BED.z);
scene.add(box(0.45, 0.5, 0.4, BED.x + 1.45, 0.25, BED.z - 0.5, mat(0x5a48c8, 0.25)));
const shadeM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffe0a0), toneMapped: false });
const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 0.2, 20), shadeM); shade.position.set(BED.x + 1.45, 0.75, BED.z - 0.5); scene.add(shade);
scene.add(box(0.025, 0.2, 0.025, BED.x + 1.45, 0.58, BED.z - 0.5, mat(0xd8b060, 0.4), false));
const halo = new THREE.Mesh(new THREE.SphereGeometry(0.35, 20, 14), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffd890), toneMapped: false, transparent: true, opacity: 0, depthWrite: false }));
halo.position.copy(shade.position); scene.add(halo);
// window glow: the room light spilling onto the glass
const spillM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffd890), toneMapped: false, transparent: true, opacity: 0, depthWrite: false });
const spill = new THREE.Mesh(new THREE.PlaneGeometry(WW, WH), spillM); spill.position.set(WX, WY, WZ + 0.06); scene.add(spill);

// line, scan, phone
const lineIn = beam(RED, 3.0, 0.014);
const P_LINE_A = P_C2.clone().add(V3(0.05, 0, 0.02));
const scan = box(0.02, 2.6, 0.02, -2.2, 1.3, -0.6, glow(VIOLET, 1.2), false); scene.add(scan);
const scanF = box(0.02, 0.02, 3.6, -2.2, 0.02, -1.2, glow(VIOLET, 1.2), false); scene.add(scanF);
function bigPhone(hex) {
  const G = new THREE.Group(); G.add(box(0.12, 0.24, 0.018, 0, 0, 0, mat(0x1a1830, 0.1), false));
  const s = box(0.105, 0.21, 0.002, 0, 0, 0.01, glow(hex, 1.6), false); G.add(s); G.userData.screen = s; scene.add(G); return G;
}
const GPH = V3(0.25, 1.35, -1.3);
const gph = bigPhone(GREEN);

// rings (face the camera every frame)
const RINGS = [];
function ringOf(hex, r) {
  const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(2), toneMapped: false, transparent: true, opacity: 0, depthTest: false });
  const o = new THREE.Mesh(new THREE.TorusGeometry(r, 0.008, 8, 48), m); o.renderOrder = 21; scene.add(o); RINGS.push(o); return o;
}
const rWin = ringOf(RED, 0.95), rC1 = ringOf(VIOLET, 0.09), rC2 = ringOf(VIOLET, 0.09), rC3 = ringOf(VIOLET, 0.09), rSee = ringOf(RED, 0.11), rCur = ringOf(RED, 0.16), rG = ringOf(GREEN, 0.09);

// ---------- text ----------
title("NEVER LEAVE THE CURTAINS OPEN");
cap("s2", "common", "COMMON OUTSIDE", VIOLET);
cap("s2", "driveway", "DOOR. YARD. DRIVEWAY.", VIOLET, { boom: 0.3 });
cap("s3", "aimed", "AIMED AT YOUR WINDOW", RED);
cap("s3", "see", "IT CAN SEE IN", RED, { boom: 0.3 });
cap("s4", "lights", "LIGHTS ON", VIOLET);
cap("s4", "sees", "EASIER TO SEE IN", RED, { boom: 0.3 });
cap("s5", "close", "CLOSE THEM", GREEN);
cap("s5", "check", "THEN CHECK INSIDE", VIOLET, { boom: 0.3 });
cap("s6", "camera", "AIMED AT YOU?", RED);
cap("s6", "host", "ASK THE HOST", GREEN, { boom: 0.3 });
endCard([["LIGHTS ON?", 1], ["CURTAINS CLOSED.", 1]]);

// ---------- shots: [cx, cy, cz, lookx, looky, lookz, fov] ----------
const st = (a, b = a) => [[0, a], [3, b]];
const WIDE = [1.7, 2.0, 2.1, -0.1, 1.15, -2.4, 60];
const SH = [
  { at: 0, K: [[0, [1.2, 1.8, 1.3, -0.5, 1.4, -2.8, 56]], [2.4, [0.9, 1.75, 0.95, -0.55, 1.45, -2.9, 54]]] },
  // s2: close on the window, the outside fills the frame
  { at: T.s2, K: st([-0.45, 1.6, -0.6, -0.6, 1.58, -3.0, 52], [-0.5, 1.6, -0.8, -0.6, 1.58, -3.0, 50]) },
  // s3: from the bed foot: window on the left, bed on the right, the line between
  { at: T.s3, K: st([2.4, 1.85, 1.2, 0.3, 1.0, -2.2, 62], [2.3, 1.8, 1.05, 0.3, 1.0, -2.2, 60]) },
  // s4: wide room, lamp and window
  { at: T.s4, K: st([1.9, 1.9, 1.6, 0.2, 1.1, -2.4, 62], [1.8, 1.85, 1.4, 0.2, 1.1, -2.4, 60]) },
  // s5a: curtains shut
  { at: T.s5, K: st([-0.4, 1.6, -0.1, -0.6, 1.55, -3.0, 56], [-0.45, 1.6, -0.3, -0.6, 1.55, -3.0, 54]) },
  // s5b: check the room
  { at: T.check - 0.1, K: st([2.0, 2.0, 1.8, 0.0, 1.0, -1.8, 64], [1.9, 2.0, 1.65, 0.0, 1.0, -1.8, 62]) },
  // s6: green phone in front of the shut curtains
  { at: T.s6, K: st([1.0, 1.7, 0.6, -0.35, 1.4, -2.7, 56], [0.9, 1.68, 0.45, -0.35, 1.4, -2.7, 54]) },
  // s7-s8: calm wide
  { at: T.s7, calm: 1, K: [[0, WIDE], [5, [1.8, 2.05, 2.2, -0.1, 1.2, -2.4, 60]]] },
];

run("window-cam", (t) => {
  const pul = 0.8 + 0.2 * Math.sin(t * 8);

  // ---- curtains: open until "close" ----
  setCurtains(sm(T.close - 0.05, T.close + 0.5, t));

  // ---- s1: red ring on the open window ----
  rWin.position.set(WX, WY, WZ + 0.15);
  rWin.material.opacity = sm(T.curtains1 - 0.05, T.curtains1 + 0.15, t) * (1 - sm(T.s2 - 0.15, T.s2, t)) * pul;
  rWin.scale.setScalar(1 + 0.2 * flash(t, T.curtains1));

  // ---- s2: three outdoor cams pop in on door / yard / driveway ----
  const pops = [[c1, rC1, T.door, P_C1], [c2, rC2, T.yard, P_C2], [c3, rC3, T.drive, P_C3]];
  for (const [c, r, at, P] of pops) {
    const a = sm(at - 0.1, at + 0.12, t);
    c.visible = a > 0.01; c.scale.setScalar(Math.max(0.001, a * (1 + 0.4 * flash(t, at))));
    r.position.copy(P); r.position.z += 0.05;
    r.material.opacity = a * (1 - sm(T.s3 - 0.15, T.s3, t)) * pul;
  }
  // cams 1 + 3 face sideways (door, driveway); cam 2 turns from the yard to the window on "aimed"
  c1.rotation.y = 0.9; c3.rotation.y = -0.9 + Math.PI;
  const aim = sm(T.aimed - 0.1, T.aimed + 0.35, t);
  c2.rotation.y = (1 - aim) * 2.4 + aim * -Math.PI / 2;
  c2.userData.lens.material.color.set(aim > 0.5 ? RED : VIOLET).multiplyScalar(1.5 + 1.2 * flash(t, T.aimed));

  // ---- s3-s4: red sight line through the window to the bed; cut by the curtains ----
  const grow = sm(T.bedroom - 0.15, T.window3 + 0.2, t);
  const cut = sm(T.close + 0.1, T.close + 0.45, t);
  const lOn = grow * (1 - cut);
  const tip = P_LINE_A.clone().lerp(P_PILLOW, grow);
  lineIn.set(P_LINE_A, tip, lOn * (0.6 + 0.3 * Math.sin(t * 9) + 0.5 * flash(t, T.sees)));
  rSee.position.copy(P_C2); rSee.position.z += 0.05;
  rSee.material.opacity = sm(T.see - 0.05, T.see + 0.12, t) * (1 - sm(T.s5 - 0.15, T.s5, t)) * pul;
  rSee.scale.setScalar(1 + 0.5 * flash(t, T.see));

  // ---- s4: lamp on, window glows out ----
  const lit = sm(T.lights - 0.1, T.lights + 0.3, t);
  shadeM.color.set(0xffe0a0).multiplyScalar(0.5 + 1.6 * lit);
  halo.material.opacity = 0.35 * lit * (0.9 + 0.1 * Math.sin(t * 3));
  spillM.opacity = 0.22 * lit * (1 - cut) * (1 + 0.6 * flash(t, T.sees));
  nightM.color.set(0x0c1240).multiplyScalar(1 - 0.5 * sm(T.night - 0.1, T.night + 0.3, t));

  // ---- s5: violet scan sweeps the room on "check" ----
  const sc = sm(T.check - 0.05, T.roomW + 0.4, t);
  scan.visible = scanF.visible = t > T.check - 0.05 && t < T.s6 - 0.05;
  scan.position.x = scanF.position.x = -2.2 + 5.0 * sc;

  // ---- s6: red ring on the shut curtain where the cam is, on "camera" ----
  rCur.position.set(P_C2.x, P_C2.y, WZ + 0.16);
  rCur.material.opacity = sm(T.camera6 - 0.05, T.camera6 + 0.12, t) * (1 - sm(T.ask - 0.1, T.ask + 0.1, t)) * pul;
  rCur.scale.setScalar(1 + 0.5 * flash(t, T.camera6));

  // ---- s6: the guest's green phone ----
  const gA = sm(T.ask - 0.1, T.ask + 0.15, t) * (1 - sm(T.s7 - 0.15, T.s7, t));
  gph.visible = gA > 0.01; gph.scale.setScalar(Math.max(0.001, 0.8 * gA));
  gph.position.set(GPH.x, GPH.y + 0.03 * Math.sin(t * 2.5), GPH.z);
  gph.userData.screen.material.color.set(GREEN).multiplyScalar(0.45 + 0.35 * flash(t, T.host));
  rG.position.copy(gph.position);
  rG.material.opacity = sm(T.host - 0.05, T.host + 0.1, t) * (1 - sm(T.s7 - 0.15, T.s7, t)) * pul;

  const { punch } = shoot(SH, t);
  for (const r of RINGS) r.quaternion.copy(camera.quaternion);
  gph.lookAt(camera.position);
  unclip();
  const spike = overlays(t);
  bloom.strength = 0.8 + 0.6 * punch * punch + spike;
});
