// NEVER SKIP THE MINI FRIDGE (Hidden Cam 69). Hotel room: bed with its headboard on the back wall, a mini fridge on the
// floor to the right of the bed, its glossy black door facing the bed (front = -x). On the door: a small glowing logo, a
// vertical handle, and a tiny lens hole next to the logo. The door opens (hinge on the back edge) onto a lit interior.
// s1 red ring on the fridge on "fridge", red sight line fridge -> pillow on "bed?". s2 a shine slides across the glossy
// front on "glossy", red ring on the lens on "lens", sight line lens -> pillow on "looks"/"bed". s3 close on the door: ring
// on the hole on "hole", the logo flashes on "logo", the handle flashes on "handle". s4 lights dim on "lights", a flashlight
// sweeps the front slowly on "sweep"..."front", the lens glints as the beam passes. s5 the door opens on "open", green rings
// on the top corners on "corners", ring on the inner light on "light". s6 door shut, close: glint + red ring on "glint",
// a green sticker covers the hole on "Cover", a green phone on "call", ring on "desk". s7-s8 calm wide.
import { THREE, S, g, sm, flash, scene, camera, bloom, glow, box, VIOLET, RED, GREEN, WHITE, mSolid, beam, shoot, run } from "./kit.js";
import { title, cap, endCard, overlays } from "./extra.js";
import { room, solid, unclip } from "./parts.js";

room({ w: 10, d: 8, wallZ: -3 });
scene.fog.density = 0.016;
const mat = (hex, em = 0.25) => { const m = mSolid.clone(); m.color.set(hex).multiplyScalar(0.6); m.emissive.set(hex).multiplyScalar(em); return m; };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- timing (every word from words.json) ----------
const T = {
  fridge: g("s1", "fridge"), bed1: g("s1", "bed?"),
  s2: S.s2[0], glossy: g("s2", "glossy"), lens: g("s2", "lens,"), looks: g("s2", "looks"), bed2: g("s2", "bed."),
  s3: S.s3[0], hole: g("s3", "hole"), logo: g("s3", "logo"), handle: g("s3", "handle,"), never: g("s3", "never"),
  s4: S.s4[0], lights: g("s4", "lights"), sweep: g("s4", "sweep"), slowly: g("s4", "slowly"), front4: g("s4", "front."),
  s5: S.s5[0], open: g("s5", "open"), corners: g("s5", "corners"), around: g("s5", "around"), light5: g("s5", "light."),
  s6: S.s6[0], glint: g("s6", "glint"), hole6: g("s6", "hole"), cover: g("s6", "Cover"), call: g("s6", "call"), desk: g("s6", "desk."),
  s7: S.s7[0], s8: S.s8[0],
};

// ---------- walls + ceiling lamp ----------
scene.add(box(0.1, 3.2, 8, -2.65, 1.6, 1.0, mat(0x15123f, 0.1), false));   // left wall
scene.add(box(0.1, 3.2, 8, 2.25, 1.6, 1.0, mat(0x1b1748, 0.12), false));   // right wall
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
const P_PILLOW = V3(BX + 0.25, 0.62, -2.62);
scene.add(box(0.45, 0.5, 0.4, BX - 1.2, 0.25, -2.7, mat(0x5a4ce0, 0.28)));             // night stand

