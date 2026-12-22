// installs the menu through the browser's File System Access API
(function () {
  const list = typeof module === 'object' ? require('../src/plugins-list') : globalThis.pluginsList;

  const isAbsent = (error) => error.name === 'NotFoundError' || error.name === 'TypeMismatchError';

  async function fileAt(root, path) {
    const names = path.split('/');
    const file = names.pop();
    try {
      let dir = root;
      for (const name of names) dir = await dir.getDirectoryHandle(name);
      await dir.getFileHandle(file);
      return { dir, path };
    } catch (error) {
      if (isAbsent(error)) return null;
      throw error;
    }
  }

  async function findNested(dir, relDir = '', depth = 0, found = []) {
    for await (const [name, handle] of dir.entries()) {
      const path = relDir ? `${relDir}/${name}` : name;
      if (handle.kind === 'file' && name === 'plugins.js' && /(^|\/)js$/.test(relDir)) found.push({ dir, path });
      else if (handle.kind === 'directory' && depth < list.MAX_NESTED_DEPTH && !list.SKIPPED_DIRS.has(name)) {
        await findNested(await dir.getDirectoryHandle(name), path, depth + 1, found);
      }
    }
    return found;
  }

  async function findPluginsJs(root) {
    for (const candidate of list.PLUGINS_JS_CANDIDATES) {
      const match = await fileAt(root, candidate);
      if (match) return match;
    }
    const nested = await findNested(root);
    const preferred = nested.filter(({ path }) => /(^|\/)www\/js\/plugins\.js$/.test(path));
    const matches = preferred.length > 0 ? preferred : nested;
    if (matches.length > 1) throw new Error('More than one plugins.js found. Choose the folder of one game.');
    if (matches.length === 0) throw new Error('plugins.js not found. Choose the folder of an RPG Maker MV or MZ game.');
    return matches[0];
  }

  async function write(dir, name, data) {
    const writable = await (await dir.getFileHandle(name, { create: true })).createWritable();
    await writable.write(data);
    await writable.close();
  }

  // copies the file itself, so the backup is byte for byte the original
  async function backupOnce(dir, file, report) {
    try {
      await dir.getFileHandle('plugins.js.bak');
    } catch (error) {
      if (!isAbsent(error)) throw error;
      await write(dir, 'plugins.js.bak', file);
      report('Backed up plugins.js to plugins.js.bak');
    }
  }

  async function open(root, report) {
    const { dir, path } = await findPluginsJs(root);
    report(`Found ${path}`);
    const file = await (await dir.getFileHandle('plugins.js')).getFile();
    return { dir, file, content: await file.text() };
  }

  async function install(root, sources, report) {
    const { dir, file, content } = await open(root, report);
    const updated = list.isRegistered(content) ? null : list.injectEntry(content);
    const pluginDir = await dir.getDirectoryHandle('plugins', { create: true });
    for (const name of list.PLUGIN_FILES) {
      await write(pluginDir, name, sources[name]);
      report(`Copied ${name}`);
    }
    if (updated === null) return report('The menu was already registered, files updated');
    await backupOnce(dir, file, report);
    await write(dir, 'plugins.js', updated);
    report('Registered the menu in plugins.js');
  }

  async function uninstall(root, report) {
    const { dir, file, content } = await open(root, report);
    if (list.isRegistered(content)) {
      await backupOnce(dir, file, report);
      await write(dir, 'plugins.js', list.removeEntry(content));
      report('Removed the menu from plugins.js');
    }
    const pluginDir = await dir.getDirectoryHandle('plugins', { create: true });
    for (const name of list.PLUGIN_FILES) {
      try {
        await pluginDir.removeEntry(name);
        report(`Deleted ${name}`);
      } catch (error) {
        if (!isAbsent(error)) throw error;
      }
    }
  }

  const api = { install, uninstall };
  if (typeof module === 'object') module.exports = api;
  else globalThis.webInstaller = api;
})();
