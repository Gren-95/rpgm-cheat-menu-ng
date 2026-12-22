#!/bin/sh
# Usage: ./cheat-menu.sh <install|uninstall> <game folder>
set -eu

if ! command -v node >/dev/null 2>&1; then
    echo "Node.js 18 or newer is required: https://nodejs.org" >&2
    exit 1
fi

exec node "$(dirname -- "$(readlink -f -- "$0")")/bin/cli.js" "$@"
