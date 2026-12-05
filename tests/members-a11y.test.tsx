/** Members area: the gate and every page type pass axe, using made-up sample content. */
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { App } from '../src/app/App';
import { AppProvider } from '../src/app/AppContext';
import { loadShared } from '../src/content/load';
import { createStore } from '../src/core/storage';
import { GlossaryProvider } from '../src/features/glossary/GlossaryContext';
import { JournalProvider } from '../src/features/journal/JournalContext';
import { MembersProvider } from '../src/members/MembersContext';
import MembersArea from '../src/members/MembersArea';
import { sampleVault } from './fixtures/members-sample';

afterEach(() => {
  cleanup();
  window.location.hash = '';
});

async function noViolations(container: HTMLElement) {
  const results = await axe.run(container, { rules: { 'color-contrast': { enabled: false }, 'target-size': { enabled: false } } });
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
}

describe('members gate', () => {
  it('is reachable from the main site and has a labelled password field', async () => {
    window.location.hash = '#/stage-1';
    render(<App />);
    await screen.findByRole('heading', { level: 1 });
    const link = screen.getByRole('link', { name: /members/i });
    expect(link.getAttribute('href')).toBe('#/members');
    cleanup();
    window.location.hash = '#/members';
    const { container } = render(<App />);
    expect(await screen.findByLabelText(/password/i)).toBeTruthy();
    await noViolations(container);
  });
});

function renderUnlocked(path: string) {
  const value = { ...loadShared(), store: createStore(null) };
  return render(
    <AppProvider value={value}>
      <GlossaryProvider>
        <JournalProvider>
          <MembersProvider initial={sampleVault}>
            <main>
              <MembersArea path={path} focusOnShow={false} />
            </main>
          </MembersProvider>
        </JournalProvider>
      </GlossaryProvider>
    </AppProvider>,
  );
}

describe.each(['', 'pag', 'presence', 'glory', 'anointing', 'faces', 'faces/lion', 'notes/lion', 'nope'])('members page "%s"', (path) => {
  it('renders and has no detectable accessibility violations', async () => {
    const { container } = renderUnlocked(path);
    expect(container.querySelector('h1')).not.toBeNull();
    await noViolations(container);
  });
});
