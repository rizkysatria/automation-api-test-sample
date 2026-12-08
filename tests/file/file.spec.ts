import { test, expect } from '../../src/fixtures/test-fixtures';
import { assertStatus } from '../../src/assertions';
import { FilesService } from '../../src/services/files.service';

test.describe('File tests — multipart upload and CSV download', () => {
  test('POST /files/upload accepts multipart file upload', async ({ apiClient }) => {
    const svc = new FilesService(apiClient);
    const res = await svc.upload('tests/data/sample-upload.txt', 'file');
    assertStatus(res, 201);
    expect(res.data).toHaveProperty('fileId');
    expect(res.data).toHaveProperty('status', 'stored');
  });

  test('GET /files/download/{id} returns a downloadable file', async ({ apiClient }) => {
    const svc = new FilesService(apiClient);
    const res = await svc.download(1);
    assertStatus(res, 200);
    // A download endpoint returns file content (non-JSON); body is raw text when not JSON.
    expect(res.body).toBeDefined();
  });
});
