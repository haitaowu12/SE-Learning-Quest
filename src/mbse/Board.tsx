import { useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { ids, parts, inputs, outputs, compatible, connect, channels } from './model.ts';
import type { Design, Part } from './model.ts';
const positions: Record<Part, number[]> = {
  eye: [16, 24],
  filter: [50, 24],
  helm: [84, 24],
  claw: [84, 76],
  log: [50, 76],
};
const marks: Record<Part, string> = {
  eye: 'M2 12Q12 -2 22 12Q12 26 2 12ZM16 12A4 4 0 1 1 8 12A4 4 0 1 1 16 12',
  filter: 'M12 2V8M12 16V22M2 12H8M16 12H22M20 12A8 8 0 1 1 4 12A8 8 0 1 1 20 12',
  helm: 'M4 20L11 3 20 20 12 16Z',
  claw: 'M5 5L10 10 8 17 12 21M19 5L14 10 16 17 12 21M12 2V10',
  log: 'M3 3H17L21 7V21H3ZM7 3V10H16V3M7 21V14H17V21',
};
type Pin = 'send' | 'receive';
const side = (part: Part, pin: Pin) =>
  pin === 'send'
    ? part === 'helm'
      ? 'bottom'
      : part === 'claw'
        ? 'left'
        : 'right'
    : part === 'claw'
      ? 'top'
      : part === 'log'
        ? 'right'
        : 'left';
const place = (p: Part, k: Pin) => {
  const [x, y] = positions[p],
    where = side(p, k);
  return [
    x + (where === 'left' ? -12 : where === 'right' ? 12 : 0),
    y + (where === 'top' ? -16 : where === 'bottom' ? 16 : 0),
  ];
};
function cable(from: Part, to: Part) {
  const [x, y] = place(from, 'send'),
    [endX, endY] = place(to, 'receive');
  return from === 'filter' && to === 'log' ? `M${x} ${y}H67V${endY}H${endX}` : `M${x} ${y}L${endX} ${endY}`;
}
export function Board({
  d,
  edit,
  select,
  active,
  source,
  pick,
  note,
  locked,
  inspectOnly,
}: {
  d: Design;
  edit: (d: Design) => void;
  select: (p: Part) => void;
  active?: Part;
  source: Part | null;
  pick: (p: Part | null) => void;
  note: (s: string) => void;
  locked: boolean;
  inspectOnly: boolean;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const drag = useRef<{ from: Part; startX: number; startY: number } | null>(null);
  const [cursor, line] = useState<number[] | null>(null);
  const completed = useRef(false);
  function send(from: Part) {
    pick(source === from ? null : from);
    note(
      source === from ? '' : parts[from].name + ' sends ' + outputs[from] + '. Select a highlighted input.',
    );
  }
  function receive(to: Part, from = source) {
    if (!from) {
      const edge = d.wires.find((w) => w.to === to);
      note(
        edge
          ? 'Receiving ' +
              outputs[edge.from] +
              ' from ' +
              parts[edge.from].name +
              '. Select an output to replace it.'
          : 'Choose an output first, then this input.',
      );
      return;
    }
    if (!compatible(from, to)) {
      note(outputs[from] + ' cannot feed ' + inputs[to] + '. Choose a matching input.');
      return;
    }
    pick(null);
    const next = connect(d, from, to);
    if (next === d) note('That path is already connected.');
    else edit(next);
  }
  function begin(e: PointerEvent<HTMLButtonElement>, from: Part) {
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { from, startX: e.clientX, startY: e.clientY };
    completed.current = false;
  }
  function move(e: PointerEvent) {
    if (!drag.current || !frame.current) return;
    if (Math.hypot(e.clientX - drag.current.startX, e.clientY - drag.current.startY) < 6) return;
    const r = frame.current.getBoundingClientRect();
    line([((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100]);
  }
  function release(e: PointerEvent) {
    if (!drag.current) return;
    const from = drag.current.from;
    if (cursor) {
      const port = document
        .elementFromPoint(e.clientX, e.clientY)
        ?.closest<HTMLElement>('[data-receive],[data-block]');
      const to = (port?.dataset.receive ?? port?.dataset.block) as Part | undefined;
      completed.current = true;
      if (to && ids.includes(to)) receive(to, from);
      else {
        pick(from);
        note('Choose a highlighted input to finish the cable.');
      }
    }
    drag.current = null;
    line(null);
  }
  return (
    <div
      className="ds-wiring"
      ref={frame}
      onPointerMove={move}
      onPointerUp={release}
      onPointerCancel={() => {
        line(null);
        drag.current = null;
      }}
    >
      <svg viewBox="0 0 100 100" aria-hidden="true" preserveAspectRatio="none">
        {d.wires.map((w) => (
          <path
            key={w.to}
            d={cable(w.from, w.to)}
            stroke={w.from === 'eye' && !channels(d) ? '#ff8a70' : w.from === active ? '#ffce70' : '#61e5d2'}
            strokeWidth="3"
            fill="none"
            vectorEffect="non-scaling-stroke"
          />
        ))}
        {cursor && drag.current && (
          <path
            d={`M${place(drag.current.from, 'send').join(' ')} L${cursor.join(' ')}`}
            fill="none"
            stroke="#ffbb54"
            strokeDasharray="4 3"
            strokeWidth="3"
            vectorEffect="non-scaling-stroke"
          />
        )}
      </svg>
      {ids.map((id) => {
        const [left, top] = positions[id],
          part = parts[id],
          old = d.wires.some((w) => w.to === id);
        const link = source ?? drag.current?.from;
        return (
          <div
            className="ds-block"
            key={id}
            style={{ left: left + '%', top: top + '%' }}
            data-block={id}
            data-active={active === id}
            data-free={id !== 'eye' && !old}
          >
            <button
              className="ds-part"
              aria-label={'Inspect ' + part.name}
              disabled={locked && !inspectOnly}
              onClick={() => (link && compatible(link, id) ? receive(id, link) : select(id))}
            >
              <svg
                aria-hidden="true"
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
              >
                <path d={marks[id]} />
              </svg>
              <b>{part.name}</b>
              <span>{part.options[d.parts[id]]}</span>
            </button>
            {id !== 'eye' && (
              <button
                data-receive={id}
                className={'ds-pin ds-in ' + side(id, 'receive')}
                aria-label={part.name + ' input · ' + inputs[id]}
                data-lit={!!link && compatible(link, id)}
                title={inputs[id] + ' input'}
                onClick={() => receive(id)}
                disabled={locked}
              />
            )}
            {id !== 'log' && (
              <button
                className={'ds-pin ds-out ' + side(id, 'send')}
                aria-label={part.name + ' output · ' + outputs[id]}
                title={outputs[id] + ' output'}
                aria-pressed={source === id}
                onPointerDown={(e) => begin(e, id)}
                onClick={(e) => {
                  if (completed.current && e.detail > 0) {
                    completed.current = false;
                    return;
                  }
                  send(id);
                }}
                disabled={locked}
              />
            )}
          </div>
        );
      })}
      <div className="ds-key">
        <span>● Output</span>
        <span>○ Input</span>
        <b>{d.wires.length} / 4 links</b>
      </div>
    </div>
  );
}
