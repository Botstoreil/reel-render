// NEVER SKIP THE COFFEE MAKER (Hidden Cam 63). Rental bedroom: a dresser against the back wall on the left with a drip coffee
// maker on it, turned toward the bed on the right, plugged into a socket above the dresser; a small alarm clock next to it.
// s1 red ring on the maker on "coffee". s2 the dresser top glows on "dresser", the cord to the socket pulses red on "plugged",
// a red sight line from the maker's front to the pillow on "facing"/"bed". s3 violet rings on the maker + the clock on "gadgets",
// the maker's head goes see-through on "hide" and a tiny camera shows inside, ring on "camera". s4 close on the front: a violet
// scan bar on "front", red ring on the tiny hole on "hole". s5 lights off on "off", phone flashlight sweeps the dresser and lands
// on the front on "flashlight". s6 the lens glints on "glint", the maker turns to the wall on "turn" (line gone), green phone on
// "host". s7-s8 calm wide, maker facing the wall.
import { THREE, S, g, sm, flash, scene, camera, bloom, glow, box, VIOLET, RED, GREEN, WHITE, mSolid, beam, shoot, run } from "./kit.js";
import { title, cap, endCard, overlays } from "./extra.js";
import { room, solid, unclip } from "./parts.js";

room({ w: 10, d: 8, wallZ: -3 });
scene.fog.density = 0.016;
const mat = (hex, em = 0.25) => { const m = mSolid.clone(); m.color.set(hex).multiplyScalar(0.6); m.emissive.set(hex).multiplyScalar(em); return m; };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- timing (every word from words.json) ----------
const T = {
  coffee1: g("s1", "coffee"),
  s2: S.s2[0], dresser: g("s2", "dresser"), plugged: g("s2", "plugged"), facing: g("s2", "facing"), bed: g("s2", "bed"),
  s3: S.s3[0], gadgets: g("s3", "gadgets"), hide: g("s3", "hide"), camera3: g("s3", "camera"),
  s4: S.s4[0], front: g("s4", "front"), hole: g("s4", "hole"), belong: g("s4", "belong"),
  s5: S.s5[0], off: g("s5", "off"), sweep: g("s5", "sweep"), flashlight: g("s5", "flashlight"),
  s6: S.s6[0], glint: g("s6", "glint"), turn: g("s6", "turn"), wall: g("s6", "wall"), tell: g("s6", "tell"), host: g("s6", "host"),
  s7: S.s7[0], s8: S.s8[0],
};

// ---------- left wall + ceiling lamp ----------
scene.add(box(0.1, 3.2, 8, -2.65, 1.6, 1.0, mat(0x15123f, 0.1), false));
const lampM = glow(0xfff0d8, 0.8);
scene.add(box(0.5, 0.04, 0.5, 0.3, 3.15, -0.9, lampM, false));

// ---------- dresser against the back wall ----------
const DR = V3(-0.9, 0, -2.65);
const dresser = box(1.5, 0.8, 0.55, DR.x, 0.4, DR.z, mat(0x5a4ce0, 0.28)); scene.add(dresser); solid(dresser);
scene.add(box(0.6, 0.02, 0.01, DR.x - 0.36, 0.55, DR.z + 0.28, mat(0xd8b060, 0.4), false), box(0.6, 0.02, 0.01, DR.x + 0.36, 0.55, DR.z + 0.28, mat(0xd8b060, 0.4), false));
const topGlow = box(1.5, 0.012, 0.55, DR.x, 0.807, DR.z, new THREE.MeshBasicMaterial({ color: new THREE.Color(RED).multiplyScalar(1.4), toneMapped: false, transparent: true, opacity: 0, depthWrite: false }), false);
scene.add(topGlow);

// alarm clock on the dresser (left)
const CLK = V3(DR.x - 0.5, 0.88, DR.z + 0.05);
scene.add(box(0.2, 0.15, 0.08, CLK.x, CLK.y - 0.005, CLK.z, mat(0x2a2660, 0.2), false));
scene.add(box(0.15, 0.07, 0.005, CLK.x, CLK.y, CLK.z + 0.042, glow(0xff5060, 1.2), false));

