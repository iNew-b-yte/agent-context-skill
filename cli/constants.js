'use strict';

// Names and text of the skill-level CLI, kept in one place.
// Internal scripts (scripts/*) never import this file; the CLI passes them what they need.
const COMMAND_NAME = 'agent-context-skill';
const HELP_FLAGS = Object.freeze(['--help', '-h']);
const VERSION_FLAGS = Object.freeze(['--version', '-v']);

module.exports = Object.freeze({
  COMMAND_NAME,
  ERROR_PREFIX: `${COMMAND_NAME}:`,
  HELP_FLAGS,
  VERSION_FLAGS,
  SUBCOMMANDS: Object.freeze({
    MAP: Object.freeze({ name: 'map', summary: "Graph JSON of a project's structure, imports and symbol relationships (project-graph)" }),
    CONVENTIONS: Object.freeze({ name: 'conventions', summary: 'Coding conventions and style of a project, with counts and examples (project-conventions)' }),
    DIARY: Object.freeze({ name: 'diary', summary: 'Event-sourced project memory: checkpoints, decisions, settings, digest, saved maps (project-diary)' }),
    ASK_FORMAT: Object.freeze({ name: 'ask-format', summary: "The one question format: show it, check or record the user's confirmation (ask-format)" }),
    TEAM: Object.freeze({ name: 'team', summary: 'Tasks with exact, hash-checked instructions, messages between helpers, and verification (team)' })
  }),
  HELP: Object.freeze({
    USAGE: `${COMMAND_NAME} <command> [options]`,
    COMMANDS_TITLE: 'Commands:',
    OPTIONS_TITLE: 'Options:',
    OPTIONS: Object.freeze([
      Object.freeze([HELP_FLAGS.join(', '), 'Show this help']),
      Object.freeze([VERSION_FLAGS.join(', '), 'Show package version'])
    ]),
    FOOTER: `Run "${COMMAND_NAME} <command> --help" for the options of a command.`,
    INDENT: '  ',
    COLUMN_GAP: 4
  }),
  MESSAGES: Object.freeze({
    noCommand: () => 'Choose a command. Use --help.',
    unknownCommand: name => `Unknown command: ${name}. Use --help.`,
    unknownOption: name => `Unknown option: ${name}. Use --help.`,
    duplicateCommand: name => `Command already registered: ${name}.`
  })
});
