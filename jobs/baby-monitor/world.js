// NEVER TRUST THE HOST'S BABY MONITOR (Hidden Cam 58). Rental room: a crib by the back wall with a sleeping baby, a dresser
// against the left wall with the host's video baby monitor aimed at the crib, a power strip on the floor; a bed on the right
// with a second monitor on a shelf over it (no crib there).
// s1 wide: crib + host monitor, red ring on "monitor". s2 close on the monitor: red ring on the lens ("camera"), mic dots glow
// and sound rings ("microphone"). s3 red packets fly from the monitor to an unknown phone ("whose phone"). s4 your own monitor
// (green) pops by the crib, green link to the guest's phone ("set up"). s5 the plug pulls out, LED off ("unplug"), the head
// turns to the wall ("turn"). s6 the bed with a monitor on the shelf and no crib: red ring, "ask the host". s7-s8 calm wide.
import { THREE, S, g, sm, flash, scene, camera, bloom, glow, box, VIOLET, RED, GREEN, WHITE, mSolid, beam, shoot, run } from "./kit.js";
import { title, cap, endCard, overlays } from "./extra.js";
import { human, face, phone, room, solid, unclip } from "./parts.js";

room({ w: 10, d: 8, wallZ: -3 });
scene.fog.density = 0.016;
const mat = (hex, em = 0.25) => { const m = mSolid.clone(); m.color.set(hex).multiplyScalar(0.6); m.emissive.set(hex).multiplyScalar(em); return m; };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- timing (every word from words.json) ----------
const T = {
  monitor1: g("s1", "monitor"),
  s2: S.s2[0], camera: g("s2", "camera"), micro: g("s2", "microphone"),
  s3: S.s3[0], whose: g("s3", "whose"), phone: g("s3", "phone"), streams: g("s3", "streams"),
  s4: S.s4[0], bring: g("s4", "bring"), set: g("s4", "set"),
  s5: S.s5[0], unplug: g("s5", "unplug"), turn: g("s5", "turn"), wall: g("s5", "wall"),
  s6: S.s6[0], crib: g("s6", "crib"), ask: g("s6", "ask"),
  s7: S.s7[0], s8: S.s8[0],
};

// ---------- left wall + ceiling lamp ----------
scene.add(box(0.1, 3.2, 8, -2.65, 1.6, 1.0, mat(0x15123f, 0.1), false));
scene.add(box(0.5, 0.04, 0.5, 0, 3.15, -0.5, glow(0xfff0d8, 0.8), false));

// ---------- crib by the back wall with a sleeping baby ----------
const CRB = V3(-1.0, 0, -2.3);
const crib = new THREE.Group(); crib.position.copy(CRB); scene.add(crib);
const mCrib = mat(0xd8b46a, 0.25);
crib.add(box(1.2, 0.06, 0.7, 0, 0.42, 0, mCrib));
crib.add(box(1.12, 0.08, 0.62, 0, 0.49, 0, mat(0xe8e4ff, 0.15), false)); // mattress
for (const sx of [-1, 1]) for (const sz of [-1, 1]) crib.add(box(0.05, 0.95, 0.05, sx * 0.58, 0.47, sz * 0.33, mCrib, false));
for (const sz of [-1, 1]) {
  crib.add(box(1.2, 0.04, 0.04, 0, 0.92, sz * 0.33, mCrib, false));
  for (let i = -5; i <= 5; i++) crib.add(box(0.02, 0.45, 0.02, i * 0.1, 0.7, sz * 0.33, mCrib, false));
}
for (const sx of [-1, 1]) for (let i = -2; i <= 2; i++) crib.add(box(0.02, 0.45, 0.02, sx * 0.58, 0.7, i * 0.12, mCrib, false));
crib.add(box(0.36, 0.1, 0.2, 0.05, 0.57, 0, mat(0x9fd0ff, 0.3), false)); // baby under a blanket
const bHead = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 10), new THREE.MeshStandardMaterial({ color: 0xe0a27c, emissive: 0x4a2414, roughness: 0.6 }));
bHead.position.set(-0.22, 0.6, 0); crib.add(bHead);
solid(crib);

// ---------- a video baby monitor (front = -z like people) ----------
function babyCam(hex, ledHex) {
  const G = new THREE.Group(), H = new THREE.Group(); G.add(H);
  G.add(box(0.14, 0.03, 0.14, 0, 0.015, 0, mat(hex, 0.3), false), box(0.03, 0.1, 0.03, 0, 0.08, 0, mat(hex, 0.3), false));
  H.position.y = 0.17;
  H.add(box(0.15, 0.12, 0.1, 0, 0, 0, mat(hex, 0.35), false));
  const lensM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0x101030), toneMapped: false });
  const lens = new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 10), lensM); lens.position.set(0, 0.01, -0.05); H.add(lens);
  const ledM = new THREE.MeshBasicMaterial({ color: new THREE.Color(ledHex).multiplyScalar(2), toneMapped: false });
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.008, 8, 6), ledM); led.position.set(0.055, 0.045, -0.051); H.add(led);
  const micM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0x1a1830), toneMapped: false });
  for (let i = -1; i <= 1; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.006, 6, 4), micM); d.position.set(i * 0.018, -0.04, -0.051); H.add(d); }
  scene.add(G);
  return { g: G, head: H, lens, lensM, led, ledM, micM };
}

