import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { generateShortUrl } from '../src//services/shortenerService.js';
import { DuplicateShortCodeError, MaxAttemptsError } from '../src/errors/errors.js';

describe('Shortener Service - Manejor de colisiones (Unitario)', () => {
  test('debe de reintentar y tener exito al 3er intento tras dos colisiones', async () => {
    let attempts = 0;

    const fakeModel = () => {
      attempts++;

      if (attempts < 3) {
        throw new DuplicateShortCodeError('Simulated Coalition');
      }

      return {
        rows: [{ short_code: "code123", long_url: "https://example.com" }]
      };
    };

    const result = await generateShortUrl('https://example.com', fakeModel);

    assert.equal(attempts, 3, 'El servicio debió llamar exactamente el módelo 3 veces.');
    assert.equal(result.shortCode, 'code123');
  });

  test('debería llegar al tope de intentos', async () => {
    let attempts = 0;

    const fakeModel = () => {
      attempts++;
      throw new DuplicateShortCodeError('Coalition')
    };

    await assert.rejects(
      async () => {
        await generateShortUrl('https://example.com', fakeModel);
      },
      (err) => {
        assert.equal(err.name, 'MaxAttemptsError');
        return true;
      }
    );

    assert.equal(attempts, 5, 'El servicio debió reintentar a tope y lanzar la excepción de maximos intentos.');
  });

  test('No debe reintentar otros errores, el intento debe ser 1', async () => {
    let attempts = 0;

    const fakeModel = () => {
      attempts++;
      throw new Error('Database connection lost');
    };

    await assert.rejects(
      async () => {
        await generateShortUrl('https://example.com', fakeModel);
      },
      err => {
        assert.equal(err.name, 'Error');
        return true;
      }
    );

    assert.equal(attempts, 1, 'El servicio ya no debe reintentar otros errores');
  });
});

describe('Validación de URLs (Tabla de casos) - Edge Cases', () => {
  const invalidCases = [
    { url: 'ftp://servidor.com', razon: 'Protocolo no permitido (ftp)' },
    { url: 'http://', razon: 'Sin dominio' },
    { url: 'javascript:alert(1)', razon: 'Ataque XSS' },
    { url: 'esto no es una url', razon: 'Texto plano sin formato' },
    { url: '', razon: 'Cadena vacía' }
  ];

  for (const invalidCase of invalidCases) {
    test(`Debería rechasar el caso invalido por ${invalidCase.razon}`, async () => {
      await assert.rejects(
        async () => {
          await generateShortUrl(invalidCase);
        },
        { name: 'InvalidURLError' }
      );
    });
  };
});