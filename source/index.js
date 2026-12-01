'use strict';
/**
 * Placas de rodaje de Perú. Normativa: DS 017-2008-MTC (arts. 9 y 10), DS 021-2024-MTC (formato 3+4 de la
 * categoría L), DS 021-2025-MTC y DS 021-2026-MTC (suspensión), RD 006-2026-MTC/18 y RD 0012-2026-MTC/18
 * (excepcionales). No existe dígito verificador. Los textos están en docs/normativa y el resumen en docs/NORMATIVA.md.
 *
 * El 1.er carácter de zona es cualquier letra salvo la E (reservada a las placas especiales) y la Ñ.
 */

// Orden = prioridad. Cada formato oficial con su tipo y si es provisional (vigencia deducida o vencida).
const OFICIALES = [
  { tipo: 'especial', re: /^E[A-Z]{2}[0-9]{3,4}$/, grupos: null, provisional: false },
  { tipo: 'menor_2008', re: /^[A-DF-Z][A-Z][0-9]{4}$/, grupos: [2, 4], provisional: false },
  // AB1234 encaja como menor_2008 y como serie alfanumérica de liviano (AB1-234): sin guion no se distinguen y gana menor_2008.
  // El art. 9.2 de 2008 habla de letras en el 2.º y 3.er carácter; las series alfanuméricas (A1B-234) circulan y se tratan como oficiales.
  { tipo: 'liviano_pesado', re: /^[A-DF-Z][A-Z0-9]{2}[0-9]{3}$/, grupos: [3, 3], provisional: false },
  // 3+4 de la categoría L: suspendido hasta el 30-11-2026; se deduce vigente desde el 01-12-2026.
  { tipo: 'menor_nuevo', re: /^[A-DF-Z][A-Z]{2}[0-9]{4}$/, grupos: [3, 4], provisional: true },
  // Excepcionales de menores (RD 006-2026-MTC/18): NN-NNXL; el 6.º es una letra de zona. Se acepta cualquier letra. Prorrogadas hasta el 30-11-2026.
  { tipo: 'menor_excepcional', re: /^[0-9]{4}[0-9A-Z][A-Z]$/, grupos: [2, 4], provisional: true },
];

// Formas de uso extendido que ninguna norma leída respalda; se aceptan por compatibilidad. Solo fuera del modo estricto.
const TOLERADOS = [
  /^[A-Z0-9]{3}[0-9]{3}$/,
  /^[A-Z]{3}[A-Z0-9]{3}$/,
  /^[0-9]{4}[A-Z][0-9]$/,
  /^[A-Z][0-9]{5}$/,
  /^[0-9][A-Z][0-9]{4}$/,
];

function normalizar(entrada) {
  if (entrada === null || entrada === undefined) return '';
  return String(entrada).replace(/[\s.\-]/g, '').toUpperCase();
}

function clasificar(entrada, opciones) {
  const placa = normalizar(entrada);
  if (!placa) return null;
  for (const f of OFICIALES) {
    if (f.re.test(placa)) return { placa, tipo: f.tipo, oficial: true, provisional: f.provisional };
  }
  if (!(opciones && opciones.estricto) && TOLERADOS.some((re) => re.test(placa))) {
    return { placa, tipo: 'tolerado', oficial: false, provisional: false };
  }
  return null;
}

function esValida(entrada, opciones) {
  return clasificar(entrada, opciones) !== null;
}

// Con guion solo las oficiales; las toleradas son ambiguas (3+3 o 2+4) y se devuelven sin guion.
function formatear(entrada) {
  const c = clasificar(entrada);
  if (!c) return null;
  if (!c.oficial) return c.placa;
  const f = OFICIALES.find((x) => x.tipo === c.tipo);
  const n = f.grupos ? f.grupos[0] : 3;
  return `${c.placa.slice(0, n)}-${c.placa.slice(n)}`;
}

module.exports = { normalizar, clasificar, esValida, formatear };
