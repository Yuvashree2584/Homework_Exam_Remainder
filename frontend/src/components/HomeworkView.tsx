import { useMemo, useState } from 'react';
import type { Priority, StudyEvent } from '../types/studypulse';
import { isOverdue } from '../utils/studypulse';

interface HomeworkViewProps {
  items: StudyEvent[];
  nowMs: number;
  onAddHomework: () => void;
  onToggleComplete: (id: string) => void;
  onEditItem: (item: StudyEvent) => void;
  onDeleteItem: (id: string) => void;
}

type StatusFilter = 'all' | 'pending' | 'overdue' | 'completed';
type SortMode = 'date-asc' | 'date-desc' | 'prio-desc';

const PRIO_RANK: Record<Priority, number> = {
  high: 3,
  medium: 2,
  low: 1,
};

export function HomeworkView({
  items,
  nowMs,
  onAddHomework,
  onToggleComplete,
  onEditItem,
  onDeleteItem,
}: HomeworkViewProps) {
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sortMode, setSortMode] = useState<SortMode>('date-asc');

  const homeworkItems = useMemo(
    () => items.filter((i) => i.type === 'homework'),
    [items],
  );

  const subjects = useMemo(
    () => Array.from(new Set(homeworkItems.map((i) => i.subject))),
    [homeworkItems],
  );

  const activeSubject = subjects.includes(subjectFilter) ? subjectFilter : 'all';

  const filtered = useMemo(() => {
    return homeworkItems
      .filter((i) => {
        if (activeSubject !== 'all' && i.subject !== activeSubject) return false;
        if (statusFilter === 'pending' && i.completed) return false;
        if (statusFilter === 'completed' && !i.completed) return false;
        if (statusFilter === 'overdue' && !isOverdue(i, nowMs)) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortMode === 'date-asc') return a.date.localeCompare(b.date);
        if (sortMode === 'date-desc') return b.date.localeCompare(a.date);
        return PRIO_RANK[b.priority] - PRIO_RANK[a.priority];
      });
  }, [homeworkItems, activeSubject, statusFilter, sortMode, nowMs]);

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">Homework Management</h2>
          <p className="text-xs text-slate-500">
            Filter by subject, sort by due date or priority, and spot overdue work in red.
          </p>
        </div>
        <button
          type="button"
          onClick={onAddHomework}
          className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-blue-500 to-purple-600"
        >
          + Add Homework
        </button>
      </div>

      <div className="bg-white rounded-2xl p-3 border border-indigo-100 flex flex-wrap gap-3 text-xs">
        <select
          value={activeSubject}
          onChange={(e) => setSubjectFilter(e.target.value)}
          className="px-3 py-1.5 rounded-lg border border-indigo-100 bg-slate-50 font-semibold"
        >
          <option value="all">All Subjects</option>
          {subjects.map((sub) => (
            <option key={sub} value={sub}>
              {sub}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
          className="px-3 py-1.5 rounded-lg border border-indigo-100 bg-slate-50 font-semibold"
        >
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="overdue">Overdue</option>
          <option value="completed">Completed</option>
        </select>

        <select
          value={sortMode}
          onChange={(e) => setSortMode(e.target.value as SortMode)}
          className="px-3 py-1.5 rounded-lg border border-indigo-100 bg-slate-50 font-semibold"
        >
          <option value="date-asc">Due Date (Earliest)</option>
          <option value="date-desc">Due Date (Latest)</option>
          <option value="prio-desc">Priority (High → Low)</option>
        </select>
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item) => {
            const overdue = isOverdue(item, nowMs);
            return (
              <div
                key={item.id}
                className={`rounded-2xl p-4 border shadow-sm flex flex-col gap-2 ${
                  overdue ? 'bg-rose-50 border-rose-300' : 'bg-white border-indigo-100'
                } ${item.completed ? 'opacity-70' : ''}`}
              >
                <div className="flex justify-between items-center text-xs">
                  <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 font-semibold">
                    {item.subject}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full font-semibold ${
                      overdue ? 'bg-rose-200 text-rose-800' : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {overdue ? 'OVERDUE' : item.priority}
                  </span>
                </div>
                <div
                  className={`font-bold text-sm ${item.completed ? 'line-through text-slate-400' : ''} ${
                    overdue ? 'text-rose-700' : ''
                  }`}
                >
                  {item.title}
                </div>
                <div className={`text-xs ${overdue ? 'text-rose-600 font-semibold' : 'text-slate-500'}`}>
                  Due: {item.date} {item.time || ''}
                </div>
                <div className="flex justify-between items-center pt-2 mt-auto border-t border-indigo-50 text-xs">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={item.completed}
                      onChange={() => onToggleComplete(item.id)}
                    />{' '}
                    Done
                  </label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => onEditItem(item)}
                      className="text-blue-600 font-semibold"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteItem(item.id)}
                      className="text-rose-600 font-semibold"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="text-xs text-slate-400">No homework found.</p>
      )}
    </section>
  );
}
