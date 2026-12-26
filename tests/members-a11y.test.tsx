/** Members area: the gate and every page type pass axe, using made-up sample content. */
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
    // The header's lock link (stage "Go further" cards may also say Members, and point deeper).
    const link = screen.getAllByRole('link', { name: /members/i }).find((l) => l.getAttribute('href') === '#/members');
    expect(link).toBeTruthy();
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

describe.each(['', 'pag', 'presence', 'glory', 'anointing', 'tongues', 'temple', 'sample', 'sample/2', 'sample/3', 'faces', 'faces/lion', 'notes/lion', 'family', 'divinity', 'heaven', 'nine', 'energy', 'christhood', 'flight', 'light', 'family/alpha', 'family/nope', 'nope'])('members page "%s"', (path) => {
  it('renders and has no detectable accessibility violations', async () => {
    const { container } = renderUnlocked(path);
    expect(container.querySelector('h1')).not.toBeNull();
    await noViolations(container);
  });
});

describe('put it to work', () => {
  it('opens the four-step session from the presence picker, saves it, and lists it', async () => {
    const { container } = renderUnlocked('presence');
    fireEvent.click(screen.getByRole('button', { name: 'Peace' }));
    const start = screen.getByRole('button', { name: 'Place peace in my presence' });
    expect(start).toBeTruthy();
    fireEvent.click(start);
    const dialog = container.ownerDocument.querySelector('dialog.m-work') as HTMLElement;
    expect(dialog.hasAttribute('open')).toBe(true);
    const intent = within(dialog).getByRole('textbox') as HTMLTextAreaElement;
    expect(intent.value).toMatch(/peace/);
    for (let i = 0; i < 3; i++) fireEvent.click(within(dialog).getByRole('button', { name: 'Next' }));
    await noViolations(dialog);
    fireEvent.click(within(dialog).getByRole('button', { name: 'Save and finish' }));
    expect(dialog.hasAttribute('open')).toBe(false);
    expect(container.querySelectorAll('.m-worklog li').length).toBe(1);
  });
});

describe('wing pages', () => {
  it('shows a directory a few entries at a time and a long table ten rows at a time', () => {
    const { container, unmount } = renderUnlocked('sample/2');
    expect(container.querySelectorAll('.m-dir-list details').length).toBe(6);
    unmount();
    const t = renderUnlocked('sample/3');
    expect(t.container.querySelectorAll('.m-paged tbody tr').length).toBe(10);
    fireEvent.change(t.container.querySelector('.m-paged input[type=search]')!, { target: { value: 'Row 13' } });
    expect(t.container.querySelectorAll('.m-paged tbody tr').length).toBe(1);
  });
});

describe('audio-only pronunciation', () => {
  it('speaks the respelling with the browser voice, no video player', () => {
    const spoken: string[] = [];
    const g = globalThis as unknown as Record<string, unknown>;
    g.SpeechSynthesisUtterance = class {
      rate = 1;
      lang = '';
      onend = null;
      onerror = null;
      text: string;
      constructor(text: string) {
        this.text = text;
      }
    };
    const calls: string[] = [];
    g.speechSynthesis = {
      speaking: false,
      getVoices: () => [{ lang: 'en-US', name: 'Test', localService: true }],
      cancel() {
        calls.push('cancel');
      },
      speak(u: { text: string }) {
        calls.push('speak');
        spoken.push(u.text);
      },
    };
    try {
      const { container } = renderUnlocked('sample/2');
      const btn = screen.getByRole('button', { name: 'Hear how Entry 0 is pronounced' });
      fireEvent.click(btn);
      expect(spoken).toEqual(['en-tree']);
      // Nothing may cancel the speech after it starts (re-rendering to "Stop" used to cut it off).
      expect(calls.slice(calls.indexOf('speak'))).toEqual(['speak']);
      expect(btn.getAttribute('aria-pressed')).toBe('true');
      expect(container.querySelector('iframe')).toBeNull();
    } finally {
      delete g.speechSynthesis;
      delete g.SpeechSynthesisUtterance;
    }
  });
});

