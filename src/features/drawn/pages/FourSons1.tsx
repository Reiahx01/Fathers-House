/**
 * Picture book, the four sons (1–2): Imsety, the garden of your own heart (weeds become
 * flowers, then fruit), and Hapi, love turning outward (go to each neighbour under a cloud,
 * the cloud blows away, and you stand together in a circle).
 */

import { useState, type CSSProperties } from 'react';
import { template } from '../../../core/format';
import { CRAYON, Drawing, GOLD, Kid, Tap } from '../art';
import { useLater } from '../motion';
import { label, PageFrame, Status, type PageProps } from '../PageFrame';

const WEEDS: [number, number, string][] = [[330, 360, '#e0393e'], [400, 400, '#f28a2e'], [470, 360, '#9b5bd1']];

export function ImsetyPage({ page }: PageProps) {
  const names = page.items ?? [];
  const [tended, setTended] = useState<boolean[]>(() => WEEDS.map(() => false));
  const n = tended.filter(Boolean).length;
  const all = n === WEEDS.length;
  const line = all ? label(page, 'done') : template(label(page, n === 0 ? 'first' : 'left'), { n: WEEDS.length - n });
  const art = (
    <Drawing label={page.label} interactive>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#e7efd9" />
        <circle cx="110" cy="90" r="40" fill={GOLD} />
        <path d="M0 360 Q400 330 800 360 L800 480 L0 480Z" fill="#8b6a45" />
        <path d="M400 460 C300 410 230 360 260 320 C285 290 340 300 400 340 C460 300 515 290 540 320 C570 360 500 410 400 460Z" fill="#6b4a2f" />
        <path d="M640 370 L650 180" stroke="#6b4a2f" strokeWidth="22" strokeLinecap="round" />
        <circle cx="610" cy="160" r="70" fill="#4cb35a" />
        <circle cx="690" cy="140" r="62" fill="#3f9a4c" />
        <circle cx="650" cy="210" r="56" fill="#4cb35a" />
        <g transform="translate(150 300) scale(1.1)">
          <Kid shirt="#4cb35a" />
        </g>
      </g>
      <g className="dr-fade" filter={CRAYON} style={{ opacity: all ? 1 : 0, transitionDelay: '900ms' }}>
        <circle cx="600" cy="150" r="11" fill="#e0393e" />
        <circle cx="660" cy="120" r="11" fill="#e0393e" />
        <circle cx="700" cy="170" r="11" fill="#f28a2e" />
        <circle cx="640" cy="200" r="11" fill="#e0393e" />
        <circle cx="580" cy="200" r="11" fill="#f28a2e" />
      </g>
      <g filter={CRAYON}>
        {WEEDS.map(([x, y, c], k) => {
          const name = names[k] ?? '';
          const done = tended[k] === true;
          return (
            <Tap key={x} label={template(label(page, 'weed'), { name })} onTap={() => setTended((t) => t.map((v, i) => v || i === k))}>
              <path className="dr-fade" d={`M${x} ${y} l-14 -40 l10 8 l4 -30 l6 26 l10 -20 l-2 30 l12 -10 l-14 36Z`} fill="#5f594f" style={{ opacity: done ? 0 : 1 }} />
              <g className="dr-fade" style={{ opacity: done ? 1 : 0 }}>
                <path d={`M${x} ${y} V${y - 46}`} stroke="#4cb35a" strokeWidth="5" />
                {[0, 1, 2, 3, 4].map((i) => {
                  const a = (i * Math.PI * 2) / 5;
                  return <circle key={i} cx={(x + Math.cos(a) * 12).toFixed(1)} cy={(y - 52 + Math.sin(a) * 12).toFixed(1)} r="9" fill={c} />;
                })}
                <circle cx={x} cy={y - 52} r="7" fill={GOLD} />
              </g>
              <text className="dr-hand" x={x} y={y + 22} textAnchor="middle" fontSize="17" fill="#fbf6ec">
                {name}
              </text>
            </Tap>
          );
        })}
      </g>
    </Drawing>
  );
  return (
    <PageFrame page={page} art={art}>
      <Status>{line}</Status>
    </PageFrame>
  );
}

