# Claude Code Subagent & Parallel Production Workflow

This guide adapts the original multi-agent sandbox & verifier workflow to **Claude Code's native subagents** (`.claude/agents/` + the `Agent` tool).

## Available Subagents (`.claude/agents/`)
1. **`short-director`** — Story research, fact verification, scriptwriting, shot planning (`story.ts`), and coordinating specialist passes.
2. **`short-audio-engineer`** — Narration conversion, offline `faster-whisper` transcription (`words.json` + `words.ts`), timing cleanup, and subtle SFX / procedural score mixing (`mix.wav`).
3. **`short-visual-qa`** — Fresh, independent visual reviewer that inspects half-scale stills (`out/<slug>/stills/`), side-by-side sheets (`sbs_sheet.py`), and QA contact sheets (`out/<slug>/qa/`), returning a concise score + numbered fix list with exact frame numbers.

## Parallel Sandbox Look-Match Loop (Optional Polish Pass)
When refining an existing short across multiple domains simultaneously without file conflicts:

1. **Create isolated sandboxes** (one copy per owner):
   ```bash
   for box in cam world mat char; do
     cp -R src/videos/<slug> src/videos/<slug>_$box
   done
   ```
   Create thin entry files `src/sandboxes/<box>/index.tsx` pointing to `../../videos/<slug>_<box>/<Comp>`.
2. **Strict File Ownership (Zero Conflicts):**
   - `cam`: `story.ts` (camera keys, shot boundaries, shakes, captions)
   - `world`: `setsA.ts`, `setsB.ts` (or v1 `world.ts`, `lights.ts`, `shade.ts`, `grade.ts`)
   - `mat`: `kit.ts`, `common.ts` (or v1 `paint.ts`, `build.ts`)
   - `char`: `actor.ts` (or v1 `toon.ts`, `cast.ts`, `cardshade.ts`)
3. **Launch parallel Claude Code subagents** using the `Agent` tool — one per sandbox — instructing each agent to edit ONLY its owned files and render test stills via:
   ```bash
   BRIDGE_ENTRY=src/sandboxes/<box>/index.tsx COMP_ID=<CompId> \
     node <SKILL_DIR>/scripts/render_stills.mjs out/<slug>/<box>/f_ <frames> 0.5
   ```
4. **Merge safely with automatic backup:**
   ```bash
   python3 <SKILL_DIR>/scripts/sandbox_merge.py --slug <slug> --boxes cam,world,mat,char
   npx tsc --noEmit
   ```
5. **Fresh Visual QA:** Invoke `short-visual-qa` on the merged stills (and optional `sbs_sheet.py` comparisons against `references/frames/`). Feed its numbered frame-specific fixes back to the appropriate owner before starting the 2K render.

## Long-Running Task & Context Management Tips
- Keep subagent prompts scoped to exact file paths and return budgets (`<= 200` words + file paths) so the main session context stays clean.
- Run 2K `remotion render` in the main session (or a single background shell command) rather than spawning multiple concurrent Chromium renders, which compete for GPU/RAM.
- Use user approval checkpoints after **Phase 1 (Script)** and optionally after **Phase 5 (Preview Stills)** before committing to a multi-minute 2K render.
