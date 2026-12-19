/** Shared helpers and small parts for the members Herbs page. */

import { type CSSProperties } from 'react';
import type { HerbPlant, HerbsPoint } from '../types';

export type Lab = (k: string, v?: Record<string, string | number>) => string;
export const FIGURE = ['hb-head', 'hb-torso', 'hb-arm hb-arm-l', 'hb-arm hb-arm-r', 'hb-leg hb-leg-l', 'hb-leg hb-leg-r'];
export function Art({ p }: { p: HerbPlant }) {
  return (
    <span className={`hb-art hb-a-${p.art}`} style={{ '--c': p.color } as CSSProperties} aria-hidden="true">
      {[0, 1, 2, 3, 4].map((k) => (
        <span key={k} />
      ))}
    </span>
  );
}
export function Note({ kind, glyph, label, text }: { kind: string; glyph: string; label: string; text?: string }) {
  if (!text) return null;
  return (
    <p className={`small hb-${kind}`}>
      <span aria-hidden="true">{glyph} </span>
      <strong>{label}:</strong> {text}
    </p>
  );
}
export function Points({ items }: { items: HerbsPoint[] }) {
  return (
    <div className="hb-points">
      {items.map((x) => (
        <details key={x.title} className="card hb-point">
          <summary>{x.title}</summary>
          <p>{x.text}</p>
          {x.quote ? <p className="m-quote">“{x.quote}”</p> : null}
          <p className="small">→ {x.src}</p>
        </details>
      ))}
    </div>
  );
}
