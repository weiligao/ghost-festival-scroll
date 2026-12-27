import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { DEATHS, EVERYTHING_SEEN, NAMES, save } from "./solution";

const SAVE = "ghost-festival-scroll";

/** Opens the game with a save already in the browser. Set once, so that a reload keeps what the game wrote. */
async function openWith(page: Page, progress: Parameters<typeof save>[0]) {
  await page.addInitScript(
    ([key, value]) => {
      if (localStorage.getItem(key) === null) {
        localStorage.setItem(key, value);
      }
    },
    [SAVE, save(progress)] as const,
  );
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Light the horn" })).toBeVisible();
}

const figure = (page: Page, id: string) => page.locator(`[data-figure="${id}"]`);

/** Opens a painted figure, wherever it is on the scroll. */
async function openFigure(page: Page, id: string) {
  // Focus brings no figure into view by itself: the scroll is moved by the game, not the browser.
  await figure(page, id).dispatchEvent("click");
}

async function writeName(page: Page, id: string) {
  await openFigure(page, id);
  await page.getByLabel("Write a name beside this figure").selectOption(NAMES[id] ?? "");
}

async function expectAccessible(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(violations.map((violation) => `${violation.id}: ${violation.nodes[0]?.html}`)).toEqual([]);
}

test("opens the box, unties the first length and lights the horn", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expectAccessible(page);
  await page.getByRole("button", { name: "Open the box" }).click();
  await expect(page.getByText("I have something on the bench I cannot leave alone")).toBeVisible();
  await expectAccessible(page);
  await page.getByRole("button", { name: "Untie the first length" }).click();
  await page.getByRole("button", { name: "Look at the scroll" }).click();

  await expect(page.locator("canvas")).toBeVisible();
  await page.getByRole("button", { name: "Light the horn" }).click();
  await figure(page, "T27").click();
  await expect(page.getByRole("complementary", { name: "Under the horn" })).toContainText("Face down on the stone");
  await expectAccessible(page);
  expect(errors).toEqual([]);
});

test("names come from the papers, and a scene answers only when all of them are right", async ({ page }) => {
  await openWith(page, { seen: ["T01"] });
  await page.getByRole("button", { name: "Light the horn" }).click();
  await openFigure(page, "S01");
  await page.getByRole("button", { name: "Look through the papers" }).click();
  const papers = page.getByRole("dialog", { name: "The papers in the box" });
  await expectAccessible(page);
  for (const paper of await papers.getByRole("listitem").getByRole("button").all()) {
    await paper.click();
  }
  await page.keyboard.press("Escape");
  await expect(papers).toBeHidden();

  // The three of the road, one of them wrong at first.
  await writeName(page, "S01");
  await writeName(page, "S02");
  await openFigure(page, "S03");
  await page.getByLabel("Write a name beside this figure").selectOption(NAMES.S08 ?? "");
  await expect(page.getByRole("status")).toContainText("Nothing stirs");
  await writeName(page, "S03");
  await expect(page.getByRole("status")).toContainText("They have read it");
  await expect(figure(page, "S03")).toHaveCount(0);

  await page.reload();
  await expect(page.getByRole("button", { name: "Light the horn" })).toBeVisible();
  await expect(figure(page, "S03")).toHaveCount(0);
});

test("accounting for both deaths ends the section", async ({ page }) => {
  const { X1, X2 } = DEATHS;
  const names = { ...NAMES };
  await openWith(page, {
    seen: EVERYTHING_SEEN,
    names,
    deaths: { X1: { ledBy: X1?.ledBy }, X2: X2 ?? {} },
    settled: ["SC1", "SC3"],
  });
  await page.getByRole("button", { name: "Seen", exact: true }).click();
  await page.getByRole("button", { name: /^Face down on the stone/ }).click();
  await page.getByLabel("Who was responsible?").selectOption(X1?.responsible ?? "nobody");
  const ending = page.getByRole("dialog", { name: "The first length is understood" });
  await expect(ending).toBeVisible({ timeout: 15_000 });
  await expectAccessible(page);
  await ending.getByRole("button", { name: "Go back to the scroll" }).click();
  await expect(page.getByRole("button", { name: "Unfinished figure" })).toBeAttached();
});

test("the earlier moment can be chosen from what has been seen", async ({ page }) => {
  await openWith(page, { seen: EVERYTHING_SEEN });
  await page.getByRole("button", { name: "Seen", exact: true }).click();
  await page.getByRole("button", { name: /^Face down on the stone/ }).click();
  await page.getByRole("button", { name: "Choose from what you have seen" }).click();
  const list = page.getByRole("dialog", { name: "What earlier moment led to it?" });
  const choice = list.getByRole("listitem").first().getByRole("button");
  await choice.click();
  await expect(list).toBeHidden();
  await expect(page.getByRole("complementary")).toContainText("What earlier moment led to it?");
  const saved = await page.evaluate((key) => localStorage.getItem(key), SAVE);
  expect(saved).toContain('"ledBy"');
});

test("can be played with the keyboard", async ({ page, isMobile }) => {
  test.skip(isMobile, "Phones have no keyboard");
  await openWith(page, {});
  await page.keyboard.press("l");
  await expect(page.getByRole("button", { name: "Put out the horn" })).toBeVisible();
  await figure(page, "T27").focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("complementary")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("complementary")).toBeHidden();
  const place = page.getByRole("slider");
  const before = await place.getAttribute("aria-valuenow");
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press("ArrowRight");
  }
  await expect(place).not.toHaveAttribute("aria-valuenow", before ?? "");
});

test("starting over forgets everything, after asking", async ({ page }) => {
  await openWith(page, { names: NAMES });
  await page.getByRole("button", { name: "Help" }).click();
  await expectAccessible(page);
  await page.getByRole("button", { name: "Start over…" }).click();
  await page.getByRole("button", { name: "Start over", exact: true }).click();
  await expect(page.getByRole("button", { name: "Open the box" })).toBeVisible();
});

test("the page never scrolls sideways", async ({ page }) => {
  await openWith(page, { seen: EVERYTHING_SEEN });
  await openFigure(page, "S01");
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
});
