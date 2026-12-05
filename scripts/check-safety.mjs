#!/usr/bin/env node
// Fails the build if source code uses patterns this project bans. Run: npm run check:safety
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BANNED = [
  [/\.innerHTML\b|\.outerHTML\b|insertAdjacentHTML/, 'HTML string injection (use core/dom.js)'],
  [/\beval\s*\(|new\s+Function\s*\(/, 'dynamic code execution'],
  [/document\.write/, 'document.write'],
  [/setTimeout\s*\(\s*['"`]|setInterval\s*\(\s*['"`]/, 'string timers'],
  [/\bon[a-z]+\s*=\s*["']/, 'inline event handler attribute'],
  [/https?:\/\/(?!www\.youtube-nocookie\.com)[\w.-]*(google-analytics|googletagmanager|facebook|doubleclick)/, 'third-party tracker'],
];

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(p);
    else if (/\.(js|mjs|html)$/.test(entry.name)) yield p;
  }
}

const failures = [];
for (const dir of ['src', 'index.html']) {
  const full = path.join(ROOT, dir);
  const files = dir.endsWith('.html') ? [full] : walk(full);
  for await (const file of files) {
    const lines = (await readFile(file, 'utf8')).split('\n');
    lines.forEach((line, i) => {
      for (const [re, why] of BANNED) if (re.test(line)) failures.push(`${path.relative(ROOT, file)}:${i + 1}  ${why}`);
    });
  }
}
if (failures.length) {
  console.error('Safety check failed:');
  for (const f of failures) console.error(`  - ${f}`);
  process.exit(1);
}
console.log('Safety check OK.');
