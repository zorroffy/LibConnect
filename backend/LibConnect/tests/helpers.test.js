const test = require('node:test');
const assert = require('node:assert');
const { isString, isValidId, pick, validationResponse } = require('../utils/helpers');

function mockResponse() {
  return {
    statusCode: null,
    errorMessage: null,
    status(number) { this.statusCode = number; return this; },
    json(data) { this.errorMessage = data; return this; },
  };
}

test('isString accepts strings only', () => {
  assert.strictEqual(isString('hello'), true);
  assert.strictEqual(isString(42), false);
  assert.strictEqual(isString({ $ne: 'x' }), false);
});

test('isValidId accepts a 24 character hex id', () => {
  assert.strictEqual(isValidId('507f1f77bcf86cd799439011'), true);
});

test('isValidId rejects bad ids', () => {
  assert.strictEqual(isValidId('123'), false);
  assert.strictEqual(isValidId(null), false);
  assert.strictEqual(isValidId({}), false);
});

test('pick keeps only allowed fields', () => {
  const picked = pick({ name: 'Tenzin', role: 'admin', extra: 1 }, ['name', 'email']);
  assert.deepStrictEqual(picked, { name: 'Tenzin' });
});

test('pick handles a missing body', () => {
  assert.deepStrictEqual(pick(undefined, ['name']), {});
});

test('validationResponse returns 400 with the messages', () => {
  const response = mockResponse();
  validationResponse(response, { errors: { a: { message: 'Title is required' } } });
  assert.strictEqual(response.statusCode, 400);
  assert.deepStrictEqual(response.errorMessage.details, ['Title is required']);
});
