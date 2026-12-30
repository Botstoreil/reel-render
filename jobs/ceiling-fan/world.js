// NEVER SKIP THE CEILING FAN (Hidden Cam 70). Hotel room: bed with its headboard on the back wall, a ceiling fan hanging
// right over the bed: canopy, downrod, a dark centre cap (motor housing), four blades, a frosted light bowl under it and
// three screws on the cap's bottom ring. A tiny lens hole sits on the side of the cap, looking down at the pillow.
// s1 blades spin, red ring on the fan on "fan", sight line lens -> pillow on "bed?", ring on the cap on "center".
// s2 close under the cap, red ring on the cap on "cap", sight line on "down"..."bed", the cap flashes on "up".
// s3 close on the lens: ring on "hole", flash on "dot", the light bowl flashes on "light". s4 the blades slow and stop on
// "fan off", room lights dim on "lights", a flashlight from the bed shines up and sweeps the centre on "shine"...
// "center", the lens glints as the beam passes. s5 green rings: cap on "cap", bowl on "cover", the three screws on
// "screws". s6 close: glint + red ring on "glint", DON'T TOUCH IT on "touch", a green phone on "Call", ring on "desk".
// s7-s8 calm wide, fan stopped.
import { THREE, S, g, sm, flash, scene, camera, bloom, glow, box, VIOLET, RED, GREEN, WHITE, mSolid, beam, shoot, run } from "./kit.js";
import { title, cap, endCard, overlays } from "./extra.js";
import { room, solid, unclip } from "./parts.js";

room({ w: 10, d: 8, wallZ: -3 });
scene.fog.density = 0.014;
const mat = (hex, em = 0.25) => { const m = mSolid.clone(); m.color.set(hex).multiplyScalar(0.6); m.emissive.set(hex).multiplyScalar(em); return m; };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- timing (every word from words.json) ----------
const T = {
  fan1: g("s1", "fan"), bed1: g("s1", "bed"), center1: g("s1", "center"),
  s2: S.s2[0], cap2: g("s2", "cap"), down: g("s2", "down"), bed2: g("s2", "bed"), nobody: g("s2", "nobody"), up: g("s2", "up"),
  s3: S.s3[0], hole: g("s3", "hole"), dot: g("s3", "dot"), light3: g("s3", "light"), never: g("s3", "never"),
  s4: S.s4[0], fan4: g("s4", "fan"), lights: g("s4", "lights"), shine: g("s4", "shine"), center4: g("s4", "center"),
  s5: S.s5[0], cap5: g("s5", "cap"), cover: g("s5", "cover"), screws: g("s5", "screws"),
  s6: S.s6[0], glint: g("s6", "glint"), hole6: g("s6", "hole"), touch: g("s6", "touch"), call: g("s6", "call"), desk: g("s6", "desk"),
  s7: S.s7[0], s8: S.s8[0],
};

// ---------- walls + ceiling ----------
scene.add(box(0.1, 3.2, 8, -2.65, 1.6, 1.0, mat(0x15123f, 0.1), false));   // left wall
scene.add(box(0.1, 3.2, 8, 2.25, 1.6, 1.0, mat(0x1b1748, 0.12), false));   // right wall
scene.add(box(5.0, 0.05, 8, -0.2, 3.22, 1.0, mat(0x221d58, 0.14), false)); // ceiling

