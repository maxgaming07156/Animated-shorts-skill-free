// Library of Alexandria — extended v2 3D Hybrid Character Rig.
// Based on src/videos/ricks-test/HybridActor.ts (unchanged template): true 3D white sphere head with inverted-hull
// outline, curved 2D line-art face decal (6 syllable visemes + expressions + comic overlays), 3D capsule torso with
// painted era outfits, sculpted 3D headgear/hair/beards, optional cape & skirt, and articulated 2-segment stick limbs.
import * as THREE from "three";

export type Viseme = "closed" | "teeth_grid" | "open_d" | "narrow_open" | "shout_o" | "snarl" | "nervous" | "smile" | "frown";
export type EyeStyle = "angry" | "shock" | "nervous" | "smug" | "squint" | "calm" | "happy" | "bored" | "sad";
export type Outfit = "caesar" | "student" | "scholar" | "legion" | "egypt" | "columbus" | "worker" | "guest_a" | "guest_b";
export type Hat = "laurel" | "curly" | "scholar" | "helmet" | "nemes" | "columbus" | "scarf" | "bun" | "none";

export type FaceSpec = {
  viseme: Viseme;
  eyes: EyeStyle;
  blink?: number;
  angerVein?: boolean;
  sweatDrop?: boolean;
  look?: number; // pupil offset -1..1 (left/right)
  zzz?: boolean;
  sparkle?: boolean; // idea "!" sparkle lines
};

export type V3 = [number, number, number];
export type PoseSpec = {
  leanX?: number;
  leanZ?: number;
  turnY?: number;
  headYaw?: number;
  headPitch?: number;
  headRoll?: number;
  lElbow: V3;
  lHand: V3;
  rElbow: V3;
  rHand: V3;
  kneeBend?: number;
  hop?: number; // vertical body lift (feet stay planted unless walking)
  walk?: number; // walk-cycle phase (radians); 0 = planted
  walkAmp?: number;
};

export type ActorOpts = {
  outfit: Outfit;
  hat: Hat;
  beard?: "white" | "brown" | null;
  cape?: string | null;
  skirt?: "short" | "long" | null;
};

const INK = "#15141a";

