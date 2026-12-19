/**
 * Diet, Energy & Purple Plates (members, interactive): "diet" as your whole culture, the health trinity as a
 * three-legged triangle, a purple-plate food builder (his view beside the fact checks), a water & rest tally
 * kept per day on this device, rest with a charging phone, a fasting guide by length with a 🩺 safety line on
 * every length, purple plates & BioGeometry, the charging station, practices, and a map of the full teaching.
 * His spiritual teaching, not medical advice: a care note sits at the top and the bottom.
 */

import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { useStoredState } from '../../hooks/useStoredState';
import { booleanRecord } from '../../core/guards';
import { localDateKey, template } from '../../core/format';
import { useLabel, useVault } from '../MembersContext';
import { Disagree, Flags, Journal, MemberNav, Sources, Switch } from '../parts';
import { TeachingMap } from '../TeachingMap';
import { splitPages } from '../paging';
import { WorkPanel } from '../work/WorkPanel';
import { bumpWater, clampStep, dayOf, lastDays, lengthPercent, parseLog, plateGradient, progress, relHeights, tickCount, toggleTick } from '../dietStore';
import type { DietCard, DietData } from '../types';

type Lab = (k: string, v?: Record<string, string | number>) => string;
type P = { d: DietData; L: Lab };

const Src = ({ s }: { s: string }) => (
  <p className="small"><span aria-hidden="true">→ </span>{s}</p>
);

function Fact({ text, L }: { text: string; L: Lab }) {
  return (
    <div className="dt-fact">
      <p className="dt-tag"><span aria-hidden="true">⚠️ </span>{L('fact_check')}</p>
      <p>{text}</p>
    </div>
  );
}

/** His view as taught, then the fact check and the safety line (kept visibly apart). */
function Teach({ c, L }: { c: DietCard; L: Lab }) {
  return (
    <>
      <div className="dt-his">
        <p className="dt-tag">{L('his_view')}</p>
        <p>{c.text}</p>
        {c.quote ? <p className="m-quote">“{c.quote}”</p> : null}
        <Src s={c.src} />
      </div>
      {c.fact ? <Fact text={c.fact} L={L} /> : null}
      {c.safe ? (
        <p className="dt-safe">
          <span aria-hidden="true">🩺 </span>
          <strong>{L('safe_h')}</strong> {c.safe}
        </p>
      ) : null}
    </>
  );
}

function Detail({ c, L, cls = '' }: { c: DietCard; L: Lab; cls?: string }) {
  return (
    <div className={`card dt-detail ${cls}`} aria-live="polite">
      <h3>{c.emoji ? <span aria-hidden="true">{c.emoji} </span> : null}{c.title}</h3>
      <Teach c={c} L={L} />
    </div>
  );
}

function Picker({ items, L, label }: { items: DietCard[]; L: Lab; label: string }) {
  const [sel, setSel] = useState(items[0]?.id ?? '');
  const c = items.find((x) => x.id === sel) ?? items[0];
  return (
    <div className="dt-picker">
      <div className="chips" role="group" aria-label={label}>
        {items.map((x) => (
          <ToggleButton key={x.id} className="chip" pressed={c?.id === x.id} onClick={() => setSel(x.id)}>
            {x.emoji ? <span aria-hidden="true">{x.emoji} </span> : null}
            {x.title}
          </ToggleButton>
        ))}
      </div>
      {c ? <Detail key={c.id} c={c} L={L} /> : null}
    </div>
  );
}

const Pick = ({ h, items, L }: { h: string; items: DietCard[]; L: Lab }) => (
  <>
    <h3>{L(h)}</h3>
    <Picker items={items} L={L} label={L(h)} />
  </>
);

function Care({ text, title, top }: { text: string; title: string; top?: boolean }) {
  return (
    <div className={`card hv-care dt-care${top ? ' dt-care-top' : ''}`} role="note">
      <p>
        <span aria-hidden="true">🩺 </span>
        <strong>{title}</strong> {text}
      </p>
    </div>
  );
}

