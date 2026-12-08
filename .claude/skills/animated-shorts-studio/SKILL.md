---
name: animated-shorts-studio
description: Produce 55–80 s vertical 2K (1440x2560, 30 fps) animated history, science, or "what if" story shorts in Three.js + Remotion with zero AI video generators. Default v2.1 Studio Standard features true 3D hybrid character rigs (white sphere head + 2D ink face with 6-viseme lip-sync + comic overlays + 3D capsule outfits + articulated stick limbs), rich procedural PBR 3D worlds, dynamic 2048px sunlit shadows, additive glowing fire + wispy smoke, 1–2 word syllable-synced captions, and subtle story-synced SFX. Also preserves the classic v1 2D-billboard + world-ink + procedural march-score pipeline. Use when asked to make an animated short, a "What If" 3D cartoon video, a history/science explainer short, or to run visual/audio QA on a Remotion short.
---

# Animated Shorts Studio (Three.js + Remotion — v2.1 + v1)

This skill is a complete, self-contained production system for rendering vertical 2K (`1440×2560`, 30 fps) animated story shorts locally with **Three.js**, **React Three Fiber**, **Remotion**, **Python DSP**, and **FFmpeg**.

Two complete pipelines are bundled:
- **Default — v2.1 Studio Standard** (`templates/v2-hybrid-pbr/`): True 3D hybrid character rigs, rich procedural PBR worlds with zero blank boxes, dynamic `2048×2048` target-following sunlight shadows, additive glowing fire + wispy smoke sprites, fast 2.0–2.5 s cuts, 1–2 word syllable-synced captions, and minimal SFX under unchanged 48 kHz narration. Proven on *"What If the Library of Alexandria Never Burned?"*.
- **Classic — v1 Toon Bridge Pipeline** (`templates/v1-toon-bridge/` + `templates/audio/`): 2D bean-head billboard characters (`toon.ts`/`cast.ts`), screen-space world ink (`ink.ts`), lens blur DOF (`lensblur.ts`), full procedural march-band score (`music.py`, `instruments.py`, `sfx.py`), no captions. Use only when the user explicitly requests the classic v1 bridge/ink-world style.

All paths below are relative to this skill directory unless prefixed with the user's Remotion project root.

---

## Phase 0 — Environment & Project Bootstrap

1. **Check dependencies** before starting:
   ```bash
   python3 <SKILL_DIR>/scripts/check_env.py
   ```
   If anything required is missing, guide the user with `DEPENDENCIES.md`.
2. **Initialize a Remotion workspace** (skip if the current directory already has `package.json` with `remotion` and `three`):
   - Copy `templates/scaffold/*` into the project root.
   - Run `npm install`.
3. **Protect completed shorts**: Never edit existing completed folders under `src/videos/` unless explicitly asked. Always create a new slug folder `src/videos/<slug>/` and `projects/<slug>/`.

---

## Phase 1 — Topic Research & Script (User Approval Checkpoint)

1. **Fact-check & structure**:
   - Pick a surprising true event, science concept, or "What If" counterfactual with strong visual cause-and-effect.
   - For factual stories, record verified facts + sources at the top of `projects/<slug>/SCRIPT.md`.
2. **Write the narration script** (`~140–185 words` for 55–75 s; see `templates/scripts/SCRIPT_v2_example.md` and `references/STYLE_BIBLE.md`):
   - **Hook (0–4 s):** One punchy visual question or absurd true fact.
   - **Setup:** Year, place, stakes.
   - **Escalation (3–5 beats):** Each beat bigger and visually distinct; use short pauses (`…`) where cuts should land.
   - **Turning point / Analogy / Consequence / Callback twist.**
   - Never narrate what the viewer already clearly sees.
3. **Checkpoint:** Present the script to the user for approval and ask them to supply the narration audio (WAV/MP3, ideally 48 kHz) at `projects/<slug>/audio/narration_src.*` — or confirm if they want to use an existing recording. Do not proceed to shot timing until narration audio is present.

---

## Phase 2 — Narration Prep & Word-Level Transcription

1. Convert narration to 48 kHz mono WAV (keeping voice timbre untouched):
   ```bash
   mkdir -p projects/<slug>/audio
   ffmpeg -y -loglevel error -i projects/<slug>/audio/narration_src.<ext> -ar 48000 -ac 1 projects/<slug>/audio/narration.wav
   ```
