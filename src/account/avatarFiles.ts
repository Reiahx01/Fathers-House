/**
 * Turns a chosen file into a small data: URL for the profile row (no file storage, no new image origin).
 * Photos are redrawn at 256 px, which drops location and camera details (EXIF).
 */

import { isAvatarDataUrl, isGifHeader, MAX_GIF_BYTES } from './rules';

export type AvatarProblem = 'gif_too_big' | 'gif_not_gif' | 'photo_too_big';

export class AvatarError extends Error {
  constructor(readonly problem: AvatarProblem) {
    super(problem);
  }
}

function toDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error('read failed'));
    reader.readAsDataURL(blob);
  });
}

export async function gifToDataUrl(file: File): Promise<string> {
  if (file.size > MAX_GIF_BYTES) throw new AvatarError('gif_too_big');
  const head = new Uint8Array(await file.slice(0, 6).arrayBuffer());
  if (!isGifHeader(head)) throw new AvatarError('gif_not_gif');
  const url = await toDataUrl(new Blob([file], { type: 'image/gif' }));
  if (!isAvatarDataUrl(url)) throw new AvatarError('gif_too_big');
  return url;
}

export async function photoToDataUrl(file: File, size = 256): Promise<string> {
  if (file.size > 20 * 1024 * 1024) throw new AvatarError('photo_too_big');
  const bitmap = await createImageBitmap(file); // rejects anything that isn't an image
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new AvatarError('photo_too_big');
  const scale = Math.max(size / bitmap.width, size / bitmap.height);
  const w = bitmap.width * scale;
  const h = bitmap.height * scale;
  ctx.drawImage(bitmap, (size - w) / 2, (size - h) / 2, w, h); // centred square crop
  bitmap.close();
  const url = canvas.toDataURL('image/webp', 0.85); // browsers without webp return png
  if (!isAvatarDataUrl(url)) throw new AvatarError('photo_too_big');
  return url;
}
