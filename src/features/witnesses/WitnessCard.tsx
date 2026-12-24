/** One witness: portrait, name, dates, a short blurb, gift tags and a "Read more" disclosure. */

import { template } from '../../core/format';
import { safeHref } from '../../core/url';
import type { Witness, WitnessesCopy } from '../../content/types';
import { cardId } from './witnessesStore';
import { Silhouette } from './Silhouette';
import { WitnessDetails } from './WitnessDetails';

interface Props {
  person: Witness;
  cfg: WitnessesCopy;
  open: boolean;
  onToggle: () => void;
}

export function WitnessCard({ person: p, cfg, open, onToggle }: Props) {
  const ui = cfg.ui;
  const id = cardId(p.slug);
  const label = (g: string) => cfg.gift_list.find((x) => x.id === g)?.label ?? g;
  const meta = [p.years, p.place].filter(Boolean).join(' · ') || (p.row === 'living' ? '' : ui.years_unknown);
  const pic = p.portrait;
  return (
    <article className={`wt-card${open ? ' open' : ''}`} id={id} aria-labelledby={`${id}-name`}>
      <div className="wt-face">
        {pic ? (
          <img src={`./art/witnesses/${pic.file}`} alt={pic.alt} width={400} height={500} loading="lazy" decoding="async" />
        ) : (
          <Silhouette />
        )}
      </div>
      <div className="wt-body">
        <h4 id={`${id}-name`}>{p.name}</h4>
        {meta ? <p className="wt-meta">{meta}</p> : null}
        <p className="wt-blurb">{p.blurb}</p>
        <ul className="wt-tags" aria-label={`${ui.gifts}: ${p.name}`}>
          {p.gifts.map((g) => (
            <li key={g}>{label(g)}</li>
          ))}
        </ul>
        <p className="wt-credit">
          {pic ? (
            <>
              {template(ui.portrait_by, { author: pic.author, date: pic.date, licence: pic.licence })}
              {pic.note ? ` · ${pic.note}` : ''} ·{' '}
              <a href={safeHref(pic.source)} target="_blank" rel="noopener noreferrer">
                {ui.source_link}
              </a>
            </>
          ) : p.row === 'living' ? null : (
            ui.no_portrait
          )}
        </p>
        <button className="ghost wt-more" type="button" aria-expanded={open} aria-controls={`${id}-more`} onClick={onToggle}>
          {open ? ui.read_less : ui.read_more}
          <span className="sr-only">: {p.name}</span>
        </button>
      </div>
      <div className="wt-panel" id={`${id}-more`} hidden={!open}>
        {open ? <WitnessDetails person={p} cfg={cfg} /> : null}
      </div>
    </article>
  );
}
