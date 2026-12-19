/**
 * Gathering the energies: one painted scene per world (body, soul, spirit). Tick the ways you
 * gathered today and the scene fills with light. The soul scene shows the seven chakras, each
 * tappable; the spirit scene draws water vapor rising off the pool to join the incense smoke,
 * thicker as you gather.
 */

import { useEffect, useId, useState } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { useStoredState } from '../../hooks/useStoredState';
import { booleanRecord } from '../../core/guards';
import { template } from '../../core/format';
import { countFor, dayKey, fillOf, isTicked, setTick } from '../energyStore';
import { useVault } from '../MembersContext';
import { Disagree, Flags, MemberNav, Sources } from '../parts';
import { WorkButton, WorkLog } from '../work/WorkPanel';
import type { EnergyWorld } from '../types';

const WORLD_IDS: readonly EnergyWorld['id'][] = ['natural', 'astral', 'spirit'];
const worldId = (v: unknown): EnergyWorld['id'] => (WORLD_IDS.includes(v as EnergyWorld['id']) ? (v as EnergyWorld['id']) : 'natural');

export function EnergyPage() {
  const data = useVault().energy!;
  const L = (k: string, v?: Record<string, string | number>) => (v ? template(data.labels[k] ?? k, v) : (data.labels[k] ?? k));
  const [wid, setWid] = useStoredState('m:energy:world', worldId);
  const [ticks, setTicks] = useStoredState('m:energy:ticks', booleanRecord);
  const [chakra, setChakra] = useState('');
  const base = useId();
  const world = data.worlds.find((w) => w.id === wid) ?? data.worlds[0]!;
  const today = dayKey(new Date());
  const done = countFor(ticks, today, world.id);
  const fill = fillOf(done, world.gather.length);
  const picked = data.chakras.find((c) => c.id === chakra);
  useEffect(() => {
    document.title = `${data.title} · Father's House`;
  }, [data.title]);

  return (
    <div className="m-page en-page">
      <MemberNav trail={[{ label: data.title }]} />
      <header className="hero m-hero">
        <p className="kicker">{data.kicker}</p>
        <h1 tabIndex={-1}>{data.title}</h1>
        <p className="m-key">{data.lead}</p>
        <p className="m-quote">“{data.quote}”</p>
      </header>

      <div className="en-worlds" role="group" aria-label={L('worlds_label')}>
        {data.worlds.map((w) => (
          <ToggleButton key={w.id} pressed={w.id === world.id} className="card en-world" onClick={() => setWid(w.id)}>
            <span className="en-world-emoji" aria-hidden="true">
              {w.emoji}
            </span>
            <span className="en-world-name">{w.name}</span>
            <span className="en-world-part">
              {w.part} · {w.court}
            </span>
            {countFor(ticks, today, w.id) ? <span className="en-world-count">{L('today_n', { n: countFor(ticks, today, w.id) })}</span> : null}
          </ToggleButton>
        ))}
      </div>

      <figure className={`en-art en-art-${world.id}`}>
        <img src={`./art/energy/${world.art}`} alt={world.alt} width={1344} height={768} decoding="async" />
        <span className="en-glow" aria-hidden="true" style={{ opacity: 0.12 + 0.7 * fill }} />
        {world.id === 'natural' ? (
          <>
            <span className="en-fog" aria-hidden="true">
              <span />
              <span />
            </span>
            <span className="en-water en-water-a" aria-hidden="true" />
            <span className="en-water en-water-b" aria-hidden="true" />
          </>
        ) : null}
        {world.id === 'spirit' ? (
          <>
            {['a', 'b', 'c'].map((k) => (
              <span key={`s${k}`} className={`en-rise en-rise-smoke en-rise-${k}`} aria-hidden="true" style={{ backgroundImage: `url(./art/energy/${world.art})` }} />
            ))}
            {['a', 'b', 'c'].map((k) => (
              <span key={`v${k}`} className={`en-rise en-rise-vap en-rise-${k}`} aria-hidden="true" style={{ backgroundImage: `url(./art/energy/${world.art})` }} />
            ))}
          </>
        ) : null}
        {world.id === 'spirit' ? (
          <span className="en-vapor" aria-hidden="true" style={{ opacity: 0.7 + 0.3 * fill }}>
            <span />
            <span />
            <span />
            <span />
          </span>
        ) : null}
        {world.id === 'astral' ? (
          <ul className="en-chakras" aria-label={L('chakras_label')}>
            {data.chakras.map((c) => (
              <li key={c.id} style={{ top: `${c.y}%` }}>
                <ToggleButton className="en-ck" pressed={chakra === c.id} onClick={() => setChakra(chakra === c.id ? '' : c.id)}>
                  <span className="en-ck-dot" aria-hidden="true" style={{ background: c.color, boxShadow: `0 0 ${10 + 14 * fill}px 4px ${c.color}` }} />
                  <span className="en-ck-name">{c.name}</span>
                </ToggleButton>
                {c.planet ? (
                  <span className="en-orbit" aria-hidden="true">
                    <span className="en-planet" style={{ background: c.planetColor ?? '#cbd5e1' }} />
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        ) : null}
        <figcaption className="small">{L('fill_note', { n: done, total: world.gather.length })}</figcaption>
      </figure>
      {world.id === 'astral' ? (
        <p className="card en-ck-panel" aria-live="polite">
          {picked ? (
            <>
              <b>{picked.name}:</b> <span>{picked.text}</span>{' '}
              <span className="en-ck-planet">{picked.planet ? template(L('planet_line'), { planet: picked.planet }) : L('planet_none')}</span>
            </>
          ) : (
            L('chakra_hint')
          )}
          <span className="small en-planet-note">{L('planet_note')}</span>
        </p>
      ) : null}

      <Section heading={`${world.emoji} ${world.name}`} lead={world.energy}>
        <blockquote className="card en-quote">
          <p>“{world.quote}”</p>
        </blockquote>
        <h3>{L('gather_h')}</h3>
        <ul className="en-gather">
          {world.gather.map((g, i) => (
            <li key={`${world.id}-${i}`} className="card">
              <input
                id={`${base}-${world.id}-${i}`}
                type="checkbox"
                checked={isTicked(ticks, today, world.id, i)}
                onChange={(e) => setTicks(setTick(ticks, today, world.id, i, e.target.checked, new Date()))}
              />
              <label htmlFor={`${base}-${world.id}-${i}`}>
                {g.text}
                {g.src ? <span className="small en-src"> · {g.src}</span> : null}
              </label>
            </li>
          ))}
        </ul>
        <p className="small">{L('ticks_note')}</p>
        <h3>{L('feel_h')}</h3>
        <p>{world.feel}</p>
        <h3>{template(L('practice_h'), { name: world.practice.name })}</h3>
        <ol className="en-steps">
          {world.practice.steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
        <p className="small">{world.practice.src}</p>
        <div className="row row-center">
          <WorkButton req={{ ctx: `energy:${world.id}`, label: `${data.title}: ${world.name}`, intent: world.work.intent, aim: world.work.aim }}>{L('work_btn')}</WorkButton>
        </div>
        <Sources src={world.src} />
      </Section>

      <Section heading={L('more_h')}>
        <div className="m-grid">
          {data.more.map((m) => (
            <article key={m.heading} className="card">
              <h3>{m.heading}</h3>
              <p>{m.text}</p>
              <Sources src={m.src} />
            </article>
          ))}
        </div>
      </Section>

      <Disagree rows={data.disagree.map(([a, b, c]): [string[], string[], string[]] => [[a], [b], [c]])} />
      <Section heading={L('log_h')}>
        <WorkLog ctx={['energy']} />
      </Section>
      <div className="card hv-care" role="note">
        <p>🩺 {data.care}</p>
      </div>
      <Flags flags={data.flags.map((f) => [f])} />
      <Sources src={data.src} />
    </div>
  );
}
