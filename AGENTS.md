# Agent instructions

## Project overview

Cheat menu plugin for RPG Maker MV and MZ games, with installers for it.

- **Tech stack:** plain JavaScript and CSS, Node 18+ for the installer and tests, Bun only to build the Windows exe. No dependencies, no build step for the plugin
- **Primary language:** JavaScript
- **Architecture:** one in-game plugin plus several installers that share how `plugins.js` is edited

| Path | What it is |
| --- | --- |
| `plugin/` | The menu that runs inside the game |
| `src/plugins-list.js` | Editing of `plugins.js`, shared by the Node and web installers |
| `src/installer.js`, `bin/cli.js` | Node installer and its command line |
| `src/exe.mjs`, `src/exe-args.js` | Windows exe entry point |
| `web/` | Browser installer, published to GitHub Pages |
| `install.sh`, `install.ps1`, `cheat-menu.sh` | Script installers |

## Commands

```bash
npm test                                   # all tests
node bin/cli.js install "<game folder>"    # try the menu in a game; use a copy of the game
./scripts/build-exe.sh                     # dist/rpgm-cheat-menu-ng.exe, needs Bun
./scripts/build-site.sh                    # dist/site, the web installer
```

## Rules for the plugin

- The game loads it as a single classic script: no modules, no packages, MV and MZ must both keep working
- Show game text with `textContent`, never `innerHTML`
- Keep typing, clicks and scrolling inside the menu away from the game (see the overlay event listeners)
- The menu refreshes every second: register changing values with `Cheat_Menu.bind` so typed text and scroll position survive
- Rows are built with `Cheat_Menu.row`; page, actor and id form the key for pins and translations, so renaming a page orphans them
- Player files (`notes.txt`, `cheat_pins.json`, `cheat_translations.json`, `cheat_names*.json`) sit in the game folder. Never overwrite one that could not be read, and keep them on uninstall
- Desktop-only features check `typeof require == "function"`; games can also run in a browser

## Rules for installers

- A wrong edit of `plugins.js` stops the game from starting. Match the `$plugins` declaration only: plugin settings contain `[]` and code. Add a test for every new case
- Keep the first `plugins.js.bak`
- The web installer and the Node installer must behave the same

## Testing

Tests load the plugin in a `vm` context with stubbed globals, so they do not prove it works in a game. For changes to the menu, also try it in a real MV or MZ game and say which was tried.

## Releases

Pushing a `v*` tag builds the exe and publishes the release. Do not commit binaries. `install.sh` and `install.ps1` install the latest release, not `main`. A push to `main` publishes the web installer.

## License

The plugin is based on emerladCoder's work, which has no license. Keep the credit, and do not describe `plugin/` as GPL. See `NOTICE.md`.

## Writing

No em or en dashes in the README or other user-facing text.
