// Sets B: Rich 100 AD Roman Road & Steampunk Cart, 300 AD Industrial Egypt Factories, Atlantic Ocean
// (Detailed Steamship + Columbus planted solidly on Caravel Deck), America Beach, and High-Detail Moon Spaceflight.
import * as THREE from "three";
import {
  mat, shadowed, terrain, noise2, col, mixc, water, Puffs,
  cypress, pine, roundTree, rock, grassTuft, wheel, canvasTex, bannerTex,
  stoneBlockTex, brickTex, woodPlankTex, copperRivetTex,
  clamp01, smooth, glide, lerp, hash,
} from "./kit";
import { Actor } from "./actor";
import { P, mixPose, alive, blinkAt, visemeAt } from "./story";
import { SetBuild, spear, Flag, galley, sailTex, steamship, buildRocket } from "./common";

// ============================================================================
// 4. ROAD SET — 100 AD Roman Stone Road, Arched Aqueduct & Detailed Brass Steam Cart
// ============================================================================
export const buildRoad = (): SetBuild => {
  const group = new THREE.Group();
  const grass = col("#739648"), dry = col("#c4a86e"), roadC = col("#b8ae9c");
  const land = terrain(220, 72, (x, z) => {
    const roadFlat = 1 - smooth((Math.abs(x) - 3.6) / 4.5);
    const hill = Math.abs(x) > 4 ? smooth((Math.abs(x) - 4) / 28) * (4.5 + noise2(x * 0.4, z * 0.4) * 2.2) : 0;
    return hill * (1 - roadFlat);
  }, (x, z, h) => {
    if (Math.abs(x) < 2.9) return roadC;
    return mixc(grass, dry, smooth((h - 1.5) / 5));
  });
  group.add(land);

  // Roman paving stone road + raised stone curbs + Roman milestones
  const roadMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(5.2, 130),
    new THREE.MeshStandardMaterial({ map: stoneBlockTex(3, 36), roughness: 0.88 }),
  );
  roadMesh.rotation.x = -Math.PI / 2; roadMesh.position.set(0, 0.04, -20); roadMesh.receiveShadow = true;
  const curbM = new THREE.MeshStandardMaterial({ map: stoneBlockTex(1, 24), color: "#d8cdb8", roughness: 0.85 });
  for (const sx of [-2.75, 2.75]) {
    const curb = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.22, 130), curbM);
    curb.position.set(sx, 0.11, -20);
    group.add(shadowed(curb));
  }
  group.add(roadMesh);

  // Roman stone aqueduct with textured masonry & arched openings at z = -40
  const aq = new THREE.Group();
  aq.position.set(0, 0, -40);
  const aqM = new THREE.MeshStandardMaterial({ map: stoneBlockTex(6, 2), color: "#dfd0b4", roughness: 0.84 });
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(72, 2.4, 2.6), aqM); topBar.position.y = 11.4;
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(72.4, 0.35, 3.0), aqM); cornice.position.y = 12.7;
  aq.add(topBar, cornice);
  for (let x = -30; x <= 30; x += 7.5) {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(2.1, 10.2, 2.5), aqM);
    pier.position.set(x, 5.1, 0);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.45, 2.8), aqM);
    cap.position.set(x, 7.6, 0);
    aq.add(pier, cap);
    if (x < 30) {
      const arch = new THREE.Mesh(new THREE.TorusGeometry(2.7, 0.52, 8, 16, Math.PI), aqM);
      arch.position.set(x + 3.75, 7.6, 0);
      aq.add(arch);
    }
  }
  group.add(shadowed(aq));

  // Cypresses, olive trees, Roman milestones, roadside walls & wildflowers
  const mileM = mat("#d6cab4", 0.85);
  for (let z = 18; z >= -36; z -= 8) {
    for (const sx of [-1, 1]) {
      const cy = cypress(5.4 + hash(z + sx) * 2.2);
      cy.position.set(sx * (4.4 + hash(z * 2 + sx) * 1.4), 0, z);
      group.add(cy);
      if (Math.abs(z) % 16 === 2) {
        const tr = roundTree(3.8, "#5d8242");
        tr.position.set(sx * 9.5, 0.4, z - 3);
        group.add(tr);
      }
    }
    if (Math.abs(z) % 16 === 0) {
      const ms = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 1.35, 10), mileM);
      ms.position.set(3.4, 0.67, z);
      group.add(shadowed(ms));
    }
  }
  for (let i = 0; i < 32; i++) {
    const gt = grassTuft("#5e8738", i);
    gt.position.set((i % 2 ? 1 : -1) * (3.2 + hash(i) * 4.5), 0, 16 - i * 1.8);
    group.add(gt);
  }

  // ========================================================================
  // DETAILED ROMAN STEAMPUNK CART (Riveted boiler, bands, gauge, firebox, pistons, headlamp, cargo!)
  // ========================================================================
  const cart = new THREE.Group();
  const woodM = new THREE.MeshStandardMaterial({ map: woodPlankTex("#7a4f2c", 2, 2), roughness: 0.78 });
  const brassM = new THREE.MeshStandardMaterial({ map: copperRivetTex(2, 1), roughness: 0.26, metalness: 0.84 });
  const ironM = mat("#2b2e36", 0.42, 0.82);
  const redM = mat("#b42028", 0.52);

  // Chassis & side walls with brass corner brackets & trim rails
  const bed = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.26, 3.8), woodM); bed.position.set(0, 0.82, 0);
  const railL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.68, 3.6), redM); railL.position.set(-0.96, 1.28, 0);
  const railR = railL.clone(); railR.position.x = 0.96;
  const trimL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 3.66), brassM); trimL.position.set(-0.96, 1.62, 0);
  const trimR = trimL.clone(); trimR.position.x = 0.96;
  const frontWall = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.74, 0.16), redM); frontWall.position.set(0, 1.3, 1.82);
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.56, 0.14), redM); backWall.position.set(0, 1.22, -1.82);

  // Riveted horizontal copper boiler + dark iron strapping rings + dome + flared chimney + brass headlamp!
  const boiler = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 1.65, 24), brassM);
  boiler.rotation.x = Math.PI / 2; boiler.position.set(0, 1.52, 0.85);
  for (const bz of [0.35, 0.85, 1.35]) {
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.59, 0.035, 8, 24), ironM);
    strap.position.set(0, 1.52, bz);
    cart.add(strap);
  }
  const firebox = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.2, 20), ironM);
  firebox.rotation.x = Math.PI / 2; firebox.position.set(0, 1.52, 1.68);
  const glowGrate = new THREE.Mesh(new THREE.CircleGeometry(0.28, 14), new THREE.MeshBasicMaterial({ color: "#ff7218", toneMapped: false }));
  glowGrate.position.set(0, 1.42, 1.8);
  const lampBody = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.24, 14), brassM);
  lampBody.rotation.x = Math.PI / 2; lampBody.position.set(0, 1.92, 1.86);
  const lampLens = new THREE.Mesh(new THREE.CircleGeometry(0.13, 14), new THREE.MeshBasicMaterial({ color: "#fff2b0", toneMapped: false }));
  lampLens.position.set(0, 1.92, 1.99);

  const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 1.45, 16), ironM);
  chimney.position.set(0, 2.42, 1.3);
  const chimCap = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.045, 8, 16), brassM);
  chimCap.rotation.x = Math.PI / 2; chimCap.position.set(0, 3.12, 1.3);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), brassM);
  dome.position.set(0, 2.08, 0.52);
  const whistle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.34, 8), brassM);
  whistle.position.set(0.28, 2.24, 0.52);

  // Side steam piston cylinders + connecting drive rods!
  const rods: THREE.Mesh[] = [];
  for (const sx of [-1, 1]) {
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.65, 12), ironM);
    cyl.rotation.x = Math.PI / 2; cyl.position.set(sx * 1.12, 0.92, 0.45);
    const rod = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 1.45), brassM);
    rod.position.set(sx * 1.24, 0.82, -0.2);
    cart.add(cyl, rod);
    rods.push(rod);
  }

  // Driver bench + brass throttle levers + cargo crate & barrel in back
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.2, 0.65), woodM); seat.position.set(0, 1.34, -0.7);
  const lever = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.72, 8), brassM);
  lever.position.set(0.25, 1.65, -0.15); lever.rotation.x = -0.3;
  const cargoCrate = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.58, 0.68), woodM); cargoCrate.position.set(-0.42, 1.24, -1.35);
  const cargoBar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.62, 12), woodM); cargoBar.position.set(0.45, 1.26, -1.35);
  cart.add(bed, railL, railR, trimL, trimR, frontWall, backWall, boiler, firebox, glowGrate, lampBody, lampLens, chimney, chimCap, dome, whistle, seat, lever, cargoCrate, cargoBar);

  const wheels: THREE.Group[] = [];
  for (const [wx, wz, r] of [[-1.14, 1.1, 0.66], [1.14, 1.1, 0.66], [-1.16, -0.95, 0.84], [1.16, -0.95, 0.84]] as const) {
    const w = wheel(r, 0.16, woodM, brassM);
    w.rotation.y = Math.PI / 2;
    w.position.set(wx, r, wz);
    cart.add(w);
    wheels.push(w);
  }
  const driver = new Actor({ outfit: "student", hat: "scarf", skirt: "short" });
  driver.root.position.set(0, 0.64, -0.65);
  cart.add(driver.root);

  const cartSteam = new Puffs(18, "#f7f5f0", { rise: 3.6, drift: [0, 0.6, -5.8], grow: 2.5, size: 0.34, life: 28, spread: 0.18, opacity: 0.68, seed: 71 });
  cartSteam.group.position.set(0, 3.2, 1.3);
  cart.add(cartSteam.group);
  shadowed(cart);
  group.add(cart);

  const watcher = new Actor({ outfit: "scholar", hat: "laurel", skirt: "long" });
  watcher.root.position.set(-3.8, 0, -2.5); watcher.root.rotation.y = 1.2;
  group.add(watcher.root);

  const cartZ = (f: number) => lerp(-18, 12, clamp01((f - 1431) / 126));

  return {
    group,
    update: ({ f }) => {
      const t = f / 30;
      const z = cartZ(f);
      cart.position.set(Math.sin(t * 24) * 0.03, Math.abs(Math.sin(t * 28)) * 0.035, z);
      wheels.forEach((w) => { w.rotation.x = z * 1.4; });
      rods.forEach((r, i) => {
        const a = z * 1.4 + i * Math.PI;
        r.position.y = 0.82 + Math.sin(a) * 0.16;
        r.position.z = -0.2 + Math.cos(a) * 0.16;
      });
      cartSteam.update(f, 1);

      driver.setFace({ viseme: visemeAt(f, "open_d"), eyes: "happy", blink: blinkAt(f, 60) });
      driver.setPose(alive(P.lever, f, 60, 1.2));

      watcher.setFace({ viseme: "shout_o", eyes: "shock", blink: blinkAt(f, 61) });
      watcher.setPose(alive(P.armsUp, f, 61));
      watcher.root.rotation.y = Math.atan2(-watcher.root.position.x, z - watcher.root.position.z);
    },
    camFn: ({ f, shot, u }) => {
      if (shot.id !== "cart_rattle") return null;
      const z = cartZ(f);
      return {
        pos: [lerp(3.9, 3.0, glide(u)), lerp(1.85, 2.35, glide(u)), z + lerp(5.4, 4.0, glide(u))],
        look: [0, 1.48, z + 0.3],
        fov: lerp(46, 42, glide(u)),
      };
    },
  };
};

