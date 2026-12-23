/**
 * Picture book, the lampstand in the inner court: seven lamps, each in the book's own colour
 * key (red Spirit of the Lord → violet Fear of the Lord; not his teaching). Tap a lamp, or its
 * name, to light it and meet that Spirit. Lit lamps stay lit on this device (`drawn:lamps`).
 */

import { useState } from 'react';
import { template } from '../../../core/format';
import { useStoredState } from '../../../hooks/useStoredState';
import { QuoteBlock } from '../../../components/QuoteBlock';
import { ToggleButton } from '../../../components/ToggleButton';
import { CRAYON, CREAM, Drawing, GOLD, INK, NIGHT, SOFT, Tap } from '../art';
import { flamePath, LAMPS_KEY, lightLamp, litCount, parseLamps, SPIRIT_COLOURS } from '../drawnStore';
import { label, PageFrame, type PageProps } from '../PageFrame';

const XS = [220, 280, 340, 400, 460, 520, 580];
const UNLIT = '#4a4f74';

export function LampstandPage({ page }: PageProps) {
  const spirits = page.spirits ?? [];
  const [lamps, setLamps] = useStoredState(LAMPS_KEY, parseLamps);
  const [cur, setCur] = useState<number | null>(null);
  const light = (k: number) => {
    setCur(k);
    if (!lamps[k]) setLamps(lightLamp(lamps, k));
  };
  const n = litCount(lamps);
  const s = cur === null ? undefined : spirits[cur];
  const colour = cur === null ? GOLD : SPIRIT_COLOURS[cur] ?? GOLD;
  const art = (
    <Drawing label={page.label} interactive>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill={NIGHT} />
        <path d="M0 440 H800 V480 H0Z" fill="#3a3260" />
        <g fill="none" stroke={GOLD} strokeWidth="12" strokeLinecap="round">
          <path d="M400 240 V430" />
          <path d="M340 240 A60 60 0 0 0 460 240" />
          <path d="M280 240 A120 120 0 0 0 520 240" />
          <path d="M220 240 A180 180 0 0 0 580 240" />
        </g>
        <path d="M350 440 Q400 410 450 440Z" fill={GOLD} />
        {XS.map((x) => (
          <g key={x}>
            <path d={`M${x - 16} 232 Q${x} 252 ${x + 16} 232Z`} fill={GOLD} />
            <path d={`M${x} 232 V222`} stroke={INK} strokeWidth="3" />
          </g>
        ))}
        <g transform="translate(110 380)">
          <path d="M-8 34 L-11 58 M8 34 L11 58" stroke={CREAM} strokeWidth="5" strokeLinecap="round" />
          <path d="M-12 12 Q0 6 12 12 L15 38 Q0 42 -15 38Z" fill="#e8823a" />
          <circle cx="2" cy="-4" r="12" fill="#c98d62" />
          <path d="M-10 -8 Q-6 -20 4 -18 Q14 -16 13 -6 Q6 -14 -2 -12Z" fill={INK} />
        </g>
      </g>
      {XS.map((x, k) => {
        const on = lamps[k] === true;
        const c = SPIRIT_COLOURS[k] ?? GOLD;
        return (
          <g key={x}>
            <circle className="dr-fade" cx={x} cy="196" r="30" fill={c} filter={SOFT} style={{ opacity: on ? 0.55 : 0 }} />
            <Tap label={template(label(page, 'lamp'), { name: spirits[k]?.name ?? '' })} onTap={() => light(k)}>
              <path className={on ? 'dr-flame is-lit' : 'dr-flame'} d={flamePath(x, 222, 1)} fill={on ? c : UNLIT} stroke={c} strokeWidth={on ? 0 : 2} filter={CRAYON} />
            </Tap>
          </g>
        );
      })}
    </Drawing>
  );
  return (
    <PageFrame page={page} art={art}>
      <div className="dr-chips" role="group" aria-label={label(page, 'pick')}>
        {spirits.map((sp, k) => (
          <ToggleButton
            key={sp.name}
            pressed={cur === k}
            className={lamps[k] ? 'dr-chip is-lit' : 'dr-chip'}
            style={{ borderColor: SPIRIT_COLOURS[k] }}
            onClick={() => light(k)}
          >
            <span className="dr-dot" aria-hidden="true" style={{ background: lamps[k] ? SPIRIT_COLOURS[k] : 'transparent', borderColor: SPIRIT_COLOURS[k] }} />
            {sp.name}
          </ToggleButton>
        ))}
      </div>
      <div className="dr-spirit" aria-live="polite">
        {s ? (
          <>
            <h3 style={{ borderLeftColor: colour }}>
              {(cur ?? 0) + 1}. {s.name}
            </h3>
            <QuoteBlock quote={s.quote} size="sm" />
            {s.note ? <p className="small">{s.note}</p> : null}
          </>
        ) : (
          <p className="small">{label(page, 'idle')}</p>
        )}
        <p className="small">{n === spirits.length && n > 0 ? label(page, 'all') : template(label(page, 'count'), { n })}</p>
      </div>
    </PageFrame>
  );
}
