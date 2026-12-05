/** The practice session as a pure state machine (no React, no DOM): unit tested. */

import type { Practice, PracticeLength, Step } from '../../content/types';

export type View = 'step' | 'timeUp' | 'whatCame';

export interface SessionState {
  practice: Practice;
  length: PracticeLength;
  index: number;
  view: View;
  confirmingEnd: boolean;
}

export type SessionAction =
  | { type: 'start'; practice: Practice; length: PracticeLength }
  | { type: 'next' }
  | { type: 'back' }
  | { type: 'timeUp' }
  | { type: 'askEnd' }
  | { type: 'cancelEnd' }
  | { type: 'close' };

export function stepsOf(s: SessionState): Step[] {
  return s.practice[s.length].steps;
}

export function currentStep(s: SessionState): Step | undefined {
  return stepsOf(s)[s.index];
}

/** Ending after the first step asks "End now?" first, so nobody loses their place by accident. */
export function needsEndConfirm(s: SessionState): boolean {
  return s.index > 0 || s.view !== 'step';
}

export function sessionReducer(s: SessionState | null, a: SessionAction): SessionState | null {
  if (a.type === 'start') return { practice: a.practice, length: a.length, index: 0, view: 'step', confirmingEnd: false };
  if (a.type === 'close' || s === null) return null;
  switch (a.type) {
    case 'next': {
      if (s.view === 'whatCame') return s;
      if (s.index + 1 >= stepsOf(s).length) return { ...s, view: 'whatCame', confirmingEnd: false };
      return { ...s, index: s.index + 1, view: 'step', confirmingEnd: false };
    }
    case 'back':
      return s.index > 0 && s.view !== 'whatCame' ? { ...s, index: s.index - 1, view: 'step', confirmingEnd: false } : s;
    case 'timeUp':
      return s.view === 'step' ? { ...s, view: 'timeUp' } : s;
    case 'askEnd':
      return { ...s, confirmingEnd: true };
    case 'cancelEnd':
      return { ...s, confirmingEnd: false };
  }
}
