/** Pure star generation for the decorative sky (random source injectable for tests). */

export interface Star {
  cx: number;
  cy: number;
  r: number;
  fill: string;
  opacity: number;
  twinkle: boolean;
  delay: number;
}

export function makeStars(width: number, height: number, rand: () => number = Math.random): Star[] {
  const stars: Star[] = [];
  const count = Math.min(700, Math.round((width * height) / 4200));
  for (let i = 0; i < count; i++) {
    const roll = rand();
    const r = roll < 0.72 ? rand() * 0.55 + 0.25 : roll < 0.95 ? rand() * 0.8 + 0.7 : rand() * 1.2 + 1.3;
    const opacity = roll < 0.72 ? 0.35 + rand() * 0.3 : 0.6 + rand() * 0.35;
    const tint = rand();
    const fill = tint < 0.12 ? '#ffe9c9' : tint < 0.3 ? '#c9dcff' : '#e6edff';
    stars.push({ cx: rand() * width, cy: rand() * height, r, fill, opacity, twinkle: rand() < 0.45, delay: rand() * 11 });
  }
  // the faint diagonal band
  for (let i = 0; i < Math.round(width / 3); i++) {
    const t = rand();
    stars.push({
      cx: t * width,
      cy: height * (0.15 + 0.55 * t) + (rand() - 0.5) * height * 0.18,
      r: rand() * 0.45 + 0.2,
      fill: '#dfe8ff',
      opacity: 0.18 + rand() * 0.25,
      twinkle: false,
      delay: 0,
    });
  }
  return stars;
}
