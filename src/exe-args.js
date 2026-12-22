const COMMANDS = ['install', 'uninstall'];

// no command means a double click or a folder dropped on the exe: keep the window open then
function parseArgs(args, exeDir) {
  const isExplicit = COMMANDS.includes(args[0]);
  const [command, gameDir] = isExplicit ? args : ['install', args[0]];
  return { command, gameDir: gameDir ?? exeDir, shouldPause: !isExplicit };
}

// answer to "update or remove?" for a game that already has the menu
function chooseCommand(answer) {
  return answer.trim().toLowerCase() === 'r' ? 'uninstall' : 'install';
}

module.exports = { parseArgs, chooseCommand };
