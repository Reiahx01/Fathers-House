/** Members Royal page sections: Refine, Seat, Impart. */

import { useId, useState, type CSSProperties } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { useStoredState } from '../../hooks/useStoredState';
import { booleanRecord, stringRecord } from '../../core/guards';
import { template } from '../../core/format';
import { StayTimer } from '../HeavenJourney';
import { clampStep, litSeats, parseMinutes, parseNote, progress } from '../royalStore';
import type { RoyalData } from '../types';
import { SEATS, type Lab } from './shared';

export function Refine({ d, L }: { d: RoyalData; L: Lab }) {
  const [i, setI] = useState(0);
  const steps = d.refine.steps;
  const at = clampStep(i, steps.length);
  const s = steps[at];
  const art = ['is-salt', 'is-test', 'is-pure'].filter((_, k) => at > k).join(' ');
  return (
    <Section heading={L('refine_h')} lead={L('refine_lead')}>
      <div className="card ry-refine">
        <div className={`ry-crucible ${art}`} aria-hidden="true">
          <span className="ry-pot">
            <span className="ry-gold" />
          </span>
          <span className="ry-grain ry-gr1" />
          <span className="ry-grain ry-gr2" />
          <span className="ry-grain ry-gr3" />
          <span className="ry-flames">
            <span />
            <span />
            <span />
          </span>
          <span className="ry-stone">
            <span className="ry-streak" />
          </span>
        </div>
        {s ? (
          <div aria-live="polite">
            <p className="kicker">{template(L('step_n'), { n: at + 1, total: steps.length })}</p>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
            {s.quote ? <p className="m-quote">“{s.quote}”</p> : null}
          </div>
        ) : null}
        <div className="row row-center">
          <button className="ghost" type="button" disabled={at === 0} onClick={() => setI(at - 1)}>
            {L('back')}
          </button>
          {at < steps.length - 1 ? (
            <button className="primary" type="button" onClick={() => setI(at + 1)}>
              {L('refine_next')}
            </button>
          ) : (
            <button className="ghost" type="button" onClick={() => setI(0)}>
              {L('again')}
            </button>
          )}
        </div>
      </div>
      <div className="ry-sort">
        <div className="card ry-restore">
          <h3>{L('restore_h')}</h3>
          <ul>
            {d.refine.restore.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
        <div className="card ry-remove">
          <h3>{L('remove_h')}</h3>
          <ul>
            {d.refine.remove.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
      </div>
      {d.refine.quotes.map((q) => (
        <p key={q} className="m-quote">
          “{q}”
        </p>
      ))}
    </Section>
  );
}

export function Seat({ d, L }: { d: RoyalData; L: Lab }) {
  const base = useId();
  const [done, setDone] = useStoredState('m:royal:seat', booleanRecord);
  const [ans, setAns] = useStoredState('m:royal:aspect', stringRecord);
  const p = progress(done, d.seat.steps.map((s) => s.id));
  const lit = litSeats(p.n, p.total, SEATS);
  const found = p.total > 0 && p.n === p.total;
  return (
    <Section heading={L('seat_h')} lead={L('seat_lead')}>
      <div className="card ry-seat">
        <div className={`ry-council${found ? ' is-found' : ''}`} aria-hidden="true">
          {Array.from({ length: SEATS }, (_, k) => (
            <span key={k} style={{ '--k': k } as CSSProperties} className={k < lit ? 'is-lit' : ''} />
          ))}
          <span className="ry-seat-me">{found ? '👑' : '✦'}</span>
        </div>
        <p className="w-door-count" aria-live="polite">
          {found ? L('seat_found') : template(L('seat_n'), { n: p.n, total: p.total })}
        </p>
        <ol className="ry-seat-steps">
          {d.seat.steps.map((s) => (
            <li key={s.id}>
              <ToggleButton className="chip" pressed={done[s.id] === true} onClick={() => setDone({ ...done, [s.id]: !done[s.id] })}>
                {done[s.id] ? '✓ ' : ''}
                {s.title}
              </ToggleButton>
              <p className="small">{s.text}</p>
            </li>
          ))}
        </ol>
        <h3>{L('aspect_h')}</h3>
        {d.seat.ask.map((q, k) => (
          <div className="m-prompt" key={q}>
            <label htmlFor={`${base}-${k}`}>{q}</label>
            <textarea id={`${base}-${k}`} maxLength={4000} value={ans[String(k)] ?? ''} onChange={(e) => setAns({ ...ans, [String(k)]: e.target.value })} />
          </div>
        ))}
        <p className="small">{L('device_only')}</p>
        {p.n ? (
          <button className="ghost" type="button" onClick={() => setDone({})}>
            {L('seat_reset')}
          </button>
        ) : null}
      </div>
    </Section>
  );
}

export function Impart({ d, L }: { d: RoyalData; L: Lab }) {
  const base = useId();
  const [i, setI] = useState(-1);
  const [mins, setMins] = useStoredState('m:royal:mins', (r) => parseMinutes(r, d.impart.minutes));
  const [note, setNote] = useStoredState('m:royal:impart', (r) => parseNote(r, 4000));
  const steps = d.impart.steps;
  const done = i >= steps.length;
  const glow = i < 0 ? 0 : Math.min(1, (i + 1) / Math.max(1, steps.length));
  return (
    <Section heading={L('impart_h')} lead={L('impart_lead')}>
      <div className="card ry-impart">
        <div className="ry-imp-art" style={{ '--p': glow } as CSSProperties} aria-hidden="true">
          <span className="ry-win ry-win-3" />
          <span className="ry-win ry-win-2" />
          <span className="ry-win ry-win-1" />
          <span className="ry-fog" />
          <span className="ry-imp-c">{done ? '👑' : '✦'}</span>
        </div>
        {i < 0 ? (
          <>
            <p>{L('impart_intro')}</p>
            <div className="chips" role="group" aria-label={L('minutes_h')}>
              {d.impart.minutes.map((n) => (
                <ToggleButton key={n} className="chip" pressed={mins === n} onClick={() => setMins(n)}>
                  {template(L('minutes'), { n })}
                </ToggleButton>
              ))}
            </div>
            <p className="small">{L('minutes_note')}</p>
            <div className="row row-center">
              <button className="primary" type="button" onClick={() => setI(0)}>
                {L('begin')}
              </button>
            </div>
          </>
        ) : done ? (
          <div className="m-prompt">
            <p className="m-quote">“{d.impart.close}”</p>
            <label htmlFor={`${base}-n`}>{L('impart_note')}</label>
            <textarea id={`${base}-n`} maxLength={4000} value={note} onChange={(e) => setNote(e.target.value)} />
            <p className="small">{L('device_only')}</p>
            <button className="ghost" type="button" onClick={() => setI(-1)}>
              {L('again')}
            </button>
          </div>
        ) : (
          <div aria-live="polite">
            <p className="kicker">{template(L('step_n'), { n: i + 1, total: steps.length })}</p>
            <p className="ry-imp-step">{steps[i]}</p>
            {i === d.impart.stay && mins > 0 ? <StayTimer key={mins} minutes={mins} start={L('start')} pause={L('pause')} /> : null}
            <div className="row row-center">
              <button className="ghost" type="button" onClick={() => setI(i - 1)}>
                {L('back')}
              </button>
              <button className="primary" type="button" onClick={() => setI(i + 1)}>
                {i === steps.length - 1 ? L('finish') : L('next')}
              </button>
            </div>
          </div>
        )}
      </div>
    </Section>
  );
}
