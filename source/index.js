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
  { tipo: 'especial', re: /^E[A-Z]{2}[0-9]{3,4}$/, provisional: false },
  { tipo: 'menor_2008', re: /^[A-DF-Z][A-Z][0-9]{4}$/, provisional: false },
  // AB1234 encaja como menor_2008 y como serie alfanumérica de liviano (AB1-234): sin guion no se distinguen y gana menor_2008.
  // El art. 9.2 de 2008 habla de letras en el 2.º y 3.er carácter; las series alfanuméricas (A1B-234) circulan y se tratan como oficiales.
  { tipo: 'liviano_pesado', re: /^[A-DF-Z][A-Z0-9]{2}[0-9]{3}$/, provisional: false },
  // 3+4 de la categoría L: suspendido hasta el 30-11-2026; se deduce vigente desde el 01-12-2026.
  { tipo: 'menor_nuevo', re: /^[A-DF-Z][A-Z]{2}[0-9]{4}$/, provisional: true },
  // Excepcionales de menores (RD 006-2026-MTC/18): NN-NNXL; el 6.º es una letra de zona. Se acepta cualquier letra. Prorrogadas hasta el 30-11-2026.
  { tipo: 'menor_excepcional', re: /^[0-9]{4}[0-9A-Z][A-Z]$/, provisional: true },
];

// Formas de uso extendido que ninguna norma leída respalda; se aceptan por compatibilidad. Solo fuera del modo estricto.
const TOLERADOS = [
  /^[A-Z0-9]{3}[0-9]{3}$/,
  /^[A-Z]{3}[A-Z0-9]{3}$/,
  /^[0-9]{4}[A-Z][0-9]$/,
  /^[A-Z][0-9]{5}$/,
  /^[0-9][A-Z][0-9]{4}$/,
];

// Familias de 6 caracteres para decidir la categoría de un tolerado: si encaja en las dos es indeterminada.
const FAMILIA_MOTO = [
  /^[0-9]{4}[A-Z]{2}$/, /^[A-Z]{2}[0-9]{4}$/, /^[0-9]{5}[A-Z]$/, /^[0-9]{4}[A-Z][0-9]$/, /^[A-Z][0-9]{5}$/, /^[0-9][A-Z][0-9]{4}$/,
];
const FAMILIA_AUTO = [/^[A-Z0-9]{3}[0-9]{3}$/, /^[A-Z]{3}[A-Z0-9]{3}$/];

function normalizar(entrada) {
  if (entrada === null || entrada === undefined) return '';
  return String(entrada).replace(/[\s.\-]/g, '').toUpperCase();
}

// Posición del guion o del espacio de la entrada como pista para las placas de 6 caracteres ambiguas:
// «C5-4481» es moto (2+4) y «C54-481» es auto (3+3).
function pista(entrada, placa) {
  if (placa.length !== 6) return null;
  const m = /^\s*([A-Za-z0-9]+)[-\s]+([A-Za-z0-9]+)\s*$/.exec(String(entrada));
  if (!m || m[1].length + m[2].length !== 6) return null;
  if (m[1].length === 2) return 'moto';
  return m[1].length === 3 ? 'auto' : null;
}

function categoriaDe(placa, tipo) {
  if (tipo === 'especial') return placa.length === 7 ? 'moto' : 'auto';
  if (tipo === 'menor_2008' || tipo === 'menor_nuevo' || tipo === 'menor_excepcional') return 'moto';
  if (tipo === 'liviano_pesado') return /^[0-9]{2}/.test(placa.slice(1, 3)) ? 'indeterminada' : 'auto';
  const moto = FAMILIA_MOTO.some((re) => re.test(placa));
  const auto = FAMILIA_AUTO.some((re) => re.test(placa));
  if (moto && auto) return 'indeterminada';
  return moto ? 'moto' : 'auto';
}

function clasificar(entrada, opciones) {
  const placa = normalizar(entrada);
  if (!placa) return null;
  let tipo = null;
  let oficial = false;
  let provisional = false;
  const f = OFICIALES.find((x) => x.re.test(placa));
  if (f) {
    tipo = f.tipo; oficial = true; provisional = f.provisional;
  } else if (!(opciones && opciones.estricto) && TOLERADOS.some((re) => re.test(placa))) {
    tipo = 'tolerado';
  } else {
    return null;
  }
  let categoria = categoriaDe(placa, tipo);
  if (categoria === 'indeterminada') categoria = pista(entrada, placa) || categoria;
  return { placa, tipo, oficial, provisional, categoria };
}

function esValida(entrada, opciones) {
  return clasificar(entrada, opciones) !== null;
}

// ¿La categoría de la placa es compatible con la esperada ('moto' o 'auto')? La indeterminada encaja con cualquiera.
function esCompatible(categoria, esperada) {
  if (!esperada || categoria === 'indeterminada') return true;
  return categoria === esperada;
}

// Con guion: 3-4 en las de 7; 3-3 en las especiales de 6; en las de 6 caracteres, 2-4 si la categoría es moto y 3-3 si es auto.
// Una placa tolerada de categoría indeterminada es ambigua y se devuelve sin guion; una oficial indeterminada sale 3-3.
function formatear(entrada) {
  const c = clasificar(entrada);
  if (!c) return null;
  const p = c.placa;
  let n = null;
  if (p.length === 7 || c.tipo === 'especial') n = 3;
  else if (c.categoria === 'moto') n = 2;
  else if (c.categoria === 'auto' || c.oficial) n = 3;
  return n === null ? p : `${p.slice(0, n)}-${p.slice(n)}`;
}

module.exports = { normalizar, clasificar, esValida, esCompatible, formatear };
