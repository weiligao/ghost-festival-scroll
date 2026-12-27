# Contributing to The Ghost Festival Scroll

By participating, you agree to the [code of conduct](CODE_OF_CONDUCT.md).

## Development setup

Use Node.js 26 (`.nvmrc`).

```bash
npm install
npm run dev          # http://localhost:3000
```

`npm install` also installs git hooks ([lefthook](https://lefthook.dev)): lint and type check on commit, tests on push.

All commands are listed in [AGENTS.md](AGENTS.md#commands), along with the architecture and the rules for code, story and text. They apply to people as much as to coding agents.

Before opening a PR, run `npm run check`, `npm run build` and `npm run test:e2e`. CI runs the same.

## Changing the story

1. Read "What this game should be" in `docs/outline.md`.
2. Edit `src/content/section1.json`. Every answer needs at least two sources, and nothing may state an answer outright.
3. If a clue now says something else, update `scripts/playtest/evidence1.mjs`. Run `npm run lint:story` and `npm run playtest`, then `npm run build:playtest`.
4. If a figure was added or moved, update `src/content/staging1.ts` and look at both views.

## Pull requests

- One logical change per PR, on its own branch.
- PRs are squash-merged and take the PR's title as commit message. It must follow [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/): `feat:`, `fix:`, `docs:`, `chore:` and so on, in the imperative ("add the river section").
- Commits must be [signed](https://docs.github.com/en/authentication/managing-commit-signature-verification/signing-commits).
- Show visible changes in screenshots, on desktop and phone.

## One-time setup

These parts of the pipeline are switched off until the repository has the settings they need (Settings → Secrets and variables → Actions):

| Part | Variables | Secrets |
|---|---|---|
| Preview and production deployments on Vercel | `VERCEL_PROJECT_ID`, `VERCEL_ORG_ID` (the team ID, `team_…`) | `VERCEL_TOKEN` |
| Releases and changelog with release-please | `RELEASE_APP_ID` (a GitHub App installed on this repository) | `RELEASE_APP_PRIVATE_KEY` |
| Claude on issues and pull requests | `CLAUDE_ENABLED` set to `true` | `CLAUDE_CODE_OAUTH_TOKEN` |
