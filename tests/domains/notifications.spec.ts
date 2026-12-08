import { test, expect } from '../../src/fixtures/test-fixtures';
import { NotificationsService } from '../../src/services/notifications.service';
import { buildEntity } from '../../src/test-data/factories';
import {
  assertStatus,
  assertStatusOneOf,
  assertPaginatedList,
  assertHasField,
} from '../../src/assertions';
import { schemaValidator } from '../../src/validation';
import { HttpStatus } from '../../src/constants/http-status';
import envelopeSchema from '../../src/validation/schemas/envelope.schema.json';
import genericObjectSchema from '../../src/validation/schemas/generic-object.schema.json';

test.describe('Notifications (domain)', () => {
  test('GET list returns a paginated list matching the envelope schema', async ({ apiClient, auth }) => {
    const service = new NotificationsService({ client: apiClient, auth });
    const res = await service.list({ limit: 2 });
    assertStatus(res, HttpStatus.Ok);
    assertPaginatedList(res);
    const { valid, errors } = schemaValidator.validate(envelopeSchema, res.body);
    expect(valid, `Envelope schema invalid: ${JSON.stringify(errors)}`).toBe(true);
  });

  test('GET by id returns a single entity matching the generic object schema', async ({ apiClient, auth }) => {
    const service = new NotificationsService({ client: apiClient, auth });
    const res = await service.getById(1);
    assertStatus(res, HttpStatus.Ok);
    assertHasField(res.data, 'id');
    const { valid, errors } = schemaValidator.validate(genericObjectSchema, res.data);
    expect(valid, `Entity schema invalid: ${JSON.stringify(errors)}`).toBe(true);
  });

  test('GET by unknown id returns 404', async ({ apiClient, auth }) => {
    const service = new NotificationsService({ client: apiClient, auth });
    const res = await service.getById(999999999);
    assertStatus(res, HttpStatus.NotFound);
  });

  test('POST create returns 201 with an id, or 422 when the generic payload does not satisfy the domain schema', async ({ apiClient, auth }) => {
    const service = new NotificationsService({ client: apiClient, auth });
    const payload = buildEntity();
    const res = await service.create(payload);
    // NOTE: OpenAPI declares create request bodies as `type: object` (unresolved), so a
    // generic payload may be rejected with 422 until domain-specific required fields are known.
    assertStatusOneOf(res, [HttpStatus.Created, HttpStatus.UnprocessableContent]);
    if (res.status === 201) {
      assertHasField(res.data, 'id');
    }
  });

  test('GET list supports pagination params', async ({ apiClient, auth }) => {
    const service = new NotificationsService({ client: apiClient, auth });
    const res = await service.list({ page: 2, limit: 3 });
    assertStatus(res, HttpStatus.Ok);
    assertPaginatedList(res);
    expect(res.pagination.page).toBe(2);
    expect(res.pagination.pageSize).toBe(3);
  });
});
