// Builds docs/slice-mystery.md from data/slice.json, so the paper playtest
// and the game data can never disagree.
// Usage: node tools/build-slice-doc.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const m = JSON.parse(readFileSync(resolve(here, "../data/slice.json"), "utf8"));

const HOUR = {
  zi: "Zi 子 (23-01)", chou: "Chou 丑 (01-03)", yin: "Yin 寅 (03-05)", mao: "Mao 卯 (05-07)",
  chen: "Chen 辰 (07-09)", si: "Si 巳 (09-11)", wu: "Wu 午 (11-13)", wei: "Wei 未 (13-15)",
  shen: "Shen 申 (15-17)", you: "You 酉 (17-19)", xu: "Xu 戌 (19-21)", hai: "Hai 亥 (21-23)",
};
const VERDICT = { tian: "天 chance", ren: "人 human design", gui: "鬼 haunting" };
const personOf = Object.fromEntries(m.persons.map((p) => [p.id, p]));
const vocab = (list, id) => list.find((v) => v.id === id).text;
const nameOf = (id) => `${personOf[id].name.pinyin} ${personOf[id].name.zh}`;
const cell = (s) => String(s).replace(/\|/g, "/").replace(/\n/g, " ");

const out = [];
const p = (...lines) => out.push(...lines, "");

p(`# ${m.meta.title}`, `## Vertical slice — ${m.meta.section}`);
p("> Generated from `data/slice.json` by `tools/build-slice-doc.mjs`. Edit the data, not this file.");
p("This document is in two parts. **Part A** is everything a player gets, and can be played on paper. **Part B** is the solution. To playtest, stop reading at the Part B heading.");

// ---------- Part A ----------
p("---", "# Part A — Player packet");
p("## How to play on paper");
p(
  "You are a scroll mounter. This section of a damaged handscroll shows one Ghost Festival at the Rainbow Bridge. A pawnbroker was found drowned the next morning. The town says a water ghost took him.",
);
p(
  "The painter used the old convention of painting each person **several times in one picture**, once for each moment that mattered. Nothing on the scroll tells you which figures are the same person or what order they come in.",
);
p("Your job, in three layers:");
p(
  "1. **Who.** Group the figures into people, and name each person. There are 12 living people on this section.",
  "2. **When.** Put each person's figures in order and give each an hour. Only these hours are used: " +
    m.meta.hoursUsed.map((x) => HOUR[x].split(" ")[0]).join(", ") + ".",
  "3. **Why.** Complete the eight incident cards. Each needs the people involved, the hour, which earlier card or cards caused it, and a verdict.",
);
p("The three verdicts:");
p(
  "- **天 chance** — nobody, living or dead, meant this to happen.",
  "- **人 human design** — a living person meant it to happen.",
  "- **鬼 haunting** — the dead did it.",
);
p("A card counts only when **every** slot on it is right. Then fill in each person's life slip: name, trade, what they wanted today, and what became of them.");
p("What you may rely on:");
p(...m.meta.cueRules.map((r) => `- ${r}`));
p(...m.meta.notes.map((r) => `- ${r}`));
p("**The lamp.** Play first without it. When you are stuck, or think you are done, open the section called *Under the lamp*. The lamp shows more; it does not tell you what to conclude.");

p("## The scroll, right to left");
for (const z of m.zones) {
  p(`### ${z.name} (x ${z.xFrom}–${z.xTo})`, z.description);
  const figs = m.figures.filter((f) => f.zone === z.id && !f.yinOnly).sort((a, b) => a.x - b.x);
  const objs = m.objects.filter((o) => o.zone === z.id).sort((a, b) => a.x - b.x);
  if (figs.length) {
    p("| Figure | x | Head | Dress | Carrying | Build | Mud | Rain | Lamp or candle |", "|---|---|---|---|---|---|---|---|---|",
      ...figs.map((f) =>
        `| ${f.id} | ${f.x} | ${cell(f.look.head)} | ${cell(f.look.garment)} | ${cell(f.look.prop)} | ${cell(f.look.build)} | ${f.cues.mud ? "yes" : "no"} | ${f.cues.rain ?? "–"} | ${f.cues.lantern === "none" ? "–" : f.cues.lantern} |`,
      ));
    for (const f of figs) {
      p(`**${f.id}.** ${f.seen}` + (f.heard ? `  \n*Overheard:* “${f.heard}”` : "  \n*Overheard:* nothing."));
    }
  }
  if (objs.length) {
    p("Things painted here:", ...objs.map((o) => `- **${o.id} — ${o.name}** (x ${o.x}). ${o.seen}`));
  }
}

p("## The document box");
for (const d of m.documents) {
  p(`### ${d.id}. ${d.title}`, `*${d.author}*`, ...d.entries.map((e) => `- **${e.id}** ${e.text}`));
}

p("## Answer sheets");
p("### Incident cards");
p("| Card | Title | People involved | Hour | Caused by card(s) | Verdict 天 / 人 / 鬼 |", "|---|---|---|---|---|---|",
  ...m.incidents.map((i) => `| ${i.id} | ${i.title} | | | | |`));
