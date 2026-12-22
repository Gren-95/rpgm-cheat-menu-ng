// entry point of the Windows exe, built by scripts/build-exe.sh with Bun
import path from 'node:path';
import readline from 'node:readline/promises';
import pluginScript from '../plugin/Cheat_Menu.js' with { type: 'file' };
import pluginStyle from '../plugin/Cheat_Menu.css' with { type: 'file' };
import installer from './installer.js';
import exeArgs from './exe-args.js';

const SOURCES = { 'Cheat_Menu.js': pluginScript, 'Cheat_Menu.css': pluginStyle };

const parsed = exeArgs.parseArgs(process.argv.slice(2), path.dirname(process.execPath));
const gameDir = path.resolve(parsed.gameDir);
// only a double click or a dropped folder asks questions, and only with a window to ask in
const isInteractive = parsed.shouldPause && process.stdin.isTTY;
const prompt = isInteractive ? readline.createInterface({ input: process.stdin, output: process.stdout }) : null;

try {
  let { command } = parsed;
  if (prompt && await installer.isInstalled(gameDir)) {
    command = exeArgs.chooseCommand(await prompt.question('The cheat menu is already installed. Press Enter to update it, or type R and Enter to remove it: '));
  }
  const actions = { install: installer.installCheatMenu, uninstall: installer.uninstallCheatMenu };
  await actions[command](gameDir, SOURCES);
  console.log(`Cheat menu ${command}ed in ${gameDir}`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}

if (prompt) {
  await prompt.question('Press Enter to close.');
  prompt.close();
}
