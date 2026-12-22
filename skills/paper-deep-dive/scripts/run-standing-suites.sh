#!/bin/sh
# Run standing validation suites for the feed-controls paper deep-dive space.
# Usage: sh skills/paper-deep-dive/scripts/run-standing-suites.sh [path-to-feed-controls]
set -eu
SPACE_DIR="${1:-.}"
cd "$SPACE_DIR"
bun run test:notation
bun run test:figure-gate
bun run test:repair-gate
bun run typecheck
