import test from 'node:test';
import assert from 'node:assert/strict';

const baseUrl = 'http://localhost:3000/api';

const getJson = async (path) => {
  const response = await fetch(`${baseUrl}${path}`);
  const text = await response.text();
  return { status: response.status, body: text ? JSON.parse(text) : null };
};

test('health endpoint responds', async () => {
  const { status, body } = await getJson('/health');
  assert.equal(status, 200);
  assert.equal(body.status, 'ok');
});

test('analytics summary responds', async () => {
  const { status, body } = await getJson('/analytics/summary');
  assert.equal(status, 200);
  assert.ok(typeof body.users === 'number');
  assert.ok(typeof body.announcements === 'number');
});

test('announcements endpoint can create a record', async () => {
  const title = `Smoke Test ${Date.now()}`;
  const response = await fetch(`${baseUrl}/announcements`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, content: 'Smoke test from automated suite', targetChannels: ['Everyone'] }),
  });

  assert.equal(response.status, 201);
  const body = await response.json();
  assert.equal(body.title, title);
  assert.ok(body.id > 0);
});

test('members endpoint responds', async () => {
  const { status, body } = await getJson('/members');
  assert.equal(status, 200);
  assert.ok(Array.isArray(body));
  assert.ok(body.length > 0);
});