function Culture({ d, L }: P) {
  return (
    <Section heading={L('culture_h')} lead={L('culture_lead')}>
      <div className="card dt-high">
        <div className="dt-sky" aria-hidden="true">
          <span className="dt-eagle">🦅</span>
          <span className="dt-sickline">{L('sick_line')}</span>
        </div>
        <ul className="dt-points">
          {d.insight.points.map((p) => <li key={p}>{p}</li>)}
        </ul>
        <p className="small">{d.insight.who}</p>
        <p className="m-quote">“{d.insight.quote}”</p>
      </div>
      <Picker items={d.culture} L={L} label={L('culture_h')} />
    </Section>
  );
}

function Trinity({ d, L }: P) {
  const vs = d.trinity.versions;
  const [vid, setVid] = useState(vs[0]?.id ?? '');
  const [off, setOff] = useState(-1);
  const v = vs.find((x) => x.id === vid) ?? vs[0];
  if (!v) return null;
  const lists = [{ h: L('move_h'), x: d.trinity.move }, { h: L('rest_list_h'), x: d.trinity.rest }];
  return (
    <Section heading={L('trio_h')} lead={L('trio_lead')}>
      <Switch label={L('trio_h')} value={v.id} options={vs.map((x) => ({ id: x.id, label: x.title }))} onChange={(id) => { setVid(id); setOff(-1); }} />
      <div className="card dt-trio-card">
        <div className={`dt-trio${off >= 0 ? ' is-broken' : ''}`}>
          <span className="dt-tri" aria-hidden="true" />
          {v.legs.map((leg, k) => (
            <ToggleButton key={leg} className={`dt-leg dt-leg-${k}`} pressed={off === k} onClick={() => setOff(off === k ? -1 : k)}>
              {off === k ? template(L('leg_off'), { leg }) : leg}
            </ToggleButton>
          ))}
        </div>
        <p className="small" aria-live="polite">{off >= 0 ? L('trio_off') : L('trio_tap')}</p>
        <Teach c={v} L={L} />
      </div>
      <div className="m-grid">
        {lists.map(({ h, x }) => (
          <details key={h} className="card">
            <summary>{h}</summary>
            <ul>
              {x.points.map((p) => <li key={p}>{p}</li>)}
            </ul>
            <Src s={x.src} />
            {x.fact ? <Fact text={x.fact} L={L} /> : null}
          </details>
        ))}
      </div>
    </Section>
  );
}

function Plate({ d, L }: P) {
  const foods = d.plate.foods;
  const [on, setOn] = useStoredState('m:diet:plate', booleanRecord);
  const [sel, setSel] = useState(foods[0]?.id ?? '');
  const picked = foods.filter((f) => on[f.id] === true);
  const f = foods.find((x) => x.id === sel);
  return (
    <Section heading={L('plate_h')} lead={L('plate_lead')}>
      <div className="dt-plate-grid">
        <div className={`dt-plate${picked.length ? ' is-full' : ''}`} aria-hidden="true">
          <span className="dt-plate-fill" style={{ backgroundImage: plateGradient(picked.map((x) => x.color)) }} />
          <span className="dt-plate-rim" />
          <span className="dt-plate-c">{picked.length ? picked.map((x) => x.emoji).join(' ') : '🍽️'}</span>
        </div>
        <div>
          <p className="w-door-count" aria-live="polite">{picked.length ? template(L('plate_n'), { n: picked.length, total: foods.length }) : L('plate_empty')}</p>
          <ul className="dt-foods">
            {foods.map((x) => (
              <li key={x.id}>
                <ToggleButton className="dt-food" style={{ '--c': x.color } as CSSProperties} pressed={on[x.id] === true} onClick={() => { setOn({ ...on, [x.id]: !on[x.id] }); setSel(x.id); }}>
                  <span aria-hidden="true">{x.emoji}</span>
                  <span>{x.title}</span>
                  {x.rank ? <span className="dt-rank">{template(L('rank_n'), { n: x.rank })}</span> : null}
                </ToggleButton>
              </li>
            ))}
          </ul>
          {picked.length ? (
            <button className="ghost" type="button" onClick={() => setOn({})}>
              {L('plate_clear')}
            </button>
          ) : null}
        </div>
      </div>
      {f ? <Detail key={f.id} c={f} L={L} /> : null}
      <Pick h="plate_more_h" items={d.plate.notes} L={L} />
    </Section>
  );
}

