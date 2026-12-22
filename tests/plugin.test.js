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

test('every party button does what its label says', () => {
  const { Cheat_Menu } = loadPlugin();
  const calls = [];
  for (const stat of ['hp', 'mp', 'tp']) {
    Cheat_Menu[`set_party_${stat}`] = (value, alive) => calls.push(`${stat} ${value} ${alive}`);
    Cheat_Menu[`recover_party_${stat}`] = (alive) => calls.push(`${stat} Full ${alive}`);
  }
  for (const action of Cheat_Menu.party_actions()) {
    calls.length = 0;
    action.run();
    const [stat, target] = action.group.split(': ');
    assert.deepStrictEqual(calls, [`${stat.toLowerCase()} ${action.label} ${target === 'Alive members'}`]);
  }
});

test('saved positions and teleport target do not change the new-game defaults', () => {
  const context = loadPlugin();
  const { Cheat_Menu } = context;
  context.$gameMap = { mapId: () => 7 };
  context.$gamePlayer = { x: 3, y: 4 };
  context.$gameActors = { _data: [] };
  context.$gameSystem = {};
  Cheat_Menu.reset_values();
  Cheat_Menu.save_position(0);
  Cheat_Menu.teleport_location.x = 9;
  assert.strictEqual(Cheat_Menu.initial_values.saved_positions[0].m, -1);
  assert.strictEqual(Cheat_Menu.initial_values.teleport_location.x, 0);
});

