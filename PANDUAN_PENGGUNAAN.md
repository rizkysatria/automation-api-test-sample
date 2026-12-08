# Panduan Penggunaan Framework API Automation (automation-api-test-sample)

Dokumen ini menjelaskan **cara kerja tes**, **hubungan antar folder**, dan **langkah-langkah membuat tes API baru** di framework ini.

---

## 1. Cara Kerja Tes (Ringkasan)

Setiap tes API di framework ini mengikuti alur berikut:

```text
Test Specification (tests/*.spec.ts)
        |
        v
Playwright Fixture (src/fixtures/test-fixtures.ts)
        |- apiClient  <-- Core API Client (src/core/api-client.ts)
        |- auth       <-- AuthManager (src/auth/auth-manager.ts)
        |
        v
Domain Service (src/services/*.service.ts)
        |
        v
HTTP Request lewat APIRequestContext (Playwright)
        |
        v
Response diverifikasi oleh:
        |- Reusable Assertions (src/assertions/api-assertions.ts)
        |- AJV JSON Schema (src/validation/schemas/*.json)
        |
        v
Laporan: Playwright HTML + JSON
```

### Alur detail
1. **Fixture (`test.extend`)** menyediakan `apiClient` dan `auth` ke setiap tes. `apiClient` adalah wrapper domain-free atas `APIRequestContext` Playwright.
2. **AuthManager** login sekali per worker menggunakan kredensial dari `.env` (`AUTH_EMAIL`, `AUTH_PASSWORD`), menyimpan access token, dan menyuntikkan header `Bearer` ke tiap request yang membutuhkannya.
3. **Domain Service** (mis. `UsersService`, `OrdersService`) mewarisi `BaseService` dan hanya menentukan `basePath`. Semua HTTP (GET/POST/PUT/PATCH/DELETE/bulk) dilakukan melalui `ApiClient`.
4. **Response** dari `ApiClient` sudah dinormalisasi ke bentuk `{ status, ok, data, meta, pagination, raw }` dan dicatat oleh `Logger`.
5. **Assertion & Schema Validation** memastikan status code, bentuk data, dan kepatuhan JSON Schema (AJV).
6. **Test Data** di-generate unik melalui `buildUser`, `buildProduct`, `buildEntity` agar tidak bentrok saat dijalankan paralel.


## 2. Hubungan Antar Folder

```
root/
├── playwright.config.ts          # Konfigurasi Playwright (baseURL, reporter, workers)
├── package.json                  # Dependensi + skrip npm
├── tsconfig.json                 # Konfigurasi TypeScript
├── .env.template                 # Template variabel lingkungan (jgn di-commit .env asli)
├── Jenkinsfile                   # Pipeline CI/CD
├── README.md                     # Panduan setup umum
│
├── openapi/
│   ├── endpoint-inventory.md     # Inventaris semua endpoint dari OpenAPI spec
│   └── coverage-mapping.md       # Pemetaan domain -> service -> tes
│
├── src/
│   ├── config/env.ts             # Env config (base URL dari OpenAPI, tidak hardcode)
│   ├── core/api-client.ts        # HTTP engine (APIRequestContext wrapper, bebas domain)
│   ├── auth/auth-manager.ts      # Manajemen JWT login/refresh/logout
│   ├── fixtures/test-fixtures.ts # Playwright fixtures (apiClient, auth)
│   ├── services/
│   │   ├── base-service.ts       # CRUD dasar yang diwarisi semua domain service
│   │   ├── users.service.ts      # Contoh domain service (hanya tentukan basePath)
│   │   ├── products.service.ts
│   │   ├── ... (19 domain service)
│   │   ├── simulation.service.ts # Endpoint simulator (4xx/5xx, delay, rate-limit, dll)
│   │   ├── files.service.ts      # Upload/download file
│   │   └── utility.service.ts    # /status, /stats
│   ├── validation/
│   │   ├── schema-validator.ts   # AJV validator (compile & cache)
│   │   └── schemas/              # JSON Schema (envelope, user, product, auth-tokens, dll)
│   ├── assertions/api-assertions.ts # Assertion reusable (status, schema, field, pagination)
│   ├── logging/logger.ts         # Structured logger (console + file opsional)
│   └── test-data/factories/index.ts # Factory payload unik + registry cleanup
│
└── tests/
    ├── pilot/                    # Tes pilot (Auth, Users, Products)
    ├── domains/                  # Tes semua 19 domain (1 file per domain)
    ├── negative/                 # Tes negatif (404, 401, 429, 500)
    ├── contract/                 # Tes kontrak (envelope + JSON Schema)
    ├── resilience/               # Tes ketahanan (retry, delay, rate-limit, error)
    ├── file/                     # Tes file (multipart upload, download)
    └── data/                     # Data fixture (contoh file upload)
```