// ---------- the coffee maker (front = local +z), turned toward the bed ----------
const CM = V3(DR.x + 0.15, 0.8, DR.z + 0.02);
const ROT0 = 0.85, ROT1 = Math.PI;
const maker = new THREE.Group(); maker.position.copy(CM); maker.rotation.y = ROT0; scene.add(maker);
const shellM = mat(0x23203f, 0.18), trimM = mat(0xe8e4ff, 0.3);
maker.add(box(0.36, 0.05, 0.32, 0, 0.025, 0.02, shellM, false));        // base
maker.add(box(0.36, 0.52, 0.13, 0, 0.29, -0.09, shellM, false));        // tower
const headM = mat(0x23203f, 0.18); headM.transparent = true;
const head = box(0.36, 0.11, 0.3, 0, 0.5, 0.02, headM, false); maker.add(head); // head (overhang)
maker.add(box(0.37, 0.015, 0.31, 0, 0.443, 0.02, trimM, false));        // trim under the head
// glass carafe with coffee
const glassM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0x9fb0ff), toneMapped: false, transparent: true, opacity: 0.35, depthWrite: false });
const carafe = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.2, 24), glassM); carafe.position.set(0, 0.155, 0.06); maker.add(carafe);
const brew = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.098, 0.1, 24), mat(0x4a2a18, 0.25)); brew.position.set(0, 0.105, 0.06); maker.add(brew);
maker.add(box(0.03, 0.12, 0.03, 0.12, 0.17, 0.08, trimM, false));       // carafe handle
// power LED (orange) on the base front
maker.add(box(0.02, 0.012, 0.005, -0.12, 0.028, 0.18, glow(0xffa040, 2.2), false));
// tiny dark hole on the head front + its glint
const LENS_L = V3(0.11, 0.5, 0.172);
const lens = new THREE.Mesh(new THREE.SphereGeometry(0.008, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(0x08081a), toneMapped: false }));
lens.position.copy(LENS_L); maker.add(lens);
const glint = new THREE.Mesh(new THREE.SphereGeometry(0.016, 12, 8), glow(WHITE, 3)); glint.position.copy(LENS_L); glint.position.z += 0.004; maker.add(glint);
// the hidden camera inside the head (shows when the head goes see-through)
const inCam = new THREE.Group(); inCam.position.set(0.11, 0.5, 0.12); maker.add(inCam);
inCam.add(box(0.06, 0.045, 0.06, 0, 0, -0.01, glow(RED, 0.9), false));
const inLens = new THREE.Mesh(new THREE.SphereGeometry(0.016, 12, 8), glow(RED, 2.2)); inLens.position.set(0, 0, 0.025); inCam.add(inLens);
const lensW = () => maker.localToWorld(LENS_L.clone());

// socket on the back wall above the dresser + cord
const SOCK = V3(DR.x + 0.45, 1.0, -2.94);
scene.add(box(0.14, 0.18, 0.02, SOCK.x, SOCK.y, SOCK.z + 0.01, mat(0xe8e4ff, 0.3), false));
scene.add(box(0.07, 0.07, 0.05, SOCK.x, SOCK.y, SOCK.z + 0.04, mat(0xe8e4ff, 0.35), false));
const cordM = box(0.012, 0.012, 1, 0, 0, 0, mat(0x111122, 0.1), false); scene.add(cordM);
const cordRed = beam(RED, 2.2, 0.02);
const P_PLUG = V3(SOCK.x, SOCK.y - 0.02, SOCK.z + 0.06);

// ---------- bed on the right ----------
const BED = V3(1.4, 0.45, -0.9);
const bed = new THREE.Group(); scene.add(bed);
bed.add(box(2.1, 0.3, 1.4, BED.x, 0.15, BED.z, mat(0x4a40c0)), box(2.0, 0.18, 1.32, BED.x, 0.39, BED.z, mat(0xe8e4ff, 0.12)));
bed.add(box(0.35, 0.12, 0.8, BED.x + 0.78, 0.53, BED.z, mat(0xffffff, 0.2), false), box(0.08, 0.95, 1.4, BED.x + 1.08, 0.48, BED.z, mat(0x2e2890)));
bed.add(box(1.1, 0.04, 1.34, BED.x - 0.35, 0.49, BED.z, mat(0x7d6cff, 0.25), false));
solid(bed);
const P_PILLOW = V3(BED.x + 0.75, 0.62, BED.z);

