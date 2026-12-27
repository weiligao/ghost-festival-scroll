// Lets a plain Node script import the game's own TypeScript, so that a playtest uses the
// real rules and not a copy. Node strips the types itself; this adds what the bundler
// otherwise does: "@/" paths, imports without an extension, and JSON.
import { existsSync, readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath } from "node:url";

const SRC = new URL("../../src/", import.meta.url);

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/") || specifier.startsWith("./") || specifier.startsWith("../")) {
      const url = specifier.startsWith("@/")
        ? new URL(specifier.slice(2), SRC)
        : new URL(specifier, context.parentURL ?? import.meta.url);
      const typescript = new URL(`${url.href}.ts`);
      if (existsSync(typescript)) {
        return nextResolve(typescript.href, context);
      }
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (url.endsWith(".json")) {
      const source = `export default ${readFileSync(fileURLToPath(url), "utf8")};`;
      return { format: "module", source, shortCircuit: true };
    }
    return nextLoad(url, context);
  },
});
