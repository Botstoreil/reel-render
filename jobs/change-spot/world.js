// NEVER CHANGE BEFORE YOU CHECK THE ROOM (Hidden Cam 60). Rental bedroom: a tall mirror against the back wall on the left with a
// floor spot in front of it (where you change), the bed on the right. Facing that spot: a shelf on the left wall with a small box,
// a wall clock on the back wall and a plug-in charger low on the back wall (with a tiny dark lens).
// s1 wide: mirror + bed, red zone on the spot on "change". s2 violet scan over the bed on "bed", then the mirror spot glows red on
// "mirror". s3 red sight lines from the shelf box, the clock and the charger to the spot, each on its word. s4 green zone on the
// spot on "stand", violet lines from the spot out to the three things on "faces". s5 the room goes dark on "off", a phone
// flashlight beam sweeps from the spot and lands on the charger, its lens glints on "glint" and keeps glinting ("stays put"),
// violet ring on "warning". s6 a cloth drops over the charger on "cover", the guest's green phone floats up on "host". s7-s8 calm wide.
import { THREE, S, g, sm, flash, scene, camera, bloom, glow, box, patch, VIOLET, RED, GREEN, WHITE, mSolid, beam, shoot, run } from "./kit.js";
import { title, cap, endCard, overlays } from "./extra.js";
import { room, solid, unclip } from "./parts.js";

room({ w: 10, d: 8, wallZ: -3 });
scene.fog.density = 0.016;
const mat = (hex, em = 0.25) => { const m = mSolid.clone(); m.color.set(hex).multiplyScalar(0.6); m.emissive.set(hex).multiplyScalar(em); return m; };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- timing (every word from words.json) ----------
const T = {
  change1: g("s1", "change"), room1: g("s1", "room"),
  s2: S.s2[0], bed: g("s2", "bed"), then: g("s2", "then"), mirror: g("s2", "mirror"),
  s3: S.s3[0], face3: g("s3", "face"), shelf: g("s3", "shelf"), clock: g("s3", "clock"), charger: g("s3", "charger"),
  s4: S.s4[0], stand: g("s4", "stand"), look: g("s4", "look"), faces: g("s4", "faces"),
  s5: S.s5[0], lights: g("s5", "lights"), off: g("s5", "off"), flashlight: g("s5", "flashlight"), glint: g("s5", "glint"), stays: g("s5", "stays"), warning: g("s5", "warning"),
  s6: S.s6[0], cover: g("s6", "cover"), tell: g("s6", "tell"), host: g("s6", "host"),
  s7: S.s7[0], s8: S.s8[0],
};

// ---------- left wall + ceiling lamp ----------
scene.add(box(0.1, 3.2, 8, -2.65, 1.6, 1.0, mat(0x15123f, 0.1), false));
const lampM = glow(0xfff0d8, 0.8);
scene.add(box(0.5, 0.04, 0.5, 0, 3.15, -0.8, lampM, false));

// ---------- tall mirror against the back wall (left) ----------
const MX = -1.2;
const mirFrame = box(0.6, 1.6, 0.05, MX, 0.95, -2.95, mat(0xd8b060, 0.35), false); scene.add(mirFrame);
function mirTex() {
  const c = document.createElement("canvas"); c.width = 128; c.height = 340; const x = c.getContext("2d");
  const gr = x.createLinearGradient(0, 0, 128, 340); gr.addColorStop(0, "#6f86c8"); gr.addColorStop(0.5, "#2c3a78"); gr.addColorStop(1, "#5d73b8");
  x.fillStyle = gr; x.fillRect(0, 0, 128, 340);
  x.strokeStyle = "rgba(255,255,255,0.85)"; x.lineWidth = 9; x.beginPath(); x.moveTo(20, 120); x.lineTo(100, 40); x.stroke();
  x.lineWidth = 5; x.beginPath(); x.moveTo(30, 160); x.lineTo(110, 80); x.stroke();
  x.lineWidth = 4; x.beginPath(); x.moveTo(25, 300); x.lineTo(95, 230); x.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const mirM = new THREE.MeshBasicMaterial({ map: mirTex(), toneMapped: false });
const mir = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 1.48), mirM); mir.position.set(MX, 0.95, -2.92); scene.add(mir);
solid(mirFrame);

