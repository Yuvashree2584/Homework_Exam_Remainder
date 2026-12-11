import type { StudentUser, TabId } from '../types/studypulse';

interface SidebarProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  isOpen: boolean;
  onClose: () => void;
  user: StudentUser;
  onOpenAuth: () => void;
  badges: {
    hw: number;
    exam: number;
    rem: number;
  };
}

interface NavItem {
  id: TabId;
  icon: string;
  label: string;
  badge?: number;
  badgeColor?: string;
}

export function Sidebar({
  activeTab,
  onSelectTab,
  isOpen,
  onClose,
  user,
  onOpenAuth,
  badges,
}: SidebarProps) {
  const navItems: NavItem[] = [
    { id: 'dashboard', icon: '🏠', label: 'Dashboard' },
    { id: 'homework', icon: '✅', label: 'Homework', badge: badges.hw, badgeColor: 'bg-blue-500' },
    { id: 'exams', icon: '📝', label: 'Exams', badge: badges.exam, badgeColor: 'bg-purple-500' },
    { id: 'calendar', icon: '📅', label: 'Calendar' },
    { id: 'reminders', icon: '🔔', label: 'Reminders', badge: badges.rem, badgeColor: 'bg-rose-500' },
  ];

  return (
    <>
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-white/95 backdrop-blur border-r border-indigo-100 flex flex-col p-4 transform md:translate-x-0 md:static transition-transform duration-200 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between pb-6 px-1">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 text-white flex items-center justify-center shadow-sm">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
              </svg>
            </div>
            <span className="font-bold text-lg bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              StudyPulse
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="md:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
            aria-label="Close menu"
          >
            ✕
          </button>
        </div>

        <nav className="flex-1 space-y-1 text-sm font-semibold">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectTab(item.id);
                  onClose();
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-colors ${
                  active
                    ? 'bg-gradient-to-r from-blue-50 to-purple-50 text-blue-700'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <span className="flex items-center gap-3">
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span className={`text-xs px-2 py-0.5 rounded-full text-white ${item.badgeColor}`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="pt-4 border-t border-indigo-100 space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-white font-bold flex items-center justify-center text-sm shrink-0">
              {(user.name[0] || 'S').toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold truncate">{user.name}</div>
              <div className="text-xs text-slate-500 truncate">{user.grade || 'Student'}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenAuth}
            className="w-full py-1.5 px-3 text-xs font-semibold rounded-lg border border-indigo-200 text-indigo-700 hover:bg-indigo-50"
          >
            Switch / Register Account
          </button>
        </div>
      </aside>

      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/30 z-30 md:hidden"
        />
      )}
    </>
  );
}
