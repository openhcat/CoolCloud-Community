#!/usr/bin/env node
/**
 * Guard the tracked 50-app suite.
 *
 *   node scripts/check-suite.mjs
 *
 * The suite lives in web/js/apps/suite-phase1 so a fresh clone has it, while
 * CC NEWS lists the same apps in news/data/apps.json. If the two drift, one of
 * them is wrong: fail here instead of shipping a missing or extra app.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PHASE1_CONFIGS } from '../web/js/apps/suite-phase1.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const news = JSON.parse(fs.readFileSync(path.join(ROOT, 'news/data/apps.json'), 'utf8'));

const configs = Object.entries(PHASE1_CONFIGS);
const problems = [];

if (configs.length !== 50) problems.push(`suite has ${configs.length} apps, expected 50`);

const catalogue = new Map(news.map((app) => [`cc:${app.id}`, app]));
const missing = configs.filter(([id]) => !catalogue.has(id)).map(([id]) => id);
const extra = [...catalogue.keys()].filter((id) => !PHASE1_CONFIGS[id]);
if (missing.length) problems.push(`not in news/data/apps.json: ${missing.join(', ')}`);
if (extra.length) problems.push(`in news/data/apps.json but not the suite: ${extra.join(', ')}`);

for (const [id, config] of configs) {
  const fail = (message) => problems.push(`${id}: ${message}`);
  if (!config.title || !config.noun || !config.category || !config.description) fail('missing title, noun, category or description');
  if (!Array.isArray(config.fields) || config.fields.length < 3) fail('needs at least three fields');
  if (typeof config.card !== 'function') fail('missing card()');
  if (!config.guide || !Array.isArray(config.guide.steps) || !config.guide.steps.length) fail('missing guide steps');
  if (typeof config.signal !== 'function' && typeof config.kpis === 'function') fail('kpis() without signal()');
  if (typeof config.kpis !== 'function' && typeof config.signal === 'function') fail('signal() without kpis()');
  const list = catalogue.get(id);
  if (list && list.collection !== config.collection) fail(`collection ${config.collection} != catalogue ${list.collection}`);
}

const withSignals = configs.filter(([, config]) => typeof config.signal === 'function').length;
/* Batches 2-4 ship per-app hooks; batch 1 shipped the shared surface only.
   Fifteen apps is the floor after batch 4, so a config that loses its pair of
   hooks (or a new batch copied without them) fails here. */
if (withSignals < 20) problems.push(`only ${withSignals} apps have signal/kpis, expected at least 20`);

if (problems.length) {
  console.error(`Suite check failed (${problems.length}):`);
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}

console.log(`Suite OK: ${configs.length} apps, ${withSignals} with signal/kpis, catalogue matches.`);
