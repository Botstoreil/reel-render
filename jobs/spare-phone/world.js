// NEVER IGNORE THE SPARE PHONE (Hidden Cam 59). Rental bedroom: a dresser against the back wall on the left with an old phone
// propped up as a bedside clock (screen + front camera aimed at the bed), a tablet lying on the dresser next to it, the charger
// cable running to a wall socket; the bed on the right, along x, head against the right side.
// s1 wide: dresser + bed, the phone shows a clock, red ring on "phone". s2 close: the tablet lights up on "tablet", red ring on the
// front lens on "camera", red packets fly to an unknown phone on "stream". s3 the screen goes dark on "dark", the packets keep
// flying ("not off"). s4 green ring on the plug on "plugged", violet sight lines from the lens to the bed on "pointed".
// s5 the drawer opens, the phone goes in, it closes ("drawer"); the tablet flips face down ("face down"). s6 wide room, the guest's
// own green phone floats by the bed ("ask the host"). s7-s8 calm wide.
import { THREE, S, g, sm, flash, scene, camera, bloom, glow, box, VIOLET, RED, GREEN, WHITE, mSolid, beam, shoot, run } from "./kit.js";
import { title, cap, endCard, overlays } from "./extra.js";
import { room, solid, unclip } from "./parts.js";

room({ w: 10, d: 8, wallZ: -3 });
scene.fog.density = 0.016;
const mat = (hex, em = 0.25) => { const m = mSolid.clone(); m.color.set(hex).multiplyScalar(0.6); m.emissive.set(hex).multiplyScalar(em); return m; };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- timing (every word from words.json) ----------
const T = {
  phone1: g("s1", "phone"),
  s2: S.s2[0], tablet: g("s2", "tablet"), camera: g("s2", "camera"), stream: g("s2", "stream"),
  s3: S.s3[0], dark: g("s3", "dark"), off: g("s3", "off"),
  s4: S.s4[0], plugged: g("s4", "plugged"), pointed: g("s4", "pointed"), bed: g("s4", "bed"),
  s5: S.s5[0], put: g("s5", "put"), drawer: g("s5", "drawer"), turn: g("s5", "turn"), down: g("s5", "down"),
  s6: S.s6[0], ask: g("s6", "ask"), room: g("s6", "room"),
  s7: S.s7[0], s8: S.s8[0],
};

// ---------- left wall + ceiling lamp ----------
scene.add(box(0.1, 3.2, 8, -2.65, 1.6, 1.0, mat(0x15123f, 0.1), false));
scene.add(box(0.5, 0.04, 0.5, 0, 3.15, -0.8, glow(0xfff0d8, 0.8), false));

// ---------- dresser against the back wall (left) with a drawer that slides out (+z) ----------
const DX = -1.3, DTOP = 0.8;
const dresser = new THREE.Group(); scene.add(dresser);
const mDr = mat(0x4a40c0);
dresser.add(box(1.3, DTOP, 0.55, DX, DTOP / 2, -2.68, mDr));
dresser.add(box(1.2, 0.22, 0.03, DX, 0.22, -2.39, mat(0x5a4ce0, 0.2), false)); // lower drawer front (fixed)
solid(dresser);
const drawer = new THREE.Group(); scene.add(drawer);
const mDw = mat(0x6a5cf0, 0.3);
drawer.add(box(1.1, 0.24, 0.04, 0, 0, 0, mDw, false));                 // front
drawer.add(box(1.04, 0.02, 0.48, 0, -0.1, -0.24, mat(0x2e2890, 0.2), false)); // bottom
drawer.add(box(0.02, 0.18, 0.48, -0.52, -0.02, -0.24, mDw, false), box(0.02, 0.18, 0.48, 0.52, -0.02, -0.24, mDw, false));
drawer.add(box(0.22, 0.03, 0.03, 0, 0.03, 0.03, glow(0xfff0d8, 1.2), false)); // handle
const DRAWER_Z = -2.385, DRAWER_Y = 0.56, OPEN = 0.42;
drawer.position.set(DX, DRAWER_Y, DRAWER_Z);

