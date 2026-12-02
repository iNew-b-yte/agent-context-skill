'use strict';
// Single entry point for every agent-context-skill hook (hooks/hooks.json). Reads the payload from stdin,
// records it in the project diary, and for SessionStart prints context for Claude. It always exits 0:
// a recording problem is written to the diary's errors.log and never blocks Claude.
const fs = require('node:fs');
const path = require('node:path');
const { handle, logError } = require('../scripts/project-diary/lib/hooks');
const { diaryHome } = require('../scripts/project-diary/lib/identity');
const { HOOK } = require('../scripts/project-diary/lib/constants');

let input = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', chunk => { input += chunk; });
process.stdin.on('end', () => {
  try {
    const payload = JSON.parse(input);
    if (process.env[HOOK.RAW_CAPTURE_ENV] === '1') {
      const dir = path.join(diaryHome(), HOOK.RAW_CAPTURE_DIR);
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, `${Date.now()}-${process.pid}-${payload.hook_event_name}.json`), input);
    }
    const context = handle(payload);
    if (context) process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: payload.hook_event_name, additionalContext: context } }));
  } catch (error) {
    logError(error);
  }
  process.exitCode = 0;
});
