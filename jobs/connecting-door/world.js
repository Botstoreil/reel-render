// NEVER IGNORE THE CONNECTING DOOR (Hidden Cam 68). Hotel room: bed with its headboard on the back wall, a connecting door
// in the right wall (front = -x, toward the room) with a handle, a thumb-turn lock above it, a keyhole below it and a thin
// gap under it that leaks light from the other room.
// s1 red ring on the door on "door". s2 red light pulses under the door on "behind", red sight line keyhole -> pillow on
// "keyhole"/"faces"/"bed". s3 close on the gap ("gap"), close on the keyhole (red ring on "keyhole"), a shadow passes in the
// gap on "who's". s4 the thumb-turn rotates on "lock" (green ring), the handle jiggles and springs back on "handle"/"turn".
// s5 lights dim, a flashlight from the foot of the bed hits the keyhole on "keyhole", then runs along the gap on "along".
// s6 close: the keyhole glints on "glint", a green sticker covers it on "Cover", a green phone on "call", ring on "desk".
// s7-s8 calm wide.
import { THREE, S, g, sm, flash, scene, camera, bloom, glow, box, VIOLET, RED, GREEN, WHITE, mSolid, beam, shoot, run } from "./kit.js";
import { title, cap, endCard, overlays } from "./extra.js";
import { room, solid, unclip } from "./parts.js";

room({ w: 10, d: 8, wallZ: -3 });
scene.fog.density = 0.016;
const mat = (hex, em = 0.25) => { const m = mSolid.clone(); m.color.set(hex).multiplyScalar(0.6); m.emissive.set(hex).multiplyScalar(em); return m; };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- timing (every word from words.json) ----------
const T = {
  door: g("s1", "door"),
  s2: S.s2[0], other: g("s2", "other"), behind: g("s2", "behind"), key2: g("s2", "keyhole"), faces: g("s2", "faces"), bed: g("s2", "bed"),
  s3: S.s3[0], gap: g("s3", "gap"), key3: g("s3", "keyhole"), who: g("s3", "who's"), side: g("s3", "side"),
  s4: S.s4[0], lock: g("s4", "lock"), check: g("s4", "check"), handle: g("s4", "handle"), turn: g("s4", "turn"),
  s5: S.s5[0], shine: g("s5", "Shine"), flashlight: g("s5", "flashlight"), key5: g("s5", "keyhole"), along: g("s5", "along"), gap5: g("s5", "gap"),
  s6: S.s6[0], glint: g("s6", "glint"), light: g("s6", "light"), cover: g("s6", "Cover"), call: g("s6", "call"), desk: g("s6", "desk"),
  s7: S.s7[0], s8: S.s8[0],
};

// ---------- walls + ceiling lamp ----------
scene.add(box(0.1, 3.2, 8, -2.65, 1.6, 1.0, mat(0x15123f, 0.1), false));   // left wall
scene.add(box(0.1, 3.2, 8, 2.05, 1.6, 1.0, mat(0x1b1748, 0.12), false));   // right wall (the door is in it)
const lampM = glow(0xfff0d8, 0.8);
scene.add(box(0.5, 0.04, 0.5, 0.2, 3.15, -0.8, lampM, false));

// ---------- bed, headboard on the back wall ----------
const BX = -0.5;
const bed = new THREE.Group(); scene.add(bed);
bed.add(box(1.6, 0.3, 2.0, BX, 0.15, -1.95, mat(0x4a40c0)), box(1.52, 0.18, 1.92, BX, 0.39, -1.95, mat(0xe8e4ff, 0.12)));
bed.add(box(1.6, 1.0, 0.08, BX, 0.5, -2.92, mat(0x2e2890)));                            // headboard
bed.add(box(0.55, 0.12, 0.32, BX - 0.38, 0.53, -2.68, mat(0xffffff, 0.2), false));       // pillows
bed.add(box(0.55, 0.12, 0.32, BX + 0.38, 0.53, -2.68, mat(0xffffff, 0.2), false));
bed.add(box(1.54, 0.04, 1.2, BX, 0.49, -1.45, mat(0x7d6cff, 0.25), false));            // blanket
solid(bed);
const P_PILLOW = V3(BX + 0.2, 0.62, -2.62);
scene.add(box(0.45, 0.5, 0.4, BX - 1.2, 0.25, -2.7, mat(0x5a4ce0, 0.28)));             // night stand

