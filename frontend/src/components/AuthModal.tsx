import { useState, type FormEvent } from 'react';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onSwitchAccount: (name: string, grade: string) => void;
}

export function AuthModal({ open, onClose, onSwitchAccount }: AuthModalProps) {
  const [name, setName] = useState('');
  const [grade, setGrade] = useState('');

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSwitchAccount(name.trim(), grade.trim());
    setName('');
    setGrade('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl border border-indigo-100 shadow-xl w-full max-w-sm p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-base">Student Account</h3>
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
            <label className="block text-xs font-semibold mb-1">Student Name</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Jordan Lee"
              className="w-full px-3 py-2 rounded-xl border border-indigo-100 bg-slate-50"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Grade / Major</label>
            <input
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
              placeholder="Grade 12"
              className="w-full px-3 py-2 rounded-xl border border-indigo-100 bg-slate-50"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-blue-500 to-purple-600"
          >
            Create &amp; Switch Student
          </button>
        </form>
      </div>
    </div>
  );
}
