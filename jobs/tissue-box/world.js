// NEVER TRUST THE TISSUE BOX (Hidden Cam 71). Hotel room: bed with its headboard on the back wall, a nightstand right by
// the pillow, a tissue box on it (a tissue standing out of the top slot). A tiny lens hole sits on the side of the box
// that faces the pillow.
// s1 ring on the box on "box", sight line lens -> pillow on "bed?". s2 the pillow flashes on "pillow", line again.
// s3 close on the side: ring on the lens on "hole", the slot flashes on "slot", the side on "side". s4 lights dim on
// "lights", a flashlight from the bed sweeps the box on "shine"..."box", the lens glints as the beam passes.
// s5 green rings: slot, sides, the four top corners. s6 glint + red ring on "glint", the box turns to face the wall on
// "turn", a green phone on "host". s7-s8 calm wide, box turned away.
import { THREE, S, g, sm, flash, scene, camera, bloom, glow, box, VIOLET, RED, GREEN, WHITE, mSolid, beam, shoot, run } from "./kit.js";
import { title, cap, endCard, overlays } from "./extra.js";
import { room, solid, unclip } from "./parts.js";

room({ w: 10, d: 8, wallZ: -3 });
scene.fog.density = 0.014;
const mat = (hex, em = 0.25) => { const m = mSolid.clone(); m.color.set(hex).multiplyScalar(0.6); m.emissive.set(hex).multiplyScalar(em); return m; };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- timing (every word from words.json) ----------
const T = {
  box1: g("s1", "box"), bed1: g("s1", "bed"), never1: g("s1", "never"),
  s2: S.s2[0], pillow: g("s2", "pillow"), nobody: g("s2", "nobody"), twice: g("s2", "twice"),
  s3: S.s3[0], hole: g("s3", "hole"), slot3: g("s3", "slot"), side3: g("s3", "side"), never3: g("s3", "never"),
  s4: S.s4[0], lights: g("s4", "lights"), shine: g("s4", "shine"), box4: g("s4", "box"),
  s5: S.s5[0], slot5: g("s5", "slot"), sides: g("s5", "sides"), corners: g("s5", "corners"),
  s6: S.s6[0], glint: g("s6", "glint"), open: g("s6", "open"), turn: g("s6", "turn"), host: g("s6", "host"),
  s7: S.s7[0], s8: S.s8[0],
};

// ---------- walls + ceiling ----------
scene.add(box(0.1, 3.2, 8, -2.65, 1.6, 1.0, mat(0x15123f, 0.1), false));   // left wall
scene.add(box(0.1, 3.2, 8, 2.25, 1.6, 1.0, mat(0x1b1748, 0.12), false));   // right wall

// ---------- bed, headboard on the back wall ----------
const BX = -0.5;
const bed = new THREE.Group(); scene.add(bed);
bed.add(box(1.6, 0.3, 2.0, BX, 0.15, -1.95, mat(0x4a40c0)), box(1.52, 0.18, 1.92, BX, 0.39, -1.95, mat(0xe8e4ff, 0.12)));
bed.add(box(1.6, 1.0, 0.08, BX, 0.5, -2.92, mat(0x2e2890)));                            // headboard
const pillowM = mat(0xffffff, 0.2);
bed.add(box(0.55, 0.12, 0.32, BX - 0.38, 0.53, -2.68, pillowM, false));                  // pillows
bed.add(box(0.55, 0.12, 0.32, BX + 0.38, 0.53, -2.68, pillowM, false));
bed.add(box(1.54, 0.04, 1.2, BX, 0.49, -1.45, mat(0x7d6cff, 0.25), false));            // blanket
// no solid(bed): every camera here sits above the mattress on purpose; unclip pushed the close shots into the nightstand (r1)
const P_PILLOW = V3(BX + 0.38, 0.6, -2.62);
scene.add(box(0.45, 0.5, 0.4, BX - 1.2, 0.25, -2.7, mat(0x5a4ce0, 0.28)));             // night stand left
const NX = BX + 1.15;
scene.add(box(0.5, 0.5, 0.42, NX, 0.25, -2.7, mat(0x5a4ce0, 0.28)));                    // night stand by the pillow

