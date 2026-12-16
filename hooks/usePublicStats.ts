import { useEffect, useState } from 'react';
import { FALLBACK_STATS, PublicStats, fetchPublicStats } from '../services/statsService';

/** Cifras de la portada: arranca con las fijas y las cambia por las reales al cargar. */
export function usePublicStats(): PublicStats {
  const [stats, setStats] = useState<PublicStats>(FALLBACK_STATS);

  useEffect(() => {
    let cancelled = false;
    fetchPublicStats().then((live) => {
      if (!cancelled && live) setStats(live);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return stats;
}
