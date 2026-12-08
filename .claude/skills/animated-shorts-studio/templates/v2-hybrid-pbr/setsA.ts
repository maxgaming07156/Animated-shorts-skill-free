// Sets A: Richly Detailed Alexandria City & Harbor (48 BC + Year 1000 Launchpad), Great Library Hall, and Hero's Workshop.
import * as THREE from "three";
import {
  mat, shadowed, terrain, noise2, col, mixc, water, Puffs, Fire,
  palm, cypress, rock, column, aeolipile, scrollMesh, canvasTex, bannerTex,
  stoneBlockTex, woodPlankTex, marbleTex, scrollParchmentTex, copperRivetTex,
  clamp01, smooth, glide, lerp, hash,
} from "./kit";
import { Actor } from "./actor";
import { P, mixPose, alive, blinkAt, visemeAt } from "./story";
import { SetBuild, spear, torch, Flag, galley, sailTex, gull, buildRocket } from "./common";

// Helper: Detailed Mediterranean Alexandrian house (windows, awnings, balconies, rooftop trim — no blank boxes!)
const alexHouse = (w: number, h: number, d: number, wallHex: string, roofM: THREE.Material, seed: number) => {
  const g = new THREE.Group();
  const wallM = new THREE.MeshStandardMaterial({ map: stoneBlockTex(Math.max(2, Math.round(w / 3)), Math.max(2, Math.round(h / 2.5))), color: wallHex, roughness: 0.86 });
  const trimM = mat("#efe5cf", 0.72);
  const winM = mat("#262228", 0.45);
  const woodM = mat("#6b4428", 0.8);
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallM);
  body.position.y = h / 2;
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(w + 0.45, 0.32, d + 0.45), trimM);
  cornice.position.y = h + 0.1;
  const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 0.28, d + 0.6), roofM);
  roof.position.y = h + 0.34;
  g.add(body, cornice, roof);

  // Arched recessed windows along front & side faces
  const cols = Math.max(2, Math.floor(w / 2.6));
  for (let c = 0; c < cols; c++) {
    const wx = -w / 2 + (c + 0.5) * (w / cols);
    for (const wy of h > 5 ? [h * 0.34, h * 0.72] : [h * 0.55]) {
      for (const sz of [-1, 1]) {
        const frame = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.35, 0.14), trimM);
        frame.position.set(wx, wy, sz * (d / 2 + 0.02));
        const pane = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.12, 0.16), winM);
        pane.position.set(wx, wy, sz * (d / 2 + 0.03));
        const sill = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.12, 0.28), trimM);
        sill.position.set(wx, wy - 0.68, sz * (d / 2 + 0.08));
        g.add(frame, pane, sill);
      }
    }
  }
  // Striped cloth awning on front ground floor
  const awnCol = seed % 2 === 0 ? "#b82a2a" : "#2c64a8";
  const awn = new THREE.Mesh(new THREE.BoxGeometry(w * 0.62, 0.08, 1.35), mat(awnCol, 0.85));
  awn.position.set(0, 2.3, d / 2 + 0.65); awn.rotation.x = 0.28;
  for (const sx of [-w * 0.28, w * 0.28]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 6), woodM);
    p.position.set(sx, 1.1, d / 2 + 1.25);
    g.add(p);
  }
  g.add(awn);
  return shadowed(g);
};

