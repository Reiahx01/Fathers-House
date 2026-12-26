/**
 * A profile picture. Emoji render as text. GIFs show a still first frame for visitors who prefer
 * reduced motion. Anything unexpected shows the default emoji.
 */

import { useEffect, useRef } from 'react';
import { DEFAULT_EMOJI, isAvatarDataUrl, type Profile } from './rules';

type Size = 'sm' | 'md' | 'lg';
const PX: Record<Size, number> = { sm: 32, md: 48, lg: 96 };

function prefersReducedMotion(): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function Avatar({ profile, label, size = 'md' }: { profile: Profile; label: string; size?: Size }) {
  const px = PX[size];
  const image = profile.avatar_kind !== 'emoji' && isAvatarDataUrl(profile.avatar_value) ? profile.avatar_value : null;
  const still = image !== null && profile.avatar_kind === 'gif' && prefersReducedMotion();
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!still || !image) return;
    const img = new Image();
    img.onload = () => canvas.current?.getContext('2d')?.drawImage(img, 0, 0, px, px); // first frame only
    img.src = image;
  }, [still, image, px]);

  if (!image) {
    const emoji = profile.avatar_kind === 'emoji' ? profile.avatar_value : DEFAULT_EMOJI;
    return (
      <span className={`avatar avatar-${size} avatar-emoji`} role="img" aria-label={label}>
        {emoji}
      </span>
    );
  }
  if (still) return <canvas ref={canvas} className={`avatar avatar-${size}`} width={px} height={px} role="img" aria-label={label} />;
  return <img className={`avatar avatar-${size}`} src={image} alt={label} width={px} height={px} decoding="async" />;
}
