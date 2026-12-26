// Consistency checks for a mystery data file.
// Usage: node tools/check-slice.mjs [path/to/mystery.json]
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const file = process.argv[2] ?? resolve(here, "../data/slice.json");
const m = JSON.parse(readFileSync(file, "utf8"));

const HOURS = ["zi", "chou", "yin", "mao", "chen", "si", "wu", "wei", "shen", "you", "xu", "hai"];
const VERDICTS = ["tian", "ren", "gui"];
const TRUTHS = ["true", "partial", "mistaken", "lie"];
const RAIN = ["hat", "cape", "umbrella", "awning", "indoors"];
const h = (x) => HOURS.indexOf(x);

const errors = [];
const err = (msg) => errors.push(msg);

const ids = (list) => new Set(list.map((x) => x.id));
const zoneIds = ids(m.zones);
const personIds = ids(m.persons);
const figureIds = ids(m.figures);
const objectIds = ids(m.objects);
const incidentIds = ids(m.incidents);
const entryIds = new Set(m.documents.flatMap((d) => d.entries.map((e) => e.id)));
const wantIds = ids(m.vocab.wants);
const fateIds = ids(m.vocab.fates);

// 1. Unique ids
for (const [label, list] of [
  ["zone", m.zones], ["person", m.persons], ["figure", m.figures],
  ["object", m.objects], ["incident", m.incidents], ["document", m.documents],
  ["doc entry", m.documents.flatMap((d) => d.entries)],
]) {
  const seen = new Set();
  for (const x of list) {
    if (seen.has(x.id)) err(`duplicate ${label} id ${x.id}`);
    seen.add(x.id);
  }
}

// 2. Persons
for (const p of m.persons) {
  if (!wantIds.has(p.want)) err(`${p.id}: unknown want ${p.want}`);
  if (!fateIds.has(p.fate)) err(`${p.id}: unknown fate ${p.fate}`);
  const figs = m.figures.filter((f) => f.person === p.id);
  if (figs.length < 2) err(`${p.id}: painted ${figs.length} time(s); every person needs at least 2`);
}

// 3. Figures: references, position, time cues
const zoneOf = Object.fromEntries(m.zones.map((z) => [z.id, z]));
const slot = new Map();
for (const f of m.figures) {
  if (!personIds.has(f.person)) err(`${f.id}: unknown person ${f.person}`);
  if (h(f.hour) < 0) err(`${f.id}: unknown hour ${f.hour}`);
  if (!m.meta.hoursUsed.includes(f.hour)) err(`${f.id}: hour ${f.hour} not in meta.hoursUsed`);
  const z = zoneOf[f.zone];
  if (!z) err(`${f.id}: unknown zone ${f.zone}`);
  else if (f.x < z.xFrom || f.x > z.xTo) err(`${f.id}: x=${f.x} outside zone ${z.id} (${z.xFrom}-${z.xTo})`);

  const key = `${f.person}@${f.hour}`;
  if (slot.has(key)) err(`${f.person} is painted twice in ${f.hour}: ${slot.get(key)} and ${f.id}`);
  slot.set(key, f.id);

  if (f.yinOnly) {
    if (!f.lamp) err(`${f.id}: lamp-only figure has no lamp text`);
    continue;
  }
  if (!f.seen) err(`${f.id}: no close-up text`);

  const inRain = f.hour === "wei";
  if (inRain && !RAIN.includes(f.cues.rain)) err(`${f.id}: painted in Wei but has no rain cue`);
  if (!inRain && f.cues.rain !== null) err(`${f.id}: has a rain cue outside Wei`);

  const afterRain = h(f.hour) >= h("shen");
  if (afterRain !== f.cues.mud) err(`${f.id}: mud=${f.cues.mud} but hour is ${f.hour}`);

  const afterDark = h(f.hour) >= h("you");
  if (afterDark && f.cues.lantern === "none") err(`${f.id}: after dark with no lantern`);
  if (!afterDark && f.cues.lantern !== "none") err(`${f.id}: lantern before You`);
  if (f.cues.lantern === "unlit" && !f.deadWhenPainted) err(`${f.id}: unlit lantern is reserved for the dead`);
}

// 4. Objects and documents
for (const o of m.objects) {
  const z = zoneOf[o.zone];
  if (!z) err(`${o.id}: unknown zone ${o.zone}`);
  else if (o.x < z.xFrom || o.x > z.xTo) err(`${o.id}: x=${o.x} outside zone ${z.id}`);
  if (o.hour && h(o.hour) < 0) err(`${o.id}: unknown hour ${o.hour}`);
}
for (const d of m.documents) {
  for (const e of d.entries) {
    if (!e.id.startsWith(d.id + ".")) err(`${e.id}: entry id should start with ${d.id}.`);
    if (!TRUTHS.includes(e.truth)) err(`${e.id}: unknown truth value ${e.truth}`);
  }
}