// ---------- bed on the right, along x ----------
const BED = V3(1.3, 0.45, -0.7);
const bed = new THREE.Group(); scene.add(bed);
bed.add(box(2.1, 0.3, 1.4, BED.x, 0.15, BED.z, mat(0x4a40c0)), box(2.0, 0.18, 1.32, BED.x, 0.39, BED.z, mat(0xe8e4ff, 0.12)));
bed.add(box(0.35, 0.12, 0.8, BED.x + 0.78, 0.53, BED.z, mat(0xffffff, 0.2), false), box(0.08, 0.95, 1.4, BED.x + 1.08, 0.48, BED.z, mat(0x2e2890)));
bed.add(box(1.1, 0.04, 1.34, BED.x - 0.35, 0.49, BED.z, mat(0x7d6cff, 0.25), false)); // blanket
solid(bed);
const BED_PTS = [V3(BED.x + 0.75, 0.6, BED.z), V3(BED.x, 0.55, BED.z), V3(BED.x - 0.8, 0.5, BED.z)];

// ---------- clock face for the phone screen (canvas, not a caption) ----------
function clockTex() {
  const c = document.createElement("canvas"); c.width = 256; c.height = 512; const x = c.getContext("2d");
  x.fillStyle = "#1b1650"; x.fillRect(0, 0, 256, 512);
  x.fillStyle = "#ffffff"; x.font = "bold 92px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle";
  x.fillText("23:14", 128, 230);
  x.fillStyle = "#9f8fff"; x.fillRect(58, 300, 140, 10);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// ---------- the old phone, standing in a little stand, screen (+z local) aimed at the bed ----------
const P0 = V3(DX - 0.15, DTOP + 0.125, -2.62);
const PH = new THREE.Group(); scene.add(PH);
const phBody = new THREE.Group(); PH.add(phBody);
phBody.add(box(0.12, 0.24, 0.018, 0, 0, 0, mat(0x1a1830, 0.1), false));
const scrM = new THREE.MeshBasicMaterial({ map: clockTex(), toneMapped: false });
const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.105, 0.2), scrM); scr.position.set(0, -0.005, 0.0095); phBody.add(scr);
const lensM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0x30306a), toneMapped: false });
const lens = new THREE.Mesh(new THREE.SphereGeometry(0.008, 12, 8), lensM); lens.position.set(0, 0.108, 0.01); phBody.add(lens);
const stand = box(0.1, 0.03, 0.1, 0, -0.11, -0.03, mat(0xe8e4ff, 0.2), false); PH.add(stand);
const aim = Math.atan2(BED.x - P0.x, BED.z - P0.z);
PH.position.copy(P0); PH.rotation.y = aim; phBody.rotation.x = -0.12;

// charger cable: phone bottom -> back edge of the dresser -> wall socket low on the back wall
const SOCK = V3(-0.45, 0.32, -2.94);
scene.add(box(0.12, 0.16, 0.02, SOCK.x, SOCK.y, SOCK.z + 0.01, mat(0xe8e4ff, 0.3), false));
const plug = box(0.06, 0.07, 0.05, SOCK.x, SOCK.y, SOCK.z + 0.04, mat(0xe8e4ff, 0.35), false); scene.add(plug);
const mCable = mat(0xe8e4ff, 0.3);
const rods = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1, 6), mCable); scene.add(m); return m; });
const UPv = V3(0, 1, 0), tmpV = V3(0, 0, 0);
function rod(m, a, b) { tmpV.subVectors(b, a); const L = tmpV.length(); m.position.copy(a).addScaledVector(tmpV, 0.5); m.scale.set(1, L, 1); m.quaternion.setFromUnitVectors(UPv, tmpV.normalize()); }
const CA = V3(P0.x, DTOP + 0.01, -2.9), CB = V3(-0.67, DTOP + 0.01, -2.93), CD = V3(-0.55, 0.45, -2.93), CC = V3(SOCK.x, SOCK.y + 0.06, SOCK.z + 0.04);