2. Generate `words.json` and `src/videos/<slug>/words.ts` using the bundled offline transcriber (uses FFmpeg PCM pipe so it works cleanly across Python 3.10–3.14):
   ```bash
   python3 <SKILL_DIR>/scripts/transcribe_voice.py \
     projects/<slug>/audio/narration.wav \
     projects/<slug>/audio/words.json \
     --ts src/videos/<slug>/words.ts \
     --model base.en --fps 30
   ```
   Pass `--offline` if the HuggingFace model is already cached and network is unavailable.
3. **Hand-verify `words.json`:** Check proper nouns, numbers, and any silent gaps; fix spellings and split numbers so captions and lip-sync visemes are 100% accurate.

---

## Phase 3 — Shot Plan & Scene Architecture (`src/videos/<slug>/`)

Copy `templates/v2-hybrid-pbr/` into `src/videos/<slug>/` and register the new composition in `src/Root.tsx` (`1080×1920`, 30 fps, `durationInFrames = TOTAL`).

Follow `references/V2_STUDIO_PLAYBOOK.md` strictly:
- **Pacing:** Target a new shot every **~2.0–2.5 s** (~24–40 shots per 60–75 s short), locked to `words.json` frame boundaries in `story.ts`.
- **Always-Moving Camera:** Never hold a static camera (`0%` frozen spans). Use `glide(u)` push-ins, tracking pans, crane sweeps, low foreground-anchored angles, and decaying impact micro-shakes (`shot.shake`).
- **Per-Set Visibility Isolation:** Group each location into its own root `THREE.Group` and set `sets[k].group.visible = k === shot.set` every frame so terrain/sky/interiors never bleed across sets.
- **3D Hybrid Characters (`actor.ts`):**
  - True 3D white sphere head + dark inverted-hull outline + curved 2D line-art face decal driven by `visemeAt(frame)` (6+ syllable visemes: `closed`, `teeth_grid`, `open_d`, `narrow_open`, `shout_o`, `snarl`, `nervous`, `smile`, `frown`) + 2D comic overlays (`angerVein`, `sweatDrop`, `zzz`, `sparkle`).
  - 3D capsule torso with painted era-specific outfit UV canvas texture, sculpted 3D headgear/hair/beards, animated cloth capes, and articulated 2-segment stick limbs (`P` pose library + `alive()` subtle motion).
  - **Grounded Actors:** Parent actors directly to moving vehicles/decks (`ship.add(actor.root)`) so feet never float.
- **High-Detail PBR Worlds (`kit.ts`, `common.ts`, `setsA.ts`, `setsB.ts`):**
  - Crisp ink on characters ONLY; environments use clean PBR (`MeshStandardMaterial`, `ACESFilmicToneMapping`).
  - **Zero Blank Boxes:** Use procedural canvas textures (`stoneBlockTex`, `brickTex`, `woodPlankTex`, `marbleTex`, `copperRivetTex`, `scrollParchmentTex`, bump-mapped planets) and pack backgrounds with era-authentic storytelling props (windows, awnings, cranes, stalls, shelves, blueprints, gears, rigging, portholes, railings, braziers).
  - **Polished FX:** Multi-layer additive glowing `Fire` with rising embers (never raw cones), soft radial-gradient wispy `Puffs` sprites (never opaque spheres), sculpted 3D wildlife/vehicles (never detached flat planes).
- **Dynamic `2048×2048` Sunlight & Crisp Shadows (`LibraryAlexandria.tsx`):**
  - Use `shadows="percentage"` (`PCFSoftShadowMap`) with a `THREE.DirectionalLight` (`2048×2048`, tight `±22` shadow frustum) whose `target.position` dynamically follows the active shot's look target each frame.
  - Keep ambient/hemi fill disciplined (`0.18–0.32` ambient, `0.28–0.40` hemi, `0.45–0.52` `environmentIntensity`) with strong directional sunlight (`2.8–3.4`) so every character, column, wheel, crate, and building casts real grounded shadows.
- **Captions (v2 default):** Centered bold white sans-serif (`Arial Black`, weight `900`, thick `#0b0b0f` stroke + drop shadow) at `68%` height, popping 1–2 words at a time from `CAPTIONS` with a 4-frame `1.13 → 1.0` scale punch.

---

## Phase 4 — Audio Mix

1. Export `out/<slug>/shots.json` from `story.ts`:
   ```bash
   python3 <SKILL_DIR>/scripts/extract_shots.py src/videos/<slug>/story.ts out/<slug>/shots.json
   ```
