const db = require('../db');

const VALID_TYPES = new Set(['homework', 'exam', 'study']);
const VALID_PRIORITIES = new Set(['high', 'medium', 'low']);

function serializeItem(row) {
  if (!row) return null;
  return {
    id: String(row.id),
    userId: row.user_id,
    type: row.type,
    subject: row.subject,
    title: row.title,
    date: row.date,
    time: row.time,
    priority: row.priority,
    completed: Boolean(row.completed),
    notes: row.notes,
    createdAt: row.created_at,
  };
}

function listItems({ userId, type, q, completed } = {}) {
  const clauses = [];
  const params = {};

  if (typeof userId === 'string' && userId.trim()) {
    clauses.push('user_id = @userId');
    params.userId = userId.trim();
  }
  if (typeof type === 'string' && VALID_TYPES.has(type)) {
    clauses.push('type = @type');
    params.type = type;
  }
  if (completed === 'true' || completed === true) {
    clauses.push('completed = 1');
  } else if (completed === 'false' || completed === false) {
    clauses.push('completed = 0');
  }
  if (typeof q === 'string' && q.trim()) {
    clauses.push('(LOWER(title) LIKE @q OR LOWER(subject) LIKE @q)');
    params.q = `%${q.trim().toLowerCase()}%`;
  }

  const where = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
  const rows = db
    .prepare(`SELECT * FROM items ${where} ORDER BY datetime(created_at) DESC, id DESC`)
    .all(params);

  return rows.map(serializeItem);
}

function getItemById(id) {
  const row = db.prepare('SELECT * FROM items WHERE id = ?').get(id);
  return serializeItem(row);
}

function createItem(payload) {
  const normalizedType =
    typeof payload.type === 'string' && VALID_TYPES.has(payload.type)
      ? payload.type
      : 'homework';
  const normalizedPriority =
    typeof payload.priority === 'string' && VALID_PRIORITIES.has(payload.priority)
      ? payload.priority
      : 'medium';

  const result = db
    .prepare(`
      INSERT INTO items (user_id, type, subject, title, date, time, priority, completed, notes)
      VALUES (@user_id, @type, @subject, @title, @date, @time, @priority, @completed, @notes)
    `)
    .run({
      user_id:
        typeof payload.userId === 'string' && payload.userId.trim()
          ? payload.userId.trim()
          : 'alex',
      type: normalizedType,
      subject: typeof payload.subject === 'string' ? payload.subject.trim() : '',
      title: payload.title.trim(),
      date: typeof payload.date === 'string' ? payload.date.trim() : '',
      time: typeof payload.time === 'string' ? payload.time.trim() : '',
      priority: normalizedPriority,
      completed: payload.completed ? 1 : 0,
      notes: typeof payload.notes === 'string' ? payload.notes.trim() : '',
    });

  return getItemById(result.lastInsertRowid);
}

function updateItem(id, payload) {
  const existing = db.prepare('SELECT * FROM items WHERE id = ?').get(id);
  if (!existing) return null;

  const next = {
    id,
    type:
      typeof payload.type === 'string' && VALID_TYPES.has(payload.type)
        ? payload.type
        : existing.type,
    subject:
      typeof payload.subject === 'string' ? payload.subject.trim() : existing.subject,
    title:
      typeof payload.title === 'string' && payload.title.trim()
        ? payload.title.trim()
        : existing.title,
    date: typeof payload.date === 'string' ? payload.date.trim() : existing.date,
    time: typeof payload.time === 'string' ? payload.time.trim() : existing.time,
    priority:
      typeof payload.priority === 'string' && VALID_PRIORITIES.has(payload.priority)
        ? payload.priority
        : existing.priority,
    completed:
      typeof payload.completed === 'boolean'
        ? payload.completed
          ? 1
          : 0
        : existing.completed,
    notes: typeof payload.notes === 'string' ? payload.notes.trim() : existing.notes,
  };

  db.prepare(`
    UPDATE items
    SET type = @type,
        subject = @subject,
        title = @title,
        date = @date,
        time = @time,
        priority = @priority,
        completed = @completed,
        notes = @notes
    WHERE id = @id
  `).run(next);

  return getItemById(id);
}

function toggleItemCompleted(id) {
  const existing = db.prepare('SELECT * FROM items WHERE id = ?').get(id);
  if (!existing) return null;

  const nextCompleted = existing.completed ? 0 : 1;
  db.prepare('UPDATE items SET completed = ? WHERE id = ?').run(nextCompleted, id);
  return getItemById(id);
}

function deleteItem(id) {
  const result = db.prepare('DELETE FROM items WHERE id = ?').run(id);
  return result.changes > 0;
}

module.exports = {
  VALID_TYPES,
  VALID_PRIORITIES,
  listItems,
  getItemById,
  createItem,
  updateItem,
  toggleItemCompleted,
  deleteItem,
};
