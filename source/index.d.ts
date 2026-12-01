export type TipoPlaca =
  | 'liviano_pesado'
  | 'menor_2008'
  | 'menor_nuevo'
  | 'menor_excepcional'
  | 'especial'
  | 'tolerado';

export type Categoria = 'moto' | 'auto' | 'indeterminada';

export interface Opciones {
  /** Si es true, solo se aceptan los formatos oficiales (se rechazan los tolerados). */
  estricto?: boolean;
}

export interface Clasificacion {
  /** Placa normalizada: mayúsculas, sin espacios, puntos ni guiones. */
  placa: string;
  tipo: TipoPlaca;
  /** false solo para `tolerado`. */
  oficial: boolean;
  /** true si la vigencia del formato no está cerrada por la norma. */
  provisional: boolean;
  /** Categoría del vehículo; las de 6 caracteres ambiguas se desempatan con la posición del guion de la entrada. */
  categoria: Categoria;
}

export function normalizar(entrada: string | null | undefined): string;
export function clasificar(entrada: string | null | undefined, opciones?: Opciones): Clasificacion | null;
export function esValida(entrada: string | null | undefined, opciones?: Opciones): boolean;
/** ¿La categoría de la placa encaja con la esperada? `indeterminada` encaja con cualquiera; sin esperada siempre es true. */
export function esCompatible(categoria: Categoria, esperada?: 'moto' | 'auto' | null): boolean;
/** La placa con guion (2-4 moto, 3-3 auto, 3-4 de 7); sin guion si es ambigua; null si no es válida. */
export function formatear(entrada: string | null | undefined): string | null;