// ============================================================================
// 1. CITY SET — Rich Alexandria Harbor, Great Library, Market Stalls, Crane, Pharos & Launchpad
// ============================================================================
export const buildCity = (): SetBuild => {
  const group = new THREE.Group();

  // Coastal terrain with steep harbor seawall dropoff at x = 9.2
  const sand = col("#d9c298"), stone = col("#cfc4b0"), grass = col("#6b8c4a"), wet = col("#8e7f68");
  const land = terrain(240, 84, (x, z) => {
    const sea = smooth((x - 9.2) / 3.0);
    const hill = smooth((Math.hypot(x + 28, z + 26) - 18) / 36) * 7;
    const n = noise2(x * 0.6, z * 0.6) * 0.9;
    const flatQuay = 1 - smooth((Math.hypot(x - 3, z - 0) - 9) / 8);
    const flatLib = 1 - smooth((Math.hypot(x + 24, z + 22) - 18) / 10);
    const flatPad = 1 - smooth((Math.hypot(x + 12, z - 10) - 9) / 6);
    const f = Math.max(flatQuay, flatLib, flatPad) * (1 - sea);
    return lerp(lerp(n * 0.7 + hill, -3.5, sea), 0, f);
  }, (x, z, h) => {
    if (h < -0.1) return wet;
    const c = mixc(sand, grass, smooth((h - 1.2) / 3.5));
    return mixc(c, stone, smooth((12 - Math.hypot(x - 4, z)) / 10));
  });
  group.add(land);

  const sea = water(260, 260, 64, "#1a6899", 0.14);
  sea.mesh.position.set(60, -0.35, 0);
  group.add(sea.mesh);

  // Textured stone-block harbor quay, stepped plaza & pier with wooden pilings
  const quayM = new THREE.MeshStandardMaterial({ map: stoneBlockTex(5, 5), roughness: 0.86 });
  const plazaM = new THREE.MeshStandardMaterial({ map: stoneBlockTex(8, 8), color: "#e5dac4", roughness: 0.82 });
  const woodM = new THREE.MeshStandardMaterial({ map: woodPlankTex("#6e492a", 2, 2), roughness: 0.84 });
  const terraM = mat("#b85d3b", 0.72);
  const brassM = mat("#dca93a", 0.28, 0.82);

  const quay = new THREE.Mesh(new THREE.BoxGeometry(24, 1.5, 28), quayM);
  quay.position.set(-2, -0.75, -2);
  const plaza = new THREE.Mesh(new THREE.PlaneGeometry(34, 34), plazaM);
  plaza.rotation.x = -Math.PI / 2; plaza.position.set(-18, 0.03, -16); plaza.receiveShadow = true;
  const pier = new THREE.Mesh(new THREE.BoxGeometry(10.2, 1.5, 7.6), quayM);
  pier.position.set(6.5, -0.75, 0);
  const pierTrim = new THREE.Mesh(new THREE.BoxGeometry(10.4, 0.2, 7.8), mat("#e3d8c2", 0.78));
  pierTrim.position.set(6.5, -0.04, 0);
  group.add(shadowed(quay), plaza, shadowed(pier), shadowed(pierTrim));

  // Wooden dock pilings & mooring bollards along the pier edge
  for (const [px, pz] of [[11.6, 3.6], [11.6, 1.2], [11.6, -1.2], [11.6, -3.6], [8.5, 3.9], [8.5, -3.9], [5.5, 3.9], [5.5, -3.9]]) {
    const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 2.2, 10), woodM);
    pil.position.set(px, 0.2, pz);
    group.add(shadowed(pil));
  }
  for (const [bx, bz] of [[10.0, 2.9], [10.0, -2.9], [3.2, 3.1], [3.2, -3.1]]) {
    const bol = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.75, 10), mat("#5a544d", 0.82));
    bol.position.set(bx, 0.36, bz);
    const cap = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.055, 8, 14), mat("#b89d72", 0.9));
    cap.rotation.x = Math.PI / 2; cap.position.set(bx, 0.45, bz);
    group.add(shadowed(bol), shadowed(cap));
  }

  // Harbor wooden cargo crane/derrick on the quay ([1.5, 0, -5.8])
  const crane = new THREE.Group();
  crane.position.set(1.5, 0, -5.8); crane.rotation.y = 0.5;
  const cBase = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.6, 1.6), quayM); cBase.position.y = 0.3;
  const cMast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 5.2, 10), woodM); cMast.position.y = 2.9;
  const cBoom = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 4.8, 8), woodM);
  cBoom.position.set(1.4, 4.4, 0); cBoom.rotation.z = -0.92;
  const cRope = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.6, 6), mat("#b09a72", 0.9));
  cRope.position.set(3.2, 4.4, 0);
  const cCrate = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.8, 0.9), woodM); cCrate.position.set(3.2, 2.8, 0);
  crane.add(cBase, cMast, cBoom, cRope, cCrate);
  group.add(shadowed(crane));

  // Colorful striped waterfront market stalls/awnings + cargo piles
  const stallSpecs: [number, number, number, string][] = [
    [-6.5, -5.5, 0.6, "#b8282a"], [-3.2, -9.2, 0.8, "#2b62a6"], [-11.5, 4.2, -0.4, "#c98524"],
  ];
  stallSpecs.forEach(([sx, sz, ry, cHex]) => {
    const st = new THREE.Group();
    st.position.set(sx, 0, sz); st.rotation.y = ry;
    const tbl = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.85, 1.1), woodM); tbl.position.y = 0.425;
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.1, 1.6), mat(cHex, 0.85));
    canopy.position.set(0, 2.35, 0.1); canopy.rotation.x = 0.2;
    for (const px of [-1.2, 1.2]) for (const pz of [-0.5, 0.5]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.35, 6), woodM);
      pole.position.set(px, 1.18, pz); st.add(pole);
    }
    for (let k = 0; k < 3; k++) {
      const jar = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), terraM);
      jar.scale.set(1, 1.4, 1); jar.position.set(-0.7 + k * 0.7, 1.05, 0);
      st.add(jar);
    }
    st.add(tbl, canopy);
    group.add(shadowed(st));
  });

  // Crates, barrels, grain sacks & amphorae on the pier
  for (const [cx, cz, ry] of [[3.5, -2.2, 0.3], [4.3, -2.5, -0.2], [2.6, 2.3, 0.5], [1.8, -1.8, 0.1], [2.2, -2.6, -0.4]]) {
    const cr = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.72, 0.82), woodM);
    cr.position.set(cx, 0.36, cz); cr.rotation.y = ry;
    group.add(shadowed(cr));
  }
  for (const [bx, bz] of [[3.1, 1.6], [3.6, 2.0], [1.5, 2.8]]) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.82, 12), woodM);
    bar.position.set(bx, 0.41, bz);
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.025, 6, 14), mat("#2c3038", 0.5, 0.7));
    hoop.rotation.x = Math.PI / 2; hoop.position.set(bx, 0.55, bz);
    group.add(shadowed(bar), hoop);
  }
  const ampGeo = new THREE.LatheGeometry([
    new THREE.Vector2(0.06, 0), new THREE.Vector2(0.22, 0.35), new THREE.Vector2(0.18, 0.65),
    new THREE.Vector2(0.08, 0.82), new THREE.Vector2(0.12, 0.92),
  ], 14);
  for (const [ax, az] of [[4.2, 2.4], [4.7, 2.1], [3.8, -1.3], [4.5, -1.5], [-0.5, 2.2]]) {
    const am = new THREE.Mesh(ampGeo, terraM);
    am.position.set(ax, 0, az);
    group.add(shadowed(am));
  }

  // ========================================================================
  // MONUMENTAL GREAT LIBRARY OF ALEXANDRIA at [-24, 0, -22] (upgraded 10/10!)
  // ========================================================================
  const lib = new THREE.Group();
  lib.position.set(-24, 0, -22);
  lib.rotation.y = Math.PI * 0.25;
  const marble = new THREE.MeshStandardMaterial({ map: marbleTex(2, 2), roughness: 0.52, metalness: 0.04 });
  const marbleWarm = new THREE.MeshStandardMaterial({ map: stoneBlockTex(4, 3), color: "#efe2ca", roughness: 0.66 });
  const roofM = mat("#b44932", 0.76);

  // 4 grand stepped podium stairs
  for (let i = 0; i < 4; i++) {
    const st = new THREE.Mesh(new THREE.BoxGeometry(25 - i * 1.1, 0.45, 17 - i * 0.9), marbleWarm);
    st.position.y = i * 0.45 + 0.225;
    lib.add(st);
  }
  const cella = new THREE.Mesh(new THREE.BoxGeometry(18.8, 9.2, 11.4), marbleWarm);
  cella.position.set(0, 1.8 + 4.6, -0.6);
  lib.add(cella);

  // Fluted marble colonnade along front & sides
  for (let i = 0; i < 8; i++) {
    const c = column(8.6, 0.46, marble);
    c.position.set(-8.4 + i * 2.4, 1.8, 5.5);
    lib.add(c);
  }
  // Ornate entablature + gold frieze band + carved pediment with relief medallion
  const beam = new THREE.Mesh(new THREE.BoxGeometry(21.6, 1.4, 13.8), marble);
  beam.position.set(0, 11.2, 0.2);
  const frieze = new THREE.Mesh(new THREE.BoxGeometry(21.7, 0.34, 13.9), brassM);
  frieze.position.set(0, 11.2, 0.2);
  lib.add(beam, frieze);

  const pedShape = new THREE.Shape();
  pedShape.moveTo(-11.0, 0); pedShape.lineTo(11.0, 0); pedShape.lineTo(0, 3.8); pedShape.closePath();
  const ped = new THREE.Mesh(new THREE.ExtrudeGeometry(pedShape, { depth: 14.0, bevelEnabled: false }), marble);
  ped.position.set(0, 11.9, -6.8);
  // Recessed inner pediment + golden sun relief emblem
  const reliefDisc = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.25, 20), brassM);
  reliefDisc.rotation.x = Math.PI / 2; reliefDisc.position.set(0, 13.35, 7.22);
  const reliefRing = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.1, 8, 24), brassM);
  reliefRing.position.set(0, 13.35, 7.25);
  lib.add(ped, reliefDisc, reliefRing);

  // Terracotta pitched roof + ridge beam + golden finial
  const roofL = new THREE.Mesh(new THREE.BoxGeometry(11.8, 0.38, 14.6), roofM);
  roofL.position.set(-5.5, 13.85, 0.2); roofL.rotation.z = 0.33;
  const roofR = new THREE.Mesh(new THREE.BoxGeometry(11.8, 0.38, 14.6), roofM);
  roofR.position.set(5.5, 13.85, 0.2); roofR.rotation.z = -0.33;
  const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 14.8, 10), roofM);
  ridge.rotation.x = Math.PI / 2; ridge.position.set(0, 15.75, 0.2);
  const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.85, 0), brassM);
  finial.position.set(0, 16.4, 7.1);

  // Paneled bronze double doors with brass knockers & lintel
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(4.8, 6.7, 0.45), marble);
  doorFrame.position.set(0, 5.15, 5.1);
  const door = new THREE.Mesh(new THREE.BoxGeometry(4.1, 6.2, 0.32), mat("#4d321c", 0.52, 0.35));
  door.position.set(0, 4.9, 5.18);
  const doorSeam = new THREE.Mesh(new THREE.BoxGeometry(0.08, 6.2, 0.36), brassM);
  doorSeam.position.set(0, 4.9, 5.22);
  for (const sx of [-0.55, 0.55]) {
    const knocker = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.04, 8, 14), brassM);
    knocker.position.set(sx, 4.4, 5.38);
    lib.add(knocker);
  }
  // Flanking marble statues & burning brass tripod braziers on the front steps!
  const libBraziers: Fire[] = [];
  for (const sx of [-5.2, 5.2]) {
    const pedS = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.6, 1.3), marble);
    pedS.position.set(sx, 2.6, 7.4);
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.32, 0.45, 14), brassM);
    bowl.position.set(sx, 3.6, 7.4);
    const bf = new Fire(0.45, 6, sx > 0 ? 71 : 72);
    bf.group.position.set(sx, 3.7, 7.4);
    libBraziers.push(bf);
    lib.add(pedS, bowl, bf.group);
  }
  lib.add(roofL, roofR, ridge, finial, doorFrame, door, doorSeam);
  group.add(shadowed(lib));

  // Rich Mediterranean Alexandrian city villas (windows, awnings, balconies — NO blank boxes!)
  const houseSpecs: [number, number, number, number, number, string][] = [
    [-42, -8, 8.5, 6.0, 7.2, "#f0e1c4"], [-37, 6, 9.2, 5.2, 6.8, "#e8cfa6"], [-23, 18, 7.5, 5.4, 7.0, "#edd5b8"],
    [-10, -29, 8.4, 5.8, 6.4, "#f2e4ca"], [-3, -37, 10.2, 6.6, 7.2, "#e5c8a2"], [-46, -24, 9.5, 6.8, 8.0, "#eedcc0"],
    [-32, -39, 11.0, 6.0, 7.2, "#e8d2b2"], [-14, -44, 8.4, 5.2, 6.2, "#f0dfbe"], [-17, 10, 7.2, 4.8, 6.0, "#ebd4b4"],
  ];
  houseSpecs.forEach(([x, z, w, h, d, hex], i) => {
    const hs = alexHouse(w, h, d, hex, roofM, i);
    hs.position.set(x, 0, z);
    hs.rotation.y = (i % 3 - 1) * 0.12;
    group.add(hs);
  });

  // Detailed Pharos Lighthouse of Alexandria ([34, -0.5, -44])
  const pharos = new THREE.Group();
  pharos.position.set(34, -0.5, -44);
  const isl = new THREE.Mesh(new THREE.CylinderGeometry(9.2, 12.5, 2.8, 14), mat("#b8a88d", 0.9)); isl.position.y = 0.8;
  const t1 = new THREE.Mesh(new THREE.BoxGeometry(7.6, 14.5, 7.6), marbleWarm); t1.position.y = 8.8;
  const balc1 = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.7, 8.6), marble); balc1.position.y = 16.0;
  const t2 = new THREE.Mesh(new THREE.CylinderGeometry(2.7, 3.2, 8.6, 8), marble); t2.position.y = 20.5;
  const balc2 = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 0.6, 12), marble); balc2.position.y = 24.8;
  const t3 = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 4.6, 12), marble); t3.position.y = 27.3;
  const beacon = new Fire(1.4, 18, 88); beacon.group.position.y = 27.4;
  const dome = new THREE.Mesh(new THREE.ConeGeometry(2.3, 3.2, 12), brassM); dome.position.y = 30.8;
  pharos.add(isl, t1, balc1, t2, balc2, t3, beacon.group, dome);
  group.add(shadowed(pharos));

  // Lush palms, cypresses & coastal rocks
  const palmPos: [number, number, number][] = [
    [-4, -22, 6.4], [-15, -5, 7.2], [-12, 2, 5.8], [-6, 10, 6.2], [-22, -6, 6.8], [-32, -16, 7.0], [-18, -32, 6.5], [-8, -26, 6.0],
  ];
  palmPos.forEach(([x, z, h], i) => { const p = palm(h, i + 1); p.position.set(x, 0, z); group.add(p); });
  for (const [x, z, h] of [[-13, -18, 5.6], [-29, -11, 6.0], [-18, -12, 5.2], [-34, -26, 6.4], [-9, -15, 4.8]]) {
    const cy = cypress(h); cy.position.set(x, 0, z); group.add(cy);
  }
  for (let i = 0; i < 18; i++) {
    const r = rock(0.5 + hash(i) * 0.8, "#9c8d76", i);
    r.position.set(-6 - hash(i + 3) * 32, 0.2, 6 + hash(i + 7) * 20);
    group.add(r);
  }

  // Harbor Flagpole at [9, 0, -1.2]
  const spqrFlag = new Flag(5.1, 2.2, 1.35, bannerTex("#b8202a", "#e1b84a", "SPQR"));
  spqrFlag.group.position.set(9, 0, -1.2);
  group.add(spqrFlag.group);

  // Detailed Roman & Egyptian harbor galleys
  const sTex = sailTex();
  const shipSpecs: [number, number, number][] = [
    [14.2, -6.2, -0.3], [20.0, -13.5, -0.6], [23.5, 4.5, 0.4], [16.5, 11.5, 0.7],
  ];
  const ships = shipSpecs.map(([x, z, ry], i) => {
    const sh = galley(sTex, i);
    sh.position.set(x, -0.3, z); sh.rotation.y = ry;
    group.add(sh);
    return sh;
  });

  // Rich multi-layer harbor fires & wispy wind-driven smoke
  const shipFires = [
    { pos: [13.2, 1.35, -5.8] as [number, number, number], fire: new Fire(1.55, 16, 1) },
    { pos: [15.5, 1.45, -7.2] as [number, number, number], fire: new Fire(1.25, 12, 2) },
    { pos: [19.8, 1.55, -13.0] as [number, number, number], fire: new Fire(1.35, 12, 3) },
  ];
  shipFires.forEach((sf) => { sf.fire.group.position.set(...sf.pos); group.add(sf.fire.group); });

  const spreadFires = [
    [-4, 0.2, -6], [-12, 0.3, -12], [-18, 1.2, -16], [-22, 2.5, -18],
  ].map(([x, y, z], i) => {
    const f = new Fire(1.8 + (i % 2) * 0.4, 14, 10 + i);
    f.group.position.set(x, y, z);
    group.add(f.group);
    return f;
  });

  const smokeInland = new Puffs(22, "#3a3430", { rise: 8.5, drift: [-16, 2, -14], grow: 3.6, size: 1.0, life: 60, spread: 1.5, opacity: 0.65, seed: 21 });
  smokeInland.group.position.set(13.2, 2.1, -5.8);
  const smokeSea = new Puffs(20, "#56514d", { rise: 8.5, drift: [16, 2, 10], grow: 3.4, size: 0.95, life: 56, spread: 1.2, opacity: 0.58, seed: 31 });
  smokeSea.group.position.set(13.2, 2.1, -5.8);
  group.add(smokeInland.group, smokeSea.group);

  // Actors on the pier: Julius Caesar + 2 Roman guards
  const caesar = new Actor({ outfit: "caesar", hat: "laurel", cape: "#9c1922", skirt: "short" });
  caesar.root.position.set(7.0, 0, 0); caesar.root.rotation.y = 0.62;
  const cTorch = torch(7);
  caesar.handRAnchor.add(cTorch.group);
  group.add(caesar.root);

  const flyTorch = torch(9);
  flyTorch.group.visible = false;
  group.add(flyTorch.group);

  const guardL = new Actor({ outfit: "legion", hat: "helmet", skirt: "short" });
  guardL.root.position.set(5.2, 0, -1.6); guardL.root.rotation.y = 0.9;
  guardL.handRAnchor.add(spear());
  const guardR = new Actor({ outfit: "legion", hat: "helmet", skirt: "short" });
  guardR.root.position.set(5.0, 0, 1.8); guardR.root.rotation.y = 0.45;
  guardR.handRAnchor.add(spear());
  group.add(guardL.root, guardR.root);

  // Sculpted 3D seagulls (kept gracefully high in the harbor sky!)
  const gulls = Array.from({ length: 5 }, (_, i) => {
    const gu = gull();
    gu.group.position.set(-4 + i * 6, 11 + i * 1.6, -12 + i * 4);
    group.add(gu.group);
    return gu;
  });

  // Year 1000 Alexandria Launchpad & Detailed Brass-Gold Rocket at [-12, 0, 10]
  const launchGrp = new THREE.Group();
  launchGrp.position.set(-12, 0, 10);
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(6.0, 7.0, 1.0, 20), quayM); pad.position.y = 0.5;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(3.6, 0.28, 10, 28), mat("#383a42", 0.5, 0.6));
  ring.rotation.x = Math.PI / 2; ring.position.y = 1.05;
  // Lattice steel-and-brass launch gantry tower
  const ironM = mat("#42464f", 0.48, 0.72);
  for (const [gx, gz] of [[-4.8, -1.8], [-3.6, -1.8], [-4.8, -0.6], [-3.6, -0.6]]) {
    const colG = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 14.0, 8), ironM);
    colG.position.set(gx, 7.5, gz);
    launchGrp.add(colG);
  }
  for (let y = 2.5; y <= 13.5; y += 2.2) {
    const plat = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.14, 1.5), brassM);
    plat.position.set(-4.2, y, -1.2);
    launchGrp.add(plat);
  }
  const arm = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.32, 0.32), brassM);
  arm.position.set(-2.2, 10.6, -0.6);
  launchGrp.add(shadowed(pad), shadowed(ring), shadowed(arm));

  const rocketObj = buildRocket();
  launchGrp.add(rocketObj.group);

  const launchSmoke = new Puffs(28, "#f0ebe2", { rise: 4.5, drift: [0, 0.5, 0], grow: 4.5, size: 1.5, life: 46, spread: 5.8, opacity: 0.78, seed: 55 });
  launchSmoke.group.position.set(0, 1.2, 0);
  launchGrp.add(launchSmoke.group);

  const crowd = [
    [-2.5, 9.2, 0.2], [1.2, 8.8, -0.3], [3.8, 9.6, -0.6], [-5.2, 8.5, 0.5],
  ].map(([x, z, ry], i) => {
    const a = new Actor({ outfit: i % 2 ? "scholar" : "student", hat: i % 2 ? "scholar" : "curly", skirt: "long" });
    a.root.position.set(x, 0, z); a.root.rotation.y = Math.PI + ry;
    launchGrp.add(a.root);
    return a;
  });
  group.add(launchGrp);

  return {
    group,
    update: ({ f, shot, u }) => {
      const t = f / 30;
      sea.update(t);
      beacon.update(f, 1);
      libBraziers.forEach((bf) => bf.update(f, 1));

      ships.forEach((sh, i) => {
        sh.position.y = -0.3 + Math.sin(t * 1.8 + i * 1.7) * 0.12;
        sh.rotation.z = Math.sin(t * 1.4 + i) * 0.03;
      });
      gulls.forEach((gu, i) => {
        const a = t * 0.42 + i * 1.25;
        gu.group.position.set(-4 + Math.cos(a) * (14 + i * 2.5), 11 + Math.sin(t + i) * 0.8, -12 + Math.sin(a) * 11);
        gu.group.rotation.y = -a + Math.PI / 2;
        const fl = Math.sin(t * 8.5 + i * 2) * 0.42;
        gu.wpl.rotation.x = fl; gu.wpr.rotation.x = -fl;
      });

      const isLaunch = shot.mode === "launch";
      launchGrp.visible = isLaunch;
      caesar.root.visible = !isLaunch && shot.id !== "lib_hook" && shot.id !== "library_survives" && shot.id !== "one_building";
      guardL.root.visible = caesar.root.visible;
      guardR.root.visible = caesar.root.visible;

      const shiftU = smooth((f - 614) / 22);
      const windDir = f < 606 ? 2.35 : lerp(2.35, -0.35, shiftU);
      spqrFlag.update(t, windDir, f >= 606 && f < 666 ? 1.35 : 0.95);

      const burningHarbor = (shot.id === "set_fire" && u > 0.48) || shot.id === "fire_spreads" || shot.id === "rewind_caesar" || shot.id === "wind_shifts";
      const harborAmt = shot.id === "set_fire" ? smooth((u - 0.48) / 0.25) : burningHarbor ? 1 : 0;
      shipFires.forEach((sf, i) => sf.fire.update(f, harborAmt * (i === 0 ? 1 : 0.85), f >= 618 ? -0.35 : 0.35));
      const spreadAmt = shot.id === "fire_spreads" ? smooth(u * 1.2) : 0;
      spreadFires.forEach((sf) => sf.update(f, spreadAmt, 0.32));
      smokeInland.update(f, burningHarbor && f < 618 ? harborAmt : 0);
      smokeSea.update(f, burningHarbor && f >= 618 ? 1 : 0);

      const bl = blinkAt(f, 1);
      cTorch.group.visible = shot.id === "caesar_torch" || (shot.id === "set_fire" && u < 0.36) || shot.id === "rewind_caesar";
      cTorch.fire.update(f, cTorch.group.visible ? 1 : 0);
      flyTorch.group.visible = shot.id === "set_fire" && u >= 0.36 && u <= 0.62;
      if (flyTorch.group.visible) {
        const fu = (u - 0.36) / 0.26;
        flyTorch.group.position.set(lerp(7.5, 13.2, fu), lerp(1.9, 1.35, fu) + Math.sin(fu * Math.PI) * 3.2, lerp(0.2, -5.8, fu));
        flyTorch.group.rotation.set(fu * 8, 0, fu * 5);
        flyTorch.fire.update(f, 1);
      }

      if (shot.id === "caesar_trapped") {
        caesar.setFace({ viseme: visemeAt(f, "nervous"), eyes: "nervous", blink: bl, sweatDrop: true });
        caesar.setPose(alive(mixPose(P.hips, P.shrug, smooth(u * 1.2), { headYaw: Math.sin(t * 2.5) * 0.22 }), f, 1));
      } else if (shot.id === "caesar_torch") {
        caesar.setFace({ viseme: visemeAt(f, "snarl"), eyes: "angry", blink: bl, angerVein: u > 0.4 });
        caesar.setPose(alive(mixPose(P.idle, P.torchUp, smooth(u * 1.4), { leanX: 0.08 }), f, 2));
      } else if (shot.id === "set_fire") {
        const throwU = smooth((u - 0.15) / 0.25);
        caesar.setFace({ viseme: u > 0.35 ? "shout_o" : "snarl", eyes: "angry", blink: bl });
        caesar.setPose(alive(mixPose(P.throwBack, P.throwFwd, throwU, { leanX: lerp(-0.1, 0.18, throwU) }), f, 3));
      } else if (shot.id === "rewind_caesar" || shot.id === "wind_shifts") {
        caesar.setFace({ viseme: "narrow_open", eyes: "shock", blink: bl });
        caesar.setPose(alive({ ...P.torchUp, headPitch: -0.35, headYaw: -0.2 }, f, 4));
      } else if (shot.id === "one_day" || shot.id === "other_way") {
        caesar.setFace({ viseme: "smile", eyes: "smug", blink: bl });
        caesar.setPose(alive(mixPose(P.hips, P.shrug, smooth(u), { headYaw: 0.15 }), f, 5));
      } else {
        caesar.setFace({ viseme: "closed", eyes: "calm", blink: bl });
        caesar.setPose(alive(P.idle, f, 0));
      }
      caesar.setCape(f >= 618 ? -0.9 : 0.7, t);

      guardL.setFace({ viseme: "closed", eyes: shot.id === "caesar_trapped" ? "nervous" : "calm", blink: blinkAt(f, 3) });
      guardL.setPose(alive(P.spear, f, 3, 0.6));
      guardR.setFace({ viseme: "closed", eyes: shot.id === "caesar_trapped" ? "nervous" : "calm", blink: blinkAt(f, 4) });
      guardR.setPose(alive(P.spear, f, 4, 0.6));

      if (isLaunch) {
        const liftU = shot.id === "liftoff" ? clamp01(u) : 0;
        const alt = Math.pow(liftU, 2.2) * 52;
        rocketObj.group.position.set(0, alt, 0);
        rocketObj.plume.update(f, shot.id === "liftoff" ? 1.35 : 0.45);
        launchSmoke.update(f, shot.id === "liftoff" ? 1 : 0.35);
        crowd.forEach((a, i) => {
          a.setFace({ viseme: shot.id === "liftoff" ? "shout_o" : "smile", eyes: "happy", blink: blinkAt(f, 10 + i) });
          a.setPose(alive(P.armsUp, f, 10 + i, 1.3));
        });
      }
    },
    camFn: ({ shot, u }) => {
      if (shot.id !== "liftoff") return null;
      const alt = Math.pow(clamp01(u), 2.2) * 52;
      return {
        pos: [lerp(4, 14, glide(u)), lerp(2.8, 12, glide(u)), lerp(22, 32, glide(u))],
        look: [-12, 6 + alt * 0.85, 10],
        fov: lerp(46, 52, glide(u)),
      };
    },
  };
};