### Tanggung jawab singkat per lapisan
| Folder/Berkas | Tanggung Jawab |
|---------------|----------------|
| `src/config/env.ts` | Satu-satunya tempat base URL di-resolve (dari OpenAPI). Tidak boleh hardcode di source lain. |
| `src/core/api-client.ts` | Layer HTTP terendah. Hanya transportasi, header, timeout, envelope parsing, dan logging. Tanpa logika bisnis domain. |
| `src/services/base-service.ts` | Kelas dasar untuk CRUD + bulk. Semua domain service mewarisi ini. |
| `src/services/*.service.ts` | Satu berkas per domain. Hanya deklarasi `basePath` dan metode domain-specific (jika ada). |
| `src/auth/auth-manager.ts` | Login, refresh, logout, dan injeksi header `Bearer`. Kredensial dari `.env`. |
| `src/fixtures/test-fixtures.ts` | Fixture Playwright yang menyediakan `apiClient` dan `auth` ke semua tes. |
| `src/validation/schema-validator.ts` | Validator AJV dengan caching compiled schema. |
| `src/validation/schemas/*.json` | JSON Schema untuk validasi respons. Skema tidak dikenal disimpan sebagai `generic-object.schema.json`. |
| `src/assertions/api-assertions.ts` | Helper assertion siap pakai (status, ok, schema, field, pagination, auth tokens). |
| `src/test-data/factories/index.ts` | Generator payload unik (`buildUser`, `buildProduct`, `buildEntity`) dan registry cleanup. |
| `src/logging/logger.ts` | Logging terstruktur ke console dan/atau file. |
| `tests/*/` | Berkas spesifikasi tes (`.spec.ts`). Tidak boleh men-duplikasi logika HTTP; gunakan service atau apiClient. |

## 3. Cara Membuat Tes API Baru

Berikut langkah-langkahnya. Asumsi: kamu ingin menambahi tes untuk domain baru atau menambahi cakupan di domain yang sudah ada.

### Langkah 1: Buat atau pilih Domain Service (jika belum ada)

Jika domain baru (mis. `Promo`):

```ts
// src/services/promos.service.ts
import { BaseService, type BaseServiceDependencies } from './base-service';

export class PromosService extends BaseService {
  constructor(deps: BaseServiceDependencies) {
    super(deps, '/promos');
  }
}
```

Tambahkan export di `src/services/index.ts`:

```ts
export { PromosService } from './promos.service';
```

Jika domain sudah ada (mis. `Users`), lewati langkah ini.

### Langkah 2: Buat JSON Schema (jika respons punya bentuk yang diketahui)

Buat file di `src/validation/schemas/`:

```json
{
  "$id": "promo.schema.json",
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "Promo",
  "type": "object",
  "required": ["id", "code", "discount"],
  "properties": {
    "id": { "type": "integer" },
    "code": { "type": "string" },
    "discount": { "type": "number" }
  },
  "additionalProperties": true
}
```

Jika bentuk respons belum diketahui / belum tersedia di OpenAPI, gunakan `generic-object.schema.json` dan jangan menduga field.

### Langkah 3: Buat Test Data Factory (opsional tapi disarankan)