// ---------- the tablet lying flat on the dresser, screen up ----------
const TAB0 = V3(DX + 0.35, DTOP + 0.012, -2.6);
const TAB = new THREE.Group(); TAB.position.copy(TAB0); TAB.rotation.y = 0.25; scene.add(TAB);
const tabFlip = new THREE.Group(); TAB.add(tabFlip);
tabFlip.add(box(0.34, 0.014, 0.24, 0, 0, 0, mat(0x1a1830, 0.1), false));
const tabScrM = new THREE.MeshBasicMaterial({ color: new THREE.Color(VIOLET).multiplyScalar(0.3), toneMapped: false });
const tabScr = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.2), tabScrM); tabScr.rotation.x = -Math.PI / 2; tabScr.position.y = 0.008; tabFlip.add(tabScr);
const tabLens = new THREE.Mesh(new THREE.SphereGeometry(0.007, 10, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(0x30306a), toneMapped: false }));
tabLens.position.set(0, 0.009, -0.11); tabFlip.add(tabLens);

// ---------- the unknown phone it streams to (red, floats up by the left wall) ----------
function bigPhone(hex) {
  const G = new THREE.Group(); G.add(box(0.12, 0.24, 0.018, 0, 0, 0, mat(0x1a1830, 0.1), false));
  const s = box(0.105, 0.21, 0.002, 0, 0, 0.01, glow(hex, 1.6), false); G.add(s); G.userData.screen = s; scene.add(G); return G;
}
const UPH = V3(-0.85, 1.22, -2.85);
const uph = bigPhone(RED); uph.scale.setScalar(1.0); uph.position.copy(UPH);
const packets = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), glow(RED, 2.5)); scene.add(m); return m; });
const link = beam(RED, 1.2, 0.006);
const sight = BED_PTS.map(() => beam(VIOLET, 1.6, 0.01));

// the guest's own phone (green), floats by the bed in s6
const GPH = V3(0.55, 1.25, -0.55);
const gph = bigPhone(GREEN); gph.scale.setScalar(1.3); gph.position.copy(GPH);

// rings (face the camera every frame)
const RINGS = [];
function ringOf(hex, r) {
  const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(2), toneMapped: false, transparent: true, opacity: 0, depthTest: false });
  const o = new THREE.Mesh(new THREE.TorusGeometry(r, 0.006, 8, 40), m); o.renderOrder = 21; scene.add(o); RINGS.push(o); return o;
}
const rPhone = ringOf(RED, 0.19), rLens = ringOf(RED, 0.035), rTab = ringOf(RED, 0.17), rPlug = ringOf(GREEN, 0.09), rBed = ringOf(VIOLET, 0.5), rDrawer = ringOf(GREEN, 0.3), rG = ringOf(GREEN, 0.2);

// ---------- text ----------
title("NEVER IGNORE THE SPARE PHONE");
cap("s2", "camera", "IT'S A CAMERA", RED);
cap("s2", "stream", "IT CAN STREAM", RED, { boom: 0.3 });
cap("s3", "dark", "DARK SCREEN", RED);
cap("s3", "off", "NOT OFF", RED, { boom: 0.3 });
cap("s4", "plugged", "PLUGGED IN?", GREEN);
cap("s4", "pointed", "FACING THE BED?", VIOLET, { boom: 0.3 });
cap("s5", "drawer", "IN A DRAWER", GREEN);
cap("s5", "face", "OR FACE DOWN", VIOLET, { boom: 0.3 });
cap("s6", "ask", "ASK THE HOST", VIOLET);
cap("s6", "room", "WHY IT'S HERE", GREEN, { boom: 0.3 });
endCard([["IT'S A CAMERA.", 1], ["PUT IT AWAY.", 1]]);