// sight line, scan bar, flashlight, guest phone
const sight = beam(RED, 3.0, 0.014);
const scan = box(0.012, 0.16, 0.012, 0, 0, 0, glow(VIOLET, 2.2), false); scene.add(scan);
const FL = V3(-0.05, 1.25, -1.55);
const flPhone = box(0.08, 0.15, 0.012, FL.x, FL.y, FL.z, mat(0x1a1830, 0.1), false); scene.add(flPhone);
const flDot = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 6), glow(WHITE, 3)); scene.add(flDot);
const flCore = beam(0xfff4dc, 1.0, 0.015), flWide = beam(0xfff4dc, 0.25, 0.07);
function bigPhone(hex) {
  const G = new THREE.Group(); G.add(box(0.12, 0.24, 0.018, 0, 0, 0, mat(0x1a1830, 0.1), false));
  const s = box(0.105, 0.21, 0.002, 0, 0, 0.01, glow(hex, 1.6), false); G.add(s); G.userData.screen = s; scene.add(G); return G;
}
const GPH = V3(0.05, 1.15, -2.25);
const gph = bigPhone(GREEN);

// rings (face the camera every frame)
const RINGS = [];
function ringOf(hex, r) {
  const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(2), toneMapped: false, transparent: true, opacity: 0, depthTest: false });
  const o = new THREE.Mesh(new THREE.TorusGeometry(r, 0.006, 8, 40), m); o.renderOrder = 21; scene.add(o); RINGS.push(o); return o;
}
const rMaker = ringOf(RED, 0.36), rGad1 = ringOf(VIOLET, 0.34), rGad2 = ringOf(VIOLET, 0.16), rCam = ringOf(RED, 0.07), rHole = ringOf(RED, 0.035), rG = ringOf(GREEN, 0.2);
const P_MAKER = V3(CM.x, CM.y + 0.28, CM.z);

// all scene lights, dimmed on "off"
const LIGHTS = []; scene.traverse((o) => { if (o.isLight) LIGHTS.push([o, o.intensity]); });

// ---------- text ----------
title("NEVER SKIP THE COFFEE MAKER");
cap("s2", "plugged", "PLUGGED IN", RED);
cap("s2", "bed", "FACING THE BED", RED, { boom: 0.3 });
cap("s3", "gadgets", "ALWAYS POWERED", VIOLET);
cap("s3", "camera", "EASY TO HIDE IN", RED, { boom: 0.3 });
cap("s4", "front", "CHECK THE FRONT", VIOLET);
cap("s4", "hole", "A HOLE THAT DOESN'T BELONG?", RED, { boom: 0.3 });
cap("s5", "off", "LIGHTS OFF", GREEN);
cap("s5", "sweep", "FLASHLIGHT SWEEP", VIOLET, { boom: 0.3 });
cap("s6", "glint", "STEADY GLINT?", RED, { boom: 0.3 });
cap("s6", "turn", "FACE THE WALL", GREEN);
cap("s6", "host", "TELL THE HOST", GREEN, { boom: 0.3 });
endCard([["CHECK THE GADGETS.", 1], ["THEN BREW.", 1]]);