// host monitor on a dresser against the left wall, aimed at the crib
scene.add(box(0.45, 0.8, 0.9, -2.3, 0.4, -1.3, mat(0x4a40c0)));
const HMP = V3(-2.2, 0.8, -1.3);
const HM = babyCam(0xe8e4ff, RED); HM.g.position.copy(HMP); HM.g.scale.setScalar(1.5);
const hAim = face([HMP.x, HMP.z], [CRB.x, CRB.z]), hWall = Math.PI / 2;
HM.g.rotation.y = hAim;
// power strip on the floor + the cable (dresser top -> front edge -> floor -> plug)
const STRIP = V3(-2.2, 0.03, -0.5);
scene.add(box(0.12, 0.05, 0.4, STRIP.x, STRIP.y, STRIP.z, mat(0xe8e4ff, 0.2), false));
const stripLed = box(0.03, 0.01, 0.03, STRIP.x, 0.06, STRIP.z + 0.15, glow(GREEN, 2), false); scene.add(stripLed);
const mCable = mat(0xe8e4ff, 0.3);
const rods = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 1, 6), mCable); scene.add(m); return m; });
const plug = box(0.05, 0.05, 0.07, 0, 0, 0, mat(0xe8e4ff, 0.3), false); scene.add(plug);
const UP = V3(0, 1, 0), tmpV = V3(0, 0, 0);
function rod(m, a, b) { tmpV.subVectors(b, a); const L = tmpV.length(); m.position.copy(a).addScaledVector(tmpV, 0.5); m.scale.set(1, L, 1); m.quaternion.setFromUnitVectors(UP, tmpV.normalize()); }
const CA = V3(-2.2, 0.81, -1.15), CB = V3(-2.2, 0.81, -0.83), CC = V3(-2.2, 0.05, -0.83);
const PLUG_IN = V3(STRIP.x, 0.08, STRIP.z - 0.12), PLUG_OUT = V3(-1.9, 0.35, -0.35);

// your own monitor (green) on a stool next to the crib, facing the crib
scene.add(box(0.3, 0.45, 0.3, 0.05, 0.225, -2.3, mat(0x5a4ce0, 0.2)));
const OM = babyCam(0x3dff8a, GREEN); OM.g.position.set(0.05, 0.45, -2.3); OM.g.rotation.y = face([0.05, -2.3], [CRB.x, CRB.z]);

// bed on the right with a second monitor on a shelf over it (no crib in that view)
const bed = new THREE.Group(); scene.add(bed);
bed.add(box(1.5, 0.3, 2.0, 2.2, 0.2, -1.95, mat(0x4a40c0)), box(1.4, 0.2, 1.9, 2.2, 0.45, -1.93, mat(0xe8e4ff, 0.12)));
bed.add(box(0.55, 0.12, 0.3, 2.2, 0.6, -2.7, mat(0xffffff, 0.2), false), box(1.5, 0.9, 0.08, 2.2, 0.7, -2.95, mat(0x2e2890)));
solid(bed);
scene.add(box(0.6, 0.04, 0.25, 2.2, 1.6, -2.85, mat(0x5a4ce0, 0.2)));
const M2 = babyCam(0xe8e4ff, RED); M2.g.position.set(2.2, 1.62, -2.82); M2.g.rotation.y = Math.PI; M2.head.rotation.x = -0.35;

// the unknown phone the host monitor streams to (floats high by the left wall)
const UPH = V3(-1.75, 1.9, -0.9);
const uph = phone(RED); uph.rotation.set(0, 0.6, 0); uph.scale.setScalar(2.6); uph.position.copy(UPH); scene.add(uph);
const packets = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), glow(RED, 2.5)); scene.add(m); return m; });
const link = beam(RED, 1.2, 0.008);
const greenLink = beam(GREEN, 1.4, 0.01);

// rings (face the camera every frame)
const RINGS = [];
function ringOf(hex, r) {
  const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(2), toneMapped: false, transparent: true, opacity: 0, depthTest: false });
  const o = new THREE.Mesh(new THREE.TorusGeometry(r, 0.008, 8, 40), m); o.renderOrder = 21; scene.add(o); RINGS.push(o); return o;
}
const rHM = ringOf(RED, 0.2), rLens = ringOf(RED, 0.05), rMic = ringOf(RED, 0.045), rOM = ringOf(GREEN, 0.2), rM2 = ringOf(RED, 0.2), rOff = ringOf(GREEN, 0.22);
const waves = [0, 1, 2].map(() => ringOf(RED, 0.05));

