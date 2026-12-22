# rpgm_cheat_menu_ng

![Cheat Menu NG: the menu open on its item list](docs/images/banner.png)

[![ci](https://github.com/Gren-95/rpgm_cheat_menu_ng/actions/workflows/ci.yml/badge.svg)](https://github.com/Gren-95/rpgm_cheat_menu_ng/actions/workflows/ci.yml)
[![release](https://img.shields.io/github/v/release/Gren-95/rpgm_cheat_menu_ng)](https://github.com/Gren-95/rpgm_cheat_menu_ng/releases/latest)
[![downloads](https://img.shields.io/github/downloads/Gren-95/rpgm_cheat_menu_ng/total)](https://github.com/Gren-95/rpgm_cheat_menu_ng/releases)

A cheat menu for RPG Maker MV and MZ games. Press `1` in game. A rebuild of [emerladCoder's cheat menu](https://github.com/emerladCoder/RPG-Maker-MV-Cheat-Menu-Plugin).

- God mode, no clip and movement speed
- Gold, items, weapons and armors, with search
- Actor stats, EXP, states, name and profile
- Variables and switches, including typed text values
- Teleport to any map, with three saved positions
- Translate names yourself: open it in Google Translate with the translate icon (or copy it), then type your own name with the pencil. Saved in `cheat_translations.json` in the game folder, and search finds both
- Translate in bulk: on the Translations page, export all names (including characters and stats) to `cheat_names.json`, have an AI fill in the translations, then import the file. For an AI with a small context, pick 50, 100 or 200 names per file and do the `cheat_names_1.json`, `_2` and so on one at a time
- Pin any row with the star and use it from the Pinned page. Pins are kept in `cheat_pins.json` in the game folder
- Notes saved to `notes.txt` in the game folder, with Markdown preview (desktop games)

| Stats | Teleport |
| --- | --- |
| ![Actor stats page](docs/images/stats.png) | ![Teleport page](docs/images/teleport.png) |

The current menu has been tried in an MZ game, not yet in an MV one.

## Install into a game

### One line

Open a terminal in the game folder and run one of these. They download the latest release and install it there.

Windows (PowerShell):

```powershell
irm https://raw.githubusercontent.com/Gren-95/rpgm_cheat_menu_ng/main/install.ps1 | iex
```

Linux and macOS (needs Node.js 18 or newer):

```bash
curl -fsSL https://raw.githubusercontent.com/Gren-95/rpgm_cheat_menu_ng/main/install.sh | sh
```

To remove the menu:

```powershell
& ([scriptblock]::Create((irm https://raw.githubusercontent.com/Gren-95/rpgm_cheat_menu_ng/main/install.ps1))) uninstall
```

```bash
curl -fsSL https://raw.githubusercontent.com/Gren-95/rpgm_cheat_menu_ng/main/install.sh | sh -s -- uninstall
```

These run a script from the internet. You can read [install.ps1](install.ps1) and [install.sh](install.sh) first.

### In the browser

Open the [web installer](https://gren-95.github.io/rpgm_cheat_menu_ng/) in Chrome or Edge, choose the game folder and watch it install. The files are edited on your computer, nothing is uploaded.

### Windows

Download `rpgm-cheat-menu-ng.exe` from [Releases](https://github.com/Gren-95/rpgm_cheat_menu_ng/releases). Put it in the game folder and double click it, or drag the game folder onto it. No Node.js needed. The exe is not signed, so Windows may warn before running it.

### Linux and macOS

Needs Node.js 18 or newer. Clone the repo, then:

```bash
./cheat-menu.sh install "/path/to/game"
./cheat-menu.sh uninstall "/path/to/game"
```

The installer copies the plugin into the game and registers it in `plugins.js`, keeping the original as `plugins.js.bak`.

## Remove the menu

| Installed with | To remove it |
| --- | --- |
| Web installer | Press **Remove from a folder** and choose the game folder |
| Windows exe | Run it again the same way, type `R` and press `Enter`. Or run `rpgm-cheat-menu-ng.exe uninstall` in a terminal in the game folder |
| Shell script | `./cheat-menu.sh uninstall "/path/to/game"` |

Any of these also removes a menu installed by one of the others.

By hand: delete `Cheat_Menu.js` and `Cheat_Menu.css` from the game's `js/plugins` folder (`www/js/plugins` in many MV games), then delete the `Cheat_Menu` line from `js/plugins.js`. `plugins.js.bak` is the file as it was before the first install; copy it back only if the game has not been updated since.

Your `notes.txt`, `cheat_pins.json`, `cheat_translations.json` and `cheat_names*.json` are kept. Removing the menu does not undo cheats already stored in your save files, such as added gold or items. Copy your saves first if you may want to go back.

## In game

| Key | Action |
| --- | --- |
| `1` | Open or close the menu |
| `2` / `3` | Previous or next category |
| `F` | Search the current list |
| `` ` `` | Move the menu to another corner |
| `Esc` | Close the menu, or leave a text box |

Everything else is clicked. Typed values (variables, names, teleport target) are applied with `Enter`.

## Development

```bash
npm test
./scripts/build-exe.sh   # needs Bun, writes dist/rpgm-cheat-menu-ng.exe
```

## Releasing

Tag a commit on `main` and push the tag. GitHub builds the exe and publishes the release.

```bash
git tag v0.1.0
git push origin v0.1.0
```

## Credits and license

The original cheat menu is by [emerladCoder](https://github.com/emerladCoder). Their project states no license, so the GPL does not cover the plugin: see [NOTICE.md](NOTICE.md).
