export type TipoPlaca =
  | 'liviano_pesado'
  | 'menor_2008'
  | 'menor_nuevo'
  | 'menor_excepcional'
  | 'especial'
  | 'tolerado';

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
}

export function normalizar(entrada: string | null | undefined): string;
export function clasificar(entrada: string | null | undefined, opciones?: Opciones): Clasificacion | null;
export function esValida(entrada: string | null | undefined, opciones?: Opciones): boolean;
/** La placa con guion (solo las oficiales); null si no es válida. */
export function formatear(entrada: string | null | undefined): string | null;
