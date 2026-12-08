// "What If the Library of Alexandria Never Burned?" — v2 Studio Animated Short (2299 frames @ 30 fps)
// Upgraded with dynamic 2048px sunlit shadow tracking, warm-vs-cool contrast, and rich PBR worlds.
import React, { useMemo } from "react";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { TOTAL, shotAt, cueAt, Mode, SetId } from "./story";
import { paintSky, SkySpec, glide, lerp, lerp3, clamp01, V3 } from "./kit";
import { buildCity, buildHall, buildWorkshop } from "./setsA";
import { buildRoad, buildEgypt, buildOcean, buildBeach, buildSpace } from "./setsB";
import type { SetBuild } from "./common";

export const ALEXANDRIA_FRAMES = TOTAL;

type LightPreset = {
  sky: SkySpec;
  amb: [string, number];
  hemi: [string, string, number];
  dir: [string, number, V3];
  envI: number;
  fog: [string, number, number] | null;
};

const MODES: Record<Mode, LightPreset> = {
  day: {
    sky: {
      stops: [[0, "#1c66b8"], [0.28, "#56a4e4"], [0.5, "#cde6f7"]],
      ground: "#6c8294",
      sun: { az: 0.9, el: 0.65, r: 34, color: "#fff7dd", glow: "rgba(255,235,175,0.65)" },
      clouds: { n: 26, color: "rgba(255,252,245,A)", alpha: 0.55, seed: 11 },
    },
    amb: ["#9ec0e6", 0.22], hemi: ["#7ab6eb", "#a88b5e", 0.34], dir: ["#fff2d2", 3.1, [28, 34, 22]], envI: 0.48, fog: ["#b9d6eb", 55, 220],
  },
  dusk: {
    sky: {
      stops: [[0, "#1b284d"], [0.26, "#5b4876"], [0.44, "#d97852"], [0.5, "#f5b878"]],
      ground: "#3b2c36",
      sun: { az: 4.1, el: 0.14, r: 42, color: "#ffd899", glow: "rgba(255,140,70,0.72)" },
      clouds: { n: 22, color: "rgba(255,190,140,A)", alpha: 0.42, seed: 22 },
    },
    amb: ["#60547a", 0.22], hemi: ["#806284", "#442c24", 0.3], dir: ["#ffa85c", 2.9, [-32, 16, -20]], envI: 0.42, fog: ["#6e586c", 42, 195],
  },
  fire: {
    sky: {
      stops: [[0, "#191318"], [0.28, "#4c221a"], [0.46, "#a6401c"], [0.5, "#d86e28"]],
      ground: "#241612",
      clouds: { n: 28, color: "rgba(60,40,36,A)", alpha: 0.6, seed: 33 },
    },
    amb: ["#663828", 0.24], hemi: ["#8a4424", "#281610", 0.3], dir: ["#ff8c3a", 2.6, [24, 18, 14]], envI: 0.36, fog: ["#542c1e", 26, 145],
  },
  sunrise: {
    sky: {
      stops: [[0, "#245494"], [0.28, "#7ba3cc"], [0.45, "#f5be7a"], [0.5, "#ffe4a8"]],
      ground: "#8c7258",
      sun: { az: 1.2, el: 0.22, r: 40, color: "#fff1c2", glow: "rgba(255,210,120,0.75)" },
      clouds: { n: 24, color: "rgba(255,235,205,A)", alpha: 0.52, seed: 44 },
    },
    amb: ["#bfa892", 0.24], hemi: ["#f0c286", "#745e44", 0.36], dir: ["#ffd894", 3.2, [34, 20, 18]], envI: 0.5, fog: ["#dfc29d", 55, 220],
  },
  launch: {
    sky: {
      stops: [[0, "#0f2247"], [0.28, "#2d5d9c"], [0.46, "#e8985a"], [0.5, "#ffd08a"]],
      ground: "#4c4238",
      sun: { az: 2.3, el: 0.18, r: 36, color: "#ffe7b0", glow: "rgba(255,180,95,0.7)" },
      clouds: { n: 18, color: "rgba(255,220,180,A)", alpha: 0.45, seed: 55 },
    },
    amb: ["#7c8ba8", 0.24], hemi: ["#6c94c8", "#624a38", 0.32], dir: ["#ffd088", 3.1, [26, 22, 26]], envI: 0.48, fog: ["#949cb0", 55, 235],
  },
  hall: {
    sky: { stops: [[0, "#f5ecd8"], [0.5, "#d8c49e"]], ground: "#8c7a62" },
    amb: ["#d6c4a4", 0.32], hemi: ["#fff0d0", "#68563e", 0.4], dir: ["#ffecc2", 2.8, [14, 26, 14]], envI: 0.44, fog: ["#e2d4b8", 28, 95],
  },
  hall_fire: {
    sky: { stops: [[0, "#381c14"], [0.5, "#6b2e18"]], ground: "#22120e" },
    amb: ["#6e3624", 0.24], hemi: ["#b45424", "#24120c", 0.28], dir: ["#ff8a38", 2.2, [10, 16, 12]], envI: 0.32, fog: ["#3e2218", 16, 68],
  },
  workshop: {
    sky: {
      stops: [[0, "#3b82c4"], [0.35, "#8ec2ea"], [0.5, "#e6f0f7"]],
      ground: "#a69278",
      sun: { az: 1.5, el: 0.6, r: 32, color: "#fff8de", glow: "rgba(255,240,190,0.6)" },
    },
    amb: ["#cbbda8", 0.26], hemi: ["#bfd6eb", "#7e6548", 0.36], dir: ["#ffeac4", 3.0, [16, 24, 18]], envI: 0.48, fog: null,
  },
  road: {
    sky: {
      stops: [[0, "#236fc2"], [0.3, "#6cb2eb"], [0.5, "#d6eaf8"]],
      ground: "#8c8462",
      sun: { az: 1.1, el: 0.58, r: 34, color: "#fff6d8", glow: "rgba(255,235,175,0.65)" },
      clouds: { n: 24, color: "rgba(255,253,248,A)", alpha: 0.55, seed: 66 },
    },
    amb: ["#a4c2e0", 0.22], hemi: ["#80b8ec", "#82744a", 0.34], dir: ["#ffefc8", 3.2, [26, 30, 20]], envI: 0.48, fog: ["#c4dcf0", 52, 215],
  },
  desert: {
    sky: {
      stops: [[0, "#2b6eb2"], [0.32, "#87b5d8"], [0.47, "#ebd0a0"], [0.5, "#f2dfb8"]],
      ground: "#b89660",
      sun: { az: 0.8, el: 0.48, r: 38, color: "#fff4cc", glow: "rgba(255,220,145,0.7)" },
      clouds: { n: 16, color: "rgba(255,246,225,A)", alpha: 0.4, seed: 77 },
    },
    amb: ["#cdb892", 0.22], hemi: ["#aec6de", "#ad884e", 0.36], dir: ["#ffe6b4", 3.4, [30, 28, 22]], envI: 0.48, fog: ["#e2cca2", 60, 240],
  },
  ocean: {
    sky: {
      stops: [[0, "#195ca8"], [0.28, "#56a0e0"], [0.5, "#cae4f5"]],
      ground: "#154a78",
      sun: { az: 0.7, el: 0.52, r: 36, color: "#fff7dc", glow: "rgba(255,235,180,0.65)" },
      clouds: { n: 28, color: "rgba(255,253,248,A)", alpha: 0.58, seed: 88 },
    },
    amb: ["#8cb4dc", 0.24], hemi: ["#7ab6ec", "#164a70", 0.36], dir: ["#fff0ce", 3.2, [26, 32, 20]], envI: 0.52, fog: ["#a9d0ec", 65, 250],
  },
  beach: {
    sky: {
      stops: [[0, "#1f68ba"], [0.3, "#64aee8"], [0.5, "#d8edf9"]],
      ground: "#b8a27a",
      sun: { az: 1.4, el: 0.55, r: 34, color: "#fff6d8", glow: "rgba(255,235,175,0.65)" },
      clouds: { n: 22, color: "rgba(255,253,248,A)", alpha: 0.52, seed: 99 },
    },
    amb: ["#a2c2e0", 0.22], hemi: ["#80b8ec", "#9e845c", 0.34], dir: ["#ffefc8", 3.2, [24, 30, 24]], envI: 0.48, fog: ["#bddcf0", 52, 215],
  },
  space: {
    sky: { stops: [[0, "#03050d"], [0.5, "#070c1a"]], ground: "#03050d", stars: 1500, milkyWay: true },
    amb: ["#2a3856", 0.14], hemi: ["#48628c", "#0e1524", 0.16], dir: ["#fff6e4", 3.4, [42, 22, 30]], envI: 0.25, fog: null,
  },
};

