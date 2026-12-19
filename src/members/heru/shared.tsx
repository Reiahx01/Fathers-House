/** Shared helpers and small parts for the members Heru page. */

import { Section } from '../../components/Section';
import type { HeruData, HeruSon } from '../types';

export type Lab = (k: string, v?: Record<string, string | number>) => string;
export type View = 'nelson' | 'khepra';
export const WALK_STEPS = 5;
export function JarArt({ s, glyph }: { s: HeruSon; glyph: string }) {
  return (
    <span className="hr-art" aria-hidden="true">
      <span className={`hr-head hr-h-${s.headId}`} />
      <span className="hr-lid" />
      <span className="hr-body">
        <span className="hr-glyph">{glyph}</span>
      </span>
    </span>
  );
}
export function Who({ d, L }: { d: HeruData; L: Lab }) {
  return (
    <Section heading={L('who_h')} lead={L('who_lead')}>
      <div className="m-grid">
        {d.who.map((w) => (
          <article key={w.title} className="card">
            <h3>{w.title}</h3>
            <p>{w.text}</p>
            {w.quote ? <p className="m-quote">“{w.quote}”</p> : null}
          </article>
        ))}
      </div>
    </Section>
  );
}
