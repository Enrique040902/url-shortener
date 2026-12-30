import assert from "node:assert/strict";
import { after, describe, test } from "node:test";
import request from "supertest";
import app from "../src/app.js";
import db from "../src/db/connection.js";

describe('POST /v1/shorten', () => {
  // Probando un caso exitoso
  test('debería responder 201 y retornar shortCode cuando la URL es valida', async () => {
    const response = await request(app)
      .post('/v1/shorten')
      .send({ url: 'https://github.com' });

    assert.equal(response.status, 201);
    assert.ok(response.body.shortCode);
    assert.equal(response.body.longUrl, 'https://github.com/');
  });

  // El caso invalido o sin body
  test('Debería responder 400 ya que el body no esta o no esta la propiedad url', async () => {
    const response = await request(app)
      .post('/v1/shorten')
      .send({});

    assert.equal(response.status, 400);
  });

  test('debería responder con 400 por una URL mal formada', async () => {
    const response = await request(app)
      .post('/v1/shorten')
      .send({ url: 'esto-no-es-una-url' });

    assert.equal(response.status, 400);
  });
});

describe('GET /:shorten', () => {
  test('debería devolver 404 si el código no existe', async () => {
    const response = await request(app)
      .get('/no-existe');

    assert.equal(response.status, 404);
  });

  test('debería responder con status 307 y el header location con la URL original', async () => {
    const { body: { shortCode } } = await request(app)
      .post('/v1/shorten')
      .send({ url: 'https://github.com' });

    const response = await request(app)
      .get(`/${shortCode}`);

    assert.equal(response.status, 307);
    assert.equal(response.headers.location, 'https://github.com/');
  });
});



after(async () => {
  await db.end();
});