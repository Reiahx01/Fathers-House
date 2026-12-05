/**
 * Accessibility: render every stage with the real app and run axe-core on it, then check the
 * keyboard path through a practice session. (Colour contrast and target size need real layout, which jsdom
 * doesn't have; they're checked by hand against assets/css/tokens.css.)
 */
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { App } from '../src/app/App';
import { PAGE_SLUGS } from '../src/content/load';
import { hrefFor } from '../src/app/router';

beforeAll(() => {
  // jsdom has <dialog> but not always its methods.
  if (typeof HTMLDialogElement === 'undefined') throw new Error('jsdom has no HTMLDialogElement');
  const proto = HTMLDialogElement.prototype as Partial<HTMLDialogElement>;
  if (!proto.showModal) proto.showModal = function (this: HTMLDialogElement) { this.setAttribute('open', ''); };
  if (!proto.close) proto.close = function (this: HTMLDialogElement) { this.removeAttribute('open'); };
});

afterEach(() => {
  cleanup();
  window.location.hash = '';
});

async function renderStage(slug: string) {
  window.location.hash = hrefFor(slug);
  const view = render(<App />);
  await screen.findByRole('heading', { level: 1 });
  return view;
}

describe.each(PAGE_SLUGS)('%s', (slug) => {
  it('has no detectable accessibility violations', async () => {
    const { container } = await renderStage(slug);
    // iframes: false: the YouTube embed is a third-party frame jsdom can't enter.
    const results = await axe.run(container, { iframes: false, rules: { 'color-contrast': { enabled: false }, 'target-size': { enabled: false } } });
    const summary = results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
    expect(summary).toEqual([]);
  });

  it('marks the current stage in the path menu', async () => {
    await renderStage(slug);
    const nav = screen.getByRole('navigation');
    expect(within(nav).getByText((_, el) => el?.getAttribute('aria-current') === 'page')).toBeTruthy();
  });
});

describe('practice session (keyboard)', () => {
  it('opens as a dialog, moves focus inside, and Escape on the first step closes it', async () => {
    const user = userEvent.setup();
    await renderStage('stage-0');
    const begin = screen.getAllByRole('button', { name: /begin/i })[0];
    if (!begin) throw new Error('no Begin button');
    await user.click(begin);
    const dialog = await screen.findByRole('dialog', { name: /practice session/i });
    expect(dialog.contains(document.activeElement)).toBe(true);
    await user.keyboard('{Escape}');
    expect(dialog.hasAttribute('open')).toBe(false);
    expect(document.activeElement).toBe(begin);
  });

  it('asks before ending after the first step', async () => {
    const user = userEvent.setup();
    await renderStage('stage-0');
    const begin = screen.getAllByRole('button', { name: /begin/i })[0];
    if (!begin) throw new Error('no Begin button');
    await user.click(begin);
    const dialog = await screen.findByRole('dialog', { name: /practice session/i });
    const forward = within(dialog).queryByRole('button', { name: /^next$|skip timer/i });
    if (!forward) return; // single-step practice: nothing to confirm
    await user.click(forward);
    await user.keyboard('{Escape}');
    expect(within(dialog).getByRole('group', { name: /end now/i })).toBeTruthy();
    await user.click(within(dialog).getByRole('button', { name: /keep going/i }));
    expect(dialog.hasAttribute('open')).toBe(true);
  });
});

describe('glossary', () => {
  it('opens a term, then Escape closes it and returns focus', async () => {
    const user = userEvent.setup();
    await renderStage('stage-1');
    const term = document.querySelector<HTMLButtonElement>('button.term');
    if (!term) return;
    await user.click(term);
    expect(document.querySelector('.pop[role="dialog"]')).not.toBeNull();
    await user.keyboard('{Escape}');
    expect(document.activeElement).toBe(term);
  });
});

describe('stage 0 intro video', () => {
  it('shows the "You\u2019re Trying Too Hard" video open by default', async () => {
    const { container } = await renderStage('stage-0');
    const frame = container.querySelector('.guide iframe');
    expect(frame?.getAttribute('src')).toContain('oQgeLYROdKo');
  });
});
