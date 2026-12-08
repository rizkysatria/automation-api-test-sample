import { test } from '../../src/fixtures/test-fixtures';
import { FilesService } from '../../src/services/files.service';
import { assertStatus, assertStatusOneOf } from '../../src/assertions';

test.describe('Files (domain) — multipart upload and CSV download', () => {
  test('POST /files/upload accepts multipart file upload and returns 201', async ({ apiClient }) => {
    const svc = new FilesService(apiClient);
    const res = await svc.upload('tests/data/sample-upload.txt', 'file');
    assertStatus(res, 201);
  });

  test('GET /files/download/{id} returns a file (CSV) or 404', async ({ apiClient }) => {
    const svc = new FilesService(apiClient);
    const res = await svc.download(1);
    assertStatusOneOf(res, [200, 404]);
  });
});
