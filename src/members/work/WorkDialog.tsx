/**
 * The "Put it to work" session: Intend → Tongues with that aim → Be still and interpret → Release.
 * A native modal <dialog> (focus stays inside, the page behind is inert). Saves to My sessions on finish.
 */

import { useEffect, useId, useRef, useState } from 'react';
import { formatClock } from '../../core/format';
import { useCountdown } from '../../hooks/useCountdown';
import { useTone } from '../../hooks/useTone';
import { useWakeLock } from '../../hooks/useWakeLock';
import { ToggleButton } from '../../components/ToggleButton';
import { Rich } from '../Rich';
import { useLabel, useVault } from '../MembersContext';
import { Sources } from '../parts';
import type { WorkEntry } from './workLog';
import type { WorkRequest } from './WorkContext';

const TONGUES_MIN = [2, 5, 10];
const LISTEN_MIN = [1, 3, 5];

function Timer({ minutes, onDone }: { minutes: number; onDone: () => void }) {
  const t = useLabel();
  const { remaining, running, started, toggle } = useCountdown(minutes * 60, onDone);
  useWakeLock(running);
  return (
    <div className="row row-center m-work-timer">
      <span className="clock" role="timer" aria-label={t('work_timer_label')}>
        {formatClock(remaining)}
      </span>
      <button className="ghost" type="button" onClick={toggle}>
        {running ? t('work_timer_pause') : started ? t('work_timer_resume') : t('work_timer_start')}
      </button>
    </div>
  );
}

function Minutes({ options, value, onChange }: { options: number[]; value: number; onChange: (n: number) => void }) {
  const t = useLabel();
  return (
    <div className="seg m-work-min" role="group" aria-label={t('work_timer_label')}>
      {options.map((n) => (
        <ToggleButton key={n} pressed={value === n} onClick={() => onChange(n)}>
          {t('work_minutes', { n })}
        </ToggleButton>
      ))}
    </div>
  );
}

interface Props {
  req: WorkRequest | null;
  onClose: () => void;
  onSave: (e: Omit<WorkEntry, 'id' | 'at'>) => void;
}