// ---------- shots: [cx, cy, cz, lookx, looky, lookz, fov] ----------
const st = (a, b = a) => [[0, a], [3, b]];
const WIDE = [1.3, 2.2, 1.9, -0.4, 0.65, -1.9, 56];
const OPEN1 = [0.35, 1.6, 0.0, -1.1, 0.82, -2.45, 46], OPEN2 = [-0.15, 1.35, -1.1, -1.3, 0.9, -2.58, 42];
const SH = [
  { at: 0, K: [[0, OPEN1], [3.3, OPEN2]] },
  // s2: phone + tablet + the unknown phone above, from the bed side
  { at: T.s2, K: st([-0.2, 1.32, -1.5, -1.05, 1.0, -2.6, 50], [-0.25, 1.3, -1.55, -1.05, 1.0, -2.6, 47]) },
  // s3: close on the phone screen (unknown phone still top left)
  { at: T.s3, K: st([-0.75, 1.12, -1.85, -1.4, 1.0, -2.55, 44], [-0.8, 1.11, -1.9, -1.4, 1.0, -2.55, 42]) },
  // s4a: phone, cable and socket
  { at: T.s4, K: st([-0.15, 1.15, -1.55, -0.95, 0.62, -2.8, 56], [-0.2, 1.13, -1.6, -0.95, 0.62, -2.8, 54]) },
  // s4b: high wide, sight lines from the phone to the bed
  { at: T.pointed - 0.12, K: st([0.3, 2.45, 1.4, -0.3, 0.6, -1.6, 58], [0.25, 2.42, 1.3, -0.3, 0.6, -1.6, 57]) },
  // s5: the dresser front, drawer + tablet
  { at: T.s5, K: st([-0.55, 1.6, -0.5, -1.2, 0.68, -2.5, 52], [-0.58, 1.58, -0.58, -1.2, 0.68, -2.5, 50]) },
  // s6: the room, closed drawer, tablet face down, the guest's green phone by the bed
  { at: T.s6, K: st([1.1, 1.95, 1.5, -0.25, 0.85, -1.5, 56], [1.0, 1.93, 1.35, -0.25, 0.85, -1.5, 54]) },
  // s7-s8: calm wide
  { at: T.s7, calm: 1, K: [[0, WIDE], [5, [1.4, 2.25, 2.0, -0.4, 0.7, -1.9, 56]]] },
];