// 5. Incidents: references, ordering, participants are actually there
const incidentOf = Object.fromEntries(m.incidents.map((i) => [i.id, i]));
for (const i of m.incidents) {
  if (!zoneIds.has(i.zone)) err(`${i.id}: unknown zone ${i.zone}`);
  if (h(i.hour) < 0) err(`${i.id}: unknown hour ${i.hour}`);
  if (!VERDICTS.includes(i.verdict)) err(`${i.id}: unknown verdict ${i.verdict}`);
  if (i.believed && !VERDICTS.includes(i.believed.verdict)) err(`${i.id}: unknown believed verdict`);
  if (i.believed && i.believed.verdict === i.verdict) err(`${i.id}: believed verdict equals the true one`);
  for (const c of i.causes) {
    if (!incidentIds.has(c)) { err(`${i.id}: unknown cause ${c}`); continue; }
    if (c === i.id) err(`${i.id}: causes itself`);
    if (h(incidentOf[c].hour) > h(i.hour)) err(`${i.id}: cause ${c} happens later`);
  }
  for (const p of i.participants) {
    if (!personIds.has(p)) { err(`${i.id}: unknown participant ${p}`); continue; }
    if (i.offScroll) continue;
    const there = m.figures.some((f) => f.person === p && f.hour === i.hour && f.zone === i.zone);
    if (!there) err(`${i.id}: ${p} has no figure in ${i.zone} at ${i.hour}`);
  }
}
// cycle check
const state = {};
const visit = (id, path) => {
  if (state[id] === 2) return;
  if (state[id] === 1) { err(`cause cycle: ${[...path, id].join(" -> ")}`); return; }
  state[id] = 1;
  for (const c of incidentOf[id].causes) if (incidentOf[c]) visit(c, [...path, id]);
  state[id] = 2;
};
for (const i of m.incidents) visit(i.id, []);

// 6. Derivations: every slot covered, at least two sources, all sources exist
const isClue = (ref) => figureIds.has(ref) || objectIds.has(ref) || entryIds.has(ref);
const targets = new Map();
for (const d of m.derivations) {
  if (targets.has(d.target)) err(`derivation for ${d.target} given twice`);
  targets.set(d.target, d);
  const subject = d.target.split(".")[0];
  if (!incidentIds.has(subject) && !personIds.has(subject) && !figureIds.has(subject))
    err(`derivation ${d.target}: unknown subject`);
  if (new Set(d.sources).size < 2) err(`derivation ${d.target}: needs at least 2 distinct sources`);
  for (const s of d.sources) if (!isClue(s)) err(`derivation ${d.target}: unknown source ${s}`);
  if (!d.reasoning) err(`derivation ${d.target}: no reasoning`);
}
for (const i of m.incidents)
  for (const s of ["participants", "hour", "causes", "verdict"])
    if (!targets.has(`${i.id}.${s}`)) err(`no derivation for ${i.id}.${s}`);
for (const p of m.persons)
  for (const s of ["identity", "want", "fate"])
    if (!targets.has(`${p.id}.${s}`)) err(`no derivation for ${p.id}.${s}`);

// 7. Every clue is used somewhere, so nothing painted is dead weight
const used = new Set(m.derivations.flatMap((d) => d.sources));
const unused = [...figureIds, ...objectIds, ...entryIds].filter((x) => !used.has(x));

// Report
const living = m.figures.filter((f) => !f.yinOnly).length;
console.log(`${m.meta.section}`);
console.log(`  persons ${m.persons.length}, figures ${living} + ${m.figures.length - living} lamp-only, objects ${m.objects.length}`);
console.log(`  documents ${m.documents.length} (${entryIds.size} entries), incidents ${m.incidents.length}, derivations ${m.derivations.length}`);
const tally = { tian: 0, ren: 0, gui: 0 };
for (const i of m.incidents) tally[i.verdict]++;
console.log(`  verdicts: tian ${tally.tian}, ren ${tally.ren}, gui ${tally.gui}; contested ${m.incidents.filter((i) => i.believed).length}`);
if (unused.length) console.log(`  note: clues not cited by any derivation: ${unused.join(", ")}`);
if (errors.length) {
  console.log(`\nFAILED: ${errors.length} problem(s)`);
  for (const e of errors) console.log("  - " + e);
  process.exit(1);
}
console.log("\nOK: all checks passed");
