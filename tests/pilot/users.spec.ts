import { test, expect } from '../../src/fixtures/test-fixtures';
import { buildUser, registerCreated } from '../../src/test-data/factories';
import {
  assertStatus,
  assertPaginatedList,
  assertHasField,
} from '../../src/assertions';
import { schemaValidator } from '../../src/validation';
import userSchema from '../../src/validation/schemas/user.schema.json';
import envelopeSchema from '../../src/validation/schemas/envelope.schema.json';

test.describe('Users (pilot)', () => {
  test('GET /users returns a paginated list matching the envelope schema', async ({ apiClient }) => {
    const res = await apiClient.get('/users?page=1&limit=2');
    assertStatus(res, 200);
    assertPaginatedList(res);
    const { valid, errors } = schemaValidator.validate(envelopeSchema, res.body);
    expect(valid, `Envelope schema invalid: ${JSON.stringify(errors)}`).toBe(true);
  });

  test('GET /users/{id} returns a single user matching the user schema', async ({ apiClient }) => {
    const res = await apiClient.get('/users/1');
    assertStatus(res, 200);
    assertHasField(res.data, 'id');
    assertHasField(res.data, 'email');
    const { valid, errors } = schemaValidator.validate(userSchema, res.data);
    expect(valid, `User schema invalid: ${JSON.stringify(errors)}`).toBe(true);
  });

  test('GET /users/{id} with unknown id returns 404', async ({ apiClient }) => {
    const res = await apiClient.get('/users/999999999');
    assertStatus(res, 404);
  });

  test('POST /users creates a user and returns 201', async ({ apiClient, auth }) => {
    const payload = buildUser();
    const res = await apiClient.post('/users', {
      ...apiClient.jsonBody(payload),
      headers: { 'Content-Type': 'application/json', ...auth.bearerHeaders() },
    });
    assertStatus(res, 201);
    assertHasField(res.data, 'id');
    registerCreated('users', res.data.id);
  });

  test('GET /users supports pagination and search query params', async ({ apiClient }) => {
    const res = await apiClient.get('/users', { params: { page: 2, limit: 5, q: 'Priya' } });
    assertStatus(res, 200);
    assertPaginatedList(res);
    expect(res.pagination.page).toBe(2);
    expect(res.pagination.pageSize).toBe(5);
  });
});
