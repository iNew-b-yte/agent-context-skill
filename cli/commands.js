'use strict';
const { version } = require('../package.json');
const { COMMAND_NAME, HELP_FLAGS, VERSION_FLAGS, SUBCOMMANDS, HELP, MESSAGES } = require('./constants');

// Maps subcommand names to handlers. A handler is `(args, { version, command }) => Promise`.
class CommandRegistry {
  #commands = new Map();

  register(name, summary, handler) {
    if (this.#commands.has(name)) throw new Error(MESSAGES.duplicateCommand(name));
    this.#commands.set(name, Object.freeze({ name, summary, handler }));
    return this;
  }

  get(name) {
    return this.#commands.get(name);
  }

  list() {
    return [...this.#commands.values()];
  }
}

// Later parts of the skill register their commands here; the bin does not change.
// Handlers are required lazily so `--help` and `--version` load no internal script.
const registry = new CommandRegistry()
  .register(SUBCOMMANDS.MAP.name, SUBCOMMANDS.MAP.summary,
    (args, context) => require('../scripts/project-graph/lib/cli/run').run(args, context))
  .register(SUBCOMMANDS.CONVENTIONS.name, SUBCOMMANDS.CONVENTIONS.summary,
    (args, context) => require('../scripts/project-conventions/lib/cli/run').run(args, context))
  .register(SUBCOMMANDS.DIARY.name, SUBCOMMANDS.DIARY.summary,
    (args, context) => require('../scripts/project-diary/lib/cli/run').run(args, context))
  .register(SUBCOMMANDS.ASK_FORMAT.name, SUBCOMMANDS.ASK_FORMAT.summary,
    (args, context) => require('../scripts/ask-format/lib/cli/run').run(args, context))
  .register(SUBCOMMANDS.TEAM.name, SUBCOMMANDS.TEAM.summary,
    (args, context) => require('../scripts/team/lib/cli/run').run(args, context));

function table(rows) {
  const width = Math.max(...rows.map(([label]) => label.length)) + HELP.COLUMN_GAP;
  return rows.map(([label, text]) => `${HELP.INDENT}${label.padEnd(width)}${text}`);
}

function help() {
  return [
    HELP.USAGE, '',
    HELP.COMMANDS_TITLE, ...table(registry.list().map(({ name, summary }) => [name, summary])), '',
    HELP.OPTIONS_TITLE, ...table(HELP.OPTIONS), '',
    HELP.FOOTER, ''
  ].join('\n');
}

async function main(argv) {
  const [name, ...args] = argv;
  if (name === undefined) throw new Error(MESSAGES.noCommand());
  if (HELP_FLAGS.includes(name)) return process.stdout.write(help());
  if (VERSION_FLAGS.includes(name)) return process.stdout.write(`${version}\n`);
  const command = registry.get(name);
  if (!command) throw new Error(name.startsWith('-') ? MESSAGES.unknownOption(name) : MESSAGES.unknownCommand(name));
  return command.handler(args, Object.freeze({ version, command: `${COMMAND_NAME} ${command.name}` }));
}

module.exports = { main };
