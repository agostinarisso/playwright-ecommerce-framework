#!/bin/sh
# Runs the visual tests in the official Playwright container, on the same platform as CI.
# The container is temporary, publishes no ports and joins no custom network.
set -eu

VERSION=$(node -p "require('@playwright/test/package.json').version")

docker run --rm --init \
  --name pw-visual-tests \
  --platform linux/amd64 \
  --shm-size=1g --memory=3g --cpus=3 \
  --volume "$PWD":/work \
  --volume /work/node_modules \
  --workdir /work \
  "mcr.microsoft.com/playwright:v${VERSION}-noble" \
  sh -c 'npm ci --silent && npx playwright test tests/visual "$@"' visual "$@"
