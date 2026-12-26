// Consistency checks for a section data file.
// Usage: node scripts/check-story.mjs [path/to/section.json]
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const file = process.argv[2] ?? resolve(here, "../src/content/section1.json");
const m = JSON.parse(readFileSync(file, "utf8"));

const errors = [],
  warnings = [];
const err = (s) => errors.push(s),
  warn = (s) => warnings.push(s);
const ids = (l) => new Set(l.map((x) => x.id));
const by = (l) => Object.fromEntries(l.map((x) => [x.id, x]));

const zones = by(m.zones),
  persons = by(m.persons),
  moments = by(m.moments);
const slotIds = new Set(m.meta.slots.map((s) => s.id));
const entryIds = new Set(m.documents.flatMap((d) => d.entries.map((e) => e.id)));
const clueIds = new Set([...ids(m.portraits), ...ids(m.moments), ...entryIds]);

// unique ids
for (const [label, list] of [
  ["zone", m.zones],
  ["person", m.persons],
  ["portrait", m.portraits],
  ["moment", m.moments],
  ["document", m.documents],
  ["entry", m.documents.flatMap((d) => d.entries)],
  ["death", m.deaths],
  ["scene", m.scenes],
]) {
  const seen = new Set();
  for (const x of list) {
    if (seen.has(x.id)) {
      err(`duplicate ${label} id ${x.id}`);
    }
    seen.add(x.id);
  }
}

const inZone = (o) => {
  const z = zones[o.zone];
  if (!z) {
    return err(`${o.id}: unknown zone ${o.zone}`);
  }
  if (o.x < z.xFrom || o.x > z.xTo) {
    err(`${o.id}: x=${o.x} outside ${z.id} (${z.xFrom}-${z.xTo})`);
  }
};

// portraits: one per townsperson, none for the painter, outsiders have no person
for (const s of m.portraits) {
  inZone(s);
  if (s.outsider) {
    if (s.person !== null) {
      err(`${s.id}: outsider must have no person`);
    }
    continue;
  }
  if (!persons[s.person]) {
    err(`${s.id}: unknown person ${s.person}`);
  }
}
for (const p of m.persons) {
  const n = m.portraits.filter((s) => s.person === p.id).length;
  if (p.noPortrait ? n !== 0 : n !== 1) {
    err(`${p.id}: has ${n} painted portrait(s)`);
  }
  const ms = m.moments.filter((t) => t.person === p.id);
  if (ms.length < 2) {
    err(`${p.id}: only ${ms.length} moment(s) under the lamp`);
  }
}

// moments: place, slot, one place per person per slot, nobody alive after death
const deathOf = Object.fromEntries(m.deaths.map((d) => [d.victim, d]));
for (const t of m.moments) {
  inZone(t);
  if (!persons[t.person]) {
    err(`${t.id}: unknown person ${t.person}`);
  }
  if (!slotIds.has(t.slot)) {
    err(`${t.id}: unknown slot ${t.slot}`);
  }
  if (!t.seen) {
    err(`${t.id}: nothing to see`);
  }
  const d = deathOf[t.person];
  if (d && t.slot > d.slot && !t.body) {
    err(`${t.id}: ${t.person} appears alive after dying in slot ${d.slot}`);
  }
  if (t.body && !(d && t.slot > d.slot)) {
    err(`${t.id}: marked as a body but the person is not yet dead`);
  }
}
for (const p of m.persons) {
  const ms = m.moments.filter((t) => t.person === p.id).sort((a, b) => a.slot - b.slot);
  for (let i = 1; i < ms.length; i++) {
    if (ms[i].slot === ms[i - 1].slot) {
      err(`${p.id} is in two moments in slot ${ms[i].slot}: ${ms[i - 1].id}, ${ms[i].id}`);
    } else if (Math.abs(ms[i].x - ms[i - 1].x) / (ms[i].slot - ms[i - 1].slot) > 60) {
      warn(`${p.id} moves far between ${ms[i - 1].id} and ${ms[i].id}`);
    }
  }
}

// documents
for (const d of m.documents) {
  for (const e of d.entries) {
    if (!e.id.startsWith(`${d.id}.`)) {
      err(`${e.id}: should start with ${d.id}.`);
    }
    if (!["true", "partial", "mistaken", "lie"].includes(e.truth)) {
      err(`${e.id}: bad truth value`);
    }
    if (e.on && e.on !== "all" && !m.portraits.some((x) => x.id === e.on) && !m.moments.some((x) => x.id === e.on)) {
      err(`${e.id}: label is on unknown figure ${e.on}`);
    }
    if (e.on && !d.hint) {
      err(`${e.id}: only earlier viewers leave labels on the scroll`);
    }
  }
}

