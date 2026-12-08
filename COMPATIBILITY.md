# Compatibility & Antigravity → Claude Code Adaptations

This document explains how every Antigravity-specific feature in the original upgraded skill was ported to **Claude Code's actual supported capabilities**, plus honest disclosures of anything that could not be tested or ported 1:1.

## Feature Mapping

| Original Antigravity Capability | Claude Code Equivalent in This Port | Notes |
|---|---|---|
| `.agents/skills/cartoon-3d-short/SKILL.md` + workspace `AGENTS.md` | `.claude/skills/animated-shorts-studio/SKILL.md` + `references/V2_STUDIO_PLAYBOOK.md` | Merged both v1 and upgraded v2.1 rules into one self-contained skill with valid Claude Code YAML frontmatter (`name`, `description`). |
| `invoke_subagent` / `send_message` / Opus Max verifier | `.claude/agents/{short-director,short-visual-qa,short-audio-engineer}.md` + Claude Code `Agent` tool | Uses real Claude Code agent frontmatter (`name`, `description`, `tools`, `model`) and strict file ownership rules (`references/SUBAGENT_WORKFLOW.md`). |
| `read_file` visual still inspection | Claude Code `Read` tool (supports JPEG/PNG inspection natively) | `SKILL.md` and `short-visual-qa.md` instruct reading every preview still and QA contact sheet before/after 2K renders. |
| `SendUserFile` (Antigravity file delivery action) | Direct file paths + summary report in chat | Claude Code does not have a `SendUserFile` tool; the skill outputs exact paths (`out/<slug>/final.mp4`, `out/<slug>/qa/report.md`). |
| Workspace-specific `/opt/homebrew/bin/ffmpeg` & hardcoded Chrome paths | Cross-platform auto-discovery in `check_env.py`, `short_qa.py`, `transcribe_voice.py`, `render_stills.mjs` | Checks `PATH` first, then macOS Homebrew (`/opt/homebrew/bin`, `/usr/local/bin`), Linux, and Windows standard paths, with `CHROME_PATH` override. |
| Hardcoded `ROOT = os.path.expanduser("your Remotion project")` in `bridge_merge.py` | `scripts/sandbox_merge.py --slug <slug> --root .` | Zero hardcoded machine paths. |
| Hardcoded `src/videos/bridge/story.ts` in `bridge_shots.py` | `scripts/extract_shots.py <story.ts> <shots.json>` | Automatically parses both v2 string shot IDs and v1 numeric IDs + `XFADE`/`FLASH_AT`/`KICKS`. |
| Inline Python snippets for transcription & audio mixing | Standalone CLI scripts: `scripts/transcribe_voice.py` and `scripts/mix_minimal_sfx.py` | Reusable across any project slug with CLI arguments. |

## Known Limitations & Honest Disclosures

1. **No Live Claude Code CLI Execution in This Environment:** The `claude` binary was not installed on this machine (`which claude` returned not found), so live skill discovery and invocation inside an interactive Claude Code session could not be directly executed. All YAML frontmatter, directory paths (`.claude/skills/<name>/SKILL.md` and `.claude/agents/<name>.md`), and tool names (`Read`, `Write`, `Edit`, `Bash`, `Glob`, `Grep`, `WebSearch`, `WebFetch`) follow Claude Code's documented specification.
2. **Optional Kenney CC0 `.glb` Models (Classic v1 Bridge Only):** The classic v1 `templates/v1-toon-bridge/world.ts` attempts to load optional Kenney CC0 `.glb` models from `public/bridge/kenney/*.glb` and gracefully falls back to `null` if absent (`catch(() => [n, null])`). The default **v2.1 Hybrid PBR** pipeline (`templates/v2-hybrid-pbr/`) is 100% procedural and requires **zero** external `.glb` or texture files.
3. **Narration Generation:** Voiceovers are user-supplied (or generated with your preferred TTS tool) and preserved unchanged at 48 kHz, matching the project's original rule.
4. **Reference Frames Copyright/Privacy:** The 38 reference frames and 20 contact sheets in `references/` are preserved strictly for private style study (matching the original skill's rule: never upload, publish, or copy their scripts/characters).
