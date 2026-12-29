// NEVER SKIP THE LIVING ROOM (Hidden Cam 64). Living room at night: an opened sofa bed in the middle facing the back wall, its
// pillow at the backrest end. On the back wall: a TV on a low stand (left), a small speaker on the stand (right of the TV), a
// Wi-Fi router on a wall shelf (right); the bedroom door far left. s1 red ring on the sofa bed on "sofa". s2 green ring on the
// bedroom door on "bedroom" (BEDROOM: CHECKED), red ring back on the sofa on "here". s3 violet rings pop on the TV / speaker /
// router on their words. s4 pillow POV ("sit"), then a side shot on "faces": red sight lines from all three to the pillow.
// s5 lights off on "off", phone flashlight sweeps TV -> router -> speaker. s6 close: the speaker's lens glints, a cloth drops
// over it on "cover" (its line goes), green phone on "host". s7-s8 calm wide, speaker covered.
import { THREE, S, g, sm, flash, scene, camera, bloom, glow, box, tube, VIOLET, RED, GREEN, WHITE, mSolid, beam, shoot, run } from "./kit.js";
import { title, cap, endCard, overlays } from "./extra.js";
import { room, door, solid, unclip } from "./parts.js";

room({ w: 10, d: 8, wallZ: -3 });
scene.fog.density = 0.014;
const mat = (hex, em = 0.25) => { const m = mSolid.clone(); m.color.set(hex).multiplyScalar(0.6); m.emissive.set(hex).multiplyScalar(em); return m; };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- timing (every word from words.json) ----------
const T = {
  sofa1: g("s1", "sofa"),
  s2: S.s2[0], bedroom: g("s2", "bedroom"), here: g("s2", "here"),
  s3: S.s3[0], gadgets: g("s3", "gadgets"), tv: g("s3", "tv"), speaker: g("s3", "speaker"), router: g("s3", "router"),
  s4: S.s4[0], sit: g("s4", "sit"), faces: g("s4", "faces"),
  s5: S.s5[0], off: g("s5", "off"), sweep: g("s5", "sweep"), flashlight: g("s5", "flashlight"),
  s6: S.s6[0], glint: g("s6", "glint"), cover: g("s6", "cover"), tell: g("s6", "tell"), host: g("s6", "host"),
  s7: S.s7[0], s8: S.s8[0],
};

// ---------- ceiling lamp ----------
const lampM = glow(0xfff0d8, 0.8);
scene.add(box(0.5, 0.04, 0.5, 0.2, 3.15, -0.4, lampM, false));

// ---------- bedroom door, far left on the back wall ----------
const DOOR = V3(-1.75, 0, -2.95);
scene.add(door(DOOR.x, DOOR.z));
const P_DOOR = V3(DOOR.x, 1.1, DOOR.z + 0.1);

// ---------- TV stand + TV ----------
const stand = box(1.8, 0.45, 0.45, 0.05, 0.225, -2.75, mat(0x5a4ce0, 0.28)); scene.add(stand); solid(stand);
const TV = V3(-0.25, 0.8, -2.85);
scene.add(box(0.2, 0.06, 0.14, TV.x, 0.48, TV.z + 0.05, mat(0x23203f, 0.18), false));
scene.add(box(0.95, 0.54, 0.04, TV.x, TV.y, TV.z, mat(0x1a1830, 0.12), false));
const tvScreen = box(0.9, 0.49, 0.004, TV.x, TV.y, TV.z + 0.022, glow(0x2a3a8a, 0.55), false); scene.add(tvScreen);
const LENS_TV = V3(TV.x, TV.y + 0.255, TV.z + 0.024);