// the spot in front of the mirror where you change
const SPOT = V3(MX, 0, -1.95);
const SPOT_EYE = V3(MX, 1.35, -1.95);
const zRed = patch(0.9, 0.7, RED, 1.6); zRed.position.set(SPOT.x, 0.03, SPOT.z);
const zGreen = patch(0.9, 0.7, GREEN, 1.6); zGreen.position.set(SPOT.x, 0.035, SPOT.z);

// ---------- bed on the right, along x ----------
const BED = V3(1.4, 0.45, -0.9);
const bed = new THREE.Group(); scene.add(bed);
bed.add(box(2.1, 0.3, 1.4, BED.x, 0.15, BED.z, mat(0x4a40c0)), box(2.0, 0.18, 1.32, BED.x, 0.39, BED.z, mat(0xe8e4ff, 0.12)));
bed.add(box(0.35, 0.12, 0.8, BED.x + 0.78, 0.53, BED.z, mat(0xffffff, 0.2), false), box(0.08, 0.95, 1.4, BED.x + 1.08, 0.48, BED.z, mat(0x2e2890)));
bed.add(box(1.1, 0.04, 1.34, BED.x - 0.35, 0.49, BED.z, mat(0x7d6cff, 0.25), false)); // blanket
solid(bed);
// violet scan bar that sweeps over the bed in s2
const scan = box(0.05, 0.02, 1.45, BED.x - 1.0, 0.56, BED.z, glow(VIOLET, 2.4), false); scene.add(scan);

// ---------- what faces the spot ----------
// small wall shelf on the back wall (right of the mirror) with a little box and a plant pot
const SHELF = V3(0.6, 1.15, -2.82);
scene.add(box(0.7, 0.04, 0.3, SHELF.x, SHELF.y, SHELF.z, mat(0x5a4ce0, 0.3), false));
const sBox = box(0.16, 0.18, 0.14, SHELF.x - 0.12, SHELF.y + 0.11, SHELF.z + 0.03, mat(0x2a2660, 0.2), false); scene.add(sBox);
scene.add(box(0.12, 0.14, 0.12, SHELF.x + 0.18, SHELF.y + 0.09, SHELF.z, mat(0xd8b060, 0.3), false), box(0.2, 0.14, 0.16, SHELF.x + 0.18, SHELF.y + 0.23, SHELF.z, mat(0x3dbf7a, 0.35), false));
const P_SHELF = V3(SHELF.x - 0.12, SHELF.y + 0.13, SHELF.z + 0.11);
// wall clock on the back wall
function clockTex() {
  const c = document.createElement("canvas"); c.width = 256; c.height = 256; const x = c.getContext("2d");
  x.fillStyle = "#e8e4ff"; x.beginPath(); x.arc(128, 128, 120, 0, Math.PI * 2); x.fill();
  x.fillStyle = "#1b1650"; x.beginPath(); x.arc(128, 128, 104, 0, Math.PI * 2); x.fill();
  x.strokeStyle = "#ffffff"; x.lineCap = "round";
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; x.lineWidth = 6; x.beginPath(); x.moveTo(128 + 84 * Math.sin(a), 128 - 84 * Math.cos(a)); x.lineTo(128 + 96 * Math.sin(a), 128 - 96 * Math.cos(a)); x.stroke(); }
  x.lineWidth = 10; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + 45, 128 - 30); x.stroke();
  x.lineWidth = 7; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 - 10, 128 - 78); x.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const P_CLOCK = V3(-0.25, 1.6, -2.93);
