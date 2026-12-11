import { useMemo, useState } from 'react';
import type { EventType, ExamViewMode, StudentUser, StudyEvent } from '../types/studypulse';
import { exportExamTimetablePdf, formatCountdown } from '../utils/studypulse';
import { MonthGrid } from './MonthGrid';

interface ExamsViewProps {
  user: StudentUser;
  items: StudyEvent[];
  nowMs: number;
  calCursor: Date;
  onAddExam: (type?: EventType, date?: string) => void;
  onEditItem: (item: StudyEvent) => void;
  onDeleteItem: (id: string) => void;
}

export function ExamsView({
  user,
  items,
  nowMs,
  calCursor,
  onAddExam,
  onEditItem,
  onDeleteItem,
}: ExamsViewProps) {
  const [viewMode, setViewMode] = useState<ExamViewMode>('list');

  const exams = useMemo(
    () => items.filter((i) => i.type === 'exam').sort((a, b) => a.date.localeCompare(b.date)),
    [items],
  );

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">Exam Management &amp; Timetable</h2>
          <p className="text-xs text-slate-500">
            Switch between list and calendar formats, print, or export to PDF.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="bg-indigo-50 p-1 rounded-xl flex text-xs font-semibold">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`px-3 py-1 rounded-lg ${
                viewMode === 'list' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600'
              }`}
            >
              List
            </button>
            <button
              type="button"
              onClick={() => setViewMode('cal')}
              className={`px-3 py-1 rounded-lg ${
                viewMode === 'cal' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600'
              }`}
            >
              Calendar
            </button>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-100"
          >
            🖨 Print
          </button>
          <button
            type="button"
            onClick={() => exportExamTimetablePdf(user.name, exams)}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-100"
          >
            ⬇ Export PDF
          </button>
          <button
            type="button"
            onClick={() => onAddExam('exam')}
            className="px-3.5 py-1.5 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-blue-500 to-purple-600"
          >
            + Add Exam
          </button>
        </div>
      </div>

      {viewMode === 'list' ? (
        exams.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {exams.map((exam) => (
              <div
                key={exam.id}
                className="bg-white rounded-2xl p-4 border border-indigo-100 shadow-sm space-y-2"
              >
                <div className="flex justify-between text-xs">
                  <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 font-semibold">
                    {exam.subject}
                  </span>
                  <span className="font-semibold text-slate-500">{exam.priority}</span>
                </div>
                <div className="font-bold text-sm">{exam.title}</div>
                <div className="text-xs text-slate-500">
                  {exam.date} {exam.time || ''} {exam.notes ? `• ${exam.notes}` : ''}
                </div>
                <div className="text-center py-1.5 rounded-xl bg-purple-50 text-purple-700 text-xs font-bold tabular-nums">
                  {formatCountdown(exam, nowMs)}
                </div>
                <div className="flex justify-end gap-2 text-xs pt-1">
                  <button
                    type="button"
                    onClick={() => onEditItem(exam)}
                    className="text-blue-600 font-semibold"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteItem(exam.id)}
                    className="text-rose-600 font-semibold"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-400">No exams scheduled.</p>
        )
      ) : (
        <div className="bg-white rounded-2xl p-3 border border-indigo-100 overflow-x-auto">
          <MonthGrid
            cursor={calCursor}
            events={exams}
            nowMs={nowMs}
            defaultAddType="exam"
            onAddOnDate={onAddExam}
            onEditEvent={onEditItem}
          />
        </div>
      )}
    </section>
  );
}
