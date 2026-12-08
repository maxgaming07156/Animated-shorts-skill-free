// Reusable v2 Studio 3D Hybrid Character Rig (inspired by @RicksClips3000):
// - True 3D shaded white sphere head + subtle dark inverted-hull character outline
// - Curved front face decal with 6 discrete syllable lip-sync visemes + brows + comic FX (💢 anger vein, sweat drop)
// - True 3D capsule torso with painted outfit texture + 3D sculpted headgear (general hat, topknot, etc.)
// - Articulated 2-segment 3D stick arms & legs (bent knees, pointing, raising arms, holding 3D props)
import * as THREE from "three";

export type Viseme = "closed" | "teeth_grid" | "open_d" | "narrow_open" | "shout_o" | "snarl" | "nervous";
export type EyeStyle = "angry" | "shock" | "nervous" | "smug" | "squint";

export type FaceSpec = {
  viseme: Viseme;
  eyes: EyeStyle;
  blink?: number;
  angerVein?: boolean;
  sweatDrop?: boolean;
  goatee?: boolean;
};

export type PoseSpec = {
  leanX?: number;      // forward/back torso lean (rad)
  leanZ?: number;      // side torso tilt (rad)
  headYaw?: number;    // head turn Y (rad)
  headPitch?: number;  // head nod X (rad)
  lElbow: [number, number, number];
  lHand: [number, number, number];
  rElbow: [number, number, number];
  rHand: [number, number, number];
  kneeBend?: number;   // 0..0.35 crouch/stance bend
};

