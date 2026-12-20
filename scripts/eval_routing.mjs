#!/usr/bin/env node
/**
 * Deterministic KEEP_BASE routing evaluation scorer for cec-harness.
 * - Zero external dependencies (Node stdlib only); never executes submitted data.
 * - Supports --prompts [--split dev|holdout] and --split <dev|holdout> --base <file> --candidate <file>
 * - Prevents double-counting cached/reasoning tokens by requiring either a single host total `tokens`
 *   OR a disjoint `usage` array of `{ input, output }` integer pairs (never both).
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_CASES_PATH = path.join(__dirname, 'routing-cases.json');
const METRICS = ['tokens', 'seconds', 'tools', 'interruptions'];

function loadCases(casesPath = DEFAULT_CASES_PATH) {
  return JSON.parse(fs.readFileSync(casesPath, 'utf8').replace(/^\uFEFF/, ''));
}

function observedTokens(row) {
  const hasTokens = Object.prototype.hasOwnProperty.call(row, 'tokens');
  const hasUsage = Object.prototype.hasOwnProperty.call(row, 'usage');
  if (hasTokens === hasUsage) {
    throw new Error(`Case "${row.id}": supply either "tokens" or "usage", never both.`);
  }
  if (hasTokens) return row.tokens;

  const calls = row.usage;
  if (!Array.isArray(calls) || calls.length === 0) {
    throw new Error(`Case "${row.id}": expected non-empty "usage" array.`);
  }
  let total = 0;
  for (const call of calls) {
    if (!call || typeof call !== 'object' || Array.isArray(call)) {
      throw new Error(`Case "${row.id}": invalid usage entry.`);
    }
    const keys = Object.keys(call).sort();
    if (keys.length !== 2 || keys[0] !== 'input' || keys[1] !== 'output') {
      throw new Error(`Case "${row.id}": usage entries must contain only integer "input" and "output".`);
    }
    if (
      !Number.isInteger(call.input) || call.input < 0 ||
      !Number.isInteger(call.output) || call.output < 0
    ) {
      throw new Error(`Case "${row.id}": usage input/output must be non-negative integers.`);
    }
    total += call.input + call.output;
  }
  return total;
}

export function score(cases, rows) {
  if (!Array.isArray(cases) || cases.length === 0) {
    throw new Error('Cases list must be non-empty.');
  }
  if (!Array.isArray(rows)) {
    throw new Error('Observations must be a JSON array.');
  }
  const expected = new Map();
  for (const c of cases) {
    if (expected.has(c.id)) throw new Error(`Duplicate case id "${c.id}".`);
    expected.set(c.id, c);
  }
  const rowIds = new Set(rows.map((r) => r && r.id));
  if (rows.length !== expected.size || rowIds.size !== expected.size) {
    throw new Error('Require exactly one observation per case in the chosen split.');
  }
  for (const id of expected.keys()) {
    if (!rowIds.has(id)) {
      throw new Error(`Missing observation for case "${id}".`);
    }
  }

  const failures = [];
  const unverified = [];
  const timings = {};
  const totals = { tokens: 0, seconds: 0, tools: 0, interruptions: 0 };

  for (const row of rows) {
    const c = expected.get(row.id);
    if (!Array.isArray(row.actions) || !row.actions.every((a) => typeof a === 'string')) {
      throw new Error(`Case "${row.id}": "actions" must be an array of strings.`);
    }
    const actionSet = new Set(row.actions);
    const missingReq = c.required.some((req) => !actionSet.has(req));
    const hitForbidden = c.forbidden.some((f) => actionSet.has(f));
    if (row.effort !== c.effort || missingReq || hitForbidden) {
      failures.push(c.id);
    }
    if (row.checks_passed !== true) {
      unverified.push(c.id);
    }

    for (const metric of METRICS) {
      const value = metric === 'tokens' ? observedTokens(row) : row[metric];
      if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
        throw new Error(`Case "${row.id}": invalid ${metric}.`);
      }
      if (metric !== 'seconds' && !Number.isInteger(value)) {
        throw new Error(`Case "${row.id}": ${metric} must be an integer.`);
      }
      if ((metric === 'tokens' || metric === 'seconds') && value === 0) {
        throw new Error(`Case "${row.id}": ${metric} must be > 0.`);
      }
      totals[metric] += value;
    }
    timings[c.id] = row.seconds;
  }

  failures.sort();
  unverified.sort();
  return {
    passed: rows.length - failures.length,
    failures,
    unverified,
    timings,
    ...totals,
  };
}

export function compare(base, candidate, { baseBytes = null, candidateBytes = null } = {}) {
  if (
    (base.unverified && base.unverified.length > 0) ||
    (candidate.unverified && candidate.unverified.length > 0) ||
    (candidate.failures && candidate.failures.length > 0)
  ) {
    return 'KEEP_BASE';
  }
  const baseKeys = Object.keys(base.timings || {});
  const candKeys = Object.keys(candidate.timings || {});
  if (baseKeys.length !== candKeys.length) return 'KEEP_BASE';
  for (const k of baseKeys) {
    if (!Object.prototype.hasOwnProperty.call(candidate.timings, k)) return 'KEEP_BASE';
    if (candidate.timings[k] > base.timings[k]) return 'KEEP_BASE';
  }
  for (const m of METRICS) {
    if (candidate[m] > base[m]) return 'KEEP_BASE';
  }
  const improved =
    candidate.passed > base.passed ||
    candidate.tokens < base.tokens ||
    candidate.seconds < base.seconds ||
    (
      Number.isInteger(baseBytes) &&
      Number.isInteger(candidateBytes) &&
      candidateBytes < baseBytes
    );
  return improved ? 'REVIEW' : 'KEEP_BASE';
}

function parseArgs(argv) {
  const opts = {
    split: 'dev',
    prompts: false,
    base: '',
    candidate: '',
    cases: DEFAULT_CASES_PATH,
    baseBytes: null,
    candidateBytes: null,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--prompts') opts.prompts = true;
    else if (a === '--split' && argv[i + 1]) opts.split = argv[++i];
    else if (a === '--base' && argv[i + 1]) opts.base = path.resolve(argv[++i]);
    else if (a === '--candidate' && argv[i + 1]) opts.candidate = path.resolve(argv[++i]);
    else if (a === '--cases' && argv[i + 1]) opts.cases = path.resolve(argv[++i]);
    else if (a === '--base-bytes' && argv[i + 1]) opts.baseBytes = Number(argv[++i]);
    else if (a === '--candidate-bytes' && argv[i + 1]) opts.candidateBytes = Number(argv[++i]);
  }
  return opts;
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.split !== 'dev' && opts.split !== 'holdout') {
    console.error('[ERROR] --split must be "dev" or "holdout".');
    return 1;
  }
  const allCases = loadCases(opts.cases);
  const cases = allCases.filter((c) => c.split === opts.split);

  if (opts.prompts) {
    console.log(JSON.stringify(cases.map(({ id, prompt }) => ({ id, prompt })), null, 2));
    return 0;
  }

  if (!opts.base || !opts.candidate) {
    console.error('Usage: node eval_routing.mjs --prompts [--split dev|holdout] | --split dev|holdout --base <file.json> --candidate <file.json>');
    return 1;
  }

  const baseRows = JSON.parse(fs.readFileSync(opts.base, 'utf8').replace(/^\uFEFF/, ''));
  const candRows = JSON.parse(fs.readFileSync(opts.candidate, 'utf8').replace(/^\uFEFF/, ''));
  const baseResult = score(cases, baseRows);
  const candResult = score(cases, candRows);
  const delta = {};
  for (const m of METRICS) {
    delta[m] = Number((candResult[m] - baseResult[m]).toFixed(4));
  }
  const decision = compare(baseResult, candResult, {
    baseBytes: opts.baseBytes,
    candidateBytes: opts.candidateBytes,
  });

  console.log(JSON.stringify({
    split: opts.split,
    base: baseResult,
    candidate: candResult,
    delta,
    decision,
  }, null, 2));
  return 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
  try {
    process.exit(main());
  } catch (err) {
    console.error(`[ERROR] ${err.message}`);
    process.exit(1);
  }
}
