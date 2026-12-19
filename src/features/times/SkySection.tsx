/**
 * Times & seasons: the twelve signs of the sky (the Mazzaroth of Job 38:32) on a wheel, each with the
 * Hebrew month and tribe that later Jewish tradition pairs with it. Today's sign is marked; your birth
 * sign is saved on this device.
 */

import { useState, type CSSProperties } from 'react';
import { useStage } from '../../pages/StageContext';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { useStoredState } from '../../hooks/useStoredState';
import { template } from '../../core/format';
import { houseOn, parseHouse, ringPos } from '../../core/mazzaroth';

export function SkySection() {
  const cfg = useStage().page.sections.sky;
  const today = new Date();
  const signs = cfg?.signs ?? [];
  const now = houseOn(signs, today.getMonth() + 1, today.getDate());
  const [sel, setSel] = useState('');
  const [raw, setRaw] = useStoredState<unknown>('t:sky:birth', (r) => r);
  if (!cfg) return null;
  const birth = parseHouse(raw, signs.map((s) => s.id));
  const s = signs.find((x) => x.id === (sel || now?.id)) ?? signs[0];
  return (
    <Section heading={cfg.heading} lead={cfg.lead}>
      <div className="ts-sky">
        <div className="ts-ring" role="group" aria-label={cfg.ring_label}>
          <span className="ts-ring-line" aria-hidden="true" />
          <span className="ts-ring-sun" aria-hidden="true" />
          {signs.map((x, i) => {
            const [l, t] = ringPos(i, signs.length);
            const tags = [x.id === now?.id ? cfg.now_tag : '', x.id === birth ? cfg.birth_tag : ''].filter(Boolean).join(', ');
            return (
              <ToggleButton
                key={x.id}
                className={`ts-sign${x.id === now?.id ? ' is-now' : ''}${x.id === birth ? ' is-birth' : ''}`}
                pressed={s?.id === x.id}
                onClick={() => setSel(x.id)}
                style={{ left: `${l}%`, top: `${t}%` } as CSSProperties}
                aria-label={tags ? `${x.name}, ${tags}` : x.name}
              >
                <span className="ts-glyph" aria-hidden="true">
                  {x.glyph}
                </span>
                <span className="ts-sname" aria-hidden="true">
                  {x.name}
                </span>
              </ToggleButton>
            );
          })}
        </div>
        {s ? (
          <div className="card ts-sign-card" aria-live="polite">
            <p className="kicker">
              {[s.dates, s.id === now?.id ? cfg.now_tag : '', s.id === birth ? cfg.birth_tag : ''].filter(Boolean).join(' · ')}
            </p>
            <h3>
              <span aria-hidden="true">{s.glyph} </span>
              {s.name}
            </h3>
            <dl className="ts-dl">
              <dt>{cfg.month_label}</dt>
              <dd>{s.month}</dd>
              <dt>{cfg.tribe_label}</dt>
              <dd>{s.tribe}</dd>
            </dl>
            {s.note ? <p className="small">{s.note}</p> : null}
            <div className="row">
              {birth === s.id ? (
                <button className="ghost" type="button" onClick={() => setRaw('')}>
                  {cfg.unset_birth}
                </button>
              ) : (
                <button className="ghost" type="button" onClick={() => setRaw(s.id)}>
                  {cfg.set_birth}
                </button>
              )}
            </div>
          </div>
        ) : null}
      </div>
      {now ? <p className="small">{template(cfg.now_line, { name: now.name })}</p> : null}
      <p className="small">{cfg.note}</p>
    </Section>
  );
}
