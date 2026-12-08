# Animated Shorts Studio — v2.1 Detail, Richness & Shadow Playbook

This playbook defines the default production bar for all new vertical animated shorts, combining the `@RicksClips3000` 3D-hybrid character & fast-cut benchmark with high-detail PBR worlds and dynamic `2048×2048` sunlit shadows (proven on *"What If the Library of Alexandria Never Burned?"*).

## 1. Character Rig Standard (`templates/v2-hybrid-pbr/actor.ts`)
- **True 3D Hybrid Rig (not flat 2D billboards):**
  - Shaded 3D white sphere head with thin dark inverted-hull outline (`MeshBasicMaterial({ side: BackSide })`).
  - Curved front 2D Canvas face decal with **6+ discrete syllable lip-sync visemes** (`closed`, `teeth_grid`, `open_d`, `narrow_open`, `shout_o`, `snarl`, `nervous`, `smile`, `frown`) synced to `words.json`, plus 2D comic overlays (`angerVein`, `sweatDrop`, `zzz`, `sparkle`).
  - 3D capsule torso with painted era-specific outfit UV texture, optional 3D skirt & waving cloth cape, sculpted 3D headgear/hair/beards, and articulated 2-segment 3D stick arms & legs with walk cycles and `alive()` subtle breathing motion.
- **Grounded Feet:** Parent actors directly to moving vehicles, ships, or decks (`vehicle.add(actor.root)`) so feet never float over water or ground.

## 2. High-Detail PBR World & Dynamic Shadows (`kit.ts`, `common.ts`, `LibraryAlexandria.tsx`)
- **Ink on Characters Only:** Environments render with clean PBR (`MeshStandardMaterial`, `ACESFilmicToneMapping`, warm-vs-cool lighting contrast).
- **Dynamic `2048×2048` Sunlight & Crisp Shadows (Mandatory):**
  - Enable `shadows="percentage"` (`PCFSoftShadowMap`) on `<ThreeCanvas>`.
  - Use a `THREE.DirectionalLight` (`2048×2048` map, `±22` tight shadow frustum, `bias: -0.0005`, `normalBias: 0.03`) whose `target.position` dynamically tracks `[focusX, 0, focusZ]` on every frame.
  - Keep ambient (`0.18–0.32`), hemisphere (`0.28–0.40`), and `scene.environmentIntensity` (`0.45–0.52`) disciplined while driving strong directional sunlight (`2.8–3.4`) so every character, column, wheel, crate, and building casts real grounded shadows.
- **Zero Blank Boxes or Untextured Plastics:**
  - Use procedural canvas PBR textures (`stoneBlockTex`, `brickTex`, `woodPlankTex`, `marbleTex`, `copperRivetTex`, `scrollParchmentTex`, bump-mapped moons/planets).
  - Pack every background with era-authentic storytelling props: arched windows, awnings, cranes, market stalls, barrels, shelves, blueprints, gears, flasks, rigging, portholes, railings, braziers.
- **Polished FX & Sculpted Assets:**
  - Multi-layer additive glowing `Fire` sprites with rising spark embers (never raw opaque cones).
  - Soft radial-gradient wispy `Puffs` sprites for smoke/steam (never opaque plastic spheres).
  - Sculpted 3D wildlife and vehicles (e.g. curved-wing 3D `gull()`, planked `galley()`, portholed `steamship()`, riveted `buildRocket()`).
  - Full-horizon sculpted undulating terrain (`180×180`+) + equirectangular painted sky domes; isolate per-set visibility (`sets[k].group.visible = k === shot.set`).

## 3. Pacing, Camera & Captions
- **Fast Cuts:** New shot every **~2.0–2.5 s** (~24–40 shots per 60–75 s short).
- **Always-Moving Camera:** Never hold static frames (`0%` frozen spans). Use `glide(u)` push-ins, tracking pans, crane sweeps, low foreground-anchored angles, and decaying impact micro-shakes.
- **Captions:** Centered bold white sans-serif (`Arial Black`, weight `900`, crisp `#0b0b0f` stroke + drop shadow) positioned at `68%` down, popping 1–2 words at a time synced to `words.json` with a 4-frame `1.13 → 1.0` scale pop.

## 4. Audio & Minimal SFX
- Keep user-supplied narration WAV unchanged (`48 kHz`).
- Mix subtle, low-volume story-synced SFX on cuts and beats (soft air whooshes, fire crackle, wind gusts, chimes, steam hiss, wooden thuds, rumbles) gently underneath narration (`-14` to `-16.5 LUFS`, true peak `<= -1.0 dBTP`).

## 5. Readability & Staging Traps (Always Check in Stills)
- Never place props closer than ~2 m to the lens unless intentionally framed as a clean foreground anchor.
- Keep sightlines between camera and hero subjects unobstructed (no palm trunks, sails, or flagpoles slicing across faces).
- Group multi-part props (desks + legs, ships + riders) under a single parent `THREE.Group` so toggling visibility never leaves floating legs or orphaned parts.
- Guard `Math.pow(x, p)` with `Math.max(0, x)` when deforming geometries (e.g. palm fronds) to prevent `NaN` bounding spheres.
- Avoid film grain on 2K renders (inflates file size ~4× and turns to compression mush on YouTube).
- Always mux with `-map 0:v:0 -map 1:a:0` because Remotion writes a silent audio track.
