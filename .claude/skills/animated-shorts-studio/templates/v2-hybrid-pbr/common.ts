// Shared set plumbing + richly detailed hero props (sculpted seagulls, detailed galleys, brass paddle steamships,
// Year-1000 Alexandria rocket, flags, spears, torches).
import * as THREE from "three";
import type { Shot } from "./story";
import { Actor, ActorOpts } from "./actor";
import { Fire, Puffs, mat, shadowed, canvasTex, bannerTex, woodPlankTex, copperRivetTex, hash } from "./kit";
import type { V3 } from "./kit";

export type SetCtx = { f: number; shot: Shot; u: number; lf: number };
export type CamOut = { pos: V3; look: V3; fov: number };
export type SetBuild = {
  group: THREE.Group;
  update: (c: SetCtx) => void;
  camFn?: (c: SetCtx) => CamOut | null;
};

export const makeActor = (o: ActorOpts) => new Actor(o);

export const spear = () => {
  const g = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 2.45, 8), mat("#6b4a2a", 0.8));
  shaft.position.y = 0.35;
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.036, 0.1, 8), mat("#d9a93a", 0.3, 0.8));
  collar.position.y = 1.54;
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.3, 4), mat("#cfd6e0", 0.25, 0.85));
  tip.position.y = 1.72;
  g.add(shaft, collar, tip);
  return shadowed(g);
};

export const torch = (seed = 3) => {
  const g = new THREE.Group();
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.046, 0.64, 8), mat("#5a3a22", 0.85));
  handle.position.y = 0.12;
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.055, 0.16, 10), mat("#3b3734", 0.5, 0.7));
  cup.position.y = 0.48;
  const fire = new Fire(0.28, 4.5, seed);
  fire.group.position.y = 0.5;
  g.add(handle, cup, fire.group);
  shadowed(handle); shadowed(cup);
  return { group: g, fire };
};

// Waving cloth flag hung from a pole
export class Flag {
  group = new THREE.Group();
  cloth: THREE.Mesh;
  pivot = new THREE.Group();
  private base: Float32Array;
  constructor(poleH: number, w: number, h: number, tex: THREE.Texture | null, color = "#b8202a") {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.085, poleH, 12), mat("#6b4a2a", 0.7));
    pole.position.y = poleH / 2;
    const baseRing = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.24, 12), mat("#5a5248", 0.7, 0.3));
    baseRing.position.y = 0.12;
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10), mat("#e0b240", 0.28, 0.85));
    knob.position.y = poleH + 0.1;
    const geo = new THREE.PlaneGeometry(w, h, 18, 8);
    geo.translate(w / 2, 0, 0);
    this.base = new Float32Array(geo.attributes.position.array as Float32Array);
    this.cloth = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: tex ? "#ffffff" : color, map: tex, roughness: 0.82, side: THREE.DoubleSide }));
    this.pivot.position.y = poleH - h / 2 - 0.05;
    this.pivot.add(this.cloth);
    this.group.add(pole, baseRing, knob, this.pivot);
    shadowed(this.group);
  }
  update(t: number, dir: number, strength = 1) {
    this.pivot.rotation.y = dir;
    const p = this.cloth.geometry.attributes.position as THREE.BufferAttribute;
    const b = this.base;
    for (let i = 0; i < p.count; i++) {
      const x = b[i * 3], y = b[i * 3 + 1];
      const k = x / 2;
      p.setXYZ(i, x, y - k * k * 0.12 * (1.2 - strength), Math.sin(x * 2.6 - t * 9 * strength + y * 0.8) * 0.16 * k * strength + Math.sin(x * 5.1 - t * 13) * 0.04 * k);
    }
    p.needsUpdate = true;
    this.cloth.geometry.computeVertexNormals();
  }
}

