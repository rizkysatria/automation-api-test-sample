import { test, expect } from '../../src/fixtures/test-fixtures';
import { UtilityService } from '../../src/services/utility.service';
import { assertStatus } from '../../src/assertions';
import { schemaValidator } from '../../src/validation';
import envelopeSchema from '../../src/validation/schemas/envelope.schema.json';

test.describe('Utility (domain) — health check and statistics', () => {
  test('GET /status returns 200 operational health', async ({ apiClient }) => {
    const svc = new UtilityService(apiClient);
    const res = await svc.status();
    assertStatus(res, 200);
    expect(res.data).toHaveProperty('status');
  });

  test('GET /stats returns 200 platform statistics', async ({ apiClient }) => {
    const svc = new UtilityService(apiClient);
    const res = await svc.stats();
    assertStatus(res, 200);
    const { valid, errors } = schemaValidator.validate(envelopeSchema, res.body);
    expect(valid, `Envelope schema invalid: ${JSON.stringify(errors)}`).toBe(true);
  });
});