/** Neighbours: where they stand, shirt, skin, and where they stand in the circle. */
const FRIENDS: [number, number, string, string, number, number][] = [
  [140, 310, '#c4584f', '#8a5a3c', 300, 320],
  [640, 300, '#4cb35a', '#e2b48c', 500, 320],
  [260, 250, '#9b5bd1', '#5e3b26', 400, 260],
];

export function HapiPage({ page }: PageProps) {
  const [kid, setKid] = useState<[number, number]>([400, 300]);
  const [gone, setGone] = useState<boolean[]>(() => FRIENDS.map(() => false));
  const [breeze, setBreeze] = useState(false);
  const [busy, setBusy] = useState(false);
  const [circle, setCircle] = useState(false);
  const later = useLater();
  const joined = gone.filter(Boolean).length;
  const go = (k: number) => {
    const f = FRIENDS[k];
    if (!f || gone[k] || busy) return;
    setBusy(true);
    setKid([f[0] + (f[0] < 400 ? 60 : -60), f[1]]);
    later(1200, () => {
      setBreeze(true);
      setGone((g) => g.map((v, i) => v || i === k));
      later(900, () => {
        setBreeze(false);
        setBusy(false);
        if (joined + 1 === FRIENDS.length) {
          setCircle(true);
          setKid([400, 350]);
        }
      });
    });
  };
  const line = circle ? label(page, 'done') : template(label(page, joined === 0 ? 'first' : 'left'), { n: FRIENDS.length - joined });
  const art = (
    <Drawing label={page.label} interactive>
      <g filter={CRAYON}>
        <rect width="800" height="480" fill="#d6e6f4" />
        <path d="M60 80 q40 -20 80 0 t80 0 M480 60 q40 -20 80 0 t80 0 M300 130 q30 -14 60 0" stroke="#fbf6ec" strokeWidth="8" fill="none" strokeLinecap="round" />
        <path d="M0 380 Q400 330 800 380 L800 480 L0 480Z" fill="#7fae6a" />
      </g>
      <g className="dr-walk-mid" filter={CRAYON} style={{ transform: `translate(${kid[0]}px, ${kid[1]}px)` }}>
        <Kid arms="out" shirt="#3d7fd6" />
      </g>
      {FRIENDS.map(([x, y, shirt, skin, cx, cy], k) => {
        const happy = gone[k] === true;
        const move: CSSProperties = { transform: circle ? `translate(${cx - x}px, ${cy - y}px)` : 'none' };
        return (
          <Tap key={x} label={template(label(page, 'go'), { i: k + 1 })} onTap={() => go(k)}>
            <g className="dr-walk-mid" style={move}>
              <g filter={CRAYON} transform={`translate(${x} ${y}) scale(.8)`}>
                <Kid shirt={shirt} skin={skin} face={happy ? 'smile' : 'sad'} />
              </g>
            </g>
            <g className="dr-blow" filter={CRAYON} style={{ transform: happy ? 'translate(260px, -120px)' : 'none', opacity: happy ? 0 : 1 }}>
              <path d={`M${x - 34} ${y - 40} q0 -22 22 -20 q8 -18 26 -8 q20 -6 22 14 q14 4 8 16Z`} fill="#8c8c8c" />
              <path d={`M${x - 20} ${y - 26} l-4 10 M${x} ${y - 26} l-4 10 M${x + 20} ${y - 26} l-4 10`} stroke="#6a8fc2" strokeWidth="3" />
            </g>
          </Tap>
        );
      })}
      <g className="dr-fade" stroke="#3d7fd6" strokeWidth="5" fill="none" strokeLinecap="round" style={{ opacity: breeze ? 1 : 0 }}>
        <path d="M80 180 q60 -30 120 0 t120 0" />
        <path d="M480 200 q60 -30 120 0 t120 0" />
      </g>
    </Drawing>
  );
  return (
    <PageFrame page={page} art={art}>
      <Status>{line}</Status>
    </PageFrame>
  );
}