const outfitTex = (kind: Outfit) => {
  const cv = document.createElement("canvas");
  cv.width = 512; cv.height = 512;
  const g = cv.getContext("2d")!;
  const cx = 256;
  const base: Record<Outfit, string> = {
    caesar: "#a3202a", student: "#3f86c4", scholar: "#efe8d8", legion: "#b0262b", egypt: "#f1ead6",
    columbus: "#244a3a", worker: "#b08856", guest_a: "#7d3f98", guest_b: "#e07b2e",
  };
  g.fillStyle = base[kind];
  g.fillRect(0, 0, 512, 512);
  const fold = g.createLinearGradient(0, 0, 512, 0);
  fold.addColorStop(0, "rgba(0,0,0,0.20)");
  fold.addColorStop(0.5, "rgba(255,235,200,0.10)");
  fold.addColorStop(1, "rgba(0,0,0,0.20)");
  g.fillStyle = fold;
  g.fillRect(0, 0, 512, 512);
  g.lineJoin = "round";
  g.strokeStyle = INK;
  if (kind === "caesar") {
    // gold muscle cuirass on the front, crimson tunic around it, purple sash
    g.fillStyle = "#d9a93a";
    g.beginPath(); g.roundRect(cx - 120, 70, 240, 250, 40); g.fill();
    g.lineWidth = 6; g.stroke();
    g.strokeStyle = "#8a6416"; g.lineWidth = 6;
    g.beginPath(); g.moveTo(cx - 70, 140); g.quadraticCurveTo(cx - 20, 175, cx, 140); g.quadraticCurveTo(cx + 20, 175, cx + 70, 140); g.stroke();
    g.beginPath(); g.moveTo(cx, 180); g.lineTo(cx, 300); g.stroke();
    for (const y of [220, 255, 290]) { g.beginPath(); g.moveTo(cx - 45, y); g.lineTo(cx + 45, y); g.stroke(); }
    g.fillStyle = "#5a2a7a";
    g.save(); g.translate(cx, 200); g.rotate(-0.5); g.fillRect(-200, -18, 400, 36); g.restore();
    g.fillStyle = "#d9a93a";
    for (let x = 0; x < 512; x += 36) { g.fillRect(x, 330, 26, 120); }
    g.strokeStyle = INK; g.lineWidth = 4;
    for (let x = 0; x < 512; x += 36) { g.strokeRect(x, 330, 26, 120); }
  } else if (kind === "student") {
    g.fillStyle = "#e9eef5";
    g.beginPath(); g.moveTo(cx - 50, 70); g.lineTo(cx + 50, 70); g.lineTo(cx, 170); g.closePath(); g.fill();
    g.lineWidth = 5; g.stroke();
    g.fillStyle = "#c79a4b"; g.fillRect(0, 300, 512, 30);
    g.strokeRect(0, 300, 512, 30);
    g.fillStyle = "#2c6aa0";
    for (let x = 0; x < 512; x += 64) g.fillRect(x, 470, 40, 42);
  } else if (kind === "scholar") {
    // white chiton + blue diagonal himation drape with gold meander border
    g.fillStyle = "#3b5ea8";
    g.beginPath(); g.moveTo(cx - 170, 60); g.lineTo(cx - 90, 60); g.lineTo(cx + 190, 420); g.lineTo(cx + 110, 470); g.closePath(); g.fill();
    g.lineWidth = 5; g.stroke();
    g.fillStyle = "#e1b84a";
    g.save(); g.translate(cx, 260); g.rotate(0.9); g.fillRect(-260, -8, 520, 16); g.restore();
    g.strokeStyle = "rgba(0,0,0,0.12)"; g.lineWidth = 6;
    for (let x = 30; x < 512; x += 60) { g.beginPath(); g.moveTo(x, 300); g.lineTo(x + 10, 512); g.stroke(); }
  } else if (kind === "legion") {
    // lorica segmentata bands over red tunic
    g.fillStyle = "#9aa3ad";
    for (let i = 0; i < 6; i++) {
      g.fillRect(0, 120 + i * 34, 512, 26);
      g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(0, 120 + i * 34, 512, 26);
    }
    g.fillStyle = "#c9ced6";
    g.fillRect(cx - 90, 60, 60, 60); g.fillRect(cx + 30, 60, 60, 60);
    g.fillStyle = "#6b4a2a"; g.fillRect(0, 330, 512, 24);
    g.fillStyle = "#d9a93a"; g.beginPath(); g.arc(cx, 342, 13, 0, Math.PI * 2); g.fill();
  } else if (kind === "egypt") {
    // broad blue/gold collar + white linen
    for (let r = 0; r < 4; r++) {
      g.fillStyle = r % 2 ? "#e1b84a" : "#2f6fb5";
      g.beginPath(); g.ellipse(cx, 40, 230 - r * 34, 150 - r * 28, 0, 0, Math.PI); g.fill();
    }
    g.fillStyle = "#f1ead6"; g.beginPath(); g.ellipse(cx, 40, 92, 40, 0, 0, Math.PI); g.fill();
    g.fillStyle = "#e1b84a"; g.fillRect(0, 320, 512, 22);
  } else if (kind === "columbus") {
    g.fillStyle = "#f4efe2";
    g.beginPath(); g.ellipse(cx, 70, 110, 34, 0, 0, Math.PI * 2); g.fill();
    g.lineWidth = 4; g.stroke();
    g.fillStyle = "#e1b84a";
    for (let y = 130; y < 320; y += 38) { g.beginPath(); g.arc(cx, y, 9, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = "#3a2618"; g.fillRect(0, 320, 512, 26);
  } else if (kind === "worker") {
    g.fillStyle = "#7a5a3a";
    g.beginPath(); g.roundRect(cx - 110, 140, 220, 360, 18); g.fill();
    g.lineWidth = 5; g.stroke();
    g.fillStyle = "#5a3e26"; g.fillRect(cx - 60, 230, 120, 70); g.strokeRect(cx - 60, 230, 120, 70);
  } else {
    const trim = kind === "guest_a" ? "#e1b84a" : "#7b2a1c";
    g.fillStyle = trim;
    g.fillRect(0, 60, 512, 18); g.fillRect(0, 300, 512, 18);
    g.fillStyle = "rgba(255,255,255,0.18)";
    for (let x = 0; x < 512; x += 46) g.fillRect(x, 320, 18, 192);
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

const nemesTex = () => {
  const cv = document.createElement("canvas");
  cv.width = 256; cv.height = 256;
  const g = cv.getContext("2d")!;
  for (let x = 0; x < 256; x += 32) {
    g.fillStyle = "#e1b84a"; g.fillRect(x, 0, 16, 256);
    g.fillStyle = "#2f5fa8"; g.fillRect(x + 16, 0, 16, 256);
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

const drawFace = (g: CanvasRenderingContext2D, spec: FaceSpec) => {
  g.clearRect(0, 0, 512, 512);
  g.lineCap = "round";
  g.lineJoin = "round";
  const bl = spec.blink ?? 0;
  const lk = (spec.look ?? 0) * 9;
  for (const [idx, ex] of [[0, 196], [1, 316]] as const) {
    const side = idx === 0 ? -1 : 1;
    g.strokeStyle = INK;
    if (bl > 0.5 || spec.eyes === "squint") {
      g.lineWidth = 14;
      g.beginPath();
      if (spec.eyes === "squint") { g.moveTo(ex - 24, 222); g.lineTo(ex + 24, 230); }
      else { g.moveTo(ex - 24, 228); g.lineTo(ex + 24, 228); }
      g.stroke();
    } else if (spec.eyes === "happy") {
      g.lineWidth = 13;
      g.beginPath(); g.arc(ex, 240, 22, Math.PI * 1.12, Math.PI * 1.88); g.stroke();
    } else if (spec.eyes === "shock" || spec.eyes === "nervous") {
      g.fillStyle = "#ffffff"; g.lineWidth = 10;
      g.beginPath(); g.arc(ex, 224, 30, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = INK;
      g.beginPath(); g.arc(ex + (spec.eyes === "nervous" ? 8 : 0) + lk, 224, 10, 0, Math.PI * 2); g.fill();
    } else {
      g.fillStyle = INK;
      g.beginPath(); g.ellipse(ex + lk, 228, 15, 20, 0, 0, Math.PI * 2); g.fill();
      if (spec.eyes === "bored") {
        g.fillStyle = "#fcfaf5"; g.fillRect(ex - 26 + lk, 200, 52, 26);
        g.lineWidth = 10; g.beginPath(); g.moveTo(ex - 24 + lk, 226); g.lineTo(ex + 24 + lk, 226); g.stroke();
      }
    }
    // brows
    g.lineWidth = 16;
    g.beginPath();
    if (spec.eyes === "angry") {
      g.moveTo(ex - 36, 178 + (side < 0 ? -14 : 18)); g.lineTo(ex + 36, 178 + (side < 0 ? 18 : -14));
    } else if (spec.eyes === "nervous" || spec.eyes === "sad") {
      g.moveTo(ex - 30, 175 + (side < 0 ? 12 : -10)); g.lineTo(ex + 30, 175 + (side < 0 ? -10 : 12));
    } else if (spec.eyes === "shock") {
      g.moveTo(ex - 28, 168); g.quadraticCurveTo(ex, 148, ex + 28, 168);
    } else if (spec.eyes === "smug") {
      g.moveTo(ex - 30, side < 0 ? 186 : 170); g.lineTo(ex + 30, side < 0 ? 180 : 166);
    } else if (spec.eyes === "happy") {
      g.moveTo(ex - 28, 176); g.quadraticCurveTo(ex, 162, ex + 28, 176);
    } else if (spec.eyes === "bored") {
      g.moveTo(ex - 30, 192); g.lineTo(ex + 30, 192);
    } else {
      g.moveTo(ex - 30, 184); g.lineTo(ex + 30, 184);
    }
    g.stroke();
  }

  g.strokeStyle = INK;
  g.lineWidth = 11;
  const v = spec.viseme;
  if (v === "closed") {
    g.beginPath(); g.moveTo(222, 330); g.quadraticCurveTo(256, 322, 290, 330); g.stroke();
  } else if (v === "smile") {
    g.beginPath(); g.moveTo(208, 314); g.quadraticCurveTo(256, 366, 304, 314); g.stroke();
  } else if (v === "frown") {
    g.beginPath(); g.moveTo(218, 344); g.quadraticCurveTo(256, 312, 294, 344); g.stroke();
  } else if (v === "snarl") {
    g.fillStyle = "#ffffff";
    g.beginPath(); g.moveTo(206, 344); g.quadraticCurveTo(256, 304, 306, 344); g.quadraticCurveTo(256, 332, 206, 344);
    g.closePath(); g.fill(); g.stroke();
  } else if (v === "teeth_grid") {
    g.fillStyle = "#ffffff";
    g.beginPath(); g.roundRect(198, 298, 116, 56, 24); g.fill(); g.stroke();
    g.lineWidth = 6;
    g.beginPath(); g.moveTo(202, 326); g.lineTo(310, 326); g.stroke();
    for (const tx of [228, 256, 284]) { g.beginPath(); g.moveTo(tx, 300); g.lineTo(tx, 352); g.stroke(); }
  } else if (v === "open_d") {
    g.fillStyle = "#3a1218";
    g.beginPath(); g.roundRect(202, 298, 108, 66, 26); g.fill(); g.stroke();
    g.fillStyle = "#ffffff"; g.fillRect(212, 302, 88, 18);
    g.fillStyle = "#d95b6a"; g.beginPath(); g.ellipse(256, 352, 30, 12, 0, 0, Math.PI * 2); g.fill();
  } else if (v === "narrow_open") {
    g.fillStyle = "#3a1218";
    g.beginPath(); g.ellipse(256, 326, 42, 22, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = "#ffffff"; g.fillRect(224, 308, 64, 12);
  } else if (v === "shout_o") {
    g.fillStyle = "#3a1218";
    g.beginPath(); g.ellipse(256, 334, 42, 54, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = "#ffffff"; g.fillRect(226, 288, 60, 16);
    g.fillStyle = "#d95b6a"; g.beginPath(); g.ellipse(256, 372, 26, 13, 0, 0, Math.PI * 2); g.fill();
  } else if (v === "nervous") {
    g.beginPath(); g.moveTo(212, 332);
    g.quadraticCurveTo(226, 320, 240, 332); g.quadraticCurveTo(256, 344, 272, 332); g.quadraticCurveTo(286, 320, 300, 332);
    g.stroke();
  }

  if (spec.angerVein) {
    const ax = 120, ay = 136;
    g.strokeStyle = "#e62e2e"; g.lineWidth = 12;
    for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      g.beginPath(); g.moveTo(ax + dx * 28, ay + dy * 8); g.quadraticCurveTo(ax + dx * 10, ay + dy * 10, ax + dx * 8, ay + dy * 28); g.stroke();
    }
  }
  if (spec.sweatDrop) {
    const sx = 394, sy = 154;
    g.fillStyle = "#5bc5ff"; g.strokeStyle = INK; g.lineWidth = 7;
    g.beginPath(); g.moveTo(sx, sy - 38);
    g.bezierCurveTo(sx + 28, sy, sx + 26, sy + 32, sx, sy + 32); g.bezierCurveTo(sx - 26, sy + 32, sx - 28, sy, sx, sy - 38);
    g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(sx - 6, sy + 8, 5, 10, -0.3, 0, Math.PI * 2); g.fill();
  }
  if (spec.sparkle) {
    g.strokeStyle = "#f5b400"; g.lineWidth = 10;
    for (const [x0, y0, x1, y1] of [[400, 120, 440, 80], [420, 170, 470, 160], [370, 90, 380, 40]]) {
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
    }
  }
  if (spec.zzz) {
    g.fillStyle = INK; g.font = "bold 54px Arial Black, Arial"; g.fillText("z", 392, 150); g.font = "bold 38px Arial Black, Arial"; g.fillText("z", 432, 110);
  }
};

const orientSeg = (mesh: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3) => {
  const len = Math.max(0.01, a.distanceTo(b));
  mesh.scale.set(1, len, 1);
  mesh.position.copy(a).add(b).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
};

const std = (color: string, roughness = 0.6, metalness = 0.02) => new THREE.MeshStandardMaterial({ color, roughness, metalness });

export class Actor {
  root = new THREE.Group();
  bodyPivot = new THREE.Group();
  headPivot = new THREE.Group();
  handLAnchor = new THREE.Group();
  handRAnchor = new THREE.Group();

  private faceCtx: CanvasRenderingContext2D;
  private faceTex: THREE.CanvasTexture;
  private lastFaceKey = "";
  private limbMat = new THREE.MeshStandardMaterial({ color: "#141418", roughness: 0.8 });
  private arms: THREE.Mesh[] = [];
  private legs: THREE.Mesh[] = [];
  private cape: THREE.Mesh | null = null;
  private capeBase: Float32Array | null = null;

  constructor(o: ActorOpts) {
    this.root.add(this.bodyPivot);
    const outlineMat = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });

    const torsoGeo = new THREE.CapsuleGeometry(0.28, 0.44, 12, 24);
    const torso = new THREE.Mesh(torsoGeo, new THREE.MeshStandardMaterial({ map: outfitTex(o.outfit), roughness: 0.72, metalness: 0.04 }));
    torso.position.set(0, 1.0, 0);
    torso.rotation.y = Math.PI;
    torso.castShadow = true; torso.receiveShadow = true;
    const torsoOut = new THREE.Mesh(torsoGeo, outlineMat);
    torsoOut.position.copy(torso.position);
    torsoOut.scale.set(1.06, 1.04, 1.06);
    this.bodyPivot.add(torso, torsoOut);

    const skirt = o.skirt ?? null;
    if (skirt) {
      const baseCol: Record<Outfit, string> = {
        caesar: "#a3202a", student: "#3f86c4", scholar: "#efe8d8", legion: "#b0262b", egypt: "#f1ead6",
        columbus: "#244a3a", worker: "#b08856", guest_a: "#7d3f98", guest_b: "#e07b2e",
      };
      const h = skirt === "long" ? 0.62 : 0.3;
      const sg = new THREE.CylinderGeometry(0.29, skirt === "long" ? 0.42 : 0.38, h, 20, 1, true);
      const sk = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ color: baseCol[o.outfit], roughness: 0.8, side: THREE.DoubleSide }));
      sk.position.set(0, 0.74 - h / 2, 0);
      sk.castShadow = true;
      const skOut = new THREE.Mesh(sg, outlineMat);
      skOut.position.copy(sk.position); skOut.scale.set(1.05, 1.0, 1.05);
      this.bodyPivot.add(sk, skOut);
    }

    // head
    this.headPivot.position.set(0, 1.82, 0);
    const headGeo = new THREE.SphereGeometry(0.42, 28, 22);
    const head = new THREE.Mesh(headGeo, std("#fcfaf5", 0.68));
    head.scale.set(1.02, 0.96, 0.98);
    head.castShadow = true; head.receiveShadow = true;
    const headOut = new THREE.Mesh(headGeo, outlineMat);
    headOut.scale.set(1.07, 1.01, 1.03);
    this.headPivot.add(head, headOut);
    const faceCv = document.createElement("canvas");
    faceCv.width = 512; faceCv.height = 512;
    this.faceCtx = faceCv.getContext("2d")!;
    this.faceTex = new THREE.CanvasTexture(faceCv);
    this.faceTex.colorSpace = THREE.SRGBColorSpace;
    const faceGeo = new THREE.SphereGeometry(0.432, 20, 14, Math.PI * 0.16, Math.PI * 0.68, Math.PI * 0.22, Math.PI * 0.56);
    const faceMesh = new THREE.Mesh(faceGeo, new THREE.MeshBasicMaterial({ map: this.faceTex, transparent: true, depthWrite: false }));
    faceMesh.scale.set(1.02, 0.96, 0.98);
    this.headPivot.add(faceMesh);

    this.buildHat(o.hat);
    if (o.beard) {
      const bm = std(o.beard === "white" ? "#eeeeea" : "#5a3a22", 0.9);
      const beard = new THREE.Mesh(new THREE.SphereGeometry(0.3, 18, 14), bm);
      beard.scale.set(0.95, 0.85, 0.55);
      beard.position.set(0, -0.36, 0.2);
      beard.castShadow = true;
      const bOut = new THREE.Mesh(beard.geometry, outlineMat);
      bOut.scale.set(0.95 * 1.06, 0.85 * 1.06, 0.55 * 1.06);
      bOut.position.copy(beard.position);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.34, 12), bm);
      tip.rotation.x = Math.PI;
      tip.position.set(0, -0.62, 0.22);
      this.headPivot.add(beard, bOut, tip);
    }
    this.bodyPivot.add(this.headPivot);

    if (o.cape) {
      const cg = new THREE.PlaneGeometry(0.78, 1.25, 8, 12);
      cg.translate(0, -0.625, 0);
      this.capeBase = new Float32Array(cg.attributes.position.array as Float32Array);
      this.cape = new THREE.Mesh(cg, new THREE.MeshStandardMaterial({ color: o.cape, roughness: 0.75, side: THREE.DoubleSide }));
      this.cape.position.set(0, 1.36, -0.27);
      this.cape.castShadow = true;
      this.bodyPivot.add(this.cape);
    }

    const segGeo = new THREE.CylinderGeometry(0.032, 0.032, 1, 10);
    const jointGeo = new THREE.SphereGeometry(0.036, 10, 8);
    const handGeo = new THREE.SphereGeometry(0.055, 10, 8);
    const mk = (geo: THREE.BufferGeometry) => { const m = new THREE.Mesh(geo, this.limbMat); m.castShadow = true; return m; };
    // arms: [lArm1,lArm2,lElbow,lHand,rArm1,rArm2,rElbow,rHand]
    this.arms = [mk(segGeo), mk(segGeo), mk(jointGeo), mk(handGeo), mk(segGeo), mk(segGeo), mk(jointGeo), mk(handGeo)];
    // legs: [lLeg1,lLeg2,lKnee,lFoot,rLeg1,rLeg2,rKnee,rFoot]
    const footGeo = new THREE.SphereGeometry(0.07, 10, 8);
    footGeo.scale(1, 0.55, 1.6);
    this.legs = [mk(segGeo), mk(segGeo), mk(jointGeo), mk(footGeo), mk(segGeo), mk(segGeo), mk(jointGeo), mk(footGeo)];
    this.bodyPivot.add(...this.arms, this.handLAnchor, this.handRAnchor);
    this.root.add(...this.legs);
  }

  private buildHat(hat: Hat) {
    const hp = this.headPivot;
    const hairDark = std("#2a1d16", 0.6);
    if (hat === "laurel") {
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.44, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.36), std("#4a3020", 0.7));
      cap.position.set(0, 0.03, -0.03);
      hp.add(cap);
      const leaf = std("#4f9a3a", 0.5);
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2;
        if (Math.abs(Math.sin(a)) < 0.2 && Math.cos(a) > 0) continue; // gap at the front
        const l = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), leaf);
        l.scale.set(1, 0.45, 1.8);
        l.position.set(Math.sin(a) * 0.43, 0.2, Math.cos(a) * 0.43);
        l.rotation.y = a + 0.6;
        hp.add(l);
      }
    } else if (hat === "curly") {
      for (let i = 0; i < 26; i++) {
        const u = i / 26;
        const a = i * 2.39996;
        const el = 0.15 + u * 1.25;
        const r = 0.42;
        const x = Math.sin(a) * Math.sin(el) * r;
        const z = Math.cos(a) * Math.sin(el) * r;
        const y = Math.cos(el) * r;
        if (z > 0.18 && y < 0.22) continue; // keep the face clear
        const c = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), std("#3a2414", 0.7));
        c.position.set(x * 1.05, y * 1.0 + 0.04, z * 1.05 - 0.02);
        c.castShadow = true;
        hp.add(c);
      }
    } else if (hat === "scholar") {
      const hairW = std("#e9e9e4", 0.9);
      for (const sx of [-1, 1]) {
        const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), hairW);
        tuft.scale.set(0.8, 1, 1.3);
        tuft.position.set(sx * 0.38, 0.02, -0.08);
        hp.add(tuft);
      }
      const back = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10), hairW);
      back.scale.set(1.2, 0.7, 0.6);
      back.position.set(0, -0.02, -0.3);
      hp.add(back);
    } else if (hat === "helmet") {
      const steel = new THREE.MeshStandardMaterial({ color: "#aeb4bd", roughness: 0.32, metalness: 0.75 });
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.46, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), steel);
      dome.position.set(0, 0.04, -0.02);
      dome.castShadow = true;
      const brim = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.035, 8, 28), steel);
      brim.rotation.x = Math.PI / 2;
      brim.position.set(0, 0.05, -0.02);
      const neck = new THREE.Mesh(new THREE.SphereGeometry(0.47, 18, 8, Math.PI * 0.7, Math.PI * 0.6, Math.PI * 0.5, Math.PI * 0.22), steel);
      neck.position.set(0, 0.04, -0.02);
      for (const sx of [-1, 1]) {
        const ch = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.3, 0.24), steel);
        ch.position.set(sx * 0.42, -0.12, 0.08);
        ch.rotation.z = sx * 0.12;
        hp.add(ch);
      }
      const crest = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.065, 8, 18, Math.PI), std("#c8222a", 0.85));
      crest.rotation.y = Math.PI / 2;
      crest.position.set(0, 0.22, -0.02);
      hp.add(dome, brim, neck, crest);
    } else if (hat === "nemes") {
      const m = new THREE.MeshStandardMaterial({ map: nemesTex(), roughness: 0.6 });
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.455, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.42), m);
      cap.position.set(0, 0.03, -0.02);
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.03, 8, 28), std("#e1b84a", 0.4, 0.4));
      band.rotation.x = Math.PI / 2 - 0.12;
      band.position.set(0, 0.16, 0);
      for (const sx of [-1, 1]) {
        const lap = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.62, 0.06), m);
        lap.position.set(sx * 0.4, -0.28, 0.05);
        lap.rotation.z = sx * 0.08;
        hp.add(lap);
      }
      const back = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.42, 0.6, 16, 1, true, Math.PI * 0.5, Math.PI), m);
      back.position.set(0, -0.2, -0.05);
      hp.add(cap, band, back);
    } else if (hat === "columbus") {
      const hair = new THREE.Mesh(new THREE.SphereGeometry(0.45, 22, 14, Math.PI * 0.62, Math.PI * 1.76, 0, Math.PI * 0.62), std("#5a3a22", 0.7));
      hair.position.set(0, 0, -0.02);
      const capM = std("#7a1d22", 0.75);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.48, 20, 12), capM);
      cap.scale.set(1.12, 0.42, 1.12);
      cap.position.set(0.04, 0.34, -0.04);
      cap.rotation.z = -0.14;
      cap.castShadow = true;
      hp.add(hair, cap);
    } else if (hat === "scarf") {
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.455, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.4), std("#d9c9a2", 0.85));
      cap.position.set(0, 0.03, -0.02);
      const knot = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), std("#d9c9a2", 0.85));
      knot.position.set(0, 0.1, -0.44);
      hp.add(cap, knot);
    } else if (hat === "bun") {
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.445, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.42), hairDark);
      cap.position.set(0, 0.03, -0.02);
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 12), hairDark);
      bun.position.set(0, 0.42, -0.16);
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.03, 8, 24), std("#e1b84a", 0.4, 0.4));
      band.rotation.x = Math.PI / 2 - 0.25;
      band.position.set(0, 0.2, 0);
      hp.add(cap, bun, band);
    }
  }

  setFace(spec: FaceSpec) {
    const key = JSON.stringify(spec);
    if (key === this.lastFaceKey) return;
    this.lastFaceKey = key;
    drawFace(this.faceCtx, spec);
    this.faceTex.needsUpdate = true;
  }

  setCape(sway: number, t: number) {
    if (!this.cape || !this.capeBase) return;
    const pos = this.cape.geometry.attributes.position as THREE.BufferAttribute;
    const b = this.capeBase;
    for (let i = 0; i < pos.count; i++) {
      const x = b[i * 3], y = b[i * 3 + 1];
      const d = -y / 1.25; // 0 at shoulders .. 1 at hem
      const z = -Math.pow(d, 1.4) * sway * 0.9 - d * 0.12 + Math.sin(t * 6 + d * 5 + x * 3) * 0.05 * d * (0.4 + Math.abs(sway));
      pos.setXYZ(i, x * (1 + d * 0.25), y + Math.pow(d, 2) * Math.abs(sway) * 0.25, z);
    }
    pos.needsUpdate = true;
    this.cape.geometry.computeVertexNormals();
  }

  setPose(p: PoseSpec) {
    const bend = p.kneeBend ?? 0.08;
    const dropY = bend * 0.42 - (p.hop ?? 0);
    const walk = p.walk ?? 0;
    const wa = p.walkAmp ?? (walk ? 1 : 0);
    const bob = wa ? Math.abs(Math.sin(walk)) * 0.05 * wa : 0;
    this.bodyPivot.position.set(0, -dropY + bob, 0);
    this.bodyPivot.rotation.set(p.leanX ?? 0, p.turnY ?? 0, p.leanZ ?? 0);
    this.headPivot.rotation.set(p.headPitch ?? 0, p.headYaw ?? 0, p.headRoll ?? 0);

    const sh = [new THREE.Vector3(-0.27, 1.24, 0), new THREE.Vector3(0.27, 1.24, 0)];
    const el = [new THREE.Vector3(...p.lElbow), new THREE.Vector3(...p.rElbow)];
    const ha = [new THREE.Vector3(...p.lHand), new THREE.Vector3(...p.rHand)];
    const anchors = [this.handLAnchor, this.handRAnchor];
    for (let s = 0; s < 2; s++) {
      const [a1, a2, ej, hj] = this.arms.slice(s * 4, s * 4 + 4);
      orientSeg(a1, sh[s], el[s]);
      orientSeg(a2, el[s], ha[s]);
      ej.position.copy(el[s]);
      hj.position.copy(ha[s]);
      anchors[s].position.copy(ha[s]);
    }
    const hipY = 0.68 - dropY + bob;
    for (let s = 0; s < 2; s++) {
      const side = s === 0 ? -1 : 1;
      const [l1, l2, kj, ft] = this.legs.slice(s * 4, s * 4 + 4);
      const ph = walk + (s === 0 ? 0 : Math.PI);
      const stride = Math.sin(ph) * 0.26 * wa;
      const lift = Math.max(0, Math.cos(ph)) * 0.12 * wa;
      const hip = new THREE.Vector3(side * 0.14, hipY, 0);
      const foot = new THREE.Vector3(side * 0.2, lift, stride);
      const knee = new THREE.Vector3(side * 0.18, (hipY + lift) * 0.5, stride * 0.5 + 0.1 + bend * 0.45 + lift * 0.6);
      orientSeg(l1, hip, knee);
      orientSeg(l2, knee, foot);
      kj.position.copy(knee);
      ft.position.set(foot.x, foot.y + 0.03, foot.z + 0.05);
    }
  }
}