function Tracker({ d, L }: P) {
  const [log, setLog] = useStoredState('m:diet:log', parseLog);
  const today = localDateKey();
  const day = dayOf(log, today);
  const week = lastDays(today, 7);
  const heights = relHeights(week.map((k) => dayOf(log, k).w));
  return (
    <Section heading={L('track_h')} lead={L('track_lead')}>
      <div className="card dt-track">
        <div className="dt-drops" aria-hidden="true">
          {Array.from({ length: Math.min(day.w, 24) }, (_, k) => (
            <span key={k} className="dt-drop" style={{ '--k': k } as CSSProperties} />
          ))}
        </div>
        <p className="w-door-count" aria-live="polite">{template(L('water_n'), { n: day.w })}</p>
        <div className="row row-center">
          <button className="ghost" type="button" disabled={day.w === 0} onClick={() => setLog(bumpWater(log, today, -1))}>
            {L('water_less')}
          </button>
          <button className="primary" type="button" onClick={() => setLog(bumpWater(log, today, 1))}>
            {L('water_add')}
          </button>
        </div>
        <ul className="dt-ticks">
          {d.tracker.ticks.map((x) => (
            <li key={x.id}>
              <ToggleButton className="chip" pressed={day.t[x.id] === true} onClick={() => setLog(toggleTick(log, today, x.id))}>
                <span aria-hidden="true">{day.t[x.id] ? '✓ ' : `${x.emoji} `}</span>
                {x.label}
              </ToggleButton>
            </li>
          ))}
        </ul>
        <h3>{L('week_h')}</h3>
        <ol className="dt-week">
          {week.map((k, i) => {
            const e = dayOf(log, k);
            return (
              <li key={k} className={k === today ? 'is-today' : ''}>
                <span className="dt-bar" style={{ '--h': heights[i] ?? 0 } as CSSProperties} aria-hidden="true" />
                <span className="small">{template(L('week_day'), { date: k.slice(5), n: e.w, ticks: tickCount(e) })}</span>
              </li>
            );
          })}
        </ol>
        <p className="small">{L('track_note')}</p>
      </div>
    </Section>
  );
}

function Rest({ d, L }: P) {
  const [down, setDown] = useState(false);
  return (
    <Section heading={L('rest_h')} lead={L('rest_lead')}>
      <div className="card dt-rest">
        <div className={`dt-phone${down ? ' is-charging' : ''}`} aria-hidden="true">
          <span className="dt-batt"><span className="dt-batt-fill" /></span>
          <span className="dt-cord" />
        </div>
        <div>
          <p className="m-quote">“{d.rest.quote}”</p>
          <Fact text={d.rest.fact} L={L} />
          <ToggleButton className="primary" pressed={down} onClick={() => setDown(!down)}>
            {down ? L('phone_up') : L('phone_down')}
          </ToggleButton>
        </div>
      </div>
      <Picker items={d.rest.cards} L={L} label={L('rest_h')} />
    </Section>
  );
}

function Fasting({ d, L }: P) {
  const ls = d.fast.lengths;
  const [i, setI] = useState(0);
  const at = clampStep(i, ls.length);
  const x = ls[at];
  return (
    <Section heading={L('fast_h')} lead={L('fast_lead')}>
      <Care text={d.fast.care} title={L('fast_care_h')} top />
      <div className="card dt-what">
        <h3>{L('fast_what_h')}</h3>
        <ul>
          {d.fast.what.map((w) => <li key={w}>{w}</li>)}
        </ul>
        <Src s={d.fast.whatSrc} />
      </div>
      <h3>{L('fast_len_h')}</h3>
      <div className={`dt-timeline${x?.warn ? ' is-warn' : ''}`} aria-hidden="true">
        <span className="dt-tl-fill" style={{ '--p': x ? lengthPercent(x.hours, d.fast.max) : 0 } as CSSProperties} />
        {d.fast.marks.map((m) => (
          <span key={m.label} className="dt-tl-mark" style={{ '--p': lengthPercent(m.hours, d.fast.max) } as CSSProperties}>{m.label}</span>
        ))}
      </div>
      <ol className="dt-lengths">
        {ls.map((l, k) => (
          <li key={l.id}>
            <ToggleButton className={`dt-len${l.warn ? ' is-warn' : ''}`} pressed={k === at} onClick={() => setI(k)}>
              <span className="dt-len-n">{l.title}</span>
              <span className="small">{l.span}</span>
            </ToggleButton>
          </li>
        ))}
      </ol>
      {x ? <Detail key={x.id} c={x} L={L} cls={`dt-len-card${x.warn ? ' is-warn' : ''}`} /> : null}
      <Pick h="fast_why_h" items={d.fast.why} L={L} />
      <Pick h="fast_notes_h" items={d.fast.notes} L={L} />
    </Section>
  );
}