// ---------- bed, headboard on the back wall ----------
const BX = -0.5;
const bed = new THREE.Group(); scene.add(bed);
bed.add(box(1.6, 0.3, 2.0, BX, 0.15, -1.95, mat(0x4a40c0)), box(1.52, 0.18, 1.92, BX, 0.39, -1.95, mat(0xe8e4ff, 0.12)));
bed.add(box(1.6, 1.0, 0.08, BX, 0.5, -2.92, mat(0x2e2890)));                            // headboard
bed.add(box(0.55, 0.12, 0.32, BX - 0.38, 0.53, -2.68, mat(0xffffff, 0.2), false));       // pillows
bed.add(box(0.55, 0.12, 0.32, BX + 0.38, 0.53, -2.68, mat(0xffffff, 0.2), false));
bed.add(box(1.54, 0.04, 1.2, BX, 0.49, -1.45, mat(0x7d6cff, 0.25), false));            // blanket
solid(bed);
const P_PILLOW = V3(BX + 0.25, 0.62, -2.62);
scene.add(box(0.45, 0.5, 0.4, BX - 1.2, 0.25, -2.7, mat(0x5a4ce0, 0.28)));             // night stand
scene.add(box(0.45, 0.5, 0.4, BX + 1.2, 0.25, -2.7, mat(0x5a4ce0, 0.28)));             // night stand 2

// ---------- the ceiling fan, right over the bed ----------
const FX = BX, FZ = -1.9, CY = 2.72, CR = 0.16, CH = 0.14;                                // cap centre, radius, height
const FC = V3(FX, CY, FZ);
const bronze = mat(0x5a4a7a, 0.16);
scene.add(box(0.2, 0.05, 0.2, FX, 3.17, FZ, bronze, false));                             // canopy
scene.add(box(0.035, 0.38, 0.035, FX, 2.97, FZ, bronze, false));                         // downrod
const capM = new THREE.MeshStandardMaterial({ color: 0x241c34, roughness: 0.8, metalness: 0.1, emissive: new THREE.Color(0x120c22) });
const capMesh = new THREE.Mesh(new THREE.CylinderGeometry(CR, CR, CH, 40), capM); capMesh.position.copy(FC); scene.add(capMesh);
const rimM = glow(0x6a5ce0, 0.5);
const rim = new THREE.Mesh(new THREE.TorusGeometry(CR, 0.004, 6, 48), rimM); rim.rotation.x = Math.PI / 2; rim.position.set(FX, CY - CH / 2, FZ); scene.add(rim);
const blades = new THREE.Group(); blades.position.set(FX, CY + 0.02, FZ); scene.add(blades);
const bladeM = mat(0x8a6a48, 0.2);
for (let i = 0; i < 4; i++) {
  const arm = new THREE.Group(); arm.rotation.y = (i * Math.PI) / 2; blades.add(arm);
  arm.add(box(0.12, 0.02, 0.05, CR + 0.04, 0, 0, bronze, false));                       // blade iron
  const b = box(0.62, 0.014, 0.15, CR + 0.4, 0, 0, bladeM, false); b.rotation.x = 0.12; arm.add(b);
}
const bowlM = glow(0xfff0d8, 0.8);
const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.12, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), bowlM);
bowl.position.set(FX, CY - CH / 2 - 0.005, FZ); scene.add(bowl);
const BOWL = V3(FX, CY - CH / 2 - 0.07, FZ);
const screwM = glow(0xd8d0ff, 0.6);
const SCREWS = [0.6, 0.6 + 2.1, 0.6 + 4.2].map((a) => V3(FX + 0.14 * Math.sin(a + 0.5), CY - CH / 2 - 0.004, FZ + 0.14 * Math.cos(a + 0.5)));
for (const p of SCREWS) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.009, 10, 8), screwM); s.position.copy(p); scene.add(s); }
// the lens: a tiny dark hole on the side of the cap, facing the pillow side / the room
const LA = 0.55;
const LENS = V3(FX + (CR + 0.002) * Math.sin(LA), CY - 0.02, FZ + (CR + 0.002) * Math.cos(LA));
const lensDot = new THREE.Mesh(new THREE.SphereGeometry(0.009, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(0x000004), toneMapped: false }));
lensDot.position.copy(LENS); scene.add(lensDot);
const glintM = glow(WHITE, 2.4);
const glint = new THREE.Mesh(new THREE.SphereGeometry(0.005, 12, 8), glintM);
glint.position.set(FX + (CR + 0.008) * Math.sin(LA), LENS.y, FZ + (CR + 0.008) * Math.cos(LA)); scene.add(glint);

