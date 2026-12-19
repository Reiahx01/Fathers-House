/**
 * The Kingdom Within & Creating Beings (members, interactive): the three offices as a switch with
 * drawn emblems, the inner democracy (two-thirds agree), an illustrated map of your kingdom and of his
 * territory with the guided visit lit along the route, a saved terraforming checklist that greens your
 * lands, kingdom vs empire, inside-out, the ceiling of what beings can do, the beings he and his
 * students made, the being workshop, the belief tub and his checklist, guided practice, practices,
 * and the map of the teaching. Everything saved stays on this device.
 */

import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { useStoredState } from '../../hooks/useStoredState';
import { booleanRecord } from '../../core/guards';
import { template } from '../../core/format';
import { BeingWorkshop } from '../BeingWorkshop';
import { StayTimer } from '../HeavenJourney';
import { useLabel, useVault } from '../MembersContext';
import { Disagree, Flags, Journal, MemberNav, Sources, Switch } from '../parts';
import { TeachingMap } from '../TeachingMap';
import { splitPages } from '../paging';
import { WorkPanel } from '../work/WorkPanel';
import { clampStep, countDone, knownTicks, oneOf, progressOf, routePoints, sprouts, toggleId, tubOf, twoThirds } from '../kingdomStore';
import type { KingdomData, KingdomGuide, KingdomTerraItem } from '../types';

type Lab = (k: string, v?: Record<string, string | number>) => string;
type P = { d: KingdomData; L: Lab };
type Ticks = Record<string, boolean>;

const Q = ({ q }: { q?: string }) => (q ? <p className="m-quote">“{q}”</p> : null);
const Src = ({ s }: { s?: string }) => (s ? <p className="small kg-src">→ {s}</p> : null);
const ks = (n: number): number[] => Array.from({ length: Math.max(0, n) }, (_, k) => k);
const bits = (n: number, cls?: string) => ks(n).map((k) => <span key={k} className={cls} style={{ '--k': k } as CSSProperties} />);

function Emblem({ id }: { id: string }) {
  return (
    <span className={`kg-emblem kg-em-${id}`} aria-hidden="true">
      {bits(6)}
    </span>
  );
}