// ---------- the guest (by the crib in s4) ----------
const P = human({ hex: 0x3d7bff });
const ph = P.hold(phone(GREEN));
const GS = [0.85, -2.55];
const hp = V3(0, 0, 0), wLens = V3(0, 0, 0), wMic = V3(0, 0, 0), wHead = V3(0, 0, 0), wOM = V3(0, 0, 0), wM2 = V3(0, 0, 0);

// ---------- text ----------
title("NEVER TRUST THE HOST'S BABY MONITOR");
cap("s2", "camera", "IT'S A CAMERA", RED);
cap("s2", "microphone", "+ A MICROPHONE", RED, { boom: 0.3 });
cap("s3", "whose", "WHOSE PHONE?", RED, { boom: 0.3 });
cap("s4", "bring", "BRING YOUR OWN", GREEN);
cap("s4", "set", "YOU SET IT UP", GREEN, { boom: 0.3 });
cap("s5", "unplug", "UNPLUG IT", GREEN);
cap("s5", "turn", "TURN IT TO THE WALL", VIOLET, { boom: 0.3 });
cap("s6", "crib", "NO CRIB HERE?", RED);
cap("s6", "ask", "ASK THE HOST WHY", VIOLET, { boom: 0.3 });
endCard([["YOUR BABY.", 1], ["YOUR MONITOR.", 1]]);

// ---------- shots: [cx, cy, cz, lookx, looky, lookz, fov] ----------
const st = (a, b = a) => [[0, a], [3, b]];
const WIDE = [0.9, 2.3, 2.0, -1.6, 0.75, -1.8, 60], WIDE2 = [0.8, 2.25, 1.7, -1.6, 0.75, -1.8, 58];
const SH = [
  { at: 0, K: [[0, WIDE], [2.4, WIDE2]] },
  // s2: close on the host monitor's lens, from the crib side
  { at: T.s2, K: st([-1.6, 1.1, -1.8, -2.2, 1.05, -1.3, 40], [-1.65, 1.09, -1.75, -2.2, 1.05, -1.3, 37]) },
  // s3: the monitor low, the unknown phone high, both in frame
  { at: T.s3, K: st([-0.15, 1.45, -2.1, -1.95, 1.45, -1.1, 50], [-0.25, 1.45, -2.05, -1.95, 1.45, -1.1, 48]) },
  // s4: the crib, your own monitor on the stool, the guest behind it with his phone
  { at: T.s4, K: st([1.9, 1.55, 0.6, -0.5, 0.8, -2.2, 50], [1.8, 1.53, 0.4, -0.5, 0.8, -2.2, 48]) },
  // s5: the host monitor on the dresser and the plug on the floor
  { at: T.s5, K: st([-0.6, 1.0, -1.5, -2.2, 0.5, -0.9, 54], [-0.65, 0.98, -1.45, -2.2, 0.5, -0.9, 52]) },
  // s6: the bed with the shelf monitor (low enough to stay under the caption), crib out of frame
  { at: T.s6, K: st([1.75, 1.75, 0.5, 2.2, 1.4, -2.4, 50], [1.8, 1.73, 0.3, 2.2, 1.4, -2.4, 48]) },
  // s7-s8: calm wide
  { at: T.s7, calm: 1, K: [[0, WIDE], [5, [1.0, 2.35, 2.1, -1.6, 0.8, -1.8, 60]]] },
];