// ---------- the connecting door (in the right wall, front = -x) ----------
const DZ = -1.3, DFX = 1.985;                                                          // door centre z, door front x
scene.add(box(0.03, 2.12, 1.04, 2.0, 1.06, DZ, mat(0x0e0c26, 0.05), false));            // frame
scene.add(box(0.05, 2.0, 0.9, 2.0, 1.02, DZ, mat(0x8a7cff, 0.22)));                      // door leaf
scene.add(box(0.012, 1.6, 0.012, DFX - 0.03, 1.0, DZ - 0.3, mat(0x6a5ce0, 0.2), false));  // panel lines
scene.add(box(0.012, 1.6, 0.012, DFX - 0.03, 1.0, DZ + 0.1, mat(0x6a5ce0, 0.2), false));
const HZ = DZ + 0.34;                                                                    // handle side
const handle = new THREE.Group(); handle.position.set(DFX - 0.04, 1.0, HZ); scene.add(handle);
handle.add(box(0.03, 0.03, 0.03, 0, 0, 0, mat(0xe8e4ff, 0.4), false));
handle.add(box(0.03, 0.03, 0.16, -0.02, 0, -0.07, mat(0xe8e4ff, 0.4), false));         // lever
const turnG = new THREE.Group(); turnG.position.set(DFX - 0.035, 1.24, HZ); scene.add(turnG);
turnG.add(box(0.01, 0.07, 0.07, 0.01, 0, 0, mat(0xc8c4f0, 0.3), false));                 // rose
const thumbM = mat(0xe8e4ff, 0.4);
turnG.add(box(0.03, 0.06, 0.016, -0.01, 0, 0, thumbM, false));                            // thumb-turn
const KEY = V3(DFX - 0.03, 0.88, HZ);
scene.add(box(0.008, 0.055, 0.04, KEY.x + 0.006, KEY.y, KEY.z, mat(0xc8c4f0, 0.3), false)); // escutcheon
const keyhole = box(0.006, 0.03, 0.012, KEY.x, KEY.y, KEY.z, new THREE.MeshBasicMaterial({ color: new THREE.Color(0x03030a), toneMapped: false }), false);
scene.add(keyhole);
const glintM = glow(WHITE, 2.4);
const glint = new THREE.Mesh(new THREE.SphereGeometry(0.007, 12, 8), glintM); glint.position.set(KEY.x - 0.006, KEY.y - 0.004, KEY.z); scene.add(glint);
const stickerM = glow(GREEN, 1.0); stickerM.transparent = true;
const sticker = box(0.004, 0.06, 0.05, KEY.x - 0.008, KEY.y, KEY.z, stickerM, false); scene.add(sticker);
// the gap under the door: a thin light strip from the other room, a shadow that passes in it
const gapM = glow(0xffb070, 0.9);
scene.add(box(0.012, 0.022, 0.86, DFX - 0.01, 0.013, DZ, gapM, false));
const shadow = box(0.016, 0.026, 0.22, DFX - 0.012, 0.013, DZ - 0.6, new THREE.MeshBasicMaterial({ color: new THREE.Color(0x020208), toneMapped: false }), false);
scene.add(shadow);
const P_DOOR = V3(DFX - 0.05, 1.02, DZ), P_GAP0 = V3(DFX - 0.02, 0.02, DZ - 0.43), P_GAP1 = V3(DFX - 0.02, 0.02, DZ + 0.43);

