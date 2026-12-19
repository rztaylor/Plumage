#!/usr/bin/env node
// Install the built plugin (main.js, manifest.json, styles.css) into test-vault and every vault in
// media-vaults/, in <vault>/.obsidian/plugins/plumage/. Those folders are gitignored, so nothing here is
// committed, and the vault's own data.json there is left alone.
//
// On macOS and Linux each file is a relative symbolic link to the repository's copy, so a rebuild shows
// straight away. Windows makes symbolic links only in Developer Mode or as an administrator, so there the
// files are copied: run this again after each build, or keep it running with --watch.
//
//   npm run vaults                      after npm run build
//   npm run vaults -- --watch           copy again whenever a file changes (with npm run dev)
//   npm run vaults -- --copy | --link   choose copies or links on any platform
import { copyFileSync, existsSync, lstatSync, mkdirSync, readdirSync, readlinkSync, renameSync, rmSync, symlinkSync, watch } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const FILES = ["main.js", "manifest.json", "styles.css"];
const args = process.argv.slice(2);
const unknown = args.filter((a) => !["--copy", "--link", "--watch"].includes(a));
if (unknown.length || (args.includes("--copy") && args.includes("--link"))) {
  console.error("Usage: node scripts/vaults.mjs [--copy | --link] [--watch]");
  process.exit(2);
}
const link = args.includes("--link") || (!args.includes("--copy") && process.platform !== "win32");
const watching = args.includes("--watch");

/** test-vault, then each folder of media-vaults/ that is an Obsidian vault. */
function vaults() {
  const media = join(root, "media-vaults");
  const found = [join(root, "test-vault")];
  for (const name of readdirSync(media).sort()) {
    if (existsSync(join(media, name, ".obsidian"))) found.push(join(media, name));
  }
  return found;
}

/** The entry at path, without following a link, or undefined. */
function entry(path) {
  try {
    return lstatSync(path);
  } catch {
    return undefined;
  }
}

/** Puts one file into one vault. Returns what it did, for the summary. */
function install(file, vault) {
  const source = join(root, file);
  const dest = join(vault, ".obsidian", "plugins", "plumage", file);
  mkdirSync(dirname(dest), { recursive: true });
  const target = relative(dirname(dest), source);
  const current = entry(dest);
  if (link) {
    if (current?.isSymbolicLink() && resolve(dirname(dest), readlinkSync(dest)) === source) return "linked";
    // Make the link beside the file, then move it over: if links are not allowed, the file stays as it was.
    const temp = `${dest}.plumage-new`;
    rmSync(temp, { force: true });
    symlinkSync(target, temp, "file");
    renameSync(temp, dest);
    return "linked";
  }
  if (current?.isSymbolicLink()) rmSync(dest);
  copyFileSync(source, dest);
  return "copied";
}

function installAll() {
  const missing = FILES.filter((f) => !existsSync(join(root, f)));
  if (missing.length) {
    console.error(`Missing ${missing.join(", ")}: run npm run build first.`);
    return false;
  }
  for (const vault of vaults()) {
    let did = "";
    try {
      for (const file of FILES) did = install(file, vault);
    } catch (err) {
      if (link && (err.code === "EPERM" || err.code === "EACCES")) {
        console.error("Could not make a symbolic link. On Windows that needs Developer Mode or an administrator; run without --link to copy.");
        process.exit(1);
      }
      throw err;
    }
    console.log(`${did} ${FILES.join(", ")} into ${relative(root, vault).replaceAll("\\", "/")}`);
  }
  return true;
}

if (!installAll() && !watching) process.exit(1);

if (watching) {
  if (link) console.log("Links follow every rebuild already; watching anyway.");
  let timer;
  const again = () => {
    clearTimeout(timer);
    // esbuild and editors write in several steps: wait for them to finish.
    timer = setTimeout(installAll, 200);
  };
  // Watch the folder, not the files: a build replaces main.js, which ends a watch on the file itself.
  watch(root, (_event, name) => {
    if (name && FILES.includes(name)) again();
  });
  console.log("Watching main.js, manifest.json and styles.css. Ctrl+C to stop.");
}
