'use strict';
const { parseOptions } = require('./options');

// `command` is the caller's invocation (the skill CLI passes "agent-context-skill map").
const help = command => `project-graph — optional source analysis

  ${command} --structure [path]                Folder/file hierarchy
  ${command} --imports [path]                  File/module imports
  ${command} --symbols [path]                  Declarations and symbol references
  ${command} --structure --imports --symbols [path]

Options can be combined; path defaults to the current directory.
  --json           No effect; graph JSON is always written to stdout
  --help, -h       Show this help
  --version, -v    Show package version

Analysis reads source without building or executing the project.
Dependency directories and configured build output are excluded; hidden paths and
symbolic-link targets are included with cycle detection.
`;

async function run(args, { version, command }) {
  const options = parseOptions(args);
  if (options.help) return process.stdout.write(help(command));
  if (options.version) return process.stdout.write(`${version}\n`);
  const graph = await require('../service').analyze(options);
  return process.stdout.write(`${JSON.stringify(graph)}\n`);
}
module.exports = { run, help };
