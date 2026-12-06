/**
 * Integrasi filter tanggal jejak audit (Phase C).
 *
 * Menguji perilaku end-to-end `GET /admin/audit-logs` dan
 * `GET /admin/audit-logs/export`:
 *   - rentang `YYYY-MM-DD` mengikuti hari kalender WIB, bukan UTC;
 *   - batas awal/akhir inklusif (00:00:00.000 – 23:59:59.999 WIB);
 *   - alias `from`/`to` setara dengan `startDate`/`endDate`;
 *   - nama kanonik diprioritaskan bila kanonik dan alias dikirim bersamaan;
 *   - ISO ber-offset dihormati apa adanya;
 *   - rentang terbalik dan tanggal invalid ditolak `400`;
 *   - ekspor CSV menghormati filter tanggal yang sama.
 */

import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';
import prisma from '../src/config/prisma.js';

describe('Integrasi filter tanggal jejak audit', () => {
  let server;
  let baseUrl;
  let adminToken;

  const suffix = `${Date.now()}`.slice(-6);
  const action = `TEST_DATEFILTER_${suffix}`;

  /**
   * Baris audit pada batas dan di luar rentang 1 November 2026 (WIB).
   * `created_at` diisi eksplisit agar batas hari dapat diuji deterministik.
   */
  const fixtures = [
    { entityId: 'before-range', at: '2026-10-31T23:59:59.999+07:00' },
    { entityId: 'start-boundary', at: '2026-11-01T00:00:00.000+07:00' },
    { entityId: 'early-wib', at: '2026-11-01T00:30:00.000+07:00' },
    { entityId: 'mid-wib', at: '2026-11-01T06:30:00.000+07:00' },
    { entityId: 'end-boundary', at: '2026-11-01T23:59:59.999+07:00' },
    { entityId: 'after-range', at: '2026-11-02T00:00:00.000+07:00' },
  ];

  const expectedInRange = ['start-boundary', 'early-wib', 'mid-wib', 'end-boundary'];
  const sortedExpectedInRange = [...expectedInRange].sort();

  const request = (path, { token = adminToken } = {}) =>
    fetch(`${baseUrl}${path}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });

  async function listEntityIds(query) {
    const response = await request(`/api/admin/audit-logs?action=${action}&limit=100&${query}`);
    assert.equal(response.status, 200, `Query gagal: ${query}`);
    const body = await response.json();
    return {
      total: body.meta.total,
      entityIds: body.data.map((row) => row.entity_id).sort(),
    };
  }

  before(async () => {
    await prisma.auditLog.deleteMany({ where: { action: { startsWith: 'TEST_DATEFILTER_' } } });

    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        baseUrl = `http://127.0.0.1:${server.address().port}`;
        resolve();
      });
    });

    const login = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'admin', password: 'password123' }),
    });
    const loginBody = await login.json();
    assert.equal(login.status, 200, `Login admin gagal: ${loginBody.message}`);
    adminToken = loginBody.data.accessToken;

    await prisma.auditLog.createMany({
      data: fixtures.map((fixture) => ({
        action,
        entity: 'users',
        entity_id: fixture.entityId,
        created_at: new Date(fixture.at),
      })),
    });
  });

  after(async () => {
    await prisma.auditLog.deleteMany({ where: { action: { startsWith: 'TEST_DATEFILTER_' } } });
    if (server) await new Promise((resolve) => server.close(resolve));
  });

  test('rentang tanggal kanonik memakai batas hari WIB dan inklusif', async () => {
    const result = await listEntityIds('startDate=2026-11-01&endDate=2026-11-01');
    assert.equal(result.total, expectedInRange.length);
    assert.deepEqual(result.entityIds, sortedExpectedInRange);
  });

  test('alias from/to menghasilkan set yang sama dengan kanonik', async () => {
    const result = await listEntityIds('from=2026-11-01&to=2026-11-01');
    assert.equal(result.total, expectedInRange.length);
    assert.deepEqual(result.entityIds, sortedExpectedInRange);
  });

  test('nama kanonik diprioritaskan saat kanonik dan alias dikirim bersamaan', async () => {
    const result = await listEntityIds(
      'startDate=2026-11-01&endDate=2026-11-01&from=2026-10-01&to=2026-10-31'
    );
    assert.equal(result.total, expectedInRange.length);
    assert.deepEqual(result.entityIds, sortedExpectedInRange);
  });

  test('nilai ISO ber-offset dihormati apa adanya', async () => {
    const result = await listEntityIds(
      'startDate=2026-10-31T17:00:00.000Z&endDate=2026-11-01T16:59:59.999Z'
    );
    assert.equal(result.total, expectedInRange.length);
    assert.deepEqual(result.entityIds, sortedExpectedInRange);
  });

  test('tanggal di luar rentang tidak ikut terambil', async () => {
    const result = await listEntityIds('startDate=2026-11-01&endDate=2026-11-01');
    assert.equal(result.entityIds.includes('before-range'), false);
    assert.equal(result.entityIds.includes('after-range'), false);
  });

  test('rentang terbalik ditolak 400 pada daftar', async () => {
    const response = await request(
      `/api/admin/audit-logs?startDate=2026-11-30&endDate=2026-11-01`
    );
    assert.equal(response.status, 400);
    const body = await response.json();
    assert.ok(
      body.errors?.some((error) => /Rentang tanggal tidak valid/.test(error.message)),
      'Pesan validasi rentang tanggal harus tersedia pada detail error'
    );
  });

  test('tanggal invalid ditolak 400 pada daftar', async () => {
    const response = await request(`/api/admin/audit-logs?from=bukan-tanggal`);
    assert.equal(response.status, 400);
  });

  test('ekspor CSV menghormati filter tanggal yang sama', async () => {
    const response = await request(
      `/api/admin/audit-logs/export?action=${action}&from=2026-11-01&to=2026-11-01`
    );
    assert.equal(response.status, 200);
    const csv = await response.text();

    for (const entityId of expectedInRange) {
      assert.ok(csv.includes(entityId), `CSV harus memuat ${entityId}`);
    }
    assert.equal(csv.includes('before-range'), false);
    assert.equal(csv.includes('after-range'), false);
  });

  test('ekspor CSV menolak rentang terbalik dengan 400', async () => {
    const response = await request(
      `/api/admin/audit-logs/export?from=2026-11-30&to=2026-11-01`
    );
    assert.equal(response.status, 400);
  });
});
