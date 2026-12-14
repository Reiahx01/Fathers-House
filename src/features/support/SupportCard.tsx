/** Home page: Nelson's message with a GoFundMe link, share and hide. Hidden per device; a new campaign id shows again. */

import { useState } from 'react';
import { useStage } from '../../pages/StageContext';
import { useStoredState } from '../../hooks/useStoredState';
import { safeHref } from '../../core/url';
import { template } from '../../core/format';

const isTrue = (raw: unknown): boolean => raw === true;

export function SupportCard() {
  const stage = useStage();
  const cfg = stage.page.sections.support;
  const [hidden, setHidden] = useStoredState(`support:hide:${cfg?.id ?? 'none'}`, isTrue);
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState('');
  if (!cfg) return null;
  const href = safeHref(cfg.url);
  if (!href) return null;

  if (hidden) {
    return (
      <p className="support-show">
        <button className="ghost-sm" type="button" onClick={() => setHidden(false)}>
          {cfg.show}
        </button>
      </p>
    );
  }

  const shown = open ? cfg.message : cfg.message.slice(0, cfg.preview);
  const share = async () => {
    const nav = window.navigator;
    try {
      if (typeof nav.share === 'function') {
        await nav.share({ title: cfg.share_title, text: cfg.share_text, url: href });
        return;
      }
      await nav.clipboard.writeText(href);
      setStatus(cfg.copied);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      setStatus(template(cfg.copy_failed, { url: href }));
    }
  };

  return (
    <aside className="card support" aria-labelledby="support-heading">
      <div className="support-top">
        <p className="kicker">{cfg.kicker}</p>
        <button className="ghost-sm" type="button" aria-label={cfg.dismiss_label} onClick={() => setHidden(true)}>
          {cfg.dismiss}
        </button>
      </div>
      <h2 id="support-heading">{cfg.heading}</h2>
      <blockquote className="support-msg" id="support-message">
        {shown.map((p) => (
          <p key={p}>{p}</p>
        ))}
        <footer className="cite">— {cfg.from}</footer>
      </blockquote>
      {cfg.message.length > cfg.preview ? (
        <button className="ghost-sm" type="button" aria-expanded={open} aria-controls="support-message" onClick={() => setOpen(!open)}>
          {open ? cfg.less : cfg.more}
        </button>
      ) : null}
      <div className="support-tags">
        <p className="small">{cfg.regions_label}</p>
        <ul className="chips">
          {cfg.regions.map((r) => (
            <li key={r} className="chip support-chip">
              {r}
            </li>
          ))}
        </ul>
        <p className="small">{cfg.aims_label}</p>
        <ul className="chips">
          {cfg.aims.map((a) => (
            <li key={a} className="chip support-chip">
              {a}
            </li>
          ))}
        </ul>
        <p className="support-next">{cfg.next}</p>
      </div>
      <div className="row">
        <a className="primary support-donate" href={href} target="_blank" rel="noopener noreferrer">
          {cfg.donate}
        </a>
        <button className="ghost" type="button" onClick={() => void share()}>
          {cfg.share}
        </button>
      </div>
      <p className="small" aria-live="polite">
        {status || cfg.donate_note}
      </p>
    </aside>
  );
}