// ---------- speaker on the stand (front = +z) ----------
const SP = V3(0.5, 0.6, -2.7);
scene.add(box(0.18, 0.3, 0.16, SP.x, SP.y, SP.z, mat(0x23203f, 0.18), false));
scene.add(box(0.15, 0.2, 0.004, SP.x, SP.y - 0.02, SP.z + 0.081, mat(0x3a3470, 0.3), false)); // grille
scene.add(box(0.018, 0.01, 0.005, SP.x - 0.05, SP.y + 0.12, SP.z + 0.082, glow(0x60b0ff, 2.0), false)); // status LED
const LENS_SP = V3(SP.x + 0.035, SP.y + 0.1, SP.z + 0.084);
const lensSp = new THREE.Mesh(new THREE.SphereGeometry(0.007, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(0x08081a), toneMapped: false }));
lensSp.position.copy(LENS_SP); scene.add(lensSp);
const glint = new THREE.Mesh(new THREE.SphereGeometry(0.006, 12, 8), glow(WHITE, 2.2)); glint.position.copy(LENS_SP); glint.position.z += 0.003; scene.add(glint);
// cloth that drops over it
// a thin towel: a top sheet and three hanging panels (not a solid block)
const cloth = new THREE.Group(); scene.add(cloth);
const clothM = mat(0xdcd6ff, 0.22);
cloth.add(box(0.27, 0.008, 0.25, 0, 0.165, 0, clothM, false));        // over the top
cloth.add(box(0.27, 0.34, 0.008, 0, 0.0, 0.125, clothM, false));       // front, hangs past the lens
cloth.add(box(0.008, 0.3, 0.25, -0.135, 0.02, 0, clothM, false), box(0.008, 0.3, 0.25, 0.135, 0.02, 0, clothM, false));
cloth.children[1].rotation.x = -0.06;

// ---------- router on a wall shelf ----------
const RT = V3(1.0, 1.4, -2.85);
scene.add(box(0.46, 0.03, 0.26, RT.x, RT.y - 0.045, RT.z, mat(0x5a4ce0, 0.28), false));
scene.add(box(0.32, 0.06, 0.18, RT.x, RT.y, RT.z, mat(0x23203f, 0.18), false));
scene.add(tube([RT.x - 0.12, RT.y + 0.03, RT.z - 0.06], [RT.x - 0.15, RT.y + 0.26, RT.z - 0.06], 0.015, mat(0x23203f, 0.18)));
scene.add(tube([RT.x + 0.12, RT.y + 0.03, RT.z - 0.06], [RT.x + 0.15, RT.y + 0.26, RT.z - 0.06], 0.015, mat(0x23203f, 0.18)));
for (let i = 0; i < 4; i++) scene.add(box(0.014, 0.008, 0.004, RT.x - 0.09 + 0.05 * i, RT.y, RT.z + 0.092, glow(GREEN, 2.0), false));
const LENS_RT = V3(RT.x + 0.12, RT.y, RT.z + 0.093);

// ---------- the opened sofa bed, facing the wall ----------
const SB = V3(0.15, 0, 0.3);
const sofa = new THREE.Group(); scene.add(sofa);
sofa.add(box(1.9, 0.32, 2.0, SB.x, 0.16, SB.z, mat(0x4a40c0)));                    // frame
sofa.add(box(1.8, 0.14, 1.85, SB.x, 0.39, SB.z - 0.05, mat(0xe8e4ff, 0.12)));     // mattress
sofa.add(box(1.9, 0.9, 0.26, SB.x, 0.76, SB.z + 1.05, mat(0x2e2890)));             // backrest (tall, reads as a sofa)
sofa.add(box(0.86, 0.42, 0.14, SB.x - 0.45, 0.78, SB.z + 0.86, mat(0x5a50d8, 0.22)), box(0.86, 0.42, 0.14, SB.x + 0.45, 0.78, SB.z + 0.86, mat(0x5a50d8, 0.22))); // back cushions
sofa.add(box(0.2, 0.7, 0.7, SB.x - 1.05, 0.5, SB.z + 0.8, mat(0x3a34b0)), box(0.2, 0.7, 0.7, SB.x + 1.05, 0.5, SB.z + 0.8, mat(0x3a34b0))); // arms
sofa.add(box(0.7, 0.12, 0.34, SB.x, 0.52, SB.z + 0.66, mat(0xffffff, 0.2), false)); // pillow
sofa.add(box(1.7, 0.04, 1.1, SB.x, 0.48, SB.z - 0.35, mat(0x7d6cff, 0.25), false)); // blanket
solid(sofa);
const P_SOFA = V3(SB.x, 0.75, SB.z + 0.1);
const P_HEAD = V3(SB.x, 0.66, SB.z + 0.62);

