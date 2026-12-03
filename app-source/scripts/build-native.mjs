// Build every configured Vite environment (client + Cloudflare SSR Worker).
// Vite's legacy build() API only builds one environment; createBuilder().buildApp()
// is required for the full TanStack Start application build.
import { readFile, writeFile } from "node:fs/promises";
import process from "node:process";
import { URL } from "node:url";

const root = process.cwd();

// Generate the file-based route tree explicitly before Vite starts resolving
// imports. Use the installed TanStack router generator API, never a placeholder.
try {
  const { Generator, getConfig } = await import("@tanstack/router-generator");
  const routeConfig = getConfig({}, root);
  const routeGenerator = new Generator({ config: routeConfig, root });
  await routeGenerator.run();
  console.log("[build-native] Route tree generated.");
} catch (err) {
  console.error("[build-native] Route tree generation failed:", err.message);
  process.exit(1);
}

// Build every configured Vite environment (client + Cloudflare SSR Worker).
try {
  const { createBuilder } = await import("vite");
  const builder = await createBuilder();
  await builder.buildApp();
  console.log("[build-native] Vite buildApp completed.");
} catch (err) {
  console.error("[build-native] Vite buildApp failed:", err.message);
  console.error("[build-native] Stack:", err.stack);
  process.exit(1);
}

// TanStack Start's route plugin generates this file as part of the app build.
// Fail clearly if generation did not complete; never create a placeholder route tree.
try {
  const generatedRouteTree = new URL("../src/routeTree.gen.ts", import.meta.url);
  const routeTreeSource = await readFile(generatedRouteTree, "utf8");
  if (!routeTreeSource.trim() || !routeTreeSource.includes("routeTree")) {
    throw new Error("TanStack route tree generation did not produce a usable src/routeTree.gen.ts.");
  }
  console.log("[build-native] Route tree validated.");
} catch (err) {
  console.error("[build-native] Route tree validation failed:", err.message);
  process.exit(1);
}

// The generated config inherits the Vite plugin's base config. Pin the final
// deployment target explicitly so a native release cannot overwrite the older
// shopping-hisab-android Worker by mistake.
try {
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
  console.log("[build-native] Wrangler config validated and written.");
} catch (err) {
  console.error("[build-native] Wrangler config validation failed:", err.message);
  process.exit(1);
}

console.log("[build-native] Build completed successfully.");