export const sailTex = () => canvasTex(256, 256, (g) => {
  g.fillStyle = "#f0e3c4"; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "#b8202a"; g.fillRect(0, 38, 256, 36); g.fillRect(0, 182, 256, 36);
  g.strokeStyle = "rgba(90,60,30,0.22)"; g.lineWidth = 3;
  for (let x = 0; x < 256; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
  for (let y = 0; y < 256; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }
});

// Richly detailed Roman galley / caravel with planked wood hull, gunwale railings, bronze bow ram,
// round Roman shields, crow's nest, rigging shrouds, stern cabin with windows, and deck cargo!
export const galley = (sTex: THREE.Texture, seed = 0) => {
  const g = new THREE.Group();
  const hullM = new THREE.MeshStandardMaterial({ map: woodPlankTex(seed % 2 ? "#683e24" : "#59341e", 3, 2), roughness: 0.72 });
  const deckM = new THREE.MeshStandardMaterial({ map: woodPlankTex("#9c7852", 4, 2), roughness: 0.82 });
  const trimM = mat("#b8202a", 0.58);
  const goldM = mat("#dca93a", 0.3, 0.82);
  const ropeM = mat("#b09a72", 0.9);
  const darkWood = mat("#4a2d1a", 0.82);

  const s = new THREE.Shape();
  s.moveTo(-6.4, 2.0); s.quadraticCurveTo(-5.2, 0.1, -2, -0.35);
  s.lineTo(3.2, -0.35); s.quadraticCurveTo(5.8, -0.1, 6.8, 2.35);
  s.lineTo(5.9, 1.35); s.lineTo(-5.6, 1.35); s.closePath();
  const hg = new THREE.ExtrudeGeometry(s, { depth: 2.8, bevelEnabled: true, bevelThickness: 0.25, bevelSize: 0.2, bevelSegments: 3, curveSegments: 18 });
  hg.translate(0, 0, -1.4);
  const hull = new THREE.Mesh(hg, hullM);
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(11.8, 0.24, 3.32), trimM);
  stripe.position.set(0.1, 0.95, 0);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(11.2, 0.14, 2.8), deckM);
  deck.position.set(0, 1.28, 0);

  // Bronze underwater ram at bow (+X)
  const ram = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.45, 6), goldM);
  ram.rotation.z = -Math.PI / 2; ram.position.set(6.9, 0.55, 0);

  // Raised stern cabin with glowing windows + roof trim
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.25, 2.4), hullM);
  cabin.position.set(-3.8, 1.9, 0);
  const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.14, 2.6), deckM);
  cabRoof.position.set(-3.8, 2.55, 0);
  for (const sz of [-1.22, 1.22]) {
    for (const wx of [-4.6, -3.8, -3.0]) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.42, 0.05), new THREE.MeshBasicMaterial({ color: "#ffd88a" }));
      win.position.set(wx, 1.98, sz);
      g.add(win);
    }
  }

  // Gunwale wooden railings & stanchions
  for (const side of [-1, 1]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(11.0, 0.1, 0.1), darkWood);
    rail.position.set(0.1, 1.88, side * 1.42);
    g.add(rail);
    for (let x = -5.0; x <= 5.0; x += 1.25) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.58, 0.08), darkWood);
      post.position.set(x, 1.6, side * 1.42);
      g.add(post);
    }
    // Roman round shields mounted along gunwale
    for (let x = -2.0; x <= 4.0; x += 1.2) {
      const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.08, 14), x % 2.4 === 0 ? trimM : goldM);
      sh.rotation.x = Math.PI / 2; sh.position.set(x, 1.42, side * 1.62);
      const boss = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), goldM);
      boss.position.set(x, 1.42, side * 1.68);
      g.add(sh, boss);
    }
    // Oars
    for (let i = 0; i < 8; i++) {
      const oar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 3.2, 6), mat("#7a5634", 0.8));
      oar.position.set(-3.2 + i * 0.95, 0.42, side * 2.45);
      oar.rotation.x = side * 1.02;
      g.add(oar);
    }
  }

  // Mast, crow's nest, yardarm, billowing sail & rigging ropes!
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 7.6, 10), darkWood);
  mast.position.set(0.2, 5.0, 0);
  const nest = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.36, 0.55, 12), darkWood);
  nest.position.set(0.2, 8.2, 0);
  const yard = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 6.2, 8), darkWood);
  yard.rotation.x = Math.PI / 2; yard.position.set(0.38, 7.5, 0);
  const sg = new THREE.PlaneGeometry(5.8, 4.5, 10, 8);
  const sp = sg.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < sp.count; i++) {
    const x = sp.getX(i), y = sp.getY(i);
    sp.setZ(i, (1 - (x / 2.9) ** 2) * (1 - (y / 2.25) ** 2 * 0.4) * 0.72);
  }
  sg.computeVertexNormals();
  const sail = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ map: sTex, roughness: 0.85, side: THREE.DoubleSide }));
  sail.rotation.y = Math.PI / 2; sail.position.set(0.48, 5.2, 0);

  // Standing rigging shrouds (mast top -> hull sides & bow/stern)
  const addRope = (a: V3, b: V3) => {
    const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, va.distanceTo(vb), 5), ropeM);
    r.position.copy(va).add(vb).multiplyScalar(0.5);
    r.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
    g.add(r);
  };
  addRope([0.2, 8.0, 0], [5.8, 1.9, 0]);
  addRope([0.2, 8.0, 0], [-5.2, 2.5, 0]);
  for (const side of [-1, 1]) {
    addRope([0.2, 7.9, 0], [-0.4, 1.85, side * 1.4]);
    addRope([0.2, 7.9, 0], [0.8, 1.85, side * 1.4]);
  }

  // Deck barrels & coiled rope
  for (const [bx, bz] of [[2.8, 0.7], [3.3, 0.55], [-1.5, -0.7]]) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.58, 10), darkWood);
    bar.position.set(bx, 1.62, bz);
    g.add(bar);
  }
  const stern = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.14, 8, 14, Math.PI * 1.25), darkWood);
  stern.position.set(-6.1, 2.45, 0); stern.rotation.z = 0.6;

  g.add(hull, stripe, deck, ram, cabin, cabRoof, mast, nest, yard, sail, stern);
  return shadowed(g);
};

