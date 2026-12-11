const express = require('express');
const cors = require('cors');
require('./db');
const {
  listUsers,
  getUserById,
  upsertUser,
  updateUserRemDays,
} = require('./models/userModel');
const {
  listItems,
  getItemById,
  createItem,
  updateItem,
  toggleItemCompleted,
  deleteItem,
} = require('./models/itemModel');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// Users & reminder preferences
app.get('/api/users', (_req, res) => {
  res.json(listUsers());
});

app.get('/api/users/:id', (req, res) => {
  const user = getUserById(req.params.id);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  return res.json(user);
});

app.post('/api/users', (req, res) => {
  const { id, name, grade } = req.body ?? {};
  if (typeof name !== 'string' || name.trim().length === 0) {
    return res.status(400).json({ error: 'name is required and must be a non-empty string' });
  }

  const { user, created } = upsertUser({ id, name, grade });
  return res.status(created ? 201 : 200).json(user);
});

app.patch('/api/users/:id/reminders', (req, res) => {
  const { remDays } = req.body ?? {};
  if (!Array.isArray(remDays)) {
    return res.status(400).json({ error: 'remDays must be an array of integers' });
  }

  const updated = updateUserRemDays(req.params.id, remDays);
  if (!updated) {
    return res.status(404).json({ error: 'User not found' });
  }
  return res.json(updated);
});

// Study items (homework, exams, study sessions)
app.get('/api/items', (req, res) => {
  const { userId, type, q, completed } = req.query;
  res.json(listItems({ userId, type, q, completed }));
});

app.get('/api/items/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid item id' });
  }

  const item = getItemById(id);
  if (!item) {
    return res.status(404).json({ error: 'Item not found' });
  }
  return res.json(item);
});

app.post('/api/items', (req, res) => {
  const payload = req.body ?? {};
  if (typeof payload.title !== 'string' || payload.title.trim().length === 0) {
    return res.status(400).json({ error: 'title is required and must be a non-empty string' });
  }

  const created = createItem(payload);
  return res.status(201).json(created);
});

function handleUpdateItem(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid item id' });
  }

  const payload = req.body ?? {};
  if (payload.title !== undefined && (typeof payload.title !== 'string' || !payload.title.trim())) {
    return res.status(400).json({ error: 'title must be a non-empty string' });
  }

  const updated = updateItem(id, payload);
  if (!updated) {
    return res.status(404).json({ error: 'Item not found' });
  }
  return res.json(updated);
}

app.put('/api/items/:id', handleUpdateItem);
app.patch('/api/items/:id', handleUpdateItem);

app.patch('/api/items/:id/toggle', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid item id' });
  }

  const updated = toggleItemCompleted(id);
  if (!updated) {
    return res.status(404).json({ error: 'Item not found' });
  }
  return res.json(updated);
});

app.delete('/api/items/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid item id' });
  }

  const deleted = deleteItem(id);
  if (!deleted) {
    return res.status(404).json({ error: 'Item not found' });
  }
  return res.json({ deleted: true, id: String(id) });
});

app.listen(PORT, () => {
  console.log(`StudyPulse backend listening on http://localhost:${PORT}`);
});