export function WorkDialog({ req, onClose, onSave }: Props) {
  const t = useLabel();
  const { work } = useVault();
  const tone = useTone();
  const ref = useRef<HTMLDialogElement>(null);
  const [step, setStep] = useState(0);
  const [intent, setIntent] = useState(req?.intent ?? '');
  const [tMin, setTMin] = useState(5);
  const [lMin, setLMin] = useState(3);
  const [timeUp, setTimeUp] = useState(false);
  const [came, setCame] = useState('');
  const [kinds, setKinds] = useState<string[]>([]);
  const [release, setRelease] = useState('');
  const base = useId();
  const open = req !== null;

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.hasAttribute('open')) {
      if (typeof d.showModal === 'function') d.showModal();
      else d.setAttribute('open', '');
    }
    if (!open && d.hasAttribute('open')) {
      if (typeof d.close === 'function') d.close();
      else d.removeAttribute('open');
    }
    document.body.classList.toggle('no-scroll', open);
    return () => document.body.classList.remove('no-scroll');
  }, [open]);

  useEffect(() => {
    if (open) ref.current?.querySelector<HTMLElement>('.m-work-focus')?.focus();
  }, [open, step]);

  const go = (n: number) => {
    setTimeUp(false);
    setStep(n);
  };
  const done = () => {
    tone.play();
    setTimeUp(true);
  };
  const finish = () => {
    if (req) onSave({ ctx: req.ctx, label: req.label, intent: intent.trim(), came: came.trim(), kinds, release: release.trim() });
    onClose();
  };
  const info = work.steps[step];

  return (
    <dialog
      ref={ref}
      className="session m-work"
      aria-label={t('work_dialog_label')}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      {req ? (
        <>
          <div className="sess-top">
            <span className="sess-count">
              {t('work_step', { i: step + 1 })} · {req.label}
            </span>
            <button className="ghost ghost-sm" type="button" onClick={onClose} aria-describedby={`${base}-closenote`}>
              {t('work_close')}
            </button>
            <span id={`${base}-closenote`} className="sr-only">
              {t('work_close_note')}
            </span>
          </div>
          <ol className="m-work-bar" aria-hidden="true">
            {work.steps.map((s, i) => (
              <li key={s.n} className={i === step ? 'now' : i < step ? 'past' : undefined}>
                {s.title}
              </li>
            ))}
          </ol>
          <div className="sess-text m-work-body" key={step}>
            <h2 className="m-work-h m-work-focus" tabIndex={-1}>
              {info?.n}. {info?.title}
            </h2>
            {step === 0 ? (
              <>
                <p>{t('work_intend_lead')}</p>
                <label htmlFor={`${base}-intent`}>{t('work_intend_label')}</label>
                <textarea id={`${base}-intent`} className="sess-field" maxLength={2000} value={intent} onChange={(e) => setIntent(e.target.value)} />
                <p className="small">
                  <Rich nodes={info?.text} />
                </p>
                <Sources src={info?.src ?? []} />
              </>
            ) : null}
            {step === 1 ? (
              <>
                <p>{t('work_tongues_lead')}</p>
                <p className="m-work-intent">{intent.trim() || req.label}</p>
                {req.aim ? (
                  <p className="m-work-aim">
                    <b>{t('work_aim')}:</b> {req.aim}
                  </p>
                ) : null}
                <p className="quote quote-md">
                  <Rich nodes={work.focus} />
                </p>
                <Minutes options={TONGUES_MIN} value={tMin} onChange={(n) => { setTMin(n); setTimeUp(false); }} />
                <Timer key={`t-${tMin}`} minutes={tMin} onDone={done} />
              </>
            ) : null}
            {step === 2 ? (
              <>
                <p className="quote quote-md">
                  <Rich nodes={work.ask} />
                </p>
                <p>
                  <Rich nodes={work.listen} />
                </p>
                <Minutes options={LISTEN_MIN} value={lMin} onChange={(n) => { setLMin(n); setTimeUp(false); }} />
                <Timer key={`l-${lMin}`} minutes={lMin} onDone={done} />
                <label htmlFor={`${base}-came`}>{t('work_listen_label')}</label>
                <textarea id={`${base}-came`} className="sess-field" maxLength={5000} value={came} onChange={(e) => setCame(e.target.value)} />
                <div className="chips" role="group" aria-label={t('work_kinds_label')}>
                  {work.kinds.map((k) => (
                    <ToggleButton key={k} className="chip" pressed={kinds.includes(k)} onClick={() => setKinds(kinds.includes(k) ? kinds.filter((x) => x !== k) : [...kinds, k])}>
                      {k}
                    </ToggleButton>
                  ))}
                </div>
                <p className="small">{t('work_nothing_ok')}</p>
              </>
            ) : null}
            {step === 3 ? (
              <>
                <p>{t('work_release_lead')}</p>
                <label htmlFor={`${base}-release`}>{t('work_release_label')}</label>
                <textarea id={`${base}-release`} className="sess-field" maxLength={5000} value={release} onChange={(e) => setRelease(e.target.value)} />
              </>
            ) : null}
          </div>
          <p className="sr-only" aria-live="assertive">
            {timeUp ? t('work_timer_done') : ''}
          </p>
          {timeUp ? <p className="sess-offer">{t('work_timer_done')}</p> : null}
          <div className="row row-center">
            {step > 0 ? (
              <button className="ghost" type="button" onClick={() => go(step - 1)}>
                {t('work_back')}
              </button>
            ) : null}
            {step < 3 ? (
              <button className="primary" type="button" onClick={() => go(step + 1)}>
                {t('work_next')}
              </button>
            ) : (
              <button className="primary" type="button" onClick={finish}>
                {t('work_save')}
              </button>
            )}
          </div>
        </>
      ) : null}
    </dialog>
  );
}
