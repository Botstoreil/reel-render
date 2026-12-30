// NEVER SKIP THE AC UNIT (Hidden Cam 67). Rental bedroom: bed with its headboard against the back wall, a wall AC unit high
// above it (front = +z, toward the room), its cord down to a socket on the right. A tiny dark hole next to its display.
// s1 red ring on the AC on "AC". s2 red height line floor -> AC on "high", display + cord pulse on "powered", red sight line
// lens -> bed on "faces"/"bed". s3 red view fan from the lens to the whole room on "view", violet ring on "up". s4 lights off
// on "off", green zone at the foot of the bed on "back". s5 a phone flashlight from the foot of the bed sweeps across the front
// left to right. s6 close: the hole glints on "glint", green phone takes a photo on "photo", green ring on "host". s7-s8 calm wide.
import { THREE, S, g, sm, flash, scene, camera, bloom, glow, box, VIOLET, RED, GREEN, WHITE, mSolid, beam, shoot, run } from "./kit.js";
import { title, cap, endCard, overlays } from "./extra.js";
import { room, solid, unclip } from "./parts.js";

room({ w: 10, d: 8, wallZ: -3 });
scene.fog.density = 0.016;
const mat = (hex, em = 0.25) => { const m = mSolid.clone(); m.color.set(hex).multiplyScalar(0.6); m.emissive.set(hex).multiplyScalar(em); return m; };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- timing (every word from words.json) ----------
const T = {
  ac1: g("s1", "AC"),
  s2: S.s2[0], high: g("s2", "high"), powered: g("s2", "powered"), faces: g("s2", "faces"), bed: g("s2", "bed"),
  s3: S.s3[0], view: g("s3", "view"), room: g("s3", "room"), nobody: g("s3", "nobody"), up: g("s3", "up"),
  s4: S.s4[0], off: g("s4", "off"), stand: g("s4", "stand"), back: g("s4", "back"),
  s5: S.s5[0], sweep: g("s5", "sweep"), flashlight: g("s5", "flashlight"), across: g("s5", "across"), front: g("s5", "front"),
  s6: S.s6[0], glint: g("s6", "glint"), take: g("s6", "Take"), photo: g("s6", "photo"), tell: g("s6", "tell"), host: g("s6", "host"),
  s7: S.s7[0], s8: S.s8[0],
};

// ---------- left wall + ceiling lamp ----------
scene.add(box(0.1, 3.2, 8, -2.65, 1.6, 1.0, mat(0x15123f, 0.1), false));
const lampM = glow(0xfff0d8, 0.8);
scene.add(box(0.5, 0.04, 0.5, 1.2, 3.15, 0.2, lampM, false));

// ---------- bed, headboard on the back wall ----------
const BED = V3(0, 0.45, -1.95);
const bed = new THREE.Group(); scene.add(bed);
bed.add(box(1.6, 0.3, 2.0, BED.x, 0.15, BED.z, mat(0x4a40c0)), box(1.52, 0.18, 1.92, BED.x, 0.39, BED.z, mat(0xe8e4ff, 0.12)));
bed.add(box(1.6, 1.0, 0.08, BED.x, 0.5, -2.92, mat(0x2e2890)));                          // headboard
bed.add(box(0.55, 0.12, 0.32, BED.x - 0.38, 0.53, -2.68, mat(0xffffff, 0.2), false));     // pillows
bed.add(box(0.55, 0.12, 0.32, BED.x + 0.38, 0.53, -2.68, mat(0xffffff, 0.2), false));
bed.add(box(1.54, 0.04, 1.2, BED.x, 0.49, -1.45, mat(0x7d6cff, 0.25), false));          // blanket
solid(bed);
const P_PILLOW = V3(0, 0.6, -2.6), P_MIDBED = V3(0, 0.55, -1.6);
// night stand on the right
scene.add(box(0.45, 0.5, 0.4, 1.15, 0.25, -2.7, mat(0x5a4ce0, 0.28)));

