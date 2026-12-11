import { useState } from 'react';
import type { CalendarMode, EventType, StudyEvent } from '../types/studypulse';
import { isoDate } from '../utils/studypulse';
import { MonthGrid } from './MonthGrid';

interface CalendarViewProps {
  items: StudyEvent[];
  nowMs: number;
  calCursor: Date;
  onChangeCursor: (d: Date) => void;
  onAddOnDate: (type: EventType, date: string) => void;
  onEditItem: (item: StudyEvent) => void;
}

export function CalendarView({
  items,
  nowMs,
  calCursor,
  onChangeCursor,
  onAddOnDate,
  onEditItem,
}: CalendarViewProps) {
  const [mode, setMode] = useState<CalendarMode>('month');

  const move = (dir: number) => {
    const next = new Date(calCursor);
    if (mode === 'month') next.setMonth(next.getMonth() + dir);
    else if (mode === 'week') next.setDate(next.getDate() + dir * 7);
    else next.setDate(next.getDate() + dir);
    onChangeCursor(next);
  };

  const title = (() => {
    if (mode === 'month') {
      return calCursor.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
    }
    if (mode === 'week') {
      const start = new Date(calCursor);
      start.setDate(start.getDate() - start.getDay());
      return `Week of ${isoDate(start)}`;
    }
    return isoDate(calCursor);
  })();

  const weekDays = (() => {
    const start = new Date(calCursor);
    start.setDate(start.getDate() - start.getDay());
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return { dateObj: d, ds: isoDate(d) };
    });
  })();

  const dayDs = isoDate(calCursor);
  const dayEvents = items.filter((x) => x.date === dayDs);

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">Study Calendar</h2>
          <p className="text-xs text-slate-500">
            Click any date to add homework, an exam, or a study session.
          </p>
        </div>
        <div className="bg-indigo-50 p-1 rounded-xl flex text-xs font-semibold">
          {(['month', 'week', 'day'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`px-3 py-1 rounded-lg capitalize ${
                mode === m ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl p-3 border border-indigo-100 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => move(-1)}
            className="px-2.5 py-1 rounded-lg border border-indigo-100 hover:bg-slate-50"
          >
            ‹
          </button>
          <span className="font-bold text-sm min-w-[140px] text-center">{title}</span>
          <button
            type="button"
            onClick={() => move(1)}
            className="px-2.5 py-1 rounded-lg border border-indigo-100 hover:bg-slate-50"
          >
            ›
          </button>
          <button
            type="button"
            onClick={() => onChangeCursor(new Date())}
            className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 text-xs font-semibold"
          >
            Today
          </button>
        </div>
        <div className="flex flex-wrap gap-3 text-xs text-slate-600">
          <span className="flex items-center gap-1">
            <i className="w-2.5 h-2.5 rounded-full bg-blue-500 inline-block" />
            Homework
          </span>
          <span className="flex items-center gap-1">
            <i className="w-2.5 h-2.5 rounded-full bg-purple-500 inline-block" />
            Exam
          </span>
          <span className="flex items-center gap-1">
            <i className="w-2.5 h-2.5 rounded-full bg-cyan-600 inline-block" />
            Study
          </span>
          <span className="flex items-center gap-1">
            <i className="w-2.5 h-2.5 rounded-full bg-rose-600 inline-block" />
            Overdue
          </span>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-3 border border-indigo-100 overflow-x-auto">
        {mode === 'month' && (
          <MonthGrid
            cursor={calCursor}
            events={items}
            nowMs={nowMs}
            defaultAddType="homework"
            onAddOnDate={onAddOnDate}
            onEditEvent={onEditItem}
          />
        )}

        {mode === 'week' && (
          <div className="grid grid-cols-7 gap-2 min-w-[640px]">
            {weekDays.map(({ dateObj, ds }) => {
              const evs = items.filter((x) => x.date === ds);
              return (
                <div
                  key={ds}
                  onClick={() => onAddOnDate('homework', ds)}
                  className="min-h-[120px] p-2 rounded-xl border bg-slate-50 border-indigo-100 cursor-pointer"
                >
                  <div className="text-xs font-bold mb-1">
                    {dateObj.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric' })}
                  </div>
                  {evs.map((ev) => (
                    <div
                      key={ev.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        onEditItem(ev);
                      }}
                      className="text-[11px] px-1.5 py-0.5 rounded mb-1 font-semibold bg-blue-100 text-blue-700 truncate"
                    >
                      {ev.title}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        )}

        {mode === 'day' && (
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => onAddOnDate('homework', dayDs)}
              className="px-3 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-semibold"
            >
              + Add on {dayDs}
            </button>
            {dayEvents.length > 0 ? (
              dayEvents.map((ev) => (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => onEditItem(ev)}
                  className="w-full text-left p-2.5 rounded-xl bg-slate-50 border border-indigo-100 text-xs font-semibold block hover:bg-indigo-50/40"
                >
                  {ev.subject}: {ev.title}
                </button>
              ))
            ) : (
              <p className="text-xs text-slate-400">No events.</p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
