// NEVER SKIP THE CLOSET (Hidden Cam 61). Rental bedroom: a wardrobe with two doors against the back wall on the left, the bed
// on the right facing it. Inside: a rail with clothes and a top shelf with two storage boxes; the left box has a tiny dark hole.
// s1 wide, doors shut, red ring on the closet on "closet". s2 doors ajar, clothes drop onto the rail on "hang", doors shut.
// s3 red sight line closet -> bed on "facing"/"bed", ring on "hide". s4 doors swing wide on "open", violet scan along the top
// shelf on "shelf", rings on both boxes on "boxes". s5 close on the box: the hole glints on "hole", red line from it to the bed,
// push in on "closer". s6 a shirt drops over the box on "cover", the guest's green phone on "host". s7-s8 calm wide.
import { THREE, S, g, sm, flash, scene, camera, bloom, glow, box, VIOLET, RED, GREEN, WHITE, mSolid, beam, shoot, run } from "./kit.js";
import { title, cap, endCard, overlays } from "./extra.js";
import { room, solid, unclip } from "./parts.js";

room({ w: 10, d: 8, wallZ: -3 });
scene.fog.density = 0.016;
const mat = (hex, em = 0.25) => { const m = mSolid.clone(); m.color.set(hex).multiplyScalar(0.6); m.emissive.set(hex).multiplyScalar(em); return m; };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- timing (every word from words.json) ----------
const T = {
  closet1: g("s1", "closet"),
  s2: S.s2[0], hang: g("s2", "hang"), clothes: g("s2", "clothes"),
  s3: S.s3[0], facing: g("s3", "facing"), bed: g("s3", "bed"), hide: g("s3", "hide"),
  s4: S.s4[0], open: g("s4", "open"), check: g("s4", "check"), shelf: g("s4", "shelf"), boxes: g("s4", "boxes"),
  s5: S.s5[0], hole: g("s5", "hole"), bed5: g("s5", "bed"), closer: g("s5", "closer"),
  s6: S.s6[0], cover: g("s6", "cover"), tell: g("s6", "tell"), host: g("s6", "host"),
  s7: S.s7[0], s8: S.s8[0],
};

// ---------- left wall + ceiling lamp ----------
scene.add(box(0.1, 3.2, 8, -2.65, 1.6, 1.0, mat(0x15123f, 0.1), false));
scene.add(box(0.5, 0.04, 0.5, 0.2, 3.15, -0.8, glow(0xfff0d8, 0.8), false));

// ---------- the wardrobe (left, against the back wall) ----------
const CX = -1.1, CW = 1.3, CH = 2.0, CD = 0.62, BACK = -2.97, FRONT = BACK + CD;
const wood = mat(0x6a4fd0, 0.28), woodIn = mat(0x2a2470, 0.15);
const closet = new THREE.Group(); scene.add(closet);
closet.add(box(CW, CH, 0.04, CX, CH / 2, BACK + 0.02, woodIn, false)); // back
closet.add(box(0.05, CH, CD, CX - CW / 2, CH / 2, BACK + CD / 2, wood), box(0.05, CH, CD, CX + CW / 2, CH / 2, BACK + CD / 2, wood)); // sides
closet.add(box(CW + 0.06, 0.06, CD + 0.04, CX, CH + 0.03, BACK + CD / 2, wood), box(CW, 0.08, CD, CX, 0.04, BACK + CD / 2, wood)); // top, base
const SHY = 1.66;
closet.add(box(CW - 0.06, 0.035, CD - 0.06, CX, SHY, BACK + CD / 2, mat(0x8a74ff, 0.3), false)); // top shelf
closet.add(box(CW - 0.1, 0.025, 0.025, CX, 1.5, BACK + CD / 2, mat(0xd8b060, 0.4), false)); // rail
solid(closet);

// clothes on the rail (drop in on "hang")
const clothes = new THREE.Group(); scene.add(clothes);
[0xe85d75, 0x3dbf7a, 0xe8e4ff, 0xf0a640, 0x4fa8ff, 0xc070ff].forEach((hex, i) => {
  const x = CX - 0.45 + i * 0.18, len = 0.62 + 0.18 * ((i * 7) % 3) / 2;
  clothes.add(box(0.12, len, 0.36, x, 1.48 - len / 2, BACK + CD / 2, mat(hex, 0.3), false));
});

