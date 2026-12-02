# AGENTS.md — shopping-hisab-android

## Where things live
- The app is in `app-source/` (TanStack Start + Vite + React 19, JS only). Root `package.json` is only the Bubblewrap/Android helper.
- Preview target is the Cloudflare Worker `shopping-hisab-native.hasimabd13.workers.dev` (D1 `shopping-hisab-native`).

## Local dev is NOT possible in this sandbox
- `npm run dev` (and `wrangler --local`) fail: the bundled `workerd` binary is glibc and dies with `__res_init: symbol not found` on musl/proot. `apk add gcompat` does not fix it.
- The Cloudflare Vite plugin also refuses to boot without `CLOUDFLARE_API_TOKEN` because the `ai` binding is remote-only.
- So: verify with `npm run lint` + `npm run build:native`, and preview by deploying (see below). Do not burn time retrying dev servers.

## How to preview / deploy
- Push to `main` → `.github/workflows/deploy-shopping-hisab-native.yml` runs lint, all test suites, `npm run build:native`, D1 migrations, then `wrangler deploy`. Needs the repo secret `CLOUDFLARE_API_TOKEN`.
- The workflow's first step is `npm run lint`, so a lint error blocks the deploy — always run lint before pushing.
- `app-source/wrangler.local.jsonc` + `WRANGLER_CONFIG` in `vite.config.js` exist for local runs; CI leaves the var unset and uses `wrangler.native.jsonc`.
- Committing requires the GitHub account to be connected in Source Control; the sandbox terminal has no git repo and no token.
- Build output (`app-source/dist/`, `.wrangler/`, `.tanstack/`) is gitignored — never commit it. PolyDev's snapshot git keeps artifacts until you rebuild and remove them from the pending commit.
- Local dev is NOT possible in this sandbox — see "How to preview / deploy".
