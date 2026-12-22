const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { parseArgs, chooseCommand } = require('../src/exe-args');
const { installCheatMenu, isInstalled } = require('../src/installer');

const SCRIPT = path.join(__dirname, '../cheat-menu.sh');

test('exe installs next to itself on double click and waits before closing', () => {
  assert.deepStrictEqual(parseArgs([], '/game'), { command: 'install', gameDir: '/game', shouldPause: true });
});

test('exe installs into a folder dropped on it', () => {
  assert.deepStrictEqual(parseArgs(['/other'], '/game'), { command: 'install', gameDir: '/other', shouldPause: true });
});

test('exe takes explicit commands without waiting', () => {
  assert.deepStrictEqual(parseArgs(['uninstall', '/other'], '/game'), { command: 'uninstall', gameDir: '/other', shouldPause: false });
  assert.deepStrictEqual(parseArgs(['uninstall'], '/game'), { command: 'uninstall', gameDir: '/game', shouldPause: false });
});

test('shell script installs and uninstalls from any working directory', async () => {
  const game = await fs.mkdtemp(path.join(os.tmpdir(), 'cm ng-'));
  await fs.mkdir(path.join(game, 'js'));
  await fs.writeFile(path.join(game, 'js/plugins.js'), 'var $plugins =\n[\n];\n');
  execFileSync(SCRIPT, ['install', '.'], { cwd: game });
  await fs.access(path.join(game, 'js/plugins/Cheat_Menu.js'));
  execFileSync(SCRIPT, ['uninstall', game], { cwd: os.tmpdir() });
  await assert.rejects(fs.access(path.join(game, 'js/plugins/Cheat_Menu.js')));
});

test('exe removes only when the player asks for it', () => {
  assert.strictEqual(chooseCommand('r'), 'uninstall');
  assert.strictEqual(chooseCommand(' R '), 'uninstall');
  assert.strictEqual(chooseCommand(''), 'install');
  assert.strictEqual(chooseCommand('n'), 'install');
});

test('installer reports whether a game has the menu', async () => {
  const game = await fs.mkdtemp(path.join(os.tmpdir(), 'cmng-'));
  await fs.mkdir(path.join(game, 'js'));
  await fs.writeFile(path.join(game, 'js/plugins.js'), 'var $plugins =\n[\n];\n');
  assert.strictEqual(await isInstalled(game), false);
  await installCheatMenu(game);
  assert.strictEqual(await isInstalled(game), true);
});
