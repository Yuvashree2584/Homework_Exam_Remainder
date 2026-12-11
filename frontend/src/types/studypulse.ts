export type EventType = 'homework' | 'exam' | 'study';

export type Priority = 'high' | 'medium' | 'low';

export type TabId = 'dashboard' | 'homework' | 'exams' | 'calendar' | 'reminders';

export type CalendarMode = 'month' | 'week' | 'day';

export type ExamViewMode = 'list' | 'cal';

export interface StudyEvent {
  id: string;
  type: EventType;
  subject: string;
  title: string;
  date: string;
  time: string;
  priority: Priority;
  completed: boolean;
  notes: string;
}

export interface StudentUser {
  id: string;
  name: string;
  grade: string;
}

export type EventStore = Record<string, StudyEvent[]>;

export interface AlertItem {
  item: StudyEvent;
  msg: string;
  urgent: boolean;
}
