#!/usr/bin/env node
const path = require('node:path');
const { installCheatMenu, uninstallCheatMenu } = require('../src/installer');

const USAGE = 'Usage: rpgm-cheat-menu-ng <install|uninstall> <game folder>';

async function main([command, gameDir]) {
  const actions = { install: installCheatMenu, uninstall: uninstallCheatMenu };
  if (!Object.hasOwn(actions, command) || !gameDir) throw new Error(USAGE);
  await actions[command](path.resolve(gameDir));
  console.log(`Cheat menu ${command}ed.`);
}

main(process.argv.slice(2)).catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
