// Saved playback positions, against an in-memory MongoDB.
const test = require('node:test');
const assert = require('node:assert/strict');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongo;
let server;
let base;
let Position;

test.before(async () => {
  mongo = await MongoMemoryServer.create();
  process.env.MONGO_URI = mongo.getUri();
  process.env.JWT_SECRET = 'test-secret';
  process.env.TMDB_API_KEY = 'unused';
  const app = require('../src/app');
  Position = require('../src/models/Position');
  await new Promise((resolve) => {
    server = app.listen(0, resolve);
  });
  base = `http://localhost:${server.address().port}/api`;
});

test.after(async () => {
  server?.close();
  await require('mongoose').disconnect();
  await mongo?.stop();
});

async function call(method, path, body, token) {
  const res = await fetch(base + path, {
    method,
    headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, body: await res.json() };
}

let n = 0;
async function user() {
  n++;
  const reg = await call('POST', '/auth/register', { username: `viewer${n}`, email: `v${n}@example.com`, password: 'longenough' });
  assert.equal(reg.status, 201);
  return reg.body.token;
}

const ep = (extra = {}) => ({ tmdbId: 101, mediaType: 'tv', season: 2, episode: 5, seconds: 1920, duration: 3000, ...extra });

test('saving the same episode twice keeps one position, with the latest time', async () => {
  const token = await user();
  const a = await call('PUT', '/positions', ep({ seconds: 600 }), token);
  assert.equal(a.status, 200);
  assert.equal(a.body.position.seconds, 600);
  await call('PUT', '/positions', ep({ seconds: 1920 }), token);
  const list = await call('GET', '/positions?tmdbId=101&mediaType=tv', null, token);
  assert.equal(list.body.positions.length, 1);
  assert.equal(list.body.positions[0].seconds, 1920);
});

test('under 30 seconds is not saved', async () => {
  const token = await user();
  const res = await call('PUT', '/positions', ep({ seconds: 29 }), token);
  assert.equal(res.status, 200);
  assert.equal(res.body.position, null);
  const list = await call('GET', '/positions?tmdbId=101&mediaType=tv', null, token);
  assert.equal(list.body.positions.length, 0);
});

test('reaching 90 % deletes the position: the episode is finished', async () => {
  const token = await user();
  await call('PUT', '/positions', ep({ seconds: 600 }), token);
  const res = await call('PUT', '/positions', ep({ seconds: 2730 }), token);
  assert.deepEqual(res.body, { position: null, finished: true });
  const list = await call('GET', '/positions?tmdbId=101&mediaType=tv', null, token);
  assert.equal(list.body.positions.length, 0);
});

test('recent is newest first and only the caller\'s', async () => {
  const me = await user();
  const other = await user();
  await call('PUT', '/positions', ep({ tmdbId: 1 }), me);
  await new Promise((r) => setTimeout(r, 10));
  await call('PUT', '/positions', { tmdbId: 2, mediaType: 'movie', seconds: 360, duration: 6000 }, me);
  await call('PUT', '/positions', ep({ tmdbId: 3 }), other);
  const res = await call('GET', '/positions/recent', null, me);
  assert.deepEqual(res.body.positions.map((p) => p.tmdbId), [2, 1]);
  assert.equal(res.body.positions[0].season, null);
});

test('another user can\'t delete my position', async () => {
  const me = await user();
  const other = await user();
  const { body } = await call('PUT', '/positions', ep(), me);
  const res = await call('DELETE', `/positions/${body.position._id}`, null, other);
  assert.equal(res.status, 404);
  const mine = await call('DELETE', `/positions/${body.position._id}`, null, me);
  assert.deepEqual(mine.body, { ok: true });
  assert.equal(await Position.countDocuments({ _id: body.position._id }), 0);
});

test('signed out gets 401, and nonsense is refused', async () => {
  assert.equal((await call('PUT', '/positions', ep())).status, 401);
  const token = await user();
  assert.equal((await call('PUT', '/positions', ep({ seconds: 4000, duration: 3000 }), token)).status, 400);
});

// Review I3: deleting the account wipes everything, positions included.
test('deleting the account deletes its positions', async () => {
  const reg = await call('POST', '/auth/register', { username: 'leaver', email: 'leaver@example.com', password: 'longenough' });
  const token = reg.body.token;
  await call('PUT', '/positions', ep(), token);
  assert.equal(await Position.countDocuments({ userId: reg.body.user.id }), 1);
  const res = await call('DELETE', '/auth/me', { password: 'longenough' }, token);
  assert.equal(res.status, 200);
  assert.equal(await Position.countDocuments({ userId: reg.body.user.id }), 0);
});
