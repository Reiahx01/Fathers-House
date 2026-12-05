/** A small picture of the room from above, highlighting where they're sensed. Decorative: the chips are the control. */

const ZONES: Record<string, [number, number, number]> = { near: [0, 0, 30], front: [0, -62, 26], across: [58, 40, 26] };

interface Props {
  current: string;
  label: string;
  caption: string;
  you: string;
  above: string;
}

export function RoomMap({ current, label, caption, you, above }: Props) {
  return (
    <svg className="roomviz" viewBox="-110 -110 220 220" role="img" aria-label={label}>
      <rect x={-100} y={-100} width={200} height={200} rx={16} className="room-wall" />
      <text x={0} y={-104} textAnchor="middle" className="room-caption">
        {caption}
      </text>
      {current === 'all' ? <rect x={-100} y={-100} width={200} height={200} rx={16} className="room-all" /> : null}
      {current === 'above' ? (
        <>
          <circle r={90} className="room-above" />
          <text x={0} y={-80} textAnchor="middle" className="room-above-label">
            {above}
          </text>
        </>
      ) : null}
      {Object.entries(ZONES).map(([id, [cx, cy, r]]) => (
        <circle key={id} cx={cx} cy={cy} r={r} className={`zone${current === id ? ' on' : ''}`} />
      ))}
      <circle r={7} className="room-you" />
      <text y={22} textAnchor="middle" className="room-you-label">
        {you}
      </text>
    </svg>
  );
}