// ---------- the mini fridge (front = -x, facing the bed) ----------
const FZ = -1.5, FX0 = 1.05, FY = 0.32, FH = 0.62, FW = 0.48;                           // front plane x, centre y, height, width
const fridge = new THREE.Group(); scene.add(fridge);
fridge.add(box(0.46, FH, FW, FX0 + 0.25, FY, FZ, mat(0x3a3858, 0.14)));                  // outer body (sides, top)
const innerM = mat(0xdfe6ff, 0.15);
fridge.add(box(0.01, FH - 0.06, FW - 0.06, FX0 + 0.03, FY, FZ, innerM, false));          // lit interior (seen when open)
fridge.add(box(0.012, 0.012, FW - 0.08, FX0 + 0.025, FY - 0.05, FZ, mat(0x9aa4d0, 0.2), false)); // shelf
const bulbM = glow(0xf4f8ff, 0.2);
const BULB = V3(FX0 + 0.02, FY + 0.22, FZ);
fridge.add(box(0.012, 0.03, 0.08, BULB.x, BULB.y, BULB.z, bulbM, false));               // inner light
fridge.add(box(0.5, 0.025, 0.52, FX0 + 0.25, FY + FH / 2 + 0.012, FZ, mat(0x6a4c30, 0.18))); // wooden top
fridge.add(box(0.13, 0.16, 0.13, FX0 + 0.25, FY + FH / 2 + 0.105, FZ - 0.08, mat(0xc8c4f0, 0.3))); // kettle
fridge.add(box(0.1, 0.03, 0.14, FX0 + 0.25, FY + FH / 2 + 0.04, FZ + 0.12, mat(0x7d6cff, 0.3), false)); // cups tray
solid(fridge);
const CORN = [V3(FX0 + 0.02, FY + FH / 2 - 0.06, FZ - FW / 2 + 0.05), V3(FX0 + 0.02, FY + FH / 2 - 0.06, FZ + FW / 2 - 0.05)];

// the door: pivot on the back (z-) edge, opens toward the room
const door = new THREE.Group(); door.position.set(FX0, FY, FZ - FW / 2); scene.add(door);
const gloss = new THREE.MeshStandardMaterial({ color: 0x0a0a16, roughness: 0.12, metalness: 0.6, emissive: new THREE.Color(0x07061a) });
door.add(box(0.03, FH, FW, -0.016, 0, FW / 2, gloss));
const rimM = glow(0x6a5ce0, 0.55);
door.add(box(0.004, FH, 0.008, -0.033, 0, 0.004, rimM, false), box(0.004, FH, 0.008, -0.033, 0, FW - 0.004, rimM, false));
door.add(box(0.004, 0.008, FW, -0.033, FH / 2 - 0.004, FW / 2, rimM, false), box(0.004, 0.008, FW, -0.033, -FH / 2 + 0.004, FW / 2, rimM, false));
const logoM = glow(0xb8b0ff, 0.7);
door.add(box(0.004, 0.022, 0.1, -0.034, 0.2, FW / 2 + 0.02, logoM, false));               // logo strip
const handleM = mat(0xc8c4f0, 0.35);
door.add(box(0.03, 0.3, 0.02, -0.05, 0.02, FW - 0.04, handleM, false));                   // vertical handle
const L_LENS = V3(-0.035, 0.2, FW / 2 - 0.07);
door.add(box(0.004, 0.014, 0.014, L_LENS.x, L_LENS.y, L_LENS.z, new THREE.MeshBasicMaterial({ color: new THREE.Color(0x000004), toneMapped: false }), false));
const glintM = glow(WHITE, 2.4);
const glint = new THREE.Mesh(new THREE.SphereGeometry(0.008, 12, 8), glintM); glint.position.set(L_LENS.x - 0.004, L_LENS.y, L_LENS.z); door.add(glint);
const shineM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffffff).multiplyScalar(0.9), transparent: true, opacity: 0, toneMapped: false, depthWrite: false });
const shine = box(0.002, FH * 0.95, 0.035, -0.0335, 0, 0, shineM, false); shine.rotation.x = 0.35; door.add(shine);
const stickerM = glow(GREEN, 1.0);
const sticker = box(0.004, 0.05, 0.05, L_LENS.x - 0.004, L_LENS.y, L_LENS.z, stickerM, false); door.add(sticker);
const LENS = V3(FX0 + L_LENS.x, FY + L_LENS.y, FZ - FW / 2 + L_LENS.z);                 // world (door shut)
const LOGO = V3(FX0 - 0.035, FY + 0.2, FZ + 0.02), HANDLE = V3(FX0 - 0.05, FY + 0.02, FZ + FW / 2 - 0.04), P_FR = V3(FX0 - 0.02, FY, FZ);

