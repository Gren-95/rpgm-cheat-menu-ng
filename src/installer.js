const fs = require('node:fs/promises');
const path = require('node:path');

const PLUGIN_NAME = 'Cheat_Menu';
const PLUGIN_FILES = [`${PLUGIN_NAME}.js`, `${PLUGIN_NAME}.css`];
const SOURCE_DIR = path.join(__dirname, '..', 'plugin');
const PLUGINS_JS_CANDIDATES = ['www/js/plugins.js', 'js/plugins.js', 'plugins.js'];
const SKIPPED_DIRS = new Set(['!backup', 'node_modules', '__MACOSX']);
const MAX_NESTED_DEPTH = 5;
const REGISTERED = new RegExp(`"name"\\s*:\\s*"${PLUGIN_NAME}"`);
const REGISTERED_LINE = new RegExp(`[ \\t]*\\{\\s*"name"\\s*:\\s*"${PLUGIN_NAME}"[^\\n]*\\},?[ \\t]*\\r?\\n`);
const ENTRY_JSON = JSON.stringify({ name: PLUGIN_NAME, status: true, description: '', parameters: {} });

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

function injectEntry(content) {
  // anchored to the assignment: plugin settings may contain "[]" too
  const emptyList = /(\$plugins\s*=\s*)\[\s*\]/;
  if (emptyList.test(content)) return content.replace(emptyList, `$1[\n${ENTRY_JSON}\n]`);
  const afterLastEntry = /(\})([ \t]*\r?\n[ \t]*\];)/;
  if (afterLastEntry.test(content)) return content.replace(afterLastEntry, `$1,\n${ENTRY_JSON}$2`);
  const end = content.lastIndexOf('];');
  if (end === -1) throw new Error('Could not find the closing ]; in plugins.js');
  return `${content.slice(0, end)},\n${ENTRY_JSON}\n${content.slice(end)}`;
}

function removeEntry(content) {
  return content.replace(REGISTERED_LINE, '').replace(/,(\s*\r?\n\s*\];)/, '$1');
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
  if (REGISTERED.test(content)) return { alreadyRegistered: true };
  await backupOnce(pluginsJs, content);
  await fs.writeFile(pluginsJs, injectEntry(content));
  return { alreadyRegistered: false };
}

async function uninstallCheatMenu(gameDir) {
  const pluginsJs = await findPluginsJs(gameDir);
  const pluginDir = path.join(path.dirname(pluginsJs), 'plugins');
  for (const file of PLUGIN_FILES) await fs.rm(path.join(pluginDir, file), { force: true });
  const content = await fs.readFile(pluginsJs, 'utf8');
  if (!REGISTERED.test(content)) return;
  await backupOnce(pluginsJs, content);
  await fs.writeFile(pluginsJs, removeEntry(content));
}

module.exports = { installCheatMenu, uninstallCheatMenu };