const SceneInner: React.FC<{ frame: number }> = ({ frame }) => {
  const { scene, camera } = useThree();
  const cam = camera as THREE.PerspectiveCamera;

  const { sets, skies, sun } = useMemo(() => {
    const sets: Record<SetId, SetBuild> = {
      city: buildCity(),
      hall: buildHall(),
      workshop: buildWorkshop(),
      road: buildRoad(),
      egypt: buildEgypt(),
      ocean: buildOcean(),
      beach: buildBeach(),
      space: buildSpace(),
    };
    const skies = Object.fromEntries(
      (Object.keys(MODES) as Mode[]).map((m) => [m, paintSky(MODES[m].sky)]),
    ) as unknown as Record<Mode, THREE.Texture>;

    // Dynamic target-following 2048px directional sunlight for crisp character & prop shadows on EVERY shot!
    const sun = new THREE.DirectionalLight("#fff2d2", 3.0);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 140;
    sun.shadow.camera.left = -22;
    sun.shadow.camera.right = 22;
    sun.shadow.camera.top = 22;
    sun.shadow.camera.bottom = -22;
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.03;

    return { sets, skies, sun };
  }, []);

  const shot = shotAt(frame);
  const lf = frame - shot.a;
  const u = clamp01(lf / Math.max(1, shot.b - shot.a));
  const preset = MODES[shot.mode];

  (Object.keys(sets) as SetId[]).forEach((k) => {
    sets[k].group.visible = k === shot.set;
  });
  sets[shot.set].update({ f: frame, shot, u, lf });

  const skyTex = skies[shot.mode];
  if (scene.background !== skyTex) {
    scene.background = skyTex;
    scene.environment = skyTex;
  }
  scene.environmentIntensity = preset.envI;

  const custom = sets[shot.set].camFn?.({ f: frame, shot, u, lf });
  let pos: V3, look: V3, fov: number;
  if (custom) {
    pos = custom.pos; look = custom.look; fov = custom.fov;
  } else if (shot.cam) {
    const g = glide(u);
    pos = lerp3(shot.cam.p0, shot.cam.p1, g);
    look = lerp3(shot.cam.l0, shot.cam.l1 ?? shot.cam.l0, g);
    fov = lerp(shot.cam.fov0 ?? 46, shot.cam.fov1 ?? shot.cam.fov0 ?? 46, g);
  } else {
    pos = [0, 2, 6]; look = [0, 1.5, 0]; fov = 46;
  }

  let sx = 0, sy = 0;
  if (shot.shake) {
    for (const [sf, dur, amp] of shot.shake) {
      if (frame >= sf && frame < sf + dur) {
        const d = 1 - (frame - sf) / dur;
        sx += Math.sin((frame - sf) * 2.9) * amp * d;
        sy += Math.cos((frame - sf) * 3.7) * amp * d * 0.6;
      }
    }
  }
  cam.position.set(pos[0] + sx, pos[1] + sy, pos[2]);
  cam.fov = fov;
  cam.lookAt(look[0], look[1], look[2]);
  cam.updateProjectionMatrix();

  // Center dynamic directional sun shadow frustum directly on the active subject!
  const focusX = (pos[0] + look[0] * 2) / 3;
  const focusZ = (pos[2] + look[2] * 2) / 3;
  sun.color.set(preset.dir[0]);
  sun.intensity = preset.dir[1];
  sun.target.position.set(focusX, 0, focusZ);
  sun.position.set(focusX + preset.dir[2][0], preset.dir[2][1], focusZ + preset.dir[2][2]);
  sun.target.updateMatrixWorld();

  return (
    <>
      <ambientLight color={preset.amb[0]} intensity={preset.amb[1]} />
      <hemisphereLight args={[preset.hemi[0], preset.hemi[1], preset.hemi[2]]} />
      <primitive object={sun} />
      <primitive object={sun.target} />
      {preset.fog && <fog attach="fog" args={preset.fog} />}
      {(Object.keys(sets) as SetId[]).map((k) => (
        <primitive key={k} object={sets[k].group} />
      ))}
    </>
  );
};