// ---------- the AC unit (front = +z) ----------
const AC = V3(0, 2.5, -2.86);
const ac = new THREE.Group(); ac.position.copy(AC); scene.add(ac);
const shellM = mat(0xe8e4ff, 0.32);
ac.add(box(1.1, 0.3, 0.24, 0, 0, 0, shellM));                                             // body
ac.add(box(1.0, 0.03, 0.02, 0, -0.12, 0.125, mat(0x2a2660, 0.15), false));              // louver slit
ac.add(box(0.98, 0.012, 0.012, 0, 0.1, 0.125, mat(0xc8c4f0, 0.3), false));              // top line
const dispM = glow(0x6ad0ff, 1.3);
const disp = box(0.12, 0.045, 0.005, 0.32, 0.02, 0.123, mat(0x14122e, 0.05), false); ac.add(disp); // display window
const digits = box(0.07, 0.025, 0.004, 0.32, 0.02, 0.127, dispM, false); ac.add(digits);
const LENS_L = V3(0.42, 0.02, 0.124);
const lens = new THREE.Mesh(new THREE.SphereGeometry(0.009, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(0x05050f), toneMapped: false }));
lens.position.copy(LENS_L); ac.add(lens);
const glint = new THREE.Mesh(new THREE.SphereGeometry(0.0075, 12, 8), glow(WHITE, 2.2)); glint.position.copy(LENS_L); glint.position.z += 0.005; ac.add(glint);
const LW = ac.localToWorld(LENS_L.clone());
const P_AC = AC.clone();

// socket on the back wall to the right + cord
const SOCK = V3(0.95, 2.05, -2.94);
scene.add(box(0.14, 0.18, 0.02, SOCK.x, SOCK.y, SOCK.z + 0.01, mat(0xe8e4ff, 0.3), false));
scene.add(box(0.07, 0.07, 0.05, SOCK.x, SOCK.y, SOCK.z + 0.04, mat(0xe8e4ff, 0.35), false));
const P_ACR = V3(AC.x + 0.52, AC.y - 0.1, AC.z - 0.02), P_PLUG = V3(SOCK.x, SOCK.y + 0.02, SOCK.z + 0.06);
const cord = box(0.012, 0.012, 1, 0, 0, 0, mat(0x111122, 0.1), false); scene.add(cord);
cord.position.copy(P_ACR).add(P_PLUG).multiplyScalar(0.5); cord.scale.set(1, 1, P_ACR.distanceTo(P_PLUG)); cord.lookAt(P_PLUG);
const cordRed = beam(RED, 2.2, 0.02);

// lines, zone, flashlight, phone
const height = beam(RED, 2.4, 0.016);
const P_FLOOR = V3(-0.75, 0.02, -2.75), P_UNDER = V3(-0.75, AC.y - 0.16, -2.75);
const sight = beam(RED, 3.0, 0.014);
const FAN = [V3(-1.6, 0.4, 0.6), V3(1.6, 0.4, 0.6), V3(0, 0.3, 1.2), V3(-2.4, 1.0, -0.6), V3(2.4, 1.0, -0.6)].map((p) => [p, beam(RED, 1.6, 0.01)]);
const zoneM = new THREE.MeshBasicMaterial({ color: new THREE.Color(GREEN).multiplyScalar(1.2), toneMapped: false, transparent: true, opacity: 0, depthWrite: false });
const zone = new THREE.Mesh(new THREE.CircleGeometry(0.5, 40), zoneM); zone.rotation.x = -Math.PI / 2; zone.position.set(0, 0.015, 0.0); scene.add(zone);
const FL = V3(0.25, 1.3, -0.1);
const flDot = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 6), glow(WHITE, 3)); flDot.position.copy(FL); scene.add(flDot);
const flCore = beam(0xfff4dc, 1.0, 0.015), flWide = beam(0xfff4dc, 0.25, 0.07);
function bigPhone(hex) {
  const G = new THREE.Group(); G.add(box(0.12, 0.24, 0.018, 0, 0, 0, mat(0x1a1830, 0.1), false));
  const s = box(0.105, 0.21, 0.002, 0, 0, 0.01, glow(hex, 1.6), false); G.add(s); G.userData.screen = s; scene.add(G); return G;
}
const GPH = V3(0.47, 1.9, -1.55);
const gph = bigPhone(GREEN);

// rings (face the camera every frame)
const RINGS = [];
function ringOf(hex, r) {
  const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(2), toneMapped: false, transparent: true, opacity: 0, depthTest: false });
  const o = new THREE.Mesh(new THREE.TorusGeometry(r, 0.006, 8, 40), m); o.renderOrder = 21; scene.add(o); RINGS.push(o); return o;
}
const rAC = ringOf(RED, 0.62), rUp = ringOf(VIOLET, 0.62), rHole = ringOf(RED, 0.04), rG = ringOf(GREEN, 0.15);

// all scene lights, dimmed on "off"
const LIGHTS = []; scene.traverse((o) => { if (o.isLight) LIGHTS.push([o, o.intensity]); });

