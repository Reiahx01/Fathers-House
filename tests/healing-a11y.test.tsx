/** Healing area: the gate and every room pass axe, using made-up sample content. */
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import axe from 'axe-core';
import { App } from '../src/app/App';
import { AppProvider } from '../src/app/AppContext';
import { loadShared } from '../src/content/load';
import { createStore } from '../src/core/storage';
import { GlossaryProvider } from '../src/features/glossary/GlossaryContext';
import { JournalProvider } from '../src/features/journal/JournalContext';
import { MembersProvider } from '../src/members/MembersContext';
import { HealingProvider } from '../src/healing/HealingContext';
import HealingArea from '../src/healing/HealingArea';
import { sampleHealing } from './fixtures/healing-sample';

afterEach(() => {
  cleanup();
  window.location.hash = '';
});

async function noViolations(container: HTMLElement) {
  const results = await axe.run(container, { rules: { 'color-contrast': { enabled: false }, 'target-size': { enabled: false } } });
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
}

describe('healing gate', () => {
  it('has its own button and its own labelled password field', async () => {
    window.location.hash = '#/stage-1';
    render(<App />);
    await screen.findByRole('heading', { level: 1 });
    expect(screen.getAllByRole('link', { name: /healing/i }).some((l) => l.getAttribute('href') === '#/healing')).toBe(true);
    cleanup();
    window.location.hash = '#/healing';
    const { container } = render(<App />);
    expect(await screen.findByLabelText(/healing password/i)).toBeTruthy();
    await noViolations(container);
  });
});

function renderUnlocked(path: string) {
  const value = { ...loadShared(), store: createStore(null) };
  return render(
    <AppProvider value={value}>
      <GlossaryProvider>
        <JournalProvider>
          <MembersProvider>
            <HealingProvider initial={sampleHealing}>
              <main>
                <HealingArea path={path} focusOnShow={false} />
              </main>
            </HealingProvider>
          </MembersProvider>
        </JournalProvider>
      </GlossaryProvider>
    </AppProvider>,
  );
}

describe.each(['', 'foundations', 'how-to-heal', 'exercises', 'body', 'practice', 'nope'])('healing page "%s"', (path) => {
  it('renders and has no detectable accessibility violations', async () => {
    const { container } = renderUnlocked(path);
    expect(container.querySelector('h1')).not.toBeNull();
    await noViolations(container);
  });
});

describe('healing interactions', () => {
  it('walks the oppression path to the end', () => {
    renderUnlocked('how-to-heal');
    fireEvent.click(screen.getByRole('button', { name: 'Oppression' }));
    for (let i = 0; i < 3; i++) fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('button', { name: 'Start over' })).toBeTruthy();
  });
  it('logs a healing with before and after scores', () => {
    const { container } = renderUnlocked('practice');
    fireEvent.change(screen.getByLabelText('Who or what'), { target: { value: 'Sam' } });
    fireEvent.change(screen.getByLabelText('Before'), { target: { value: '8' } });
    fireEvent.change(screen.getByLabelText('After'), { target: { value: '2' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add to my log' }));
    const items = container.querySelectorAll('.h-log li');
    expect(items.length).toBe(1);
    expect(within(items[0] as HTMLElement).getByText('8 → 2')).toBeTruthy();
  });
  it('plays a case: a wrong pick can be retried, then the score', () => {
    renderUnlocked('how-to-heal');
    expect(screen.queryByRole('button', { name: /Unplayable/ })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Wrong pick' }));
    expect(screen.getByText('Not quite.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Right pick' }));
    fireEvent.click(screen.getByRole('button', { name: 'See how I did' }));
    expect(screen.getByText('0 of 1 right on the first try.')).toBeTruthy();
  });
  it('clears the room one out at a time', () => {
    renderUnlocked('how-to-heal');
    fireEvent.click(screen.getByRole('button', { name: 'Clear: An out.' }));
    expect(screen.getByText('Room clear.')).toBeTruthy();
  });
  it('filters exercises by world and plays a session', () => {
    renderUnlocked('exercises');
    fireEvent.click(screen.getByRole('button', { name: 'Soul' }));
    expect(screen.queryByRole('button', { name: /Warm-up/ })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Add Mindless to my session' }));
    fireEvent.click(screen.getByRole('button', { name: /Play my session/ }));
    expect(screen.getByText(/My session: 1 of 1/)).toBeTruthy();
  });
  it('sorts power and authority, then scores', () => {
    renderUnlocked('foundations');
    fireEvent.click(within(screen.getByRole('group', { name: 'Power or authority: A badge' })).getByRole('button', { name: /Authority/ }));
    fireEvent.click(within(screen.getByRole('group', { name: 'Power or authority: A strongman' })).getByRole('button', { name: /Authority/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Check my piles' }));
    expect(screen.getByText('1 of 2 in the right pile.')).toBeTruthy();
  });
  it('turns a foundation card and counts it', () => {
    renderUnlocked('foundations');
    fireEvent.click(screen.getByRole('button', { name: /First/ }));
    expect(screen.getByText('1 of 2 cards turned.')).toBeTruthy();
  });
  it('tallies water and opens the blessing early', () => {
    renderUnlocked('body');
    fireEvent.click(screen.getByRole('button', { name: 'One glass more' }));
    expect(screen.getByText('1 glasses')).toBeTruthy();
    cleanup();
    renderUnlocked('practice');
    fireEvent.click(screen.getByRole('button', { name: 'Open it now anyway' }));
    expect(screen.getByText('A blessing.')).toBeTruthy();
  });
  it('ticks an exercise for today and counts it toward the daily culture', () => {
    renderUnlocked('exercises');
    const ticks = screen.getAllByLabelText('I did this today') as HTMLInputElement[];
    fireEvent.click(ticks[0]!);
    expect(ticks[0]!.checked).toBe(true);
  });
});
