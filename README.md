# The Ghost Festival Scroll

A deduction game told on a Song dynasty handscroll. The painting shows a calm festival morning in a river town. By the light of a burning horn, it shows what really happened there.

This repository holds the game's design and a playable demo of its opening section, the east dyke.

**Spoilers:** `docs/` and `src/content/section1.json` contain the full solution and the ending of the whole story.

## Play it

You need Node.js 26.

```bash
npm install
npm run dev
```

Then open <http://localhost:3000>. Progress is saved in the browser. There are no accounts, and nothing is sent anywhere.

## What the demo has

- The opening of the story and the First Section: four scenes, twelve people to name, two deaths to account for.
- The horn's light, the papers in the box, the marks of those who came before, and the threads of people who have been named.
- Mouse, touch and keyboard controls.

The pictures and the sound are placeholders, made by code. The other sections, accounts and offline play are not built yet.

## Where things are

| Folder | What it holds |
|---|---|
| `docs/outline.md` | What the game should be, the whole story, the mechanics and the plan |
| `docs/section-1-playtest.md` | The First Section as a paper playtest, with its solution (generated) |
| `src/lib/` | The rules: names, scenes, deaths, the camera |
| `src/content/` | The story as data, and who stands where |
| `src/art/` | The drawings |
| `src/app/` | The page, the canvas, the panels and the sound |
| `archive/` | The first story, kept for reference |

To work on it, see [CONTRIBUTING.md](CONTRIBUTING.md).
