/** The eight faces: the wheel, a situation finder across all faces, "try them on" and "my order". */

import { useEffect, useId, useMemo, useState, type CSSProperties } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { useStoredState } from '../../hooks/useStoredState';
import { useCountdown } from '../../hooks/useCountdown';
import { isStringArray } from '../../core/guards';
import { formatClock } from '../../core/format';
import { Rich, plain } from '../Rich';
import { useLabel, useVault } from '../MembersContext';
import { membersHref } from '../route';
import { MemberNav, NoteLink, Sources } from '../parts';
import { WorkButton, WorkPanel } from '../work/WorkPanel';

/** Button positions (percent) on the wheel: Crowns on the inner circle, Echoes on the outer. */
function spot(i: number, inner: boolean): [number, number] {
  const r = inner ? 20 : 41;
  const a = ((inner ? 45 : 0) + i * 90 - 90) * (Math.PI / 180);
  return [50 + r * Math.cos(a), 50 + r * Math.sin(a)];
}

function Wheel({ sel, onSel }: { sel: string; onSel: (id: string) => void }) {
  const v = useVault();
  const t = useLabel();
  const ids = [...v.facesHub.crowns.map((id, i) => ({ id, p: spot(i, true) })), ...v.facesHub.echoes.map((id, i) => ({ id, p: spot(i, false) }))];
  return (
    <div className="m-wheel" role="group" aria-label={t('wheel_label')}>
      <svg viewBox="-100 -100 200 200" aria-hidden="true" focusable="false">
        <circle r={82} className="m-wheel-outer" />
        <circle r={40} className="m-wheel-inner" />
        <circle r={10} className="m-wheel-hub" />
      </svg>
      {ids.map(({ id, p }) => {
        const f = v.faces[id];
        if (!f) return null;
        return (
          <ToggleButton key={id} className="m-face-btn" pressed={sel === id} onClick={() => onSel(id)} style={{ left: `${p[0]}%`, top: `${p[1]}%`, '--face': f.color } as CSSProperties}>
            <span aria-hidden="true">{f.emoji}</span>
            <span>{f.name}</span>
          </ToggleButton>
        );
      })}
    </div>
  );
}

function Finder() {
  const v = useVault();
  const t = useLabel();
  const [q, setQ] = useState('');
  const id = useId();
  const all = useMemo(
    () => Object.values(v.faces).flatMap((f) => f.situations.map((s) => ({ ...s, owner: f }))),
    [v.faces],
  );
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = words.length ? all.filter((s) => words.every((w) => `${plain(s.q)} ${plain(s.a)}`.toLowerCase().includes(w))) : all.slice(0, 8);
  return (
    <Section heading={t('finder_title')} lead={t('finder_lead')}>
      <label htmlFor={id} className="sr-only">
        {t('finder_search')}
      </label>
      <input id={id} type="search" className="m-search" placeholder={t('finder_search')} value={q} onChange={(e) => setQ(e.target.value)} />
      <p className="sr-only" aria-live="polite">
        {shown.length}
      </p>
      {shown.length ? (
        <div className="m-grid">
          {shown.map((s, i) => {
            const target = v.faces[s.face.toLowerCase()] ?? s.owner;
            return (
              <article className="card" key={`${s.owner.id}-${i}`}>
                <h3>
                  <Rich nodes={s.q} />
                </h3>
                <p className="m-reach">
                  {t('situations_face')}:{' '}
                  <a href={membersHref(`faces/${target.id}`)}>
                    <span aria-hidden="true">{target.emoji}</span> {target.name}
                  </a>
                </p>
                <p>
                  <Rich nodes={s.a} />
                </p>
                <Sources src={s.src} />
              </article>
            );
          })}
        </div>
      ) : (
        <p className="muted">{t('finder_none')}</p>
      )}
    </Section>
  );
}

function TimerButton({ ui }: { ui: { start: string; pause: string } }) {
  const { remaining, running, toggle } = useCountdown(60, () => undefined);
  return (
    <div className="row">
      <button className="ghost" type="button" onClick={toggle}>
        {running ? ui.pause : ui.start}
      </button>
      <span className="clock m-clock" role="timer" aria-live="off">
        {formatClock(remaining)}
      </span>
    </div>
  );
}