// lines, flashlight, phone
const sight = beam(RED, 3.0, 0.014);
const FL = V3(BX + 0.45, 0.95, -1.0);                                                    // flashlight, held on the bed
const flCore = beam(0xfff4dc, 1.0, 0.015), flWide = beam(0xfff4dc, 0.25, 0.07);
function bigPhone(hex) {
  const G = new THREE.Group(); G.add(box(0.12, 0.24, 0.018, 0, 0, 0, mat(0x1a1830, 0.1), false));
  const s = box(0.105, 0.21, 0.002, 0, 0, 0.01, glow(hex, 1.6), false); G.add(s); G.userData.screen = s; scene.add(G); return G;
}
const GPH = V3(BX + 0.55, 1.25, -1.1);
const gph = bigPhone(GREEN);

// rings (face the camera every frame)
const RINGS = [];
function ringOf(hex, r) {
  const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(2), toneMapped: false, transparent: true, opacity: 0, depthTest: false });
  const o = new THREE.Mesh(new THREE.TorusGeometry(r, 0.006, 8, 40), m); o.renderOrder = 21; scene.add(o); RINGS.push(o); return o;
}
const rFan = ringOf(RED, 0.55), rCap = ringOf(RED, 0.22), rLens = ringOf(RED, 0.04), rBowl = ringOf(RED, 0.16);
const gCap = ringOf(GREEN, 0.22), gBowl = ringOf(GREEN, 0.16), gS = SCREWS.map(() => ringOf(GREEN, 0.03)), rG = ringOf(GREEN, 0.15), rGlint = ringOf(RED, 0.04);

const LIGHTS = []; scene.traverse((o) => { if (o.isLight) LIGHTS.push([o, o.intensity]); });

// ---------- text ----------
title("NEVER SKIP THE CEILING FAN");
cap("s2", "cap", "IT LOOKS DOWN", RED);
cap("s2", "nobody", "NOBODY LOOKS UP", RED, { boom: 0.3 });
cap("s3", "hole", "A TINY HOLE", RED);
cap("s3", "never", "EASY TO MISS", RED, { boom: 0.3 });
cap("s4", "fan", "FAN OFF", GREEN);
cap("s4", "shine", "LIGHT IT UP", VIOLET, { boom: 0.3 });
cap("s5", "cap", "THE CAP", GREEN);
cap("s5", "cover", "LIGHT COVER", GREEN, { boom: 0.3 });
cap("s5", "screws", "THE SCREWS", GREEN);
cap("s6", "glint", "GLINT? HOLE?", RED, { boom: 0.3 });
cap("s6", "touch", "DON'T TOUCH IT", RED);
cap("s6", "call", "CALL THE DESK", GREEN, { boom: 0.3 });
endCard([["FAN OFF.", 1], ["LIGHT UP THE CENTER.", 1]]);

