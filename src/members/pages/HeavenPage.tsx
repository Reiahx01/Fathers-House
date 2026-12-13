/**
 * Accessing heaven: his four exercises as an interactive journey. Choose your way and destination,
 * go (the artwork follows you up the heavens or through the gate), then keep what came.
 */

import { useEffect, useId, useState } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { useStoredState } from '../../hooks/useStoredState';
import { template } from '../../core/format';
import { HeavenArt } from '../HeavenArt';
import { HeavenJourney } from '../HeavenJourney';
import { addJourney, oneOf, parseJourneys, removeJourney, shortText, wayCounts } from '../heavenStore';
import { useVault } from '../MembersContext';
import { MemberNav, Sources } from '../parts';
import { WorkButton } from '../work/WorkPanel';

export function HeavenPage() {
  const data = useVault().heaven!;
  const L = (k: string, v?: Record<string, string | number>) => (v ? template(data.labels[k] ?? k, v) : (data.labels[k] ?? k));
  const ids = data.ways.map((w) => w.id);
  const [wayId, setWayId] = useStoredState('m:heaven:way', oneOf(ids));
  const [dest, setDest] = useStoredState('m:heaven:dest', shortText);
  const [log, setLog] = useStoredState('m:heaven:log', parseJourneys);
  const [level, setLevel] = useState(0);
  const [stage, setStage] = useState(0);
  const base = useId();
  const way = data.ways.find((w) => w.id === wayId) ?? data.ways[0]!;
  const counts = wayCounts(log);
  useEffect(() => {
    document.title = `${data.title} · Father's House`;
  }, [data.title]);
  const pick = (id: string) => {
    setWayId(id);
    setLevel(0);
    setStage(0);
  };
  return (
    <div className="m-page hv-page">
      <MemberNav trail={[{ label: data.title }]} />
      <header className="hero m-hero hv-hero">
        <div className="hv-hero-text">
          <p className="kicker">{data.kicker}</p>
          <h1 tabIndex={-1}>{data.title}</h1>
          <p className="m-key">{data.lead}</p>
          <p className="m-quote">“{data.quote}”</p>
        </div>
        <HeavenArt way={way.id} level={level} stage={stage} />
      </header>

      <Section heading={data.before.heading} lead={data.before.lead}>
        <ul className="hv-before">
          {data.before.points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </Section>

      <Section heading={L('ways_h')} lead={L('ways_lead')}>
        <div className="hv-ways" role="group" aria-label={L('ways_h')}>
          {data.ways.map((w) => (
            <ToggleButton key={w.id} pressed={w.id === way.id} className="card hv-way" onClick={() => pick(w.id)}>
              <span className="hv-way-emoji" aria-hidden="true">
                {w.emoji}
              </span>
              <span className="hv-way-name">{w.name}</span>
              <span className="hv-way-tag">{w.tag}</span>
              {counts[w.id] ? <span className="hv-way-count">{L('times', { n: counts[w.id]! })}</span> : null}
            </ToggleButton>
          ))}
        </div>
        {way.from ? <p className="small">{way.from}</p> : null}
      </Section>

      <Section heading={L('dest_h')} lead={L('dest_lead')}>
        <div className="chips" role="group" aria-label={L('dest_h')}>
          {data.dests.map((x) => (
            <ToggleButton key={x} className="chip" pressed={dest === x} onClick={() => setDest(dest === x ? '' : x)}>
              {x}
            </ToggleButton>
          ))}
        </div>
        <div className="m-prompt">
          <label htmlFor={`${base}-dest`}>{L('dest_own')}</label>
          <input id={`${base}-dest`} type="text" maxLength={200} value={dest} onChange={(e) => setDest(e.target.value)} />
        </div>
      </Section>

      <Section heading={L('go_h')} lead={L('go_lead')}>
        <HeavenJourney
          key={way.id}
          data={data}
          way={way}
          dest={dest}
          level={level}
          stage={stage}
          setLevel={setLevel}
          setStage={setStage}
          onSave={(text, lv) => setLog(addJourney(log, { way: way.id, dest, text, ...(lv ? { level: lv } : {}) }, new Date()))}
        />
        <div className="row row-center">
          <WorkButton req={{ ctx: 'heaven', label: L('work_label'), intent: dest ? L('work_intent_dest', { dest }) : L('work_intent'), aim: L('work_aim') }}>
            {L('work_btn')}
          </WorkButton>
        </div>
      </Section>

      <Section heading={L('heavens_h')} lead={L('heavens_lead')}>
        <ol className="hv-heavens">
          {[...data.heavens].reverse().map((h) => (
            <li key={h.n} className="card">
              <span className="hv-rung-n" aria-hidden="true">
                {h.n}
              </span>
              <div>
                <h3>
                  {h.name} <span className="small">· {h.meaning}</span>
                </h3>
                <p>{h.line}</p>
              </div>
            </li>
          ))}
        </ol>
        <Sources src={data.heavensSrc} />
      </Section>

      <Section heading={data.focus.heading}>
        <blockquote className="card hv-focus">
          <p>“{data.focus.quote}”</p>
        </blockquote>
        <ul className="hv-before">
          {data.focus.points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </Section>

      <Section heading={L('log_h')} lead={L('log_lead')}>
        {log.length ? (
          <ul className="hv-log">
            {log.map((j) => (
              <li key={j.at} className="card">
                <p className="small">
                  <b>{j.at.slice(0, 10)}</b> · {data.ways.find((w) => w.id === j.way)?.name ?? j.way}
                  {j.dest ? ` · ${j.dest}` : ''}
                  {j.level ? ` · ${L('reached', { n: j.level })}` : ''}
                </p>
                <p className="hv-log-text">{j.text}</p>
                <button type="button" className="linkish" onClick={() => setLog(removeJourney(log, j.at))}>
                  {L('delete')}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="small">{L('log_none')}</p>
        )}
      </Section>

      <div className="card hv-care" role="note">
        <p>🩺 {data.care}</p>
      </div>
      <details className="card m-flags">
        <summary>⚠️ {L('flags_h')}</summary>
        <ul>
          {data.flags.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      </details>
      <Sources src={data.src} />
    </div>
  );
}
