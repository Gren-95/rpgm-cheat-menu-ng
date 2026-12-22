#!/bin/sh
# Installs the cheat menu from the latest release into a game folder (default: the current one).
#   curl -fsSL https://raw.githubusercontent.com/Gren-95/rpgm_cheat_menu_ng/main/install.sh | sh
#   ... | sh -s -- uninstall
#   ... | sh -s -- install "/path/to/game"

# wrapped in a function so that a cut off download runs nothing
main() {
    set -eu
    repo="https://github.com/Gren-95/rpgm_cheat_menu_ng"

    if ! command -v node >/dev/null 2>&1; then
        echo "Node.js 18 or newer is required: https://nodejs.org" >&2
        exit 1
    fi

    latest=$(curl -fsSL -o /dev/null -w '%{url_effective}' "$repo/releases/latest")
    work=$(mktemp -d)
    trap 'rm -rf "$work"' EXIT
    curl -fsSL "$repo/archive/refs/tags/${latest##*/}.tar.gz" | tar -xz -C "$work" --strip-components=1
    node "$work/bin/cli.js" "${1:-install}" "${2:-.}"
}

main "$@"
