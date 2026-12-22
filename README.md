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

Press `1` to open or close the menu. The number keys shown next to each entry activate it. Press the backtick key to move the menu.

## Development

```bash
npm test
```

## License

GPL-3.0, see [LICENSE](LICENSE).