// Richly detailed Roman Brass Paddle Steamship (NO sails!) — bow toward +X
export const steamship = () => {
  const g = new THREE.Group();
  const hullM = new THREE.MeshStandardMaterial({ map: woodPlankTex("#36261f", 4, 2), roughness: 0.62, metalness: 0.15 });
  const deckM = new THREE.MeshStandardMaterial({ map: woodPlankTex("#a47e54", 5, 2), roughness: 0.82 });
  const brassM = new THREE.MeshStandardMaterial({ map: copperRivetTex(2, 2), roughness: 0.28, metalness: 0.82 });
  const redM = mat("#b8202a", 0.52);
  const ivoryM = mat("#efe5cf", 0.68);
  const ironM = mat("#26282e", 0.45, 0.78);

  const s = new THREE.Shape();
  s.moveTo(-9.2, 2.65); s.lineTo(-9.2, 0.4); s.quadraticCurveTo(-8.5, -0.6, -6, -0.8);
  s.lineTo(5.2, -0.8); s.quadraticCurveTo(8.8, -0.5, 10.0, 2.95); s.lineTo(-9.2, 2.65);
  const hg = new THREE.ExtrudeGeometry(s, { depth: 4.4, bevelEnabled: true, bevelThickness: 0.3, bevelSize: 0.25, bevelSegments: 3, curveSegments: 18 });
  hg.translate(0, 0, -2.2);
  const hull = new THREE.Mesh(hg, hullM);
  const band = new THREE.Mesh(new THREE.BoxGeometry(18.6, 0.36, 4.95), redM);
  band.position.set(0.2, 1.92, 0);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(18.8, 0.14, 5.05), brassM);
  trim.position.set(0.2, 2.52, 0);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(18.2, 0.15, 4.4), deckM);
  deck.position.set(0, 2.58, 0);

  // Glowing brass portholes along both sides of hull
  for (const side of [-1, 1]) {
    for (let x = -7.2; x <= 6.2; x += 1.65) {
      if (Math.abs(x - 1.5) < 2.2) continue; // clear of paddlewheel
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.055, 8, 14), brassM);
      rim.position.set(x, 1.35, side * 2.48);
      const glass = new THREE.Mesh(new THREE.CircleGeometry(0.2, 12), new THREE.MeshBasicMaterial({ color: "#ffe49e" }));
      glass.position.set(x, 1.35, side * 2.49);
      if (side < 0) glass.rotation.y = Math.PI;
      g.add(rim, glass);
    }
    // Deck railings & stanchions
    const rail = new THREE.Mesh(new THREE.BoxGeometry(17.5, 0.09, 0.09), mat("#6b4428", 0.7));
    rail.position.set(0.2, 3.35, side * 2.15);
    g.add(rail);
    for (let x = -8.2; x <= 8.2; x += 1.4) {
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.75, 6), brassM);
      st.position.set(x, 2.98, side * 2.15);
      g.add(st);
    }
  }

  // Two-tier superstructure: lower passenger cabin + upper pilot wheelhouse bridge
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(7.4, 1.85, 3.4), ivoryM);
  cabin.position.set(-2.4, 3.55, 0);
  const cabinRoof = new THREE.Mesh(new THREE.BoxGeometry(7.9, 0.22, 3.9), redM);
  cabinRoof.position.set(-2.4, 4.55, 0);
  // Cabin windows
  for (const side of [-1, 1]) {
    for (let x = -5.2; x <= 0.4; x += 1.1) {
      const w = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.72, 0.08), mat("#243b55", 0.15, 0.4));
      w.position.set(x, 3.65, side * 1.72);
      g.add(w);
    }
  }
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.45, 2.6), ivoryM);
  bridge.position.set(1.2, 5.35, 0);
  const bridgeRoof = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.18, 3.0), redM);
  bridgeRoof.position.set(1.2, 6.12, 0);
  const bridgeGlass = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.62, 2.7), mat("#1e3652", 0.1, 0.5));
  bridgeGlass.position.set(1.2, 5.45, 0);
  g.add(hull, band, trim, deck, cabin, cabinRoof, bridge, bridgeRoof, bridgeGlass);

  // Twin tall riveted brass funnels with dark iron bands & guy wires
  const funnels: THREE.Vector3[] = [];
  for (const fx of [-0.9, -4.4]) {
    const fn = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.66, 4.8, 20), brassM);
    fn.position.set(fx, 6.9, 0);
    const bandR = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.62, 0.55, 20), redM);
    bandR.position.set(fx, 8.2, 0);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.09, 8, 20), ironM);
    ring.rotation.x = Math.PI / 2; ring.position.set(fx, 9.25, 0);
    g.add(fn, bandR, ring);
    funnels.push(new THREE.Vector3(fx, 9.4, 0));
  }

  // Exposed spinning red-and-wood paddlewheels + hub caps
  const wheels: THREE.Group[] = [];
  for (const side of [-1, 1]) {
    const wg = new THREE.Group();
    wg.position.set(1.5, 1.45, side * 2.85);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.12, 8, 28), redM);
    const innerRim = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.08, 8, 24), brassM);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 1.1, 14), brassM);
    hub.rotation.x = Math.PI / 2;
    wg.add(rim, innerRim, hub);
    for (let i = 0; i < 12; i++) {
      const pad = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.95, 0.95), mat("#6b4a2a", 0.8));
      const a = (i / 12) * Math.PI * 2;
      pad.position.set(Math.cos(a) * 0.98, Math.sin(a) * 0.98, 0);
      pad.rotation.z = a - Math.PI / 2;
      wg.add(pad);
    }
    g.add(wg);
    wheels.push(wg);
  }

  const flag = new Flag(3.4, 1.7, 1.15, bannerTex("#b8202a", "#e1b84a", "SPQR"));
  flag.group.position.set(-8.6, 2.65, 0);
  g.add(flag.group);
  const eagle = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.4, 5), brassM);
  eagle.rotation.z = -Math.PI / 2; eagle.position.set(10.5, 2.95, 0);
  g.add(eagle);

  const smoke = funnels.map((p, i) => {
    const pf = new Puffs(16, "#4d4844", { rise: 7.5, drift: [-10, 0.4, 1.2], grow: 3.4, size: 0.78, life: 48, spread: 0.4, opacity: 0.68, seed: i * 7 });
    pf.group.position.copy(p);
    g.add(pf.group);
    return pf;
  });
  shadowed(g);
  return { group: g, wheels, smoke, flag };
};