const makeOutfitTex = (kind: "boss_robe" | "sub_tunic") => {
  const cv = document.createElement("canvas");
  cv.width = 512; cv.height = 512;
  const g = cv.getContext("2d")!;
  if (kind === "boss_robe") {
    // Rich plum-crimson general kimono with cream crossed lapel, red obi sash & gold trim
    g.fillStyle = "#6e2246";
    g.fillRect(0, 0, 512, 512);
    // Subtle fabric fold shading
    const grad = g.createLinearGradient(0, 0, 512, 0);
    grad.addColorStop(0, "rgba(0,0,0,0.22)");
    grad.addColorStop(0.5, "rgba(255,220,180,0.08)");
    grad.addColorStop(1, "rgba(0,0,0,0.22)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 512);
    // Cream V-lapel centered around u = 0.25 (front +Z of Three.js Cylinder/Capsule!)
    // On Three.js CapsuleGeometry/CylinderGeometry: u=0.5 is +Z? Let's paint centered at u=0.25 AND check:
    // Actually in Three.js Cylinder/Capsule: theta=0 -> +Z! Wait: x = r*sin(theta), z = r*cos(theta), so u=0/1 is +Z (or u=0.5 is -Z)!
    // Wait: let's rotate torso mesh by rotation.y = -Math.PI/2 or paint centered at x=256 and rotate torso so x=256 faces +Z!
    // In CylinderGeometry: u = theta / (2*PI); theta = PI (u=0.5, x=256) has z = -r; rotating torso.rotation.y = Math.PI puts u=0.5 (x=256) squarely on +Z!
    const cx = 256;
    g.fillStyle = "#f2dfb8";
    g.beginPath();
    g.moveTo(cx - 65, 80); g.lineTo(cx + 65, 80); g.lineTo(cx + 22, 310); g.lineTo(cx - 22, 310);
    g.closePath();
    g.fill();
    g.strokeStyle = "#1a171c";
    g.lineWidth = 6;
    g.stroke();
    // Gold vertical trim stripes
    g.fillStyle = "#e3b242";
    g.fillRect(cx - 72, 85, 10, 380);
    g.fillRect(cx + 62, 85, 10, 380);
    // Red obi waist sash + knotted bow
    g.fillStyle = "#c92a2a";
    g.fillRect(0, 290, 512, 58);
    g.strokeStyle = "#1a171c";
    g.lineWidth = 5;
    g.strokeRect(0, 290, 512, 58);
    g.fillStyle = "#e3b242";
    g.fillRect(0, 314, 512, 10);
    // Sash bow on front-left
    g.fillStyle = "#d93636";
    g.beginPath();
    g.arc(cx - 34, 319, 20, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  } else {
    // Muted teal striped subordinate tunic with dark brown belt
    g.fillStyle = "#4c9684";
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = "#2b5e52";
    g.lineWidth = 8;
    for (let x = 16; x < 512; x += 28) {
      g.beginPath(); g.moveTo(x, 60); g.lineTo(x, 460); g.stroke();
    }
    const cx = 256;
    g.fillStyle = "#d9e6de";
    g.beginPath();
    g.moveTo(cx - 48, 80); g.lineTo(cx + 48, 80); g.lineTo(cx, 240);
    g.closePath();
    g.fill();
    g.strokeStyle = "#181a1f"; g.lineWidth = 5; g.stroke();
    g.fillStyle = "#3a312c";
    g.fillRect(0, 295, 512, 46);
    g.strokeRect(0, 295, 512, 46);
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

const drawFace = (g: CanvasRenderingContext2D, spec: FaceSpec) => {
  g.clearRect(0, 0, 512, 512);
  g.lineCap = "round";
  g.lineJoin = "round";
  const ink = "#15141a";

  // Eyes (centered around y = 225, x = 196 & 316)
  const bl = spec.blink ?? 0;
  for (const [idx, ex] of [[0, 196], [1, 316]] as const) {
    const side = idx === 0 ? -1 : 1;
    if (bl > 0.5 || spec.eyes === "squint") {
      g.strokeStyle = ink;
      g.lineWidth = 14;
      g.beginPath();
      if (spec.eyes === "squint") {
        g.moveTo(ex - 26, 212); g.lineTo(ex + side * -18 + 20, 226); g.lineTo(ex - 26, 240);
      } else {
        g.moveTo(ex - 24, 226); g.lineTo(ex + 24, 226);
      }
      g.stroke();
    } else if (spec.eyes === "shock" || spec.eyes === "nervous") {
      // Wide ringed O-eyes
      g.fillStyle = "#ffffff";
      g.strokeStyle = ink;
      g.lineWidth = 10;
      g.beginPath(); g.arc(ex, 224, 30, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = ink;
      g.beginPath(); g.arc(ex + (spec.eyes === "nervous" ? 8 : 0), 224, 10, 0, Math.PI * 2); g.fill();
    } else {
      // Crisp bold dark pupil dot eyes
      g.fillStyle = ink;
      g.beginPath(); g.ellipse(ex, 228, 15, 20, 0, 0, Math.PI * 2); g.fill();
    }

    // Expressive eyebrows
    g.strokeStyle = ink;
    g.lineWidth = 16;
    g.beginPath();
    if (spec.eyes === "angry") {
      g.moveTo(ex - 36, 178 + (side < 0 ? -14 : 18));
      g.lineTo(ex + 36, 178 + (side < 0 ? 18 : -14));
    } else if (spec.eyes === "nervous") {
      g.moveTo(ex - 30, 175 + (side < 0 ? 12 : -10));
      g.lineTo(ex + 30, 175 + (side < 0 ? -10 : 12));
    } else if (spec.eyes === "shock") {
      g.moveTo(ex - 28, 168); g.quadraticCurveTo(ex, 148, ex + 28, 168);
    } else {
      g.moveTo(ex - 30, 184); g.lineTo(ex + 30, 184);
    }
    g.stroke();
  }

  // Discrete 6-Viseme Mouth Shapes (centered at x = 256, y = 328)
  g.strokeStyle = ink;
  g.lineWidth = 11;
  if (spec.viseme === "closed") {
    g.beginPath(); g.moveTo(222, 330); g.quadraticCurveTo(256, 316, 290, 330); g.stroke();
  } else if (spec.viseme === "snarl") {
    g.fillStyle = "#ffffff";
    g.beginPath();
    g.moveTo(206, 344); g.quadraticCurveTo(256, 304, 306, 344); g.quadraticCurveTo(256, 332, 206, 344);
    g.closePath(); g.fill(); g.stroke();
  } else if (spec.viseme === "teeth_grid") {
    g.fillStyle = "#ffffff";
    g.beginPath(); g.roundRect(198, 298, 116, 56, 24); g.fill(); g.stroke();
    g.lineWidth = 6;
    g.beginPath(); g.moveTo(202, 326); g.lineTo(310, 326); g.stroke();
    for (const tx of [228, 256, 284]) {
      g.beginPath(); g.moveTo(tx, 300); g.lineTo(tx, 352); g.stroke();
    }
  } else if (spec.viseme === "open_d") {
    g.fillStyle = "#3a1218";
    g.beginPath(); g.roundRect(202, 298, 108, 66, 26); g.fill(); g.stroke();
    // Upper teeth row
    g.fillStyle = "#ffffff";
    g.fillRect(212, 302, 88, 18);
    // Tongue
    g.fillStyle = "#d95b6a";
    g.beginPath(); g.ellipse(256, 352, 30, 12, 0, 0, Math.PI * 2); g.fill();
  } else if (spec.viseme === "narrow_open") {
    g.fillStyle = "#3a1218";
    g.beginPath(); g.ellipse(256, 326, 42, 22, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = "#ffffff";
    g.fillRect(224, 308, 64, 12);
  } else if (spec.viseme === "shout_o") {
    g.fillStyle = "#3a1218";
    g.beginPath(); g.ellipse(256, 334, 42, 54, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = "#ffffff";
    g.fillRect(226, 288, 60, 16);
    g.fillStyle = "#d95b6a";
    g.beginPath(); g.ellipse(256, 372, 26, 13, 0, 0, Math.PI * 2); g.fill();
  } else if (spec.viseme === "nervous") {
    g.beginPath();
    g.moveTo(212, 332);
    g.quadraticCurveTo(226, 320, 240, 332);
    g.quadraticCurveTo(256, 344, 272, 332);
    g.quadraticCurveTo(286, 320, 300, 332);
    g.stroke();
  }

  // Optional goatee beard
  if (spec.goatee) {
    g.fillStyle = "#1b1920";
    g.beginPath();
    g.moveTo(234, 392); g.lineTo(278, 392); g.lineTo(256, 434);
    g.closePath();
    g.fill();
  }

  // 2D Comic Overlay: Red Anime Anger Vein (💢) on upper-left temple!
  if (spec.angerVein) {
    const ax = 120, ay = 136;
    g.strokeStyle = "#e62e2e";
    g.lineWidth = 12;
    for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      g.beginPath();
      g.moveTo(ax + dx * 28, ay + dy * 8);
      g.quadraticCurveTo(ax + dx * 10, ay + dy * 10, ax + dx * 8, ay + dy * 28);
      g.stroke();
    }
  }

  // 2D Comic Overlay: Blue Sweat Drop on upper-right temple!
  if (spec.sweatDrop) {
    const sx = 394, sy = 154;
    g.fillStyle = "#5bc5ff";
    g.strokeStyle = ink;
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(sx, sy - 38);
    g.bezierCurveTo(sx + 28, sy, sx + 26, sy + 32, sx, sy + 32);
    g.bezierCurveTo(sx - 26, sy + 32, sx - 28, sy, sx, sy - 38);
    g.closePath();
    g.fill(); g.stroke();
    g.fillStyle = "#ffffff";
    g.beginPath(); g.ellipse(sx - 6, sy + 8, 5, 10, -0.3, 0, Math.PI * 2); g.fill();
  }
};

const orientSeg = (mesh: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3) => {
  const len = Math.max(0.01, a.distanceTo(b));
  mesh.scale.set(1, len, 1);
  mesh.position.copy(a).add(b).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
};

export class HybridActor {
  root = new THREE.Group();
  bodyPivot = new THREE.Group();
  headPivot = new THREE.Group();
  handLAnchor = new THREE.Group();
  handRAnchor = new THREE.Group();

  private faceCv: HTMLCanvasElement;
  private faceCtx: CanvasRenderingContext2D;
  private faceTex: THREE.CanvasTexture;
  private lastFaceKey = "";

  // Articulated 2-segment stick limbs
  private limbMat = new THREE.MeshStandardMaterial({ color: "#141418", roughness: 0.8 });
  private lArm1: THREE.Mesh; private lArm2: THREE.Mesh; private lElbowJ: THREE.Mesh; private lHandJ: THREE.Mesh;
  private rArm1: THREE.Mesh; private rArm2: THREE.Mesh; private rElbowJ: THREE.Mesh; private rHandJ: THREE.Mesh;
  private lLeg1: THREE.Mesh; private lLeg2: THREE.Mesh; private lKneeJ: THREE.Mesh;
  private rLeg1: THREE.Mesh; private rLeg2: THREE.Mesh; private rKneeJ: THREE.Mesh;

  constructor(outfit: "boss_robe" | "sub_tunic", hat: "general_hat" | "topknot") {
    this.root.add(this.bodyPivot);

    const outlineMat = new THREE.MeshBasicMaterial({ color: "#15141a", side: THREE.BackSide });

    // 1. 3D Capsule Torso (hips y=0.68 -> shoulders y=1.32)
    const torsoGeo = new THREE.CapsuleGeometry(0.28, 0.44, 12, 24);
    const torsoMat = new THREE.MeshStandardMaterial({ map: makeOutfitTex(outfit), roughness: 0.72, metalness: 0.04 });
    const torso = new THREE.Mesh(torsoGeo, torsoMat);
    torso.position.set(0, 1.0, 0);
    torso.rotation.y = Math.PI; // puts canvas x=256 (front lapel) squarely facing +Z!
    torso.castShadow = true;
    torso.receiveShadow = true;
    const torsoOut = new THREE.Mesh(torsoGeo, outlineMat);
    torsoOut.position.copy(torso.position);
    torsoOut.scale.set(1.06, 1.04, 1.06);
    this.bodyPivot.add(torso, torsoOut);

    // 2. 3D White Sphere Head + Subtle Dark Rim Outline + Curved Swappable 2D Face Decal
    this.headPivot.position.set(0, 1.82, 0);
    const headGeo = new THREE.SphereGeometry(0.42, 28, 22);
    const headMat = new THREE.MeshStandardMaterial({ color: "#fcfaf5", roughness: 0.68, metalness: 0.02 });
    const head = new THREE.Mesh(headGeo, headMat);
    head.scale.set(1.02, 0.96, 0.98);
    head.castShadow = true;
    head.receiveShadow = true;
    const headOut = new THREE.Mesh(headGeo, outlineMat);
    headOut.scale.set(1.07, 1.01, 1.03);
    this.headPivot.add(head, headOut);

    // Swappable 2D Canvas face decal curved cleanly across +Z front of 3D head
    this.faceCv = document.createElement("canvas");
    this.faceCv.width = 512; this.faceCv.height = 512;
    this.faceCtx = this.faceCv.getContext("2d")!;
    this.faceTex = new THREE.CanvasTexture(this.faceCv);
    this.faceTex.colorSpace = THREE.SRGBColorSpace;
    const faceGeo = new THREE.SphereGeometry(0.432, 20, 14, Math.PI * 0.16, Math.PI * 0.68, Math.PI * 0.22, Math.PI * 0.56);
    const faceMesh = new THREE.Mesh(
      faceGeo,
      new THREE.MeshBasicMaterial({ map: this.faceTex, transparent: true, depthWrite: false }),
    );
    faceMesh.scale.set(1.02, 0.96, 0.98);
    this.headPivot.add(faceMesh);

    // 3. 3D Sculpted Headgear
    if (hat === "general_hat") {
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.74, 0.06, 28), new THREE.MeshStandardMaterial({ color: "#2c313b", roughness: 0.55, metalness: 0.25 }));
      brim.position.set(0, 0.34, 0);
      brim.castShadow = true;
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.38, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.52), new THREE.MeshStandardMaterial({ color: "#c93131", roughness: 0.6 }));
      dome.position.set(0, 0.35, 0);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), new THREE.MeshStandardMaterial({ color: "#e5b842", roughness: 0.35, metalness: 0.6 }));
      knob.position.set(0, 0.73, 0);
      const feather = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.38, 8), new THREE.MeshStandardMaterial({ color: "#3aa66b", roughness: 0.6 }));
      feather.position.set(-0.08, 0.92, 0);
      feather.rotation.z = 0.22;
      this.headPivot.add(brim, dome, knob, feather);
    } else {
      const hairMat = new THREE.MeshStandardMaterial({ color: "#1c1d24", roughness: 0.55 });
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.44, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.44), hairMat);
      cap.position.set(0, 0.04, -0.02);
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), hairMat);
      bun.position.set(0, 0.48, -0.08);
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.38, 8), new THREE.MeshStandardMaterial({ color: "#e5b842", metalness: 0.7, roughness: 0.3 }));
      pin.rotation.z = Math.PI / 2;
      pin.position.set(0, 0.48, -0.08);
      this.headPivot.add(cap, bun, pin);
    }
    this.bodyPivot.add(this.headPivot);

    // 4. Articulated 3D Stick Limbs (unit height cylinders oriented dynamically per frame!)
    const segGeo = new THREE.CylinderGeometry(0.032, 0.032, 1, 10);
    const jointGeo = new THREE.SphereGeometry(0.036, 10, 8);
    const handGeo = new THREE.SphereGeometry(0.055, 10, 8);
    const mkSeg = () => { const m = new THREE.Mesh(segGeo, this.limbMat); m.castShadow = true; return m; };
    const mkJ = (geo = jointGeo) => new THREE.Mesh(geo, this.limbMat);

    this.lArm1 = mkSeg(); this.lArm2 = mkSeg(); this.lElbowJ = mkJ(); this.lHandJ = mkJ(handGeo);
    this.rArm1 = mkSeg(); this.rArm2 = mkSeg(); this.rElbowJ = mkJ(); this.rHandJ = mkJ(handGeo);
    this.lLeg1 = mkSeg(); this.lLeg2 = mkSeg(); this.lKneeJ = mkJ();
    this.rLeg1 = mkSeg(); this.rLeg2 = mkSeg(); this.rKneeJ = mkJ();

    this.bodyPivot.add(this.lArm1, this.lArm2, this.lElbowJ, this.lHandJ, this.rArm1, this.rArm2, this.rElbowJ, this.rHandJ);
    this.bodyPivot.add(this.handLAnchor, this.handRAnchor);
    this.root.add(this.lLeg1, this.lLeg2, this.lKneeJ, this.rLeg1, this.rLeg2, this.rKneeJ);
  }

  setFace(spec: FaceSpec) {
    const key = `${spec.viseme}|${spec.eyes}|${spec.blink ? 1 : 0}|${spec.angerVein ? 1 : 0}|${spec.sweatDrop ? 1 : 0}|${spec.goatee ? 1 : 0}`;
    if (key === this.lastFaceKey) return;
    this.lastFaceKey = key;
    drawFace(this.faceCtx, spec);
    this.faceTex.needsUpdate = true;
  }

  setPose(p: PoseSpec) {
    const bend = p.kneeBend ?? 0.08;
    const dropY = bend * 0.42;
    this.bodyPivot.position.set(0, -dropY, 0);
    this.bodyPivot.rotation.set(p.leanX ?? 0, 0, p.leanZ ?? 0);
    this.headPivot.rotation.set(p.headPitch ?? 0, p.headYaw ?? 0, 0);

    // Arms (in bodyPivot local coords)
    const lSh = new THREE.Vector3(-0.27, 1.24, 0);
    const lEl = new THREE.Vector3(...p.lElbow);
    const lHa = new THREE.Vector3(...p.lHand);
    orientSeg(this.lArm1, lSh, lEl);
    orientSeg(this.lArm2, lEl, lHa);
    this.lElbowJ.position.copy(lEl);
    this.lHandJ.position.copy(lHa);
    this.handLAnchor.position.copy(lHa);

    const rSh = new THREE.Vector3(0.27, 1.24, 0);
    const rEl = new THREE.Vector3(...p.rElbow);
    const rHa = new THREE.Vector3(...p.rHand);
    orientSeg(this.rArm1, rSh, rEl);
    orientSeg(this.rArm2, rEl, rHa);
    this.rElbowJ.position.copy(rEl);
    this.rHandJ.position.copy(rHa);
    this.handRAnchor.position.copy(rHa);

    // Legs (planted cleanly at y = 0 in root space with natural knee bend!)
    for (const [side, leg1, leg2, kneeJ] of [
      [-1, this.lLeg1, this.lLeg2, this.lKneeJ],
      [1, this.rLeg1, this.rLeg2, this.rKneeJ],
    ] as const) {
      const hip = new THREE.Vector3(side * 0.14, 0.68 - dropY, 0);
      const foot = new THREE.Vector3(side * 0.22, 0.0, 0);
      const knee = new THREE.Vector3(side * 0.19, 0.34 - dropY * 0.5, 0.12 + bend * 0.45);
      orientSeg(leg1, hip, knee);
      orientSeg(leg2, knee, foot);
      kneeJ.position.copy(knee);
    }
  }
}