// ============================================================================
// 5. EGYPT SET — 300 AD Industrial Brick & Brass Steam Factories + Textured Great Pyramids!
// ============================================================================
export const buildEgypt = (): SetBuild => {
  const group = new THREE.Group();
  const sandA = col("#e0c286"), sandB = col("#c49754");
  const desert = terrain(280, 76, (x, z) => {
    const flat = 1 - smooth((Math.hypot(x, z + 4) - 24) / 18);
    return (noise2(x * 0.35, z * 0.35) * 2.6 + Math.sin(x * 0.06) * 2.0) * (1 - flat);
  }, (x, z, h) => mixc(sandA, sandB, smooth((h + 1) / 4)));
  group.add(desert);

  // Great Pyramids of Giza with textured limestone masonry blocks (clearly in the far background)
  const pyrM = new THREE.MeshStandardMaterial({ map: stoneBlockTex(10, 10), color: "#e5c58a", roughness: 0.88 });
  const capM = mat("#f0c858", 0.32, 0.78);
  for (const [x, z, r, h] of [[-32, -88, 22, 24], [12, -82, 26, 29], [50, -92, 18, 20]] as const) {
    const py = new THREE.Mesh(new THREE.ConeGeometry(r, h, 4), pyrM);
    py.position.set(x, h / 2 - 0.5, z); py.rotation.y = Math.PI / 4;
    const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.14, h * 0.14, 4), capM);
    cap.position.set(x, h - h * 0.07 - 0.4, z); cap.rotation.y = Math.PI / 4;
    group.add(shadowed(py), shadowed(cap));
  }

  // Rich Industrial Roman-Egyptian Steam Factories (Brick masonry, glowing arched windows, sawtooth roofs,
  // spinning iron flywheels, copper pipes, banded smokestacks & soft wispy smoke!)
  const facBrickM = new THREE.MeshStandardMaterial({ map: brickTex(4, 2), roughness: 0.86 });
  const stackBrickM = new THREE.MeshStandardMaterial({ map: brickTex(2, 6), roughness: 0.86 });
  const stoneTrimM = new THREE.MeshStandardMaterial({ map: stoneBlockTex(2, 2), color: "#e2d0ad", roughness: 0.8 });
  const brassM = new THREE.MeshStandardMaterial({ map: copperRivetTex(2, 1), roughness: 0.28, metalness: 0.82 });
  const ironM = mat("#2c3038", 0.45, 0.78);
  const winGlowM = new THREE.MeshBasicMaterial({ color: "#ffd27a" });
  const stacks: Puffs[] = [];
  const flywheels: THREE.Group[] = [];

  const facSpecs: [number, number, number, number][] = [
    [3, -16, 13, 6.4], [-13, -22, 11, 5.6], [19, -24, 12, 6.0],
  ];
  facSpecs.forEach(([x, z, w, h], i) => {
    const fg = new THREE.Group();
    fg.position.set(x, 0, z);
    const hall = new THREE.Mesh(new THREE.BoxGeometry(w, h, 7.8), facBrickM);
    hall.position.y = h / 2;
    // Stone base plinth + cornice trim
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, 0.9, 8.2), stoneTrimM); plinth.position.y = 0.45;
    const cornice = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, 0.45, 8.3), stoneTrimM); cornice.position.y = h + 0.15;
    fg.add(hall, plinth, cornice);

    // Pitched industrial roof with skylight clerestory ridge!
    const roofL = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 0.28, 4.6), ironM);
    roofL.position.set(0, h + 1.15, -1.9); roofL.rotation.x = -0.38;
    const roofR = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 0.28, 4.6), ironM);
    roofR.position.set(0, h + 1.15, 1.9); roofR.rotation.x = 0.38;
    const skylight = new THREE.Mesh(new THREE.BoxGeometry(w * 0.75, 0.75, 1.2), winGlowM);
    skylight.position.set(0, h + 2.0, 0);
    fg.add(roofL, roofR, skylight);

    // Rows of glowing arched industrial factory windows + stone pilasters on the front!
    const cols = 4;
    for (let c = 0; c < cols; c++) {
      const wx = -w / 2 + (c + 0.5) * (w / cols);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.55, 2.3, 0.22), ironM);
      frame.position.set(wx, h * 0.56, 3.92);
      const glass = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.05, 0.25), winGlowM);
      glass.position.set(wx, h * 0.56, 3.94);
      const arch = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.25, 12), winGlowM);
      arch.rotation.x = Math.PI / 2; arch.position.set(wx, h * 0.56 + 1.0, 3.94);
      fg.add(frame, glass, arch);
    }
    for (let p = 0; p <= cols; p++) {
      const px = -w / 2 + p * (w / cols);
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.55, h, 0.45), stoneTrimM);
      pil.position.set(px, h / 2, 3.95);
      fg.add(pil);
    }

    // External riveted brass boiler tank + copper steam manifold pipes
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, 4.4, 20), brassM);
    tank.rotation.z = Math.PI / 2; tank.position.set(-w * 0.22, h + 1.8, 2.2);
    const pipeV = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, h + 1.6, 12), brassM);
    pipeV.position.set(-w * 0.22 - 1.5, h * 0.5, 4.15);
    fg.add(tank, pipeV);

    // Spinning external iron flywheel gear!
    const fw = new THREE.Group();
    fw.position.set(w * 0.36, 2.4, 4.25);
    fw.add(new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.14, 8, 22), ironM));
    for (let s = 0; s < 6; s++) {
      const sp = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.4, 0.1), ironM);
      sp.rotation.z = (s / 6) * Math.PI;
      fw.add(sp);
    }
    fg.add(fw);
    flywheels.push(fw);

    // Twin tall banded brick smokestacks with wispy layered smoke plumes
    for (const sx of [-w * 0.28, w * 0.28]) {
      const sh = 13.5 + (i % 2) * 2.5;
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 1.18, sh, 16), stackBrickM);
      st.position.set(sx, sh / 2, -2.2);
      for (const ry of [sh * 0.35, sh * 0.65, sh - 0.25]) {
        const band = new THREE.Mesh(new THREE.TorusGeometry(lerp(1.18, 0.68, ry / sh) + 0.04, 0.1, 8, 16), ironM);
        band.rotation.x = Math.PI / 2; band.position.set(sx, ry, -2.2);
        fg.add(band);
      }
      fg.add(st);
      const pf = new Puffs(18, "#dedad2", { rise: 9.5, drift: [7.5, 1.6, -2], grow: 3.8, size: 1.0, life: 54, spread: 0.45, opacity: 0.62, seed: 80 + i * 3 + (sx > 0 ? 1 : 0) });
      pf.group.position.set(sx, sh + 0.5, -2.2);
      fg.add(pf.group);
      stacks.push(pf);
    }
    shadowed(fg);
    group.add(fg);
  });

  // Foreground brass valve manifold, pressure gauge, wooden crates & Egyptian steam worker
  const woodM = new THREE.MeshStandardMaterial({ map: woodPlankTex("#6b4428", 2, 2), roughness: 0.8 });
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 3.6, 16), brassM);
  pipe.rotation.z = Math.PI / 2; pipe.position.set(0.2, 1.1, 0.4);
  const valveWheel = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.055, 8, 18), mat("#b8202a", 0.48));
  valveWheel.position.set(-0.5, 1.25, 0.78);
  const fCrate = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.85, 0.95), woodM);
  fCrate.position.set(1.8, 0.425, 0.8); fCrate.rotation.y = 0.4;
  group.add(shadowed(pipe), shadowed(valveWheel), shadowed(fCrate));

  const worker = new Actor({ outfit: "worker", hat: "nemes", skirt: "short" });
  worker.root.position.set(-1.1, 0, 1.3); worker.root.rotation.y = 0.55;
  group.add(worker.root);

  return {
    group,
    update: ({ f }) => {
      const t = f / 30;
      stacks.forEach((s) => s.update(f, 1));
      flywheels.forEach((fw, i) => { fw.rotation.z = t * (2.6 + i * 0.4); });
      valveWheel.rotation.z = Math.sin(t * 3) * 0.6;
      worker.setFace({ viseme: visemeAt(f, "smile"), eyes: "smug", blink: blinkAt(f, 70) });
      worker.setPose(alive(P.lever, f, 70));
    },
  };
};