// ---------- the tissue box ----------
const TW = 0.26, TH = 0.12, TD = 0.14;
const tb = new THREE.Group(); tb.position.set(NX, 0.5 + TH / 2, -2.68); scene.add(tb);
const boxM = mat(0x9a8cff, 0.22);
tb.add(box(TW, TH, TD, 0, 0, 0, boxM, false));
tb.add(box(TW + 0.004, 0.025, TD + 0.004, 0, -0.035, 0, mat(0x6a5ce0, 0.3), false));    // a printed band
const slotM = glow(0x2a2260, 0.4);
tb.add(box(0.15, 0.004, 0.035, 0, TH / 2 + 0.002, 0, slotM, false));                     // the slot
const tissue = box(0.09, 0.07, 0.004, 0, TH / 2 + 0.035, 0, mat(0xffffff, 0.35), false);
tissue.rotation.z = 0.12; tb.add(tissue);
// the lens: a tiny dark hole on the side facing the pillow (-x)
const LENS_L = V3(-TW / 2 - 0.002, 0.005, 0.02);
const lensDot = new THREE.Mesh(new THREE.SphereGeometry(0.008, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(0x000004), toneMapped: false }));
lensDot.position.copy(LENS_L); tb.add(lensDot);
const glintM = glow(WHITE, 2.4);
const glint = new THREE.Mesh(new THREE.SphereGeometry(0.005, 12, 8), glintM);
glint.position.set(-TW / 2 - 0.008, 0.005, 0.02); tb.add(glint);
const SLOT_L = V3(0, TH / 2 + 0.004, 0), SIDE_L = V3(-TW / 2 - 0.004, 0, 0), FRONT_L = V3(0, 0, TD / 2 + 0.004);
const CORN_L = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => V3(a * TW / 2, TH / 2, b * TD / 2));

// lines, flashlight, phone
const sight = beam(RED, 3.0, 0.012);
const FL = V3(BX + 0.2, 0.85, -1.55);                                                     // flashlight, held on the bed
const flCore = beam(0xfff4dc, 1.0, 0.015), flWide = beam(0xfff4dc, 0.25, 0.07);
function bigPhone(hex) {
  const G = new THREE.Group(); G.add(box(0.12, 0.24, 0.018, 0, 0, 0, mat(0x1a1830, 0.1), false));
  const s = box(0.105, 0.21, 0.002, 0, 0, 0.01, glow(hex, 1.6), false); G.add(s); G.userData.screen = s; scene.add(G); return G;
}
const GPH = V3(NX - 0.4, 0.82, -2.4);
const gph = bigPhone(GREEN);

// rings (face the camera every frame)
const RINGS = [];
function ringOf(hex, r) {
  const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(2), toneMapped: false, transparent: true, opacity: 0, depthTest: false });
  const o = new THREE.Mesh(new THREE.TorusGeometry(r, 0.005, 8, 40), m); o.renderOrder = 21; scene.add(o); RINGS.push(o); return o;
}
const rBox = ringOf(RED, 0.2), rLens = ringOf(RED, 0.035), rSlot = ringOf(RED, 0.065), rSide = ringOf(RED, 0.045), rPil = ringOf(RED, 0.25);
const gSlot = ringOf(GREEN, 0.065), gSide = ringOf(GREEN, 0.05), gFront = ringOf(GREEN, 0.055), gC = CORN_L.map(() => ringOf(GREEN, 0.025));
const rG = ringOf(GREEN, 0.1), rGlint = ringOf(RED, 0.035);

const LIGHTS = []; scene.traverse((o) => { if (o.isLight) LIGHTS.push([o, o.intensity]); });

// ---------- text ----------
title("NEVER TRUST THE TISSUE BOX");
cap("s2", "pillow", "RIGHT BY THE PILLOW", RED);
cap("s2", "nobody", "NOBODY LOOKS TWICE", RED, { boom: 0.3 });
cap("s3", "hole", "A TINY HOLE", RED);
cap("s3", "never", "EASY TO MISS", RED, { boom: 0.3 });
cap("s4", "lights", "LIGHTS OFF", GREEN);
cap("s4", "shine", "LIGHT IT UP", VIOLET, { boom: 0.3 });
cap("s5", "slot", "THE SLOT", GREEN);
cap("s5", "sides", "THE SIDES", GREEN, { boom: 0.3 });
cap("s5", "corners", "THE CORNERS", GREEN);
cap("s6", "glint", "STEADY GLINT?", RED, { boom: 0.3 });
cap("s6", "turn", "TURN IT AWAY", GREEN);
cap("s6", "host", "TELL THE HOST", GREEN, { boom: 0.3 });
endCard([["LIGHTS OFF.", 1], ["LIGHT UP THE BOX.", 1]]);

