#!/usr/bin/env node
// Validates every content file. Run: npm run validate
import { checkAllContent } from './lib/check-content.mjs';

const problems = await checkAllContent();
if (problems.length) {
  console.error(`Content check failed (${problems.length}):`);
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
console.log('Content OK.');
