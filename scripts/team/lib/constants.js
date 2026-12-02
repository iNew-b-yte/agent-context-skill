'use strict';

module.exports = Object.freeze({
  TASK_ID_PREFIX: 'T',
  MESSAGE_ID_PREFIX: 'M',
  ID_HEX_LENGTH: 6,
  // Names of the lead and helpers: letters, digits and dashes.
  NAME_PATTERN: /^[A-Za-z0-9][A-Za-z0-9-]{0,40}$/,
  LEAD_NAME: 'lead',
  PREVIEW_LENGTH: 120,
  // Glob characters; the part of a pattern before the first one is its fixed base folder.
  GLOB_CHARS: /[*?[{]/,
  TASK_GET_COMMAND: /agent-context-skill\s+team\s+task\s+get\s+(\S+)/,
  GIT_LIST_FILES: Object.freeze(['ls-files', '--cached', '--others', '--exclude-standard', '-z'])
});
