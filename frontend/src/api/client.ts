import type { StudentUser, StudyEvent } from '../types/studypulse';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

export interface ApiUser extends StudentUser {
  remDays: number[];
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const msg = typeof body?.error === 'string' ? body.error : `Request failed (${res.status})`;
    throw new Error(msg);
  }

  return res.json() as Promise<T>;
}

export function fetchUser(id: string): Promise<ApiUser> {
  return request<ApiUser>(`/users/${encodeURIComponent(id)}`);
}

export function switchOrCreateUser(name: string, grade: string, id?: string): Promise<ApiUser> {
  return request<ApiUser>('/users', {
    method: 'POST',
    body: JSON.stringify({ id, name, grade }),
  });
}

export function updateReminderDays(userId: string, remDays: number[]): Promise<ApiUser> {
  return request<ApiUser>(`/users/${encodeURIComponent(userId)}/reminders`, {
    method: 'PATCH',
    body: JSON.stringify({ remDays }),
  });
}

export function fetchItems(userId: string): Promise<StudyEvent[]> {
  return request<StudyEvent[]>(`/items?userId=${encodeURIComponent(userId)}`);
}

export function createItem(
  userId: string,
  payload: Omit<StudyEvent, 'id' | 'completed'>,
): Promise<StudyEvent> {
  return request<StudyEvent>('/items', {
    method: 'POST',
    body: JSON.stringify({ ...payload, userId }),
  });
}

export function updateItem(
  id: string,
  payload: Partial<Omit<StudyEvent, 'id'>>,
): Promise<StudyEvent> {
  return request<StudyEvent>(`/items/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function toggleItem(id: string): Promise<StudyEvent> {
  return request<StudyEvent>(`/items/${encodeURIComponent(id)}/toggle`, {
    method: 'PATCH',
  });
}

export function deleteItem(id: string): Promise<{ deleted: boolean; id: string }> {
  return request<{ deleted: boolean; id: string }>(`/items/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}
