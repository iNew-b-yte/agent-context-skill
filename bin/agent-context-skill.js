#!/usr/bin/env node
'use strict';
const { main } = require('../cli/commands');
const { ERROR_PREFIX } = require('../cli/constants');

main(process.argv.slice(2)).catch(error => {
  console.error(`${ERROR_PREFIX} ${error.message}`);
  process.exitCode = 1;
});