// ---------- text ----------
title("NEVER SKIP THE AC UNIT");
cap("s2", "high", "HIGH ON THE WALL", RED);
cap("s2", "bed", "FACING THE BED", RED, { boom: 0.3 });
cap("s3", "view", "CLEAR VIEW", RED, { boom: 0.3 });
cap("s3", "nobody", "NOBODY LOOKS UP", RED);
cap("s4", "off", "LIGHTS OFF", GREEN);
cap("s4", "back", "STAND BACK", GREEN, { boom: 0.3 });
cap("s5", "sweep", "FLASHLIGHT SWEEP", VIOLET);
cap("s5", "front", "ACROSS THE FRONT", VIOLET, { boom: 0.3 });
cap("s6", "glint", "STEADY GLINT?", RED, { boom: 0.3 });
cap("s6", "photo", "TAKE A PHOTO", GREEN);
cap("s6", "host", "TELL THE HOST", GREEN, { boom: 0.3 });
endCard([["LOOK UP.", 1], ["CHECK THE AC.", 1]]);

// ---------- shots: [cx, cy, cz, lookx, looky, lookz, fov] ----------
const st = (a, b = a) => [[0, a], [3, b]];
const WIDE = [1.9, 2.0, 1.9, 0, 1.45, -2.0, 58];
const SH = [
  // s1: looking up at the AC over the bed
  { at: 0, K: [[0, [0.55, 1.65, 0.3, 0.05, 2.35, -2.85, 52]], [2.6, [0.45, 1.7, 0.0, 0.05, 2.38, -2.85, 49]]] },
  // s2: wide, bed + AC, the height line on the left
  { at: T.s2, K: st([1.8, 1.9, 1.5, 0, 1.5, -2.2, 60], [1.65, 1.85, 1.3, 0, 1.5, -2.2, 58]) },
  // s3: from the AC's side, the view fan into the room
  { at: T.s3, K: st([-0.35, 2.8, -2.4, 0.2, 0.9, 0.2, 68], [-0.3, 2.78, -2.3, 0.2, 0.9, 0.2, 66]) },
  // s3b: from the foot of the bed, looking up (nobody looks up)
  { at: T.nobody - 0.1, K: st([0.3, 1.3, 0.6, 0, 2.2, -2.6, 58], [0.25, 1.25, 0.45, 0, 2.25, -2.6, 56]) },
  // s4: wide, dimming, the green zone at the foot of the bed
  { at: T.s4, K: st([1.5, 1.55, 2.1, 0, 1.75, -2.0, 62], [1.4, 1.55, 1.95, 0, 1.75, -2.0, 60]) },
  // s5: from behind the flashlight, looking up at the AC
  { at: T.s5, K: st([0.45, 1.45, 0.35, 0.1, 2.45, -2.85, 48], [0.4, 1.47, 0.2, 0.1, 2.45, -2.85, 46]) },
  // s6a: close on the front, the glint
  { at: T.s6, K: st([0.2, 2.42, -2.0, 0.36, 2.5, -2.85, 40], [0.22, 2.43, -2.07, 0.37, 2.5, -2.85, 38]) },
  // s6b: the phone takes a photo
  { at: T.take - 0.1, K: st([0.6, 1.95, -0.7, 0.1, 2.25, -2.6, 54], [0.55, 1.95, -0.85, 0.1, 2.25, -2.6, 52]) },
  // s7-s8: calm wide
  { at: T.s7, calm: 1, K: [[0, WIDE], [5, [2.0, 2.05, 2.05, 0, 1.5, -2.0, 58]]] },
];

