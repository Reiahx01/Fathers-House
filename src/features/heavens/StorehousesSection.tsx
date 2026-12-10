/** The first-heaven storehouses as a compass: four gates, three storehouses each. Pick a need to see which gate to speak to. */

import { useState } from 'react';
import { useStage } from '../../pages/StageContext';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { QuoteBlock } from '../../components/QuoteBlock';
import { template } from '../../core/format';

const POS: Record<string, string> = { north: 'n', east: 'e', south: 's', west: 'w' };

export function StorehousesSection() {
  const stage = useStage();
  const cfg = stage.page.sections.storehouses;
  const [gate, setGate] = useState(cfg?.gates[0]?.id ?? 'north');
  const [need, setNeed] = useState('');
  if (!cfg) return null;
  const g = cfg.gates.find((x) => x.id === gate) ?? cfg.gates[0];
  const nd = cfg.needs.find((x) => x.id === need);
  const pickNeed = (id: string) => {
    const n = cfg.needs.find((x) => x.id === id);
    setNeed(need === id ? '' : id);
    if (n) setGate(n.gate);
  };
  return (
    <Section heading={cfg.heading} lead={cfg.lead}>
      <div className="chips" role="group" aria-label={cfg.need_label}>
        {cfg.needs.map((n) => (
          <ToggleButton key={n.id} className="chip" pressed={need === n.id} onClick={() => pickNeed(n.id)}>
            {n.label}
          </ToggleButton>
        ))}
      </div>
      <div className="sh-wrap">
        <div className="sh-compass" role="group" aria-label={cfg.gate_label}>
          {cfg.gates.map((x) => (
            <ToggleButton key={x.id} className={`sh-gate sh-${POS[x.id] ?? 'n'}`} pressed={gate === x.id} onClick={() => setGate(x.id)}>
              {x.label}
            </ToggleButton>
          ))}
          <span className="sh-core" aria-hidden="true">
            🧭
          </span>
        </div>
        {g ? (
          <div className="card sh-detail" aria-live="polite">
            <h3>{g.label}</h3>
            <ul className="sh-houses">
              {g.houses.map((h) => {
                const hit = nd && nd.gate === g.id && nd.side === h.side;
                return (
                  <li key={h.side} className={hit ? `hit ${nd.action}` : undefined}>
                    <b>{h.side}:</b> {h.holds}
                    {hit ? <span className="sh-act"> {nd.action === 'open' ? cfg.open : cfg.close}</span> : null}
                  </li>
                );
              })}
            </ul>
            {nd ? <p className="sh-say">{template(cfg.advice, { action: nd.action === 'open' ? cfg.open : cfg.close, side: nd.side, gate: g.label })}</p> : null}
          </div>
        ) : null}
      </div>
      <div className="card">
        <QuoteBlock quote={cfg.quote} size="sm" />
      </div>
    </Section>
  );
}
