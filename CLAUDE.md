@AGENTS.md

## Claude Code

- `.claude/settings.json` lints and formats every file you edit and reports remaining lint problems back to you; fix them before moving on.
- Before you finish a turn with uncommitted changes to TypeScript, a Stop hook runs the type check, related unit tests and the architecture rules (`.claude/hooks/verify-on-stop.mjs`). It is a quick guard, not a replacement for the `verify-change` skill.
- Some commands are denied on purpose (reading `.env*`, production deploys, force pushes). Don't work around a denial; ask the user instead.
- Use the `verify-change` skill before calling a change done.