const tmp = V3(0, 0, 0);
run("ac-unit", (t) => {
  const pul = 0.8 + 0.2 * Math.sin(t * 8);

  // ---- s1: red ring on the AC ----
  rAC.position.copy(P_AC);
  rAC.material.opacity = sm(T.ac1 - 0.05, T.ac1 + 0.15, t) * (1 - sm(T.s2 - 0.15, T.s2, t)) * pul;
  rAC.scale.set(1 + 0.15 * flash(t, T.ac1 + 0.2), 0.42 * (1 + 0.15 * flash(t, T.ac1 + 0.2)), 1);

  // ---- s2: height line, powered pulse, sight line to the bed ----
  const hg = sm(T.high - 0.05, T.high + 0.35, t);
  const hOff = 1 - sm(T.s3 - 0.15, T.s3, t);
  height.set(P_FLOOR, P_FLOOR.clone().lerp(P_UNDER, hg), hg * hOff * (0.7 + 0.3 * Math.sin(t * 9)));
  const pw = sm(T.powered - 0.05, T.powered + 0.12, t) * hOff;
  cordRed.set(P_ACR, P_PLUG, pw * (0.6 + 0.4 * Math.sin(t * 10) + 0.6 * flash(t, T.powered)));
  dispM.color.set(0x6ad0ff).multiplyScalar(1.3 + 1.2 * pw * Math.abs(Math.sin(t * 6)));
  const grow = sm(T.faces - 0.1, T.bed + 0.15, t);
  const lineOn = grow * (1 - sm(T.s3 + 0.1, T.s3 + 0.3, t));
  sight.set(LW, LW.clone().lerp(P_PILLOW, grow), lineOn * (0.6 + 0.3 * Math.sin(t * 9) + 0.5 * flash(t, T.bed)));

  // ---- s3: view fan into the room on "view"; violet ring on the AC on "up" ----
  const fan = sm(T.view - 0.1, T.room, t) * (1 - sm(T.nobody - 0.15, T.nobody + 0.05, t));
  FAN.forEach(([p, b], i) => { const k = sm(T.view - 0.1 + i * 0.08, T.room + i * 0.08, t); b.set(LW, LW.clone().lerp(p, k), fan * (0.5 + 0.2 * Math.sin(t * 7 + i))); });
  rUp.position.copy(P_AC);
  const upA = sm(T.up - 0.1, T.up + 0.1, t) * (1 - sm(T.s4 - 0.15, T.s4, t));
  rUp.material.opacity = upA * pul;
  rUp.scale.set(1 + 0.2 * flash(t, T.up), 0.42 * (1 + 0.2 * flash(t, T.up)), 1);

  // ---- s4: lights off on "off" (back on for s7), green zone at the foot of the bed on "back" ----
  const dark = sm(T.off - 0.1, T.off + 0.15, t) * (1 - sm(T.take, T.s7 - 0.1, t));
  for (const [l, i0] of LIGHTS) l.intensity = i0 * (1 - 0.72 * dark);
  lampM.color.set(0xfff0d8).multiplyScalar(0.8 * (1 - 0.9 * dark));
  zoneM.opacity = 0.35 * sm(T.stand - 0.1, T.back + 0.1, t) * (1 - sm(T.s5 + 0.2, T.s5 + 0.5, t)) * (0.85 + 0.15 * Math.sin(t * 6));

  // ---- s5: flashlight sweep left -> right across the front, ends on the lens ----
  const flOn = sm(T.sweep - 0.1, T.sweep + 0.1, t) * (1 - sm(T.s6 - 0.25, T.s6 - 0.05, t));
  const u = sm(T.flashlight, T.front + 0.1, t);
  tmp.set(AC.x - 0.5 + (LW.x - (AC.x - 0.5)) * u, AC.y + 0.02 * Math.sin(t * 4) * (1 - u), AC.z + 0.13);
  flDot.visible = false;
  flCore.set(FL, tmp, flOn * 0.7); flWide.set(FL, tmp, flOn * 0.22);

  // ---- the glint: on when the beam reaches it, flares on "glint", stays through the photo ----
  const gl = sm(T.across, T.front, t) * (1 - sm(T.s7 - 0.3, T.s7, t));
  glint.visible = gl > 0.01;
  glint.scale.setScalar(Math.max(0.001, gl * (0.55 + 0.35 * Math.abs(Math.sin(t * 11)) + 0.9 * flash(t, T.glint))));
  rHole.position.copy(LW);
  rHole.material.opacity = sm(T.glint - 0.05, T.glint + 0.12, t) * (1 - sm(T.take - 0.2, T.take, t)) * pul;
  rHole.scale.setScalar(1 + 0.5 * flash(t, T.glint));

  // ---- s6: the guest's green phone takes a photo, ring on "host" ----
  const gA = sm(T.take - 0.1, T.take + 0.15, t) * (1 - sm(T.s7 - 0.15, T.s7, t));
  gph.visible = gA > 0.01; gph.scale.setScalar(Math.max(0.001, 0.7 * gA));
  gph.position.set(GPH.x, GPH.y + 0.02 * Math.sin(t * 2.5), GPH.z);
  gph.userData.screen.material.color.set(GREEN).multiplyScalar(0.45 + 1.2 * flash(t, T.photo) + 0.35 * flash(t, T.host));
  rG.position.copy(gph.position);
  rG.material.opacity = sm(T.host - 0.05, T.host + 0.1, t) * (1 - sm(T.s7 - 0.15, T.s7, t)) * pul;

  const { punch } = shoot(SH, t);
  for (const r of RINGS) r.quaternion.copy(camera.quaternion);
  gph.lookAt(camera.position);
  unclip();
  const spike = overlays(t);
  bloom.strength = 0.8 + 0.6 * punch * punch + spike;
});
