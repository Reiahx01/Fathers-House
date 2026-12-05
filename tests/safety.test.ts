/** Source scan for patterns this project bans (belt and braces with the lint rules). */
import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CSP, CSP_DIRECTIVES } from '../csp';

const root = fileURLToPath(new URL('..', import.meta.url));

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

const BANNED: [RegExp, string][] = [
  [/dangerouslySetInnerHTML|\.innerHTML\b|\.outerHTML\b|insertAdjacentHTML/, 'HTML string injection'],
  [/\beval\s*\(|new\s+Function\s*\(/, 'dynamic code execution'],
  [/document\.write/, 'document.write'],
  [/\bfetch\s*\(|XMLHttpRequest|navigator\.sendBeacon|new\s+WebSocket/, 'network request'],
  [/google-analytics|googletagmanager|facebook\.net|doubleclick|hotjar|segment\.io/, 'third-party tracker'],
  [/["']http:\/\//, 'insecure http:// URL'],
];

describe('source safety scan', () => {
  const files = [...walk(join(root, 'src')), join(root, 'index.html')].filter((f) => /\.(ts|tsx|html)$/.test(f));
  it.each(files.map((f) => [relative(root, f), f]))('%s has no banned patterns', (_rel, file) => {
    const lines = readFileSync(file, 'utf8').split('\n');
    const hits = lines.flatMap((line, i) => BANNED.filter(([re]) => re.test(line)).map(([, why]) => `line ${i + 1}: ${why}`));
    expect(hits).toEqual([]);
  });
});

describe('content security policy', () => {
  it('stays strict', () => {
    expect(CSP).not.toMatch(/unsafe-|\*|http:/);
    expect(CSP_DIRECTIVES['default-src']).toBe("'none'");
    expect(CSP_DIRECTIVES['script-src']).toBe("'self'");
    expect(CSP_DIRECTIVES['frame-src']).toBe('https://www.youtube-nocookie.com');
  });
});
