/** Members Diet page sections: Plates, Station. */

import { useState, type CSSProperties } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { useStoredState } from '../../hooks/useStoredState';
import { booleanRecord } from '../../core/guards';
import { template } from '../../core/format';
import { clampStep, progress } from '../dietStore';
import { Src, Fact, Picker, Pick, type P } from './shared';

export function Plates({ d, L }: P) {
  const [jar, setJar] = useState(false);
  const [i, setI] = useState(0);
  const story = d.plates.story;
  const at = clampStep(i, story.length);
  return (
    <Section heading={L('plates_h')} lead={L('plates_lead')}>
      <div className="card dt-pp">
        <div className={`dt-pp-art${jar ? ' is-on' : ''}`} aria-hidden="true">
          <span className="dt-pp-plate" />
          <span className="dt-pp-jar">
            <span className="dt-pp-water" />
            <span className="dt-bub dt-b1" />
            <span className="dt-bub dt-b2" />
            <span className="dt-bub dt-b3" />
          </span>
        </div>
        <div>
          <ToggleButton className="primary" pressed={jar} onClick={() => setJar(!jar)}>
            {jar ? L('jar_off') : L('jar_on')}
          </ToggleButton>
          <div aria-live="polite">
            {jar ? (
              <>
                <p className="dt-tag">{L('his_claim')}</p>
                <p>{d.plates.claim}</p>
                <Fact text={d.plates.fact} L={L} />
              </>
            ) : null}
          </div>
        </div>
      </div>
      <div className="card dt-story">
        <h3>{L('story_h')}</h3>
        <p className="kicker">{template(L('step_n'), { n: at + 1, total: story.length })}</p>
        <p aria-live="polite">{story[at]}</p>
        <div className="row row-center">
          <button className="ghost" type="button" disabled={at === 0} onClick={() => setI(at - 1)}>
            {L('back')}
          </button>
          <button className="primary" type="button" onClick={() => setI(at < story.length - 1 ? at + 1 : 0)}>
            {at < story.length - 1 ? L('next') : L('again')}
          </button>
        </div>
        <Src s={d.plates.storySrc} />
        {at === story.length - 1 ? <Fact text={d.plates.storyFact} L={L} /> : null}
      </div>
      <Pick h="uses_h" items={d.plates.uses} L={L} />
      <Pick h="bg_h" items={d.plates.bg} L={L} />
    </Section>
  );
}

export function Station({ d, L }: P) {
  const s = d.station;
  const [have, setHave] = useStoredState('m:diet:station', booleanRecord);
  const p = progress(have, s.items.map((x) => x.id));
  return (
    <Section heading={L('station_h')} lead={L('station_lead')}>
      <div className="card dt-station">
        <div className="dt-room" style={{ '--p': p.p } as CSSProperties} aria-hidden="true">
          {s.items.map((x) => (
            <span key={x.id} className={have[x.id] ? 'is-on' : ''}>{x.emoji}</span>
          ))}
        </div>
        <p className="m-quote">“{s.quote}”</p>
        <p className="small">{template(L('station_said'), { said: s.said })}</p>
        <p>{s.text}</p>
        <div className="chips" role="group" aria-label={L('station_h')}>
          {s.items.map((x) => (
            <ToggleButton key={x.id} className="chip" pressed={have[x.id] === true} onClick={() => setHave({ ...have, [x.id]: !have[x.id] })}>
              {have[x.id] ? '✓ ' : ''}
              {x.label}
            </ToggleButton>
          ))}
        </div>
        <p className="small" aria-live="polite">{template(L('station_n'), { n: p.n, total: p.total })}</p>
        <Src s={s.src} />
      </div>
      <Picker items={[s.env, s.rock]} L={L} label={L('station_h')} />
      <h3>{L('toolkit_h')}</h3>
      <ul className="dt-tools">
        {d.toolkit.rows.map((r) => (
          <li key={r.tool} className="card">
            <strong>{r.tool}</strong> {r.short} <span aria-hidden="true">→ </span>
            {r.h ? <a href={r.h}>{r.l}</a> : r.l}
          </li>
        ))}
      </ul>
      <Fact text={d.toolkit.fact} L={L} />
    </Section>
  );
}