function TryOn() {
  const v = useVault();
  const t = useLabel();
  const seq = v.facesHub.sequence;
  const [i, setI] = useState(-1);
  const f = i >= 0 ? v.faces[seq[i] ?? ''] : undefined;
  return (
    <Section heading={t('tryon_title')} lead={t('tryon_lead')}>
      <div className="card m-tryon" aria-live="polite">
        {i < 0 ? (
          <button className="primary" type="button" onClick={() => setI(0)}>
            {t('tryon_start')}
          </button>
        ) : i >= seq.length || !f ? (
          <>
            <p>{t('tryon_finish')}</p>
            <button className="ghost" type="button" onClick={() => setI(-1)}>
              {t('order_reset')}
            </button>
          </>
        ) : (
          <>
            <p className="small">{t('tryon_count', { i: i + 1, n: seq.length })}</p>
            <h3 className="m-tryon-face">
              <span aria-hidden="true">{f.emoji}</span> {f.name}
            </h3>
            <p className="kicker">{v.facesHub.nature[f.id] ?? f.tag}</p>
            <p>
              <Rich nodes={f.key} />
            </p>
            <TimerButton key={i} ui={{ start: t('tryon_timer'), pause: t('tryon_pause') }} />
            <WorkButton req={{ ctx: `face:${f.id}`, label: t('work_face_btn', { x: f.name }), intent: t('work_face_intent', { x: f.name }), aim: t('work_face_aim', { x: f.name }) }}>
              {t('work_face_btn', { x: f.name })}
            </WorkButton>
            <div className="row">
              <button className="ghost" type="button" onClick={() => setI(i - 1)} disabled={i === 0}>
                {t('back')}
              </button>
              <button className="primary" type="button" onClick={() => setI(i + 1)}>
                {i === seq.length - 1 ? t('tryon_done') : t('tryon_next')}
              </button>
            </div>
          </>
        )}
      </div>
    </Section>
  );
}

function MyOrder() {
  const v = useVault();
  const t = useLabel();
  const ids = [...v.facesHub.crowns, ...v.facesHub.echoes];
  const [order, setOrder] = useStoredState('m:faces:order', (raw) => (isStringArray(raw) ? raw.filter((x) => ids.includes(x)) : []));
  return (
    <Section heading={t('order_title')} lead={t('order_lead')}>
      <div className="card">
        <div className="chips" role="group" aria-label={t('order_title')}>
          {ids.map((id) => {
            const f = v.faces[id];
            if (!f) return null;
            const n = order.indexOf(id);
            return (
              <ToggleButton key={id} className="chip" pressed={n >= 0} onClick={() => setOrder(n >= 0 ? order.filter((x) => x !== id) : [...order, id])}>
                {n >= 0 ? `${n + 1}. ` : ''}
                <span aria-hidden="true">{f.emoji}</span> {f.name}
              </ToggleButton>
            );
          })}
        </div>
        {order.length ? (
          <ol className="m-order" aria-live="polite">
            {order.map((id) => (
              <li key={id}>{v.faces[id]?.name}</li>
            ))}
          </ol>
        ) : (
          <p className="muted">{t('order_empty')}</p>
        )}
        <div className="row">
          <button className="ghost ghost-sm" type="button" onClick={() => setOrder([])} disabled={!order.length}>
            {t('order_reset')}
          </button>
          <span className="small">{t('order_saved')}</span>
        </div>
      </div>
    </Section>
  );
}

export function FacesHub() {
  const v = useVault();
  const t = useLabel();
  const [sel, setSel] = useState(v.facesHub.crowns[0] ?? 'lion');
  const f = v.faces[sel];
  useEffect(() => {
    document.title = `${t('faces_title')} · Father's House Members`;
  }, [t]);
  return (
    <div className="m-page" style={{ '--accent': f?.color ?? '#a9c4e8' } as CSSProperties}>
      <MemberNav trail={[{ label: t('faces_title') }]} />
      <header className="hero m-hero">
        <p className="kicker">{t('home_kicker')}</p>
        <h1 tabIndex={-1}>{t('faces_title')}</h1>
        <ul className="m-intro">
          {v.facesHub.intro.map((n, i) => (typeof n === 'string' ? null : <Rich key={i} nodes={[n]} />))}
        </ul>
      </header>
      <p className="lead">{t('faces_lead')}</p>
      <div className="m-split">
        <Wheel sel={sel} onSel={setSel} />
        {f ? (
          <div className="card m-ringcard" aria-live="polite">
            <p className="kicker">{v.facesHub.crowns.includes(sel) ? t('faces_crowns') : t('faces_echoes')}</p>
            <h2>
              <span aria-hidden="true">{f.emoji}</span> {f.name}
            </h2>
            <p className="m-nature">{v.facesHub.nature[sel]}</p>
            <p>
              <Rich nodes={f.key} />
            </p>
            <ul className="m-chips">
              {f.chips.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
            <a className="primary m-btnlink" href={membersHref(`faces/${sel}`)}>
              {t('faces_open', { name: f.name })}
            </a>
          </div>
        ) : null}
      </div>
      <Finder />
      <TryOn />
      {f ? (
        <WorkPanel
          ctx={['face']}
          starts={[{ req: { ctx: `face:${sel}`, label: t('work_face_btn', { x: f.name }), intent: t('work_face_intent', { x: f.name }), aim: t('work_face_aim', { x: f.name }) }, label: t('work_face_btn', { x: f.name }) }]}
        />
      ) : null}
      <MyOrder />
      <p className="m-foot">
        <NoteLink noteId="eight-faces">{t('read_note')}</NoteLink>
      </p>
    </div>
  );
}
