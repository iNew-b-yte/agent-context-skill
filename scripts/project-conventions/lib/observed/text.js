'use strict';
const { COMMENT_CONTINUATION } = require('../constants');

const at = (file, line) => `${file.path}:${line}`;

// Text-level conventions of one file, measured on its raw source.
// `metrics` holds the language's tallies: indentStyle, indentWidth, lineEndings, finalNewline, lineLength.
function measureText(file, source, metrics) {
  if (!source.length) return;
  const crlf = (source.match(/\r\n/g) || []).length;
  const lf = (source.match(/\n/g) || []).length - crlf;
  if (crlf || lf) metrics.lineEndings.add(crlf && lf ? 'mixed' : crlf ? 'CRLF' : 'LF', at(file, 1));
  const lines = source.split(/\r?\n/);
  metrics.finalNewline.add(source.endsWith('\n') ? 'yes' : 'no', at(file, lines.length));
  let previous = 0;
  lines.forEach((line, index) => {
    const number = index + 1;
    if (!line.trim()) return;
    metrics.lineLength.add(line.length, at(file, number));
    if (COMMENT_CONTINUATION.test(line)) return;
    const leading = line.match(/^[ \t]*/)[0];
    if (leading.length) metrics.indentStyle.add(leading.includes('\t') ? (leading.includes(' ') ? 'mixed' : 'tabs') : 'spaces', at(file, number));
    if (!leading.includes('\t')) {
      const delta = leading.length - previous;
      if (delta > 0) metrics.indentWidth.add(String(delta), at(file, number));
      previous = leading.length;
    }
  });
}

module.exports = { measureText };