const clockM = new THREE.MeshBasicMaterial({ map: clockTex(), toneMapped: false, transparent: true });
const clock = new THREE.Mesh(new THREE.CircleGeometry(0.22, 40), clockM); clock.position.copy(P_CLOCK); scene.add(clock);
// charger in a socket low on the back wall, a tiny lens on its face
const SOCK = V3(0.05, 0.42, -2.94);
scene.add(box(0.14, 0.18, 0.02, SOCK.x, SOCK.y, SOCK.z + 0.01, mat(0xe8e4ff, 0.3), false));
const charger = box(0.1, 0.12, 0.07, SOCK.x, SOCK.y, SOCK.z + 0.06, mat(0xe8e4ff, 0.35), false); scene.add(charger);
const P_CHG = V3(SOCK.x, SOCK.y + 0.02, SOCK.z + 0.1);
const lensM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0x30306a), toneMapped: false });
const lens = new THREE.Mesh(new THREE.SphereGeometry(0.009, 12, 8), lensM); lens.position.copy(P_CHG); scene.add(lens);
const glint = new THREE.Mesh(new THREE.SphereGeometry(0.02, 12, 8), glow(WHITE, 3)); glint.position.copy(P_CHG); glint.position.z += 0.005; scene.add(glint);
const TARGETS = [P_SHELF, P_CLOCK, P_CHG];

// the cloth that drops over the charger in s6
const cloth = box(0.26, 0.3, 0.04, SOCK.x, SOCK.y, SOCK.z + 0.12, mat(0x3dbf7a, 0.35), false); scene.add(cloth);

// red sight lines (things -> spot), violet look lines (spot -> things), the flashlight
const redL = TARGETS.map(() => beam(RED, 1.4, 0.012));
const vioL = TARGETS.map(() => beam(VIOLET, 1.6, 0.012));
const FL = V3(MX + 0.15, 1.2, -1.85);
const flPhone = box(0.08, 0.15, 0.012, FL.x, FL.y, FL.z, mat(0x1a1830, 0.1), false); scene.add(flPhone);
const flDot = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 6), glow(WHITE, 3)); scene.add(flDot);
const flCore = beam(0xfff4dc, 1.0, 0.015), flWide = beam(0xfff4dc, 0.25, 0.07);

// the guest's own phone (green), floats up by the spot in s6
function bigPhone(hex) {
  const G = new THREE.Group(); G.add(box(0.12, 0.24, 0.018, 0, 0, 0, mat(0x1a1830, 0.1), false));
  const s = box(0.105, 0.21, 0.002, 0, 0, 0.01, glow(hex, 1.6), false); G.add(s); G.userData.screen = s; scene.add(G); return G;
}
const GPH = V3(-0.45, 1.05, -2.05);
const gph = bigPhone(GREEN);

// rings (face the camera every frame)
const RINGS = [];
function ringOf(hex, r) {
  const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(2), toneMapped: false, transparent: true, opacity: 0, depthTest: false });
  const o = new THREE.Mesh(new THREE.TorusGeometry(r, 0.006, 8, 40), m); o.renderOrder = 21; scene.add(o); RINGS.push(o); return o;
}
const rShelf = ringOf(RED, 0.16), rClock = ringOf(RED, 0.28), rChg = ringOf(RED, 0.12), rWarn = ringOf(VIOLET, 0.08), rG = ringOf(GREEN, 0.2);

// all scene lights, dimmed on "off"
const LIGHTS = []; scene.traverse((o) => { if (o.isLight) LIGHTS.push([o, o.intensity]); });

// ---------- text ----------
title("NEVER CHANGE BEFORE YOU CHECK");
cap("s2", "bed", "BED: CHECKED", RED);
cap("s2", "mirror", "CHANGE HERE?", RED, { boom: 0.3 });
cap("s3", "face", "FACING YOU", RED);
cap("s3", "charger", "EVEN A CHARGER", RED, { boom: 0.3 });
cap("s4", "stand", "STAND THERE", GREEN);
cap("s4", "faces", "WHAT FACES YOU?", VIOLET, { boom: 0.3 });
cap("s5", "lights", "LIGHTS OFF", GREEN);
cap("s5", "glint", "STEADY GLINT?", VIOLET, { boom: 0.3 });
cap("s5", "warning", "THAT'S A WARNING", GREEN);
cap("s6", "cover", "COVER IT", GREEN);
cap("s6", "host", "TELL THE HOST", VIOLET, { boom: 0.3 });
endCard([["CHECK FIRST.", 1], ["THEN CHANGE.", 1]]);

