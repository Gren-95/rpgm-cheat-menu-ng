(function () {
  const buttons = ['install', 'uninstall'].map((id) => document.getElementById(id));
  const log = document.getElementById('log');

  if (!window.showDirectoryPicker) {
    document.getElementById('unsupported').hidden = false;
    buttons.forEach((button) => { button.disabled = true; });
    return;
  }

  function report(text, state = '') {
    const line = document.createElement('li');
    line.textContent = text;
    line.className = state;
    log.appendChild(line);
  }

  async function loadSources() {
    const entries = await Promise.all(globalThis.pluginsList.PLUGIN_FILES.map(async (name) => {
      const response = await fetch(name);
      if (!response.ok) throw new Error('Could not download the menu files. Reload the page and try again.');
      return [name, await response.text()];
    }));
    return Object.fromEntries(entries);
  }

  async function run(action) {
    let folder;
    try {
      folder = await window.showDirectoryPicker({ mode: 'readwrite' });
    } catch (error) {
      if (error.name === 'AbortError') return;
      throw error;
    }
    log.textContent = '';
    buttons.forEach((button) => { button.disabled = true; });
    try {
      report(`Opened ${folder.name}`);
      if (action === 'install') {
        await globalThis.webInstaller.install(folder, await loadSources(), report);
        report('Installed. Start the game and press 1.', 'done');
      } else {
        await globalThis.webInstaller.uninstall(folder, report);
        report('The cheat menu is removed.', 'done');
      }
    } catch (error) {
      console.error(error);
      report(error.message, 'failed');
    } finally {
      buttons.forEach((button) => { button.disabled = false; });
    }
  }

  buttons.forEach((button) => button.addEventListener('click', () => run(button.id)));
})();
