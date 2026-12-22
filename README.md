# rpgm-cheat-menu-ng

Cheat menu for RPG Maker MV games. Next generation of [RPGM_Cheat_Menu](https://github.com/Gren-95/RPGM_Cheat_Menu).

## Install into a game

### Windows

Download `rpgm-cheat-menu-ng.exe` from [Releases](https://github.com/Gren-95/rpgm-cheat-menu-ng/releases). Put it in the game folder and double click it, or drag the game folder onto it. No Node.js needed. The exe is not signed, so Windows may warn before running it.

To remove the menu, run `rpgm-cheat-menu-ng.exe uninstall` in a terminal in the game folder.

### Linux and macOS

Needs Node.js 18 or newer. Clone the repo, then:

```bash
./cheat-menu.sh install "/path/to/game"
./cheat-menu.sh uninstall "/path/to/game"
```

The installer copies the plugin into the game and registers it in `plugins.js`, keeping the original as `plugins.js.bak`.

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

## License

GPL-3.0, see [LICENSE](LICENSE).