// ---------- shots: [cx, cy, cz, lookx, looky, lookz, fov] ----------
const st = (a, b = a) => [[0, a], [3, b]];
const WIDE = [1.3, 2.2, 1.6, -0.45, 0.75, -2.0, 56];
const SH = [
  { at: 0, K: [[0, [0.9, 1.9, 0.9, -0.9, 0.8, -2.3, 52]], [3.1, [0.6, 1.75, 0.5, -1.0, 0.8, -2.4, 50]]] },
  // s2a: the bed being checked
  { at: T.s2, K: st([0.4, 1.9, 1.0, 1.3, 0.45, -0.95, 50], [0.5, 1.85, 0.9, 1.3, 0.45, -0.95, 48]) },
  // s2b: turn to the mirror spot
  { at: T.then - 0.1, K: st([0.2, 1.6, 0.0, -1.15, 0.7, -2.4, 50], [0.1, 1.55, -0.1, -1.15, 0.7, -2.4, 48]) },
  // s3: from behind the bed side, the spot + shelf + clock + charger
  { at: T.s3, K: st([0.3, 1.5, 1.2, -0.25, 0.95, -2.9, 60], [0.25, 1.48, 1.0, -0.25, 0.95, -2.9, 59]) },
  // s4a: high over the spot, green zone
  { at: T.s4, K: st([-0.4, 2.5, 0.0, -1.2, 0.2, -2.0, 52], [-0.45, 2.45, -0.05, -1.2, 0.2, -2.0, 50]) },
  // s4b: wide, violet lines out from the spot
  { at: T.look - 0.1, K: st([0.2, 1.6, 1.1, -0.3, 0.95, -2.9, 60], [0.15, 1.58, 0.95, -0.3, 0.95, -2.9, 59]) },
  // s5a: dark room, flashlight sweep from the spot
  { at: T.s5, K: st([0.25, 1.45, 0.6, -0.3, 1.0, -2.9, 58], [0.2, 1.4, 0.4, -0.2, 0.9, -2.9, 56]) },
  // s5b: close on the charger, the glint
  { at: T.glint - 0.15, K: st([-0.3, 0.85, -1.75, 0.05, 0.5, -2.95, 46], [-0.3, 0.83, -1.85, 0.05, 0.5, -2.95, 43]) },
  // s6: the cloth over the charger, the green phone
  { at: T.s6, K: st([0.45, 1.2, -0.7, -0.15, 0.75, -2.8, 54], [0.5, 1.22, -0.55, -0.15, 0.78, -2.8, 56]) },
  // s7-s8: calm wide
  { at: T.s7, calm: 1, K: [[0, WIDE], [5, [1.4, 2.25, 1.7, -0.45, 0.8, -2.0, 56]]] },
];

