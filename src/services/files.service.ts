import { ApiClient } from '../core/api-client';

/**
 * FilesService — covers multipart upload and CSV download.
 */
export class FilesService {
  private readonly client: ApiClient;

  constructor(client: ApiClient) {
    this.client = client;
  }

  async upload(filePath: string, fieldName = 'file') {
    const fs = await import('fs');
    const path = await import('path');
    const buffer = fs.readFileSync(filePath);
    const fileName = path.basename(filePath);
    return this.client.post('/files/upload', this.client.multipartBody([
      { name: fieldName, value: { name: fileName, mimeType: 'application/octet-stream', buffer } },
    ]));
  }

  async download(id: number | string) {
    return this.client.get(`/files/download/${id}`);
  }
}
