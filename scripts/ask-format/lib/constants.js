'use strict';
const path = require('node:path');

module.exports = Object.freeze({
  // The format text ships inside the skill folder; the plugin and the npm package both include it.
  FORMAT_FILE: path.join(__dirname, '..', '..', '..', 'skills', 'ask-format', 'FORMAT.md'),
  SETTING_KEY: 'question_format.confirmed',
  VERSION_PATTERN: /^# .*\(version (\d+)\)/m,
  SOURCES: Object.freeze({ HERE: 'this project', ELSEWHERE: 'another project' })
});
