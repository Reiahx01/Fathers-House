/**
 * The full-screen practice session: one step per screen, optional timers,
 * talk/listen phases, a closing "What came?" prompt.
 */

import { h, replace, refade } from '../core/dom.js';
import { parseClock, formatClock, template } from '../core/format.js';
import { createCountdown } from './timer.js';
import { createTone } from './tone.js';
import { createWakeLock } from './wake-lock.js';

const TICK_MS = 250;

export function createSession(ctx, { onFinish }) {
  const ui = ctx.site.ui.session;
  const tone = createTone();
  const wake = createWakeLock();

  const count = h('span', { class: 'sess-count' });
  const endBtn = h('button', { class: 'ghost ghost-sm', type: 'button' }, ui.end);
  const phaseBar = h('div', { class: 'phasebar', 'aria-hidden': 'true' });
  const phase = h('div', { class: 'phase', 'aria-live': 'polite' });
  const breath = h('div', { class: 'breath', 'aria-hidden': 'true' });
  const body = h('div', { class: 'sess-text fade' });
  const clock = h('div', { class: 'clock', role: 'timer', 'aria-live': 'off' });
  const barFill = h('i');
  const timerBox = h('div', { class: 'sess-timer' }, clock, h('div', { class: 'bar' }, barFill));
  const buttons = h('div', { class: 'row row-center' });
  const safety = h('p', { class: 'safety' }, ctx.stage.safety);

  const root = h(
    'div',
    { class: 'session', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Practice session', hidden: true },
    h('div', { class: 'sess-top' }, count, endBtn),
    phaseBar,
    phase,
    breath,
    body,
    timerBox,
    buttons,
    safety,
  );
  document.body.append(root);

  let state = null;
  let ticker = null;
  let lastFocus = null;

  function stopTicker() {
    clearInterval(ticker);
    ticker = null;
    wake.off();
  }

  function btn(label, onClick, cls = 'ghost') {
    return h('button', { class: cls, type: 'button', on: { click: onClick } }, label);
  }

  function renderPhaseBar(steps, index) {
    const timed = steps.filter((st) => st.phase);
    if (!timed.length) return replace(phaseBar);
    replace(
      phaseBar,
      steps.map((st, j) => {
        if (!st.phase) return null;
        const seg = h('span', { class: `seg-${st.phase}${j === index ? ' now' : ''}` });
        seg.style.flexGrow = String(parseClock(st.timer));
        return seg;
      }),
    );
  }

  function showStep() {
    stopTicker();
    const { steps, index } = state;
    const step = steps[index];
    const last = index === steps.length - 1;
    count.textContent = template(ui.step_count, { i: index + 1, n: steps.length });
    replace(body, ctx.glossary.rich(step.text));
    refade(body);
    renderPhaseBar(steps, index);
    phase.textContent = step.phase ? (step.phase === 'talk' ? ui.phase_talk : ui.phase_listen) : '';
    phase.className = `phase${step.phase === 'listen' ? ' listen' : ''}`;
    const back = index > 0 ? btn(ui.back, () => go(-1)) : null;

    if (step.timer) {
      state.countdown = createCountdown(parseClock(step.timer));
      timerBox.hidden = false;
      breath.classList.add('go');
      paint();
      const startBtn = btn(ui.start_timer, () => toggle(startBtn), 'primary');
      replace(buttons, back, startBtn, btn(ui.skip_timer, () => go(1)));
    } else {
      timerBox.hidden = true;
      breath.classList.remove('go');
      replace(buttons, back, btn(last ? ui.finish : ui.next, () => go(1), 'primary'));
    }
    buttons.querySelector('.primary')?.focus();
  }

  function paint() {
    const cd = state.countdown;
    clock.textContent = formatClock(cd.remainingSeconds());
    barFill.style.width = `${(cd.progress() * 100).toFixed(1)}%`;
  }

  function toggle(startBtn) {
    const cd = state.countdown;
    if (cd.running) {
      cd.pause();
      stopTicker();
      startBtn.textContent = ui.resume;
      return;
    }
    cd.start();
    wake.on();
    startBtn.textContent = ui.pause;
    ticker = setInterval(() => {
      paint();
      if (cd.done()) timeUp();
    }, TICK_MS);
  }

  function timeUp() {
    stopTicker();
    tone.play();
    replace(body, ui.timer_done);
    refade(body);
    replace(buttons, btn(ui.next, () => go(1), 'primary'));
    buttons.querySelector('.primary')?.focus();
  }

  function go(delta) {
    const next = state.index + delta;
    if (next < 0) return;
    if (next >= state.steps.length) return showWhatCame();
    state.index = next;
    showStep();
  }

  function showWhatCame() {
    stopTicker();
    replace(phaseBar);
    phase.textContent = '';
    timerBox.hidden = true;
    breath.classList.remove('go');
    count.textContent = ui.what_came_title;
    const field = h('textarea', { class: 'sess-field', placeholder: ui.what_came_placeholder, 'aria-label': state.practice.what_came, maxlength: 5000 });
    replace(body, h('div', {}, state.practice.what_came), field);
    const { practice, length } = state;
    replace(
      buttons,
      btn(ui.save_entry, () => {
        onFinish({ practice, length, text: field.value.trim() });
        close();
      }, 'primary'),
      btn(ui.skip_entry, () => {
        onFinish({ practice, length, text: '' });
        close();
      }),
      length === 'short' ? h('p', { class: 'sess-offer' }, ui.offer_deeper) : null,
    );
    field.focus();
  }

  function close() {
    stopTicker();
    root.hidden = true;
    document.body.classList.remove('no-scroll');
    state = null;
    lastFocus?.focus();
  }

  function requestEnd() {
    if (state && state.index > 0 && !globalThis.confirm(ui.end_confirm)) return;
    close();
  }

  endBtn.addEventListener('click', requestEnd);
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && !root.hidden) requestEnd();
  });

  return {
    /** @param {object} practice  @param {'short'|'deeper'} length */
    start(practice, length) {
      lastFocus = document.activeElement;
      tone.unlock();
      state = { practice, length, steps: practice[length].steps, index: 0, countdown: null };
      safety.textContent = practice.safety || ctx.stage.safety;
      root.hidden = false;
      document.body.classList.add('no-scroll');
      showStep();
    },
  };
}
