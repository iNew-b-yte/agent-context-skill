'use strict';
const path = require('node:path');

// `command` is the caller's invocation (the skill CLI passes "agent-context-skill conventions").
const help = command => `project-conventions — coding conventions and style of a project

  ${command} [path]

The path defaults to the current directory. JSON is written to stdout:
  declared   settings read from configuration files (never executed)
  observed   per-language measurements with counts and file:line examples
  coverage   files analyzed per language

Options:
  --help, -h       Show this help
  --version, -v    Show package version

Analysis reads source without building or executing the project and never writes into it.
`;

function parseOptions(args, cwd = process.cwd()) {
  const options = { root: cwd };
  let target;
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--help' || arg === '-h') options.help = true;
    else if (arg === '--version' || arg === '-v') options.version = true;
    else if (arg === '--') {
      if (target !== undefined || args.length !== i + 2) throw new Error('Provide exactly one project path after --.');
      target = args[++i];
    } else if (arg.startsWith('-')) throw new Error(`Unknown option: ${arg}. Use --help.`);
    else if (target !== undefined) throw new Error('Provide only one project path.');
    else target = arg;
  }
  options.root = path.resolve(cwd, target || '.');
  return options;
}

async function run(args, { version, command }) {
  const options = parseOptions(args);
  if (options.help) return process.stdout.write(help(command));
  if (options.version) return process.stdout.write(`${version}\n`);
  const report = await require('../service').analyze(options.root);
  return process.stdout.write(`${JSON.stringify(report)}\n`);
}

module.exports = { run, parseOptions, help };
