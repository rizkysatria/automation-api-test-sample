import { test, expect } from '../../src/fixtures/test-fixtures';
import { buildProduct } from '../../src/test-data/factories';
import { assertStatus, assertPaginatedList, assertHasField } from '../../src/assertions';
import { schemaValidator } from '../../src/validation';
import productSchema from '../../src/validation/schemas/product.schema.json';
import envelopeSchema from '../../src/validation/schemas/envelope.schema.json';

test.describe('Products (pilot)', () => {
  test('GET /products returns a paginated list matching envelope schema', async ({ apiClient }) => {
    const res = await apiClient.get('/products?limit=2');
    assertStatus(res, 200);
    assertPaginatedList(res);
    const { valid, errors } = schemaValidator.validate(envelopeSchema, res.body);
    expect(valid, `Envelope schema invalid: ${JSON.stringify(errors)}`).toBe(true);
  });

  test('GET /products/{id} returns a product matching the product schema', async ({ apiClient }) => {
    const res = await apiClient.get('/products/1');
    assertStatus(res, 200);
    assertHasField(res.data, 'id');
    assertHasField(res.data, 'sku');
    const { valid, errors } = schemaValidator.validate(productSchema, res.data);
    expect(valid, `Product schema invalid: ${JSON.stringify(errors)}`).toBe(true);
  });

  test('GET /products/{id} with unknown id returns 404', async ({ apiClient }) => {
    const res = await apiClient.get('/products/999999999');
    assertStatus(res, 404);
  });

  test('POST /products creates a product and returns 201', async ({ apiClient, auth }) => {
    const payload = buildProduct();
    const res = await apiClient.post('/products', {
      ...apiClient.jsonBody(payload),
      headers: { 'Content-Type': 'application/json', ...auth.bearerHeaders() },
    });
    assertStatus(res, 201);
    assertHasField(res.data, 'id');
  });

  test('GET /products supports sort and order query params', async ({ apiClient }) => {
    const res = await apiClient.get('/products', { params: { sort: 'price', order: 'desc', limit: 3 } });
    assertStatus(res, 200);
    assertPaginatedList(res);
  });
});