2. **v2 Minimal SFX Mix (default):** Mix subtle cut whooshes + story-beat SFX gently beneath unchanged 48 kHz narration (`-15 to -16 LUFS`, `<= -1.2 dBTP`):
   ```bash
   python3 <SKILL_DIR>/scripts/mix_minimal_sfx.py \
     projects/<slug>/audio/narration.wav \
     projects/<slug>/audio/mix.wav \
     --shots out/<slug>/shots.json \
     --cues projects/<slug>/audio/cues.json
   ```
   Or copy and customize a bespoke Python mixer importing `templates/audio/dsp.py` (for custom synth cues).
3. **v1 Full Score Mix (optional):** Copy `templates/audio/{dsp.py,instruments.py,music.py,sfx.py,sfx_gen.py,timeline.py,mix.py}` into `projects/<slug>/audio/`, edit `timeline.py` & `sfx.py`, and run `python3 projects/<slug>/audio/mix.py`.

---

## Phase 5 — Mandatory Pre-Render Visual Quality Gate

Never skip this gate before a full 2K render:
1. **Typecheck** with 0 errors in `src/videos/<slug>/`:
   ```bash
   npx tsc --noEmit 2>&1 | grep "<slug>" || echo "0 TS errors"
   ```
2. **Render half-scale stills** covering every set + start/mid/end frames of key hero animations:
   ```bash
   COMP_ID=<CompId> node <SKILL_DIR>/scripts/render_stills.mjs \
     out/<slug>/stills/f_ <comma_separated_frames> 0.5
   ```
3. **Visually inspect EVERY still** using Claude Code's `Read` tool (or delegate to the `short-visual-qa` subagent). Verify:
   - Zero clipping, zero Z-fighting, zero floating actors or props, zero NaN geometry errors.
   - Crisp grounded sunlit shadows under characters & props.
   - Rich textured backgrounds (no empty walls or untextured boxes).
   - Unobstructed faces and readable 1–2 word captions.
4. Fix any issues and re-render affected stills until spotless. (For multi-area polish, use the parallel sandbox look-match workflow in `references/SUBAGENT_WORKFLOW.md` + `scripts/sandbox_merge.py` + `scripts/sbs_sheet.py`.)

---

## Phase 6 — 2K Render, Audio Mux & Frame-by-Frame QA

1. **Render 2K vertical (`1440×2560`, 30 fps):**
   ```bash
   mkdir -p out/<slug> .remotion-tmp
   TMPDIR="$PWD/.remotion-tmp" REMOTION_TMP="$PWD/.remotion-tmp" \
     npx remotion render src/index.ts <CompId> out/<slug>/video.mp4 \
     --codec h264 --crf 16 --scale 1.3333333333333333 --gl angle --concurrency 2
   ```
   *(Add `--browser-executable "$CHROME_PATH"` if needed on macOS/Linux.)*
2. **Mux audio** (Remotion outputs a silent video track; always map `0:v:0` and `1:a:0`):
   ```bash
   ffmpeg -y -i out/<slug>/video.mp4 -i projects/<slug>/audio/mix.wav \
     -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -movflags +faststart \
     out/<slug>/final.mp4
   ```
3. **Run automated frame-by-frame QA:**
   ```bash
   python3 <SKILL_DIR>/scripts/short_qa.py \
     out/<slug>/final.mp4 out/<slug>/qa out/<slug>/shots.json
   ```
   Confirm: `0` black frames, `0` unplanned white frames, `0` frozen spans (`>=12 f`), loudness `-14` to `-16.5 LUFS`, peak `<= -1.0 dBFS`, and inspect `out/<slug>/qa/sheet_*.jpg` for visual continuity.
4. **Disk hygiene:** When finished and no render is running, clean stale `remotion-webpack-bundle-*` folders inside `.remotion-tmp/`.

---

## Bundled References & Subagents
- `references/V2_STUDIO_PLAYBOOK.md` — Full v2.1 Detail, Richness & Shadow Standard + readability traps.
- `references/STYLE_BIBLE.md` — Script beats & visual measurements from 20 reference shorts.
- `references/reports/*.md` — 7 measured style reports (motion, depth, textures, characters, lighting, outlines, grade).
- `references/SUBAGENT_WORKFLOW.md` — Claude Code subagent orchestration, parallel sandboxes, and visual QA loops.
- `.claude/agents/{short-director,short-visual-qa,short-audio-engineer}.md` — Ready-to-use Claude Code subagents.