export const LibraryAlexandriaShort: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const shot = shotAt(frame);
  const activeCue = cueAt(frame);
  const popScale = activeCue ? lerp(1.13, 1.0, clamp01((frame - activeCue.a) / 4)) : 1;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0c1220" }}>
      <AbsoluteFill
        style={{
          filter: shot.past ? "sepia(0.28) saturate(0.86) contrast(1.04)" : "none",
        }}
      >
        <ThreeCanvas
          width={width}
          height={height}
          shadows="percentage"
          gl={{
            antialias: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.06,
          }}
          camera={{ fov: 48, near: 0.1, far: 450, position: [4, 2, -6] }}
        >
          <SceneInner frame={frame} />
        </ThreeCanvas>
      </AbsoluteFill>

      {activeCue && (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: "68%",
            display: "flex",
            justifyContent: "center",
            pointerEvents: "none",
          }}
        >
          <span
            style={{
              fontFamily: "'Arial Black', 'Montserrat', system-ui, sans-serif",
              fontWeight: 900,
              fontSize: Math.round(height * 0.044),
              color: "#ffffff",
              letterSpacing: "-0.01em",
              WebkitTextStroke: `${Math.round(height * 0.0088)}px #0b0b0f`,
              paintOrder: "stroke fill",
              textShadow: "0 8px 22px rgba(0,0,0,0.68)",
              transform: `scale(${popScale})`,
              transformOrigin: "center center",
              whiteSpace: "nowrap",
            }}
          >
            {activeCue.text}
          </span>
        </div>
      )}
    </AbsoluteFill>
  );
};
