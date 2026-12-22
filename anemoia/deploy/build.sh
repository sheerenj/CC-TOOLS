#!/bin/sh
# Cloudflare Pages build for the Anemoia brand portal.
# Dashboard settings: build command `sh anemoia/deploy/build.sh`, output directory `dist-anemoia`,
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