Tambahkan generator di `src/test-data/factories/index.ts`:

```ts
export interface PromoPayload {
  code: string;
  discount: number;
  [key: string]: any;
}

export function buildPromo(overrides: Partial<PromoPayload> = {}): PromoPayload {
  const token = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return {
    code: `PROMO-${token}`,
    discount: 10,
    ...overrides,
  };
}
```

### Langkah 4: Buat Tes Specification

Buat file di folder yang sesuai:
- `tests/domains/promos.spec.ts` untuk tes fungsional domain
- `tests/negative/` untuk tes negatif
- `tests/contract/` untuk tes kontrak skema

Contoh spesifikasi baru:

```ts
import { test, expect } from '../../src/fixtures/test-fixtures';
import { PromosService } from '../../src/services/promos.service';
import { buildPromo } from '../../src/test-data/factories';
import {
  assertStatus,
  assertPaginatedList,
  assertHasField,
} from '../../src/assertions';
import { schemaValidator } from '../../src/validation';
import promoSchema from '../../src/validation/schemas/promo.schema.json';
import envelopeSchema from '../../src/validation/schemas/envelope.schema.json';

test.describe('Promos (domain baru)', () => {
  test('GET list returns paginated list', async ({ apiClient, auth }) => {
    const service = new PromosService({ client: apiClient, auth });
    const res = await service.list({ limit: 2 });
    assertStatus(res, 200);
    assertPaginatedList(res);
    const { valid, errors } = schemaValidator.validate(envelopeSchema, res.body);
    expect(valid, `Envelope invalid: ${JSON.stringify(errors)}`).toBe(true);
  });

  test('POST create returns 201', async ({ apiClient, auth }) => {
    const service = new PromosService({ client: apiClient, auth });
    const payload = buildPromo();
    const res = await service.create(payload);
    assertStatus(res, 201);
    assertHasField(res.data, 'id');
  });
});
```

**Aturan penting saat menulis tes:**
- Impor `test` dan `expect` dari `../../src/fixtures/test-fixtures`, **bukan langsung dari `@playwright/test`**, agar dapat fixture `apiClient` dan `auth`.
- Jangan menuliskan `request.fetch` atau `request.post` langsung di spesifikasi. Gunakan `service.list()`, `service.create()`, `service.getById()`, atau `apiClient.get/post/...`.
- Jangan hardcode kredensial atau token. Gunakan `auth` fixture.
- Untuk data tulis, gunakan factory (`buildUser`, `buildEntity`, dll.) agar unik per run.
- Jangan aktifkan retry otomatis untuk operasi yang mengubah state (POST/PUT/DELETE).

### Langkah 5: Jalankan Tes

```bash
# Tes satu berkas baru
npx playwright test tests/domains/promos.spec.ts

# Tes semua domain
npm run test:domains

# Semua tes paralel 2 worker
npm run test:all

# Type check sebelum commit
npm run lint
```

### Langkah 6: Lihat Laporan

```bash
# Buka HTML report terakhir
npm run report:open
```

Laporan JSON dihasilkan saat CI (`npm run test:ci`) dan tersimpan sebagai `report.json` dan folder `playwright-report/`.


## 4. Checklist Sebelum Commit / PR

- [ ] `npm run lint` bersih (tidak ada error TypeScript)
- [ ] Base URL tidak hardcode di source (pakai `env.apiBaseUrl`)
- [ ] Tidak ada kredensial/token hardcode
- [ ] Tes baru menggunakan fixture dari `src/fixtures/test-fixtures.ts`
- [ ] Logika HTTP ada di `ApiClient` atau domain service, tidak di dalam spec
- [ ] Payload tulis di-generate via factory (unik)
- [ ] JSON Schema baru disimpan di `src/validation/schemas/`
- [ ] Dokumentasi `openapi/coverage-mapping.md` diperbarui jika menambahi domain baru

---

Dokumen ini adalah panduan. Perbarui ketika struktur folder atau konvensi berubah.