// two storage boxes on the top shelf; the left one has the hole
const BOX1 = V3(CX - 0.3, SHY + 0.13, BACK + CD / 2 + 0.02), BOX2 = V3(CX + 0.28, SHY + 0.11, BACK + CD / 2);
const box1 = box(0.42, 0.24, 0.4, BOX1.x, BOX1.y, BOX1.z, mat(0xc89a5a, 0.3), false); scene.add(box1);
const box2 = box(0.38, 0.2, 0.38, BOX2.x, BOX2.y, BOX2.z, mat(0xb08a50, 0.28), false); scene.add(box2);
scene.add(box(0.44, 0.02, 0.42, BOX1.x, BOX1.y + 0.13, BOX1.z, mat(0xd8b070, 0.3), false)); // lid
const P_HOLE = V3(BOX1.x + 0.08, BOX1.y + 0.02, BOX1.z + 0.205);
const holeM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0x0a0820), toneMapped: false });
const hole = new THREE.Mesh(new THREE.CircleGeometry(0.014, 20), holeM); hole.position.copy(P_HOLE); scene.add(hole);
const glint = new THREE.Mesh(new THREE.SphereGeometry(0.012, 12, 8), glow(WHITE, 3)); glint.position.copy(P_HOLE); glint.position.z += 0.006; scene.add(glint);

// doors: hinged at the outer edges, open toward the room
function door(hingeX, sign) {
  const G = new THREE.Group(); G.position.set(hingeX, 0, FRONT + 0.02); scene.add(G);
  const w = CW / 2 - 0.01;
  G.add(box(w, CH - 0.06, 0.04, sign * w / 2, CH / 2, 0, wood, false));
  G.add(box(0.03, 0.22, 0.04, sign * (w - 0.07), CH / 2, 0.04, mat(0xd8b060, 0.5), false)); // handle
  return G;
}
const dL = door(CX - CW / 2, 1), dR = door(CX + CW / 2, -1);
const setDoors = (a) => { dL.rotation.y = -a; dR.rotation.y = a; };

// ---------- bed on the right, facing the closet ----------
const BED = V3(1.4, 0.45, -0.9);
const bed = new THREE.Group(); scene.add(bed);
bed.add(box(2.1, 0.3, 1.4, BED.x, 0.15, BED.z, mat(0x4a40c0)), box(2.0, 0.18, 1.32, BED.x, 0.39, BED.z, mat(0xe8e4ff, 0.12)));
bed.add(box(0.35, 0.12, 0.8, BED.x + 0.78, 0.53, BED.z, mat(0xffffff, 0.2), false), box(0.08, 0.95, 1.4, BED.x + 1.08, 0.48, BED.z, mat(0x2e2890)));
bed.add(box(1.1, 0.04, 1.34, BED.x - 0.35, 0.49, BED.z, mat(0x7d6cff, 0.25), false));
solid(bed);
const P_PILLOW = V3(BED.x + 0.7, 0.62, BED.z);

// lines, scan, shirt, phone
const lineDoor = beam(RED, 1.4, 0.014), lineHole = beam(RED, 1.6, 0.01);
const P_DOOR = V3(CX, 1.2, FRONT + 0.06);
const scan = box(0.012, 0.26, CD - 0.1, CX - CW / 2 + 0.1, SHY + 0.15, BACK + CD / 2, glow(VIOLET, 1.1), false); scene.add(scan);
const P_BEDC = V3(BED.x - 0.4, 0.55, BED.z);
const shirt = box(0.5, 0.3, 0.46, BOX1.x, BOX1.y + 0.04, BOX1.z, mat(0x3dbf7a, 0.35), false); scene.add(shirt);
function bigPhone(hex) {
  const G = new THREE.Group(); G.add(box(0.12, 0.24, 0.018, 0, 0, 0, mat(0x1a1830, 0.1), false));
  const s = box(0.105, 0.21, 0.002, 0, 0, 0.01, glow(hex, 1.6), false); G.add(s); G.userData.screen = s; scene.add(G); return G;
}
const GPH = V3(-0.85, 1.42, -2.0);
const gph = bigPhone(GREEN);