// ---------- shots: [cx, cy, cz, lookx, looky, lookz, fov] ----------
const st = (a, b = a) => [[0, a], [3, b]];
const WIDE = [0.7, 1.7, 2.6, -0.45, 1.5, -1.9, 64];
const UNDER = [FX + 0.55, 1.55, FZ + 0.75, FX, CY - 0.05, FZ, 46];                        // from the bed, looking up
const LENSC = [FX + 0.6, 2.0, FZ + 0.95, LENS.x, LENS.y - 0.03, LENS.z, 40];
const SH = [
  // s1: from the foot of the bed, the fan spinning over it, easing back to the wide
  { at: 0, K: [[0, [0.1, 1.3, 0.6, FX, 2.2, FZ, 56]], [3, [0.5, 1.55, 1.9, -0.45, 1.6, -1.9, 60]]] },
  // s2a: under the cap
  { at: T.s2, K: st(UNDER, [FX + 0.5, 1.6, FZ + 0.7, FX, CY - 0.05, FZ, 44]) },
  // s2b: wide, fan + bed, the sight line down
  { at: T.down - 0.15, K: st(WIDE, [0.65, 1.75, 2.45, -0.45, 1.5, -1.9, 62]) },
  // s3a: close on the lens hole
  { at: T.s3, K: st(LENSC, [FX + 0.56, 2.03, FZ + 0.9, LENS.x, LENS.y - 0.03, LENS.z, 38]) },
  // s3b: the light bowl
  { at: T.light3 - 0.15, K: st([FX + 0.45, 2.0, FZ + 0.6, FX, CY - 0.08, FZ, 40], [FX + 0.42, 2.02, FZ + 0.56, FX, CY - 0.08, FZ, 38]) },
  // s4: from behind the flashlight on the bed, looking up
  { at: T.s4, K: st([FX + 0.75, 1.05, FZ + 1.3, FX, CY - 0.1, FZ, 48], [FX + 0.7, 1.08, FZ + 1.2, FX, CY - 0.1, FZ, 46]) },
  // s5: under the cap: cap, bowl, screws
  { at: T.s5, K: st([FX + 0.6, 1.65, FZ + 0.8, FX, CY - 0.06, FZ, 46], [FX + 0.55, 1.7, FZ + 0.74, FX, CY - 0.06, FZ, 44]) },
  // s6a: close on the lens: glint
  { at: T.s6, K: st(LENSC, [FX + 0.56, 2.03, FZ + 0.9, LENS.x, LENS.y - 0.03, LENS.z, 37]) },
  // s6b: the phone, call the desk
  { at: T.call - 0.1, K: st([FX + 1.0, 1.45, -0.2, FX + 0.4, 1.5, -1.5, 54], [FX + 0.95, 1.45, -0.28, FX + 0.4, 1.5, -1.5, 52]) },
  // s7-s8: calm wide
  { at: T.s7, calm: 1, K: [[0, WIDE], [5, [0.65, 1.75, 2.45, -0.45, 1.5, -1.9, 62]]] },
];

