// Builds the paper playtest for a section from its data file, so the
// document and the data cannot disagree.
// Usage: npm run build:playtest
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const m = JSON.parse(readFileSync(resolve(here, "../src/content/section1.json"), "utf8"));

const person = Object.fromEntries(m.persons.map((p) => [p.id, p]));
const slot = Object.fromEntries(m.meta.slots.map((s) => [s.id, s.label]));
const cell = (s) => String(s).replace(/\|/g, "/").replace(/\n/g, " ");
const lookOf = (p) => [p.look.build, p.look.head, p.look.dress, p.look.carries, p.look.mark].filter(Boolean).join("; ");
const HAND = { D7: "the commissioner", D8: "the copyist", D9: "your father" };
const marksOn = (id) =>
  m.documents
    .filter((d) => d.hint)
    .flatMap((d) => d.entries.filter((e) => e.on === id).map((e) => `  - ✎ *${HAND[d.id]} (${e.id}):* “${e.text}”`));
const VERDICT = { deliberate: "deliberate", mischance: "mischance" };

const out = [];
const p = (...lines) => out.push(...lines, "");

p(`# ${m.meta.title}`, `## Paper playtest — ${m.meta.section}`);
p("> Generated from `src/content/section1.json` by `scripts/build-playtest.mjs`. Edit the data, not this file.");
p(
  "**Part A** is what the player gets. **Part B** is the solution. **Part C** is a short list of questions for whoever played. If you are playtesting, stop at the Part B heading.",
);
p("Allow 30 to 60 minutes. You need a pencil and the answer sheet at the end of Part A.");

// ------------------------------------------------------------ Part A
p("---", "# Part A — What the player gets");

p("## Prologue");
p(
  "Your father died three weeks ago. His things have come to you, and among them is a flat box of camphor wood from his bench. On top, inside the lid, is a letter with your name on it that he never posted.",
);
p(
  "> *I have something on the bench I cannot leave alone. It is a Song handscroll of a river town at festival, and it is the most peculiar thing I have ever handled. I will not try to describe it; you would think I had been at the wine. I want you to come and look at it, and find out more about it than I have. What I have made of it so far is written where you will find it.*",
);
p(
  "Under the letter is the scroll, in six pieces, five long and one short, each rolled and tied, each with a slip in his hand: *understand this one before you open the next.* With them are a stub of dark horn no longer than your thumb, a photograph of your father at his bench, taken this year, and some loose papers in three different hands, the newest of them his. Loose among them is a strip of old paper that was once mounted at the end of the scroll, with a single inscription:",
);
p(`> *${m.documents.find((d) => d.id === "D1").entries[0].text}*`);
p(
  "You untie the first length and light the horn. Beside two laborers on the silk, where a moment ago there was nothing, is a label in your father's handwriting. You take a clean dry brush, as he must have, and write your own name under his. In the horn's light the stroke shows.",
);

p(`## ${m.meta.section}`);
p(`*${m.meta.couplet}*`);
p(...m.meta.lyric.map((l) => `> ${l}  `));
p(m.meta.storytellerOpen);

