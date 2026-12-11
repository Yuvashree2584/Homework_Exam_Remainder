const db = require('../db');

function parseRemDays(raw) {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((n) => Number.isInteger(n) && n >= 0)
      : [1, 2];
  } catch {
    return [1, 2];
  }
}

function serializeUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    grade: row.grade,
    remDays: parseRemDays(row.rem_days),
    createdAt: row.created_at,
  };
}

function listUsers() {
  const rows = db.prepare('SELECT * FROM users ORDER BY created_at ASC').all();
  return rows.map(serializeUser);
}

function getUserById(id) {
  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  return serializeUser(row);
}

function upsertUser({ id, name, grade }) {
  const cleanName = name.trim();
  const cleanGrade = typeof grade === 'string' ? grade.trim() : '';
  const userId =
    typeof id === 'string' && id.trim().length > 0
      ? id.trim().toLowerCase().replace(/\s+/g, '_')
      : cleanName.toLowerCase().replace(/\s+/g, '_');

  const existing = getUserById(userId);
  if (existing) {
    db.prepare('UPDATE users SET name = ?, grade = ? WHERE id = ?').run(
      cleanName,
      cleanGrade || existing.grade,
      userId,
    );
    return { user: getUserById(userId), created: false };
  }

  db.prepare(
    'INSERT INTO users (id, name, grade, rem_days) VALUES (?, ?, ?, ?)',
  ).run(userId, cleanName, cleanGrade, JSON.stringify([1, 2]));

  return { user: getUserById(userId), created: true };
}

function updateUserRemDays(id, remDays) {
  const existing = getUserById(id);
  if (!existing) return null;

  const cleanDays = Array.from(
    new Set(remDays.filter((n) => Number.isInteger(n) && n >= 0)),
  ).sort((a, b) => a - b);

  db.prepare('UPDATE users SET rem_days = ? WHERE id = ?').run(
    JSON.stringify(cleanDays),
    id,
  );
  return getUserById(id);
}

module.exports = {
  listUsers,
  getUserById,
  upsertUser,
  updateUserRemDays,
};
