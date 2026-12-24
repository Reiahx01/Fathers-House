/**
 * The Cloud of Witnesses: search and filter chips, the three rows of cards, and the image credits.
 * "#/witnesses/<slug>" opens that person's card and scrolls to it (see app/router.ts).
 */

import { useEffect, useId, useMemo, useState } from 'react';
import { useStage } from '../../pages/StageContext';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { template } from '../../core/format';
import { witnessFromHash } from '../../app/router';
import type { WitnessRow } from '../../content/types';
import { cardId, filterPeople, isFiltered, NO_FILTER, toggleOpen, type WitnessFilter } from './witnessesStore';
import { WitnessCard } from './WitnessCard';
import { WitnessCredits } from './WitnessCredits';

export function WitnessesSection() {
  const cfg = useStage().page.sections.witnesses;
  const searchId = useId();
  const [filter, setFilter] = useState<WitnessFilter>(NO_FILTER);
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set());
  const [target, setTarget] = useState<string | null>(null);
  const labels = useMemo(() => new Map((cfg?.gift_list ?? []).map((g) => [g.id, g.label])), [cfg]);

  useEffect(() => {
    const read = () => {
      const slug = witnessFromHash(window.location.hash);
      if (!slug || !cfg?.people.some((p) => p.slug === slug)) return;
      setFilter(NO_FILTER);
      setOpen((prev) => new Set(prev).add(slug));
      setTarget(slug);
    };
    read();
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, [cfg]);

  useEffect(() => {
    if (!target) return;
    const el = document.getElementById(cardId(target));
    if (el && typeof el.scrollIntoView === 'function') el.scrollIntoView({ block: 'start' });
    setTarget(null);
  }, [target]);

  if (!cfg) return null;
  const ui = cfg.ui;
  const shown = filterPeople(cfg.people, filter, labels);
  const setRow = (row: WitnessRow | null) => setFilter((f) => ({ ...f, row }));
  const setGift = (gift: string | null) => setFilter((f) => ({ ...f, gift }));

  return (
    <Section heading={cfg.heading} lead={cfg.lead}>
      <div className="wt-tools">
        <label className="wt-search-label" htmlFor={searchId}>
          {ui.search_label}
        </label>
        <input
          id={searchId}
          className="wt-search"
          type="search"
          value={filter.query}
          placeholder={ui.search_placeholder}
          autoComplete="off"
          onChange={(e) => setFilter((f) => ({ ...f, query: e.target.value }))}
        />
        <fieldset className="wt-fs">
          <legend>{ui.rows_label}</legend>
          <div className="chips">
            <ToggleButton className="chip" pressed={filter.row === null} onClick={() => setRow(null)}>
              {ui.all_rows}
            </ToggleButton>
            {cfg.rows.map((r) => (
              <ToggleButton key={r.id} className="chip" pressed={filter.row === r.id} onClick={() => setRow(filter.row === r.id ? null : r.id)}>
                {r.label}
              </ToggleButton>
            ))}
          </div>
        </fieldset>
        <fieldset className="wt-fs">
          <legend>{ui.gifts_label}</legend>
          <div className="chips wt-gifts">
            <ToggleButton className="chip" pressed={filter.gift === null} onClick={() => setGift(null)}>
              {ui.all_gifts}
            </ToggleButton>
            {cfg.gift_list.map((g) => (
              <ToggleButton key={g.id} className="chip" pressed={filter.gift === g.id} onClick={() => setGift(filter.gift === g.id ? null : g.id)}>
                {g.label}
              </ToggleButton>
            ))}
          </div>
        </fieldset>
        <div className="wt-count">
          <p role="status">{template(ui.count, { n: shown.length, total: cfg.people.length })}</p>
          {isFiltered(filter) ? (
            <button className="ghost ghost-sm" type="button" onClick={() => setFilter(NO_FILTER)}>
              {ui.clear}
            </button>
          ) : null}
        </div>
      </div>
      {shown.length === 0 ? <p className="wt-none">{ui.none}</p> : null}
      {cfg.rows.map((r) => {
        const list = shown.filter((p) => p.row === r.id);
        if (list.length === 0) return null;
        return (
          <section key={r.id} className="wt-row" aria-labelledby={`wt-row-${r.id}`}>
            <h3 id={`wt-row-${r.id}`}>{r.label}</h3>
            <p className="lead">{r.lead}</p>
            <ul className="wt-grid">
              {list.map((p) => (
                <li key={p.slug} className={open.has(p.slug) ? 'wide' : undefined}>
                  <WitnessCard person={p} cfg={cfg} open={open.has(p.slug)} onToggle={() => setOpen((prev) => toggleOpen(prev, p.slug))} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      <WitnessCredits cfg={cfg} />
    </Section>
  );
}
