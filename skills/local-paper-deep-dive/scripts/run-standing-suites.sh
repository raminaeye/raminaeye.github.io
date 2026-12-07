#!/bin/sh
# Standing suites for the Feed Controls Space paper feed.
# Commands are the scripts defined in the space's package.json; run order per verification.md.
set -eu
cd ~/workspace/ts-spaces/feed-controls
bun run test:notation
bun run test:figure-gate
bun run test:repair-gate
bun run typecheck