// ============================================================================
// 6. OCEAN SET — Detailed Roman Brass Steamship + Columbus PLANTED SOLIDLY on Caravel Deck!
// ============================================================================
export const buildOcean = (): SetBuild => {
  const group = new THREE.Group();
  const sea = water(360, 360, 72, "#145787", 0.24);
  group.add(sea.mesh);

  const ship = steamship();
  const captain = new Actor({ outfit: "legion", hat: "helmet", cape: "#b8202a", skirt: "short" });
  captain.root.position.set(7.4, 2.65, 0); captain.root.rotation.y = Math.PI / 2;
  ship.group.add(captain.root);
  group.add(ship.group);

  const wake = new Puffs(18, "#eef6fc", { rise: 0.35, drift: [-14, 0, 0], grow: 3.0, size: 0.65, life: 36, spread: 1.8, opacity: 0.55, seed: 91 });
  wake.group.position.set(8.5, 0.15, 0);
  ship.group.add(wake.group);

  // Columbus's caravel — Columbus is PARENTED DIRECTLY to the caravel deck so his feet NEVER float!
  const caravel = galley(sailTex(), 1);
  caravel.scale.setScalar(0.84);
  caravel.position.set(38.6, -0.25, 16.2);
  caravel.rotation.y = -0.18;
  group.add(caravel);

  const columbus = new Actor({ outfit: "columbus", hat: "columbus", skirt: "short" });
  // Local caravel deck top is y = 1.35; x = +2.3 places him cleanly on the open foredeck ahead of the sail!
  columbus.root.position.set(2.3, 1.35, 0.15);
  columbus.root.rotation.y = 0.72;
  const spy = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.04, 0.68, 12), mat("#dca93a", 0.28, 0.8));
  spy.rotation.x = Math.PI / 2; spy.position.set(0, 0, 0.32);
  columbus.handLAnchor.add(spy);
  caravel.add(columbus.root);

  const shipX = (f: number) => (f < 1782 ? lerp(-16, 12, clamp01((f - 1683) / 99)) : lerp(22, 46, clamp01((f - 1782) / 90)));

  return {
    group,
    update: ({ f, shot, u }) => {
      const t = f / 30;
      sea.update(t);
      const sx = shipX(f);
      ship.group.position.set(sx, -0.2 + Math.sin(t * 2.2) * 0.14, shot.id === "columbus_never" ? 3.5 : 0);
      ship.group.rotation.z = Math.sin(t * 1.9) * 0.025;
      ship.wheels.forEach((w) => { w.rotation.z = -t * 5.2; });
      ship.smoke.forEach((s) => s.update(f, 1));
      ship.flag.update(t, Math.PI, 1.2);
      wake.update(f, 1);

      captain.setFace({ viseme: "smile", eyes: "smug", blink: blinkAt(f, 80) });
      captain.setPose(alive(P.point, f, 80));
      captain.setCape(1.0, t);

      // Caravel bobs gently and carries Columbus solidly on its deck!
      caravel.position.y = -0.25 + Math.sin(t * 2.4 + 1.2) * 0.12;
      caravel.rotation.z = Math.sin(t * 1.8) * 0.025;
      if (shot.id === "columbus") {
        columbus.setFace({ viseme: "narrow_open", eyes: "squint", blink: blinkAt(f, 81) });
        columbus.setPose(alive(P.spyglass, f, 81));
      } else {
        const dropU = smooth(u * 1.6);
        columbus.setFace({ viseme: "frown", eyes: "shock", blink: blinkAt(f, 81), sweatDrop: true });
        columbus.setPose(alive(mixPose(P.spyglass, P.droop, dropU, { headYaw: -0.45 * dropU }), f, 81));
      }
    },
    camFn: ({ f, shot, u }) => {
      const sx = shipX(f);
      if (shot.id === "steamship_wide") {
        return {
          pos: [sx + lerp(16, 12, glide(u)), lerp(6.5, 4.2, glide(u)), lerp(19, 15, glide(u))],
          look: [sx + 1, 3.4, 0],
          fov: lerp(48, 44, glide(u)),
        };
      }
      if (shot.id === "steamship_bow") {
        return {
          pos: [sx + lerp(14.5, 11.8, glide(u)), lerp(2.8, 3.9, glide(u)), lerp(6.2, 4.4, glide(u))],
          look: [sx + 6.5, 3.4, 0],
          fov: lerp(44, 40, glide(u)),
        };
      }
      return null;
    },
  };
};

