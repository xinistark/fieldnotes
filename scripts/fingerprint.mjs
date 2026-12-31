#!/usr/bin/env node
/**
 * Rebuild content-hashed CSS bundles and JS files.
 *
 * Edit the source stylesheets and scripts in the repo root, then run:
 *   node scripts/fingerprint.mjs
 *
 * The script writes /fp/*, updates every HTML page and sw.js,
 * and records the mapping in fp/manifest.json.
 * Commit the generated files. Drag-and-drop deploys serve this folder as-is.
 */
import { createHash } from "node:crypto";
import { mkdirSync, readdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "fp");

const bundles = {
  home: ["portfolio.css", "nav.css", "theme.css"],
  page: ["site.css", "nav.css", "theme.css"],
  write: ["write.css", "nav.css", "theme.css"],
  workspace: ["styles.css", "theme.css"]
};

const pageBundle = {
  "index.html": "home",
  "project.html": "home",
  "updates.html": "home",
  "write.html": "write",
  "workspace.html": "workspace"
};

const scripts = [
  "app.js", "cloud.js", "data.js", "hero.js", "landscapes.js", "nav.js",
  "particles.js", "portfolio.js", "posts.js", "project.js", "publish.js",
  "site-boot.js", "site.js", "sources.js", "works-data.js", "write.js", "books.js", "reader.js"
];

const hash = text => createHash("sha256").update(text).digest("hex").slice(0, 10);

const esbuild = process.env.ESBUILD_BINARY || "esbuild";
const canMinify = spawnSync(esbuild, ["--version"], { encoding: "utf8" }).status === 0;
if (!canMinify) {
  console.warn("esbuild not found; generated CSS and JS will not be minified. Install esbuild or set ESBUILD_BINARY.");
}
function minify(content, loader) {
  if (!canMinify) return content;
  const result = spawnSync(esbuild, [
    "--minify", "--charset=utf8", "--legal-comments=inline", "--log-level=warning",
    "--loader=" + loader
  ], { input: content, encoding: "utf8", maxBuffer: 20 * 1024 * 1024 });
  if (result.status !== 0) throw new Error("Minification failed: " + (result.stderr || result.error));
  return result.stdout;
}

mkdirSync(outDir, { recursive: true });
for (const name of readdirSync(outDir)) {
  if (name !== "manifest.json") unlinkSync(join(outDir, name));
}

const manifest = { bundles: {}, scripts: {} };

for (const [name, files] of Object.entries(bundles)) {
  const css = files.map(file => `/* ${file} */\n${readFileSync(join(root, file), "utf8").trim()}\n`).join("\n");
  const minCss = minify(css, "css");
  const file = `${name}.${hash(minCss)}.css`;
  writeFileSync(join(outDir, file), minCss);
  manifest.bundles[name] = `/fp/${file}`;
}

for (const name of scripts) {
  const source = minify(readFileSync(join(root, name), "utf8"), "js");
  const file = `${name.replace(/\.js$/, "")}.${hash(source)}.js`;
  writeFileSync(join(outDir, file), source);
  manifest.scripts[name] = `/fp/${file}`;
}

writeFileSync(join(outDir, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");

const htmlFiles = readdirSync(root).filter(name => name.endsWith(".html"));
for (const name of htmlFiles) {
  const bundle = manifest.bundles[pageBundle[name] || "page"];
  let html = readFileSync(join(root, name), "utf8");
  html = html.replace(/[ \t]*<link rel="stylesheet" href="[^"]+">\s*/g, "");
  if (!html.includes("</title>")) throw new Error(`${name} is missing </title>`);
  html = html.replace("</title>", `</title>\n  <link rel="stylesheet" href="${bundle}">`);
  html = html.replace(/\ssrc="\/(?:fp\/)?([A-Za-z0-9-]+)(?:\.[a-f0-9]{10})?\.js(?:\?v=[^"]*)?"/g, (match, base) => {
    const hashed = manifest.scripts[`${base}.js`];
    if (!hashed) throw new Error(`${name} references unknown script ${base}.js`);
    return ` src="${hashed}"`;
  });
  writeFileSync(join(root, name), html);
}

const swPath = join(root, "sw.js");
let sw = readFileSync(swPath, "utf8");
const core = [
  "/", "/index.html", "/blog.html", "/article.html", "/works.html", "/about.html",
  "/guestbook.html", "/project.html", "/updates.html", "/workspace.html", "/write.html", "/404.html",
  ...Object.values(manifest.bundles),
  ...Object.values(manifest.scripts),
  "/assets/landscapes/lake-mirror.webp", "/assets/landscapes/forest-path.webp",
  "/assets/landscapes/river-mist.webp", "/assets/landscapes/peaks-snow.webp",
  "/assets/landscapes/lake-dusk.webp", "/assets/fonts/poem-wenkai.woff2",
  "/assets/og-cover.jpg",
  "/shelves", "/shelves.html", "/read", "/read.html",
  ...readdirSync(join(root, "books")).filter(name => name.endsWith(".json")).sort().map(name => "/books/" + name),
  ...readdirSync(join(root, "assets", "books")).sort().map(name => "/assets/books/" + name),
  "/assets/icon-192.png"
];
const block = `/* fp:start */\nconst CORE = ${JSON.stringify(core, null, 2)};\n/* fp:end */`;
if (!sw.includes("/* fp:start */") || !sw.includes("/* fp:end */")) {
  throw new Error("sw.js is missing fingerprint markers");
}
sw = sw.replace(/\/\* fp:start \*\/[\s\S]*?\/\* fp:end \*\//, block);
writeFileSync(swPath, sw);

console.log("Wrote", Object.keys(manifest.bundles).length, "stylesheets and", scripts.length, "scripts");
for (const [name, href] of Object.entries(manifest.bundles)) console.log(name, href);