p("## How to play this on paper");
p("There are two views of the same stretch of scroll.");
p(
  "- **The painting** is what you see with the horn unlit: a calm festival morning. Each person in it is painted once.",
  "- **Under the horn** is what really happened in the same places. The same people appear several times each, at different moments of the morning. The moments are listed by where they are on the scroll, not by when they happened.",
);
p("Your job:");
p(
  '1. **Name everyone.** For each painted figure, write a name. Names are chosen from those you have read or heard in this section, in whatever form they are given: "Widow Shen" is a name. Some names you meet belong to people who are not on the scroll. Working out which figures under the horn are the same person is part of the reasoning, but you do not have to write it down.',
  "2. **Account for each death.** Who was responsible: one person, or nobody? Responsible means the person who did it with their own hands or by a direct order. Someone who only brought it about, or was glad of it, is not responsible; their part is the earlier moment. Then: which earlier moment led to it? Any moment on the chain of events that brought it about is accepted.",
  "3. **Note anything that does not belong**: anything or anyone that could not be part of a Song river town on this one morning. These are not solved here. The man under the pine (S05) cannot be named in this section.",
);
p(
  "A scene counts as solved only when every label and every death in it is right. You are not asked to put moments in order. Start with the first scene on the answer sheet.",
);
p(
  "**You are finished when both deaths are accounted for.** To hold someone responsible you must have named them, which means settling the scene they stand in. A name always goes beside the person's painted figure (S..), whichever moment under the horn told you who they are. Naming everyone else is optional: you can use what a person says or does as evidence without knowing who they are.",
);
p("What you may rely on:");
p(...m.meta.notes.map((n) => `- ${n}`));
p(
  "- On paper each figure under the horn comes with a line describing how they look. In the game you would match them by eye.",
);
p("- The papers from the inquest file were written by people in the town. People in the town had reasons to lie.");
p(
  "- Three people have written on this scroll before you, in the horn's light. Their labels are shown with a ✎ beside the figure they are written next to. There are only a few. Some are right and some are wrong, and nothing tells you which. Only your own labels count.",
);

p(
  "## The painting",
  "From the right-hand edge, which is east, to the left. The ✎ labels beside painted figures show only when the horn is lit.",
);
p(
  ...m.documents
    .filter((d) => d.hint)
    .flatMap((d) => d.entries.filter((e) => e.on === "all").map((e) => `✎ *${HAND[d.id]} (${e.id}):* ${e.text}`)),
);
for (const z of m.zones) {
  p(`### ${z.name} (x ${z.xFrom}–${z.xTo})`, z.surface);
  for (const s of m.portraits.filter((s) => s.zone === z.id).sort((a, b) => a.x - b.x)) {
    p([`- **${s.id}** (x ${s.x}). ${s.pose}`, ...marksOn(s.id)].join("\n"));
  }
}

p("## Under the horn", "The same places. What is listed here is everything the horn shows in this section.");
for (const z of m.zones) {
  p(`### ${z.name} (x ${z.xFrom}–${z.xTo})`, z.truth);
  for (const t of m.moments.filter((t) => t.zone === z.id).sort((a, b) => a.x - b.x || a.id.localeCompare(b.id))) {
    const who = t.identityHidden ? "" : `*${lookOf(person[t.person])}.* `;
    p(
      `**${t.id}** (x ${t.x}). ${who}${t.seen}  \n${
        t.heard ? `Overheard: “${t.heard}”` : "Overheard: nothing."
      }${marksOn(t.id).length ? `\n${marksOn(t.id).join("\n")}` : ""}`,
    );
  }
}

p("## Papers in the box");
p("### From the inquest file", "Papers gathered from the town after it was lost.");
for (const d of m.documents.filter((d) => !d.hint && d.id !== "D1")) {
  p(`**${d.id}. ${d.title}**`, ...d.entries.map((e) => `- *${e.id}* ${e.text}`));
}
p("### Left in the box by those before you");
for (const d of m.documents.filter((d) => d.hint)) {
  p(`**${d.id}. ${d.title}** — ${d.from}`, ...d.entries.filter((e) => !e.on).map((e) => `- *${e.id}* ${e.text}`));
}

p("## Answer sheet");
p("### Labels");
p(
  "| Painted figure | Name | Your working notes (optional) |",
  "|---|---|---|",
  ...m.portraits.filter((s) => !s.outsider).map((s) => `| ${s.id} | | |`),
);
p("### Deaths");
p(
  "| Who died | Who was responsible (or nobody) | An earlier moment that led to it |",
  "|---|---|---|",
  ...m.deaths.map(() => "| | | |"),
);
p("### Scenes", "Solve them in any order after the first.");
p(
  "| Scene | Labels needed | Deaths |",
  "|---|---|---|",
  ...m.scenes.map(
    (sc) =>
      `| ${sc.name} | ${sc.slips.map((id) => m.portraits.find((s) => s.person === id).id).join(", ")} | ${sc.deaths.length || "–"} |`,
  ),
);
p(`**First scene.** ${m.scenes[0].prompt}`);
p("### Things that do not belong", "List any you notice. This is not scored.");