// deaths
for (const d of m.deaths) {
  const t = moments[d.moment];
  if (!persons[d.victim]) {
    err(`${d.id}: unknown victim`);
  }
  if (!t || t.person !== d.victim || t.slot !== d.slot || t.zone !== d.zone) {
    err(`${d.id}: death moment does not match victim, slot and zone`);
  }
  if (d.verdict === "deliberate") {
    if (!d.responsible) {
      err(`${d.id}: deliberate but nobody responsible`);
    } else if (!m.moments.some((x) => x.person === d.responsible && x.slot === d.slot && x.zone === d.zone)) {
      err(`${d.id}: ${d.responsible} is not at the scene at that moment`);
    }
  } else if (d.verdict === "mischance") {
    if (d.responsible) {
      err(`${d.id}: mischance but someone is named responsible`);
    }
  } else {
    err(`${d.id}: unknown verdict`);
  }
  const led = moments[d.ledBy];
  if (!led) {
    err(`${d.id}: unknown ledBy moment`);
  } else if (led.slot >= d.slot) {
    err(`${d.id}: cause is not earlier than the death`);
  }
  for (const id of d.ledByAlso ?? []) {
    if (!moments[id]) {
      err(`${d.id}: unknown ledByAlso moment ${id}`);
    } else if (moments[id].slot >= d.slot) {
      err(`${d.id}: accepted cause ${id} is not earlier than the death`);
    }
  }
}

// scenes cover every painted townsperson and every death exactly once
const count = {};
for (const sc of m.scenes) {
  if (!zones[sc.zone]) {
    err(`${sc.id}: unknown zone`);
  }
  for (const p of sc.slips) {
    if (!persons[p]) {
      err(`${sc.id}: unknown person ${p}`);
    }
    count[p] = (count[p] ?? 0) + 1;
  }
  for (const d of sc.deaths) {
    count[d] = (count[d] ?? 0) + 1;
  }
}
for (const p of m.persons) {
  if (!p.noPortrait && count[p.id] !== 1) {
    err(`${p.id}: in ${count[p.id] ?? 0} scenes`);
  }
}
for (const d of m.deaths) {
  if (count[d.id] !== 1) {
    err(`${d.id}: in ${count[d.id] ?? 0} scenes`);
  }
}

// settling a scene shows its people's life text: before the deaths are solved it must be the early one
for (const sc of m.scenes) {
  if (sc.deaths.length === 0) {
    for (const p of sc.slips) {
      if (!persons[p]?.lifeEarly) {
        err(`${p}: settled in ${sc.id}, before the deaths, and has no lifeEarly`);
      }
    }
  }
}

// derivations: every answer has a proof from at least two things the player can see or read
const targets = new Map();
for (const d of m.derivations) {
  if (targets.has(d.target)) {
    err(`derivation ${d.target} given twice`);
  }
  targets.set(d.target, d);
  if (new Set(d.sources).size < 2) {
    err(`derivation ${d.target}: fewer than 2 sources`);
  }
  for (const s of d.sources) {
    if (!clueIds.has(s)) {
      err(`derivation ${d.target}: unknown source ${s}`);
    }
  }
}
for (const p of m.persons) {
  if (!p.noPortrait && !targets.has(`${p.id}.identity`)) {
    err(`no derivation for ${p.id}.identity`);
  }
}
for (const d of m.deaths) {
  for (const k of ["verdict", "ledBy"]) {
    if (!targets.has(`${d.id}.${k}`)) {
      err(`no derivation for ${d.id}.${k}`);
    }
  }
  if (d.responsible && !targets.has(`${d.id}.responsible`)) {
    err(`no derivation for ${d.id}.responsible`);
  }
}
for (const a of m.anomalies) {
  for (const s of a.sources) {
    if (!clueIds.has(s)) {
      err(`anomaly ${a.id}: unknown source ${s}`);
    }
  }
}

const used = new Set([...m.derivations.flatMap((d) => d.sources), ...m.anomalies.flatMap((a) => a.sources)]);
const unused = [...clueIds].filter((x) => !used.has(x));

console.log(m.meta.section);
console.log(
  `  people ${m.persons.length} (${m.persons.filter((p) => !p.noPortrait).length} painted), portraits ${m.portraits.length} (${m.portraits.filter((s) => s.outsider).length} outsider)`,
);
console.log(
  `  moments under the lamp ${m.moments.length}, documents ${m.documents.length} (${entryIds.size} entries), deaths ${m.deaths.length}, derivations ${m.derivations.length}`,
);
if (unused.length) {
  console.log(`  not cited by any proof: ${unused.join(", ")}`);
}
for (const w of warnings) {
  console.log(`  warning: ${w}`);
}
if (errors.length) {
  console.log(`\nFAILED: ${errors.length} problem(s)`);
  for (const e of errors) {
    console.log(`  - ${e}`);
  }
  process.exit(1);
}
console.log("\nOK: all checks passed");
