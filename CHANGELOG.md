# Changelog — Antigravity to Claude Code Port

## v2.1.0-claude-port (2026-12-09)

### Added
- Created standalone Claude Code skill at `claude-code-port/.claude/skills/animated-shorts-studio/`.
- Added 3 Claude Code subagent definitions under `claude-code-port/.claude/agents/`:
  - `short-director.md`
  - `short-audio-engineer.md`
  - `short-visual-qa.md`
- Bundled the complete upgraded **v2.1 Hybrid 3D PBR + Dynamic 2048px Shadows** template (`templates/v2-hybrid-pbr/` from `library-alexandria` + `HybridActor.minimal.ts`).
- Bundled a ready-to-install Remotion project scaffold (`templates/scaffold/`).
- Added portable CLI utilities in `scripts/`:
  - `check_env.py` — Cross-platform pre-flight dependency verifier.
  - `render_stills.mjs` — Portable multi-frame still renderer with cross-platform Chrome detection.
  - `extract_shots.py` — Universal `shots.json` exporter supporting both v2 and v1 `story.ts` formats.
  - `transcribe_voice.py` — Offline `faster-whisper` + FFmpeg PCM pipe transcriber (Python 3.10–3.14 safe) generating both `words.json` and `words.ts`.
  - `mix_minimal_sfx.py` — Portable v2 minimal SFX + unchanged narration mixer (`-15.5 LUFS`, `<= -1.2 dBTP`).
  - `sandbox_merge.py` — Portable sandbox merger replacing hardcoded `bridge_merge.py`.
  - `short_qa.py` & `sbs_sheet.py` — Cross-platform QA and side-by-side sheet generators.
- Added complete port documentation: `README.md`, `INSTALLATION.md`, `DEPENDENCIES.md`, `COMPATIBILITY.md`, `CHANGELOG.md`, `VALIDATION_REPORT.md`, `references/V2_STUDIO_PLAYBOOK.md`, and `references/SUBAGENT_WORKFLOW.md`.

### Preserved (Unmodified Originals)
- Left `.agents/skills/cartoon-3d-short/`, `~/.agents/skills/cartoon-3d-short/`, `AGENTS.md`, `scripts/`, `projects/`, and all existing `src/videos/*/` shorts completely untouched.
- Preserved the full classic v1 bridge template (`templates/v1-toon-bridge/`), full Python DSP & procedural music kit (`templates/audio/`), `STYLE_BIBLE.md`, all 8 measured style reports, 38 reference frames, and 20 contact sheets.

### Fixed for Portability
- Removed hardcoded `os.path.expanduser("your Remotion project")` from `sandbox_merge.py`.
- Replaced hardcoded `/opt/homebrew/bin/ffmpeg` and macOS-only Chrome paths with cross-platform auto-discovery + environment variable overrides.
- Fixed Python 3.14 `faster-whisper` / PyAV `metadata_errors` incompatibility by piping 16 kHz float32 PCM from FFmpeg directly into `WhisperModel.transcribe()`.
- Removed Antigravity-only tool references (`SendUserFile`, `invoke_subagent`, `read_file`) from `SKILL.md` in favor of Claude Code native tools (`Read`, `Write`, `Edit`, `Bash`, `Agent`).
