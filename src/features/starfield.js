/** Decorative night sky. Purely visual: hidden from assistive tech. */

import { s } from '../core/dom.js';

function star(W, H) {
  const roll = Math.random();
  const r = roll < 0.72 ? Math.random() * 0.55 + 0.25 : roll < 0.95 ? Math.random() * 0.8 + 0.7 : Math.random() * 1.2 + 1.3;
  const opacity = roll < 0.72 ? 0.35 + Math.random() * 0.3 : 0.6 + Math.random() * 0.35;
  const fill = Math.random() < 0.12 ? '#ffe9c9' : Math.random() < 0.18 ? '#c9dcff' : '#e6edff';
  const el = s('circle', { cx: (Math.random() * W).toFixed(1), cy: (Math.random() * H).toFixed(1), r: r.toFixed(2), fill });
  if (Math.random() < 0.45) el.classList.add('twinkle');
  el.style.opacity = opacity.toFixed(2);
  el.style.animationDelay = `-${(Math.random() * 11).toFixed(1)}s`;
  return el;
}

function bandStar(W, H) {
  const t = Math.random();
  const el = s('circle', {
    cx: (t * W).toFixed(1),
    cy: (H * (0.15 + 0.55 * t) + (Math.random() - 0.5) * H * 0.18).toFixed(1),
    r: (Math.random() * 0.45 + 0.2).toFixed(2),
    fill: '#dfe8ff',
  });
  el.style.opacity = (0.18 + Math.random() * 0.25).toFixed(2);
  return el;
}

/** Draw the sky into document.body. Star count scales with screen size, capped. */
export function drawStarfield(win = window) {
  const W = win.innerWidth;
  const H = win.innerHeight + 80;
  const count = Math.min(700, Math.round((W * H) / 4200));
  const group = s('g', { class: 'drift' });
  for (let i = 0; i < count; i++) group.append(star(W, H));
  for (let i = 0; i < Math.round(W / 3); i++) group.append(bandStar(W, H));
  const sky = s('svg', { class: 'sky', viewBox: `0 0 ${W} ${H}`, 'aria-hidden': 'true', focusable: 'false' }, group);
  document.body.prepend(sky);
}
