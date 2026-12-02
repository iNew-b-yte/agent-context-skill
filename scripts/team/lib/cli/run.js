'use strict';
const path = require('node:path');
const { Team } = require('../team');
const { LEAD_NAME } = require('../constants');

// `command` is the caller's invocation (the skill CLI passes "agent-context-skill team").
const help = command => `team — tasks and messages of the team leader and its helpers, kept in the project diary

  ${command} task create --owner <name> --paths <glob,glob> --title "<title>" [--source <event-id>] [--force]
                                  Store the exact instructions read from stdin; prints the task ID and SHA-256
  ${command} task get <id> [--hash <sha256>] [--as <name>]
                                  Print the exact instructions; fails if they do not match the hash
  ${command} task update <id> --status <open|claimed|in-progress|blocked|done|cancelled> [--note "<text>"]
  ${command} task list [--open]
  ${command} send --to <name> [--from <name>]
                                  Send the message read from stdin (default sender: ${LEAD_NAME})
  ${command} inbox --for <name> [--peek]
                                  Unread messages with exact text; marks them read unless --peek
  ${command} verify <task-id>     Recorded files, commands and failures of the agent(s) that fetched the task

Options:
  --project <path>   Project folder (default: current directory)
  --session <id>     Session ID to record under (default: cli)
  --help, -h         Show this help
`;

const VALUE_OPTIONS = Object.freeze(['--project', '--session', '--owner', '--paths', '--title', '--source', '--hash', '--as', '--status', '--note', '--to', '--from', '--for']);
const FLAG_OPTIONS = Object.freeze(['--force', '--open', '--peek']);

function parse(args) {
  const options = {}, positional = [];
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--help' || arg === '-h') options.help = true;
    else if (VALUE_OPTIONS.includes(arg)) {
      if (i + 1 >= args.length) throw new Error(`${arg} needs a value.`);
      options[arg.slice(2)] = args[++i];
    } else if (FLAG_OPTIONS.includes(arg)) options[arg.slice(2)] = true;
    else if (arg.startsWith('-')) throw new Error(`Unknown option: ${arg}. Use --help.`);
    else positional.push(arg);
  }
  return { options, positional };
}

function readStdin() {
  return new Promise((resolve, reject) => {
    if (process.stdin.isTTY) return resolve('');
    let text = '';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', chunk => { text += chunk; });
    process.stdin.on('end', () => resolve(text));
    process.stdin.on('error', reject);
  });
}

const json = value => process.stdout.write(`${JSON.stringify(value)}\n`);

async function run(args, { command }) {
  const { options, positional } = parse(args);
  const [group, action, id] = positional;
  if (options.help || !group) return process.stdout.write(help(command));
  const team = new Team(path.resolve(options.project || '.'), { session_id: options.session });
  if (group === 'task') {
    switch (action) {
      case 'create': {
        const paths = (options.paths || '').split(',').map(p => p.trim()).filter(Boolean);
        return json(team.createTask({ title: options.title, owner: options.owner, paths, text: await readStdin(), source: options.source ?? null, force: Boolean(options.force) }));
      }
      case 'get': {
        if (!id) throw new Error('Give the task ID.');
        const { text } = team.getTask(id, { expectHash: options.hash ?? null, as: options.as ?? null });
        return process.stdout.write(text);
      }
      case 'update': {
        if (!id || !options.status) throw new Error('Use: task update <id> --status <status> [--note <text>].');
        return json(team.updateTask(id, options.status, options.note ?? null));
      }
      case 'list': return json(team.listTasks({ openOnly: Boolean(options.open) }));
      default: throw new Error('Use: task create | get | update | list. Use --help.');
    }
  }
  if (group === 'send') return json(team.send({ to: options.to, from: options.from || LEAD_NAME, text: await readStdin() }));
  if (group === 'inbox') return json(team.inbox(options.for, { peek: Boolean(options.peek) }));
  if (group === 'verify') {
    if (!action) throw new Error('Give the task ID.');
    return json(team.verify(action));
  }
  throw new Error(`Unknown team action: ${group}. Use --help.`);
}

module.exports = { run, help };
