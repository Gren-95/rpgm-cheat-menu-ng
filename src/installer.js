const fs = require('node:fs/promises');
const path = require('node:path');

const {
  PLUGIN_FILES, PLUGINS_JS_CANDIDATES, SKIPPED_DIRS, MAX_NESTED_DEPTH, isRegistered, injectEntry, removeEntry,
} = require('./plugins-list');

const SOURCE_DIR = path.join(__dirname, '..', 'plugin');

async function findNestedPluginsJs(gameDir, relDir = '', depth = 0, found = []) {
  const entries = await fs.readdir(path.join(gameDir, relDir), { withFileTypes: true });
  for (const entry of entries) {
    const rel = path.join(relDir, entry.name);
    if (entry.isFile() && entry.name === 'plugins.js' && path.basename(relDir) === 'js') found.push(rel);
    else if (entry.isDirectory() && depth < MAX_NESTED_DEPTH && !SKIPPED_DIRS.has(entry.name)) await findNestedPluginsJs(gameDir, rel, depth + 1, found);
  }
  return found;
}

async function findPluginsJs(gameDir) {
  for (const candidate of PLUGINS_JS_CANDIDATES) {
    const file = path.join(gameDir, candidate);
    const isFile = await fs.stat(file).then((stat) => stat.isFile(), () => false);
    if (isFile) return file;
  }
  const nested = await findNestedPluginsJs(gameDir);
  const preferred = nested.filter((rel) => path.basename(path.dirname(path.dirname(rel))) === 'www');
  const matches = preferred.length > 0 ? preferred : nested;
  if (matches.length > 1) throw new Error('More than one plugins.js found');
  if (matches.length === 0) throw new Error('plugins.js not found');
  return path.join(gameDir, matches[0]);
}

async function backupOnce(pluginsJs, content) {
  const backup = `${pluginsJs}.bak`;
  const exists = await fs.access(backup).then(() => true, () => false);
  if (!exists) await fs.writeFile(backup, content);
}

// sources maps each plugin file name to where its content is read from
const BUNDLED_SOURCES = Object.fromEntries(PLUGIN_FILES.map((file) => [file, path.join(SOURCE_DIR, file)]));

async function installCheatMenu(gameDir, sources = BUNDLED_SOURCES) {
  const pluginsJs = await findPluginsJs(gameDir);
  const pluginDir = path.join(path.dirname(pluginsJs), 'plugins');
  await fs.mkdir(pluginDir, { recursive: true });
  for (const file of PLUGIN_FILES) await fs.writeFile(path.join(pluginDir, file), await fs.readFile(sources[file]));
  const content = await fs.readFile(pluginsJs, 'utf8');
  if (isRegistered(content)) return { alreadyRegistered: true };
  await backupOnce(pluginsJs, content);
  await fs.writeFile(pluginsJs, injectEntry(content));
  return { alreadyRegistered: false };
}

async function uninstallCheatMenu(gameDir) {
  const pluginsJs = await findPluginsJs(gameDir);
  const pluginDir = path.join(path.dirname(pluginsJs), 'plugins');
  for (const file of PLUGIN_FILES) await fs.rm(path.join(pluginDir, file), { force: true });
  const content = await fs.readFile(pluginsJs, 'utf8');
  if (!isRegistered(content)) return;
  await backupOnce(pluginsJs, content);
  await fs.writeFile(pluginsJs, removeEntry(content));
}

async function isInstalled(gameDir) {
  return isRegistered(await fs.readFile(await findPluginsJs(gameDir), 'utf8'));
}

module.exports = { installCheatMenu, uninstallCheatMenu, isInstalled };