const wLens = V3(0, 0, 0), wPh = V3(0, 0, 0), wBottom = V3(0, 0, 0), wTab = V3(0, 0, 0), PIN = V3(DX - 0.1, 0.48, DRAWER_Z - 0.24);
run("spare-phone", (t) => {
  const pul = 0.8 + 0.2 * Math.sin(t * 8);

  // ---- s5: drawer opens, the phone goes in, the drawer closes ----
  const dOpen = sm(T.put - 0.12, T.put + 0.15, t) * (1 - sm(T.drawer + 0.05, T.drawer + 0.32, t));
  drawer.position.z = DRAWER_Z + OPEN * dOpen;
  const lift = sm(T.put, T.drawer, t);
  const inDrawer = t > T.drawer;
  if (!inDrawer) {
    PH.position.set(P0.x + (PIN.x - P0.x) * lift, P0.y + (PIN.y - P0.y) * lift + 0.25 * Math.sin(lift * Math.PI), P0.z + (PIN.z + OPEN - P0.z) * lift);
    PH.rotation.y = aim * (1 - lift); phBody.rotation.x = -0.12 + (-Math.PI / 2 + 0.12) * lift;
  } else {
    PH.position.set(PIN.x, PIN.y, PIN.z + OPEN * dOpen);
    PH.rotation.y = 0; phBody.rotation.x = -Math.PI / 2;
  }
  stand.visible = lift < 0.5;
  PH.updateMatrixWorld(true);
  lens.getWorldPosition(wLens); phBody.getWorldPosition(wPh);
  wBottom.set(0, -0.12, 0); phBody.localToWorld(wBottom);
  rod(rods[0], wBottom, CA); rod(rods[1], CA, CB); rod(rods[2], CB, CD); rod(rods[3], CD, CC);

  // phone screen: clock, goes dark on "dark", stays dark
  const dark = sm(T.dark - 0.05, T.dark + 0.15, t);
  scrM.color.setScalar(1.0 - 0.94 * dark);
  const recording = sm(T.camera - 0.05, T.camera + 0.1, t) * (1 - sm(T.s4 - 0.15, T.s4, t));
  lensM.color.set(0x30306a).lerp(new THREE.Color(RED).multiplyScalar(2), recording * (0.6 + 0.4 * Math.sin(t * 6)));

  // ---- s1: red ring around the phone on "phone" ----
  rPhone.position.copy(wPh);
  rPhone.material.opacity = sm(T.phone1 - 0.05, T.phone1 + 0.1, t) * (1 - sm(T.s2 - 0.15, T.s2, t)) * pul;
  rPhone.scale.setScalar(1 + 0.35 * flash(t, T.phone1));

  // ---- s2: tablet lights up on "tablet", lens ring on "camera" ----
  const tabOn = sm(T.tablet - 0.1, T.tablet + 0.1, t);
  tabFlip.position.y = 0.04 * Math.sin(Math.min(1, tabOn) * Math.PI);
  TAB.updateMatrixWorld(true); tabFlip.getWorldPosition(wTab);
  rTab.position.copy(wTab);
  rTab.material.opacity = tabOn * (1 - sm(T.camera - 0.15, T.camera, t)) * pul;
  rTab.scale.setScalar(1 + 0.35 * flash(t, T.tablet));
  rLens.position.copy(wLens);
  rLens.material.opacity = recording * pul;
  rLens.scale.setScalar(1 + 0.5 * flash(t, T.camera));

  // ---- s2-s3: packets fly from the phone to the unknown phone, keep flying when the screen is dark ----
  const sA = sm(T.stream - 0.1, T.stream + 0.15, t) * (1 - sm(T.s4 - 0.15, T.s4, t));
  uph.visible = sA > 0.01;
  uph.position.set(UPH.x, UPH.y + 0.02 * Math.sin(t * 2.5), UPH.z);
  uph.userData.screen.material.color.set(RED).multiplyScalar(1.2 + 1.2 * flash(t, T.off));
  link.set(wLens, uph.position, sA * 0.5);
  packets.forEach((p, i) => {
    const u = ((t - T.stream) * 0.9 + i / 4) % 1;
    p.visible = sA > 0.01; p.position.copy(wLens).lerp(uph.position, Math.max(0, u)); p.scale.setScalar(0.6 + 0.6 * sA);
  });

  // ---- s4: green ring on the plug, then violet sight lines lens -> bed ----
  rPlug.position.copy(plug.position);
  rPlug.material.opacity = sm(T.plugged - 0.05, T.plugged + 0.1, t) * (1 - sm(T.pointed - 0.2, T.pointed - 0.1, t)) * pul;
  rPlug.scale.setScalar(1 + 0.4 * flash(t, T.plugged));
  const sl = sm(T.pointed - 0.1, T.pointed + 0.25, t) * (1 - sm(T.s5 - 0.15, T.s5, t));
  sight.forEach((b, i) => b.set(wLens, BED_PTS[i], sl * (0.7 + 0.3 * Math.sin(t * 9 + i))));
  rBed.position.copy(BED_PTS[1]);
  rBed.material.opacity = sm(T.bed - 0.05, T.bed + 0.1, t) * (1 - sm(T.s5 - 0.15, T.s5, t)) * pul;

  // ---- s5: green ring on the closed drawer, the tablet flips face down ----
  rDrawer.position.set(DX, DRAWER_Y, DRAWER_Z + 0.03);
  rDrawer.material.opacity = sm(T.drawer + 0.25, T.drawer + 0.4, t) * (1 - sm(T.s6 - 0.15, T.s6, t)) * pul;
  const fl = sm(T.turn - 0.05, T.down + 0.05, t);
  tabFlip.rotation.z = Math.PI * fl;
  tabFlip.position.y += 0.12 * Math.sin(fl * Math.PI) + 0.014 * fl;
  tabScrM.color.set(VIOLET).multiplyScalar(0.3 + 1.6 * tabOn);

  // ---- s6: the guest's own phone by the bed ----
  const gA = sm(T.s6 + 0.05, T.s6 + 0.3, t) * (1 - sm(T.s7 - 0.15, T.s7, t));
  gph.visible = gA > 0.01; gph.scale.setScalar(Math.max(0.001, 1.3 * gA));
  gph.position.set(GPH.x, GPH.y + 0.03 * Math.sin(t * 2.5), GPH.z);
  gph.userData.screen.material.color.set(GREEN).multiplyScalar(0.7 + 0.8 * flash(t, T.ask));
  rG.position.copy(gph.position);
  rG.material.opacity = sm(T.ask - 0.05, T.ask + 0.1, t) * (1 - sm(T.s7 - 0.15, T.s7, t)) * pul;

  const { punch } = shoot(SH, t);
  for (const r of RINGS) r.quaternion.copy(camera.quaternion);
  uph.lookAt(camera.position); gph.lookAt(camera.position);
  unclip();
  const spike = overlays(t);
  bloom.strength = 0.8 + 0.6 * punch * punch + spike;
});
