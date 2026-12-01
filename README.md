# @arlhey87/placa-peru

Normalización, validación y clasificación de placas de rodaje de **Perú**. Equivalente a `patente-chilena-dv`, pero **sin dígito verificador**: la norma no lo define.
Sin dependencias; Node >= 18; incluye tipos de TypeScript. Misma lógica y vectores que la lib Elixir `ex_placa_peru`.

## Instalación
Requisitos: Node.js 18 o superior.

```bash
# desde npm (cuando esté publicado)
npm install @arlhey87/placa-peru

# o directamente desde GitHub, fijando la versión
npm install github:arlhey87/placa-peru#0.1.0
```

## Uso
```js
const { normalizar, clasificar, esValida, formatear } = require('@arlhey87/placa-peru');
// ESM / TypeScript: import { normalizar, clasificar, esValida, formatear } from '@arlhey87/placa-peru';

normalizar(' abc-0123 ');                // 'ABC0123'
clasificar('ABC-0123');                  // { placa: 'ABC0123', tipo: 'menor_nuevo', oficial: true, provisional: true }
clasificar('xx');                        // null
esValida('ABCDEF');                      // true  (tolerada)
esValida('ABCDEF', { estricto: true });  // false (solo formatos oficiales)
formatear('12345P');                     // '12-345P'   (null si no es válida)
```

| Función | Devuelve |
|---|---|
| `normalizar(entrada)` | Cadena en mayúsculas sin espacios, puntos ni guiones (`''` si es `null` o `undefined`) |
| `clasificar(entrada, { estricto })` | `{ placa, tipo, oficial, provisional }` o `null` |
| `esValida(entrada, { estricto })` | `true` o `false` |
| `formatear(entrada)` | La placa con guion (solo oficiales), o `null` si no es válida |

Ejemplo en un servidor Express: `if (!esValida(req.params.placa)) return res.status(400).json({ error: 'Placa inválida' });`.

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

`formatear` solo pone guion a las oficiales; las toleradas son ambiguas (3+3 o 2+4). El primer carácter de zona es cualquier letra salvo `E` y `Ñ`; los 4 dígitos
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
