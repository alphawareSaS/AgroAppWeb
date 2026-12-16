import { supabase } from './supabaseClient';

/** Totales públicos que devuelve la función portada_cifras() de Supabase. */
export interface PublicStats {
  registrados: number;
  con_ganado: number;
  activos_30d: number;
  animales: number;
  paises: number;
}

/**
 * Cifras fijas (conteo del 16 dic 2026). Se muestran mientras carga
 * o si la consulta falla, para que la portada nunca quede vacía.
 */
export const FALLBACK_STATS: PublicStats = {
  registrados: 290,
  con_ganado: 71,
  activos_30d: 185,
  animales: 506,
  paises: 16,
};

/**
 * Redondea hacia abajo a la decena anterior para poder decir "más de":
 * 290 → 280, 71 → 70, 185 → 180. Por debajo de 10 deja el número tal cual.
 */
export const roundDownForMoreThan = (n: number): number =>
  n <= 10 ? n : Math.floor((n - 1) / 10) * 10;

const toNumber = (v: unknown): number | null => {
  const n = typeof v === 'string' ? Number(v) : v;
  return typeof n === 'number' && Number.isFinite(n) && n >= 0 ? n : null;
};

/** Pide las cifras a Supabase. Devuelve null si algo falla. */
export async function fetchPublicStats(): Promise<PublicStats | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase.rpc('portada_cifras');
    if (error || !data) return null;
    const row = Array.isArray(data) ? data[0] : data;
    if (!row) return null;
    const stats = {
      registrados: toNumber(row.registrados),
      con_ganado: toNumber(row.con_ganado),
      activos_30d: toNumber(row.activos_30d),
      animales: toNumber(row.animales),
      paises: toNumber(row.paises),
    };
    if (Object.values(stats).some((v) => v === null)) return null;
    return stats as PublicStats;
  } catch {
    return null;
  }
}
