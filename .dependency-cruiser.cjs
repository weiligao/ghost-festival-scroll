/**
 * Architecture rules, checked by `npm run lint:architecture` (in CI and on commit).
 *
 * Layers, lowest first:
 * - src/lib/      the rules of the game as pure functions; knows no section and no screen
 * - src/content/  the sections: story data, staging, names. Uses lib's types
 * - src/art/      draws figures and backdrops as SVG text. Pure, runs anywhere
 * - src/app/      the Next.js page, components, canvas and sound
 *
 * @type {import('dependency-cruiser').IConfiguration}
 */
module.exports = {
  forbidden: [
    {
      name: "no-circular",
      severity: "error",
      comment: "Import cycles make modules load in surprising orders and are hard to untangle later.",
      from: {},
      to: { circular: true },
    },
    {
      name: "lib-stays-pure",
      severity: "error",
      comment: "The rules must hold for any section and be testable without a browser.",
      from: { path: "^src/lib/", pathNot: "\\.test\\.tsx?$" },
      to: { path: "^src/(app|art|content)/" },
    },
    {
      name: "art-and-content-below-app",
      severity: "error",
      comment: "Story data and drawings don't know how they are shown.",
      from: { path: "^src/(art|content)/", pathNot: "\\.test\\.tsx?$" },
      to: { path: "^src/app/" },
    },
    {
      name: "lib-and-content-without-libraries",
      severity: "error",
      comment: "Rules, story data and drawings are plain TypeScript: no React, no PixiJS.",
      from: { path: "^src/(lib|art|content)/", pathNot: "\\.test\\.tsx?$" },
      to: { dependencyTypes: ["npm"] },
    },
    {
      name: "no-dev-dependencies-in-app-code",
      severity: "error",
      comment: "Dev dependencies aren't installed in production; only tests may use them.",
      from: { path: "^src/", pathNot: "\\.test\\.tsx?$" },
      to: { dependencyTypes: ["npm-dev"] },
    },
    {
      name: "not-to-unresolvable",
      severity: "error",
      comment: "Imports that don't resolve break the build.",
      from: {},
      to: { couldNotResolve: true },
    },
  ],
  options: {
    doNotFollow: { path: "node_modules" },
    exclude: { path: "^(\\.next|node_modules)/" },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: "tsconfig.json" },
    enhancedResolveOptions: {
      exportsFields: ["exports"],
      conditionNames: ["import", "require", "node", "default", "types"],
      mainFields: ["module", "main", "types", "typings"],
    },
    reporterOptions: {
      text: { highlightFocused: true },
    },
  },
};