// ---------- shots: [cx, cy, cz, lookx, looky, lookz, fov] ----------
const st = (a, b = a) => [[0, a], [3, b]];
const WIDE = [1.9, 2.0, 1.5, -0.3, 0.85, -2.0, 58];
const SH = [
  { at: 0, K: [[0, [0.35, 1.55, -0.6, -0.8, 1.05, -2.65, 50]], [2.3, [0.2, 1.5, -0.85, -0.8, 1.05, -2.65, 48]]] },
  // s2: maker on the left, bed on the right, the line between
  { at: T.s2, K: st([1.4, 1.85, 1.6, -0.1, 0.8, -1.9, 60], [1.3, 1.8, 1.4, -0.1, 0.8, -1.9, 58]) },
  // s3: 3/4 on the maker + clock
  { at: T.s3, K: st([0.05, 1.3, -1.6, -0.85, 1.0, -2.65, 50], [0.0, 1.28, -1.7, -0.85, 1.02, -2.65, 48]) },
  // s4: close on the front, the hole
  { at: T.s4, K: st([-0.38, 1.36, -2.05, -0.72, 1.27, -2.55, 44], [-0.42, 1.34, -2.12, -0.72, 1.28, -2.55, 40]) },
  // s5: dark, flashlight from the room
  { at: T.s5, K: st([0.55, 1.45, -0.9, -0.75, 1.05, -2.6, 54], [0.5, 1.42, -1.05, -0.75, 1.05, -2.6, 52]) },
  // s6a: close, the glint
  { at: T.s6, K: st([-0.4, 1.35, -2.08, -0.72, 1.27, -2.55, 42], [-0.43, 1.34, -2.13, -0.72, 1.28, -2.55, 40]) },
  // s6b: it turns to the wall, green phone
  { at: T.turn - 0.1, K: st([0.6, 1.55, -0.8, -0.55, 1.05, -2.6, 54], [0.55, 1.52, -0.95, -0.55, 1.05, -2.6, 52]) },
  // s7-s8: calm wide
  { at: T.s7, calm: 1, K: [[0, WIDE], [5, [2.0, 2.05, 1.65, -0.3, 0.9, -2.0, 58]]] },
];