// sight lines, flashlight, guest phone
const lines = [beam(RED, 3.0, 0.012), beam(RED, 3.0, 0.012), beam(RED, 3.0, 0.012)];
const LENSES = [LENS_TV, LENS_RT, LENS_SP];
const FL = V3(0.2, 0.95, 0.75); // at the pillow, behind the s5 camera
const flDot = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 6), glow(WHITE, 3)); flDot.position.copy(FL); flDot.visible = false; scene.add(flDot);
const flCore = beam(0xfff4dc, 1.0, 0.015), flWide = beam(0xfff4dc, 0.25, 0.08);
function bigPhone(hex) {
  const G = new THREE.Group(); G.add(box(0.12, 0.24, 0.018, 0, 0, 0, mat(0x1a1830, 0.1), false));
  const s = box(0.105, 0.21, 0.002, 0, 0, 0.01, glow(hex, 1.6), false); G.add(s); G.userData.screen = s; scene.add(G); return G;
}
const GPH = V3(0.8, 1.0, -2.35);
const gph = bigPhone(GREEN);

// rings (face the camera every frame)
const RINGS = [];
function ringOf(hex, r) {
  const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(2), toneMapped: false, transparent: true, opacity: 0, depthTest: false });
  const o = new THREE.Mesh(new THREE.TorusGeometry(r, 0.008, 8, 40), m); o.renderOrder = 21; scene.add(o); RINGS.push(o); return o;
}
const rSofa = ringOf(RED, 0.75), rDoor = ringOf(GREEN, 0.45), rTv = ringOf(VIOLET, 0.42), rSp = ringOf(VIOLET, 0.17), rRt = ringOf(VIOLET, 0.24);
const rGlint = ringOf(RED, 0.04), rG = ringOf(GREEN, 0.2);

// all scene lights, dimmed on "off"
const LIGHTS = []; scene.traverse((o) => { if (o.isLight) LIGHTS.push([o, o.intensity]); });

// ---------- text ----------
title("NEVER SKIP THE LIVING ROOM");
cap("s2", "bedroom", "BEDROOM: CHECKED", GREEN);
cap("s2", "here", "SOFA BED?", RED, { boom: 0.3 });
cap("s3", "gadgets", "FULL OF GADGETS", VIOLET);
cap("s3", "tv", "TV. SPEAKER. ROUTER.", VIOLET, { boom: 0.2 });
cap("s4", "sit", "SIT WHERE YOU SLEEP", VIOLET);
cap("s4", "faces", "WHAT FACES YOU?", RED, { boom: 0.3 });
cap("s5", "off", "LIGHTS OFF", GREEN);
cap("s5", "sweep", "SWEEP EACH ONE", VIOLET, { boom: 0.2 });
cap("s6", "glint", "STEADY GLINT?", RED, { boom: 0.3 });
cap("s6", "cover", "COVER IT", GREEN);
cap("s6", "host", "TELL THE HOST", GREEN, { boom: 0.3 });
endCard([["YOU SLEEP HERE.", 1], ["SO CHECK HERE.", 1]]);