test('search matches by name or id', () => {
  const { Cheat_Menu } = loadPlugin();
  assert.ok(Cheat_Menu.matches('Hi-Potion', 2, 'potion'));
  assert.ok(Cheat_Menu.matches('Ether', 4, '4'));
  assert.ok(Cheat_Menu.matches('Ether', 4, '  '));
  assert.ok(!Cheat_Menu.matches('Ether', 4, 'potion'));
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

test('notes live in the game folder, above www for MV', () => {
  const { Cheat_Menu } = loadPlugin();
  assert.strictEqual(Cheat_Menu.notes_path(path, '/games/mv/www/index.html'), '/games/mv/notes.txt');
  assert.strictEqual(Cheat_Menu.notes_path(path, '/games/mz/index.html'), '/games/mz/notes.txt');
});

test('markdown blocks are recognised', () => {
  const { Cheat_Menu } = loadPlugin();
  const blocks = JSON.parse(JSON.stringify(Cheat_Menu.markdown_blocks('# Title\n\nfirst\nsecond\n- a\n- [x] b\n1. c\n> d\n---\n```\n# not a heading\n```')));
  assert.deepStrictEqual(blocks, [
    { tag: 'h1', text: 'Title' },
    { tag: 'p', text: 'first\nsecond' },
    { tag: 'li', list: 'ul', text: 'a' },
    { tag: 'li', list: 'ul', text: '\u2611 b' },
    { tag: 'li', list: 'ol', text: 'c' },
    { tag: 'blockquote', text: 'd' },
    { tag: 'hr', text: '' },
    { tag: 'pre', text: '# not a heading' },
  ]);
});

test('markdown emphasis and code are split out, html stays text', () => {
  const { Cheat_Menu } = loadPlugin();
  const parts = JSON.parse(JSON.stringify(Cheat_Menu.markdown_inline('a **b** *c* `*d*` <img> snake_case_name')));
  assert.deepStrictEqual(parts, [
    { tag: '', text: 'a ' }, { tag: 'strong', text: 'b' }, { tag: '', text: ' ' }, { tag: 'em', text: 'c' },
    { tag: '', text: ' ' }, { tag: 'code', text: '*d*' }, { tag: '', text: ' <img> snake_case_name' },
  ]);
});

function loadWithFiles(files) {
  const context = loadPlugin();
  context.require = (name) => name === 'path' ? path : {
    readFileSync: (file) => { if (!(file in files)) throw Object.assign(new Error('missing'), { code: 'ENOENT' }); return files[file]; },
    writeFileSync: (file, text) => { files[file] = text; },
    readdirSync: (folder) => Object.keys(files).filter((file) => path.dirname(file) === folder).map((file) => path.basename(file)),
    unlinkSync: (file) => { delete files[file]; },
  };
  context.process = { mainModule: { filename: '/game/index.html' } };
  return context;
}

test('pins are saved in the game folder and read back', () => {
  const files = {};
  const first = loadWithFiles(files).Cheat_Menu;
  first.toggle_pin('Items||3');
  first.toggle_pin('Switches||7');
  first.toggle_pin('Items||3');
  assert.deepStrictEqual(JSON.parse(files['/game/cheat_pins.json']), ['Switches||7']);
  assert.ok(loadWithFiles(files).Cheat_Menu.is_pinned('Switches||7'));
});

test('a damaged pin file is not overwritten', () => {
  const files = { '/game/cheat_pins.json': '{oops' };
  const { Cheat_Menu } = loadWithFiles(files);
  Cheat_Menu.toggle_pin('Items||3');
  assert.strictEqual(files['/game/cheat_pins.json'], '{oops');
});

test('translations are saved per game, and an empty one removes the entry', () => {
  const files = {};
  const first = loadWithFiles(files).Cheat_Menu;
  first.set_translation('Variables||4', '  Gold found ');
  first.set_translation('Items||2', 'Potion');
  first.set_translation('Items||2', '');
  assert.deepStrictEqual(JSON.parse(files['/game/cheat_translations.json']), { 'Variables||4': 'Gold found' });
  assert.strictEqual(loadWithFiles(files).Cheat_Menu.translation('Variables||4'), 'Gold found');
  assert.strictEqual(first.translation('Items||2'), '');
});

test('the translate address carries the whole name', () => {
  const { Cheat_Menu } = loadPlugin();
  const url = new URL(Cheat_Menu.translate_url('金币 & 好感度#1'));
  assert.strictEqual(url.searchParams.get('text'), '金币 & 好感度#1');
  assert.strictEqual(url.searchParams.get('tl'), 'en');
});

function loadGameNames(files) {
  const context = loadWithFiles(files);
  context.$dataItems = [null, { name: '药水' }, { name: '' }];
  context.$dataWeapons = [null];
  context.$dataArmors = [null];
  context.$dataMapInfos = [null, { name: '港口' }];
  context.$dataActors = [null];
  context.$dataSystem = { variables: ['', '金币'], switches: ['', ''], terms: { params: [] } };
  return context.Cheat_Menu;
}

test('export lists every named entry and keeps translations already there', () => {
  const files = { '/game/cheat_names.json': JSON.stringify({ entries: { 'Teleport||1': { original: '港口', translation: 'Harbor' } } }) };
  const Cheat_Menu = loadGameNames(files);
  Cheat_Menu.set_translation('Items||1', 'Potion');
  assert.strictEqual(Cheat_Menu.export_names(), 3);
  assert.deepStrictEqual(JSON.parse(files['/game/cheat_names.json']).entries, {
    'Items||1': { original: '药水', translation: 'Potion' },
    'Variables||1': { original: '金币', translation: '' },
    'Teleport||1': { original: '港口', translation: 'Harbor' },
  });
});

test('import takes filled in translations only', () => {
  const entries = { 'Items||1': { original: '药水', translation: 'Potion' }, 'Variables||1': { original: '金币', translation: ' ' }, bogus: { translation: 'x' } };
  const files = { '/game/cheat_names.json': JSON.stringify({ entries }) };
  const Cheat_Menu = loadGameNames(files);
  assert.strictEqual(Cheat_Menu.import_names(), 1);
  assert.deepStrictEqual(JSON.parse(files['/game/cheat_translations.json']), { 'Items||1': 'Potion' });
});

test('a broken names file is neither imported nor overwritten', () => {
  const files = { '/game/cheat_names.json': '{oops' };
  const Cheat_Menu = loadGameNames(files);
  assert.throws(() => Cheat_Menu.import_names(), { name: 'SyntaxError' });
  assert.throws(() => Cheat_Menu.export_names(), { name: 'SyntaxError' });
  assert.strictEqual(files['/game/cheat_names.json'], '{oops');
});

test('export covers character and stat names, and they can be imported', () => {
  const files = {};
  const context = loadWithFiles(files);
  context.$dataItems = context.$dataWeapons = context.$dataArmors = context.$dataMapInfos = [null];
  context.$dataActors = [null, { name: '勇者', nickname: '新人', profile: '旅人' }, { name: '魔法使い', nickname: '', profile: '' }];
  context.$dataSystem = { variables: [''], switches: [''], terms: { params: ['最大HP', '最大MP'] } };
  assert.deepStrictEqual({ ...context.Cheat_Menu.all_names() }, {
    'Actors||1': '勇者', 'Actors||2': '魔法使い', 'Nicknames||1': '新人', 'Profiles||1': '旅人', 'Params||0': '最大HP', 'Params||1': '最大MP',
  });
  files['/game/cheat_names.json'] = JSON.stringify({ entries: { 'Actors||1': { translation: 'Hero' }, 'Params||0': { translation: 'Max HP' } } });
  assert.strictEqual(context.Cheat_Menu.import_names(), 2);
  assert.strictEqual(context.Cheat_Menu.shown_name('Actors||1', '勇者', '勇者'), 'Hero');
  assert.strictEqual(context.Cheat_Menu.shown_name('Actors||1', 'Renamed', '勇者'), 'Renamed');
});

test('export splits into parts, import reads all of them, and old parts are cleared', () => {
  const files = {};
  const Cheat_Menu = loadGameNames(files);
  const parts = () => Object.keys(files).filter((file) => file.includes('cheat_names')).sort();
  assert.strictEqual(Cheat_Menu.export_names(2), 3);
  assert.deepStrictEqual(parts(), ['/game/cheat_names_1.json', '/game/cheat_names_2.json']);
  const second = JSON.parse(files['/game/cheat_names_2.json']);
  second.entries['Teleport||1'].translation = 'Harbor';
  files['/game/cheat_names_2.json'] = JSON.stringify(second);
  assert.strictEqual(Cheat_Menu.import_names(), 1);
  Cheat_Menu.export_names(0);
  assert.deepStrictEqual(parts(), ['/game/cheat_names.json']);
  assert.strictEqual(JSON.parse(files['/game/cheat_names.json']).entries['Teleport||1'].translation, 'Harbor');
});
