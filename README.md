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

The menu uses the window skin, font and text colors of the game it is installed in.

Press `1` to open or close the menu. The number keys shown next to each entry activate it. Press the backtick key to move the menu.

Items, weapons, armors, variables, switches and teleport maps have a search box: click it or press `F`, type a name or id, then press `Enter` or click a result. Variable values and actor name, nickname and profile can be typed in directly and applied with `Enter`.

## Development

```bash
npm test
```

## License

GPL-3.0, see [LICENSE](LICENSE).