// Detailed Year-1000 Alexandrian Rocket (ivory riveted panels, gold filigree, SPQR crest, portholes, copper pipes, swept delta fins, ribbed bell nozzle)
export const buildRocket = () => {
  const g = new THREE.Group();
  const hullTex = canvasTex(512, 512, (ctx) => {
    ctx.fillStyle = "#f2ece0"; ctx.fillRect(0, 0, 512, 512);
    // vertical & horizontal panel seams
    ctx.strokeStyle = "rgba(80,70,58,0.32)"; ctx.lineWidth = 3;
    for (let y = 0; y < 512; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke(); }
    for (let x = 0; x < 512; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 512); ctx.stroke(); }
    // Crimson + Gold Roman laurel band
    ctx.fillStyle = "#b8202a"; ctx.fillRect(0, 128, 512, 64);
    ctx.fillStyle = "#e1b84a"; ctx.fillRect(0, 122, 512, 10); ctx.fillRect(0, 188, 512, 10);
    ctx.font = "bold 42px Georgia, serif"; ctx.textAlign = "center";
    ctx.fillText("SPQR • ALEXANDRIA", 256, 174);
    // Rivet dots
    ctx.fillStyle = "rgba(95,84,70,0.45)";
    for (let y = 8; y < 512; y += 64) for (let x = 10; x < 512; x += 22) {
      ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill();
    }
  });
  const brassM = new THREE.MeshStandardMaterial({ map: copperRivetTex(2, 1), roughness: 0.25, metalness: 0.85 });
  const redM = mat("#b42028", 0.42, 0.15);
  const ironM = mat("#2c3038", 0.38, 0.85);

  // Tapered main hull
  const body = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.48, 9.2, 28), new THREE.MeshStandardMaterial({ map: hullTex, roughness: 0.36, metalness: 0.18 }));
  body.position.y = 6.2;
  // Brass interstage & collar rings
  for (const ry of [2.4, 5.6, 10.6]) {
    const r = lerpVal(1.46, 1.13, (ry - 1.6) / 9.2);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r + 0.04, 0.08, 8, 28), brassM);
    ring.rotation.x = Math.PI / 2; ring.position.y = ry;
    g.add(ring);
  }
  // Sculpted brass nosecone + spire antenna
  const nose = new THREE.Mesh(new THREE.ConeGeometry(1.14, 3.4, 28), brassM);
  nose.position.y = 12.5;
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.08, 1.4, 8), brassM);
  spire.position.y = 14.6;
  // Porthole windows with brass bezels
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const bez = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.06, 8, 16), brassM);
    bez.position.set(Math.sin(a) * 1.24, 8.8, Math.cos(a) * 1.24);
    bez.rotation.y = a;
    const gl = new THREE.Mesh(new THREE.CircleGeometry(0.24, 14), new THREE.MeshStandardMaterial({ color: "#4ac0ff", emissive: "#1a6ea8", emissiveIntensity: 0.6, roughness: 0.1 }));
    gl.position.set(Math.sin(a) * 1.26, 8.8, Math.cos(a) * 1.26);
    gl.rotation.y = a;
    g.add(bez, gl);
  }
  // External copper fuel pipes
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 6.2, 8), brassM);
    pipe.position.set(Math.sin(a) * 1.42, 4.8, Math.cos(a) * 1.42);
    g.add(pipe);
  }
  // Swept aerodynamic delta fins with brass leading-edge trim
  const finShape = new THREE.Shape();
  finShape.moveTo(0, 0); finShape.lineTo(1.75, -0.45); finShape.lineTo(1.6, 0.85); finShape.lineTo(0, 3.4); finShape.closePath();
  const finGeo = new THREE.ExtrudeGeometry(finShape, { depth: 0.18, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2 });
  finGeo.translate(0, 0, -0.09);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const fin = new THREE.Mesh(finGeo, redM);
    fin.position.set(Math.sin(a) * 1.32, 1.65, Math.cos(a) * 1.32);
    fin.rotation.y = a - Math.PI / 2;
    g.add(fin);
  }
  // Ribbed bell engine nozzle
  const noz = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 1.12, 1.55, 22), ironM);
  noz.position.y = 0.95;
  for (const ny of [0.55, 0.95, 1.35]) {
    const nr = new THREE.Mesh(new THREE.TorusGeometry(lerpVal(1.06, 0.72, (ny - 0.3) / 1.4), 0.055, 8, 22), brassM);
    nr.rotation.x = Math.PI / 2; nr.position.y = ny;
    g.add(nr);
  }
  const plume = new Fire(2.0, 24, 44);
  plume.group.rotation.x = Math.PI;
  plume.group.position.y = 0.35;
  g.add(body, nose, spire, noz, plume.group);
  shadowed(g);
  return { group: g, plume };
};
const lerpVal = (a: number, b: number, t: number) => a + (b - a) * t;