// ============================================================================
// 7. BEACH SET — Romans Landing in America 1,000 Years Early!
// ============================================================================
export const buildBeach = (): SetBuild => {
  const group = new THREE.Group();
  const sand = col("#e5cfa0"), grass = col("#4f8740"), wet = col("#b59f74");
  const land = terrain(220, 72, (x, z) => {
    const seaSlope = smooth((z - 4) / 10);
    const forestHill = smooth((-z - 6) / 20) * (5.5 + noise2(x * 0.4, z * 0.4) * 2.5);
    return lerp(forestHill, -3.2, seaSlope);
  }, (x, z, h) => {
    if (h < 0.1) return wet;
    return mixc(sand, grass, smooth((h - 0.9) / 2.2));
  });
  group.add(land);

  const surf = water(240, 140, 56, "#1c72a2", 0.16);
  surf.mesh.position.set(0, -0.35, 62);
  group.add(surf.mesh);

  for (let i = 0; i < 32; i++) {
    const x = -30 + (i % 16) * 4.2 + (hash(i) - 0.5) * 1.6;
    const z = -9 - Math.floor(i / 16) * 6 - hash(i + 5) * 4;
    const p = pine(5.5 + hash(i + 2) * 3.4, i % 2 ? "#2a5d3a" : "#356e43");
    p.position.set(x, 0.5, z);
    group.add(p);
  }
  for (let i = 0; i < 16; i++) {
    const r = rock(0.4 + hash(i + 9) * 0.65, "#88847e", i);
    r.position.set(-12 + i * 1.8, 0.15, -4.5 - hash(i) * 3.5);
    group.add(r);
  }
  for (let i = 0; i < 18; i++) {
    const gt = grassTuft("#5c8a44", i + 40);
    gt.position.set(-10 + i * 1.3, 0.1, -5.2 - hash(i + 3) * 2.5);
    group.add(gt);
  }

  const bgShip = steamship();
  bgShip.group.position.set(-11, -0.3, 21); bgShip.group.rotation.y = 0.25;
  group.add(bgShip.group);

  const centurion = new Actor({ outfit: "caesar", hat: "helmet", cape: "#b8202a", skirt: "short" });
  centurion.root.position.set(0, 0, 0.4); centurion.root.rotation.y = Math.PI;
  const banner = new Flag(3.8, 1.5, 1.05, bannerTex("#b8202a", "#e1b84a", "SPQR"));
  banner.group.position.set(-0.55, 0, 0.15);
  group.add(centurion.root, banner.group);

  const legion = [
    [-2.2, -1.2], [2.1, -0.8], [-3.6, 1.2],
  ].map(([x, z], i) => {
    const a = new Actor({ outfit: "legion", hat: "helmet", skirt: "short" });
    a.root.position.set(x, 0, z); a.root.rotation.y = Math.PI + (i - 1) * 0.2;
    a.handRAnchor.add(spear());
    group.add(a.root);
    return a;
  });

  return {
    group,
    update: ({ f, shot, u }) => {
      const t = f / 30;
      surf.update(t);
      bgShip.smoke.forEach((s) => s.update(f, 0.65));
      bgShip.flag.update(t, 0.2, 0.9);
      banner.update(t, 0.25, 1.1);

      if (shot.id === "romans_land") {
        const walkU = clamp01(u);
        centurion.root.position.set(0, 0, lerp(2.8, 0.4, walkU));
        centurion.setFace({ viseme: "smile", eyes: "happy", blink: blinkAt(f, 90) });
        centurion.setPose(alive({ ...P.plant, walk: t * 8, walkAmp: 1 }, f, 90));
        banner.group.position.set(-0.55, 0.55, centurion.root.position.z - 0.35);
        legion.forEach((a, i) => {
          a.root.position.z = lerp(4.2, -0.8 + i * 0.6, walkU);
          a.setFace({ viseme: "smile", eyes: "happy", blink: blinkAt(f, 91 + i) });
          a.setPose(alive({ ...P.spear, walk: t * 8 + i, walkAmp: 1 }, f, 91 + i));
        });
      } else {
        const slamU = smooth((u - 0.18) / 0.22);
        centurion.root.position.set(0, 0, 0.4);
        centurion.setFace({ viseme: slamU > 0.5 ? "shout_o" : "smile", eyes: "smug", blink: blinkAt(f, 90) });
        centurion.setPose(alive(mixPose(P.armsUp, P.plant, slamU, { kneeBend: 0.08 + slamU * 0.1 }), f, 90));
        banner.group.position.set(-0.55, lerp(1.15, 0.0, slamU), 0.15);
        legion.forEach((a, i) => {
          a.setFace({ viseme: "open_d", eyes: "happy", blink: blinkAt(f, 91 + i) });
          a.setPose(alive(P.armsUp, f, 91 + i));
        });
      }
      centurion.setCape(0.85, t);
    },
  };
};

