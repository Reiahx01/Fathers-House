/**
 * The full-screen practice session: one step per screen, optional timers, talk/listen phases
 * and a closing "What came?" prompt. Uses a native modal <dialog>, so focus stays inside it and
 * the page behind is inert. Escape asks before ending (after the first step).
 */

import { useEffect, useId, useRef, useState, type Dispatch, type ReactNode, type RefObject } from 'react';
import { useApp } from '../../app/AppContext';
import { formatClock, parseClock, template } from '../../core/format';
import { useCountdown } from '../../hooks/useCountdown';
import { useWakeLock } from '../../hooks/useWakeLock';
import type { Tone } from '../../hooks/useTone';
import type { SessionUi, Step } from '../../content/types';
import { RichText } from '../glossary/GlossaryContext';
import { MAX_ENTRY_CHARS } from '../journal/journalStore';
import { MusicControl } from '../../components/MusicControl';
import { currentStep, needsEndConfirm, stepsOf, type SessionAction, type SessionState } from './sessionModel';
import { JournalSaveNote } from '../../account/JournalSaveNote';

interface Props {
  state: SessionState | null;
  dispatch: Dispatch<SessionAction>;
  onFinish: (text: string) => void;
  tone: Tone;
  stageSafety: string;
}

function openDialog(d: HTMLDialogElement) {
  if (typeof d.showModal === 'function') d.showModal();
  else d.setAttribute('open', '');
}

function closeDialog(d: HTMLDialogElement) {
  if (typeof d.close === 'function') d.close();
  else d.removeAttribute('open');
}

export function SessionDialog({ state, dispatch, onFinish, tone, stageSafety }: Props) {
  const { site } = useApp();
  const ui = site.ui.session;
  const ref = useRef<HTMLDialogElement>(null);
  const open = state !== null;
  const confirmable = state ? needsEndConfirm(state) : false;

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.hasAttribute('open')) {
      openDialog(d);
      // Child effects ran before the dialog opened, so focus the main action now that it can take focus.
      d.querySelector<HTMLElement>('.row .primary')?.focus();
    }
    if (!open && d.hasAttribute('open')) closeDialog(d);
    document.body.classList.toggle('no-scroll', open);
  }, [open]);

  useEffect(() => () => document.body.classList.remove('no-scroll'), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key !== 'Escape') return;
      ev.preventDefault();
      dispatch(confirmable ? { type: 'askEnd' } : { type: 'close' });
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, confirmable, dispatch]);

  return (
    <dialog
      ref={ref}
      className="session"
      aria-label={ui.dialog_label}
      onCancel={(e) => {
        e.preventDefault();
        dispatch(confirmable ? { type: 'askEnd' } : { type: 'close' });
      }}
    >
      {state ? <SessionBody state={state} dispatch={dispatch} onFinish={onFinish} tone={tone} stageSafety={stageSafety} ui={ui} /> : null}
    </dialog>
  );
}

interface BodyProps extends Omit<Props, 'state'> {
  state: SessionState;
  ui: SessionUi;
}

