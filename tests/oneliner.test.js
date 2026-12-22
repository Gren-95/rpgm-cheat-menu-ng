const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const ROOT = path.join(__dirname, '..');

// stands in for curl: answers the "latest release" lookup and serves this checkout as its tarball
async function fakeCurl(dir) {
  await fs.mkdir(path.join(dir, 'src/repo-1.0.0'), { recursive: true });
  for (const name of ['bin', 'src', 'plugin']) await fs.cp(path.join(ROOT, name), path.join(dir, 'src/repo-1.0.0', name), { recursive: true });
  execFileSync('tar', ['-czf', path.join(dir, 'release.tar.gz'), '-C', path.join(dir, 'src'), 'repo-1.0.0']);
  await fs.writeFile(path.join(dir, 'curl'), `#!/bin/sh
case "$*" in
  *releases/latest*) printf 'https://example.test/releases/tag/v1.0.0' ;;
  *) cat '${path.join(dir, 'release.tar.gz')}' ;;
esac
`, { mode: 0o755 });
}

test('piped install.sh installs into and removes from the current folder', async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'cmng-'));
  await fakeCurl(dir);
  const game = path.join(dir, 'my game');
  await fs.mkdir(path.join(game, 'js'), { recursive: true });
  await fs.writeFile(path.join(game, 'js/plugins.js'), 'var $plugins =\n[\n];\n');
  const input = await fs.readFile(path.join(ROOT, 'install.sh'));
  const env = { ...process.env, PATH: `${dir}:${process.env.PATH}` };
  execFileSync('sh', [], { cwd: game, env, input });
  await fs.access(path.join(game, 'js/plugins/Cheat_Menu.js'));
  execFileSync('sh', ['-s', '--', 'uninstall'], { cwd: game, env, input });
  await assert.rejects(fs.access(path.join(game, 'js/plugins/Cheat_Menu.js')));
});
