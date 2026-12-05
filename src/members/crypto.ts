/**
 * Unlocking the members content, entirely in the browser (Web Crypto). Nothing is sent anywhere.
 * Format: gzip(JSON) encrypted with AES-256-GCM; the key comes from the password via PBKDF2-SHA-256.
 * A wrong password fails the GCM authentication check, so no password is stored anywhere.
 */

export interface Sealed {
  v: 1;
  kdf: 'PBKDF2-SHA-256';
  iter: number;
  salt: string;
  iv: string;
  data: string;
}

export class WrongPassword extends Error {
  constructor() {
    super('wrong password');
    this.name = 'WrongPassword';
  }
}

export function isSealed(x: unknown): x is Sealed {
  if (!x || typeof x !== 'object') return false;
  const s = x as Record<string, unknown>;
  return s.v === 1 && s.kdf === 'PBKDF2-SHA-256' && typeof s.iter === 'number' && s.iter >= 100000 &&
    typeof s.salt === 'string' && typeof s.iv === 'string' && typeof s.data === 'string';
}

export function fromBase64(s: string): Uint8Array<ArrayBuffer> {
  const bin = atob(s);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function deriveKey(password: string, salt: Uint8Array<ArrayBuffer>, iter: number, usage: KeyUsage): Promise<CryptoKey> {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password.normalize('NFC')), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter }, base, { name: 'AES-GCM', length: 256 }, false, [usage]);
}

async function gunzip(bytes: ArrayBuffer): Promise<string> {
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Response(stream).text();
}

/** Decrypt and parse. Throws WrongPassword when the password doesn't match. */
export async function unseal(sealed: Sealed, password: string): Promise<unknown> {
  const key = await deriveKey(password.trim(), fromBase64(sealed.salt), sealed.iter, 'decrypt');
  let plain: ArrayBuffer;
  try {
    plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromBase64(sealed.iv) }, key, fromBase64(sealed.data));
  } catch {
    throw new WrongPassword();
  }
  return JSON.parse(await gunzip(plain)) as unknown;
}
