const test = require('node:test');
const assert = require('node:assert');
const jwt = require('jsonwebtoken');

process.env.JWT_SECRET = 'test-secret-for-unit-tests';

const User = require('../models/User');
const { requireAuth, authorize } = require('../middleware/auth');

function mockResponse() {
  return {
    statusCode: null,
    errorMessage: null,
    status(number) { this.statusCode = number; return this; },
    json(data) { this.errorMessage = data; return this; },
  };
}

test('requireAuth rejects a request with no token', async () => {
  const response = mockResponse();
  let isAllowed = false;
  await requireAuth({ headers: {} }, response, () => { isAllowed = true; });
  assert.strictEqual(response.statusCode, 401);
  assert.strictEqual(isAllowed, false);
});

test('requireAuth rejects an invalid token', async () => {
  const response = mockResponse();
  await requireAuth({ headers: { authorization: 'Bearer not-a-real-token' } }, response, () => {});
  assert.strictEqual(response.statusCode, 401);
  assert.strictEqual(response.errorMessage.error, 'Invalid token');
});

test('requireAuth accepts a valid token and sets req.user', async () => {
  const original = User.findById;
  User.findById = async (userId) => ({ _id: userId, role: 'member' });

  const testToken = jwt.sign({ sub: 'abc123' }, process.env.JWT_SECRET);
  const req = { headers: { authorization: `Bearer ${testToken}` } };
  let isAllowed = false;
  await requireAuth(req, mockResponse(), () => { isAllowed = true; });

  User.findById = original;
  assert.strictEqual(isAllowed, true);
  assert.strictEqual(req.user.role, 'member');
});

test('authorize lets an allowed role through', () => {
  let isAllowed = false;
  authorize('admin', 'librarian')({ user: { role: 'admin' } }, mockResponse(), () => { isAllowed = true; });
  assert.strictEqual(isAllowed, true);
});

test('authorize blocks a role that is not allowed', () => {
  const response = mockResponse();
  let isAllowed = false;
  authorize('admin')({ user: { role: 'member' } }, response, () => { isAllowed = true; });
  assert.strictEqual(response.statusCode, 403);
  assert.strictEqual(isAllowed, false);
});
