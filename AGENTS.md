# AGENTS.md

Guidance for coding agents (Claude Code and others) working on The Ghost Festival Scroll: a deduction game in the browser, told on a Song dynasty handscroll. The repository holds the design and a playable demo of the First Section.

Read "What this game should be" at the top of `docs/outline.md` before changing the story, the mechanics or any text a player sees. It is the owner's standard for all of them.

## Commands

| Task | Command |
|---|---|
| Every check below but the build and browser tests | `npm run check` (doesn't stop at a failure; lists the ones that failed) |
| Dev server | `npm run dev` (<http://localhost:3000>) |
| Lint | `npm run lint` |
| Format | `npm run format` (Prettier; CI runs `npm run format:check`) |
| Architecture rules | `npm run lint:architecture` |
| Unused code | `npm run lint:unused` (knip) |
| Markdown | `npm run lint:md` |
| File paths in docs | `npm run lint:paths` (every path named in inline code must exist) |
| Wording | `npm run lint:wording` (American English spellings) |
| Mermaid diagrams | `npm run lint:mermaid` |
| Story logic | `npm run lint:story` (every answer has its sources, nobody is in two places at once, references exist) |
| Automated playtest | `npm run playtest` (solves the section from its clues with the game's own rules; shows shortcuts, clues that can't be missed, and how far guessing gets) |
| Type check | `npm run typecheck` |
| Tests | `npm test` (one file: `npx vitest run path/to/file.test.ts`) |
| Tests with coverage | `npm run test:coverage` (fails below the floors for `src/lib` in `vitest.config.ts`) |
| Paper playtest | `npm run build:playtest` (rewrites `docs/section-1-playtest.md` from the story data) |
| Production build | `npm run build` |
| Browser tests | `npm run test:e2e` (first run `npx playwright install chromium`) |

Before saying a change is done, run `npm run check`; also the build and the browser tests when you touched the page, the canvas or the config. Git hooks (lefthook) run lint, type check and the architecture rules on commit, and tests on push.

## Architecture

Layers, enforced by `npm run lint:architecture`:

- **`src/lib/`**: the rules, in plain TypeScript. `rules.ts` decides when a scene answers, whom the player may accuse and what is held back; `camera.ts` turns places on the scroll into places on the screen. Imports nothing outside `src/lib/`.
- **`src/content/`**: the story. `section1.json` is the source of truth, with the author's proofs and notes; `section1.ts` passes on only what the game needs, so the proofs never reach a browser. `staging1.ts` says where every figure stands and in which pose, `looks.ts` how each person looks, `names1.ts` where each name is learned.
- **`src/art/`**: functions that return drawings as SVG text, in two tones: `paint` (the painting) and `ink` (the truth).
- **`src/app/`**: the page. `useGame.ts` is the saved game, `useView.ts` what is on screen right now. `stage/ScrollRenderer.ts` draws the scroll with PixiJS; `components/ScrollStage.tsx` lays real buttons over it, so every figure can be reached by keyboard and screen reader. `soundscape.ts` synthesizes the placeholder sound.

## Rules

- **The story file and the playtest document change together:** after editing `src/content/section1.json`, run `npm run lint:story` and `npm run build:playtest`. When a clue says something else than before, update `scripts/playtest/evidence1.mjs` too: it records what each clue tells a player, and `npm run playtest` is only as good as that file.
- **Never give an answer away.** No picture, label, screen-reader text or message may say more than a bystander could tell. A scene never says which of its marks is wrong. The figure who pushes in T18 has no recognizable feature, and that moment stays out of its owner's thread until the death is solved.
- **Two views, one truth:** the painting may hide something (a brand, a body, a crack in the dyke), but a person's build, headgear and clothes are the same in both, because that is how a player recognizes them.
- **No figure looks out of the picture,** and there are no jump scares.
- **The save** is in the browser under one key. When its shape changes, raise `version` in `useGame.ts` and migrate the old one: players lose their game otherwise.
- **No accounts, tracking or requests to other servers** in the demo. The Content-Security-Policy in `next.config.ts` allows none.
- **Don't name other games** in `docs/outline.md`; comparisons belong in `docs/similar-works.md`.

## Writing

- **Game text:** plain English that suits a Song dynasty town. Short sentences, concrete nouns, no slang, no mock-old English. A period word only where English has none.
- **Everything else:** American English. ASCII identifiers.
- **Bullet lists:** an item that starts with a label has it in bold, followed by a colon.

## Code style

- Prettier formats code. Don't format by hand.
- TypeScript strict, no `any`, `import type` for type-only imports, braces on every `if`.
- Functional React components with named exports (Next's `page` and `layout` are the exceptions).
- Tailwind for styling. The accessibility target is WCAG 2.2 AA, and it must work at phone width.
- Unit tests live next to the code; browser tests in `e2e/`, on desktop and phone. When fixing a bug, add a test that fails without the fix.

## Git and releases

- Conventional Commits. PRs are squash-merged, so the PR title becomes the commit: give it the right type (CI checks it).
- A PR with a visible change has screenshots in its description.
- Commits are signed. Never force-push to shared branches. One logical change per PR.
- Actions used in workflows are locked in `.github/workflows/actions.lock`. After changing a `uses:` line, run `gh actions-lock` and commit the lockfile. Never edit it by hand.
- Deployment, releases and the Claude workflows are in place but switched off until they are connected: see "One-time setup" in CONTRIBUTING.md.
