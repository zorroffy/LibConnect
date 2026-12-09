const test = require('node:test');
const assert = require('node:assert');
const { notFound, errorHandler } = require('../middleware/errorHandlers');

function mockResponse() {
  return {
    statusCode: null,
    errorMessage: null,
    status(number) { this.statusCode = number; return this; },
    json(data) { this.errorMessage = data; return this; },
  };
}

test('notFound returns 404 with the method and url', () => {
  const response = mockResponse();
  notFound({ method: 'GET', originalUrl: '/nope' }, response);
  assert.strictEqual(response.statusCode, 404);
  assert.match(response.errorMessage.error, /GET \/nope/);
});

test('errorHandler turns a duplicate key error into 409', () => {
  const response = mockResponse();
  errorHandler({ code: 11000, keyValue: { email: 'a@b.com' } }, {}, response, () => {});
  assert.strictEqual(response.statusCode, 409);
});

test('errorHandler turns a bad id into 400', () => {
  const response = mockResponse();
  errorHandler({ name: 'CastError', path: '_id' }, {}, response, () => {});
  assert.strictEqual(response.statusCode, 400);
});

test('errorHandler returns 400 for validation errors', () => {
  const response = mockResponse();
  errorHandler({ name: 'ValidationError', errors: { t: { message: 'Title is required' } } }, {}, response, () => {});
  assert.strictEqual(response.statusCode, 400);
  assert.deepStrictEqual(response.errorMessage.details, ['Title is required']);
});
