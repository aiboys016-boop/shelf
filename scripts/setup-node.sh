#!/usr/bin/env bash
# SHEF. — Node provisioning (Astro 7 needs Node >= 22.22; sandbox ships v20).
# Node lives in ~/.local/node26 which is excluded from workspace snapshots, so
# simply re-run this script at the start of a session if `node -v` < 22.22.
#
# Usage:
#   bash scripts/setup-node.sh        # ensure a modern Node exists
#   source scripts/setup-node.sh      # the same, and also put it on $PATH
set -euo pipefail

NODE_VER="v26.12.0"
DEST="$HOME/.local/node26"

if ! "$DEST/bin/node" --version >/dev/null 2>&1; then
  echo "[setup-node] installing Node $NODE_VER → $DEST"
  TMP="$(mktemp -d)"
  curl -fsSL -o "$TMP/node.tar.xz" "https://nodejs.org/dist/${NODE_VER}/node-${NODE_VER}-linux-x64.tar.xz"
  tar -xf "$TMP/node.tar.xz" -C "$TMP"
  mkdir -p "$(dirname "$DEST")"
  rm -rf "$DEST"
  mv "$TMP/node-${NODE_VER}-linux-x64" "$DEST"
  rm -rf "$TMP"
fi

export PATH="$DEST/bin:$PATH"
echo "[setup-node] $(node --version) ready"
