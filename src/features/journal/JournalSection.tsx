/** The journal: prompts, a writing box, saved entries (newest first) and a download button. */

import { useId, useState } from 'react';
import { useApp } from '../../app/AppContext';
import { useStage } from '../../pages/StageContext';
import { Section } from '../../components/Section';
import { ToggleButton } from '../../components/ToggleButton';
import { useJournal } from './JournalContext';
import { journalToText, MAX_ENTRY_CHARS } from './journalStore';
import { downloadText } from './download';
import { JournalSaveNote } from '../../account/JournalSaveNote';

export function JournalSection() {
  const { site } = useApp();
  const stage = useStage();
  const ui = site.ui.journal;
  const cfg = stage.page.sections.journal;
  const prompts = stage.journal_prompts;
  const { entries, status, add } = useJournal();
  const [prompt, setPrompt] = useState(prompts[0] ?? '');
  const [text, setText] = useState('');
  const fieldId = useId();

  const save = () => {
    if (add({ prompt, answer: text, source: ui.source_label, stage: stage.n })) setText('');
  };

  return (
    <Section heading={cfg?.heading ?? ''} lead={ui.private}>
      <div className="card">
        <div className="chips" role="group" aria-label={ui.prompts_label}>
          {prompts.map((p) => (
            <ToggleButton key={p} className="chip" pressed={p === prompt} onClick={() => setPrompt(p)}>
              {p}
            </ToggleButton>
          ))}
        </div>
        <label htmlFor={fieldId} className="sr-only">
          {ui.write_label}
        </label>
        <textarea id={fieldId} placeholder={ui.placeholder} maxLength={MAX_ENTRY_CHARS} value={text} onChange={(e) => setText(e.target.value)} />
        <JournalSaveNote />
        <div className="row">
          <button className="primary" type="button" onClick={save} disabled={!text.trim()}>
            {ui.save}
          </button>
          <button className="ghost" type="button" onClick={() => downloadText(ui.export_filename, journalToText(entries, ui.export_title))}>
            {ui.download}
          </button>
          <span className="saved" role="status">
            {status === 'saved' ? ui.saved : status === 'blocked' ? ui.blocked : ''}
          </span>
        </div>
        <div className="entries">
          {entries.length === 0 ? (
            <p className="muted">{ui.empty}</p>
          ) : (
            [...entries].reverse().map((e) => (
              <div className="entry" key={`${e.t}-${e.q}`}>
                <small>
                  {new Date(e.t).toLocaleString()} · {e.from}
                </small>
                <p>
                  <b>{e.q}</b>
                </p>
                <p className="entry-text">{e.a}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </Section>
  );
}
