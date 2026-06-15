import { serve } from '@hono/node-server';
import { Hono } from 'hono';
import { existsSync, mkdirSync } from 'fs';
import { dirname } from 'path';

const DB_PATH = './data/proyectoflow.db';

const dbDir = dirname(DB_PATH);
if (!existsSync(dbDir)) {
  mkdirSync(dbDir, { recursive: true });
}

const sqlite = new (require('bun:sqlite')).Database(DB_PATH);

sqlite.exec(`
  CREATE TABLE IF NOT EXISTS projects (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS tasks (
    id TEXT PRIMARY KEY,
    project_id TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    status TEXT NOT NULL DEFAULT 'todo',
    due_date TEXT,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL,
    FOREIGN KEY (project_id) REFERENCES projects(id)
  )
`);

const app = new Hono();

app.use('/*', (c, next) => {
  c.header('Access-Control-Allow-Origin', '*');
  c.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  c.header('Access-Control-Allow-Headers', 'Content-Type');
  if (c.req.method === 'OPTIONS') {
    return c.text('', 204);
  }
  return next();
});

app.get('/api/health', (c) => c.json({ status: 'ok' }));

app.get('/api/projects', (c) => {
  const projects = sqlite.prepare('SELECT * FROM projects').all();
  return c.json(projects);
});

app.get('/api/projects/:id', (c) => {
  const id = c.req.param('id');
  const project = sqlite.prepare('SELECT * FROM projects WHERE id = ?').get(id);
  if (!project) {
    return c.json({ error: 'Project not found' }, 404);
  }
  return c.json(project);
});

app.post('/api/projects', async (c) => {
  const body = await c.req.json();
  const project = {
    id: body.id || crypto.randomUUID(),
    name: body.name,
    created_at: Date.now()
  };
  sqlite.prepare('INSERT INTO projects (id, name, created_at) VALUES (?, ?, ?)').run(project.id, project.name, project.created_at);
  return c.json(project, 201);
});

app.delete('/api/projects/:id', (c) => {
  const id = c.req.param('id');
  sqlite.prepare('DELETE FROM tasks WHERE project_id = ?').run(id);
  sqlite.prepare('DELETE FROM projects WHERE id = ?').run(id);
  return c.json({ success: true });
});

app.get('/api/tasks', (c) => {
  const projectId = c.req.query('projectId');
  if (projectId) {
    const tasks = sqlite.prepare('SELECT * FROM tasks WHERE project_id = ?').all(projectId);
    return c.json(tasks);
  }
  const tasks = sqlite.prepare('SELECT * FROM tasks').all();
  return c.json(tasks);
});

app.get('/api/tasks/:id', (c) => {
  const id = c.req.param('id');
  const task = sqlite.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
  if (!task) {
    return c.json({ error: 'Task not found' }, 404);
  }
  return c.json(task);
});

app.post('/api/tasks', async (c) => {
  const body = await c.req.json();
  const now = Date.now();
  const task = {
    id: body.id || crypto.randomUUID(),
    project_id: body.projectId,
    title: body.title,
    description: body.description || null,
    status: body.status || 'todo',
    due_date: body.dueDate || null,
    created_at: now,
    updated_at: now
  };
  sqlite.prepare('INSERT INTO tasks (id, project_id, title, description, status, due_date, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').run(task.id, task.project_id, task.title, task.description, task.status, task.due_date, task.created_at, task.updated_at);
  return c.json(task, 201);
});

app.put('/api/tasks/:id', async (c) => {
  const id = c.req.param('id');
  const body = await c.req.json();
  const existing = sqlite.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
  if (!existing) {
    return c.json({ error: 'Task not found' }, 404);
  }
  const updated = {
    ...existing,
    ...body,
    updated_at: Date.now()
  };
  sqlite.prepare('UPDATE tasks SET title = ?, description = ?, status = ?, due_date = ?, updated_at = ? WHERE id = ?').run(updated.title, updated.description, updated.status, updated.due_date, updated.updated_at, id);
  return c.json(updated);
});

app.delete('/api/tasks/:id', (c) => {
  const id = c.req.param('id');
  sqlite.prepare('DELETE FROM tasks WHERE id = ?').run(id);
  return c.json({ success: true });
});

console.log('Server running on http://localhost:3000');
serve({
  fetch: app.fetch,
  port: 3000
});