// rings (face the camera every frame)
const RINGS = [];
function ringOf(hex, r) {
  const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(2), toneMapped: false, transparent: true, opacity: 0, depthTest: false });
  const o = new THREE.Mesh(new THREE.TorusGeometry(r, 0.008, 8, 48), m); o.renderOrder = 21; scene.add(o); RINGS.push(o); return o;
}
const rCloset = ringOf(RED, 0.75), rHide = ringOf(RED, 0.5), rB1 = ringOf(VIOLET, 0.13), rB2 = ringOf(VIOLET, 0.12), rHole = ringOf(RED, 0.05), rG = ringOf(GREEN, 0.09);

// ---------- text ----------
title("NEVER SKIP THE CLOSET");
cap("s2", "clothes", "CLOTHES IN. DOOR SHUT.", RED);
cap("s3", "facing", "FACES THE BED", RED);
cap("s3", "hide", "HIDES MORE?", RED, { boom: 0.3 });
cap("s4", "open", "OPEN IT WIDE", GREEN);
cap("s4", "shelf", "SHELF + BOXES", VIOLET, { boom: 0.3 });
cap("s5", "hole", "TINY HOLE?", RED);
cap("s5", "closer", "LOOK CLOSER", VIOLET, { boom: 0.3 });
cap("s6", "cover", "COVER IT", GREEN);
cap("s6", "host", "TELL THE HOST", VIOLET, { boom: 0.3 });
endCard([["OPEN IT.", 1], ["THEN UNPACK.", 1]]);

// ---------- shots: [cx, cy, cz, lookx, looky, lookz, fov] ----------
const st = (a, b = a) => [[0, a], [3, b]];
const WIDE = [1.5, 2.1, 1.7, -0.5, 0.95, -2.2, 58];
const SH = [
  { at: 0, K: [[0, [0.7, 1.75, 0.9, -1.0, 1.05, -2.6, 54]], [2.4, [0.5, 1.7, 0.55, -1.05, 1.05, -2.65, 52]]] },
  // s2: closer on the closet front, doors ajar, clothes in
  { at: T.s2, K: st([-0.55, 1.45, 0.3, -1.1, 1.15, -2.7, 54], [-0.6, 1.42, 0.15, -1.1, 1.15, -2.7, 52]) },
  // s3: from beside the bed foot, closet on the left, bed on the right
  { at: T.s3, K: st([2.7, 1.9, 0.9, -0.3, 0.9, -1.9, 60], [2.6, 1.85, 0.75, -0.3, 0.9, -1.9, 58]) },
  // s4a: doors swing wide
  { at: T.s4, K: st([-0.7, 1.4, 0.7, -1.1, 1.2, -2.7, 56], [-0.75, 1.38, 0.5, -1.1, 1.2, -2.7, 54]) },
  // s4b: up at the top shelf
  { at: T.check - 0.1, K: st([-0.85, 1.35, -1.15, -1.1, 1.82, -2.8, 52], [-0.9, 1.33, -1.25, -1.1, 1.82, -2.8, 50]) },
  // s5a: on the box with the hole
  { at: T.s5, K: st([-0.55, 1.8, -1.45, -1.3, 1.78, -2.7, 44], [-0.58, 1.8, -1.55, -1.3, 1.78, -2.7, 42]) },
  // s5b: push in on "closer"
  { at: T.closer - 0.1, K: st([-0.95, 1.83, -1.75, -1.32, 1.81, -2.43, 38], [-1.0, 1.83, -1.85, -1.32, 1.81, -2.43, 34]) },
  // s6: the shirt over the box, the green phone
  { at: T.s6, K: st([-0.75, 1.6, -0.95, -1.15, 1.6, -2.6, 50], [-0.78, 1.6, -0.9, -1.15, 1.6, -2.6, 51]) },
  // s7-s8: calm wide
  { at: T.s7, calm: 1, K: [[0, WIDE], [5, [1.6, 2.15, 1.8, -0.5, 1.0, -2.2, 58]]] },
];