// ------------------------------------------------------------ Part B
p("---", "# Part B — Solution", "**Stop here if you are playtesting.**", "---");

p("## Labels");
p(
  "| Painted | Name | Trade | Under the horn |",
  "|---|---|---|---|",
  ...m.portraits
    .filter((s) => !s.outsider)
    .map((s) => {
      const q = person[s.person];
      const ts = m.moments
        .filter((t) => t.person === q.id)
        .sort((a, b) => a.slot - b.slot)
        .map((t) => t.id + (t.identityHidden ? "*" : ""))
        .join(", ");
      return `| ${s.id} | ${q.called} (${q.name.pinyin} ${q.name.zh}) | ${cell(q.trade)} | ${ts} |`;
    }),
);
p("\\* identity hidden in that moment; it has to be worked out.");
p(`**S05** is not a townsperson. See *Things that do not belong*.`);

p("## Deaths");
p(
  "| Who | Moment | When | Verdict | By whom | Led to by | The official record |",
  "|---|---|---|---|---|---|---|",
  ...m.deaths.map(
    (d) =>
      `| ${person[d.victim].called} | ${d.moment} | ${slot[d.slot]} | ${VERDICT[d.verdict]} | ${d.responsible ? person[d.responsible].called : "nobody"} | ${[d.ledBy, ...(d.ledByAlso ?? [])].join(" or ")} | ${cell(d.official)} |`,
  ),
);
for (const d of m.deaths) {
  p(`**${person[d.victim].called}.** ${d.truth}`);
}

p("## The morning in order");
for (const s of m.meta.slots) {
  const ts = m.moments.filter((t) => t.slot === s.id).sort((a, b) => a.x - b.x);
  p(
    `**${s.id}. ${s.label[0].toUpperCase() + s.label.slice(1)}**`,
    ...ts.map(
      (t) =>
        `- ${t.id} — ${person[t.person].called}, ${m.zones.find((z) => z.id === t.zone).name.toLowerCase()} (x ${t.x})`,
    ),
  );
}

p("## Which papers and labels can be trusted");
p(
  "| Entry | Status |",
  "|---|---|",
  ...m.documents.flatMap((d) => d.entries.filter((e) => e.truth !== "true").map((e) => `| ${e.id} | ${e.truth} |`)),
);
p("Every entry not listed is true.");

p("## Proof that each answer can be reached");
const table = (title, filter) =>
  p(
    `### ${title}`,
    "| Answer | From | Reasoning |",
    "|---|---|---|",
    ...m.derivations.filter(filter).map((d) => `| ${d.target} | ${d.sources.join(", ")} | ${cell(d.reasoning)} |`),
  );
table("Who everyone is", (d) => d.target.startsWith("P_"));
table("The deaths", (d) => d.target.startsWith("X"));

p(
  "## Things that do not belong",
  "These are not solved in this section. They are the first clues to the larger story.",
);
p(...m.anomalies.map((a) => `- ${a.text} *(${a.sources.join(", ")})*`));

p(
  "## What each correct label tells the player",
  "This is the reward text that appears as each person is correctly named.",
);
for (const q of m.persons.filter((q) => !q.noPortrait)) {
  p(`**${q.called}** — ${q.name.pinyin} ${q.name.zh}, ${q.trade}`, `> ${q.life}`);
}

p("## Intended solve order", ...m.solveOrder.map((s, i) => `${i + 1}. ${s}`));
p("## False leads", ...m.redHerrings.map((s) => `- ${s}`));
p("## How the section closes", m.meta.storytellerClose);
p(
  "**Closing hook.** As the last scene is settled and the figures take up the true morning by themselves, a single painted figure does not change: the man under the pine with glass before his eyes. Your father called him a later addition.",
);

// ------------------------------------------------------------ Part C
p("---", "# Part C — Questions for the playtester", ...m.playtestQuestions.map((s, i) => `${i + 1}. ${s}`));

const dest = resolve(here, "../docs/section-1-playtest.md");
writeFileSync(dest, out.join("\n"));
console.log(`wrote ${dest} (${out.length} lines)`);
