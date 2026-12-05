/** The nine-fruit tracker: tap shows · growing · thin for each fruit, saved per day on the device. */

import { useMemo, useState } from 'react';
import { useApp } from '../../app/AppContext';
import { useStage } from '../../pages/StageContext';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { QuoteBlock } from '../../components/QuoteBlock';
import { template } from '../../core/format';
import { createFruitStore } from './fruitStore';

export function FruitSection() {
  const { store, site } = useApp();
  const stage = useStage();
  const cfg = stage.page.sections.fruit;
  const config = stage.page.fruit;
  const data = useMemo(
    () => (config ? createFruitStore(store, config.items.map((i) => i.id), config.states.map((s) => s.id)) : null),
    [store, config],
  );
  const [day, setDay] = useState(() => data?.today() ?? {});
  const [status, setStatus] = useState('');
  if (!cfg || !config || !data) return null;

  const counts = data.counts();
  const toggle = (fruitId: string, stateId: string) => {
    const r = data.toggle(fruitId, stateId);
    setDay(r.day);
    setStatus(r.ok ? cfg.saved : site.ui.journal.blocked);
  };
  const clear = () => {
    data.clearToday();
    setDay({});
    setStatus('');
  };

  return (
    <Section heading={cfg.heading} lead={cfg.lead}>
      <div className="card">
        <div className="fruit-list">
          {config.items.map((item) => (
            <div className="fruit-row" role="group" aria-label={item.label} key={item.id}>
              <span className="fruit-name">{item.label}</span>
              <div className="seg fruit-seg">
                {config.states.map((st) => (
                  <ToggleButton
                    key={st.id}
                    className={`state-${st.id}`}
                    pressed={day[item.id] === st.id}
                    aria-label={`${item.label}: ${st.label}`}
                    onClick={() => toggle(item.id, st.id)}
                  >
                    {st.label}
                  </ToggleButton>
                ))}
              </div>
            </div>
          ))}
        </div>
        <p className="fruit-summary" aria-live="polite">
          {template(cfg.summary, counts)}
        </p>
        {counts.thin ? <p className="fruit-thin">{cfg.thin_prompt}</p> : null}
        <div className="row">
          <button className="ghost" type="button" onClick={clear}>
            {cfg.clear}
          </button>
          <span className="saved" role="status">
            {status}
          </span>
        </div>
        <p className="small">{template(cfg.history, { n: data.daysRecorded() })}</p>
        <QuoteBlock quote={cfg.quote} size="sm" />
      </div>
    </Section>
  );
}
