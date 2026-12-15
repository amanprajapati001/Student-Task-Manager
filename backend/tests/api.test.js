import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../app.js';

let mongoServer;
let httpServer;
let baseUrl;

before(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());

  httpServer = app.listen(0);
  const { port } = httpServer.address();
  baseUrl = `http://127.0.0.1:${port}/api`;
});

after(async () => {
  await mongoose.disconnect();
  if (mongoServer) await mongoServer.stop();
  if (httpServer) httpServer.close();
});

const request = async (path, options = {}) => {
  const res = await fetch(`${baseUrl}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
    },
    method: options.method || 'GET',
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const data = await res.json();
  return { status: res.status, data };
};

describe('Student Task Manager API', () => {
  let tokenA;
  let tokenB;
  let taskId;

  it('registers a new student user and rejects duplicate email', async () => {
    const res1 = await request('/auth/register', {
      method: 'POST',
      body: {
        name: 'Aarav Sharma',
        email: 'aarav@university.edu',
        password: 'password123',
      },
    });
    assert.equal(res1.status, 201);
    assert.ok(res1.data.token);
    assert.equal(res1.data.user.email, 'aarav@university.edu');
    tokenA = res1.data.token;

    const resDup = await request('/auth/register', {
      method: 'POST',
      body: {
        name: 'Aarav Duplicate',
        email: 'aarav@university.edu',
        password: 'password123',
      },
    });
    assert.equal(resDup.status, 409);
  });

  it('logs in with valid credentials and rejects invalid password', async () => {
    const resOk = await request('/auth/login', {
      method: 'POST',
      body: {
        email: 'aarav@university.edu',
        password: 'password123',
        rememberMe: true,
      },
    });
    assert.equal(resOk.status, 200);
    assert.ok(resOk.data.token);

    const resBad = await request('/auth/login', {
      method: 'POST',
      body: {
        email: 'aarav@university.edu',
        password: 'wrongpassword',
      },
    });
    assert.equal(resBad.status, 401);
  });

  it('protects /auth/me without a token and returns user with valid token', async () => {
    const noToken = await request('/auth/me');
    assert.equal(noToken.status, 401);

    const withToken = await request('/auth/me', { token: tokenA });
    assert.equal(withToken.status, 200);
    assert.equal(withToken.data.user.name, 'Aarav Sharma');
  });

  it('performs full Task CRUD, search, filter, status patch, and user isolation', async () => {
    // Create task
    const created = await request('/tasks', {
      method: 'POST',
      token: tokenA,
      body: {
        title: 'MCA Thesis Proposal',
        description: 'Draft methodology section',
        category: 'Projects',
        priority: 'High',
        status: 'Pending',
        dueDate: '2026-12-25',
      },
    });
    assert.equal(created.status, 201);
    taskId = created.data.task._id;
    assert.equal(created.data.task.category, 'Projects');

    // Search & Filter
    const filtered = await request('/tasks?search=Thesis&category=Projects', {
      token: tokenA,
    });
    assert.equal(filtered.status, 200);
    assert.equal(filtered.data.tasks.length, 1);
    assert.equal(filtered.data.stats.total, 1);
    assert.equal(filtered.data.stats.pending, 1);

    // Register User B and verify isolation
    const userB = await request('/auth/register', {
      method: 'POST',
      body: {
        name: 'Priya Verma',
        email: 'priya@university.edu',
        password: 'password123',
      },
    });
    tokenB = userB.data.token;

    const unauthorizedRead = await request(`/tasks/${taskId}`, { token: tokenB });
    assert.equal(unauthorizedRead.status, 404);

    // Update task
    const updated = await request(`/tasks/${taskId}`, {
      method: 'PUT',
      token: tokenA,
      body: { title: 'MCA Final Thesis Proposal', status: 'In Progress' },
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.data.task.title, 'MCA Final Thesis Proposal');
    assert.equal(updated.data.task.status, 'In Progress');

    // Patch status to Completed
    const patched = await request(`/tasks/${taskId}/status`, {
      method: 'PATCH',
      token: tokenA,
      body: { status: 'Completed' },
    });
    assert.equal(patched.status, 200);
    assert.equal(patched.data.task.status, 'Completed');
    assert.ok(patched.data.task.completedAt);

    // Delete task
    const deleted = await request(`/tasks/${taskId}`, {
      method: 'DELETE',
      token: tokenA,
    });
    assert.equal(deleted.status, 200);

    const afterDelete = await request('/tasks', { token: tokenA });
    assert.equal(afterDelete.data.tasks.length, 0);
  });

  it('updates user profile and password securely', async () => {
    const updatedProfile = await request('/users/profile', {
      method: 'PUT',
      token: tokenA,
      body: { name: 'Aarav K. Sharma' },
    });
    assert.equal(updatedProfile.status, 200);
    assert.equal(updatedProfile.data.user.name, 'Aarav K. Sharma');

    const updatedPass = await request('/users/profile', {
      method: 'PUT',
      token: tokenA,
      body: { currentPassword: 'password123', newPassword: 'newpassword456' },
    });
    assert.equal(updatedPass.status, 200);

    const loginNew = await request('/auth/login', {
      method: 'POST',
      body: { email: 'aarav@university.edu', password: 'newpassword456' },
    });
    assert.equal(loginNew.status, 200);
  });
});