// ---------- shots: [cx, cy, cz, lookx, looky, lookz, fov] ----------
const st = (a, b = a) => [[0, a], [3, b]];
const BOXP = [NX, 0.56, -2.68];
const WIDE = [0.6, 1.6, 1.6, 0.0, 0.6, -2.4, 60];
const LY = 0.61;                                                                          // aim above the lens: the tissue stays under the title (r2)
const LENSC = [NX - 0.6, 0.66, -2.45, NX - TW / 2, LY, -2.66, 36];
const LENSC2 = [NX - 0.56, 0.66, -2.46, NX - TW / 2, LY, -2.66, 34];
const SH = [
  // s1: close on the nightstand, easing back to the wide
  { at: 0, K: [[0, [NX + 0.25, 0.85, -1.85, ...BOXP, 46]], [3, [0.55, 1.4, 0.9, 0.0, 0.6, -2.4, 58]]] },
  // s2: from the foot side, pillow + box together
  { at: T.s2, K: st([-0.95, 1.05, -1.55, 0.2, 0.56, -2.65, 50], [-0.9, 1.02, -1.62, 0.2, 0.56, -2.65, 48]) },
  // s3a: close on the side with the lens
  { at: T.s3, K: st(LENSC, LENSC2) },
  // s3b: the slot from above
  { at: T.slot3 - 0.15, K: st([NX - 0.3, 0.95, -2.25, NX, 0.6, -2.68, 40], [NX - 0.28, 0.93, -2.27, NX, 0.6, -2.68, 38]) },
  // s3c: back on the side
  { at: T.side3 - 0.15, K: st(LENSC, LENSC2) },
  // s4: from behind the flashlight on the bed
  { at: T.s4, K: st([BX - 0.1, 1.05, -1.0, ...BOXP, 44], [BX - 0.08, 1.03, -1.05, ...BOXP, 42]) },
  // s5: close three-quarter: slot, side, front, corners
  { at: T.s5, K: st([NX - 0.62, 0.98, -2.0, NX, 0.6, -2.68, 46], [NX - 0.58, 0.96, -2.04, NX, 0.6, -2.68, 44]) },
  // s6a: close on the lens: glint
  { at: T.s6, K: st(LENSC, LENSC2) },
  // s6b: the box turns away, then the phone
  { at: T.turn - 0.15, K: st([NX - 0.5, 0.95, -1.95, ...BOXP, 44], [NX - 0.6, 1.0, -1.85, NX - 0.3, 0.7, -2.5, 48]) },
  // s7-s8: calm wide
  { at: T.s7, calm: 1, K: [[0, WIDE], [5, [0.55, 1.65, 1.5, 0.0, 0.6, -2.4, 58]]] },
];