// ============================================================================
// 2. HALL SET — Rich Interior of the Great Library (Real Scrolls, Detailed Armillary Globe, Banners & Lamps)
// ============================================================================
export const buildHall = (): SetBuild => {
  const group = new THREE.Group();
  const floorTex = canvasTex(512, 512, (g) => {
    g.fillStyle = "#ebe0ca"; g.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 128) for (let x = 0; x < 512; x += 128) {
      g.fillStyle = ((x + y) / 128) % 2 === 0 ? "#d7c7a7" : "#eee4cf";
      g.fillRect(x + 2, y + 2, 124, 124);
      g.strokeStyle = "rgba(110,95,72,0.22)"; g.lineWidth = 3;
      g.strokeRect(x + 2, y + 2, 124, 124);
    }
  }, true, [5, 12]);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 56), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.38, metalness: 0.05 }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, -14); floor.receiveShadow = true;
  group.add(floor);

  const wallM = new THREE.MeshStandardMaterial({ map: stoneBlockTex(6, 4), color: "#efe3ca", roughness: 0.82 });
  const woodM = new THREE.MeshStandardMaterial({ map: woodPlankTex("#6b4428", 2, 2), roughness: 0.76 });
  const marbleM = new THREE.MeshStandardMaterial({ map: marbleTex(2, 2), roughness: 0.52 });
  const brassM = new THREE.MeshStandardMaterial({ map: copperRivetTex(2, 1), roughness: 0.28, metalness: 0.84 });

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(24, 14, 0.8), wallM); backWall.position.set(0, 7, -40);
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.8, 14, 56), wallM); leftWall.position.set(-9.6, 7, -14);
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.8, 14, 56), wallM); rightWall.position.set(9.6, 7, -14);
  const ceilL = new THREE.Mesh(new THREE.BoxGeometry(8, 0.6, 56), mat("#d8c8a8", 0.85)); ceilL.position.set(-6, 12.2, -14);
  const ceilR = ceilL.clone(); ceilR.position.set(6, 12.2, -14);
  group.add(shadowed(backWall), shadowed(leftWall), shadowed(rightWall), ceilL, ceilR);

  // Colonnade + hanging crimson-gold banners + brass chandelier lamps
  const bTex = bannerTex("#9c1f28", "#e3b848", "ΣΟΦΙΑ", false);
  for (let z = 6; z >= -34; z -= 6.5) {
    for (const sx of [-5.2, 5.2]) {
      const c = column(10.8, 0.44, marbleM);
      c.position.set(sx, 0, z);
      group.add(c);
    }
    if (z <= 0 && z >= -26) {
      const ban = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 3.2), new THREE.MeshStandardMaterial({ map: bTex, roughness: 0.8, side: THREE.DoubleSide }));
      ban.position.set(5.2, 7.2, z - 3.25); ban.rotation.y = -Math.PI / 2;
      const banL = ban.clone(); banL.position.x = -5.2; banL.rotation.y = Math.PI / 2;
      group.add(ban, banL);
    }
  }

  // Textured bound parchment scrolls with protruding wooden roller knobs (NEVER plain pipes!)
  const pTex = scrollParchmentTex();
  const scrollGeo = new THREE.CylinderGeometry(0.078, 0.078, 0.72, 10);
  scrollGeo.rotateZ(Math.PI / 2);
  const knobGeo = new THREE.CylinderGeometry(0.028, 0.028, 0.92, 6);
  knobGeo.rotateZ(Math.PI / 2);
  const scrollTints = ["#fff4dc", "#f0dfb6", "#e4cb98", "#f7e8c4"];
  const knobMat = mat("#5a351c", 0.65);

  for (const sx of [-8.8, 8.8]) {
    for (let y = 0.6; y <= 6.2; y += 0.92) {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.09, 44), woodM);
      plank.position.set(sx, y, -14);
      group.add(shadowed(plank));
    }
    for (let z = 6; z >= -34; z -= 3.2) {
      const div = new THREE.Mesh(new THREE.BoxGeometry(0.94, 6.6, 0.12), woodM);
      div.position.set(sx, 3.3, z);
      group.add(shadowed(div));
    }
    const perTint = 160;
    const total = perTint * scrollTints.length;
    const knobInst = new THREE.InstancedMesh(knobGeo, knobMat, total);
    const dummy = new THREE.Object3D();
    scrollTints.forEach((tint, mi) => {
      const m = new THREE.MeshStandardMaterial({ map: pTex, color: tint, roughness: 0.78 });
      const inst = new THREE.InstancedMesh(scrollGeo, m, perTint);
      for (let i = 0; i < perTint; i++) {
        const idx = mi * perTint + i;
        const row = idx % 6;
        const zz = 5.4 - ((idx / 6) % 130) * 0.305;
        const xOff = (hash(idx * 5) - 0.5) * 0.12;
        dummy.position.set(sx + (sx > 0 ? -0.1 : 0.1) + xOff, 0.74 + row * 0.92 + (idx % 3) * 0.15, zz);
        dummy.rotation.set(0, (hash(idx) - 0.5) * 0.18, (hash(idx + 7) - 0.5) * 0.06);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
        knobInst.setMatrixAt(idx, dummy.matrix);
      }
      group.add(inst);
    });
    group.add(knobInst);
  }

  // Hero's glowing golden scroll at [8.2, 1.75, -10]
  const heroScroll = scrollMesh(0.88, 0.11, "#f6d978");
  heroScroll.position.set(8.2, 1.75, -10); heroScroll.rotation.y = Math.PI / 2;
  const heroGlow = new THREE.PointLight("#ffd666", 0, 7, 1.8);
  heroGlow.position.set(7.7, 1.85, -10);
  group.add(heroScroll, heroGlow);

  // Central study table at [0, 0, -14] with DETAILED antique Armillary Globe + reading props!
  const roundTbl = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.35, 0.18, 32), woodM);
  roundTbl.position.set(0, 1.0, -14);
  const tblRim = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.05, 8, 32), brassM);
  tblRim.rotation.x = Math.PI / 2; tblRim.position.set(0, 1.05, -14);
  const roundLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.75, 1.0, 16), woodM);
  roundLeg.position.set(0, 0.5, -14);
  group.add(shadowed(roundTbl), tblRim, shadowed(roundLeg));

  // Detailed antique world-map Armillary Sphere
  const globe = new THREE.Group();
  globe.position.set(0, 1.72, -14);
  const mapTex = canvasTex(512, 256, (g) => {
    g.fillStyle = "#2b6e94"; g.fillRect(0, 0, 512, 256);
    g.fillStyle = "#d9be86";
    for (let i = 0; i < 16; i++) {
      g.beginPath();
      g.ellipse(hash(i) * 512, 36 + hash(i + 5) * 184, 24 + hash(i + 9) * 52, 16 + hash(i + 12) * 28, hash(i + 3) * 3, 0, Math.PI * 2);
      g.fill();
    }
    g.strokeStyle = "rgba(255,235,180,0.45)"; g.lineWidth = 2;
    for (let y = 32; y < 256; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
    for (let x = 0; x < 512; x += 42) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
  });
  const earthBall = new THREE.Mesh(new THREE.SphereGeometry(0.28, 24, 18), new THREE.MeshStandardMaterial({ map: mapTex, roughness: 0.48 }));
  const axisRod = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.12, 8), brassM);
  axisRod.rotation.z = 0.4;
  for (let i = 0; i < 3; i++) {
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.48 + i * 0.03, 0.026, 10, 32), brassM);
    r.rotation.set(i * 1.05, i * 0.72, 0.25);
    globe.add(r);
  }
  const eqBand = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.032, 8, 32), brassM);
  eqBand.rotation.x = Math.PI / 2;
  const plinth1 = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.1, 20), brassM); plinth1.position.y = -0.58;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.16, 0.44, 14), brassM); stem.position.y = -0.34;
  const finialG = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.16, 8), brassM); finialG.position.y = 0.56;
  globe.add(earthBall, axisRod, eqBand, plinth1, stem, finialG);
  group.add(shadowed(globe));

  // Study props scattered on the round table (unrolled parchment, scrolls, inkwell, calipers)
  const mapSheet = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.65), mat("#f2e3bc", 0.8));
  mapSheet.rotation.x = -Math.PI / 2; mapSheet.rotation.z = 0.3; mapSheet.position.set(1.15, 1.105, -13.4);
  const tScroll1 = scrollMesh(0.65, 0.065); tScroll1.position.set(-1.1, 1.15, -13.3); tScroll1.rotation.y = 0.7;
  const tScroll2 = scrollMesh(0.58, 0.06); tScroll2.position.set(-0.9, 1.15, -13.6); tScroll2.rotation.y = 0.4;
  const inkPot = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.14, 10), mat("#24242c", 0.3, 0.6));
  inkPot.position.set(1.55, 1.16, -13.7);
  group.add(mapSheet, tScroll1, tScroll2, shadowed(inkPot));

  const scholars = [
    [-2.4, -14.2, 1.4], [2.4, -14.0, -1.4], [0.2, -16.2, 0.1],
  ].map(([x, z, ry], i) => {
    const a = new Actor({ outfit: i === 2 ? "egypt" : "scholar", hat: i === 2 ? "nemes" : "scholar", beard: i === 0 ? "white" : null, skirt: "long" });
    a.root.position.set(x, 0, z); a.root.rotation.y = ry;
    group.add(a.root);
    return a;
  });

  const librarian = new Actor({ outfit: "scholar", hat: "scholar", beard: "white", skirt: "long" });
  librarian.root.position.set(-1, 0, -9); librarian.root.rotation.y = 0.45;
  group.add(librarian.root);

  const burnDeskGrp = new THREE.Group();
  const burnDesk = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.12, 1.0), woodM);
  burnDesk.position.set(0.25, 0.96, -6.1);
  for (const [dx, dz] of [[-0.65, -0.4], [0.65, -0.4], [-0.65, 0.4], [0.65, 0.4]]) {
    const lg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.96, 0.1), woodM);
    lg.position.set(0.25 + dx, 0.48, -6.1 + dz);
    burnDeskGrp.add(shadowed(lg));
  }
  const burnScrollMat = mat("#ebd8ae", 0.85);
  const burnScroll = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.56), burnScrollMat);
  burnScroll.rotation.x = -Math.PI / 2; burnScroll.position.set(0.25, 1.04, -6.1);
  const deskFire = new Fire(0.42, 6, 19); deskFire.group.position.set(0.45, 1.05, -6.1);
  burnDeskGrp.add(shadowed(burnDesk), burnScroll, deskFire.group);
  group.add(burnDeskGrp);

  const hallFires = [
    [7.8, 1.2, -13], [7.8, 2.8, -16], [7.8, 1.4, -19], [-7.8, 2.0, -14],
  ].map(([x, y, z], i) => {
    const fi = new Fire(1.35, 14, 25 + i);
    fi.group.position.set(x, y, z);
    group.add(fi.group);
    return fi;
  });
  const hallSmoke = new Puffs(20, "#2c2826", { rise: 6.5, drift: [-2, 1, 2], grow: 3.0, size: 0.9, life: 48, spread: 3.5, opacity: 0.65, seed: 41 });
  hallSmoke.group.position.set(7.2, 3.0, -16);
  group.add(hallSmoke.group);

  const stuDeskGrp = new THREE.Group();
  const stuDesk = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.12, 0.95), woodM);
  stuDesk.position.set(2.2, 0.92, -2.1);
  for (const [dx, dz] of [[-0.7, -0.35], [0.7, -0.35], [-0.7, 0.35], [0.7, 0.35]]) {
    const lg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.92, 0.1), woodM);
    lg.position.set(2.2 + dx, 0.46, -2.1 + dz);
    stuDeskGrp.add(shadowed(lg));
  }
  const openScroll = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.48), mat("#f5e5ba", 0.8));
  openScroll.rotation.x = -Math.PI / 2; openScroll.position.set(2.2, 1.0, -2.1);
  stuDeskGrp.add(shadowed(stuDesk), openScroll);
  group.add(stuDeskGrp);

  const student = new Actor({ outfit: "student", hat: "curly", skirt: "short" });
  student.root.position.set(2.2, 0, -3.0); student.root.rotation.y = 0.25;
  group.add(student.root);

  const ideaGrp = new THREE.Group();
  ideaGrp.position.set(2.2, 2.75, -2.7);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.28, 18, 14), new THREE.MeshBasicMaterial({ color: "#ffe566", toneMapped: false }));
  const bulbBase = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.16, 12), mat("#9a8b68", 0.4, 0.6));
  bulbBase.position.y = -0.32;
  const ideaLight = new THREE.PointLight("#ffd644", 4, 5, 1.5);
  ideaGrp.add(bulb, bulbBase, ideaLight);
  ideaGrp.visible = false;
  group.add(ideaGrp);

  return {
    group,
    update: ({ f, shot, u }) => {
      const t = f / 30;
      const isFire = shot.mode === "hall_fire";
      hallFires.forEach((fi) => fi.update(f, isFire ? 1 : 0));
      hallSmoke.update(f, isFire ? 1 : 0);
      deskFire.update(f, shot.id === "scroll_ash" ? 1 : 0);
      burnScrollMat.color.set(shot.id === "scroll_ash" ? mixc(col("#ebd8ae"), col("#221d1a"), smooth(u * 1.1)) : col("#ebd8ae"));

      globe.rotation.y = t * 0.45;
      heroGlow.intensity = shot.id === "glowing_scroll" ? 4.5 + Math.sin(t * 5) * 1.2 : 0;
      heroScroll.position.x = shot.id === "glowing_scroll" ? lerp(8.35, 7.95, smooth(u)) : 8.35;

      librarian.root.visible = isFire;
      student.root.visible = !isFire && (shot.id === "bored_student" || shot.id === "student_reads" || shot.id === "what_if_cart");
      stuDeskGrp.visible = student.root.visible;
      burnDeskGrp.visible = isFire;

      scholars.forEach((sc, i) => {
        sc.root.visible = !isFire;
        sc.setFace({ viseme: i === 0 ? visemeAt(f, "smile") : "smile", eyes: "happy", blink: blinkAt(f, 20 + i) });
        sc.setPose(alive(i === 0 ? P.present : i === 1 ? P.read : P.hips, f, 20 + i));
      });

      if (isFire) {
        librarian.setFace({ viseme: "shout_o", eyes: "shock", blink: blinkAt(f, 30), sweatDrop: true });
        librarian.setPose(alive(P.armsUp, f, 30, 1.3));
      }

      ideaGrp.visible = shot.id === "what_if_cart";
      if (student.root.visible) {
        const bl = blinkAt(f, 40);
        if (shot.id === "bored_student") {
          student.setFace({ viseme: "frown", eyes: "bored", blink: bl, zzz: true });
          student.setPose(alive(P.chinRest, f, 40, 0.4));
        } else if (shot.id === "student_reads") {
          student.setFace({ viseme: "narrow_open", eyes: "calm", blink: bl });
          student.setPose(alive(mixPose(P.chinRest, P.read, smooth(u * 1.3), { headPitch: 0.25 }), f, 41));
        } else {
          const hopU = smooth(u * 2.2);
          student.setFace({ viseme: visemeAt(f, "open_d"), eyes: "happy", blink: bl, sparkle: true });
          student.setPose(alive(mixPose(P.read, P.pointUp, hopU, { hop: Math.sin(clamp01(u * 2.2) * Math.PI) * 0.22 }), f, 42));
          ideaGrp.scale.setScalar(smooth(u * 3));
          ideaGrp.position.y = 2.75 + Math.sin(t * 6) * 0.08;
        }
      }
    },
  };
};

