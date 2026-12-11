import type { AlertItem } from '../types/studypulse';

interface RemindersViewProps {
  remDays: number[];
  onToggleRemDay: (day: number) => void;
  alerts: AlertItem[];
}

const REMINDER_OPTIONS = [1, 2, 5, 7];

export function RemindersView({ remDays, onToggleRemDay, alerts }: RemindersViewProps) {
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-bold">Notifications &amp; Reminders</h2>

      <div className="bg-white rounded-2xl p-4 border border-indigo-100 space-y-3">
        <h3 className="font-bold text-sm">Customize Advance Reminders</h3>
        <div className="flex flex-wrap gap-2 text-xs font-semibold">
          {REMINDER_OPTIONS.map((day) => (
            <label
              key={day}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-50 border border-indigo-100 cursor-pointer"
            >
              <input
                type="checkbox"
                checked={remDays.includes(day)}
                onChange={() => onToggleRemDay(day)}
              />{' '}
              {day} {day === 1 ? 'day' : 'days'} before
            </label>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl p-4 border border-indigo-100">
        <h3 className="font-bold text-sm mb-3">Active Alerts</h3>
        <div className="space-y-2">
          {alerts.length > 0 ? (
            alerts.map(({ item, msg, urgent }) => (
              <div
                key={`${item.id}-${msg}`}
                className={`p-2.5 rounded-xl border text-xs flex justify-between ${
                  urgent
                    ? 'bg-rose-50 border-rose-200 text-rose-700'
                    : 'bg-slate-50 border-indigo-100'
                }`}
              >
                <span>
                  <b>{item.subject}</b>: {item.title} ({item.date})
                </span>
                <span className="font-bold">{msg}</span>
              </div>
            ))
          ) : (
            <p className="text-xs text-slate-400">No active alerts.</p>
          )}
        </div>
      </div>
    </section>
  );
}
