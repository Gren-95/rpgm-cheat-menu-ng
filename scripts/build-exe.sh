#!/bin/sh
# Builds dist/rpgm-cheat-menu-ng.exe (needs Bun: https://bun.sh)
set -eu
cd -- "$(dirname -- "$0")/.."
bun build --compile --minify --target=bun-windows-x64 src/exe.mjs --outfile dist/rpgm-cheat-menu-ng.exe
