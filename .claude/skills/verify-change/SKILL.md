---
name: verify-change
description: Verify a change to The Ghost Festival Scroll before calling it done, committing, or opening a PR. Use after implementing a fix, feature, story change or refactor, and when asked to "check", "verify" or "test" a change. Runs the right checks for what changed and confirms new tests actually catch the bug.
---

# Verify a change

Pick the checks from what the change touched, run them, and report the results. Judge by exit codes, not by the last lines of output.

## 1. Always

```bash
npm run check; echo "check: $?"
```

It runs every check but the build and the browser tests, without stopping at a failure, and lists the ones that failed.

## 2. Depending on what changed

| Changed | Also do |
|---|---|
| Page, canvas, panels, config | `npm run test:e2e` (builds the game itself; first time: `npx playwright install chromium`) |
| `src/content/section1.json` | `npm run build:playtest`, and commit the document with the story |
| What a clue says | Update `scripts/playtest/evidence1.mjs`, and compare the report of `npm run playtest` before and after |
| Clues, labels or names | Ask whether the change gives an answer away, or takes away one of only two sources |
| Figures, staging or art | Look at both views of the place, with the horn lit and out |
| The shape of the save | Raise its version, migrate the old one, and test loading an old save |

## 3. Prove new tests can fail

For a bug fix, run the new test once against the old code: it must fail there. Restore the fix afterwards.

## 4. Look at it

Take screenshots of a visible change at desktop and phone width, and look at them yourself. Put them in the PR description with alt text. Don't commit them.

## 5. Report

List each check with its result. Say plainly what was not verified. Automated checks can't say whether a puzzle is fair or fun: only a person playing it can.