// ---------- shots: [cx, cy, cz, lookx, looky, lookz, fov] ----------
const st = (a, b = a) => [[0, a], [3, b]];
// side-front of the sofa bed (never behind the backrest): pillow, mattress and the wall in one frame
const WIDE = [2.6, 2.1, 1.1, -0.05, 0.65, -1.1, 60];
const GAD = (z, f) => [0.22, 1.25, z, 0.22, 1.05, -2.8, f]; // straight at the wall: TV, speaker, router
const SH = [
  // s1: close on the pillow end, pulls back to the side-front wide
  // (from the foot end, so the backrest, cushions and arms stay in frame: it reads as a sofa)
  { at: 0, K: [[0, [1.0, 1.15, -0.4, 0.15, 0.62, 0.8, 50]], [2.6, [1.9, 1.95, -1.85, 0.15, 0.6, 0.75, 58]]] },
  // s2: wide from the right, door on the left, sofa bed in front
  { at: T.s2, K: st([2.7, 2.3, 1.2, -0.75, 0.8, -1.4, 64], [2.6, 2.25, 1.1, -0.75, 0.8, -1.4, 63]) },
  // s3: straight at the wall from over the mattress
  { at: T.s3, K: st(GAD(0.75, 64), GAD(0.6, 63)) },
  // s4a: pillow POV (lower, from the pillow)
  { at: T.s4, K: st([0.22, 0.98, 0.85, 0.22, 0.95, -2.8, 52], [0.22, 0.97, 0.75, 0.22, 0.95, -2.8, 51]) },
  // s4b: high from behind the pillow: the lines run from the wall (top) down to the pillow (bottom)
  { at: T.faces - 0.1, K: st([1.0, 3.6, 2.4, 0.2, 0.6, -1.1, 64], [0.95, 3.55, 2.3, 0.2, 0.6, -1.1, 63]) },
  // s5: dark, straight at the wall, flashlight sweep
  { at: T.s5, K: st(GAD(0.7, 64), GAD(0.55, 63)) },
  // s6a: close on the speaker, the glint
  { at: T.s6, K: st([0.63, 0.82, -1.95, 0.5, 0.66, -2.65, 40], [0.61, 0.8, -2.02, 0.5, 0.66, -2.65, 38]) },
  // s6b: covered, green phone
  { at: T.cover - 0.1, K: st([0.75, 1.2, -1.0, 0.6, 0.85, -2.6, 52], [0.73, 1.18, -1.1, 0.6, 0.85, -2.6, 51]) },
  // s7-s8: calm wide
  { at: T.s7, calm: 1, K: [[0, WIDE], [5, [2.7, 2.15, 1.25, -0.05, 0.7, -1.1, 60]]] },
];

