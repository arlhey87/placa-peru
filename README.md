# @arlhey87/placa-peru

Normalización, validación y clasificación de placas de rodaje de **Perú**. Equivalente a `patente-chilena-dv`, pero **sin dígito verificador**: la norma no lo define.
Sin dependencias; Node >= 18; incluye tipos de TypeScript. Misma lógica y vectores que la lib Elixir `ex_placa_peru`.

## Instalación
Requisitos: Node.js 18 o superior.

```bash
# desde npm (cuando esté publicado)
npm install @arlhey87/placa-peru

# o directamente desde GitHub, fijando la versión
npm install github:arlhey87/placa-peru#0.2.0
```

## Uso
```js
const { normalizar, clasificar, esValida, esCompatible, formatear } = require('@arlhey87/placa-peru');
// ESM / TypeScript: import { normalizar, clasificar, esValida, esCompatible, formatear } from '@arlhey87/placa-peru';

normalizar(' abc-0123 ');                // 'ABC0123'
clasificar('ABC-0123');                  // { placa: 'ABC0123', tipo: 'menor_nuevo', oficial: true, provisional: true, categoria: 'moto' }
clasificar('xx');                        // null
esValida('ABCDEF');                      // true  (tolerada)
esValida('ABCDEF', { estricto: true });  // false (solo formatos oficiales)
clasificar('C5-4481').categoria;         // 'moto' (la posición del guion desempata)
clasificar('C54-481').categoria;         // 'auto'
esCompatible('auto', 'moto');            // false ('indeterminada' encaja con cualquiera)
formatear('12345P');                     // '12-345P'   (null si no es válida)
```

| Función | Devuelve |
|---|---|
| `normalizar(entrada)` | Cadena en mayúsculas sin espacios, puntos ni guiones (`''` si es `null` o `undefined`) |
| `clasificar(entrada, { estricto })` | `{ placa, tipo, oficial, provisional, categoria }` o `null` |
| `esValida(entrada, { estricto })` | `true` o `false` |
| `esCompatible(categoria, esperada)` | `true` si la categoría de la placa encaja con la esperada (`'moto'` o `'auto'`); sin esperada siempre `true` |
| `formatear(entrada)` | La placa con guion (2-4 moto, 3-3 auto, 3-4 de 7 caracteres); sin guion si es ambigua; `null` si no es válida |

Ejemplo en un servidor Express: `if (!esValida(req.params.placa)) return res.status(400).json({ error: 'Placa inválida' });`.

## Categoría del vehículo (moto o auto)
`clasificar` devuelve también `categoria`, útil cuando el sistema distingue motos de autos:

| `categoria` | Cuándo |
|---|---|
| `moto` | `menor_2008`, `menor_nuevo`, `menor_excepcional`, la especial de 7 caracteres y los tolerados que solo encajan como moto (`1234A5`) |
| `auto` | `liviano_pesado`, la especial de 6 caracteres y los tolerados que solo encajan como auto (`ABCDEF`) |
| `indeterminada` | La placa de 6 caracteres encaja como las dos (`A12345`, `1A2345`) y la entrada no trae guion |

Si la entrada trae guion o espacio, su posición desempata las de 6 caracteres: `C5-4481` es moto (2+4) y `C54-481` es auto (3+3). `formatear` usa la misma pista.
Para comprobar la categoría esperada hay una función de compatibilidad: la `indeterminada` encaja con cualquiera.

## Arquitectura
Cómo se clasifica una placa (arriba) y cómo encajan los componentes (abajo). Los SVG están en [`docs/diagrams/`](docs/diagrams/) y se adaptan al tema claro u oscuro.

![Flujo de clasificación](docs/diagrams/arquitectura.svg)

![Componentes](docs/diagrams/componentes.svg)

## Formatos reconocidos
| Tipo | Ejemplos | Norma |
|---|---|---|
| `liviano_pesado` | `ABC-123`, `A1B-234` | DS 017-2008-MTC art. 9.2 (la serie alfanumérica no figura en el texto, pero circula) |
| `menor_2008` | `AB-1234` | DS 017-2008-MTC art. 9.1 |
| `menor_nuevo` (provisional) | `ABC-0123`, `XYZ-0001` | DS 021-2024-MTC art. 9.1 (categoría L, 7 caracteres) |
| `menor_excepcional` (provisional) | `12-345P`, `12-34AB` | RD 006-2026-MTC/18 |
| `especial` | `EPA-123`, `EEX-123`, `EPA-1234` | DS 017-2008-MTC art. 10 y DS 021-2024-MTC art. 10 |
| `tolerado` | `ABCDEF`, `ABC01L`, `123456`, `1234A5` | sin respaldo en el texto leído; `estricto` lo rechaza |

`formatear` pone guion según la categoría (2-4 moto, 3-3 auto, 3-4 de 7 caracteres); si es ambigua sale sin guion. El primer carácter de zona es cualquier letra salvo `E` y `Ñ`; los 4 dígitos
del formato nuevo pueden empezar con cero. **Cronología de las normas, regex, zonas y documentos descargados: [`docs/NORMATIVA.md`](docs/NORMATIVA.md).**

**Provisional** significa que la norma no cierra su vigencia: el formato de 7 caracteres se deduce vigente desde el 2026-12-01 y los excepcionales vencieron el 2026-11-30,
pero las placas ya entregadas siguen circulando.

## Pruebas
```bash
npm test
```
Los casos están en `source/__tests__/vectores.json` y son los mismos de `ex_placa_peru`.

## Licencia
[MIT](LICENSE): uso, copia, modificación y distribución libres, también en software comercial, conservando el aviso de copyright. Se ofrece «tal cual», sin garantía.
Los documentos de `docs/normativa/` son textos de normas legales peruanas, de acceso público en El Peruano y gob.pe; se incluyen como referencia y no forman parte de la licencia.
