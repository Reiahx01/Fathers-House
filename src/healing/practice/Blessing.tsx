/** His blessing, sealed until seven days in a row of practice (it can always be opened early). */

import { useState } from 'react';
import { Section } from '../../components/Section';
import { useApp } from '../../app/AppContext';
import { Rich } from '../../members/Rich';
import { useHealVault, useHL } from '../HealingContext';
import { Sources } from '../parts';
import { anyDone, dayStorageKey, lastDays, parseDay } from '../practiceLog';
import { streak } from '../roomsLogic';

export function Blessing() {
  const { blessing } = useHealVault();
  const t = useHL();
  const { store } = useApp();
  const [early, setEarly] = useState(false);
  const days = lastDays(new Date(), 8).map((d) => anyDone(parseDay(store.get(dayStorageKey(d)))));
  const run = streak(days);
  const open = run >= 7 || early;
  return (
    <Section heading={`🙌 ${t('blessing')}`}>
      <div className={`card h-bless${open ? ' open' : ''}`}>
        {open ? (
          <>
            {run >= 7 ? <p className="small h-center">✨ {t('bless_earned')}</p> : null}
            <p>
              <Rich nodes={blessing.text} />
            </p>
            <Sources src={blessing.src} />
          </>
        ) : (
          <>
            <div className="h-seal" aria-hidden="true">
              📜
            </div>
            <p className="h-center">{t('bless_sealed', { n: run })}</p>
            <div className="h-week h-bless-days" aria-hidden="true">
              {Array.from({ length: 7 }, (_, i) => (
                <span key={i} className={i < run ? 'on' : undefined} />
              ))}
            </div>
            <div className="row row-center">
              <button className="linkish small" type="button" onClick={() => setEarly(true)}>
                {t('bless_early')}
              </button>
            </div>
          </>
        )}
      </div>
    </Section>
  );
}
