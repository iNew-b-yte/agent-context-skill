'use strict';
const { CONVENTION_THRESHOLD, MAX_EXAMPLES, MIXED, LINE_LENGTH_PERCENTILE } = require('./constants');

// Counts observations per value and keeps a few `file:line` examples of each.
class Tally {
  #counts = new Map();
  #examples = new Map();

  add(value, example) {
    this.#counts.set(value, (this.#counts.get(value) || 0) + 1);
    const list = this.#examples.get(value) || [];
    if (example && list.length < MAX_EXAMPLES) list.push(example);
    this.#examples.set(value, list);
    return this;
  }

  get size() {
    return [...this.#counts.values()].reduce((a, b) => a + b, 0);
  }

  // `{ value, share, counts, examples }`. `ignore` lists values that are counted but left out of the share.
  summary({ ignore = [] } = {}) {
    const counts = Object.fromEntries([...this.#counts].sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0]))));
    const decisive = Object.entries(counts).filter(([value]) => !ignore.includes(value));
    const total = decisive.reduce((sum, [, n]) => sum + n, 0);
    if (!total) return { value: null, share: null, counts, examples: {} };
    const [top, topCount] = decisive[0];
    const share = Math.round((topCount / total) * 1000) / 1000;
    const examples = Object.fromEntries([...this.#examples].filter(([, list]) => list.length));
    return { value: share >= CONVENTION_THRESHOLD ? top : MIXED, share, counts, examples };
  }
}

// Line lengths: maximum (with its location) and the configured percentile.
class LengthStats {
  #lengths = [];
  #max = { length: -1, example: null };

  add(length, example) {
    this.#lengths.push(length);
    if (length > this.#max.length) this.#max = { length, example };
  }

  summary() {
    if (!this.#lengths.length) return { max: null, p95: null, lines: 0, examples: [] };
    const sorted = [...this.#lengths].sort((a, b) => a - b);
    const p95 = sorted[Math.min(sorted.length - 1, Math.ceil(LINE_LENGTH_PERCENTILE * sorted.length) - 1)];
    return { max: this.#max.length, p95, lines: sorted.length, examples: [this.#max.example] };
  }
}

module.exports = { Tally, LengthStats };