run("baby-monitor", (t) => {
  const pul = 0.8 + 0.2 * Math.sin(t * 8);

  // ---- host monitor: aimed at the crib, turns to the wall in s5 ----
  const tw = sm(T.turn - 0.05, T.wall + 0.1, t);
  HM.g.rotation.y = hAim + (hWall - hAim) * tw;
  HM.g.updateMatrixWorld(true);
  HM.lens.getWorldPosition(wLens); HM.head.getWorldPosition(wHead);
  wMic.set(0, -0.04, -0.051); HM.head.localToWorld(wMic);
  OM.head.getWorldPosition(wOM); M2.head.getWorldPosition(wM2);

  // cable + plug: pulled out of the strip on "unplug"
  const up = sm(T.unplug - 0.05, T.unplug + 0.3, t);
  plug.position.copy(PLUG_IN).lerp(PLUG_OUT, up);
  rod(rods[0], CA, CB); rod(rods[1], CB, CC); rod(rods[2], CC, plug.position);
  const live = 1 - sm(T.unplug + 0.1, T.unplug + 0.25, t);
  HM.ledM.color.set(RED).multiplyScalar(0.2 + 2.2 * live * (0.75 + 0.25 * Math.sin(t * 6)));
  HM.lensM.color.set(0x8fa0ff).multiplyScalar(0.15 + 0.9 * live);

  // ---- s1: red ring on the host monitor on "monitor" ----
  rHM.position.copy(wHead);
  rHM.material.opacity = sm(T.monitor1 - 0.05, T.monitor1 + 0.1, t) * (1 - sm(T.s2 - 0.15, T.s2, t)) * pul;
  rHM.scale.setScalar(1 + 0.35 * flash(t, T.monitor1));

  // ---- s2: lens ring on "camera", mic dots + sound rings on "microphone" ----
  rLens.position.copy(wLens);
  rLens.material.opacity = sm(T.camera - 0.05, T.camera + 0.1, t) * (1 - sm(T.s3 - 0.15, T.s3, t)) * pul;
  rLens.scale.setScalar(1 + 0.4 * flash(t, T.camera));
  const mic = sm(T.micro - 0.05, T.micro + 0.1, t) * (1 - sm(T.s3 - 0.15, T.s3, t));
  HM.micM.color.set(RED).multiplyScalar(0.1 + 2.2 * mic);
  rMic.position.copy(wMic); rMic.material.opacity = mic * pul;
  waves.forEach((w, i) => {
    const ph0 = ((t - T.micro) * 1.4 + i / 3) % 1;
    w.position.copy(wMic); w.scale.setScalar(1 + 1.3 * ph0); w.material.opacity = mic * (1 - ph0) * 0.55;
  });

  // ---- s3: packets fly from the monitor to the unknown phone ----
  const sA = sm(T.s3 + 0.05, T.s3 + 0.3, t) * (1 - sm(T.s4 - 0.15, T.s4, t));
  uph.visible = sA > 0.01;
  uph.position.set(UPH.x, UPH.y + 0.03 * Math.sin(t * 2.5), UPH.z);
  uph.userData.screen.material.color.set(RED).multiplyScalar(1.2 + 1.2 * flash(t, T.phone));
  link.set(wHead, UPH, sA * 0.5);
  packets.forEach((p, i) => {
    const u = ((t - T.s3) * 0.9 + i / 4) % 1;
    p.visible = sA > 0.01; p.position.copy(wHead).lerp(UPH, u); p.scale.setScalar(0.6 + 0.6 * sA);
  });

  // ---- s4: your own monitor pops by the crib on "bring", green link to the guest's phone on "set" ----
  const om = sm(T.bring - 0.1, T.bring + 0.25, t);
  OM.g.scale.setScalar(Math.max(0.001, 1.5 * om * (1 + 0.25 * Math.sin(Math.min(1, om) * Math.PI))));
  OM.g.visible = om > 0.01;
  rOM.position.copy(wOM); rOM.material.opacity = sm(T.bring, T.bring + 0.2, t) * (1 - sm(T.s5 - 0.15, T.s5, t)) * pul;
  const inS4 = t >= T.s4 - 0.1 && t < T.s5;
  P.set({ x: GS[0], z: GS[1], h: face(GS, [CRB.x + 0.6, CRB.z]), t, vis: inS4, phone: sm(T.set - 0.5, T.set - 0.1, t) });
  P.hands[1].updateWorldMatrix(true, false); P.hands[1].getWorldPosition(hp);
  const gl = sm(T.set - 0.05, T.set + 0.25, t) * (1 - sm(T.s5 - 0.15, T.s5, t));
  greenLink.set(wOM, hp, gl * (0.75 + 0.25 * Math.sin(t * 9)));
  ph.userData.screen.material.color.set(GREEN).multiplyScalar(1.2 + 1.5 * gl);

  // ---- s5: green ring on the turned-away monitor ----
  rOff.position.copy(wHead);
  rOff.material.opacity = sm(T.wall, T.wall + 0.2, t) * (1 - sm(T.s6 - 0.15, T.s6, t)) * pul;

  // ---- s6: red ring on the shelf monitor over the bed ----
  rM2.position.copy(wM2);
  rM2.material.opacity = sm(T.crib - 0.1, T.crib + 0.1, t) * (1 - sm(T.s7 - 0.15, T.s7, t)) * pul;
  rM2.scale.setScalar(1 + 0.35 * flash(t, T.crib));
  M2.ledM.color.set(RED).multiplyScalar(0.8 + 1.5 * (0.5 + 0.5 * Math.sin(t * 6)));

  const { punch } = shoot(SH, t);
  for (const r of RINGS) r.quaternion.copy(camera.quaternion);
  uph.lookAt(camera.position);
  unclip();
  const spike = overlays(t);
  bloom.strength = 0.8 + 0.6 * punch * punch + spike;
});