const AIM = [P_SHELF, P_CLOCK, P_CHG];
const tmp = V3(0, 0, 0);
run("change-spot", (t) => {
  const pul = 0.8 + 0.2 * Math.sin(t * 8);

  // ---- s1: red zone on the spot on "change"; s2 again on "mirror" ----
  const zr = sm(T.change1 - 0.05, T.change1 + 0.15, t) * (1 - sm(T.s2 - 0.1, T.s2 + 0.05, t))
    + sm(T.mirror - 0.05, T.mirror + 0.15, t) * (1 - sm(T.s4 - 0.1, T.s4 + 0.05, t));
  zRed.set(Math.min(1, zr) * (0.75 + 0.25 * Math.sin(t * 7)));
  zRed.scale.setScalar(1 + 0.25 * flash(t, T.mirror));

  // ---- s2: violet scan bar sweeps across the bed on "bed" ----
  const sc = sm(T.s2 + 0.1, T.then, t);
  scan.position.x = BED.x - 1.0 + 2.0 * sc;
  scan.visible = t > T.s2 + 0.05 && t < T.then + 0.1;

  // ---- s3: red sight lines from each thing to the spot, on its word ----
  const endWrong = 1 - sm(T.s4 - 0.15, T.s4, t);
  const onT = [T.shelf, T.clock, T.charger];
  [rShelf, rClock, rChg].forEach((r, i) => {
    const a = sm(onT[i] - 0.05, onT[i] + 0.12, t) * endWrong;
    r.position.copy(AIM[i]); r.material.opacity = a * pul; r.scale.setScalar(1 + 0.4 * flash(t, onT[i]));
    redL[i].set(AIM[i], SPOT_EYE, a * (0.6 + 0.3 * Math.sin(t * 9 + i)));
  });

  // ---- s4: green zone on "stand", violet lines out from the spot on "faces" ----
  zGreen.set(sm(T.stand - 0.05, T.stand + 0.15, t) * (1 - sm(T.s5 - 0.1, T.s5 + 0.1, t)) * (0.8 + 0.2 * Math.sin(t * 6)));
  zGreen.scale.setScalar(1 + 0.2 * flash(t, T.stand));
  const vl = sm(T.faces - 0.1, T.faces + 0.2, t) * (1 - sm(T.s5 - 0.15, T.s5, t));
  vioL.forEach((b, i) => b.set(SPOT_EYE, AIM[i], vl * (0.7 + 0.3 * Math.sin(t * 9 + i))));

  // ---- s5: lights off, flashlight sweep that lands on the charger ----
  const dark = sm(T.off - 0.1, T.off + 0.15, t) * (1 - sm(T.cover + 0.2, T.s7 - 0.1, t));
  for (const [l, i0] of LIGHTS) l.intensity = i0 * (1 - 0.72 * dark);
  lampM.color.set(0xfff0d8).multiplyScalar(0.8 * (1 - 0.9 * dark));
  mirM.color.setScalar(1 - 0.65 * dark);
  const flOn = sm(T.flashlight - 0.05, T.flashlight + 0.12, t) * (1 - sm(T.s6 - 0.1, T.s6 + 0.1, t));
  flPhone.visible = t > T.s5 && t < T.s6 + 0.1;
  flDot.position.set(FL.x, FL.y + 0.05, FL.z - 0.01); flDot.visible = flOn > 0.01;
  // sweep: shelf -> clock -> charger, holds on the charger from "glint"
  const u = sm(T.flashlight, T.glint - 0.1, t);
  if (u < 0.5) tmp.copy(P_SHELF).lerp(P_CLOCK, u * 2); else tmp.copy(P_CLOCK).lerp(P_CHG, (u - 0.5) * 2);
  tmp.x += 0.04 * Math.sin(t * 3) * (1 - u);
  const closeK = 1 - 0.7 * sm(T.glint - 0.2, T.glint - 0.1, t);
  flCore.set(flDot.position, tmp, flOn * 0.7 * closeK); flWide.set(flDot.position, tmp, flOn * 0.25 * closeK);

  // the glint: appears when the beam reaches the charger, stays put, then the cloth hides it
  const onChg = sm(T.glint - 0.12, T.glint, t) * (1 - sm(T.cover + 0.1, T.cover + 0.3, t));
  glint.visible = onChg > 0.01;
  glint.scale.setScalar(Math.max(0.001, onChg * (0.6 + 0.35 * Math.abs(Math.sin(t * 11)) + 0.8 * flash(t, T.glint) + 0.5 * flash(t, T.stays))));
  rWarn.position.copy(P_CHG);
  rWarn.material.opacity = sm(T.warning - 0.05, T.warning + 0.1, t) * (1 - sm(T.cover - 0.05, T.cover + 0.1, t)) * pul;
  rWarn.scale.setScalar(1 + 0.5 * flash(t, T.warning));

  // ---- s6: the cloth drops over the charger, the guest's phone floats up ----
  const cd = sm(T.cover - 0.05, T.cover + 0.25, t);
  cloth.visible = cd > 0.01;
  cloth.position.y = SOCK.y + 0.7 * (1 - cd);
  const gA = sm(T.tell - 0.1, T.tell + 0.15, t) * (1 - sm(T.s7 - 0.15, T.s7, t));
  gph.visible = gA > 0.01; gph.scale.setScalar(Math.max(0.001, 1.3 * gA));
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
