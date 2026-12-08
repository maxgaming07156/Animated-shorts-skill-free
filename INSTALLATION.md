# Installation Guide (Claude Code)

You can install **Animated Shorts Studio** either **globally** (available in every Claude Code session) or **per-project** (scoped to a single Remotion repository).

## Option A — Global User Install (Recommended)

Copy the skill and optional subagents into your `~/.claude/` directory:

```bash
# macOS / Linux
mkdir -p ~/.claude/skills ~/.claude/agents
cp -R claude-code-port/.claude/skills/animated-shorts-studio ~/.claude/skills/
cp -R claude-code-port/.claude/agents/*.md ~/.claude/agents/
```

```powershell
# Windows (PowerShell)
New-Item -ItemType Directory -Force "$HOME\.claude\skills", "$HOME\.claude\agents" | Out-Null
Copy-Item -Recurse -Force "claude-code-port\.claude\skills\animated-shorts-studio" "$HOME\.claude\skills\"
Copy-Item -Force "claude-code-port\.claude\agents\*.md" "$HOME\.claude\agents\"
```

## Option B — Project-Local Install

Copy `.claude/` directly into the root of your Remotion project:

```bash
cp -R claude-code-port/.claude /path/to/your-remotion-project/
```

## Verify Dependencies

Run the bundled pre-flight checker:

```bash
python3 ~/.claude/skills/animated-shorts-studio/scripts/check_env.py
```

If any dependencies are missing, install them using [DEPENDENCIES.md](DEPENDENCIES.md).

## Bootstrap a Brand-New Remotion Project (If You Don't Have One Yet)

```bash
mkdir my-shorts-studio && cd my-shorts-studio
cp -R ~/.claude/skills/animated-shorts-studio/templates/scaffold/* .
mkdir -p src/videos/library-alexandria
cp -R ~/.claude/skills/animated-shorts-studio/templates/v2-hybrid-pbr/* src/videos/library-alexandria/
npm install
```

## Invoke in Claude Code

1. Launch `claude` in your Remotion project directory.
2. Trigger the skill naturally or via slash command:
   - `/animated-shorts-studio`
   - *"Use the animated-shorts-studio skill to create a new short about …"*
3. To verify Claude Code discovered the skill, ask: *"What skills are available?"* — `animated-shorts-studio` should appear in the list.