const tmp = V3(0, 0, 0);
run("coffee-maker", (t) => {
  const pul = 0.8 + 0.2 * Math.sin(t * 8);

  // ---- maker turns to the wall on "turn" ----
  const tw = sm(T.turn - 0.05, T.wall + 0.2, t);
  maker.rotation.y = ROT0 + (ROT1 - ROT0) * tw;
  maker.updateMatrixWorld(true);
  const LW = lensW();

  // ---- cord from the back of the maker to the socket; red pulse on "plugged" ----
  const back = maker.localToWorld(V3(0, 0.3, -0.16));
  cordM.position.copy(back).add(P_PLUG).multiplyScalar(0.5); cordM.scale.set(1, 1, back.distanceTo(P_PLUG)); cordM.lookAt(P_PLUG);
  const cr = sm(T.plugged - 0.05, T.plugged + 0.12, t) * (1 - sm(T.s3 - 0.15, T.s3, t));
  cordRed.set(back, P_PLUG, cr * (0.6 + 0.4 * Math.sin(t * 10) + 0.6 * flash(t, T.plugged)));

  // ---- s1: red ring on the maker on "coffee" ----
  rMaker.position.copy(P_MAKER);
  rMaker.material.opacity = sm(T.coffee1 - 0.05, T.coffee1 + 0.15, t) * (1 - sm(T.s2 - 0.15, T.s2, t)) * pul;
  rMaker.scale.setScalar(1 + 0.2 * flash(t, T.coffee1));

  // ---- s2: dresser top glows on "dresser"; sight line maker -> pillow on "facing" ----
  topGlow.material.opacity = 0.45 * sm(T.dresser - 0.05, T.dresser + 0.15, t) * (1 - sm(T.plugged, T.plugged + 0.3, t));
  const grow = sm(T.facing - 0.1, T.bed + 0.15, t);
  const lineOff = 1 - sm(T.s3 - 0.15, T.s3, t) + sm(T.glint - 0.1, T.glint + 0.1, t) * (1 - sm(T.turn, T.turn + 0.3, t));
  const lOn = grow * Math.min(1, lineOff);
  sight.set(LW, LW.clone().lerp(P_PILLOW, grow), lOn * (0.6 + 0.3 * Math.sin(t * 9) + 0.5 * flash(t, T.bed)));

  // ---- s3: violet rings on the gadgets, head see-through on "hide", hidden cam ring on "camera" ----
  const gd = sm(T.gadgets - 0.05, T.gadgets + 0.12, t) * (1 - sm(T.hide - 0.1, T.hide + 0.1, t));
  rGad1.position.copy(P_MAKER); rGad1.material.opacity = gd * pul; rGad1.scale.setScalar(1 + 0.3 * flash(t, T.gadgets));
  rGad2.position.copy(CLK); rGad2.material.opacity = gd * pul;
  const xr = sm(T.hide - 0.1, T.hide + 0.15, t) * (1 - sm(T.s4 - 0.2, T.s4, t));
  headM.opacity = 1 - 0.75 * xr; headM.depthWrite = xr < 0.5;
  inCam.visible = xr > 0.02; inCam.scale.setScalar(Math.max(0.001, xr));
  rCam.position.copy(maker.localToWorld(V3(0.11, 0.5, 0.15)));
  rCam.material.opacity = sm(T.camera3 - 0.05, T.camera3 + 0.12, t) * (1 - sm(T.s4 - 0.2, T.s4, t)) * pul;
  rCam.scale.setScalar(1 + 0.5 * flash(t, T.camera3));

  // ---- s4: violet scan across the front on "front", red ring on the hole on "hole" ----
  const sc = sm(T.front - 0.05, T.hole, t);
  scan.visible = t > T.front - 0.05 && t < T.hole + 0.1;
  scan.position.copy(maker.localToWorld(V3(-0.17 + 0.34 * sc, 0.5, 0.18)));
  scan.rotation.y = maker.rotation.y;
  rHole.position.copy(LW);
  rHole.material.opacity = sm(T.hole - 0.05, T.hole + 0.12, t) * (1 - sm(T.s5 - 0.15, T.s5, t)) * pul;
  rHole.scale.setScalar(1 + 0.5 * flash(t, T.hole));

  // ---- s5: lights off, flashlight sweep that lands on the front ----
  const dark = sm(T.off - 0.1, T.off + 0.15, t) * (1 - sm(T.turn + 0.3, T.s7 - 0.1, t));
  for (const [l, i0] of LIGHTS) l.intensity = i0 * (1 - 0.72 * dark);
  lampM.color.set(0xfff0d8).multiplyScalar(0.8 * (1 - 0.9 * dark));
  const flOn = sm(T.sweep - 0.1, T.sweep + 0.1, t) * (1 - sm(T.s6 + 0.1, T.s6 + 0.3, t));
  flPhone.visible = t > T.sweep - 0.15 && t < T.s6 + 0.3;
  flDot.position.set(FL.x, FL.y + 0.05, FL.z - 0.01); flDot.visible = flOn > 0.01;
  const u = sm(T.sweep, T.flashlight + 0.1, t);
  if (u < 0.5) tmp.copy(CLK).lerp(P_MAKER, u * 2); else tmp.copy(P_MAKER).lerp(LW, (u - 0.5) * 2);
  tmp.x += 0.05 * Math.sin(t * 3) * (1 - u);
  flCore.set(flDot.position, tmp, flOn * 0.7); flWide.set(flDot.position, tmp, flOn * 0.22);

  // ---- the glint: on when the beam reaches the front, flares on "glint", gone when it faces the wall ----
  const gl = sm(T.flashlight + 0.05, T.flashlight + 0.2, t) * (1 - sm(T.turn + 0.1, T.turn + 0.4, t));
  glint.visible = gl > 0.01;
  glint.scale.setScalar(Math.max(0.001, gl * (0.55 + 0.35 * Math.abs(Math.sin(t * 11)) + 0.9 * flash(t, T.glint))));

  // ---- s6: the guest's green phone ----
  const gA = sm(T.tell - 0.1, T.tell + 0.15, t) * (1 - sm(T.s7 - 0.15, T.s7, t));
  gph.visible = gA > 0.01; gph.scale.setScalar(Math.max(0.001, 0.9 * gA));
  gph.position.set(GPH.x, GPH.y + 0.03 * Math.sin(t * 2.5), GPH.z);
  gph.userData.screen.material.color.set(GREEN).multiplyScalar(0.45 + 0.35 * flash(t, T.host));
  rG.position.copy(gph.position);
  rG.material.opacity = sm(T.host - 0.05, T.host + 0.1, t) * (1 - sm(T.s7 - 0.15, T.s7, t)) * pul;

  const { punch } = shoot(SH, t);
  for (const r of RINGS) r.quaternion.copy(camera.quaternion);
  gph.lookAt(camera.position); flPhone.lookAt(tmp);
  unclip();
  const spike = overlays(t);
  bloom.strength = 0.8 + 0.6 * punch * punch + spike;
});