// lines, flashlight, phone
const sight = beam(RED, 3.0, 0.014);
const FL = V3(0.1, 1.15, -0.9);
const flCore = beam(0xfff4dc, 1.0, 0.015), flWide = beam(0xfff4dc, 0.25, 0.07);
function bigPhone(hex) {
  const G = new THREE.Group(); G.add(box(0.12, 0.24, 0.018, 0, 0, 0, mat(0x1a1830, 0.1), false));
  const s = box(0.105, 0.21, 0.002, 0, 0, 0.01, glow(hex, 1.6), false); G.add(s); G.userData.screen = s; scene.add(G); return G;
}
const GPH = V3(0.55, 0.85, FZ + 0.15);
const gph = bigPhone(GREEN);

// rings (face the camera every frame)
const RINGS = [];
function ringOf(hex, r) {
  const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(2), toneMapped: false, transparent: true, opacity: 0, depthTest: false });
  const o = new THREE.Mesh(new THREE.TorusGeometry(r, 0.006, 8, 40), m); o.renderOrder = 21; scene.add(o); RINGS.push(o); return o;
}
const rFr = ringOf(RED, 0.42), rLens = ringOf(RED, 0.045), rLogo = ringOf(RED, 0.08), rHandle = ringOf(RED, 0.08);
const rC0 = ringOf(GREEN, 0.05), rC1 = ringOf(GREEN, 0.05), rBulb = ringOf(GREEN, 0.07), rG = ringOf(GREEN, 0.15), rGlint = ringOf(RED, 0.04);

const LIGHTS = []; scene.traverse((o) => { if (o.isLight) LIGHTS.push([o, o.intensity]); });

// ---------- text ----------
title("NEVER SKIP THE MINI FRIDGE");
cap("s2", "glossy", "DARK GLOSSY FRONT", RED);
cap("s2", "looks", "IT SEES THE BED", RED, { boom: 0.3 });
cap("s3", "hole", "A TINY HOLE", RED);
cap("s3", "never", "EASY TO MISS", RED, { boom: 0.3 });
cap("s4", "lights", "LIGHTS OFF", GREEN);
cap("s4", "sweep", "SLOW SWEEP", VIOLET, { boom: 0.3 });
cap("s5", "open", "OPEN THE DOOR", GREEN);
cap("s5", "corners", "TOP CORNERS", GREEN, { boom: 0.3 });
cap("s5", "around", "AROUND THE LIGHT", GREEN);
cap("s6", "glint", "GLINT? HOLE?", RED, { boom: 0.3 });
cap("s6", "Cover", "COVER IT", GREEN);
cap("s6", "call", "CALL THE DESK", GREEN, { boom: 0.3 });
endCard([["LIGHTS OFF.", 1], ["SWEEP THE FRONT.", 1]]);

