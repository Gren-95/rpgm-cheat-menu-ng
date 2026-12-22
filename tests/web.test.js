const test = require('node:test');
const assert = require('node:assert');
const { install, uninstall } = require('../web/installer');

// in-memory stand-in for the browser's directory handles
function directory(tree) {
  const missing = () => Object.assign(new Error('missing'), { name: 'NotFoundError' });
  const handle = {
    kind: 'directory',
    async getDirectoryHandle(name, options = {}) {
      if (!(name in tree) && !options.create) throw missing();
      tree[name] ??= {};
      return directory(tree[name]);
    },
    async getFileHandle(name, options = {}) {
      if (!(name in tree) && !options.create) throw missing();
      if (typeof tree[name] === 'object') throw Object.assign(new Error('folder'), { name: 'TypeMismatchError' });
      tree[name] ??= '';
      return {
        kind: 'file',
        getFile: async () => new Blob([tree[name]]),
        createWritable: async () => ({ write: async (data) => { tree[name] = await new Blob([data]).text(); }, close: async () => {} }),
      };
    },
    async removeEntry(name) {
      if (!(name in tree)) throw missing();
      delete tree[name];
    },
    async *entries() {
      for (const name of Object.keys(tree)) yield [name, { kind: typeof tree[name] === 'object' ? 'directory' : 'file', ...(typeof tree[name] === 'object' ? directory(tree[name]) : {}) }];
    },
  };
  return handle;
}

const PLUGINS = 'var $plugins =\n[\n{"name":"A","status":true}\n];\n';
const SOURCES = { 'Cheat_Menu.js': 'script', 'Cheat_Menu.css': 'style' };

test('web install and uninstall round trip', async () => {
  const tree = { www: { js: { 'plugins.js': PLUGINS } } };
  const steps = [];
  await install(directory(tree), SOURCES, (step) => steps.push(step));
  assert.strictEqual(tree.www.js.plugins['Cheat_Menu.js'], 'script');
  assert.strictEqual(tree.www.js['plugins.js.bak'], PLUGINS);
  assert.ok(tree.www.js['plugins.js'].includes('{"name":"Cheat_Menu"'));
  assert.ok(steps.includes('Found www/js/plugins.js'));
  await uninstall(directory(tree), () => {});
  assert.strictEqual(tree.www.js['plugins.js'], PLUGINS);
  assert.deepStrictEqual(tree.www.js.plugins, {});
});

test('web install finds a nested game and refuses an ambiguous folder', async () => {
  const nested = { Game: { js: { 'plugins.js': PLUGINS } } };
  await install(directory(nested), SOURCES, () => {});
  assert.strictEqual(nested.Game.js.plugins['Cheat_Menu.css'], 'style');
  const two = { A: { js: { 'plugins.js': PLUGINS } }, B: { js: { 'plugins.js': PLUGINS } } };
  await assert.rejects(install(directory(two), SOURCES, () => {}), /More than one/);
  await assert.rejects(install(directory({}), SOURCES, () => {}), /not found/);
});
