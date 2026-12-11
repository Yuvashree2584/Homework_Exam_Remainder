import type { EventType, StudentUser, StudyEvent, TabId } from '../types/studypulse';
import { formatCountdown, getToday, isOverdue } from '../utils/studypulse';

interface DashboardViewProps {
  user: StudentUser;
  items: StudyEvent[];
  nowMs: number;
  onOpenModal: (type: EventType) => void;
  onSwitchTab: (tab: TabId) => void;
  onToggleComplete: (id: string) => void;
}

export function DashboardView({
  user,
  items,
  nowMs,
  onOpenModal,
  onSwitchTab,
  onToggleComplete,
}: DashboardViewProps) {
  const today = getToday();
  const homework = items.filter((i) => i.type === 'homework');
  const exams = items
    .filter((i) => i.type === 'exam')
    .sort((a, b) => a.date.localeCompare(b.date));

  const pendingCount = homework.filter((i) => !i.completed).length;
  const completedCount = items.filter((i) => i.completed).length;
  const nextExam = exams[0];

  const todayTasks = items.filter(
    (i) => i.date === today && (i.type === 'homework' || i.type === 'study'),
  );
  const doneToday = todayTasks.filter((i) => i.completed).length;
  const progressPct = todayTasks.length ? Math.round((doneToday / todayTasks.length) * 100) : 0;

  const todayLabel = new Date(nowMs).toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <section className="space-y-5">
      <div className="rounded-2xl p-5 bg-gradient-to-r from-white via-blue-50 to-purple-50 border border-indigo-100 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-block text-xs font-semibold px-3 py-1 rounded-full bg-purple-100 text-purple-700 mb-2">
            {todayLabel}
          </span>
          <h1 className="text-2xl font-bold text-slate-900">
            Welcome back, {user.name.split(' ')[0]}!
          </h1>
          <p className="text-sm text-slate-500">
            Stay on top of your deadlines, exams, and daily study goals.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onOpenModal('homework')}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-blue-500 to-purple-600 shadow-sm hover:opacity-95"
          >
            + Add Homework
          </button>
          <button
            type="button"
            onClick={() => onOpenModal('exam')}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-purple-100 text-purple-700 hover:bg-purple-200"
          >
            + Add Exam
          </button>
          <button
            type="button"
            onClick={() => onOpenModal('study')}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-blue-100 text-blue-700 hover:bg-blue-200"
          >
            + Study Session
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-4 border border-indigo-100 shadow-sm flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-lg">
            ⏳
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500">Pending Assignments</div>
            <div className="text-2xl font-bold">{pendingCount}</div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-indigo-100 shadow-sm flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-lg">
            ✅
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500">Completed Tasks</div>
            <div className="text-2xl font-bold">{completedCount}</div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-indigo-100 shadow-sm flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center text-lg">
            📝
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500">Upcoming Exams</div>
            <div className="text-2xl font-bold">{exams.length}</div>
          </div>
        </div>

        <div className="rounded-2xl p-4 bg-gradient-to-br from-blue-500 to-purple-600 text-white shadow-sm">
          <div className="text-xs font-semibold text-blue-100">Next Exam Countdown</div>
          <div className="text-sm font-bold truncate mt-0.5">
            {nextExam ? `${nextExam.subject}: ${nextExam.title}` : 'No upcoming exams'}
          </div>
          <div className="text-lg font-bold tabular-nums mt-0.5">
            {nextExam ? formatCountdown(nextExam, nowMs) : '—'}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-5 border border-indigo-100 shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h2 className="font-bold text-base">Daily Study Progress</h2>
            <p className="text-xs text-slate-500">
              {todayTasks.length
                ? `${doneToday} of ${todayTasks.length} tasks/study sessions completed today`
                : 'No tasks scheduled today'}
            </p>
          </div>
          <span className="text-lg font-bold text-blue-600">{progressPct}%</span>
        </div>
        <div className="h-3 bg-indigo-50 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blue-500 to-purple-600 rounded-full transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl p-4 border border-indigo-100 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-sm">Today's Homework &amp; Study</h3>
            <button
              type="button"
              onClick={() => onSwitchTab('homework')}
              className="text-xs font-semibold text-blue-600"
            >
              View All
            </button>
          </div>
          <div className="space-y-2">
            {todayTasks.length > 0 ? (
              todayTasks.map((task) => {
                const overdue = isOverdue(task, nowMs);
                return (
                  <div
                    key={task.id}
                    className={`flex items-center justify-between p-2.5 rounded-xl border ${
                      overdue ? 'bg-rose-50 border-rose-200' : 'bg-slate-50 border-indigo-100'
                    }`}
                  >
                    <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={task.completed}
                        onChange={() => onToggleComplete(task.id)}
                      />
                      <span className={task.completed ? 'line-through text-slate-400' : ''}>
                        {task.title}
                      </span>
                    </label>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
                      {task.subject}
                    </span>
                  </div>
                );
              })
            ) : (
              <p className="text-xs text-slate-400">Nothing scheduled today.</p>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-indigo-100 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-sm">Upcoming Exams</h3>
            <button
              type="button"
              onClick={() => onSwitchTab('exams')}
              className="text-xs font-semibold text-purple-600"
            >
              Timetable
            </button>
          </div>
          <div className="space-y-2">
            {exams.length > 0 ? (
              exams.slice(0, 3).map((exam) => (
                <div
                  key={exam.id}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-indigo-100"
                >
                  <div>
                    <div className="text-xs font-bold">
                      {exam.subject} — {exam.title}
                    </div>
                    <div className="text-[11px] text-slate-500">{exam.date}</div>
                  </div>
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 font-semibold tabular-nums">
                    {formatCountdown(exam, nowMs)}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400">No upcoming exams.</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