// lines, flashlight, phone
const sight = beam(RED, 3.0, 0.014);
const FL = V3(0.2, 1.2, -0.3);
const flCore = beam(0xfff4dc, 1.0, 0.015), flWide = beam(0xfff4dc, 0.25, 0.07);
function bigPhone(hex) {
  const G = new THREE.Group(); G.add(box(0.12, 0.24, 0.018, 0, 0, 0, mat(0x1a1830, 0.1), false));
  const s = box(0.105, 0.21, 0.002, 0, 0, 0.01, glow(hex, 1.6), false); G.add(s); G.userData.screen = s; scene.add(G); return G;
}
const GPH = V3(1.25, 1.25, -0.55);
const gph = bigPhone(GREEN);

// rings (face the camera every frame)
const RINGS = [];
function ringOf(hex, r) {
  const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(2), toneMapped: false, transparent: true, opacity: 0, depthTest: false });
  const o = new THREE.Mesh(new THREE.TorusGeometry(r, 0.006, 8, 40), m); o.renderOrder = 21; scene.add(o); RINGS.push(o); return o;
}
const rDoor = ringOf(RED, 0.75), rKey = ringOf(RED, 0.05), rLock = ringOf(GREEN, 0.07), rHandle = ringOf(GREEN, 0.12), rG = ringOf(GREEN, 0.15), rGlint = ringOf(RED, 0.04);

const LIGHTS = []; scene.traverse((o) => { if (o.isLight) LIGHTS.push([o, o.intensity]); });

// ---------- text ----------
title("NEVER IGNORE THE CONNECTING DOOR");
cap("s2", "other", "ANOTHER ROOM", RED);
cap("s2", "faces", "FACING THE BED", RED, { boom: 0.3 });
cap("s3", "gap", "GAP UNDERNEATH", RED);
cap("s3", "who's", "WHO'S THERE?", RED, { boom: 0.3 });
cap("s4", "lock", "LOCK YOUR SIDE", GREEN);
cap("s4", "handle", "HANDLE WON'T TURN", GREEN, { boom: 0.3 });
cap("s5", "flashlight", "INTO THE KEYHOLE", VIOLET);
cap("s5", "along", "ALONG THE GAP", VIOLET, { boom: 0.3 });
cap("s6", "glint", "GLINT? LIGHT?", RED, { boom: 0.3 });
cap("s6", "Cover", "COVER IT", GREEN);
cap("s6", "call", "CALL THE DESK", GREEN, { boom: 0.3 });
endCard([["LOCK IT.", 1], ["CHECK THE KEYHOLE.", 1]]);

// ---------- shots: [cx, cy, cz, lookx, looky, lookz, fov] ----------
const st = (a, b = a) => [[0, a], [3, b]];
const WIDE = [-1.3, 2.0, 2.3, 0.7, 0.95, -1.6, 62];
const SH = [
  // s1: from the room toward the door
  { at: 0, K: [[0, [-0.2, 1.45, 1.3, 1.95, 1.0, DZ, 54]], [3, [0.0, 1.42, 1.0, 1.95, 1.0, DZ, 50]]] },
  // s2: wide, bed + door, the sight line across
  { at: T.s2, K: st(WIDE, [-1.15, 1.95, 2.1, 0.7, 0.95, -1.6, 60]) },
  // s3a: low and close on the gap
  { at: T.s3, K: st([1.0, 0.4, -0.45, 1.95, 0.1, DZ, 50], [1.05, 0.38, -0.55, 1.95, 0.1, DZ, 48]) },
  // s3b: close on the keyhole
  { at: T.key3 - 0.1, K: st([1.35, 0.95, -0.55, 1.96, 0.9, HZ, 40], [1.4, 0.94, -0.6, 1.96, 0.9, HZ, 38]) },
  // s3c: back to the gap, the shadow passes
  { at: T.who - 0.15, K: st([1.05, 0.38, -0.55, 1.95, 0.1, DZ, 48], [1.1, 0.36, -0.62, 1.95, 0.1, DZ, 46]) },
  // s4: lock and handle
  { at: T.s4, K: st([1.05, 1.25, -0.3, 1.96, 1.08, HZ, 44], [1.1, 1.22, -0.4, 1.96, 1.08, HZ, 42]) },
  // s5: from behind the flashlight
  { at: T.s5, K: st([-0.2, 1.35, 0.35, 1.9, 0.55, DZ, 50], [-0.15, 1.33, 0.25, 1.9, 0.55, DZ, 48]) },
  // s6a: close on the keyhole: glint, sticker
  { at: T.s6, K: st([1.4, 0.95, -0.5, 1.96, 0.9, HZ, 36], [1.43, 0.94, -0.55, 1.96, 0.9, HZ, 34]) },
  // s6b: the phone, call the desk
  { at: T.call - 0.1, K: st([0.1, 1.4, 0.5, 1.5, 1.05, -0.9, 56], [0.15, 1.38, 0.4, 1.5, 1.05, -0.9, 54]) },
  // s7-s8: calm wide
  { at: T.s7, calm: 1, K: [[0, WIDE], [5, [-1.2, 2.05, 2.15, 0.7, 0.95, -1.6, 60]]] },
];

