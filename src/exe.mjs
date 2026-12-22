// entry point of the Windows exe, built by scripts/build-exe.sh with Bun
import path from 'node:path';
import readline from 'node:readline/promises';
import pluginScript from '../plugin/Cheat_Menu.js' with { type: 'file' };
import pluginStyle from '../plugin/Cheat_Menu.css' with { type: 'file' };
import installer from './installer.js';
import exeArgs from './exe-args.js';

const SOURCES = { 'Cheat_Menu.js': pluginScript, 'Cheat_Menu.css': pluginStyle };

const { command, gameDir, shouldPause } = exeArgs.parseArgs(process.argv.slice(2), path.dirname(process.execPath));
try {
  const actions = { install: installer.installCheatMenu, uninstall: installer.uninstallCheatMenu };
  await actions[command](path.resolve(gameDir), SOURCES);
  console.log(`Cheat menu ${command}ed in ${path.resolve(gameDir)}`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}

if (shouldPause && process.stdin.isTTY) {
  const prompt = readline.createInterface({ input: process.stdin, output: process.stdout });
  await prompt.question('Press Enter to close.');
  prompt.close();
}
