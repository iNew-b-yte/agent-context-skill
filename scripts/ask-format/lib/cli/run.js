'use strict';
const path = require('node:path');
const { currentFormat, status, confirm } = require('../format');

// `command` is the caller's invocation (the skill CLI passes "agent-context-skill ask-format").
const help = command => `ask-format — the one question format, confirmed by the user once

  ${command} show                 Print the question format (FORMAT.md)
  ${command} status               Whether the user confirmed the current format (JSON)
  ${command} confirm [--from-project <id>]
                                  Record the user's confirmation in this project's diary

Options:
  --project <path>   Project folder (default: current directory)
  --session <id>     Session ID to record under (default: cli)
  --help, -h         Show this help
`;

const VALUE_OPTIONS = Object.freeze(['--project', '--session', '--from-project']);

function parse(args) {
  const options = {}, positional = [];
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--help' || arg === '-h') options.help = true;
    else if (VALUE_OPTIONS.includes(arg)) {
      if (i + 1 >= args.length) throw new Error(`${arg} needs a value.`);
      options[arg.slice(2)] = args[++i];
    } else if (arg.startsWith('-')) throw new Error(`Unknown option: ${arg}. Use --help.`);
    else positional.push(arg);
  }
  return { options, positional };
}

async function run(args, { command }) {
  const { options, positional } = parse(args);
  const [action, ...rest] = positional;
  if (options.help || !action) return process.stdout.write(help(command));
  if (rest.length) throw new Error(`Unexpected argument: ${rest[0]}.`);
  const start = path.resolve(options.project || '.');
  switch (action) {
    case 'show': return process.stdout.write(currentFormat().text);
    case 'status': return process.stdout.write(`${JSON.stringify(status(start))}\n`);
    case 'confirm': return process.stdout.write(`${JSON.stringify(confirm(start, { session_id: options.session, fromProject: options['from-project'] ?? null }))}\n`);
    default: throw new Error(`Unknown ask-format action: ${action}. Use --help.`);
  }
}

module.exports = { run, help };
