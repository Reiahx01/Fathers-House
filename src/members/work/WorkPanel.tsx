/** "Put it to work": the four steps, ways to start a session, and My sessions for this page. */

import { useState, type ReactNode } from 'react';
import { Section } from '../../components/Section';
import { Rich } from '../Rich';
import { useLabel, useVault } from '../MembersContext';
import { Sources } from '../parts';
import { useWork, type WorkRequest } from './WorkContext';

export function WorkButton({ req, children, className = 'ghost' }: { req: WorkRequest; children: ReactNode; className?: string }) {
  const { open } = useWork();
  return (
    <button className={`${className} m-workbtn`} type="button" onClick={() => open(req)}>
      <span aria-hidden="true">▶ </span>
      {children}
    </button>
  );
}

export function WorkLog({ ctx }: { ctx?: string[] }) {
  const t = useLabel();
  const { log, remove } = useWork();
  const [all, setAll] = useState(false);
  const mine = ctx ? log.filter((e) => ctx.some((c) => e.ctx === c || e.ctx.startsWith(`${c}:`))) : log;
  const shown = all ? mine : mine.slice(0, 3);
  return (
    <div className="m-worklog">
      <h3>{t('work_log_title')}</h3>
      {mine.length ? (
        <ul>
          {shown.map((e) => (
            <li key={e.id} className="card">
              <p className="small">
                {new Date(e.at).toLocaleDateString()} · {e.label}
              </p>
              <p className="m-work-intent">{e.intent || e.label}</p>
              {e.came || e.kinds.length ? (
                <p>
                  <b>{t('work_log_came')}:</b> {e.kinds.length ? `(${e.kinds.join(', ')}) ` : ''}
                  {e.came}
                </p>
              ) : null}
              {e.release ? (
                <p>
                  <b>{t('work_log_release')}:</b> {e.release}
                </p>
              ) : null}
              <button className="ghost ghost-sm" type="button" onClick={() => remove(e.id)} aria-label={`${t('work_log_delete')}: ${e.label}, ${new Date(e.at).toLocaleDateString()}`}>
                {t('work_log_delete')}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">{t('work_log_empty')}</p>
      )}
      {!all && mine.length > 3 ? (
        <button className="ghost ghost-sm" type="button" onClick={() => setAll(true)}>
          {t('work_log_more', { n: mine.length })}
        </button>
      ) : null}
    </div>
  );
}

/**
 * The panel. `starts` are the ways to begin on this page (buttons); `extra` goes under them
 * (e.g. the presence picker's own buttons). `ctx` filters My sessions to this page's sessions.
 */
export function WorkPanel({ starts, ctx, children }: { starts: { req: WorkRequest; label: string }[]; ctx?: string[]; children?: ReactNode }) {
  const t = useLabel();
  const { work } = useVault();
  return (
    <Section heading={`🗣️ ${t('work_title')}`} lead={t('work_lead')}>
      <div className="card m-workpanel">
        <ol className="m-worksteps">
          {work.steps.map((s) => (
            <li key={s.n}>
              <b>{s.title}.</b> <Rich nodes={s.text} />
              <Sources src={s.src} />
            </li>
          ))}
        </ol>
        {children}
        {starts.length ? (
          <div className="row m-workstarts">
            {starts.map((s, i) => (
              <WorkButton key={`${s.req.ctx}-${i}`} req={s.req} className={i === 0 ? 'primary' : 'ghost'}>
                {s.label}
              </WorkButton>
            ))}
          </div>
        ) : null}
        <p className="small m-workalt">
          <Rich nodes={work.alt} /> <Sources src={work.altSrc} />
        </p>
        <WorkLog ctx={ctx} />
      </div>
    </Section>
  );
}
