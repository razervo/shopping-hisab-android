// Build every configured Vite environment (client + Cloudflare SSR Worker).
// Vite's legacy build() API only builds one environment; createBuilder().buildApp()
// is required for the full TanStack Start application build.
import { readFile, writeFile } from "node:fs/promises";
import process from "node:process";
import { URL } from "node:url";

// Generate the file-based route tree explicitly before Vite starts resolving
// imports. Use the installed TanStack router generator API, never a placeholder.
const { Generator, getConfig } = await import("@tanstack/router-generator");
const root = process.cwd();
const routeConfig = getConfig({}, root);
const routeGenerator = new Generator({ config: routeConfig, root });
await routeGenerator.run();

// Build every configured Vite environment (client + Cloudflare SSR Worker).
const { createBuilder } = await import("vite");
const builder = await createBuilder();
await builder.buildApp();

// TanStack Start's route plugin generates this file as part of the app build.
// Fail clearly if generation did not complete; never create a placeholder route tree.
const generatedRouteTree = new URL("../src/routeTree.gen.ts", import.meta.url);
const routeTreeSource = await readFile(generatedRouteTree, "utf8");
if (!routeTreeSource.trim() || !routeTreeSource.includes("routeTree")) {
  throw new Error("TanStack route tree generation did not produce a usable src/routeTree.gen.ts.");
}

// The generated config inherits the Vite plugin's base config. Pin the final
// deployment target explicitly so a native release cannot overwrite the older
// shopping-hisab-android Worker by mistake.
const configPath = new URL("../dist/server/wrangler.json", import.meta.url);
const config = JSON.parse(await readFile(configPath, "utf8"));
if (!Array.isArray(config.d1_databases) || !config.d1_databases.some((database) => database.binding === "DB")) {
  throw new Error("Native Worker config is missing the DB binding; refusing to deploy.");
}
if (!config.ai?.binding) {
  throw new Error("Native Worker config is missing the AI binding; refusing to deploy.");
}
// Do not rewrite config.name here; preview upload overrides its target via --name.
await writeFile(configPath, `${JSON.stringify(config, null, 2)}\n`);
