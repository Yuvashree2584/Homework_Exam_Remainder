import { useState, type FormEvent } from 'react';
import type { EventType, Priority, StudyEvent } from '../types/studypulse';
import { getToday } from '../utils/studypulse';

export interface EventModalState {
  open: boolean;
  editingItem: StudyEvent | null;
  defaultType: EventType;
  defaultDate: string;
}

interface EventModalProps {
  state: EventModalState;
  onClose: () => void;
  onSave: (payload: Omit<StudyEvent, 'id' | 'completed'>, editingId?: string) => void;
}

function EventModalForm({ state, onClose, onSave }: EventModalProps) {
  const editing = state.editingItem;
  const [type, setType] = useState<EventType>(editing?.type ?? state.defaultType);
  const [subject, setSubject] = useState(editing?.subject ?? '');
  const [priority, setPriority] = useState<Priority>(editing?.priority ?? 'medium');
  const [title, setTitle] = useState(editing?.title ?? '');
  const [date, setDate] = useState(editing?.date ?? (state.defaultDate || getToday()));
  const [time, setTime] = useState(editing?.time ?? '');
  const [notes, setNotes] = useState(editing?.notes ?? '');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSave(
      {
        type,
        subject: subject.trim(),
        priority,
        title: title.trim(),
        date,
        time,
        notes: notes.trim(),
      },
      editing?.id,
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl border border-indigo-100 shadow-xl w-full max-w-md p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-base">
            {editing ? 'Edit Event' : 'Add Event'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-sm">
          <div>
            <label className="block text-xs font-semibold mb-1">Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as EventType)}
              className="w-full px-3 py-2 rounded-xl border border-indigo-100 bg-slate-50"
            >
              <option value="homework">Homework</option>
              <option value="exam">Exam</option>
              <option value="study">Study Session</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Subject</label>
              <input
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Mathematics"
                className="w-full px-3 py-2 rounded-xl border border-indigo-100 bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className="w-full px-3 py-2 rounded-xl border border-indigo-100 bg-slate-50"
              >
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Title</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Chapter 5 Worksheet"
              className="w-full px-3 py-2 rounded-xl border border-indigo-100 bg-slate-50"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Date</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-indigo-100 bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Time</label>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-indigo-100 bg-slate-50"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Notes</label>
            <input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Room 204 / Portal submission"
              className="w-full px-3 py-2 rounded-xl border border-indigo-100 bg-slate-50"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold border border-indigo-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-blue-500 to-purple-600"
            >
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function EventModal({ state, onClose, onSave }: EventModalProps) {
  if (!state.open) return null;
  const formKey = `${state.editingItem?.id ?? 'new'}-${state.defaultType}-${state.defaultDate}`;
  return <EventModalForm key={formKey} state={state} onClose={onClose} onSave={onSave} />;
}
