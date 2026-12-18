#!/usr/bin/env node
// Run Obsidian's lint rules (eslint-plugin-obsidianmd), as the community directory's scan does, on src/.
// They cannot run in the project itself: typescript-eslint does not support the project's TypeScript 7.
// So this copies src/, tsconfig.json, manifest.json and LICENSE into a scratch folder, installs eslint 9,
// typescript-eslint 8, TypeScript 6 and the plugin there, and lints with the plugin's recommended config.
// Exit code: 0 with no errors (warnings are reported), 1 with errors.
//
//   node scripts/obsidian-lint.mjs [--keep]    --keep leaves the scratch folder, for a second look
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { execFileSync, spawnSync } from "node:child_process";

const root = resolve(import.meta.dirname, "..");
const keep = process.argv.includes("--keep");
const dir = mkdtempSync(join(tmpdir(), "plugin-obsidian-lint-"));
const npm = process.platform === "win32" ? "npm.cmd" : "npm";

const DEPS = {
  eslint: "^9",
  "typescript-eslint": "^8",
  typescript: "^6",
  "eslint-plugin-obsidianmd": "^0.6",
  obsidian: "latest",
  "@codemirror/state": "^6",
  "@codemirror/view": "^6",
  "@types/node": "^24",
};

// The directory's scan is stricter than the published rule no-static-styles-assignment: it also flags
// setCssProps({ "background-color": value }) with a computed value. Only custom properties (--name) pass.
const STYLE_CALL = /\.setCss(?:Props|Styles)\(\{/g;
const PLAIN_KEY = /^\s*(?:"([a-z][\w-]*)"|'([a-z][\w-]*)'|([a-z]\w*))\s*:/;
/** The text of each top-level entry of the object literal that opens at `from`. */
function topLevelEntries(text, from) {
  const entries = [];
  let depth = 0, quote = "", entry = "";
  for (let i = from; i < text.length; i++) {
    const c = text[i];
    if (quote) {
      if (c === "\\") i++;
      else if (c === quote) quote = "";
      if (depth === 1) entry += c;
      continue;
    }
    if (c === '"' || c === "'" || c === "`") quote = c;
    if ("({[".includes(c)) depth++;
    if (")}]".includes(c)) depth--;
    if (depth === 0) break;
    if (depth === 1 && c === ",") (entries.push(entry), (entry = ""));
    else if (!(depth === 1 && c === "{" && i === from)) entry += c;
  }
  return [...entries, entry];
}
let strict = 0;
for (const file of readdirSync(join(root, "src"), { recursive: true }).filter((f) => f.endsWith(".ts"))) {
  const text = readFileSync(join(root, "src", file), "utf8");
  for (const call of text.matchAll(STYLE_CALL)) {
    for (const entry of topLevelEntries(text, call.index + call[0].length - 1)) {
      const key = PLAIN_KEY.exec(entry);
      if (!key) continue;
      const line = text.slice(0, call.index).split("\n").length;
      console.error(`src/${file}:${line}  error  "${key[1] ?? key[2] ?? key[3]}" set directly; use a custom property (--name) and CSS  directory-scan/no-static-styles-assignment`);
      strict++;
    }
  }
}
if (strict) process.exitCode = 1;

try {
  for (const f of ["src", "tsconfig.json", "manifest.json", "LICENSE"]) cpSync(join(root, f), join(dir, f), { recursive: true });
  writeFileSync(join(dir, "package.json"), JSON.stringify({ name: "plugin-obsidian-lint", private: true, type: "module", devDependencies: DEPS }, null, 2));
  writeFileSync(join(dir, "eslint.config.mjs"), `import tseslint from "typescript-eslint";
import obsidianmd from "eslint-plugin-obsidianmd";

export default tseslint.config(
  ...obsidianmd.configs.recommended,
  {
    files: ["src/**/*.ts"],
    languageOptions: { parser: tseslint.parser, parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname } },
  },
);
`);
  console.log(`Installing the lint tools in ${dir} …`);
  execFileSync(npm, ["install", "--silent", "--no-audit", "--no-fund"], { cwd: dir, stdio: "inherit" });
  const run = spawnSync(join(dir, "node_modules", ".bin", "eslint"), ["src"], { cwd: dir, stdio: "inherit" });
  process.exitCode = strict ? 1 : (run.status ?? 1);
} finally {
  if (keep) console.log(`Scratch folder kept: ${dir}`);
  else rmSync(dir, { recursive: true, force: true });
}
