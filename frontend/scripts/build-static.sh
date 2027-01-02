#!/usr/bin/env bash
# Static export for GitHub Pages (shreyashgondane.com/lab/glassbox). Output: frontend/out
# The /share/<date> image route needs a server, so it is set aside for this build only.
set -euo pipefail
cd "$(dirname "$0")/.."
export STATIC_EXPORT=1 MSYS_NO_PATHCONV=1
export NEXT_BASE_PATH="${NEXT_BASE_PATH:-/lab/glassbox}"
export NEXT_PUBLIC_BASE_PATH="$NEXT_BASE_PATH"
export NEXT_PUBLIC_SITE_URL="${NEXT_PUBLIC_SITE_URL:-https://shreyashgondane.com}"
export NEXT_PUBLIC_API_URL="${NEXT_PUBLIC_API_URL:-https://api.shreyashgondane.com}"
export NEXT_PUBLIC_WS_URL="${NEXT_PUBLIC_WS_URL:-wss://api.shreyashgondane.com/ws/signals}"
mv app/share ../.share.static-off
trap 'mv ../.share.static-off app/share' EXIT
npx next build