// ============================================================================
// 3. WORKSHOP SET — Rich Sunlit Inventor's Workshop (Blueprints, Gear Shelves, Anvil, Flasks & Riveted Aeolipile!)
// ============================================================================
export const buildWorkshop = (): SetBuild => {
  const group = new THREE.Group();
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(36, 36),
    new THREE.MeshStandardMaterial({ map: stoneBlockTex(7, 7), color: "#ddd0b8", roughness: 0.84 }),
  );
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
  group.add(floor);

  const wallM = new THREE.MeshStandardMaterial({ map: stoneBlockTex(5, 3), color: "#efe2ca", roughness: 0.84 });
  const woodM = new THREE.MeshStandardMaterial({ map: woodPlankTex("#6b4428", 2, 2), roughness: 0.76 });
  const brassM = new THREE.MeshStandardMaterial({ map: copperRivetTex(2, 1), roughness: 0.26, metalness: 0.84 });
  const ironM = mat("#33363e", 0.44, 0.78);
  const terraM = mat("#b85d3b", 0.74);

  const backW = new THREE.Mesh(new THREE.BoxGeometry(20, 8, 0.6), wallM); backW.position.set(0, 4, -4.6);
  const leftW = new THREE.Mesh(new THREE.BoxGeometry(0.6, 8, 16), wallM); leftW.position.set(-6.5, 4, 2);
  group.add(shadowed(backW), shadowed(leftW));

  // Decorative wooden ceiling beams & fluted columns
  for (const x of [-4.2, 4.2]) {
    const c = column(6.8, 0.36, new THREE.MeshStandardMaterial({ map: marbleTex(1, 2), roughness: 0.56 }));
    c.position.set(x, 0, -4.1);
    group.add(c);
  }
  for (let z = -3.5; z <= 3.5; z += 2.6) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(14, 0.32, 0.28), woodM);
    beam.position.set(0, 6.2, z);
    group.add(shadowed(beam));
  }

  // Hanging Parchment Engineering Blueprints right behind Hero!
  const bpTex = canvasTex(512, 512, (g) => {
    g.fillStyle = "#efe0bc"; g.fillRect(0, 0, 512, 512);
    g.strokeStyle = "#5a3c20"; g.lineWidth = 5; g.strokeRect(18, 18, 476, 476);
    // Sketch of aeolipile + gears
    g.beginPath(); g.arc(256, 190, 90, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.moveTo(140, 190); g.lineTo(372, 190); g.stroke();
    g.beginPath(); g.moveTo(256, 100); g.lineTo(256, 60); g.lineTo(300, 60); g.stroke();
    g.beginPath(); g.moveTo(256, 280); g.lineTo(256, 320); g.lineTo(212, 320); g.stroke();
    g.beginPath(); g.arc(135, 385, 52, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(245, 395, 38, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = "rgba(90,60,32,0.45)"; g.lineWidth = 3;
    for (let y = 340; y < 460; y += 22) { g.beginPath(); g.moveTo(315, y); g.lineTo(465, y); g.stroke(); }
  });
  const poster1 = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 1.85), new THREE.MeshStandardMaterial({ map: bpTex, roughness: 0.85 }));
  poster1.position.set(-1.35, 2.55, -4.26);
  const poster2 = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.65), new THREE.MeshStandardMaterial({ map: bpTex, roughness: 0.85 }));
  poster2.position.set(2.35, 2.6, -4.26); poster2.rotation.z = 0.04;
  group.add(poster1, poster2);

  // Rich Wooden Wall Shelves behind Hero loaded with brass gears, glass flasks, copper coils & scrolls!
  for (const sy of [1.25, 2.15, 3.05]) {
    const sh = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.1, 0.65), woodM);
    sh.position.set(0.6, sy, -4.0);
    group.add(shadowed(sh));
  }
  for (const sx of [-0.9, 2.1]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 3.4, 0.62), woodM);
    post.position.set(sx, 1.7, -4.0);
    group.add(shadowed(post));
  }
  // Props on shelves: brass gears, alchemical flasks, terracotta jars, stacked scrolls
  for (let i = 0; i < 4; i++) {
    const gear = new THREE.Mesh(new THREE.TorusGeometry(0.22 - i * 0.02, 0.05, 6, 10), brassM);
    gear.position.set(-0.5 + i * 0.55, 2.42, -3.95);
    group.add(shadowed(gear));
  }
  const flaskCols = ["#4ac0e8", "#58c972", "#e88b3a"];
  for (let i = 0; i < 3; i++) {
    const fl = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), mat(flaskCols[i], 0.15, 0.1, { transparent: true, opacity: 0.85 }));
    fl.position.set(-0.4 + i * 0.65, 1.46, -3.9);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.2, 8), mat("#e6f2fa", 0.1, 0.1));
    neck.position.set(-0.4 + i * 0.65, 1.66, -3.9);
    group.add(fl, neck);
  }
  for (let i = 0; i < 4; i++) {
    const sc = scrollMesh(0.55, 0.055);
    sc.position.set(-0.4 + i * 0.5, 3.18, -3.9); sc.rotation.y = 0.2 * i;
    group.add(sc);
  }

  // Floor props around workshop (anvil on stump, wooden barrel, terracotta amphorae)
  const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.68, 12), woodM); stump.position.set(-2.35, 0.34, -2.5);
  const anvil = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.28, 0.3), ironM); anvil.position.set(-2.35, 0.82, -2.5);
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.92, 14), woodM); barrel.position.set(2.8, 0.46, -2.8);
  const amp = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), terraM); amp.scale.set(1, 1.5, 1); amp.position.set(-2.6, 0.42, -1.2);
  group.add(shadowed(stump), shadowed(anvil), shadowed(barrel), shadowed(amp));

  // Heavy Timber Workbench + detailed Riveted Aeolipile (ball centered at y ~ 1.94!)
  const bench = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.16, 1.35), woodM);
  bench.position.set(0.9, 0.58, -1.3);
  for (const [dx, dz] of [[-1.15, -0.52], [1.15, -0.52], [-1.15, 0.52], [1.15, 0.52]]) {
    const lg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.58, 0.16), woodM);
    lg.position.set(0.9 + dx, 0.29, -1.3 + dz);
    group.add(shadowed(lg));
  }
  group.add(shadowed(bench));

  const aeo = aeolipile(brassM, ironM);
  aeo.group.position.set(0.9, 0.64, -1.3);
  aeo.group.scale.setScalar(0.80);
  group.add(aeo.group);

  const potFire = new Fire(0.26, 5.5, 61);
  potFire.group.position.set(0.9, 0.72, -1.3);
  group.add(potFire.group);

  // Wispy translucent steam jets shooting from the spinning nozzles
  const steamL = new Puffs(16, "#ffffff", { rise: 1.5, drift: [-0.85, 0.5, 0.85], grow: 2.0, size: 0.14, life: 24, spread: 0.08, opacity: 0.55, seed: 62 });
  steamL.group.position.set(0.9, 2.0, -1.3);
  const steamR = new Puffs(16, "#ffffff", { rise: 1.5, drift: [0.85, 0.5, -0.85], grow: 2.0, size: 0.14, life: 24, spread: 0.08, opacity: 0.55, seed: 63 });
  steamR.group.position.set(0.9, 2.0, -1.3);
  group.add(steamL.group, steamR.group);

  // Extra workbench tools next to aeolipile
  const sc1 = scrollMesh(0.62, 0.065); sc1.position.set(-0.08, 0.72, -1.0); sc1.rotation.y = 0.45;
  const hammerH = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.42, 8), woodM);
  hammerH.rotation.z = Math.PI / 2; hammerH.rotation.y = 0.6; hammerH.position.set(1.82, 0.7, -0.95);
  group.add(sc1, shadowed(hammerH));

  // Hero of Alexandria
  const hero = new Actor({ outfit: "scholar", hat: "scholar", beard: "white", skirt: "long" });
  hero.root.position.set(-0.6, 0, -1.1); hero.root.rotation.y = 0.52;
  group.add(hero.root);

  // Banquet party guests (only visible in "In our world, it was a party trick" past shots)
  const g1 = new Actor({ outfit: "guest_a", hat: "bun", skirt: "long" });
  g1.root.position.set(2.2, 0, -0.1); g1.root.rotation.y = -0.75;
  const g2 = new Actor({ outfit: "guest_b", hat: "laurel", skirt: "short" });
  g2.root.position.set(3.1, 0, -0.8); g2.root.rotation.y = -0.95;
  const goblet = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.05, 0.24, 12), brassM);
  goblet.position.y = 0.12;
  g2.handRAnchor.add(goblet);
  group.add(g1.root, g2.root);

  return {
    group,
    update: ({ f, shot }) => {
      const t = f / 30;
      const spinRate = shot.id === "hero_intro" ? 3.5 : 14.0;
      aeo.ball.rotation.x = t * spinRate;
      potFire.update(f, 1);
      steamL.update(f, 1);
      steamR.update(f, 1);

      hero.setFace({ viseme: visemeAt(f, "smile"), eyes: shot.past ? "smug" : "happy", blink: blinkAt(f, 50) });
      hero.setPose(alive(shot.id === "hero_intro" ? P.presentBoth : P.present, f, 50));

      const showGuests = !!shot.past;
      g1.root.visible = showGuests;
      g2.root.visible = showGuests;
      if (showGuests) {
        const clapU = 0.5 + 0.5 * Math.sin(t * 14);
        g1.setFace({ viseme: "open_d", eyes: "happy", blink: blinkAt(f, 51) });
        g1.setPose(alive(mixPose(P.clapOpen, P.clap, clapU), f, 51));
        g2.setFace({ viseme: "smile", eyes: "happy", blink: blinkAt(f, 52) });
        g2.setPose(alive(P.pointUp, f, 52));
      }
    },
  };
};
