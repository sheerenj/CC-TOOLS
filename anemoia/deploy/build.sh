#!/bin/sh
# Cloudflare Pages build for the Anemoia brand portal.
# Cloudflare Workers Builds: build command `sh anemoia/deploy/build.sh`, deploy command `npx wrangler deploy --config anemoia/deploy/wrangler.jsonc`,
# build watch paths include `anemoia/*` and `shared/*` (other tools in this repo never trigger a deploy).
# Keeps the repo layout (anemoia/ next to shared/) so the tools' relative paths keep working.
set -e
rm -rf dist-anemoia
mkdir -p dist-anemoia
cp -R anemoia dist-anemoia/anemoia
cp -R shared dist-anemoia/shared
rm -rf dist-anemoia/anemoia/deploy
cp anemoia/deploy/_redirects anemoia/deploy/_headers dist-anemoia/
echo "built: $(du -sh dist-anemoia | cut -f1)"
