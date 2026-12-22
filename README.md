# rpgm-cheat-menu-ng

Cheat menu for RPG Maker MV games. Next generation of [RPGM_Cheat_Menu](https://github.com/Gren-95/RPGM_Cheat_Menu).

## Install into a game

Needs Node.js 18 or newer. No other dependencies.

```bash
node bin/cli.js install "/path/to/game"
node bin/cli.js uninstall "/path/to/game"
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
```

## License

GPL-3.0, see [LICENSE](LICENSE).
