'use strict';
const path = require('node:path');
const { Diary } = require('../service');
const { MEMORY_CHOICES, SAVED_MEMORY_CHOICES, MAP_KINDS, GRAPH_MODES } = require('../constants');

// `command` is the caller's invocation (the skill CLI passes "agent-context-skill diary").
const help = command => `project-diary — event-sourced memory of a project (one diary per git repository)

  ${command} status                         Counts, settings, last checkpoint and map (JSON)
  ${command} digest                         Session-start digest (Markdown, size-capped)
  ${command} compact [--full]               Process new events into state (--full rebuilds)
  ${command} checkpoint "<summary>"         Record a checkpoint with the current git commit
  ${command} decide --question <q> --answer <a> [--header <h>]
                                            Record a decision by the user
  ${command} setting get <key>              Read a setting (JSON)
  ${command} setting set <key> <value>      Change a setting (recorded as an event)
  ${command} memory <this-time|always|never|no>
                                            Record the user's memory choice; always/never also set memory.load
  ${command} save-map [--structure] [--imports] [--symbols] [--conventions] [path]
                                            Run project-graph and/or conventions and save the result
  ${command} log [--since <id|time>] [--type <type>] [--agent <id|type>] [--limit <n>]
                                            Events in time order (JSON lines)
  ${command} blob <sha256>                  Print stored full text

Common options:
  --project <path>   Project folder (default: current directory)
  --session <id>     Session ID to record events under (default: cli)
  --help, -h         Show this help

Settings: memory.load (ask | always | never), question_format.confirmed (JSON).
Diary location: AGENT_CONTEXT_SKILL_HOME, or ~/.agent-context-skill.
`;

const VALUE_OPTIONS = Object.freeze(['--project', '--session', '--question', '--answer', '--header', '--since', '--type', '--agent', '--limit']);
const FLAG_OPTIONS = Object.freeze(['--full', '--structure', '--imports', '--symbols', '--conventions']);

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

const json = value => process.stdout.write(`${JSON.stringify(value)}\n`);

async function run(args, { command }) {
  const { options, positional } = parse(args);
  const [action, ...rest] = positional;
  if (options.help || !action) return process.stdout.write(help(command));
  const diary = new Diary(path.resolve(options.project || '.'), { session_id: options.session });
  switch (action) {
    case 'status': return json(diary.status());
    case 'digest': return process.stdout.write(diary.digest());
    case 'compact': { const state = diary.compact({ full: Boolean(options.full) }); return json({ events: state.totals.events, updated: state.updated }); }
    case 'checkpoint': return json(diary.checkpoint(rest.join(' ')));
    case 'decide': return json(diary.decide(options.question, options.answer, options.header ?? null));
    case 'setting': {
      const [verb, key, ...value] = rest;
      if (verb === 'get' && key) return json(diary.getSetting(key));
      if (verb === 'set' && key && value.length) return json(diary.setSetting(key, value.join(' ')));
      throw new Error('Use: setting get <key> | setting set <key> <value>.');
    }
    case 'memory': {
      const [choice] = rest;
      if (!MEMORY_CHOICES.includes(choice)) throw new Error(`Choose one of: ${MEMORY_CHOICES.join(', ')}.`);
      const events = [diary.memoryChoice(choice)];
      if (SAVED_MEMORY_CHOICES.includes(choice)) events.push(diary.setSetting('memory.load', choice));
      return json(events);
    }
    case 'save-map': return json(await saveMap(diary, options, rest));
    case 'log': {
      for (const event of diary.log({ since: options.since, type: options.type, agent: options.agent, limit: options.limit ? Number(options.limit) : null })) json(event);
      return undefined;
    }
    case 'blob': {
      if (!rest[0]) throw new Error('Give the blob hash.');
      return process.stdout.write(diary.blob(rest[0]));
    }
    default: throw new Error(`Unknown diary action: ${action}. Use --help.`);
  }
}

// Runs the requested analyses (only when the user asked: D-20) and stores each result in the diary.
async function saveMap(diary, options, rest) {
  if (rest.length > 1) throw new Error('Provide only one project path.');
  const target = path.resolve(rest[0] || options.project || '.');
  const modes = GRAPH_MODES.filter(mode => options[mode]);
  if (!modes.length && !options.conventions) throw new Error('Choose --structure, --imports, --symbols and/or --conventions.');
  const saved = [];
  if (modes.length) {
    const graph = await require('../../../project-graph/lib/service').analyze({ root: target, modes });
    saved.push(diary.saveMap(MAP_KINDS.GRAPH, modes, graph));
  }
  if (options.conventions) {
    const report = await require('../../../project-conventions/lib/service').analyze(target);
    saved.push(diary.saveMap(MAP_KINDS.CONVENTIONS, [], report));
  }
  return saved;
}

module.exports = { run, help };