const W = (v) => tb.localToWorld(v.clone());
const tmp = V3(0, 0, 0);
run("tissue-box", (t) => {
  const pul = 0.8 + 0.2 * Math.sin(t * 8);

  // ---- the box turns to face the wall on "turn" ----
  const tr = sm(T.turn - 0.05, T.turn + 0.5, t);
  tb.rotation.y = Math.PI * tr;
  tb.updateMatrixWorld(true);
  const LENS = W(LENS_L);

  // ---- s1: ring on the box, sight line lens -> pillow on "bed?" and on "pillow" ----
  rBox.position.copy(W(V3(0, 0, 0)));
  rBox.material.opacity = sm(T.box1 - 0.05, T.box1 + 0.15, t) * (1 - sm(T.never1 - 0.1, T.never1 + 0.1, t)) * pul;
  rBox.scale.setScalar(1 + 0.3 * flash(t, T.box1));
  const g1 = sm(T.bed1 - 0.05, T.bed1 + 0.3, t) * (1 - sm(T.s2 - 0.15, T.s2, t));
  const g2 = sm(T.pillow - 0.05, T.pillow + 0.3, t) * (1 - sm(T.s3 - 0.15, T.s3, t));
  const grow = Math.max(g1, g2);
  sight.set(LENS, LENS.clone().lerp(P_PILLOW, grow), grow * (0.6 + 0.3 * Math.sin(t * 9) + 0.5 * flash(t, T.pillow)));
  rPil.position.copy(P_PILLOW);
  rPil.material.opacity = sm(T.pillow - 0.05, T.pillow + 0.12, t) * (1 - sm(T.nobody - 0.1, T.nobody + 0.1, t)) * pul;
  pillowM.emissive.set(0xffffff).multiplyScalar(0.2 + 0.6 * flash(t, T.pillow));
  boxM.emissive.set(0x9a8cff).multiplyScalar(0.22 + 0.8 * flash(t, T.twice));

  // ---- s3: lens ring on "hole", slot on "slot", side on "side" ----
  rLens.position.copy(LENS);
  rLens.material.opacity = sm(T.hole - 0.05, T.hole + 0.12, t) * (1 - sm(T.slot3 - 0.25, T.slot3 - 0.05, t)) * pul;
  rLens.scale.setScalar(1 + 0.5 * flash(t, T.hole));
  rSlot.position.copy(W(SLOT_L));
  rSlot.material.opacity = sm(T.slot3 - 0.05, T.slot3 + 0.12, t) * (1 - sm(T.side3 - 0.2, T.side3 - 0.02, t)) * pul;
  rSide.position.copy(W(SIDE_L));
  rSide.material.opacity = sm(T.side3 - 0.05, T.side3 + 0.12, t) * (1 - sm(T.s4 - 0.2, T.s4, t)) * pul;
  slotM.color.set(0x2a2260).multiplyScalar(0.4 + 2.0 * flash(t, T.slot3) + 1.5 * flash(t, T.slot5));

  // ---- s4: lights dim, flashlight sweeps the box, the lens glints as it passes ----
  const dark = sm(T.lights - 0.1, T.lights + 0.2, t) * (1 - sm(T.host - 0.1, T.s7 - 0.1, t));
  for (const [l, i0] of LIGHTS) l.intensity = i0 * (1 - 0.7 * dark);
  const flOn = sm(T.shine - 0.15, T.shine + 0.05, t) * (1 - sm(T.s5 - 0.2, T.s5, t));
  const sw = sm(T.shine, T.box4 + 0.3, t);
  // the beam travels from the far front corner across the front, onto the lens side
  const fz = TD / 2 + 0.002;
  if (sw < 0.6) tmp.set(TW / 2 - (TW * sw) / 0.6, 0.005, fz); else tmp.set(-TW / 2 - 0.002, 0.005, fz - ((sw - 0.6) / 0.4) * TD * 0.9);
  const tgt = W(tmp);
  flCore.set(FL, tgt, flOn * 0.7); flWide.set(FL, tgt, flOn * 0.22);
  const near = flOn * Math.max(0, 1 - tgt.distanceTo(LENS) / 0.05);

  // ---- s5: green rings on the slot, the side, the front, the corners ----
  gSlot.position.copy(W(SLOT_L));
  gSlot.material.opacity = sm(T.slot5 - 0.05, T.slot5 + 0.12, t) * (1 - sm(T.sides - 0.15, T.sides, t)) * pul;
  gSide.position.copy(W(SIDE_L)); gFront.position.copy(W(FRONT_L));
  const sOn = sm(T.sides - 0.05, T.sides + 0.12, t) * (1 - sm(T.corners - 0.15, T.corners, t)) * pul;
  gSide.material.opacity = sOn; gFront.material.opacity = sOn;
  gC.forEach((r, i) => {
    r.position.copy(W(CORN_L[i]));
    r.material.opacity = sm(T.corners - 0.05 + 0.08 * i, T.corners + 0.12 + 0.08 * i, t) * (1 - sm(T.s6 - 0.3, T.s6 - 0.05, t)) * pul;
    r.scale.setScalar(1 + 0.5 * flash(t, T.corners + 0.08 * i));
  });

  // ---- s6: glint, the box turns away, phone + ring on "host" ----
  const gl = Math.max(near, sm(T.glint - 0.15, T.glint, t) * (1 - sm(T.turn - 0.2, T.turn, t)));
  glint.visible = gl > 0.01;
  glint.scale.setScalar(Math.max(0.001, gl * (0.7 + 0.35 * Math.abs(Math.sin(t * 11)) + 0.9 * flash(t, T.glint))));
  rGlint.position.copy(LENS);
  rGlint.material.opacity = sm(T.glint - 0.05, T.glint + 0.12, t) * (1 - sm(T.turn - 0.25, T.turn - 0.05, t)) * pul;
  rGlint.scale.setScalar(1 + 0.5 * flash(t, T.glint) + 0.4 * flash(t, T.open));
  const gA = sm(T.host - 0.25, T.host, t) * (1 - sm(T.s7 - 0.15, T.s7, t));
  gph.visible = gA > 0.01; gph.scale.setScalar(Math.max(0.001, 0.5 * gA));
  gph.position.set(GPH.x, GPH.y + 0.02 * Math.sin(t * 2.5), GPH.z);
  gph.userData.screen.material.color.set(GREEN).multiplyScalar(0.3 + 0.4 * flash(t, T.host));     // r2: full glow blew out the frame
  rG.position.copy(gph.position);
  rG.material.opacity = sm(T.host - 0.05, T.host + 0.1, t) * (1 - sm(T.s7 - 0.15, T.s7, t)) * pul;

  const { punch } = shoot(SH, t);
  for (const r of RINGS) r.quaternion.copy(camera.quaternion);
  gph.lookAt(camera.position);
  unclip();
  const spike = overlays(t);
  bloom.strength = 0.8 + 0.6 * punch * punch + spike;
});