const tmp = V3(0, 0, 0);
run("sofa-bed", (t) => {
  const pul = 0.8 + 0.2 * Math.sin(t * 8);

  // ---- s1: red ring on the sofa bed on "sofa"; s2 back on "here" ----
  rSofa.position.copy(P_SOFA); rSofa.rotation.set(0, 0, 0);
  const so1 = sm(T.sofa1 - 0.05, T.sofa1 + 0.15, t) * (1 - sm(T.s2 - 0.15, T.s2, t));
  const so2 = sm(T.here - 0.05, T.here + 0.15, t) * (1 - sm(T.s3 - 0.15, T.s3, t));
  rSofa.material.opacity = Math.max(so1, so2) * pul;
  rSofa.scale.setScalar(1 + 0.2 * (flash(t, T.sofa1) + flash(t, T.here)));

  // ---- s2: green ring on the bedroom door ----
  rDoor.position.copy(P_DOOR);
  rDoor.material.opacity = sm(T.bedroom - 0.05, T.bedroom + 0.15, t) * (1 - sm(T.here - 0.1, T.here + 0.1, t)) * pul;

  // ---- s3: violet rings on the gadgets, each on its word ----
  const out3 = 1 - sm(T.s4 - 0.15, T.s4, t);
  rTv.position.copy(TV); rTv.material.opacity = sm(T.tv - 0.05, T.tv + 0.12, t) * out3 * pul; rTv.scale.setScalar(1 + 0.3 * flash(t, T.tv));
  rSp.position.set(SP.x, SP.y, SP.z + 0.09); rSp.material.opacity = sm(T.speaker - 0.05, T.speaker + 0.12, t) * out3 * pul; rSp.scale.setScalar(1 + 0.4 * flash(t, T.speaker));
  rRt.position.set(RT.x, RT.y + 0.08, RT.z + 0.1); rRt.material.opacity = sm(T.router - 0.05, T.router + 0.12, t) * out3 * pul; rRt.scale.setScalar(1 + 0.4 * flash(t, T.router));

  // ---- s4: red sight lines from all three to the pillow on "faces" (the speaker's comes back on "glint") ----
  const grow = sm(T.faces - 0.1, T.faces + 0.5, t);
  const on4 = grow * (1 - sm(T.s5 - 0.15, T.s5, t));
  LENSES.forEach((L, i) => {
    let a = on4;
    if (i === 2) a = Math.max(a, sm(T.glint - 0.1, T.glint + 0.1, t) * (1 - sm(T.cover, T.cover + 0.25, t)));
    const gr = i === 2 && t > T.s6 - 0.2 ? 1 : grow;
    lines[i].set(L, L.clone().lerp(P_HEAD, gr), a * (0.6 + 0.3 * Math.sin(t * 9 + i) + 0.5 * flash(t, T.faces)));
  });

  // ---- s5: lights off, flashlight sweep TV -> router -> speaker ----
  const dark = sm(T.off - 0.1, T.off + 0.15, t) * (1 - sm(T.cover + 0.3, T.s7 - 0.1, t));
  for (const [l, i0] of LIGHTS) l.intensity = i0 * (1 - 0.72 * dark);
  lampM.color.set(0xfff0d8).multiplyScalar(0.8 * (1 - 0.9 * dark));
  tvScreen.material.color.set(0x2a3a8a).multiplyScalar(0.55 * (1 - 0.7 * dark));
  const flOn = sm(T.sweep - 0.1, T.sweep + 0.1, t) * (1 - sm(T.s6 - 0.25, T.s6 - 0.05, t));
  const u = sm(T.sweep, T.flashlight + 0.15, t);
  if (u < 0.5) tmp.copy(TV).lerp(V3(RT.x, RT.y, RT.z + 0.1), u * 2); else tmp.copy(V3(RT.x, RT.y, RT.z + 0.1)).lerp(LENS_SP, (u - 0.5) * 2);
  tmp.x += 0.04 * Math.sin(t * 3) * (1 - u);
  flCore.set(FL, tmp, flOn * 0.7); flWide.set(FL, tmp, flOn * 0.22);

  // ---- the glint: on when the beam reaches the speaker, flares on "glint", gone under the cloth ----
  const gl = sm(T.flashlight + 0.1, T.flashlight + 0.3, t) * (1 - sm(T.cover + 0.1, T.cover + 0.3, t));
  glint.visible = gl > 0.01;
  glint.scale.setScalar(Math.max(0.001, gl * (0.55 + 0.35 * Math.abs(Math.sin(t * 11)) + 0.9 * flash(t, T.glint))));
  rGlint.position.copy(LENS_SP);
  rGlint.material.opacity = sm(T.glint - 0.05, T.glint + 0.12, t) * (1 - sm(T.cover - 0.1, T.cover + 0.05, t)) * pul;
  rGlint.scale.setScalar(1 + 0.5 * flash(t, T.glint));

  // ---- s6: the cloth drops over the speaker on "cover" ----
  const cd = sm(T.cover - 0.05, T.cover + 0.35, t);
  cloth.visible = t > T.cover - 0.05;
  cloth.position.set(SP.x, SP.y + 0.6 * (1 - cd), SP.z);
  cloth.scale.set(1.3 - 0.3 * cd, 0.35 + 0.65 * cd, 1.3 - 0.3 * cd); // falls open, then settles

  // ---- s6: the guest's green phone ----
  const gA = sm(T.tell - 0.1, T.tell + 0.15, t) * (1 - sm(T.s7 - 0.15, T.s7, t));
  gph.visible = gA > 0.01; gph.scale.setScalar(Math.max(0.001, 0.9 * gA));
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
