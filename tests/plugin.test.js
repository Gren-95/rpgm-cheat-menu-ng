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

test('search matches by name or id and skips unnamed entries', () => {
  const { Cheat_Menu } = loadPlugin();
  const names = [null, 'Potion', 'Hi-Potion', '', 'Ether'];
  const ids = (query) => Array.from(Cheat_Menu.search(names, query), (match) => match.id);
  assert.deepStrictEqual(ids('potion'), [1, 2]);
  assert.deepStrictEqual(ids('4'), [4]);
  assert.deepStrictEqual(ids('  '), []);
});

test('typed variable values become numbers unless the variable holds text', () => {
  const { Cheat_Menu } = loadPlugin();
  assert.strictEqual(Cheat_Menu.parse_value('42', 0), 42);
  assert.strictEqual(Cheat_Menu.parse_value('north gate', 0), 'north gate');
  assert.strictEqual(Cheat_Menu.parse_value('42', 'old text'), '42');
  assert.strictEqual(Cheat_Menu.parse_value('', 5), '');
});

test('stepping a text variable leaves it unchanged', () => {
  const context = loadPlugin();
  let value = 'abc';
  context.$dataSystem = { variables: ['', 'Name'] };
  context.$gameVariables = { value: () => value, setValue: (id, next) => { value = next; } };
  context.Cheat_Menu.set_variable(1, 10);
  assert.strictEqual(value, 'abc');
});

test('game text is escaped before it is shown', () => {
  const { Cheat_Menu } = loadPlugin();
  assert.strictEqual(Cheat_Menu.escape_html('<b a="1">&'), '&lt;b a=&quot;1&quot;&gt;&amp;');
});
