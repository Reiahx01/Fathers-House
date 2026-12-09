#!/usr/bin/env node
/**
 * Encrypt the members content for the site.
 *   node scripts/seal-members.mjs <plain.json> "<password>" [out.json]
 * Writes src/members/vault.enc.json (or out.json; the healing area uses src/healing/vault.enc.json
 * with its own password). Keep the plain JSON OUT of the repo (members-src/ is git-ignored).
 * Changing the password: run this again with the new one. Older encrypted copies stay in git history,
 * so anyone who knew the old password can still read the old content.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { createCipheriv, pbkdf2Sync, randomBytes } from 'node:crypto';

const [, , input, password, out = 'src/members/vault.enc.json'] = process.argv;
if (!input || !password) {
  console.error('usage: node scripts/seal-members.mjs <plain.json> "<password>"');
  process.exit(1);
}
const data = JSON.parse(readFileSync(input, 'utf8'));
if (data.v !== 1) throw new Error('not members content (v !== 1)');
const iter = 600000;
const salt = randomBytes(16);
const iv = randomBytes(12);
const key = pbkdf2Sync(Buffer.from(password.trim().normalize('NFC')), salt, iter, 32, 'sha256');
const cipher = createCipheriv('aes-256-gcm', key, iv);
const body = gzipSync(Buffer.from(JSON.stringify(data)), { level: 9 });
const ct = Buffer.concat([cipher.update(body), cipher.final(), cipher.getAuthTag()]);
const sealed = { v: 1, kdf: 'PBKDF2-SHA-256', iter, salt: salt.toString('base64'), iv: iv.toString('base64'), data: ct.toString('base64') };
writeFileSync(out, JSON.stringify(sealed) + '\n');
console.log(`sealed → ${out}`);