// ============================================================================
// 8. SPACE SET — Detailed Year 1000 Rocket Soaring to a High-Res Cratered & Bumped Moon!
// ============================================================================
export const buildSpace = (): SetBuild => {
  const group = new THREE.Group();

  // Curving Earth below
  const earthTex = canvasTex(512, 256, (g) => {
    g.fillStyle = "#19569c"; g.fillRect(0, 0, 512, 256);
    g.fillStyle = "#4d9450";
    for (let i = 0; i < 22; i++) {
      g.beginPath();
      g.ellipse(hash(i) * 512, 40 + hash(i + 3) * 176, 26 + hash(i + 7) * 55, 16 + hash(i + 9) * 28, hash(i + 2) * 3, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = "rgba(255,255,255,0.48)";
    for (let i = 0; i < 28; i++) {
      g.beginPath(); g.ellipse(hash(i + 40) * 512, hash(i + 50) * 256, 38 + hash(i + 60) * 62, 7, 0.2, 0, Math.PI * 2); g.fill();
    }
  });
  const earth = new THREE.Mesh(new THREE.SphereGeometry(28, 36, 28), new THREE.MeshStandardMaterial({ map: earthTex, roughness: 0.72 }));
  earth.position.set(-16, -34, -20);
  const atmo = new THREE.Mesh(new THREE.SphereGeometry(29.2, 32, 24), new THREE.MeshBasicMaterial({ color: "#5cb8ff", transparent: true, opacity: 0.16, side: THREE.BackSide }));
  atmo.position.copy(earth.position);
  group.add(earth, atmo);

  // High-resolution Lunar Albedo + Bump Map (realistic dark lunar maria, multi-scale shaded impact craters, rays & regolith grain!)
  const moonAlbedo = canvasTex(1024, 512, (g) => {
    g.fillStyle = "#c9c5bc"; g.fillRect(0, 0, 1024, 512);
    // Dark lunar maria patches
    for (let i = 0; i < 14; i++) {
      const x = hash(i * 11) * 1024, y = 70 + hash(i * 13) * 372, r = 55 + hash(i * 17) * 95;
      const mg = g.createRadialGradient(x, y, r * 0.15, x, y, r);
      mg.addColorStop(0, "rgba(110,108,104,0.62)");
      mg.addColorStop(0.65, "rgba(128,125,118,0.38)");
      mg.addColorStop(1, "rgba(128,125,118,0)");
      g.fillStyle = mg; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    }
    // Regolith micro-speckle
    for (let i = 0; i < 4500; i++) {
      const v = 165 + Math.round((hash(i + 700) - 0.5) * 60);
      g.fillStyle = `rgba(${v},${v - 2},${v - 6},0.22)`;
      g.fillRect(hash(i) * 1024, hash(i + 2000) * 512, 3, 3);
    }
    // Hundreds of multi-scale impact craters with shaded bowls + sunlit bright rims + Tycho ejecta rays!
    for (let i = 0; i < 160; i++) {
      const x = hash(i * 7 + 5) * 1024, y = 30 + hash(i * 9 + 11) * 452;
      const r = i < 18 ? 16 + hash(i + 80) * 32 : 3 + hash(i + 80) * 12;
      if (i < 5) {
        g.strokeStyle = "rgba(245,242,235,0.22)"; g.lineWidth = 2;
        for (let ray = 0; ray < 10; ray++) {
          const a = (ray / 10) * Math.PI * 2 + i;
          g.beginPath(); g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
          g.lineTo(x + Math.cos(a) * r * 3.2, y + Math.sin(a) * r * 3.2); g.stroke();
        }
      }
      // Raised bright outer rim
      const rim = g.createRadialGradient(x, y, r * 0.72, x, y, r * 1.18);
      rim.addColorStop(0, "rgba(242,238,230,0)");
      rim.addColorStop(0.55, "rgba(242,238,230,0.48)");
      rim.addColorStop(1, "rgba(242,238,230,0)");
      g.fillStyle = rim; g.beginPath(); g.arc(x, y, r * 1.18, 0, Math.PI * 2); g.fill();
      // Shaded crater interior
      const bowl = g.createRadialGradient(x - r * 0.22, y - r * 0.22, r * 0.1, x, y, r);
      bowl.addColorStop(0, "rgba(78,76,72,0.58)");
      bowl.addColorStop(0.75, "rgba(128,125,118,0.42)");
      bowl.addColorStop(1, "rgba(225,222,216,0.25)");
      g.fillStyle = bowl; g.beginPath(); g.arc(x, y, r * 0.88, 0, Math.PI * 2); g.fill();
    }
  });
  const moonBump = canvasTex(512, 256, (g) => {
    g.fillStyle = "#808080"; g.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 160; i++) {
      const x = hash(i * 7 + 5) * 512, y = 15 + hash(i * 9 + 11) * 226;
      const r = (i < 18 ? 16 + hash(i + 80) * 32 : 3 + hash(i + 80) * 12) * 0.5;
      g.strokeStyle = "#d8d8d8"; g.lineWidth = Math.max(1.5, r * 0.22);
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke();
      g.fillStyle = "#3a3a3a"; g.beginPath(); g.arc(x, y, r * 0.82, 0, Math.PI * 2); g.fill();
    }
  }, false);

  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(11.5, 48, 36),
    new THREE.MeshStandardMaterial({ map: moonAlbedo, bumpMap: moonBump, bumpScale: 0.42, roughness: 0.94, metalness: 0.02 }),
  );
  moon.position.set(10, 14, -46);
  group.add(moon);

  // Detailed Year-1000 Alexandria Rocket flying toward the Moon!
  const rocketObj = buildRocket();
  rocketObj.group.scale.setScalar(0.84);
  rocketObj.group.rotation.set(-0.62, 0.15, -0.35);
  group.add(rocketObj.group);

  return {
    group,
    update: ({ f, u }) => {
      const t = f / 30;
      earth.rotation.y = t * 0.04;
      moon.rotation.y = t * 0.025;
      const gU = glide(u);
      rocketObj.group.position.set(lerp(-5.5, 2.5, gU), lerp(-4.5, 3.2, gU), lerp(0, -14, gU));
      rocketObj.plume.update(f, 1.35);
    },
    camFn: ({ u }) => {
      const gU = glide(u);
      const rx = lerp(-5.5, 2.5, gU), ry = lerp(-4.5, 3.2, gU), rz = lerp(0, -14, gU);
      return {
        pos: [rx + lerp(-7.5, -5.2, gU), ry + lerp(2.5, 4.2, gU), rz + lerp(14.5, 11.0, gU)],
        look: [lerp(rx + 2, 7.5, gU), lerp(ry + 5, 11.5, gU), lerp(rz - 6, -34, gU)],
        fov: lerp(48, 42, gU),
      };
    },
  };
};
