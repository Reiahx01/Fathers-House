/** The Mazzaroth as a wheel: twelve houses round Ophiuchus. Today's house is marked; your birth house is saved on this device. */

import { useState, type CSSProperties } from 'react';
import { ToggleButton } from '../components/ToggleButton';
import { useStoredState } from '../hooks/useStoredState';
import { template } from '../core/format';
import { houseOn, parseHouse, ringPos } from './mazzaroth';
import type { WheelData } from './types';

export function MazzarothWheel({ data }: { data: WheelData }) {
  const L = (k: string): string => data.labels[k] ?? '';
  const today = new Date();
  const now = houseOn(data.houses, today.getMonth() + 1, today.getDate());
  const [sel, setSel] = useState<string>(now?.id ?? data.houses[0]?.id ?? '');
  const [raw, setRaw] = useStoredState<unknown>('m:mz:birth', (r) => r);
  const birth = parseHouse(raw, data.houses.map((h) => h.id));
  const h = data.houses.find((x) => x.id === sel);
  const center = sel === 'center';
  return (
    <section className="card mz" aria-labelledby="mz-h">
      <h2 id="mz-h">{data.heading}</h2>
      <p className="small">{data.lead}</p>
      <div className="mz-wrap">
        <div className="mz-ring" role="group" aria-label={data.heading}>
          <span className="mz-circle" aria-hidden="true" />
          {data.houses.map((x, i) => {
            const [l, t] = ringPos(i, data.houses.length);
            const tags = [x.id === now?.id ? L('now_tag') : '', x.id === birth ? L('birth_tag') : ''].filter(Boolean).join(' · ');
            return (
              <ToggleButton
                key={x.id}
                className={`mz-house${x.id === now?.id ? ' now' : ''}${x.id === birth ? ' birth' : ''}`}
                pressed={sel === x.id}
                onClick={() => setSel(x.id)}
                style={{ left: `${l}%`, top: `${t}%` } as CSSProperties}
                aria-label={`${x.name}, ${x.tribe}${tags ? `, ${tags}` : ''}`}
              >
                <span className="mz-glyph" aria-hidden="true">
                  {x.glyph}
                </span>
                <span className="mz-name" aria-hidden="true">
                  {x.name}
                </span>
              </ToggleButton>
            );
          })}
          <ToggleButton className="mz-center" pressed={center} onClick={() => setSel('center')} aria-label={data.center.name}>
            <span className="mz-glyph" aria-hidden="true">
              {data.center.glyph}
            </span>
            <span className="mz-name" aria-hidden="true">
              {data.center.name}
            </span>
          </ToggleButton>
        </div>
        <div className="mz-detail" aria-live="polite">
          {center ? (
            <>
              <p className="kicker">{L('center_kicker')}</p>
              <h3>
                {data.center.glyph} {data.center.name}
              </h3>
              <p>{data.center.text}</p>
              <p className="mq">“{data.center.quote}”</p>
            </>
          ) : h ? (
            <>
              <p className="kicker">
                {h.dates}
                {h.id === now?.id ? ` · ${L('now_tag')}` : ''}
                {h.id === birth ? ` · ${L('birth_tag')}` : ''}
              </p>
              <h3>
                {h.glyph} {h.name} · {h.tribe}
              </h3>
              <dl className="h7-dl">
                <dt>{L('themes')}</dt>
                <dd>{h.themes}</dd>
                <dt>{L('neter')}</dt>
                <dd>{h.neter}</dd>
                <dt>{L('salt')}</dt>
                <dd>{h.salt}</dd>
              </dl>
              {h.note ? <p className="small mz-note">{h.note}</p> : null}
              <div className="row">
                {birth === h.id ? (
                  <button className="ghost" type="button" onClick={() => setRaw('')}>
                    {L('unset_birth')}
                  </button>
                ) : (
                  <button className="ghost" type="button" onClick={() => setRaw(h.id)}>
                    {L('set_birth')}
                  </button>
                )}
              </div>
            </>
          ) : null}
        </div>
      </div>
      {now ? <p className="small">{template(L('now_line'), { name: now.name, tribe: now.tribe })}</p> : null}
      <p className="small">{L('note')}</p>
    </section>
  );
}
