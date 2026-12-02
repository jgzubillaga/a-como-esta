// Lógica compartida de tasas: normalización de fechas, vigencia y armado de la
// respuesta. Vive aquí para que getTasasVES, getHistorial e importHistorial
// usen exactamente las mismas reglas (sin cálculos duplicados).

export const FUENTES = {
  bcv: 'BCV',
  bcvCache: 'BCV (caché)',
  paralelo: 'Mercado paralelo',
  binance: 'Binance P2P',
  binanceAgregado: 'Binance P2P (vía CriptoYa)',
  binanceCache: 'Binance P2P (caché)',
};

export function normFecha(str: any): string {
  const m = String(str).match(/(\d{4})[-\/](\d{2})[-\/](\d{2})/);
  return m ? `${m[1]}-${m[2]}-${m[3]}` : String(str).slice(0, 10);
}

export function hoyCaracas(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Caracas' }).format(new Date());
}

export function resolver(historico: any[]) {
  // Ordenar por fecha efectiva de vigencia
  const ordenado = [...historico].sort(
    (a, b) => normFecha(a.fecha).localeCompare(normFecha(b.fecha))
  );
  const hoy = hoyCaracas();

  let vigente: any = null;
  let proxima: any = null;

  for (const item of ordenado) {
    const f = normFecha(item.fecha);
    if (f <= hoy) {
      // La tasa cuya fecha de vigencia es hoy o anterior → vigente
      vigente = item;
    } else if (!proxima) {
      // La primera fecha futura → próxima (próximo día hábil)
      proxima = item;
      break;
    }
  }

  // Caso extremo: todos los registros son futuros (no debería ocurrir)
  if (!vigente && ordenado.length > 0) {
    vigente = ordenado[0];
  }

  return { vigente, proxima };
}

// El euro BCV siempre cotiza por encima del dólar (paridad ~1,05–1,30).
// La fuente a veces entrega el euro sin el separador de miles
// ("1.006,00" → 1.006), así que lo reconstruimos cuando cae muy por debajo.
export function sanearEur(value: number | null | undefined, usdRef: number | null | undefined): number | null {
  if (value == null || !isFinite(value) || value <= 0) return null;
  if (!usdRef || !isFinite(usdRef) || usdRef <= 0) return value;
  if (value >= usdRef * 0.9) return value;
  for (const factor of [100, 1000, 10000]) {
    const candidato = value * factor;
    if (candidato >= usdRef * 0.95 && candidato <= usdRef * 2.5) return candidato;
  }
  return value;
}

export function median(nums: number[]): number {
  if (nums.length === 0) return 0;
  const sorted = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0
    ? sorted[mid]
    : (sorted[mid - 1] + sorted[mid]) / 2;
}

export interface DetalleFuente {
  value: number | null;
  fuente: string;
  actualizado: string | null;
  desdeCache?: boolean;
  stale?: boolean;
}

/**
 * Arma el bloque de una moneda con la procedencia real de cada dato.
 * - La brecha se calcula igual que siempre: (referencia - BCV) / BCV * 100.
 * - `brechaFuente` dice qué referencia se usó de verdad (Binance P2P o paralelo),
 *   nunca la esperada.
 */
export function buildCurrency(bcv: any, paralelo: DetalleFuente | null, p2p: any) {
  if (!bcv) return null;

  const bcvVigente = bcv.vigente;
  const ref = p2p?.median ?? paralelo?.value ?? null;
  const brecha = ref != null && bcvVigente ? ((ref - bcvVigente) / bcvVigente) * 100 : null;
  const variacion = bcv.proxima != null && bcvVigente
    ? ((bcv.proxima - bcvVigente) / bcvVigente) * 100
    : null;

  const brechaFuente = brecha == null ? null : (p2p?.median != null ? 'Binance P2P' : 'paralelo');

  return {
    vigente: bcv.vigente,
    vigenteFecha: bcv.vigenteFecha,
    proxima: bcv.proxima,
    proximaFecha: bcv.proximaFecha,
    paralelo: paralelo?.value ?? undefined,
    paraleloDetalle: paralelo || null,
    brecha,
    brechaFuente,
    brechaLabel: brechaFuente ? `Brecha BCV vs ${brechaFuente}` : null,
    bcvFuente: bcv.fuente,
    bcvActualizado: bcv.actualizado ?? null,
    bcvConsultado: bcv.consultado ?? null,
    bcvStale: !!bcv.stale,
    bcvDesdeCache: !!bcv.desdeCache,
    bcvVariacion: variacion,
    p2p: p2p || null,
  };
}