function Offices({ d, L }: P) {
  const [sel, setSel] = useState<string>(d.offices[0]?.id ?? 'king');
  const o = d.offices.find((x) => x.id === sel) ?? d.offices[0];
  return (
    <Section heading={L('offices_h')} lead={L('offices_lead')}>
      <div className="kg-offices" role="group" aria-label={L('offices_h')}>
        {d.offices.map((x) => (
          <ToggleButton key={x.id} className={`kg-office kg-o-${x.id}`} pressed={x.id === o?.id} onClick={() => setSel(x.id)}>
            <Emblem id={x.id} />
            <span className="kg-office-name">{x.name}</span>
            <span className="small">{x.rule}</span>
          </ToggleButton>
        ))}
      </div>
      {o ? (
        <div className={`card kg-office-card kg-o-${o.id}`} aria-live="polite">
          <dl className="kg-facts">
            {(
              [
                ['o_court', o.court],
                ['o_part', o.part],
                ['o_rule', o.rule],
                ['o_coach', o.coach],
                ['o_gap', o.gap],
              ] as const
            ).map(([k, v]) => (
              <div key={k}>
                <dt>{L(k)}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <h3>{L('o_def')}</h3>
          {o.def.map((q) => (
            <Q key={q} q={q} />
          ))}
          <ul>
            {o.points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
          {o.symbol ? (
            <p>
              <b>{L('o_symbol')}</b> · {o.symbol}
            </p>
          ) : null}
          {o.payoff ? (
            <p>
              <b>{L('o_payoff')}</b> · {o.payoff}
            </p>
          ) : null}
          <Q q={o.quote} />
          <Src s={o.src} />
        </div>
      ) : null}
    </Section>
  );
}

function Democracy({ d, L }: P) {
  const [votes, setVotes] = useState<Ticks>({});
  const [lvl, setLvl] = useState(d.democracy.protocols[0]?.id ?? '');
  const ids = d.offices.map((o) => o.id);
  const n = countDone(votes, ids);
  const ok = twoThirds(n, ids.length);
  const pr = d.democracy.protocols.find((x) => x.id === lvl);
  return (
    <Section heading={L('dem_h')} lead={L('dem_lead')}>
      <div className={`card kg-dem${ok ? ' is-agreed' : ''}`}>
        <div className="kg-seats">
          {d.offices.map((o) => (
            <ToggleButton key={o.id} className={`kg-seat kg-o-${o.id}`} pressed={votes[o.id] === true} onClick={() => setVotes(toggleId(votes, o.id))}>
              <Emblem id={o.id} />
              <span className="kg-office-name">{o.name}</span>
              <span className="small">{votes[o.id] ? `✓ ${L('agrees')}` : L('tap_agree')}</span>
            </ToggleButton>
          ))}
        </div>
        <span className="kg-ballot" aria-hidden="true" />
        <p className="w-door-count" aria-live="polite">
          {L('agree_n', { n, total: ids.length })} · {ok ? L('dem_yes') : L('dem_no')}
        </p>
        {n ? (
          <button className="ghost" type="button" onClick={() => setVotes({})}>
            {L('dem_reset')}
          </button>
        ) : null}
      </div>
      <div className="m-grid">
        <article className="card">
          <h3>{L('chain_h')}</h3>
          <ol className="kg-chain">
            {d.democracy.chain.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ol>
        </article>
        <article className="card">
          <h3>{L('fails_h')}</h3>
          <ul>
            {d.democracy.fails.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </article>
      </div>
      <div className="card kg-proto">
        <h3>{L('proto_h')}</h3>
        <p className="small">{L('proto_lead')}</p>
        <Switch label={L('proto_h')} value={lvl} options={d.democracy.protocols.map((p) => ({ id: p.id, label: p.level }))} onChange={setLvl} />
        {pr ? (
          <div aria-live="polite">
            <p>{pr.text}</p>
            <Q q={pr.quote} />
          </div>
        ) : null}
        <Src s={d.democracy.src} />
      </div>
    </Section>
  );
}

function Guide({ g, L, onStep }: { g: KingdomGuide; L: Lab; onStep?: (i: number) => void }) {
  const [i, setI] = useState(-1);
  const total = g.steps.length;
  const go = (n: number) => {
    const c = clampStep(n, total);
    setI(c);
    onStep?.(c >= 0 && c < total ? c : -1);
  };
  const done = i >= total;
  return (
    <div className="card kg-guide">
      <h3>
        <span aria-hidden="true">{g.emoji} </span>
        {g.name}
      </h3>
      <p className="small">{g.lead}</p>
      <ol className="kg-dots" aria-hidden="true">
        {g.steps.map((s, k) => (
          <li key={s} className={done || k < i ? 'is-done' : k === i ? 'is-now' : ''} />
        ))}
      </ol>
      {i < 0 ? (
        <div className="row row-center">
          <button className="primary" type="button" onClick={() => go(0)}>
            {L('begin')}
          </button>
        </div>
      ) : done ? (
        <div aria-live="polite">
          <p>{L('guide_done')}</p>
          {g.note ? <p className="small">{g.note}</p> : null}
          <button className="ghost" type="button" onClick={() => go(-1)}>
            {L('again')}
          </button>
        </div>
      ) : (
        <div aria-live="polite">
          <p className="kicker">{L('step_n', { n: i + 1, total })}</p>
          <p className="kg-step">{g.steps[i]}</p>
          {i === g.stay && g.minutes > 0 ? <StayTimer minutes={g.minutes} start={L('start')} pause={L('pause')} /> : null}
          <div className="row row-center">
            <button className="ghost" type="button" onClick={() => go(i - 1)}>
              {L('back')}
            </button>
            <button className="primary" type="button" onClick={() => go(i + 1)}>
              {i === total - 1 ? L('finish') : L('next')}
            </button>
          </div>
        </div>
      )}
      <Src s={g.src} />
    </div>
  );
}

function KingdomMap({ d, L, green }: P & { green: number }) {
  const layers = d.map.layers;
  const [layer, setLayer] = useState<'yours' | 'his'>(layers[0]?.id ?? 'yours');
  const [sel, setSel] = useState('');
  const [step, setStep] = useState(-1);
  const allIds = d.map.places.map((p) => p.id);
  const [seen, setSeen] = useStoredState('m:kingdom:seen', (r) => knownTicks(r, allIds));
  const route = useMemo(() => routePoints(d.map.places, d.visit.places), [d]);
  const places = d.map.places.filter((p) => p.layer === layer);
  const lit = layer === 'his' && step >= 0 ? d.visit.places[step] : undefined;
  const cur = places.find((p) => p.id === (lit ?? sel));
  const info = layers.find((l) => l.id === layer);
  const pick = (id: string) => {
    setSel(id);
    if (!seen[id]) setSeen({ ...seen, [id]: true });
  };
  return (
    <Section heading={L('kmap_h')} lead={L('kmap_lead')}>
      <Switch
        label={L('layer_label')}
        value={layer}
        options={layers.map((l) => ({ id: l.id, label: l.name }))}
        onChange={(v) => {
          setLayer(v);
          setSel('');
          setStep(-1);
        }}
      />
      {info ? <p className="small">{info.lead}</p> : null}
      <div className={`kg-map kg-map-${layer}`} style={{ '--green': green } as CSSProperties}>
        <div className="kg-ground" aria-hidden="true">
          {layer === 'yours' ? (
            <>
              <span className="kg-court kg-court-outer" />
              <span className="kg-court kg-court-inner" />
              <span className="kg-court kg-court-holy" />
              {bits(sprouts(green, 10), 'kg-sprout')}
            </>
          ) : (
            <>
              <span className="kg-fall" />
              <span className="kg-palace" />
              <span className="kg-stairs" />
              <span className="kg-cloud" />
              <svg className="kg-route" viewBox="0 0 100 100" preserveAspectRatio="none">
                <polyline points={route} />
              </svg>
            </>
          )}
        </div>
        {places.map((p) => (
          <ToggleButton
            key={p.id}
            className={`kg-pin${seen[p.id] ? ' is-seen' : ''}${p.locked ? ' is-locked' : ''}${lit === p.id ? ' is-lit' : ''}`}
            style={{ '--x': `${p.x}%`, '--y': `${p.y}%` } as CSSProperties}
            pressed={cur?.id === p.id}
            onClick={() => pick(p.id)}
          >
            <span className="kg-pin-dot" aria-hidden="true">
              {p.glyph}
            </span>
            <span className="kg-pin-name">{p.name}</span>
          </ToggleButton>
        ))}
      </div>
      <p className="small" aria-live="polite">
        {L('seen_n', { n: countDone(seen, allIds), total: allIds.length })}
      </p>
      {cur ? (
        <div className="card kg-place" aria-live="polite">
          <h3>
            <span aria-hidden="true">{cur.glyph} </span>
            {cur.name}
          </h3>
          {cur.locked ? <p className="small">{L('locked')}</p> : null}
          <p>{cur.text}</p>
          <Q q={cur.quote} />
          <Src s={cur.src} />
        </div>
      ) : (
        <p className="small">{L('map_pick')}</p>
      )}
      {layer === 'his' ? <Guide g={d.visit} L={L} onStep={setStep} /> : null}
      {layer === 'his' && d.visit.note ? <p className="small">{d.visit.note}</p> : null}
      <p className="small kg-note">{L('map_note')}</p>
    </Section>
  );
}

function Terraform({ d, L, done, save }: P & { done: Ticks; save: (r: Ticks) => boolean }) {
  const items = [...d.terra.steps, ...d.terra.choices];
  const ids = items.map((s) => s.id);
  const n = countDone(done, ids);
  const row = (s: KingdomTerraItem) => (
    <li key={s.id}>
      <ToggleButton className="chip" pressed={done[s.id] === true} onClick={() => save(toggleId(done, s.id))}>
        {done[s.id] ? '✓ ' : ''}
        {s.title}
      </ToggleButton>
      <p className="small">{s.text}</p>
    </li>
  );
  return (
    <Section heading={L('terra_h')} lead={d.terra.lead}>
      <div className="card kg-terra">
        <div className="kg-terra-bar" aria-hidden="true">
          <span style={{ width: `${100 * progressOf(done, ids)}%` }} />
        </div>
        <p className="w-door-count" aria-live="polite">
          {n >= ids.length ? L('terra_done') : L('terra_n', { n, total: ids.length })}
        </p>
        <h3>{L('terra_steps_h')}</h3>
        <ol className="kg-checks">{d.terra.steps.map(row)}</ol>
        <h3>{L('terra_choices_h')}</h3>
        <ul className="kg-checks">{d.terra.choices.map(row)}</ul>
        <ul>
          {d.terra.notes.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
        <Q q={d.terra.quote} />
        <Src s={d.terra.src} />
        {n ? (
          <button className="ghost" type="button" onClick={() => save({})}>
            {L('terra_reset')}
          </button>
        ) : null}
      </div>
    </Section>
  );
}

function Empire({ d, L }: P) {
  const [sel, setSel] = useState(d.empire[0]?.id ?? '');
  const v = d.empire.find((x) => x.id === sel) ?? d.empire[0];
  return (
    <Section heading={L('emp_h')} lead={L('emp_lead')}>
      <Switch label={L('emp_h')} value={v?.id ?? ''} options={d.empire.map((x) => ({ id: x.id, label: x.name }))} onChange={setSel} />
      {v ? (
        <div className="card kg-empire">
          <div className={`kg-realm kg-realm-${v.id}`} aria-hidden="true">
            {bits(7)}
          </div>
          <div aria-live="polite">
            <ul>
              {v.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            <Q q={v.quote} />
            <Src s={v.src} />
          </div>
        </div>
      ) : null}
    </Section>
  );
}

function Outside({ d, L }: P) {
  const [out, setOut] = useState(false);
  return (
    <Section heading={L('out_h')} lead={L('out_lead')}>
      <div className={`card kg-out${out ? ' is-out' : ''}`}>
        <div className="kg-domain" aria-hidden="true">
          <span className="kg-world" />
          <span className="kg-self" />
        </div>
        <p className="kg-out-label" aria-live="polite">
          {out ? L('out_out') : L('out_in')}
        </p>
        <div className="row row-center">
          <button className="primary" type="button" onClick={() => setOut(!out)}>
            {out ? L('out_back') : L('out_go')}
          </button>
        </div>
        <ul>
          {d.outside.points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
        <Q q={d.outside.quote} />
        <Src s={d.outside.src} />
      </div>
    </Section>
  );
}

function Ceiling({ d, L }: P) {
  const [shown, setShown] = useState<Ticks>({});
  return (
    <Section heading={L('lim_h')} lead={L('lim_lead')}>
      <Q q={d.beings.quote} />
      <ul className="kg-limits">
        {d.beings.limits.map((x) => (
          <li key={x.id} className={`card kg-limit${shown[x.id] ? ` is-${x.v}` : ''}`}>
            <p className="kg-limit-q">{x.q}</p>
            <div aria-live="polite">
              {shown[x.id] ? (
                <p>
                  <b>{L(`v_${x.v}`)}</b> · {x.why}
                </p>
              ) : (
                <button className="ghost" type="button" onClick={() => setShown({ ...shown, [x.id]: true })}>
                  {L('reveal')}
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
      {Object.keys(shown).length ? (
        <button className="ghost" type="button" onClick={() => setShown({})}>
          {L('lim_reset')}
        </button>
      ) : null}
      <Src s={d.beings.limitsSrc} />
      <h3>{L('principles_h')}</h3>
      <div className="m-acc">
        {d.beings.principles.map((pr) => (
          <details key={pr.title} className="card m-detail">
            <summary>{pr.title}</summary>
            <p>{pr.text}</p>
            <Q q={pr.quote} />
            <Src s={pr.src} />
          </details>
        ))}
      </div>
    </Section>
  );
}

function Gallery({ d, L }: P) {
  const [sel, setSel] = useState(d.beings.mine[0]?.id ?? '');
  const b = d.beings.mine.find((x) => x.id === sel);
  return (
    <Section heading={L('mine_h')} lead={L('mine_lead')}>
      <div className="kg-gallery" role="group" aria-label={L('mine_h')}>
        {d.beings.mine.map((x) => (
          <ToggleButton key={x.id} className="kg-being" pressed={x.id === sel} onClick={() => setSel(x.id)}>
            <span className={`kg-orb kg-k-${x.kind}`} aria-hidden="true">
              <span />
            </span>
            <span className="small">{x.name}</span>
          </ToggleButton>
        ))}
      </div>
      {b ? (
        <div className="card" aria-live="polite">
          <h3>{b.name}</h3>
          <p>{b.text}</p>
          <Q q={b.quote} />
          <Src s={b.src} />
        </div>
      ) : null}
    </Section>
  );
}

function GroupProject({ d, L }: P) {
  const [n, setN] = useState(0);
  const [shown, setShown] = useState<Ticks>({});
  const tub = tubOf(n, d.belief.dense);
  return (
    <Section heading={L('belief_h')} lead={L('belief_lead')}>
      <div className={`card kg-tubcard${tub.dense ? ' is-dense' : ''}`}>
        <div className="kg-tub" aria-hidden="true">
          <span className="kg-liquid" style={{ height: `${8 + 80 * tub.fill}%` }} />
          <span className="kg-entity" />
        </div>
        <div>
          <p aria-live="polite">{tub.dense ? L('tub_dense') : L('tub_n', { n, total: d.belief.dense })}</p>
          <div className="row">
            <button className="primary" type="button" disabled={tub.dense} onClick={() => setN(n + 1)}>
              {L('pour')}
            </button>
            {n ? (
              <button className="ghost" type="button" onClick={() => setN(0)}>
                {L('empty')}
              </button>
            ) : null}
          </div>
        </div>
      </div>
      <ul>
        {d.belief.points.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
      <Q q={d.belief.quote} />
      <h3>{L('check_h')}</h3>
      <p className="small">{L('check_lead')}</p>
      <ul className="kg-signs">
        {d.belief.signs.map((s) => (
          <li key={s.id}>
            <ToggleButton className={`kg-sign${shown[s.id] ? ` is-${s.who}` : ''}`} pressed={shown[s.id] === true} onClick={() => setShown(toggleId(shown, s.id))}>
              <span>{s.sign}</span>
              <span className="small" aria-live="polite">
                {shown[s.id] ? L(`who_${s.who}`) : L('tap_who')}
              </span>
            </ToggleButton>
          </li>
        ))}
      </ul>
      <Q q={d.belief.fix} />
      <Src s={d.belief.src} />
    </Section>
  );
}

function Guides({ d, L }: P) {
  const ids = d.guides.map((g) => g.id);
  const [gid, setGid] = useStoredState('m:kingdom:guide', (r) => oneOf(r, ids, ids[0] ?? ''));
  const g = d.guides.find((x) => x.id === gid) ?? d.guides[0];
  return (
    <Section heading={L('guides_h')} lead={L('guides_lead')}>
      <Switch label={L('guides_h')} value={g?.id ?? ''} options={d.guides.map((x) => ({ id: x.id, label: x.name }))} onChange={(v) => setGid(v)} />
      {g ? <Guide key={g.id} g={g} L={L} /> : null}
    </Section>
  );
}

function Practices({ d, L }: P) {
  const [tried, setTried] = useStoredState('m:kingdom:tried', booleanRecord);
  return (
    <Section heading={L('practices_h')} lead={L('practices_lead')}>
      <div className="m-grid">
        {d.practices.map((x) => (
          <article key={x.id} className={`card${tried[x.id] ? ' kg-tried' : ''}`}>
            <h3>
              <span aria-hidden="true">{x.emoji} </span>
              {x.name}
            </h3>
            <p>{x.text}</p>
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

export function KingdomPage() {
  const v = useVault();
  const t = useLabel();
  const d = v.kingdom!;
  const wing = v.wings['kingdom-within'];
  const L: Lab = (k, vars) => (vars ? template(d.labels[k] ?? k, vars) : (d.labels[k] ?? k));
  const pages = useMemo(() => (wing ? splitPages(wing.body, t('pg_overview')) : []), [wing, t]);
  const terraIds = [...d.terra.steps, ...d.terra.choices].map((s) => s.id);
  const [terra, setTerra] = useStoredState('m:kingdom:terra', (r) => knownTicks(r, terraIds));
  const green = progressOf(terra, terraIds);
  useEffect(() => {
    document.title = `${d.title} · Father's House`;
  }, [d.title]);
  return (
    <div className="m-page kg-page" style={{ '--accent': '#f2d38a' } as CSSProperties}>
      <MemberNav trail={[{ label: d.title }]} />
      <header className="hero m-hero kg-hero">
        <div className="kg-crown" aria-hidden="true">
          {bits(5)}
        </div>
        <p className="kicker">{d.kicker}</p>
        <h1 tabIndex={-1}>{d.title}</h1>
        <p className="m-key">{d.lead}</p>
        <p className="m-quote">“{d.quote}”</p>
      </header>
      <Offices d={d} L={L} />
      <Democracy d={d} L={L} />
      <KingdomMap d={d} L={L} green={green} />
      <Terraform d={d} L={L} done={terra} save={setTerra} />
      <Empire d={d} L={L} />
      <Outside d={d} L={L} />
      <Ceiling d={d} L={L} />
      <Gallery d={d} L={L} />
      {wing?.builder ? <BeingWorkshop data={wing.builder} /> : null}
      <GroupProject d={d} L={L} />
      <Guides d={d} L={L} />
      <Practices d={d} L={L} />
      {wing?.starts.length ? (
        <WorkPanel
          ctx={['wing:kingdom-within']}
          starts={wing.starts.map((s) => ({ req: { ctx: 'wing:kingdom-within', label: s.label, intent: s.intent, aim: s.aim || undefined }, label: s.label }))}
        />
      ) : null}
      <Journal pageId="kingdom-within" title={[L('journal_h')]} intro={[L('journal_lead')]} prompts={d.prompts.map((p) => [p])} />
      <Section heading={L('map_h')} lead={L('map_lead')}>
        <TeachingMap wing="kingdom-within" label={L('map_h')} items={pages.map((p, i) => ({ n: i + 1, title: p.title.replace(/^[^\p{L}\p{N}]+/u, '') }))} />
      </Section>
      <Disagree rows={d.disagree.map(([a, b, c]): [string[], string[], string[]] => [[a], [b], [c]])} />
      <div className="card hv-care" role="note">
        <p>
          <span aria-hidden="true">🩺 </span>
          {d.care}
        </p>
      </div>
      <Flags flags={d.flags.map((f) => [f])} />
      <Sources src={d.src} />
    </div>
  );
}