function SessionBody({ state, dispatch, onFinish, tone, stageSafety, ui }: BodyProps) {
  const steps = stepsOf(state);
  const step = currentStep(state);
  const last = state.index === steps.length - 1;
  const primary = useRef<HTMLButtonElement>(null);
  const [text, setText] = useState('');
  const fieldId = useId();
  const timed = state.view === 'step' && Boolean(step?.timer);

  useEffect(() => {
    primary.current?.focus();
  }, [state.index, state.view, state.confirmingEnd]);

  const end = () => dispatch(needsEndConfirm(state) ? { type: 'askEnd' } : { type: 'close' });
  const back = state.index > 0 && state.view !== 'whatCame' ? (
    <button className="ghost" type="button" onClick={() => dispatch({ type: 'back' })}>
      {ui.back}
    </button>
  ) : null;

  let body: ReactNode;
  let controls: ReactNode;
  if (state.view === 'whatCame') {
    body = (
      <>
        <label htmlFor={fieldId}>{state.practice.what_came}</label>
        <textarea
          id={fieldId}
          className="sess-field"
          placeholder={ui.what_came_placeholder}
          maxLength={MAX_ENTRY_CHARS}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <JournalSaveNote />
      </>
    );
    controls = (
      <>
        <button className="primary" type="button" ref={primary} onClick={() => onFinish(text)}>
          {ui.save_entry}
        </button>
        <button className="ghost" type="button" onClick={() => onFinish('')}>
          {ui.skip_entry}
        </button>
        {state.length === 'short' ? <p className="sess-offer">{ui.offer_deeper}</p> : null}
      </>
    );
  } else if (state.view === 'timeUp') {
    body = ui.timer_done;
    controls = (
      <button className="primary" type="button" ref={primary} onClick={() => dispatch({ type: 'next' })}>
        {ui.next}
      </button>
    );
  } else {
    body = step ? <RichText text={step.text} /> : null;
    controls = step?.timer ? null : (
      <>
        {back}
        <button className="primary" type="button" ref={primary} onClick={() => dispatch({ type: 'next' })}>
          {last ? ui.finish : ui.next}
        </button>
      </>
    );
  }

  return (
    <>
      <div className="sess-top">
        <span className="sess-count">
          {state.view === 'whatCame' ? ui.what_came_title : template(ui.step_count, { i: state.index + 1, n: steps.length })}
        </span>
        <span className="sess-top-end">
          <MusicControl />
          <button className="ghost ghost-sm" type="button" onClick={end}>
            {ui.end}
          </button>
        </span>
      </div>
      {state.view !== 'whatCame' ? <PhaseBar steps={steps} index={state.index} /> : null}
      <div className={`phase${step?.phase === 'listen' ? ' listen' : ''}`} aria-live="polite">
        {state.view === 'step' && step?.phase ? (step.phase === 'talk' ? ui.phase_talk : ui.phase_listen) : ''}
      </div>
      <div className={`breath${timed ? ' go' : ''}`} aria-hidden="true" />
      <div className="sess-text fade" key={`${state.index}-${state.view}`}>
        {body}
      </div>
      <p className="sr-only" aria-live="assertive">
        {state.view === 'timeUp' ? ui.timer_done : ''}
      </p>
      {state.confirmingEnd ? (
        <div className="row row-center" role="group" aria-label={ui.end_confirm}>
          <p className="sess-offer">{ui.end_confirm}</p>
          <button className="primary" type="button" ref={primary} onClick={() => dispatch({ type: 'cancelEnd' })}>
            {ui.end_no}
          </button>
          <button className="ghost" type="button" onClick={() => dispatch({ type: 'close' })}>
            {ui.end_yes}
          </button>
        </div>
      ) : timed && step?.timer ? (
        <TimerStep
          key={state.index}
          seconds={parseClock(step.timer)}
          ui={ui}
          back={back}
          primaryRef={primary}
          onSkip={() => dispatch({ type: 'next' })}
          onDone={() => {
            tone.play();
            dispatch({ type: 'timeUp' });
          }}
        />
      ) : (
        <div className="row row-center">{controls}</div>
      )}
      <p className="safety">{state.practice.safety ?? stageSafety}</p>
    </>
  );
}

function PhaseBar({ steps, index }: { steps: Step[]; index: number }) {
  if (!steps.some((s) => s.phase)) return null;
  return (
    <div className="phasebar" aria-hidden="true">
      {steps.map((s, j) =>
        s.phase && s.timer ? (
          <span key={j} className={`seg-${s.phase}${j === index ? ' now' : ''}`} style={{ flexGrow: parseClock(s.timer) }} />
        ) : null,
      )}
    </div>
  );
}

interface TimerProps {
  seconds: number;
  ui: SessionUi;
  back: ReactNode;
  primaryRef: RefObject<HTMLButtonElement | null>;
  onSkip: () => void;
  onDone: () => void;
}

function TimerStep({ seconds, ui, back, primaryRef, onSkip, onDone }: TimerProps) {
  const { remaining, progress, running, started, toggle } = useCountdown(seconds, onDone);
  useWakeLock(running);
  return (
    <>
      <div className="sess-timer">
        <div className="clock" role="timer" aria-live="off">
          {formatClock(remaining)}
        </div>
        <div className="bar">
          <i style={{ width: `${(progress * 100).toFixed(1)}%` }} />
        </div>
      </div>
      <div className="row row-center">
        {back}
        <button className="primary" type="button" ref={primaryRef} onClick={toggle}>
          {running ? ui.pause : started ? ui.resume : ui.start_timer}
        </button>
        <button className="ghost" type="button" onClick={onSkip}>
          {ui.skip_timer}
        </button>
      </div>
    </>
  );
}