// ---------- shots: [cx, cy, cz, lookx, looky, lookz, fov] ----------
const st = (a, b = a) => [[0, a], [3, b]];
const WIDE = [0.6, 1.85, 2.5, 0.85, 0.5, -1.8, 64];
const FRONT = [-0.75, 0.75, FZ + 0.15, FX0, 0.36, FZ, 44];           // the whole door, from the room
const LENSC = [0.15, 0.6, FZ - 0.08, FX0, LENS.y - 0.02, LENS.z, 36];
const SH = [
  // s1: from the bed side toward the fridge, easing back to show the bed
  { at: 0, K: [[0, [-0.1, 1.2, 0.6, FX0, 0.35, FZ, 52]], [3, [0.3, 1.5, 1.5, 0.95, 0.45, -1.7, 58]]] },
  // s2a: close on the glossy front (shine, lens)
  { at: T.s2, K: st([-0.75, 0.8, FZ + 0.15, FX0, 0.46, FZ, 48], [-0.7, 0.79, FZ + 0.12, FX0, 0.48, FZ, 46]) },
  // s2b: wide, fridge + bed, the sight line across
  { at: T.looks - 0.15, K: st(WIDE, [0.55, 1.8, 2.35, 0.85, 0.5, -1.8, 62]) },
  // s3a: close on the lens hole
  { at: T.s3, K: st(LENSC, [0.2, 0.6, FZ - 0.08, FX0, LENS.y - 0.02, LENS.z, 34]) },
  // s3b: the door: logo and handle
  { at: T.logo - 0.15, K: st([-0.55, 0.76, FZ + 0.12, FX0, 0.5, FZ + 0.05, 44], [-0.5, 0.75, FZ + 0.1, FX0, 0.5, FZ + 0.05, 42]) },
  // s4: from behind the flashlight, the sweep across the front
  { at: T.s4, K: st([-0.5, 1.25, -0.4, FX0, 0.42, FZ, 46], [-0.45, 1.22, -0.5, FX0, 0.42, FZ, 44]) },
  // s5: open door, the lit interior
  { at: T.s5, K: st([-0.45, 0.85, FZ + 0.6, FX0 + 0.05, 0.36, FZ - 0.02, 48], [-0.35, 0.82, FZ + 0.52, FX0 + 0.05, 0.38, FZ - 0.02, 46]) },
  // s6a: close on the lens: glint, sticker
  { at: T.s6, K: st(LENSC, [0.2, 0.6, FZ - 0.08, FX0, LENS.y - 0.02, LENS.z, 33]) },
  // s6b: the phone, call the desk
  { at: T.call - 0.1, K: st([-0.2, 1.0, FZ + 0.75, 0.75, 0.7, FZ - 0.1, 54], [-0.15, 0.98, FZ + 0.68, 0.75, 0.7, FZ - 0.1, 52]) },
  // s7-s8: calm wide
  { at: T.s7, calm: 1, K: [[0, WIDE], [5, [0.55, 1.9, 2.35, 0.85, 0.5, -1.8, 62]]] },
];

