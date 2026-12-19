/** The health trinity as a triangle you shape with today's check-in (work, rest, diet). */

import { useId } from 'react';
import { Section } from '../../components/Section';
import { useStoredState } from '../../hooks/useStoredState';
import { useHealVault, useHL } from '../HealingContext';
import { Blocks } from '../parts';
import { BALANCE_KEYS, balanceKey, parseBalance, trianglePoints } from '../roomsLogic';

export function Balance() {
  const v = useHealVault();
  const t = useHL();
  const base = useId();
  const [bal, setBal] = useStoredState(balanceKey(new Date()), parseBalance);
  const even = Math.max(bal.work, bal.rest, bal.diet) - Math.min(bal.work, bal.rest, bal.diet) <= 2;
  return (
    <Section heading={`⚖️ ${t('b_trinity')}`} lead={t('b_trinity_lead')}>
      <div className="card h-balance">
        <svg viewBox="0 0 100 100" className="h-tri" aria-hidden="true">
          <polygon className="h-tri-frame" points={trianglePoints({ work: 10, rest: 10, diet: 10 })} />
          <polygon className="h-tri-mid" points={trianglePoints({ work: 5, rest: 5, diet: 5 })} />
          <polygon className={`h-tri-me${even ? ' even' : ''}`} points={trianglePoints(bal)} />
          <text x="50" y="9">{t('bal_work')}</text>
          <text x="91" y="80">{t('bal_rest')}</text>
          <text x="9" y="80">{t('bal_diet')}</text>
        </svg>
        <div className="h-bal-sliders">
          <p className="small">{t('bal_lead')}</p>
          {BALANCE_KEYS.map((k) => (
            <div key={k} className="h-bal-row">
              <label htmlFor={`${base}-${k}`}>
                {t(`bal_${k}`)}: <b>{bal[k]}</b>
              </label>
              <input id={`${base}-${k}`} type="range" min={0} max={10} value={bal[k]} onChange={(e) => setBal({ ...bal, [k]: Number(e.target.value) })} />
            </div>
          ))}
          <p className="small" role="status">
            {even ? t('bal_even') : t('bal_uneven')}
          </p>
        </div>
      </div>
      <Blocks blocks={v.trinity} />
    </Section>
  );
}
