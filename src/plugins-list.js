// how the menu is registered in a game's plugins.js, shared by the Node and web installers
(function () {
  const PLUGIN_NAME = 'Cheat_Menu';
  const REGISTERED = new RegExp(`"name"\\s*:\\s*"${PLUGIN_NAME}"`);
  const REGISTERED_LINE = new RegExp(`[ \\t]*\\{\\s*"name"\\s*:\\s*"${PLUGIN_NAME}"[^\\n]*\\},?[ \\t]*\\r?\\n`);
  const ENTRY_JSON = JSON.stringify({ name: PLUGIN_NAME, status: true, description: '', parameters: {} });

  function isRegistered(content) {
    return REGISTERED.test(content);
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

  const shared = {
    PLUGIN_FILES: [`${PLUGIN_NAME}.js`, `${PLUGIN_NAME}.css`],
    PLUGINS_JS_CANDIDATES: ['www/js/plugins.js', 'js/plugins.js', 'plugins.js'],
    SKIPPED_DIRS: new Set(['!backup', 'node_modules', '__MACOSX']),
    MAX_NESTED_DEPTH: 5,
    isRegistered,
    injectEntry,
    removeEntry,
  };
  if (typeof module === 'object') module.exports = shared;
  else globalThis.pluginsList = shared;
})();
