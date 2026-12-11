import type { EventType, StudyEvent } from '../types/studypulse';
import { getToday, isOverdue, isoDate } from '../utils/studypulse';

interface MonthGridProps {
  cursor: Date;
  events: StudyEvent[];
  nowMs: number;
  defaultAddType?: EventType;
  onAddOnDate: (type: EventType, date: string) => void;
  onEditEvent: (item: StudyEvent) => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function MonthGrid({
  cursor,
  events,
  nowMs,
  defaultAddType = 'homework',
  onAddOnDate,
  onEditEvent,
}: MonthGridProps) {
  const y = cursor.getFullYear();
  const m = cursor.getMonth();
  const first = new Date(y, m, 1);
  const start = new Date(y, m, 1 - first.getDay());
  const today = getToday();

  const cells = Array.from({ length: 42 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const ds = isoDate(d);
    const dayEvents = events.filter((x) => x.date === ds);
    return { d, ds, dayEvents };
  });

  return (
    <div className="grid grid-cols-7 gap-1.5 min-w-[640px]">
      {WEEKDAYS.map((day) => (
        <div key={day} className="text-center text-xs font-bold text-slate-400 py-1">
          {day}
        </div>
      ))}
      {cells.map(({ d, ds, dayEvents }) => (
        <div
          key={ds}
          onClick={() => onAddOnDate(defaultAddType, ds)}
          className={`min-h-[78px] p-1.5 rounded-xl border cursor-pointer ${
            ds === today ? 'bg-blue-50 border-blue-400' : 'bg-slate-50/70 border-indigo-100'
          } ${d.getMonth() !== m ? 'opacity-40' : ''}`}
        >
          <div className="text-xs font-bold mb-1">{d.getDate()}</div>
          {dayEvents.slice(0, 2).map((ev) => {
            const overdue = isOverdue(ev, nowMs);
            const chipClass = overdue
              ? 'bg-rose-100 text-rose-700'
              : ev.type === 'exam'
                ? 'bg-purple-100 text-purple-700'
                : ev.type === 'study'
                  ? 'bg-cyan-100 text-cyan-700'
                  : 'bg-blue-100 text-blue-700';

            return (
              <div
                key={ev.id}
                onClick={(e) => {
                  e.stopPropagation();
                  onEditEvent(ev);
                }}
                className={`text-[11px] px-1.5 py-0.5 rounded truncate mb-0.5 font-semibold ${chipClass}`}
              >
                {ev.title}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
