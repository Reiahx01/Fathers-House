/** Presence · Anointing · Glory: three nested rings to explore, a side-by-side table and the three-circle worksheet. */

import { useEffect, useId, useState, type CSSProperties } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { useStoredState } from '../../hooks/useStoredState';
import { stringRecord } from '../../core/guards';
import { Rich, plain } from '../Rich';
import { useLabel, useVault } from '../MembersContext';
import { membersHref } from '../route';
import { MemberNav, NoteLink } from '../parts';
import { WorkPanel } from '../work/WorkPanel';

const RINGS = ['Presence', 'Anointing', 'Glory'] as const;
type RingName = (typeof RINGS)[number];
const ROUTE: Record<RingName, string> = { Presence: 'presence', Anointing: 'anointing', Glory: 'glory' };
const RADIUS: Record<RingName, number> = { Presence: 96, Anointing: 62, Glory: 30 };
/** Where each ring's button sits over the picture (percent of the square). */
const SPOT: Record<RingName, [number, number]> = { Presence: [50, 9], Anointing: [50, 26], Glory: [50, 50] };

function Rings({ sel, onSel }: { sel: RingName; onSel: (r: RingName) => void }) {
  const { pag } = useVault();
  const t = useLabel();
  return (
    <div className="m-rings" role="group" aria-label={t('rings_label')}>
      <svg viewBox="-100 -100 200 200" aria-hidden="true" focusable="false">
        {RINGS.map((r) => (
          <circle key={r} r={RADIUS[r]} className={`m-ring${sel === r ? ' on' : ''}`} style={{ '--ring': pag.colors[r] ?? '#a9c4e8' } as CSSProperties} />
        ))}
      </svg>
      {RINGS.map((r) => (
        <ToggleButton key={r} className="m-ring-btn" pressed={sel === r} onClick={() => onSel(r)} style={{ left: `${SPOT[r][0]}%`, top: `${SPOT[r][1]}%` }}>
          {r}
        </ToggleButton>
      ))}
    </div>
  );
}

function MyRings() {
  const t = useLabel();
  const [vals, setVals] = useStoredState('m:pag:rings', stringRecord);
  const base = useId();
  return (
    <Section heading={t('pag_rings_title')} lead={t('pag_rings_lead')}>
      <div className="card">
        {RINGS.map((r) => (
          <div className="m-prompt" key={r}>
            <label htmlFor={`${base}-${r}`}>{t(`pag_ring_${r.toLowerCase()}`)}</label>
            <textarea id={`${base}-${r}`} maxLength={3000} value={vals[r] ?? ''} onChange={(e) => setVals({ ...vals, [r]: e.target.value })} />
          </div>
        ))}
        <p className="small">{t('journal_saved')}</p>
      </div>
    </Section>
  );
}

export function PagHub() {
  const { pag } = useVault();
  const t = useLabel();
  const [sel, setSel] = useState<RingName>('Presence');
  const col = RINGS.indexOf(sel);
  const ring = pag.rings.find((r) => r.name === sel);
  useEffect(() => {
    document.title = `${t('pag_title')} · Father's House Members`;
  }, [t]);
  return (
    <div className="m-page" style={{ '--accent': pag.colors[sel] ?? '#a9c4e8' } as CSSProperties}>
      <MemberNav trail={[{ label: t('pag_title') }]} />
      <header className="hero m-hero">
        <p className="kicker">{t('home_kicker')}</p>
        <h1 tabIndex={-1}>{t('pag_title')}</h1>
        <p className="m-key">
          <Rich nodes={pag.intro} />
        </p>
      </header>
      <p className="lead">{t('pag_lead')}</p>
      <div className="m-split">
        <Rings sel={sel} onSel={setSel} />
        <div className="card m-ringcard" aria-live="polite">
          <h2>{sel}</h2>
          <p>
            <Rich nodes={ring?.text} />
          </p>
          <dl className="m-dl">
            {pag.compare.slice(0, 6).map((row, i) => (
              <div key={i}>
                <dt>
                  <Rich nodes={row.label} />
                </dt>
                <dd>
                  <Rich nodes={row.cells[col]} />
                </dd>
              </div>
            ))}
          </dl>
          <a className="primary m-btnlink" href={membersHref(ROUTE[sel])}>
            {t('pag_open', { name: sel })}
          </a>
        </div>
      </div>
      <Section heading={t('pag_compare')} lead={t('pag_compare_lead')}>
        <div className="tw">
          <table className="m-table m-compare">
            <thead>
              <tr>
                <td />
                {RINGS.map((r) => (
                  <th scope="col" key={r} className={sel === r ? 'on' : undefined}>
                    <ToggleButton className="m-colbtn" pressed={sel === r} onClick={() => setSel(r)}>
                      {r}
                    </ToggleButton>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {pag.compare.map((row, i) => (
                <tr key={i}>
                  <th scope="row">{plain(row.label)}</th>
                  {row.cells.map((c, j) => (
                    <td key={j} className={j === col ? 'on' : undefined}>
                      <Rich nodes={c} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
      <WorkPanel
        ctx={['presence', 'anointing', 'glory']}
        starts={RINGS.map((r) => ({ req: { ctx: ROUTE[r], label: t('work_ring_btn', { x: r.toLowerCase() }), intent: t('work_ring_intent', { x: r.toLowerCase() }) }, label: t('work_ring_btn', { x: r.toLowerCase() }) }))}
      />
      <MyRings />
      <p className="m-foot">
        <NoteLink noteId="presence-anointing-glory">{t('read_note')}</NoteLink>
      </p>
    </div>
  );
}