const tmp = V3(0, 0, 0);
const W0 = 7.0;                                                                          // blade speed, rad/s
run("ceiling-fan", (t) => {
  const pul = 0.8 + 0.2 * Math.sin(t * 8);

  // ---- blades: spin until "fan off", then slow to a stop ----
  const tOff = T.fan4 + 0.1, slow = 0.9;
  const e = Math.min(1, Math.max(0, (t - tOff) / slow));
  blades.rotation.y = W0 * Math.min(t, tOff) + W0 * slow * (e - (e * e) / 2);

  // ---- s1: red ring on the fan, ring on the cap on "center" ----
  rFan.position.copy(FC); rFan.scale.set(1, 0.45, 1);
  rFan.material.opacity = sm(T.fan1 - 0.05, T.fan1 + 0.15, t) * (1 - sm(T.center1 - 0.2, T.center1, t)) * pul;
  rCap.position.copy(FC);
  rCap.material.opacity = Math.max(
    sm(T.center1 - 0.05, T.center1 + 0.12, t) * (1 - sm(T.s2 - 0.15, T.s2, t)),
    sm(T.cap2 - 0.05, T.cap2 + 0.12, t) * (1 - sm(T.down - 0.2, T.down, t))) * pul;
  rCap.scale.setScalar(1 + 0.3 * flash(t, T.center1) + 0.3 * flash(t, T.cap2));
  capM.emissive.set(0x120c22).multiplyScalar(1 + 4 * flash(t, T.up));

  // ---- sight line lens -> pillow: s1 on "bed?", s2 on "down"..."bed" ----
  const g1 = sm(T.bed1 - 0.05, T.bed1 + 0.3, t) * (1 - sm(T.center1 - 0.1, T.center1 + 0.05, t));
  const g2 = sm(T.down - 0.05, T.bed2 + 0.1, t);
  const grow = Math.max(g1, g2);
  const lineOn = Math.max(g1, g2 * (1 - sm(T.s3 - 0.1, T.s3 + 0.05, t)));
  sight.set(LENS, LENS.clone().lerp(P_PILLOW, grow), lineOn * (0.6 + 0.3 * Math.sin(t * 9) + 0.5 * flash(t, T.bed2)));

  // ---- s3: lens ring on "hole", flash on "dot", the bowl on "light" ----
  rLens.position.copy(LENS);
  rLens.material.opacity = sm(T.hole - 0.05, T.hole + 0.12, t) * (1 - sm(T.light3 - 0.25, T.light3 - 0.05, t)) * pul;
  rLens.scale.setScalar(1 + 0.4 * flash(t, T.hole) + 0.5 * flash(t, T.dot));
  rBowl.position.copy(BOWL);
  rBowl.material.opacity = sm(T.light3 - 0.05, T.light3 + 0.12, t) * (1 - sm(T.s4 - 0.2, T.s4, t)) * pul;

  // ---- s4: lights dim, flashlight up at the centre, lens glints as it passes ----
  const dark = sm(T.lights - 0.1, T.lights + 0.2, t) * (1 - sm(T.call - 0.1, T.s7 - 0.1, t));
  for (const [l, i0] of LIGHTS) l.intensity = i0 * (1 - 0.7 * dark);
  bowlM.color.set(0xfff0d8).multiplyScalar(0.8 * (1 - 0.85 * dark) + 1.2 * flash(t, T.light3) + 0.8 * flash(t, T.cover));
  const flOn = sm(T.shine - 0.15, T.shine + 0.05, t) * (1 - sm(T.s5 - 0.2, T.s5, t));
  const sw = sm(T.shine, T.center4 + 0.3, t);
  const ang = LA - 1.6 + 3.2 * sw;                                                       // the beam circles the cap side
  tmp.set(FX + CR * Math.sin(ang), CY - 0.03, FZ + CR * Math.cos(ang));
  flCore.set(FL, tmp, flOn * 0.7); flWide.set(FL, tmp, flOn * 0.22);
  const near = flOn * Math.max(0, 1 - Math.abs(ang - LA) / 0.35);

  // ---- s5: green rings on the cap, the cover, the screws ----
  gCap.position.copy(FC);
  gCap.material.opacity = sm(T.cap5 - 0.05, T.cap5 + 0.12, t) * (1 - sm(T.cover - 0.15, T.cover, t)) * pul;
  gBowl.position.copy(BOWL);
  gBowl.material.opacity = sm(T.cover - 0.05, T.cover + 0.12, t) * (1 - sm(T.screws - 0.15, T.screws, t)) * pul;
  gS.forEach((r, i) => {
    r.position.copy(SCREWS[i]);
    r.material.opacity = sm(T.screws - 0.05 + 0.08 * i, T.screws + 0.12 + 0.08 * i, t) * (1 - sm(T.s6 - 0.3, T.s6 - 0.05, t)) * pul;
    r.scale.setScalar(1 + 0.5 * flash(t, T.screws + 0.08 * i));
  });
  screwM.color.set(0xd8d0ff).multiplyScalar(0.6 + 1.5 * flash(t, T.screws));

  // ---- s6: glint, phone, ring on "desk" ----
  const gl = Math.max(near, sm(T.glint - 0.15, T.glint, t) * (1 - sm(T.call - 0.2, T.call, t)));
  glint.visible = gl > 0.01;
  glint.scale.setScalar(Math.max(0.001, gl * (0.7 + 0.35 * Math.abs(Math.sin(t * 11)) + 0.9 * flash(t, T.glint) + 0.6 * flash(t, T.hole6))));
  rGlint.position.copy(LENS);
  rGlint.material.opacity = sm(T.glint - 0.05, T.glint + 0.12, t) * (1 - sm(T.call - 0.25, T.call - 0.05, t)) * pul;
  rGlint.scale.setScalar(1 + 0.5 * flash(t, T.glint) + 0.4 * flash(t, T.touch));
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
