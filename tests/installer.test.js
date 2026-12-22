const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { installCheatMenu, uninstallCheatMenu } = require('../src/installer');

const PLUGINS_JS = '// Generated\nvar $plugins =\n[\n{"name":"A","status":true,"description":"","parameters":{}}\n];\n';

async function makeGame(layout, content = PLUGINS_JS) {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'cmng-'));
  await fs.mkdir(path.join(root, path.dirname(layout)), { recursive: true });
  await fs.writeFile(path.join(root, layout), content);
  return root;
}

test('install copies plugin files and registers once', async () => {
  const root = await makeGame('www/js/plugins.js');
  await installCheatMenu(root);
  const second = await installCheatMenu(root);
  const content = await fs.readFile(path.join(root, 'www/js/plugins.js'), 'utf8');
  assert.strictEqual(content.match(/Cheat_Menu/g).length, 1);
  assert.ok(content.includes('},\n{"name":"Cheat_Menu"'));
  assert.strictEqual(second.alreadyRegistered, true);
  await fs.access(path.join(root, 'www/js/plugins/Cheat_Menu.js'));
  assert.strictEqual(await fs.readFile(path.join(root, 'www/js/plugins.js.bak'), 'utf8'), PLUGINS_JS);
});

test('install supports empty arrays and MZ layout', async () => {
  const root = await makeGame('js/plugins.js', 'var $plugins =\n[\n];\n');
  await installCheatMenu(root);
  assert.ok((await fs.readFile(path.join(root, 'js/plugins.js'), 'utf8')).includes('{"name":"Cheat_Menu"'));
});

test('uninstall restores plugins.js and removes files', async () => {
  const root = await makeGame('www/js/plugins.js');
  await installCheatMenu(root);
  await uninstallCheatMenu(root);
  assert.strictEqual(await fs.readFile(path.join(root, 'www/js/plugins.js'), 'utf8'), PLUGINS_JS);
  await assert.rejects(fs.access(path.join(root, 'www/js/plugins/Cheat_Menu.js')));
});

test('uninstall removes a trailing entry cleanly', async () => {
  const root = await makeGame('www/js/plugins.js', '[\n{"name":"A"},\n{"name":"Cheat_Menu","status":true}\n];\n');
  await uninstallCheatMenu(root);
  assert.strictEqual(await fs.readFile(path.join(root, 'www/js/plugins.js'), 'utf8'), '[\n{"name":"A"}\n];\n');
});

test('missing plugins.js is reported', async () => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'cmng-'));
  await assert.rejects(installCheatMenu(root), /plugins\.js not found/);
});

test('install finds plugins.js in a nested game folder and ignores backup copies', async () => {
  const root = await makeGame('Outer/Game/www/js/plugins.js');
  await fs.mkdir(path.join(root, 'Outer/Game/www/js/!backup'), { recursive: true });
  await fs.writeFile(path.join(root, 'Outer/Game/www/js/!backup/plugins.js'), PLUGINS_JS);
  await installCheatMenu(root);
  const content = await fs.readFile(path.join(root, 'Outer/Game/www/js/plugins.js'), 'utf8');
  assert.strictEqual(content.match(/Cheat_Menu/g).length, 1);
  await fs.access(path.join(root, 'Outer/Game/www/js/plugins/Cheat_Menu.js'));
});

test('install leaves empty arrays inside plugin settings alone', async () => {
  const before = 'var $plugins =\n[\n{"name":"A","parameters":{"list":"[]","code":"const goods = [];"}}\n];\n';
  const root = await makeGame('js/plugins.js', before);
  await installCheatMenu(root);
  const content = await fs.readFile(path.join(root, 'js/plugins.js'), 'utf8');
  assert.ok(content.startsWith('var $plugins =\n[\n{"name":"A","parameters":{"list":"[]","code":"const goods = [];"}},\n{"name":"Cheat_Menu"'));
});
