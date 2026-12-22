const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const SOURCE = fs.readFileSync(path.join(__dirname, '../plugin/Cheat_Menu.js'), 'utf8');

function loadPlugin() {
  const element = () => ({ style: {}, addEventListener() {}, remove() {}, children: [] });
  const context = vm.createContext({
    document: { createElement: element, head: { appendChild() {} }, body: { appendChild() {} } },
    window: { addEventListener() {} },
    DataManager: { loadGame() {}, setupNewGame() {}, saveGame() {} },
    SoundManager: { playSystemSound() {} },
    setInterval: () => 1,
    clearInterval() {},
  });
  vm.runInContext(SOURCE, context);
  return context;
}

for (const stat of ['hp', 'mp', 'tp']) {
  for (const [number, expected] of [[4, 0], [5, 1]]) {
    test(`"All: Party ${stat.toUpperCase()} to ${expected}" sets ${expected}`, () => {
      const { Cheat_Menu } = loadPlugin();
      let actual;
      Cheat_Menu[`set_party_${stat}`] = (value) => { actual = value; };
      Cheat_Menu[`party_${stat}_cheat_${number}`]();
      assert.strictEqual(actual, expected);
    });
  }
}

test('saved positions and teleport target do not change the new-game defaults', () => {
  const context = loadPlugin();
  const { Cheat_Menu } = context;
  context.$gameMap = { mapId: () => 7 };
  context.$gamePlayer = { x: 3, y: 4 };
  context.$gameActors = { _data: [] };
  context.$gameSystem = {};
  Cheat_Menu.reset_values();
  Cheat_Menu.update_menu = () => {};
  Cheat_Menu.save_position(0);
  Cheat_Menu.teleport_location.x = 9;
  assert.strictEqual(Cheat_Menu.initial_values.saved_positions[0].m, -1);
  assert.strictEqual(Cheat_Menu.initial_values.teleport_location.x, 0);
});