describe('accessing heaven', () => {
  it('climbs the ram way, saves what came, and lists it', async () => {
    const { container } = renderUnlocked('heaven');
    fireEvent.click(screen.getByRole('button', { name: /Ram/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Begin' }));
    fireEvent.click(screen.getByRole('button', { name: 'rise' }));
    fireEvent.click(screen.getByRole('button', { name: 'done_climbing' }));
    fireEvent.change(screen.getByLabelText('What came'), { target: { value: 'A golden light.' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(container.querySelector('.hv-log-text')?.textContent).toBe('A golden light.');
    await noViolations(container);
  });
});

describe('nine parts', () => {
  it('opens a part, runs the awareness practice, saves it, and flips a Norse card', async () => {
    const { container } = renderUnlocked('nine');
    fireEvent.click(screen.getByRole('button', { name: /^KA,/ }));
    expect(container.querySelector('.np-detail h3')?.textContent).toMatch(/KA/);
    fireEvent.click(within(screen.getByRole('group', { name: 'Pick' })).getByRole('button', { name: /BA/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Begin' }));
    fireEvent.click(screen.getByRole('button', { name: 'Next ›' }));
    fireEvent.click(screen.getByRole('button', { name: 'Done' }));
    fireEvent.change(screen.getByLabelText('What did you notice?'), { target: { value: 'Lighter.' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(container.querySelector('.hv-log-text')?.textContent).toBe('Lighter.');
    fireEvent.click(screen.getByRole('button', { name: /Hamr/ }));
    expect(container.querySelector('.np-card.flipped')).not.toBeNull();
    await noViolations(container);
  });
});

describe('energies page', () => {
  it('switches to the soul scene, shows each chakra and fills as you tick', async () => {
    renderUnlocked('energy');
    fireEvent.click(screen.getByRole('button', { name: /Astral/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Crown' }));
    expect(screen.getByText('Communion.')).toBeTruthy();
    expect(screen.getByText('Planet: Jupiter.')).toBeTruthy();
    fireEvent.click(screen.getByLabelText('Pull.'));
    expect(screen.getByText('1 of 1 today')).toBeTruthy();
  });
});

describe('christhood page', () => {
  it('meets court members, walks steps and scores the quiz', () => {
    renderUnlocked('christhood');
    fireEvent.click(screen.getByRole('button', { name: 'Yeshua' }));
    expect(screen.getByText('Craft.')).toBeTruthy();
    expect(screen.getByText('1 of 2')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Anu' }));
    expect(screen.getByText('All met')).toBeTruthy();
    fireEvent.click(screen.getAllByRole('button', { name: 'Walk it' })[0]!);
    expect(screen.getByText('1 of 2 walked')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Right' }));
    expect(screen.getByText('1 right of 1')).toBeTruthy();
  });
});

describe('flight storybook', () => {
  it('turns pages, balances the scale and opens the wings', async () => {
    const { container } = renderUnlocked('flight');
    expect(screen.getByText('Page 1 of 15')).toBeTruthy();
    for (let i = 0; i < 5; i++) fireEvent.click(screen.getByRole('button', { name: 'Turn →' }));
    expect(screen.getByText('Page 6 of 15')).toBeTruthy();
    expect(screen.getByText('Up heavy')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Add low' }));
    fireEvent.click(screen.getByRole('button', { name: 'Add low' }));
    expect(screen.getByText('Level now')).toBeTruthy();
    await noViolations(container);
    fireEvent.click(screen.getByRole('button', { name: 'Turn →' }));
    fireEvent.click(screen.getByRole('button', { name: 'Open W1' }));
    expect(screen.getByText('1 of 6')).toBeTruthy();
    await noViolations(container);
  });
});

describe('light storybook', () => {
  it('turns pages, walks through the Aten steps, lights a neter and saves my words', async () => {
    const { container } = renderUnlocked('light');
    expect(screen.getByText('Page 1 of 18')).toBeTruthy();
    const turn = () => fireEvent.click(screen.getByRole('button', { name: 'Turn →' }));
    for (let i = 0; i < 8; i++) turn();
    expect(screen.getByText('Page 9 of 18')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    expect(screen.getByText('Step 1')).toBeTruthy();
    for (let i = 0; i < 3; i++) fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText('Step 4')).toBeTruthy();
    await noViolations(container);
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText('Done')).toBeTruthy();
    for (let i = 0; i < 4; i++) turn();
    expect(screen.getByText('Page 13 of 18')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Light T1' }));
    expect(screen.getByText('Tile quote 1.', { exact: false })).toBeTruthy();
    await noViolations(container);
    for (let i = 0; i < 4; i++) turn();
    expect(screen.getByText('Page 17 of 18')).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Label'), { target: { value: 'Sam is light.' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(screen.getByText('Saved')).toBeTruthy();
    await noViolations(container);
  });
});

describe('tongues storybook (modal)', () => {
  it('opens from the Tongues page button, turns pages, saves the journal, and closes back to the button', async () => {
    const proto = HTMLDialogElement.prototype as Partial<HTMLDialogElement>;
    if (!proto.showModal) proto.showModal = function (this: HTMLDialogElement) { this.setAttribute('open', ''); };
    if (!proto.close) proto.close = function (this: HTMLDialogElement) { this.removeAttribute('open'); };
    const { container } = renderUnlocked('tongues');
    const opener = screen.getByRole('button', { name: /Open the sample book/ });
    fireEvent.click(opener);
    const dialog = container.ownerDocument.querySelector('dialog.tb-modal') as HTMLElement;
    expect(dialog).not.toBeNull();
    expect(dialog.hasAttribute('open')).toBe(true);
    expect(within(dialog).getByText('Page 1 of 14')).toBeTruthy();
    await noViolations(dialog);
    for (let i = 0; i < 11; i++) fireEvent.click(within(dialog).getByRole('button', { name: 'Turn →' }));
    expect(within(dialog).getByText('Page 12 of 14')).toBeTruthy();
    fireEvent.change(within(dialog).getByLabelText('Label'), { target: { value: 'A picture of a door.' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Save' }));
    expect(within(dialog).getByText('Saved')).toBeTruthy();
    await noViolations(dialog);
    fireEvent.click(within(dialog).getByRole('button', { name: 'Close the book' }));
    await new Promise((r) => setTimeout(r, 450));
    expect(container.ownerDocument.querySelector('dialog.tb-modal')).toBeNull();
    expect(container.ownerDocument.activeElement).toBe(opener);
  });
  it('opens straight away from the deep link', () => {
    const { container } = renderUnlocked('tongues/book');
    expect(container.ownerDocument.querySelector('dialog.tb-modal')).not.toBeNull();
  });
});
