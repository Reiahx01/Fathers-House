/**
 * The Royal Family across cultures: follow one family member through every culture, play "who's who?",
 * and open a culture to see its cards.
 */

import { useEffect, useMemo, useState } from 'react';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { useLabel, useVault } from '../MembersContext';
import { Hero, MemberNav } from '../parts';
import { membersHref } from '../route';
import type { CulturesData } from '../types';

interface Q {
  culture: string;
  name: string;
  role: string;
}

function pool(c: CulturesData): Q[] {
  return c.list.flatMap((cul) => Object.entries(cul.names).flatMap(([role, names]) => names.map((name) => ({ culture: cul.name, name, role }))));
}

function Quiz({ c }: { c: CulturesData }) {
  const t = useLabel();
  const all = useMemo(() => pool(c), [c]);
  const [i, setI] = useState(() => Math.floor(Math.random() * Math.max(1, all.length)));
  const [pick, setPick] = useState('');
  const [score, setScore] = useState({ right: 0, done: 0 });
  const q = all[i % Math.max(1, all.length)];
  if (!q) return null;
  const others = c.roles.filter((r) => r.id !== q.role);
  const opts = [q.role, ...[0, 3, 6].map((k) => others[(i + k) % others.length]?.id ?? '')].filter((x, n, a) => x && a.indexOf(x) === n);
  const order = [...opts].sort((x, y) => ((x.charCodeAt(0) + i) % 7) - ((y.charCodeAt(0) + i) % 7));
  const role = (id: string) => c.roles.find((r) => r.id === id);
  const choose = (id: string) => {
    if (pick) return;
    setPick(id);
    setScore({ right: score.right + (id === q.role ? 1 : 0), done: score.done + 1 });
  };
  const next = () => {
    setPick('');
    setI(Math.floor(Math.random() * all.length));
  };
  return (
    <Section heading={`🎲 ${t('family_quiz')}`} lead={t('family_quiz_lead')}>
      <div className="card fm-quiz" aria-live="polite">
        <p className="fm-q">{t('family_quiz_q', { name: q.name, culture: q.culture })}</p>
        <div className="row row-center">
          {order.map((id) => (
            <button key={id} type="button" className={`ghost${pick && id === q.role ? ' fm-ok' : ''}${pick === id && id !== q.role ? ' fm-no' : ''}`} disabled={Boolean(pick)} onClick={() => choose(id)}>
              {role(id)?.emoji} {role(id)?.name}
            </button>
          ))}
        </div>
        {pick ? (
          <>
            <p className="fm-verdict">{pick === q.role ? t('family_right') : t('family_wrong', { role: role(q.role)?.name ?? '' })}</p>
            <p className="small">{role(q.role)?.who}</p>
            <div className="row row-center">
              <button className="primary" type="button" onClick={next}>
                {t('family_next')}
              </button>
            </div>
          </>
        ) : null}
        <p className="small">{t('family_score', { right: score.right, done: score.done })}</p>
      </div>
    </Section>
  );
}

export function FamilyHub() {
  const v = useVault();
  const t = useLabel();
  const c = v.cultures!;
  const [roleId, setRoleId] = useState(c.roles[0]?.id ?? '');
  useEffect(() => {
    document.title = `${t('family_title')} · Father's House Members`;
  }, [t]);
  const role = c.roles.find((r) => r.id === roleId);
  const regions = [...new Set(c.list.map((x) => x.region))];
  const rows = c.list.filter((x) => (x.names[roleId] ?? []).length);
  return (
    <div className="m-page fm-page">
      <MemberNav trail={[{ label: t('family_title') }]} />
      <Hero emoji="👑" kicker={t('family_kicker')} title={t('family_title')} lead={[c.lead]} />
      <Section heading={`🧭 ${t('family_follow')}`} lead={t('family_follow_lead')}>
        <div className="chips" role="group" aria-label={t('family_follow')}>
          {c.roles.map((r) => (
            <ToggleButton key={r.id} className="chip" pressed={r.id === roleId} onClick={() => setRoleId(r.id)}>
              {r.emoji} {r.name}
            </ToggleButton>
          ))}
        </div>
        {role ? (
          <div className="card fm-who" aria-live="polite">
            <h3>
              {role.emoji} {role.name}
            </h3>
            <p>{role.who}</p>
            <p className="small">{t('family_count', { n: rows.length, total: c.list.length })}</p>
          </div>
        ) : null}
        <div className="tw">
          <table className="m-table">
            <caption className="sr-only">{role?.name}</caption>
            <thead>
              <tr>
                <th scope="col">{t('family_col_culture')}</th>
                <th scope="col">{t('family_col_names')}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((x) => (
                <tr key={x.id}>
                  <th scope="row">
                    <a href={membersHref(`family/${x.id}`)}>
                      <span aria-hidden="true">{x.emoji} </span>
                      {x.name}
                    </a>
                  </th>
                  <td>{(x.names[roleId] ?? []).join(', ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
      <Quiz c={c} />
      {regions.map((r) => (
        <Section key={r} heading={r}>
          <div className="m-wings m-wings-sm">
            {c.list
              .filter((x) => x.region === r)
              .map((x) => (
                <a key={x.id} className="card m-wing" href={membersHref(`family/${x.id}`)}>
                  <span className="m-wing-art" aria-hidden="true">
                    {x.emoji}
                  </span>
                  <h3>{x.name}</h3>
                  <p>{t('family_named', { n: c.roles.filter((ro) => (x.names[ro.id] ?? []).length).length, total: c.roles.length })}</p>
                </a>
              ))}
          </div>
        </Section>
      ))}
    </div>
  );
}