// Proper sculpted 3D Seagull (teardrop body, head, yellow beak, forked tail, swept articulated wings with dark tips!)
export const gull = () => {
  const g = new THREE.Group();
  const whiteM = mat("#f6f5f0", 0.65);
  const greyM = mat("#a8b2be", 0.68);
  const tipM = mat("#23262e", 0.6);
  const beakM = mat("#f0a828", 0.45);

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), whiteM);
  body.scale.set(2.3, 0.85, 0.95);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.105, 10, 8), whiteM);
  head.position.set(0.32, 0.06, 0);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.14, 6), beakM);
  beak.rotation.z = -Math.PI / 2; beak.position.set(0.46, 0.04, 0);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.28, 4), whiteM);
  tail.rotation.z = Math.PI / 2; tail.scale.set(0.25, 1, 1.3); tail.position.set(-0.36, 0.02, 0);
  g.add(body, head, beak, tail);

  // Swept curved wings attached directly to torso
  const mkWing = (side: 1 | -1) => {
    const wp = new THREE.Group();
    wp.position.set(0.04, 0.05, side * 0.09);
    const inner = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.035, 0.44), greyM);
    inner.position.set(-0.02, 0.02, side * 0.22);
    inner.rotation.y = -side * 0.18;
    const outer = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.46, 4), tipM);
    outer.scale.set(1.1, 1, 0.24);
    outer.rotation.x = side * Math.PI / 2;
    outer.rotation.z = side * 0.22;
    outer.position.set(-0.1, 0.01, side * 0.62);
    wp.add(inner, outer);
    return wp;
  };
  const wpl = mkWing(1);
  const wpr = mkWing(-1);
  g.add(wpl, wpr);
  return { group: g, wpl, wpr };
};

export const jitter = (i: number, s = 1) => (hash(i) - 0.5) * s;
