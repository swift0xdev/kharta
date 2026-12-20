#!/usr/bin/env node
/**
 * Stages a minimal, 100% offline runtime bundle into apps/desktop/runtime/
 * for electron-builder extraResources (Windows Setup.exe & macOS .dmg).
 */
import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const OUT = resolve(ROOT, "apps", "desktop", "runtime");
const APPS = ["shell", "studio", "intel-hub", "zellige-lab", "explorer", "mobility", "fiscal-lab"];

async function readPkgJson(pkgDir) {
  return JSON.parse(await readFile(join(pkgDir, "package.json"), "utf8"));
}

async function resolveInternalClosure(rootPkgName) {
  const pkgDirs = new Map();
  const entries = await readdir(join(ROOT, "packages"), { withFileTypes: true });
  for (const e of entries) {
    if (!e.isDirectory()) continue;
    const p = join(ROOT, "packages", e.name);
    if (!existsSync(join(p, "package.json"))) continue;
    const json = await readPkgJson(p);
    pkgDirs.set(json.name, { dir: p, folder: e.name, json });
  }

  const visited = new Set();
  const queue = [rootPkgName];
  while (queue.length > 0) {
    const name = queue.shift();
    if (visited.has(name)) continue;
    const info = pkgDirs.get(name);
    if (!info) continue;
    visited.add(name);
    const deps = { ...(info.json.dependencies ?? {}) };
    for (const depName of Object.keys(deps)) {
      if (depName.startsWith("@kharta/") && !visited.has(depName)) {
        queue.push(depName);
      }
    }
  }
  return [...visited].map((name) => pkgDirs.get(name)).filter(Boolean);
}

async function copyAppAssets(appName) {
  const srcApp = join(ROOT, "apps", appName);
  const dstApp = join(OUT, "apps", appName);
  await mkdir(dstApp, { recursive: true });
  if (existsSync(join(srcApp, "index.html"))) {
    await cp(join(srcApp, "index.html"), join(dstApp, "index.html"));
  }
  if (existsSync(join(srcApp, "dist"))) {
    await cp(join(srcApp, "dist"), join(dstApp, "dist"), { recursive: true });
  }
  if (existsSync(join(srcApp, "src"))) {
    const srcFiles = await readdir(join(srcApp, "src"), { withFileTypes: true });
    const dstSrc = join(dstApp, "src");
    for (const f of srcFiles) {
      if (f.isFile() && /\.(css|svg|png|jpg|jpeg|webp|json|woff2?)$/i.test(f.name)) {
        await mkdir(dstSrc, { recursive: true });
        await cp(join(srcApp, "src", f.name), join(dstSrc, f.name));
      }
    }
  }
  if (existsSync(join(srcApp, "assets"))) {
    await cp(join(srcApp, "assets"), join(dstApp, "assets"), { recursive: true });
  }
}

async function main() {
  console.log("[prepare-desktop] Cleaning apps/desktop/runtime...");
  await rm(OUT, { recursive: true, force: true });
  await mkdir(join(OUT, "scripts"), { recursive: true });
  await mkdir(join(OUT, "packages", "server"), { recursive: true });
  await mkdir(join(OUT, "vendor-kharta"), { recursive: true });

  await writeFile(
    join(OUT, "package.json"),
    JSON.stringify({ name: "kharta-desktop-runtime", version: "0.9.1", private: true, type: "module" }, null, 2)
  );

  // 1. Unified server launcher
  await cp(join(ROOT, "scripts", "serve-all.mjs"), join(OUT, "scripts", "serve-all.mjs"));

  // 2. Internal @kharta/* dependency closure for @kharta/server
  // Staged under vendor-kharta (not node_modules) so electron-builder never strips it during extraResources copy.
  const closure = await resolveInternalClosure("@kharta/server");
  console.log(`[prepare-desktop] Staging ${closure.length} @kharta/* runtime packages...`);
  for (const pkg of closure) {
    const dest = join(OUT, "vendor-kharta", pkg.folder);
    await mkdir(dest, { recursive: true });
    await cp(join(pkg.dir, "package.json"), join(dest, "package.json"));
    if (existsSync(join(pkg.dir, "dist"))) {
      await cp(join(pkg.dir, "dist"), join(dest, "dist"), { recursive: true });
    }
    if (existsSync(join(pkg.dir, "data"))) {
      await cp(join(pkg.dir, "data"), join(dest, "data"), { recursive: true });
    }
  }

  // Mirror @kharta/server dist where scripts/serve-all.mjs imports ../packages/server/dist/index.js
  await cp(join(ROOT, "packages", "server", "package.json"), join(OUT, "packages", "server", "package.json"));
  await cp(join(ROOT, "packages", "server", "dist"), join(OUT, "packages", "server", "dist"), { recursive: true });

  // Mirror verified data directories expected by scripts/serve-all.mjs (/data/* & /intel/*)
  await cp(join(ROOT, "packages", "data", "data"), join(OUT, "packages", "data", "data"), { recursive: true });
  await cp(join(ROOT, "packages", "data-intel", "data"), join(OUT, "packages", "data-intel", "data"), { recursive: true });

  // 3. All 6 web applications
  for (const app of APPS) {
    await copyAppAssets(app);
  }
  console.log(`[prepare-desktop] Staged ${APPS.length} web apps into ${OUT}`);
}

main().catch((err) => {
  console.error("[prepare-desktop] FAILED:", err);
  process.exit(1);
});
