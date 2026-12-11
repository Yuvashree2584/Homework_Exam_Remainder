import { useEffect, useMemo, useState } from 'react';
import {
  createItem,
  deleteItem,
  fetchItems,
  fetchUser,
  switchOrCreateUser,
  toggleItem,
  updateItem,
  updateReminderDays,
} from './api/client';
import { AuthModal } from './components/AuthModal';
import { CalendarView } from './components/CalendarView';
import { DashboardView } from './components/DashboardView';
import { EventModal, type EventModalState } from './components/EventModal';
import { ExamsView } from './components/ExamsView';
import { HomeworkView } from './components/HomeworkView';
import { RemindersView } from './components/RemindersView';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import type { EventStore, EventType, StudentUser, StudyEvent, TabId } from './types/studypulse';
import {
  createDefaultStore,
  DEFAULT_USER,
  getAlerts,
  getToday,
  loadJson,
  saveJson,
  STORAGE_KEYS,
} from './utils/studypulse';

export function App() {
  const [user, setUser] = useState<StudentUser>(() => loadJson(STORAGE_KEYS.USER, DEFAULT_USER));
  const [store, setStore] = useState<EventStore>(() =>
    loadJson(STORAGE_KEYS.STORE, createDefaultStore()),
  );
  const [remDays, setRemDays] = useState<number[]>(() => loadJson(STORAGE_KEYS.REM, [1, 2]));

  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [calCursor, setCalCursor] = useState<Date>(() => new Date());
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [apiError, setApiError] = useState<string | null>(null);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [eventModal, setEventModal] = useState<EventModalState>({
    open: false,
    editingItem: null,
    defaultType: 'homework',
    defaultDate: getToday(),
  });

  // Live 1-second timer for exam countdowns and overdue checks
  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  // Persist state to localStorage
  useEffect(() => {
    saveJson(STORAGE_KEYS.USER, user);
  }, [user]);

  useEffect(() => {
    saveJson(STORAGE_KEYS.STORE, store);
  }, [store]);

  useEffect(() => {
    saveJson(STORAGE_KEYS.REM, remDays);
  }, [remDays]);

  // Sync active user profile, reminder preferences, and items from backend
  useEffect(() => {
    let cancelled = false;

    async function syncFromBackend() {
      try {
        let remoteUser;
        try {
          remoteUser = await fetchUser(user.id);
        } catch {
          remoteUser = await switchOrCreateUser(user.name, user.grade, user.id);
        }

        const remoteItems = await fetchItems(remoteUser.id);
        if (cancelled) return;

        setRemDays(remoteUser.remDays);
        setStore((prev) => ({
          ...prev,
          [remoteUser.id]: remoteItems,
        }));
        setApiError(null);
      } catch (err) {
        if (!cancelled) {
          setApiError(err instanceof Error ? err.message : 'Unable to reach backend server');
        }
      }
    }

    void syncFromBackend();
    return () => {
      cancelled = true;
    };
  }, [user.id, user.name, user.grade]);

  const items = useMemo(() => store[user.id] ?? [], [store, user.id]);
  const exams = useMemo(
    () => items.filter((i) => i.type === 'exam').sort((a, b) => a.date.localeCompare(b.date)),
    [items],
  );
  const alerts = useMemo(() => getAlerts(items, remDays), [items, remDays]);
  const pendingHomeworkCount = useMemo(
    () => items.filter((i) => i.type === 'homework' && !i.completed).length,
    [items],
  );

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return items.filter((i) => (i.title + i.subject).toLowerCase().includes(q));
  }, [items, searchQuery]);

  const openAddModal = (type: EventType = 'homework', date: string = getToday()) => {
    setEventModal({
      open: true,
      editingItem: null,
      defaultType: type,
      defaultDate: date,
    });
  };

  const openEditModal = (item: StudyEvent) => {
    setEventModal({
      open: true,
      editingItem: item,
      defaultType: item.type,
      defaultDate: item.date,
    });
  };

  const closeEventModal = () => {
    setEventModal((prev) => ({ ...prev, open: false, editingItem: null }));
  };

  const handleSaveEvent = async (
    payload: Omit<StudyEvent, 'id' | 'completed'>,
    editingId?: string,
  ) => {
    try {
      if (editingId) {
        const updated = await updateItem(editingId, payload);
        setStore((prev) => ({
          ...prev,
          [user.id]: (prev[user.id] ?? []).map((item) =>
            item.id === editingId ? updated : item,
          ),
        }));
      } else {
        const created = await createItem(user.id, payload);
        setStore((prev) => ({
          ...prev,
          [user.id]: [created, ...(prev[user.id] ?? [])],
        }));
      }
      setApiError(null);
      closeEventModal();
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Failed to save item');
    }
  };

  const handleToggleComplete = async (id: string) => {
    const previousList = store[user.id] ?? [];
    setStore((prev) => ({
      ...prev,
      [user.id]: (prev[user.id] ?? []).map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item,
      ),
    }));

    try {
      const updated = await toggleItem(id);
      setStore((prev) => ({
        ...prev,
        [user.id]: (prev[user.id] ?? []).map((item) => (item.id === id ? updated : item)),
      }));
      setApiError(null);
    } catch (err) {
      setStore((prev) => ({ ...prev, [user.id]: previousList }));
      setApiError(err instanceof Error ? err.message : 'Failed to update item');
    }
  };

  const handleDeleteItem = async (id: string) => {
    const previousList = store[user.id] ?? [];
    setStore((prev) => ({
      ...prev,
      [user.id]: (prev[user.id] ?? []).filter((item) => item.id !== id),
    }));

    try {
      await deleteItem(id);
      setApiError(null);
    } catch (err) {
      setStore((prev) => ({ ...prev, [user.id]: previousList }));
      setApiError(err instanceof Error ? err.message : 'Failed to delete item');
    }
  };

  const handleToggleRemDay = async (day: number) => {
    const previousDays = remDays;
    const nextDays = remDays.includes(day)
      ? remDays.filter((d) => d !== day)
      : [...remDays, day];

    setRemDays(nextDays);
    try {
      const updatedUser = await updateReminderDays(user.id, nextDays);
      setRemDays(updatedUser.remDays);
      setApiError(null);
    } catch (err) {
      setRemDays(previousDays);
      setApiError(err instanceof Error ? err.message : 'Failed to update reminder settings');
    }
  };

  const handleSwitchAccount = async (name: string, grade: string) => {
    try {
      const switched = await switchOrCreateUser(name, grade);
      const remoteItems = await fetchItems(switched.id);
      setUser({ id: switched.id, name: switched.name, grade: switched.grade });
      setRemDays(switched.remDays);
      setStore((prev) => ({ ...prev, [switched.id]: remoteItems }));
      setApiError(null);
      setAuthModalOpen(false);
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Failed to switch account');
    }
  };

  return (
    <>
      <div className="flex min-h-screen no-print">
        <Sidebar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          user={user}
          onOpenAuth={() => setAuthModalOpen(true)}
          badges={{
            hw: pendingHomeworkCount,
            exam: exams.length,
            rem: alerts.length,
          }}
        />

        <div className="flex-1 min-w-0 flex flex-col">
          <Topbar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            hasAlerts={alerts.length > 0}
            onOpenSidebar={() => setSidebarOpen(true)}
            onOpenReminders={() => setActiveTab('reminders')}
            searchResults={searchResults}
            onSelectSearchResult={openEditModal}
          />

          <main className="p-4 md:p-6 max-w-6xl w-full mx-auto space-y-5">
            {apiError && (
              <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">
                <span>Backend sync error: {apiError}</span>
                <button
                  type="button"
                  onClick={() => setApiError(null)}
                  className="text-xs font-semibold underline hover:text-rose-900"
                >
                  Dismiss
                </button>
              </div>
            )}
            {activeTab === 'dashboard' && (
              <DashboardView
                user={user}
                items={items}
                nowMs={nowMs}
                onOpenModal={(type) => openAddModal(type)}
                onSwitchTab={setActiveTab}
                onToggleComplete={handleToggleComplete}
              />
            )}

            {activeTab === 'homework' && (
              <HomeworkView
                items={items}
                nowMs={nowMs}
                onAddHomework={() => openAddModal('homework')}
                onToggleComplete={handleToggleComplete}
                onEditItem={openEditModal}
                onDeleteItem={handleDeleteItem}
              />
            )}

            {activeTab === 'exams' && (
              <ExamsView
                user={user}
                items={items}
                nowMs={nowMs}
                calCursor={calCursor}
                onAddExam={(type = 'exam', date = getToday()) => openAddModal(type, date)}
                onEditItem={openEditModal}
                onDeleteItem={handleDeleteItem}
              />
            )}

            {activeTab === 'calendar' && (
              <CalendarView
                items={items}
                nowMs={nowMs}
                calCursor={calCursor}
                onChangeCursor={setCalCursor}
                onAddOnDate={openAddModal}
                onEditItem={openEditModal}
              />
            )}

            {activeTab === 'reminders' && (
              <RemindersView
                remDays={remDays}
                onToggleRemDay={handleToggleRemDay}
                alerts={alerts}
              />
            )}
          </main>
        </div>
      </div>

      {/* Printable Exam Timetable */}
      <div className="print-only p-6">
        <h1 className="text-xl font-bold mb-2">Exam Timetable — {user.name}</h1>
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr className="bg-indigo-50">
              <th className="border p-2 text-left">Date</th>
              <th className="border p-2 text-left">Time</th>
              <th className="border p-2 text-left">Subject</th>
              <th className="border p-2 text-left">Exam</th>
            </tr>
          </thead>
          <tbody>
            {exams.map((exam) => (
              <tr key={exam.id}>
                <td className="border p-2">{exam.date}</td>
                <td className="border p-2">{exam.time || '—'}</td>
                <td className="border p-2">{exam.subject}</td>
                <td className="border p-2">{exam.title}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <EventModal
        state={eventModal}
        onClose={closeEventModal}
        onSave={handleSaveEvent}
      />

      <AuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onSwitchAccount={handleSwitchAccount}
      />
    </>
  );
}

export default App;
