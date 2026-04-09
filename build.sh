#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

echo "==> Installing dependencies..."
pnpm install --frozen-lockfile

echo "==> Building frontend..."
pnpm build

echo "==> Building Tauri release..."
pnpm tauri build

echo ""
echo "==> Build complete."
echo "    .app bundle : src-tauri/target/release/bundle/macos/Prompty.app"
echo "    .dmg        : src-tauri/target/release/bundle/dmg/Prompty_*.dmg"
