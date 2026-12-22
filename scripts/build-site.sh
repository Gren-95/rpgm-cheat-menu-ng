#!/bin/sh
# Assembles the web installer in dist/site
set -eu
cd -- "$(dirname -- "$0")/.."
rm -rf dist/site
mkdir -p dist/site
cp web/* src/plugins-list.js plugin/Cheat_Menu.js plugin/Cheat_Menu.css docs/images/banner.png dist/site/
