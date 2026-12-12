import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import { errorHandler } from '../src/middlewares/error.middleware.js';

describe('Middleware errorHandler: malformed JSON payload', () => {
  let server;
  let baseUrl;

  // Batas kecil (1kb) sengaja dipakai agar kasus `entity.too.large` dapat diuji
  // tanpa mengirim payload besar.
  const JSON_LIMIT = '1kb';

  before(async () => {
    const app = express();
    app.use(express.json({ limit: JSON_LIMIT }));
    app.post('/json', (req, res) => {
      res.json({ success: true, data: req.body });
    });
    app.use(errorHandler);

    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        baseUrl = `http://127.0.0.1:${server.address().port}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  test('mengembalikan HTTP 400 INVALID_JSON tanpa membocorkan stack trace saat body JSON rusak', async () => {
    const res = await fetch(`${baseUrl}/json`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{invalid-json',
    });
    const json = await res.json();

    assert.equal(res.status, 400);
    assert.equal(json.success, false);
    assert.equal(json.code, 'INVALID_JSON');
    assert.equal(json.errors, undefined);
    assert.match(json.message, /JSON tidak valid/i);
  });

  test('mengembalikan HTTP 413 PAYLOAD_TOO_LARGE saat body melebihi batas tanpa stack trace', async () => {
    const res = await fetch(`${baseUrl}/json`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      // JSON valid namun melampaui limit `express.json` (1kb).
      body: JSON.stringify({ data: 'a'.repeat(2048) }),
    });
    const json = await res.json();

    assert.equal(res.status, 413);
    assert.equal(json.success, false);
    assert.equal(json.code, 'PAYLOAD_TOO_LARGE');
    assert.equal(json.errors, undefined);
  });
});