run("closet", (t) => {
  const pul = 0.8 + 0.2 * Math.sin(t * 8);

  // ---- doors: ajar in s2 then shut, wide from "open" ----
  const ajar = sm(T.s2 - 0.1, T.s2 + 0.3, t) * (1 - sm(T.clothes + 0.2, T.clothes + 0.6, t));
  const wide = sm(T.open - 0.05, T.open + 0.45, t);
  setDoors(Math.max(1.2 * ajar, 1.85 * wide));

  // ---- s1: red ring on the closet ----
  rCloset.position.set(CX, 1.0, FRONT + 0.1);
  rCloset.material.opacity = sm(T.closet1 - 0.05, T.closet1 + 0.15, t) * (1 - sm(T.s2 - 0.15, T.s2, t)) * pul;
  rCloset.scale.setScalar(1 + 0.25 * flash(t, T.closet1));

  // ---- s2: clothes drop onto the rail on "hang" ----
  const cd = sm(T.hang - 0.1, T.hang + 0.3, t);
  clothes.visible = cd > 0.01;
  clothes.position.y = 0.5 * (1 - cd);

  // ---- s3: red line closet -> bed, ring on "hide" ----
  const l3 = sm(T.facing - 0.05, T.bed, t) * (1 - sm(T.s4 - 0.15, T.s4, t));
  const tip = P_DOOR.clone().lerp(P_BEDC, sm(T.facing - 0.05, T.bed, t));
  lineDoor.set(P_DOOR, tip, l3 * (0.65 + 0.3 * Math.sin(t * 9)));
  rHide.position.set(CX, 1.0, FRONT + 0.1);
  rHide.material.opacity = sm(T.hide - 0.05, T.hide + 0.12, t) * (1 - sm(T.s4 - 0.15, T.s4, t)) * pul;
  rHide.scale.setScalar(1 + 0.4 * flash(t, T.hide));

  // ---- s4: scan along the top shelf on "shelf", rings on the boxes on "boxes" ----
  const sc = sm(T.shelf - 0.1, T.boxes + 0.3, t);
  scan.visible = t > T.shelf - 0.1 && t < T.s5 - 0.05;
  scan.position.x = CX - CW / 2 + 0.1 + (CW - 0.2) * sc;
  const rb = sm(T.boxes - 0.05, T.boxes + 0.12, t) * (1 - sm(T.s5 - 0.1, T.s5 + 0.05, t));
  rB1.position.copy(BOX1); rB1.position.z += 0.22; rB2.position.copy(BOX2); rB2.position.z += 0.2;
  rB1.material.opacity = rB2.material.opacity = rb * pul;
  rB1.scale.setScalar(1 + 0.3 * flash(t, T.boxes)); rB2.scale.setScalar(1 + 0.3 * flash(t, T.boxes));

  // ---- s5: the hole glints, red line to the bed ----
  const hOn = sm(T.hole - 0.1, T.hole + 0.05, t) * (1 - sm(T.cover + 0.05, T.cover + 0.25, t));
  glint.visible = hOn > 0.01;
  glint.scale.setScalar(Math.max(0.001, hOn * (0.6 + 0.35 * Math.abs(Math.sin(t * 11)) + 0.8 * flash(t, T.hole) + 0.5 * flash(t, T.closer))));
  rHole.position.copy(P_HOLE); rHole.position.z += 0.01;
  rHole.material.opacity = hOn * (1 - sm(T.s6 - 0.1, T.s6, t)) * pul;
  rHole.scale.setScalar(1 + 0.6 * flash(t, T.hole));
  const l5 = sm(T.bed5 - 0.15, T.bed5 + 0.1, t) * (1 - sm(T.closer - 0.2, T.closer, t));
  lineHole.set(P_HOLE, P_HOLE.clone().lerp(P_PILLOW, sm(T.bed5 - 0.15, T.bed5 + 0.2, t)), l5 * 0.8);

  // ---- s6: a shirt drops over the box, the green phone ----
  const sd = sm(T.cover - 0.05, T.cover + 0.25, t);
  shirt.visible = sd > 0.01;
  shirt.position.y = BOX1.y + 0.04 + 0.5 * (1 - sd);
  const gA = sm(T.tell - 0.1, T.tell + 0.15, t) * (1 - sm(T.s7 - 0.15, T.s7, t));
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
