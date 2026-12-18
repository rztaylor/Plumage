#!/usr/bin/env node
// Render the listing slides (docs/media/listing/slides.html), then the README hero made from two of
// them (docs/media/hero.html), with a headless Chromium, and check their size.
// The pages use the captures in docs/media/listing/captures/ (see docs/media/README.md).
//
// Usage: node scripts/render-media.mjs
// Needs libjpeg-turbo's cjpeg (brew install jpeg-turbo) and a Chromium-based browser: set CHROME to its executable, or install Google Chrome, Chromium,
// Brave or Playwright's headless shell (npx playwright install chromium-headless-shell).
// Fonts are the system's, so render on the same OS each time (macOS so far).
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const media = join(root, "docs", "media");

function findBrowser() {
  if (process.env.CHROME) return process.env.CHROME;
  const apps = [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
  ];
  const playwright = join(homedir(), "Library", "Caches", "ms-playwright");
  if (existsSync(playwright)) {
    const shells = readdirSync(playwright).filter((d) => d.startsWith("chromium_headless_shell-")).sort().reverse();
    for (const d of shells) {
      for (const arch of ["mac-arm64", "mac-x64"]) {
        apps.push(join(playwright, d, `chrome-headless-shell-${arch}`, "chrome-headless-shell"));
      }
    }
  }
  const found = apps.find((p) => existsSync(p));
  if (!found) throw new Error("No Chromium-based browser found. Set CHROME to one.");
  return found;
}

/** Width and height from a PNG's header. */
function pngSize(file) {
  const b = readFileSync(file);
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
}

const browser = findBrowser();

/** Draws url at width by height into out (a .png), and fails if the result is the wrong size or too big. */
function render(url, out, width, height, maxBytes) {
  execFileSync(browser, [
    "--headless",
    "--disable-gpu",
    "--hide-scrollbars",
    "--force-device-scale-factor=1",
    "--allow-file-access-from-files",
    `--window-size=${width},${height}`,
    "--virtual-time-budget=3000",
    `--screenshot=${out}`,
    url,
  ], { stdio: "ignore" });
  const [w, h] = pngSize(out);
  const bytes = statSync(out).size;
  const name = out.slice(root.length + 1);
  if (w !== width || h !== height) throw new Error(`${name} is ${w} by ${h}, not ${width} by ${height}`);
  if (bytes > maxBytes) throw new Error(`${name} is ${bytes} bytes, over ${maxBytes}`);
  console.log(`${name}  ${w}x${h}  ${(bytes / 1024).toFixed(0)} KB`);
}

// The slides first: the hero is made from two of them.
const slides = join(media, "listing", "slides.html");
const page = pathToFileURL(slides).href;
const ids = [...readFileSync(slides, "utf8").matchAll(/<section class="slide[^"]*" id="slide-([\w-]+)"/g)].map((m) => m[1]);
for (const id of ids) {
  // The directory accepts up to 5 MB per image.
  render(`${page}?slide=${id}`, join(media, "listing", `slide-${id}.png`), 1200, 800, 5 * 1024 * 1024);
}

// The hero goes in the README, so it is kept small as a JPEG (libjpeg-turbo's cjpeg, which writes no metadata).
const heroPng = join(media, "hero.png");
render(pathToFileURL(join(media, "hero.html")).href, heroPng, 1800, 600, 4 * 1024 * 1024);
const heroJpg = join(media, "hero.jpg");
execFileSync("cjpeg", ["-quality", "86", "-progressive", "-optimize", "-outfile", heroJpg, heroPng]);
rmSync(heroPng);
const heroBytes = statSync(heroJpg).size;
if (heroBytes > 300 * 1024) throw new Error(`docs/media/hero.jpg is ${heroBytes} bytes, over 300 KB`);
console.log(`docs/media/hero.jpg  ${(heroBytes / 1024).toFixed(0)} KB`);
console.log(`Rendered with ${browser}`);
