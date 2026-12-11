import type { StudyEvent } from '../types/studypulse';

interface TopbarProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  hasAlerts: boolean;
  onOpenSidebar: () => void;
  onOpenReminders: () => void;
  searchResults: StudyEvent[];
  onSelectSearchResult: (item: StudyEvent) => void;
}

export function Topbar({
  searchQuery,
  onSearchChange,
  hasAlerts,
  onOpenSidebar,
  onOpenReminders,
  searchResults,
  onSelectSearchResult,
}: TopbarProps) {
  return (
    <>
      <header className="sticky top-0 z-20 bg-white/85 backdrop-blur border-b border-indigo-100 px-4 md:px-6 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 flex-1 max-w-xl">
          <button
            type="button"
            onClick={onOpenSidebar}
            className="md:hidden p-2 rounded-lg border border-indigo-100 text-slate-700"
            aria-label="Open menu"
          >
            ☰
          </button>
          <div className="flex-1 flex items-center gap-2 bg-slate-50 border border-indigo-100 rounded-xl px-3 py-1.5">
            <span className="text-slate-400 text-sm">🔍</span>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search homework, exams, or subjects..."
              className="w-full bg-transparent text-sm outline-none text-slate-800"
            />
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenReminders}
          className="relative p-2 rounded-xl border border-indigo-100 bg-white hover:bg-indigo-50"
          aria-label="Notifications"
        >
          <span>🔔</span>
          {hasAlerts && (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500" />
          )}
        </button>
      </header>

      {searchQuery.trim() !== '' && (
        <div className="mx-4 md:mx-6 mt-4 p-4 bg-white rounded-2xl border border-indigo-100 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-sm">Search Results</h3>
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="text-xs text-blue-600 font-semibold"
            >
              Close
            </button>
          </div>
          {searchResults.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {searchResults.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectSearchResult(item)}
                  className="text-left p-3 rounded-xl border border-indigo-100 bg-slate-50 hover:bg-indigo-50/50 text-xs transition-colors"
                >
                  <div className="font-bold">{item.title}</div>
                  <div className="text-slate-500">
                    {item.subject} • {item.date}
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400">No matches.</p>
          )}
        </div>
      )}
    </>
  );
}
