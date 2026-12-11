import type { AlertItem, EventStore, StudentUser, StudyEvent } from '../types/studypulse';

export const isoDate = (d: Date): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const addDays = (n: number): string => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return isoDate(d);
};

export const getToday = (): string => isoDate(new Date());

export const STORAGE_KEYS = {
  USER: 'studypulse_user_v1',
  STORE: 'studypulse_store_v1',
  REM: 'studypulse_rem_v1',
} as const;

export const DEFAULT_USER: StudentUser = {
  id: 'alex',
  name: 'Alex Rivera',
  grade: 'CS • Year 2',
};

export const createDefaultStore = (): EventStore => {
  const today = getToday();
  return {
    alex: [
      {
        id: '1',
        type: 'homework',
        subject: 'Calculus II',
        title: 'Integration Worksheet',
        date: addDays(-1),
        time: '23:59',
        priority: 'high',
        completed: false,
        notes: 'Submit PDF',
      },
      {
        id: '2',
        type: 'homework',
        subject: 'Data Structures',
        title: 'Binary Search Tree Lab',
        date: today,
        time: '18:00',
        priority: 'high',
        completed: false,
        notes: 'Include unit tests',
      },
      {
        id: '3',
        type: 'homework',
        subject: 'History',
        title: 'Read Chapter 7',
        date: today,
        time: '20:00',
        priority: 'low',
        completed: true,
        notes: '',
      },
      {
        id: '4',
        type: 'study',
        subject: 'Physics',
        title: 'Electromagnetism Practice',
        date: today,
        time: '16:30',
        priority: 'medium',
        completed: false,
        notes: 'Library',
      },
      {
        id: '5',
        type: 'exam',
        subject: 'Data Structures',
        title: 'Midterm Exam',
        date: addDays(2),
        time: '09:30',
        priority: 'high',
        completed: false,
        notes: 'Hall B',
      },
      {
        id: '6',
        type: 'exam',
        subject: 'Calculus II',
        title: 'Series Quiz',
        date: addDays(5),
        time: '11:00',
        priority: 'medium',
        completed: false,
        notes: 'Room 204',
      },
    ],
  };
};

export function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : structuredClone(fallback);
  } catch {
    return structuredClone(fallback);
  }
}

export function saveJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or sandbox restrictions
  }
}

export function isOverdue(item: StudyEvent, nowMs: number = Date.now()): boolean {
  if (item.completed || item.type === 'study') return false;
  return new Date(`${item.date}T${item.time || '23:59'}:00`).getTime() < nowMs;
}

export function formatCountdown(item: StudyEvent, nowMs: number = Date.now()): string {
  const diff = new Date(`${item.date}T${item.time || '09:00'}:00`).getTime() - nowMs;
  if (diff <= 0) return 'Passed / Now';
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  return `${d}d ${h}h ${m}m ${s}s`;
}

export function getAlerts(items: StudyEvent[], remDays: number[]): AlertItem[] {
  const nowMid = new Date();
  nowMid.setHours(0, 0, 0, 0);
  return items
    .filter((i) => !i.completed)
    .reduce<AlertItem[]>((acc, item) => {
      const diff = Math.round((new Date(`${item.date}T00:00:00`).getTime() - nowMid.getTime()) / 86400000);
      if (diff < 0) {
        acc.push({ item, msg: `Overdue by ${Math.abs(diff)}d`, urgent: true });
      } else if (diff === 0) {
        acc.push({ item, msg: 'Due today!', urgent: true });
      } else if (remDays.includes(diff)) {
        acc.push({ item, msg: `In ${diff} day(s)`, urgent: false });
      }
      return acc;
    }, []);
}

export function exportExamTimetablePdf(userName: string, exams: StudyEvent[]): void {
  const lines = [
    `StudyPulse Exam Timetable - ${userName}`,
    ...exams.map((e) => `${e.date} ${e.time || ''} | ${e.subject} - ${e.title} (${e.priority})`),
  ];
  const stream =
    'BT\n/F1 11 Tf\n48 750 Td\n' +
    lines.map((l) => `(${l.replace(/[()\\]/g, '')}) Tj\n0 -18 Td`).join('\n') +
    '\nET';
  const pdf = `%PDF-1.4\n1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >> endobj\n4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n5 0 obj << /Length ${stream.length} >> stream\n${stream}\nendstream endobj\nxref\n0 6\n0000000000 65535 f \ntrailer << /Size 6 /Root 1 0 R >>\nstartxref\n0\n%%EOF`;

  const url = URL.createObjectURL(new Blob([pdf], { type: 'application/pdf' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'exam-timetable.pdf';
  a.click();
  URL.revokeObjectURL(url);
}