const tmp = V3(0, 0, 0);
run("connecting-door", (t) => {
  const pul = 0.8 + 0.2 * Math.sin(t * 8);

  // ---- s1: red ring on the door ----
  rDoor.position.copy(P_DOOR);
  rDoor.material.opacity = sm(T.door - 0.05, T.door + 0.15, t) * (1 - sm(T.s2 - 0.15, T.s2, t)) * pul;
  rDoor.scale.set(0.75 * (1 + 0.15 * flash(t, T.door + 0.2)), 1.45 * (1 + 0.15 * flash(t, T.door + 0.2)), 1);

  // ---- the gap light: red pulse on "behind" (s2) and on "gap" (s3), warm the rest of the time ----
  const redGap = Math.max(sm(T.behind - 0.1, T.behind + 0.1, t) * (1 - sm(T.key2 - 0.1, T.key2 + 0.1, t)),
    sm(T.gap - 0.1, T.gap + 0.1, t) * (1 - sm(T.key3 - 0.2, T.key3, t)));
  gapM.color.set(0xffb070).lerp(new THREE.Color(RED), redGap).multiplyScalar(0.9 + 1.4 * redGap * Math.abs(Math.sin(t * 7)) + 0.8 * flash(t, T.gap));

  // ---- s2: sight line keyhole -> pillow ----
  const grow = sm(T.key2 - 0.05, T.bed + 0.15, t);
  const lineOn = grow * (1 - sm(T.s3 - 0.1, T.s3 + 0.1, t));
  sight.set(KEY, KEY.clone().lerp(P_PILLOW, grow), lineOn * (0.6 + 0.3 * Math.sin(t * 9) + 0.5 * flash(t, T.bed)));

  // ---- s3: ring on the keyhole, shadow passes in the gap on "who's" ----
  rKey.position.copy(KEY);
  rKey.material.opacity = sm(T.key3 - 0.05, T.key3 + 0.12, t) * (1 - sm(T.who - 0.2, T.who, t)) * pul;
  rKey.scale.setScalar(1 + 0.4 * flash(t, T.key3));
  const sw = sm(T.who - 0.05, T.side + 0.3, t);
  shadow.position.z = DZ - 0.55 + 1.1 * sw;
  shadow.visible = t > T.who - 0.1 && t < T.s4;

  // ---- s4: thumb-turn rotates on "lock", handle jiggles and springs back on "handle"/"turn" ----
  const lk = sm(T.lock - 0.05, T.lock + 0.25, t);
  turnG.rotation.x = (Math.PI / 2) * lk;
  rLock.position.copy(turnG.position);
  rLock.material.opacity = sm(T.lock, T.lock + 0.15, t) * (1 - sm(T.check - 0.1, T.check + 0.1, t)) * pul;
  const jig = sm(T.handle - 0.05, T.handle + 0.05, t) * (1 - sm(T.turn + 0.2, T.turn + 0.45, t));
  handle.rotation.x = -0.22 * jig * Math.abs(Math.sin((t - T.handle) * 14));
  rHandle.position.copy(handle.position).add(V3(-0.02, 0, -0.06));
  rHandle.material.opacity = sm(T.turn - 0.05, T.turn + 0.1, t) * (1 - sm(T.s5 - 0.15, T.s5, t)) * pul;
  rHandle.scale.setScalar(1 + 0.3 * flash(t, T.turn));

  // ---- s5: lights dim, the flashlight hits the keyhole, then runs along the gap ----
  const dark = sm(T.shine - 0.1, T.shine + 0.15, t) * (1 - sm(T.call - 0.1, T.s7 - 0.1, t));
  for (const [l, i0] of LIGHTS) l.intensity = i0 * (1 - 0.7 * dark);
  lampM.color.set(0xfff0d8).multiplyScalar(0.8 * (1 - 0.9 * dark));
  const flOn = sm(T.flashlight - 0.1, T.flashlight + 0.1, t) * (1 - sm(T.s6 - 0.25, T.s6 - 0.05, t));
  const toKey = sm(T.flashlight, T.key5, t);
  const run2 = sm(T.along - 0.05, T.gap5 + 0.3, t);
  const gapPt = P_GAP0.clone().lerp(P_GAP1, run2);
  tmp.set(KEY.x - 0.01, 1.6, KEY.z).lerp(V3(KEY.x - 0.01, KEY.y, KEY.z), toKey);
  if (run2 > 0) tmp.lerp(gapPt, sm(0, 0.25, run2));
  flCore.set(FL, tmp, flOn * 0.7); flWide.set(FL, tmp, flOn * 0.22);

  // ---- s6: glint, sticker covers the keyhole, phone, ring on "desk" ----
  const gl = sm(T.key5, T.key5 + 0.2, t) * (1 - sm(T.along - 0.1, T.along, t)) + sm(T.glint - 0.15, T.glint, t) * (1 - sm(T.cover + 0.15, T.cover + 0.35, t));
  glint.visible = gl > 0.01;
  glint.scale.setScalar(Math.max(0.001, gl * (0.6 + 0.35 * Math.abs(Math.sin(t * 11)) + 0.9 * flash(t, T.glint) + 0.6 * flash(t, T.light))));
  rGlint.position.copy(KEY);
  rGlint.material.opacity = sm(T.glint - 0.05, T.glint + 0.12, t) * (1 - sm(T.cover - 0.15, T.cover, t)) * pul;
  rGlint.scale.setScalar(1 + 0.5 * flash(t, T.glint));
  const sk = sm(T.cover, T.cover + 0.25, t);
  sticker.visible = sk > 0.01;
  sticker.scale.set(1, Math.max(0.001, sk), Math.max(0.001, sk));
  stickerM.color.set(GREEN).multiplyScalar(0.7 + 0.8 * flash(t, T.cover + 0.2));
  const gA = sm(T.call - 0.1, T.call + 0.15, t) * (1 - sm(T.s7 - 0.15, T.s7, t));
  gph.visible = gA > 0.01; gph.scale.setScalar(Math.max(0.001, 0.75 * gA));
  gph.position.set(GPH.x, GPH.y + 0.02 * Math.sin(t * 2.5), GPH.z);
  gph.userData.screen.material.color.set(GREEN).multiplyScalar(0.5 + 1.2 * flash(t, T.call + 0.1) + 0.5 * flash(t, T.desk));
  rG.position.copy(gph.position);
  rG.material.opacity = sm(T.desk - 0.05, T.desk + 0.1, t) * (1 - sm(T.s7 - 0.15, T.s7, t)) * pul;

  const { punch } = shoot(SH, t);
  for (const r of RINGS) r.quaternion.copy(camera.quaternion);
  gph.lookAt(camera.position);
  unclip();
  const spike = overlays(t);
  bloom.strength = 0.8 + 0.6 * punch * punch + spike;
});
