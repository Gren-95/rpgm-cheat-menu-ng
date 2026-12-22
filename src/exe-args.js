const COMMANDS = ['install', 'uninstall'];

// no command means a double click or a folder dropped on the exe: keep the window open then
function parseArgs(args, exeDir) {
  const isExplicit = COMMANDS.includes(args[0]);
  const [command, gameDir] = isExplicit ? args : ['install', args[0]];
  return { command, gameDir: gameDir ?? exeDir, shouldPause: !isExplicit };
}

module.exports = { parseArgs };