p("### Life slips", "One per person. Thirteen in all: twelve living and one who is not.");
p("| Name | Trade | Figures | Wanted today | What became of them |", "|---|---|---|---|---|",
  ...m.persons.map(() => "| | | | | |"));
p("Choices for *wanted today* (more are listed than are used):", ...m.vocab.wants.map((w) => `- ${w.text}`));
p("Choices for *what became of them*:", ...m.vocab.fates.map((w) => `- ${w.text}`));

p("## Under the lamp");
p("*Open only when stuck or finished.* The rhino-horn lamp shows these things and nothing else. Everything not listed looks the same under the lamp as without it.");
for (const f of m.figures.filter((x) => x.lamp).sort((a, b) => a.x - b.x)) {
  const where = m.zones.find((z) => z.id === f.zone).name;
  p(f.yinOnly
    ? `- **${f.id}** — a figure that is not there without the lamp. ${where}, x ${f.x}. ${cell(f.look.build)}; ${cell(f.look.head)}; ${cell(f.look.garment)}. ${f.lamp}`
    : `- **${f.id}** — ${f.lamp}`);
}
for (const o of m.objects.filter((x) => x.lamp)) p(`- **${o.id}** — ${o.lamp}`);

// ---------- Part B ----------
p("---", "# Part B — Solution", "**Stop here if you are playtesting.**", "---");

p("## What happened");
p(...m.incidents.map((i) =>
  `- **${i.id}, ${HOUR[i.hour]}.** ${i.truth}`));

p("## Incident cards, completed");
p("| Card | Title | People | Hour | Caused by | Verdict | The town believes |", "|---|---|---|---|---|---|---|",
  ...m.incidents.map((i) =>
    `| ${i.id} | ${i.title}${i.offScroll ? " *(not painted; from documents)*" : ""} | ${i.participants.map(nameOf).join(", ")} | ${HOUR[i.hour].split(" ")[0]} | ${i.causes.join(", ") || "none (root)"} | ${VERDICT[i.verdict]} | ${i.believed ? `${VERDICT[i.believed.verdict]}. ${cell(i.believed.note)}` : "–"} |`));

p("## Cause web");
p("```", ...m.incidents.map((i) => `${i.id} ${i.title}  <=  ${i.causes.join(" + ") || "(root)"}`), "```");

p("## Life slips, completed");
for (const person of m.persons) {
  const figs = m.figures.filter((f) => f.person === person.id).sort((a, b) => Object.keys(HOUR).indexOf(a.hour) - Object.keys(HOUR).indexOf(b.hour));
  p(`### ${person.name.pinyin} ${person.name.zh} — ${person.name.gloss}`,
    `- **Trade:** ${person.trade}`,
    `- **Figures, in order:** ${figs.map((f) => `${f.id} (${HOUR[f.hour].split(" ")[0]})${f.deadWhenPainted ? " — already dead" : ""}${f.yinOnly ? " — lamp only" : ""}`).join(" → ")}`,
    `- **Wanted today:** ${vocab(m.vocab.wants, person.want)}`,
    `- **What became of them:** ${vocab(m.vocab.fates, person.fate)}`,
    "", `> ${person.slipProse}`);
}

p("## Timeline by hour");
p("| Hour | Who is where |", "|---|---|",
  ...m.meta.hoursUsed.map((hr) => {
    const figs = m.figures.filter((f) => f.hour === hr).sort((a, b) => a.x - b.x);
    return `| ${HOUR[hr]} | ${figs.map((f) => `${personOf[f.person].name.pinyin} ${f.id} @${f.x}`).join("; ") || "nobody painted"} |`;
  }));

p("## Which documents can be trusted");
p("| Entry | Status |", "|---|---|",
  ...m.documents.flatMap((d) => d.entries.filter((e) => e.truth !== "true").map((e) => `| ${e.id} | ${e.truth} |`)));
p("Every entry not listed is true.");

p("## Derivation table");
p("Proof that every slot can be reached. Each line cites at least two things the player can see or read.");
const section = (title, filter) => {
  p(`### ${title}`, "| Answer | From | Reasoning |", "|---|---|---|",
    ...m.derivations.filter(filter).map((d) => `| ${d.target} | ${d.sources.join(", ")} | ${cell(d.reasoning)} |`));
};
section("Incident cards", (d) => d.target.startsWith("I"));
section("Life slips", (d) => d.target.startsWith("P_"));
section("Hard figures", (d) => d.target.startsWith("F"));

p("## Intended solve order", ...m.solveOrder.map((s, i) => `${i + 1}. ${s}`));
p("## Red herrings", ...m.redHerrings.map((s) => `- ${s}`));

const dest = resolve(here, "../docs/slice-mystery.md");
writeFileSync(dest, out.join("\n"));
console.log(`wrote ${dest} (${out.length} lines)`);
