const path = require('path');
const Database = require('better-sqlite3');

const dbPath = path.join(__dirname, 'database.sqlite');
const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Create users table (matches StudentUser + per-user reminder preferences)
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    grade TEXT NOT NULL DEFAULT '',
    rem_days TEXT NOT NULL DEFAULT '[1,2]',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Create items table (matches StudyEvent + user ownership)
db.exec(`
  CREATE TABLE IF NOT EXISTS items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL DEFAULT 'alex',
    type TEXT NOT NULL DEFAULT 'homework',
    subject TEXT NOT NULL DEFAULT '',
    title TEXT NOT NULL,
    date TEXT NOT NULL DEFAULT '',
    time TEXT NOT NULL DEFAULT '',
    priority TEXT NOT NULL DEFAULT 'medium',
    completed INTEGER NOT NULL DEFAULT 0,
    notes TEXT NOT NULL DEFAULT '',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Safe migration if database.sqlite existed before user_id column was added
const itemColumns = db.prepare('PRAGMA table_info(items)').all();
if (!itemColumns.some((col) => col.name === 'user_id')) {
  db.exec("ALTER TABLE items ADD COLUMN user_id TEXT NOT NULL DEFAULT 'alex'");
}

// Seed default user if empty
const { userCount } = db.prepare('SELECT COUNT(*) AS userCount FROM users').get();
if (userCount === 0) {
  db.prepare(`
    INSERT INTO users (id, name, grade, rem_days)
    VALUES (@id, @name, @grade, @rem_days)
  `).run({
    id: 'alex',
    name: 'Alex Rivera',
    grade: 'CS • Year 2',
    rem_days: JSON.stringify([1, 2]),
  });
}

// Seed sample items if empty
const { itemCount } = db.prepare('SELECT COUNT(*) AS itemCount FROM items').get();
if (itemCount === 0) {
  const insert = db.prepare(`
    INSERT INTO items (user_id, type, subject, title, date, time, priority, completed, notes)
    VALUES (@user_id, @type, @subject, @title, @date, @time, @priority, @completed, @notes)
  `);

  const today = new Date();
  const isoOffset = (days) => {
    const d = new Date(today);
    d.setDate(d.getDate() + days);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  const seedItems = [
    {
      user_id: 'alex',
      type: 'homework',
      subject: 'Calculus II',
      title: 'Integration Worksheet',
      date: isoOffset(-1),
      time: '23:59',
      priority: 'high',
      completed: 0,
      notes: 'Submit PDF',
    },
    {
      user_id: 'alex',
      type: 'homework',
      subject: 'Data Structures',
      title: 'Binary Search Tree Lab',
      date: isoOffset(0),
      time: '18:00',
      priority: 'high',
      completed: 0,
      notes: 'Include unit tests',
    },
    {
      user_id: 'alex',
      type: 'exam',
      subject: 'Data Structures',
      title: 'Midterm Exam',
      date: isoOffset(2),
      time: '09:30',
      priority: 'high',
      completed: 0,
      notes: 'Hall B',
    },
  ];

  const seedMany = db.transaction((rows) => {
    for (const row of rows) {
      insert.run(row);
    }
  });

  seedMany(seedItems);
}

module.exports = db;
