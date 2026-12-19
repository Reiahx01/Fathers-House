/** Today's affirmation, one line per breath, inside a slowly breathing ring. */

import { useState } from 'react';
import { Rich } from '../../members/Rich';
import { useHealVault, useHL } from '../HealingContext';
import { Sources, Tick } from '../parts';

export function Breath({ said, onSaid }: { said: boolean; onSaid: (v: boolean) => void }) {
  const { affirmation } = useHealVault();
  const t = useHL();
  const lines = affirmation.lines;
  const [i, setI] = useState(-1);
  const [all, setAll] = useState(false);
  const playing = i >= 0 && i < lines.length;
  const finished = i >= lines.length;
  const next = () => {
    const j = i + 1;
    setI(j);
    if (j >= lines.length) onSaid(true);
  };
  return (
    <div className="card h-aff">
      <div className={`h-breath${playing ? ' on' : ''}${finished ? ' done' : ''}`} aria-hidden="true">
        <span className="h-breath-ring" />
        <span className="h-breath-ring h-breath-ring2" />
      </div>
      <div className="h-breath-text" aria-live="polite">
        {all ? (
          lines.map((l) => (
            <p key={l} className="h-aff-line">
              {l}
            </p>
          ))
        ) : playing ? (
          <>
            <p className="small">{t('breath_cue')}</p>
            <p className="h-aff-line h-aff-now" key={i}>
              {lines[i]}
            </p>
            <p className="small">{t('flow_step', { i: i + 1, n: lines.length })}</p>
          </>
        ) : finished ? (
          <p className="h-aff-line">{t('breath_done')}</p>
        ) : (
          <p className="small">{t('breath_intro')}</p>
        )}
      </div>
      <div className="row row-center">
        {!all ? (
          <button className="primary" type="button" onClick={playing ? next : () => setI(0)}>
            {playing ? (i === lines.length - 1 ? t('breath_last') : t('breath_next')) : finished ? t('breath_again') : t('breath_begin')}
          </button>
        ) : null}
        <button className="ghost" type="button" onClick={() => setAll(!all)}>
          {all ? t('breath_one') : t('show_all')}
        </button>
      </div>
      <p className="small">
        <Rich nodes={affirmation.note} />
      </p>
      <Sources src={affirmation.src} />
      <Tick checked={said} onChange={onSaid} label={t('aff_done')} />
    </div>
  );
}
