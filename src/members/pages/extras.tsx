/** Small interactive worksheets from his homework, saved on this device only. */

import { useId } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { useStoredState } from '../../hooks/useStoredState';
import { booleanRecord, isRecord } from '../../core/guards';
import { useLabel, useLabelList } from '../MembersContext';
import { WorkButton } from '../work/WorkPanel';

const sizeOf = (raw: unknown): number => (typeof raw === 'number' && Number.isFinite(raw) && raw >= 0 && raw <= 300 ? raw : 80);

export function PresenceSize() {
  const t = useLabel();
  const [ft, setFt] = useStoredState('m:presence:size', sizeOf);
  const id = useId();
  const r = 12 + (Math.min(ft, 200) / 200) * 86;
  return (
    <Section heading={t('presence_size_title')} lead={t('presence_size_lead')}>
      <div className="card m-size">
        <svg className="m-size-viz" viewBox="-100 -100 200 200" aria-hidden="true" focusable="false">
          <circle r={98} className="m-size-ring" />
          <circle r={r} className="m-size-fill" />
          <circle r={5} className="m-size-you" />
        </svg>
        <div>
          <label htmlFor={id}>{t('presence_size_label')}</label>
          <input id={id} type="range" min={0} max={200} step={5} value={ft} onChange={(e) => setFt(Number(e.target.value))} aria-valuetext={t('presence_size_value', { n: ft })} />
          <p className="m-size-n" aria-hidden="true">
            {t('presence_size_value', { n: ft })}
          </p>
        </div>
      </div>
    </Section>
  );
}

export function PresenceFill({ options }: { options: string[] }) {
  const t = useLabel();
  const [on, setOn] = useStoredState('m:presence:fill', booleanRecord);
  if (!options.length) return null;
  return (
    <Section heading={t('presence_fill_title')} lead={t('presence_fill_lead')}>
      <div className="chips" role="group" aria-label={t('presence_fill_title')}>
        {options.map((o) => (
          <ToggleButton key={o} className="chip" pressed={Boolean(on[o])} onClick={() => setOn({ ...on, [o]: !on[o] })}>
            {o}
          </ToggleButton>
        ))}
      </div>
      <div className="row m-workstarts" aria-live="polite">
        {options.filter((o) => on[o]).length ? (
          options
            .filter((o) => on[o])
            .map((o) => (
              <WorkButton key={o} req={{ ctx: 'presence', label: t('work_presence_btn', { x: o.toLowerCase() }), intent: t('work_presence_intent', { x: o.toLowerCase() }) }}>
                {t('work_presence_btn', { x: o.toLowerCase() })}
              </WorkButton>
            ))
        ) : (
          <p className="small">{t('work_presence_pick')}</p>
        )}
      </div>
      <p className="small">{t('journal_saved')}</p>
    </Section>
  );
}

const trustOf = (raw: unknown): Record<string, number> => {
  const out: Record<string, number> = {};
  if (isRecord(raw)) for (const [k, v] of Object.entries(raw)) if (typeof v === 'number' && v >= 0 && v <= 4) out[k] = v;
  return out;
};

export function TrustTracker() {
  const t = useLabel();
  const people = useLabelList('trust_people');
  const levels = useLabelList('trust_levels');
  const [trust, setTrust] = useStoredState('m:glory:trust', trustOf);
  return (
    <Section heading={t('trust_title')} lead={t('trust_lead')}>
      <div className="card m-trust">
        {people.map((p, i) => (
          <div className="m-trust-row" key={p} role="group" aria-label={p}>
            <span className="m-trust-name">{p}</span>
            <div className="seg">
              {levels.map((l, j) => (
                <ToggleButton key={l} pressed={trust[i] === j} aria-label={`${p}: ${l}`} onClick={() => setTrust({ ...trust, [i]: j })}>
                  {l}
                </ToggleButton>
              ))}
            </div>
            <WorkButton req={{ ctx: 'glory', label: t('work_glory_btn', { x: p }), intent: t('work_glory_intent', { x: p }) }} className="ghost ghost-sm">
              {t('work_glory_btn', { x: p })}
            </WorkButton>
          </div>
        ))}
        <p className="small">{t('journal_saved')}</p>
      </div>
    </Section>
  );
}
