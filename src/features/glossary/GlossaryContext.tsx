/**
 * Tap-to-explain terms. <RichText> turns glossary words into buttons; tapping one opens a small,
 * non-modal panel. Escape or tapping elsewhere closes it and returns focus to the word.
 */

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useApp } from '../../app/AppContext';
import type { GlossaryEntry } from '../../content/types';
import { tokenize } from './tokenize';
import { SayButton } from '../../components/SayButton';

interface GlossaryApi {
  entries: readonly GlossaryEntry[];
  open(term: string, trigger: HTMLElement): void;
}

const GlossaryContext = createContext<GlossaryApi | null>(null);

function useGlossary(): GlossaryApi {
  const api = useContext(GlossaryContext);
  if (!api) throw new Error('useGlossary must be used inside <GlossaryProvider>');
  return api;
}

export function GlossaryProvider({ children }: { children: ReactNode }) {
  const { glossary } = useApp();
  const [term, setTerm] = useState<string | null>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const open = useCallback((t: string, el: HTMLElement) => {
    trigger.current = el;
    setTerm(t);
  }, []);
  const close = useCallback(() => {
    setTerm(null);
    trigger.current?.focus();
  }, []);
  const api = useMemo(() => ({ entries: glossary, open }), [glossary, open]);
  const entry = term ? glossary.find((e) => e.term === term) : undefined;
  return (
    <GlossaryContext.Provider value={api}>
      {children}
      {entry ? <GlossaryPanel entry={entry} onClose={close} /> : null}
    </GlossaryContext.Provider>
  );
}

function GlossaryPanel({ entry, onClose }: { entry: GlossaryEntry; onClose: () => void }) {
  const { site } = useApp();
  const ui = site.ui.glossary;
  const panel = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeBtn.current?.focus();
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') onClose();
    };
    const onPointer = (ev: PointerEvent) => {
      const t = ev.target;
      if (t instanceof Node && !panel.current?.contains(t) && !(t instanceof Element && t.closest('.term'))) onClose();
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [entry, onClose]);

  const bridgeLabel = (lens: string): string =>
    lens === 'church' ? ui.bridge_church : lens === 'other_path' ? ui.bridge_other_path : lens;

  return (
    <div className="pop" role="dialog" aria-modal="false" aria-labelledby="pop-title" ref={panel}>
      <button className="pop-close" type="button" aria-label={ui.close} onClick={onClose} ref={closeBtn}>
        ×
      </button>
      <h4 id="pop-title">{entry.term}</h4>
      {entry.say ? <SayButton term={entry.term} say={entry.say} /> : null}
      <p>{entry.plain}</p>
      {Object.entries(entry.bridges ?? {}).map(([lens, line]) => (
        <p className="pop-bridge" key={lens}>
          {bridgeLabel(lens)}: {line}
        </p>
      ))}
      {entry.quote ? (
        <p className="pop-bridge">
          “{entry.quote.text}” · {entry.quote.video_title}
        </p>
      ) : null}
    </div>
  );
}

/** Text with glossary terms turned into buttons that open their explanation. */
export function RichText({ text }: { text: string }) {
  const { entries, open } = useGlossary();
  const segments = useMemo(() => tokenize(text, entries), [text, entries]);
  return (
    <>
      {segments.map((seg, i) =>
        seg.term ? (
          <button
            key={i}
            className="term"
            type="button"
            aria-haspopup="dialog"
            onClick={(ev) => open(seg.term as string, ev.currentTarget)}
          >
            {seg.text}
          </button>
        ) : (
          <span key={i}>{seg.text}</span>
        ),
      )}
    </>
  );
}
