// API tests (Node's built-in test runner + Supertest, in-memory MongoDB).
// Run with:  npm test   (first run downloads a MongoDB binary)
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

process.env.JWT_SECRET = 'test-secret';
const app = require('../src/app');
const User = require('../src/models/User');

let mongo, studentA, studentB, admin, issueId;
const auth = (token) => ({ Authorization: `Bearer ${token}` });

before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  const reg = async (name, email) =>
    (await request(app).post('/api/auth/register').send({ name, email, password: 'secret123' })).body.token;
  studentA = await reg('Student A', 'a@test.com');
  studentB = await reg('Student B', 'b@test.com');
  await User.create({ name: 'Admin', email: 'admin@test.com', password: 'admin123', role: 'admin' });
  admin = (await request(app).post('/api/auth/login').send({ email: 'admin@test.com', password: 'admin123' })).body.token;
});

after(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

test('TC01 blocks issue routes without a token', async () => {
  assert.equal((await request(app).get('/api/issues')).status, 401);
});

test('TC02 rejects an invalid issue with field errors', async () => {
  const res = await request(app).post('/api/issues').set(auth(studentA)).send({ title: 'abc', category: 'Food' });
  assert.equal(res.status, 400);
  assert.ok(res.body.details.length >= 3);
});

test('TC03 creates a valid issue with status Open', async () => {
  const res = await request(app).post('/api/issues').set(auth(studentA)).send({
    title: 'Wi-Fi not working in library',
    description: 'The Wi-Fi keeps disconnecting every few minutes.',
    category: 'Wi-Fi',
    location: 'Library',
  });
  assert.equal(res.status, 201);
  assert.equal(res.body.issue.status, 'Open');
  issueId = res.body.issue._id;
});

test('TC04 another student confirms, but only once', async () => {
  const first = await request(app).post(`/api/issues/${issueId}/confirm`).set(auth(studentB));
  assert.equal(first.status, 200);
  assert.equal(first.body.issue.confirmedBy.length, 1);
  const again = await request(app).post(`/api/issues/${issueId}/confirm`).set(auth(studentB));
  assert.equal(again.status, 409);
});

test('TC05 the reporter cannot confirm their own issue', async () => {
  assert.equal((await request(app).post(`/api/issues/${issueId}/confirm`).set(auth(studentA))).status, 400);
});

test('TC06 a student cannot assign', async () => {
  const res = await request(app).patch(`/api/issues/${issueId}/assign`).set(auth(studentA)).send({ assignedTo: 'IT Support' });
  assert.equal(res.status, 403);
});

test('TC07 admin assigns, then resolves; history records every step', async () => {
  const blocked = await request(app).patch(`/api/issues/${issueId}/status`).set(auth(admin)).send({ status: 'In Progress' });
  assert.equal(blocked.status, 400); // must assign first

  await request(app).patch(`/api/issues/${issueId}/assign`).set(auth(admin)).send({ assignedTo: 'IT Support' });
  await request(app).patch(`/api/issues/${issueId}/status`).set(auth(admin)).send({ status: 'In Progress' });
  const res = await request(app).patch(`/api/issues/${issueId}/status`).set(auth(admin)).send({ status: 'Resolved' });
  assert.equal(res.status, 200);
  assert.deepEqual(res.body.issue.history.map((h) => h.status), ['Open', 'Assigned', 'In Progress', 'Resolved']);
});

test('TC08 resolved issues cannot be confirmed', async () => {
  const c = await request(app).post('/api/auth/register').send({ name: 'Student C', email: 'c@test.com', password: 'secret123' });
  assert.equal((await request(app).post(`/api/issues/${issueId}/confirm`).set(auth(c.body.token))).status, 400);
});

test('TC09 filters by status and search', async () => {
  const res = await request(app).get('/api/issues').query({ status: 'Resolved', search: 'wi-fi' }).set(auth(studentA));
  assert.equal(res.body.issues.length, 1);
});

test('TC10 bad id gives 400, unknown issue gives 404', async () => {
  assert.equal((await request(app).get('/api/issues/abc').set(auth(studentA))).status, 400);
  assert.equal((await request(app).get(`/api/issues/${new mongoose.Types.ObjectId()}`).set(auth(studentA))).status, 404);
});