const tmp = V3(0, 0, 0);
run("mini-fridge", (t) => {
  const pul = 0.8 + 0.2 * Math.sin(t * 8);

  // ---- s1: red ring on the fridge, sight line to the pillow on "bed?" ----
  rFr.position.copy(P_FR);
  rFr.material.opacity = sm(T.fridge - 0.05, T.fridge + 0.15, t) * (1 - sm(T.s2 - 0.15, T.s2, t)) * pul;
  rFr.scale.set(1 + 0.15 * flash(t, T.fridge + 0.2), 1.3 * (1 + 0.15 * flash(t, T.fridge + 0.2)), 1);

  // ---- sight line lens -> pillow: s1 on "bed?", s2 on "looks"..."bed" ----
  const g1 = sm(T.bed1 - 0.05, T.bed1 + 0.3, t) * (1 - sm(T.s2 - 0.1, T.s2 + 0.05, t));
  const g2 = sm(T.looks - 0.05, T.bed2 + 0.1, t);
  const grow = Math.max(g1, g2);
  const lineOn = Math.max(g1, g2 * (1 - sm(T.s3 - 0.1, T.s3 + 0.05, t)));
  sight.set(LENS, LENS.clone().lerp(P_PILLOW, grow), lineOn * (0.6 + 0.3 * Math.sin(t * 9) + 0.5 * flash(t, T.bed2)));

  // ---- s2: shine slides across the glossy front, ring on the lens ----
  const sh = sm(T.glossy - 0.1, T.lens - 0.05, t);
  shine.position.z = 0.02 + (FW - 0.04) * sh;
  shineM.opacity = 0.45 * Math.sin(Math.PI * sh) * (t < T.lens ? 1 : 0);
  rLens.position.copy(LENS);
  rLens.material.opacity = Math.max(
    sm(T.lens - 0.05, T.lens + 0.12, t) * (1 - sm(T.looks - 0.2, T.looks, t)),
    sm(T.hole - 0.05, T.hole + 0.12, t) * (1 - sm(T.logo - 0.2, T.logo, t))) * pul;
  rLens.scale.setScalar(1 + 0.4 * flash(t, T.lens) + 0.4 * flash(t, T.hole));

  // ---- s3: logo and handle flash ----
  rLogo.position.copy(LOGO);
  rLogo.material.opacity = sm(T.logo - 0.05, T.logo + 0.12, t) * (1 - sm(T.handle - 0.15, T.handle, t)) * pul;
  logoM.color.set(0xb8b0ff).multiplyScalar(0.7 + 1.2 * flash(t, T.logo));
  rHandle.position.copy(HANDLE); rHandle.scale.set(1, 2.2, 1);
  rHandle.material.opacity = sm(T.handle - 0.05, T.handle + 0.12, t) * (1 - sm(T.s4 - 0.2, T.s4, t)) * pul;
  handleM.emissive.set(0xc8c4f0).multiplyScalar(0.35 + 1.0 * flash(t, T.handle));

  // ---- s4: lights dim, the flashlight sweeps the front slowly, lens glints as it passes ----
  const dark = sm(T.lights - 0.1, T.lights + 0.2, t) * (1 - sm(T.call - 0.1, T.s7 - 0.1, t));
  for (const [l, i0] of LIGHTS) l.intensity = i0 * (1 - 0.7 * dark);
  lampM.color.set(0xfff0d8).multiplyScalar(0.8 * (1 - 0.9 * dark));
  const flOn = sm(T.sweep - 0.15, T.sweep + 0.05, t) * (1 - sm(T.s5 - 0.2, T.s5, t));
  const sw = sm(T.sweep, T.front4 + 0.2, t);
  tmp.set(FX0 - 0.035, FY + 0.2 - 0.05 * Math.sin(sw * Math.PI), FZ - FW / 2 + 0.02 + (FW - 0.04) * sw);
  flCore.set(FL, tmp, flOn * 0.7); flWide.set(FL, tmp, flOn * 0.22);
  const near = flOn * Math.max(0, 1 - Math.abs(tmp.z - LENS.z) / 0.07);

  // ---- s5: the door opens, inner light on, rings on the top corners and the light ----
  const op = sm(T.open - 0.05, T.open + 0.45, t) * (1 - sm(T.s6 - 0.35, T.s6 - 0.05, t));
  door.rotation.y = -1.75 * op;
  bulbM.color.set(0xf4f8ff).multiplyScalar(0.2 + 0.9 * op + 0.5 * flash(t, T.light5));
  innerM.emissive.set(0xdfe6ff).multiplyScalar(0.15 + 0.35 * op);
  const cA = sm(T.corners - 0.05, T.corners + 0.12, t) * (1 - sm(T.around - 0.15, T.around, t)) * pul;
  rC0.position.copy(CORN[0]); rC1.position.copy(CORN[1]);
  rC0.material.opacity = rC1.material.opacity = cA;
  rC0.scale.setScalar(1 + 0.4 * flash(t, T.corners)); rC1.scale.copy(rC0.scale);
  rBulb.position.copy(BULB);
  rBulb.material.opacity = sm(T.around - 0.05, T.around + 0.12, t) * (1 - sm(T.s6 - 0.35, T.s6 - 0.1, t)) * pul;
  rBulb.scale.setScalar(1 + 0.4 * flash(t, T.light5));

  // ---- s6: glint, sticker covers the hole, phone, ring on "desk" ----
  const gl = Math.max(near, sm(T.glint - 0.15, T.glint, t) * (1 - sm(T.cover + 0.15, T.cover + 0.35, t)));
  glint.visible = gl > 0.01;
  glint.scale.setScalar(Math.max(0.001, gl * (0.7 + 0.35 * Math.abs(Math.sin(t * 11)) + 0.9 * flash(t, T.glint) + 0.6 * flash(t, T.hole6))));
  rGlint.position.copy(LENS);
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
