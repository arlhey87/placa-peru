'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { normalizar, clasificar, esValida, formatear } = require('../index');
const v = require('./vectores.json');

test('normalizar', () => {
  for (const [entrada, esperado] of v.normalizar) assert.equal(normalizar(entrada), esperado, entrada);
});

test('normalizar tolera null y undefined', () => {
  assert.equal(normalizar(null), '');
  assert.equal(normalizar(undefined), '');
});

for (const c of v.clasificar) {
  test(`clasificar ${c.entrada}`, () => {
    assert.deepEqual(clasificar(c.entrada), {
      placa: c.placa, tipo: c.tipo, oficial: c.oficial, provisional: c.provisional,
    });
    assert.equal(formatear(c.entrada), c.formato);
  });
}

test('invalidas', () => {
  for (const e of v.invalidas) {
    assert.equal(clasificar(e), null, String(e));
    assert.equal(esValida(e), false, String(e));
    assert.equal(formatear(e), null, String(e));
  }
});

test('modo estricto solo admite formatos oficiales', () => {
  for (const e of v.estrictoInvalidas) assert.equal(esValida(e, { estricto: true }), false, e);
  for (const e of v.estrictoValidas) assert.equal(esValida(e, { estricto: true }), true, e);
});

test('sin estricto, los tolerados son validos', () => {
  for (const e of v.estrictoInvalidas) assert.equal(esValida(e), true, e);
});