function Plates({ d, L }: P) {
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

function Station({ d, L }: P) {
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

function Practices({ d, L }: P) {
  const [tried, setTried] = useStoredState('m:diet:tried', booleanRecord);
  return (
    <Section heading={L('practices_h')} lead={L('practices_lead')}>
      <div className="m-grid">
        {d.practices.map((x) => (
          <article key={x.id} className={`card${tried[x.id] ? ' dt-tried' : ''}`}>
            <h3>
              <span aria-hidden="true">{x.emoji} </span>
              {x.name}
            </h3>
            <p>{x.text}</p>
            {x.care ? <p className="dt-safe"><span aria-hidden="true">🩺 </span>{x.care}</p> : null}
            <p className="small">{x.src}</p>
            <ToggleButton className="chip" pressed={tried[x.id] === true} onClick={() => setTried({ ...tried, [x.id]: !tried[x.id] })}>
              {tried[x.id] ? `✓ ${L('tried')}` : L('mark_tried')}
            </ToggleButton>
          </article>
        ))}
      </div>
    </Section>
  );
}

export function DietPage() {
  const v = useVault();
  const t = useLabel();
  const d = v.diet!;
  const wing = v.wings['diet'];
  const L: Lab = (k, vars) => (vars ? template(d.labels[k] ?? k, vars) : (d.labels[k] ?? k));
  const pages = useMemo(() => (wing ? splitPages(wing.body, t('pg_overview')) : []), [wing, t]);
  useEffect(() => {
    document.title = `${d.title} · Father's House`;
  }, [d.title]);
  return (
    <div className="m-page dt-page" style={{ '--accent': '#c3a6ff' } as CSSProperties}>
      <MemberNav trail={[{ label: d.title }]} />
      <header className="hero m-hero dt-hero">
        <div className="dt-hero-art" aria-hidden="true">
          <span className="dt-hplate" />
          <span className="dt-hjar"><span className="dt-hwater" /></span>
          <span className="dt-spark dt-s1" />
          <span className="dt-spark dt-s2" />
          <span className="dt-spark dt-s3" />
        </div>
        <p className="kicker">{d.kicker}</p>
        <h1 tabIndex={-1}>{d.title}</h1>
        <p className="m-key">{d.lead}</p>
        <p className="m-quote">“{d.quote}”</p>
      </header>
      <Care text={d.care} title={L('care_top')} top />
      <Culture d={d} L={L} />
      <Trinity d={d} L={L} />
      <Plate d={d} L={L} />
      <Tracker d={d} L={L} />
      <Section heading={L('water_h')} lead={L('water_lead')}>
        <Picker items={d.water} L={L} label={L('water_h')} />
      </Section>
      <Rest d={d} L={L} />
      <Fasting d={d} L={L} />
      <Plates d={d} L={L} />
      <Station d={d} L={L} />
      <Practices d={d} L={L} />
      {wing?.starts.length ? (
        <WorkPanel
          ctx={['wing:diet']}
          starts={wing.starts.map((s) => ({ req: { ctx: 'wing:diet', label: s.label, intent: s.intent, aim: s.aim || undefined }, label: s.label }))}
        />
      ) : null}
      <Journal pageId="diet" title={[L('journal_h')]} intro={[L('journal_lead')]} prompts={d.prompts.map((p) => [p])} />
      <Section heading={L('map_h')} lead={L('map_lead')}>
        <TeachingMap wing="diet" label={L('map_h')} items={pages.map((p, i) => ({ n: i + 1, title: p.title.replace(/^[^\p{L}\p{N}]+/u, '') }))} />
      </Section>
      <Disagree rows={d.disagree.map(([a, b, c]): [string[], string[], string[]] => [[a], [b], [c]])} />
      <Care text={d.care} title={L('care_bottom')} />
      <Flags flags={d.flags.map((f) => [f])} />
      <Sources src={d.src} />
    </div>
  );
}
