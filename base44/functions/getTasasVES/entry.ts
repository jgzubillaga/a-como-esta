import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

function normFecha(str: string): string {
  const m = String(str).match(/(\d{4})[-\/](\d{2})[-\/](\d{2})/);
  return m ? `${m[1]}-${m[2]}-${m[3]}` : String(str).slice(0, 10);
}

function hoyCaracas(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Caracas' }).format(new Date());
}

function nowISO(): string {
  return new Date().toISOString();
}

function resolver(historico: any[]) {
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
function sanearEur(value: number | null | undefined, usdRef: number | null | undefined): number | null {
  if (value == null || !isFinite(value) || value <= 0) return null;
  if (!usdRef || !isFinite(usdRef) || usdRef <= 0) return value;
  if (value >= usdRef * 0.9) return value;
  for (const factor of [100, 1000, 10000]) {
    const candidato = value * factor;
    if (candidato >= usdRef * 0.95 && candidato <= usdRef * 2.5) return candidato;
  }
  return value;
}

function median(nums: number[]): number {
  if (nums.length === 0) return 0;
  const sorted = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0
    ? sorted[mid]
    : (sorted[mid - 1] + sorted[mid]) / 2;
}

async function fetchBinanceP2P(tradeType: string): Promise<number[]> {
  const res = await fetch('https://www.binance.com/bapi/c2c/v2/friendly/c2c/adv/search', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Accept': '*/*',
      'Accept-Language': 'es-VE,es;q=0.9,en;q=0.8',
      'Origin': 'https://www.binance.com',
      'Referer': 'https://www.binance.com/',
    },
    body: JSON.stringify({
      fiat: 'VES',
      page: 1,
      rows: 20,
      asset: 'USDT',
      tradeType,
      countries: [],
      proMerchantAds: false,
      publisherType: null,
      payTypes: [],
    }),
    signal: AbortSignal.timeout(12000),
  });
  if (!res.ok) throw new Error(`Binance P2P ${tradeType} HTTP ${res.status}`);
  const json = await res.json();
  const prices: number[] = (json.data || [])
    .map((item: any) => parseFloat(item?.adv?.price))
    .filter((p: number) => !isNaN(p) && p > 0);
  return prices;
}

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const now = nowISO();
    const today = hoyCaracas();

    // Fetch all sources in parallel
    const [usdParRes, usdHistRes, eurHistRes, eurListRes, binanceBuyRes, binanceSellRes] =
      await Promise.allSettled([
        fetch('https://ve.dolarapi.com/v1/dolares/paralelo', { signal: AbortSignal.timeout(10000) }),
        fetch('https://ve.dolarapi.com/v1/historicos/dolares/oficial', { signal: AbortSignal.timeout(10000) }),
        fetch('https://ve.dolarapi.com/v1/historicos/euros/oficial', { signal: AbortSignal.timeout(10000) }),
        fetch('https://ve.dolarapi.com/v1/euros', { signal: AbortSignal.timeout(10000) }),
        fetchBinanceP2P('BUY'),
        fetchBinanceP2P('SELL'),
      ]);

    // --- BCV data (dolarapi.com) ---
    let bcvUsd: any = null;
    let bcvEur: any = null;
    let paraleloUsd: number | null = null;
    let paraleloEur: number | null = null;
    let bcvStale = false;

    if (usdParRes.status === 'fulfilled' && usdParRes.value.ok && usdHistRes.status === 'fulfilled' && usdHistRes.value.ok) {
      const usdParalelo = await usdParRes.value.json();
      const usdHist = await usdHistRes.value.json();
      const usdResuelto = resolver(usdHist);
      const usdVigente = usdResuelto.vigente.promedio ?? usdResuelto.vigente.venta;
      paraleloUsd = usdParalelo.promedio ?? usdParalelo.venta;
      bcvUsd = {
        vigente: usdVigente,
        vigenteFecha: usdResuelto.vigente.fecha,
        proxima: usdResuelto.proxima ? usdResuelto.proxima.promedio ?? usdResuelto.proxima.venta : null,
        proximaFecha: usdResuelto.proxima?.fecha || null,
        fuente: 'BCV (dolarapi.com)',
        actualizado: now,
        stale: false,
      };
      storeSnapshot(base44, 'bcv', 'usd', 'vigente', usdVigente, normFecha(usdResuelto.vigente.fecha), now);
      if (usdResuelto.proxima) {
        storeSnapshot(base44, 'bcv', 'usd', 'proxima',
          usdResuelto.proxima.promedio ?? usdResuelto.proxima.venta,
          normFecha(usdResuelto.proxima.fecha), now);
      }
      storeSnapshot(base44, 'paralelo', 'usd', 'paralelo', paraleloUsd, today, now);
    } else {
      bcvStale = true;
    }

    if (eurListRes.status === 'fulfilled' && eurListRes.value.ok && eurHistRes.status === 'fulfilled' && eurHistRes.value.ok) {
      const eurList = await eurListRes.value.json();
      const eurHist = await eurHistRes.value.json();
      const eurParalelo =
        eurList.find((x: any) => /paralelo|yadio/i.test(x.fuente || '')) ||
        eurList[1] || eurList[0];
      const eurResuelto = resolver(eurHist);
      const usdRef = bcvUsd?.vigente ?? null;
      const eurVigente = sanearEur(eurResuelto.vigente.promedio ?? eurResuelto.vigente.venta, usdRef);
      const eurProxima = eurResuelto.proxima
        ? sanearEur(eurResuelto.proxima.promedio ?? eurResuelto.proxima.venta, usdRef)
        : null;
      paraleloEur = eurParalelo.promedio ?? eurParalelo.venta;
      bcvEur = {
        vigente: eurVigente,
        vigenteFecha: eurResuelto.vigente.fecha,
        proxima: eurProxima,
        proximaFecha: eurResuelto.proxima?.fecha || null,
        fuente: 'BCV (dolarapi.com)',
        actualizado: now,
        stale: false,
      };
      if (eurVigente != null) {
        storeSnapshot(base44, 'bcv', 'eur', 'vigente', eurVigente, normFecha(eurResuelto.vigente.fecha), now);
      }
      if (eurResuelto.proxima && eurProxima != null) {
        storeSnapshot(base44, 'bcv', 'eur', 'proxima', eurProxima,
          normFecha(eurResuelto.proxima.fecha), now);
      }
      storeSnapshot(base44, 'paralelo', 'eur', 'paralelo', paraleloEur, today, now);
    }

    // If BCV failed, load from cache
    if (bcvStale) {
      const cached = await loadCachedBcv(base44);
      if (cached.usd) bcvUsd = { ...cached.usd, stale: true };
      if (cached.eur) {
        const usdRef = cached.usd?.vigente ?? bcvUsd?.vigente ?? null;
        bcvEur = {
          ...cached.eur,
          vigente: sanearEur(cached.eur.vigente, usdRef),
          proxima: sanearEur(cached.eur.proxima, usdRef),
          stale: true,
        };
      }
      if (cached.paraleloUsd != null) paraleloUsd = cached.paraleloUsd;
      if (cached.paraleloEur != null) paraleloEur = cached.paraleloEur;
    }

    // --- P2P data (Binance, fallback to paralelo) ---
    let p2pUsd: any = null;

    if (binanceBuyRes.status === 'fulfilled' && binanceSellRes.status === 'fulfilled') {
      const buyPrices = binanceBuyRes.value;
      const sellPrices = binanceSellRes.value;
      if (buyPrices.length > 0 && sellPrices.length > 0) {
        const buyMed = median(buyPrices);
        const sellMed = median(sellPrices);
        const allMed = median([...buyPrices, ...sellPrices]);
        p2pUsd = {
          buy: buyMed,
          sell: sellMed,
          median: allMed,
          fuente: 'Binance P2P USDT/VES',
          actualizado: now,
          stale: false,
        };
        storeSnapshot(base44, 'binance_p2p', 'usd', 'p2p_buy', buyMed, today, now);
        storeSnapshot(base44, 'binance_p2p', 'usd', 'p2p_sell', sellMed, today, now);
        storeSnapshot(base44, 'binance_p2p', 'usd', 'p2p_median', allMed, today, now);
      }
    }

    // Fallback: use paralelo as P2P reference
    if (!p2pUsd && paraleloUsd != null) {
      const cachedBinance = await loadCachedBinance(base44);
      if (cachedBinance) {
        p2pUsd = { ...cachedBinance, stale: true };
      } else {
        p2pUsd = {
          buy: paraleloUsd,
          sell: paraleloUsd,
          median: paraleloUsd,
          fuente: 'Paralelo (dolarapi.com)',
          actualizado: now,
          stale: false,
        };
      }
    }

    // --- Build response ---
    const buildCurrency = (bcv: any, paralelo: number | null, p2p: any) => {
      if (!bcv) return null;
      const bcvVigente = bcv.vigente;
      const ref = p2p?.median ?? paralelo;
      const brecha = ref != null && bcvVigente ? ((ref - bcvVigente) / bcvVigente) * 100 : null;
      const variacion = bcv.proxima != null && bcvVigente
        ? ((bcv.proxima - bcvVigente) / bcvVigente) * 100
        : null;
      return {
        vigente: bcv.vigente,
        vigenteFecha: bcv.vigenteFecha,
        proxima: bcv.proxima,
        proximaFecha: bcv.proximaFecha,
        paralelo: paralelo ?? undefined,
        brecha,
        bcvFuente: bcv.fuente,
        bcvActualizado: bcv.actualizado,
        bcvStale: bcv.stale,
        bcvVariacion: variacion,
        p2p: p2p || null,
      };
    };

    return Response.json({
      timestamp: now,
      usd: buildCurrency(bcvUsd, paraleloUsd, p2pUsd),
      eur: buildCurrency(bcvEur, paraleloEur, null),
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}

function storeSnapshot(base44: any, source: string, currency: string, rate_type: string, value: number, fecha: string, fetched_at: string) {
  // Usar upsert para evitar duplicados: clave única por (source, currency, rate_type, fecha)
  base44.asServiceRole.entities.RateSnapshot.upsert(
    [{ source, currency, rate_type, value, fecha, fetched_at }],
    { key: ['source', 'currency', 'rate_type', 'fecha'] }
  ).catch(() => {});
}

async function loadCachedBcv(base44: any) {
  try {
    // Cargar snapshots BCV recientes y deduplicar por fecha efectiva
    const loadHist = async (currency: string) => {
      const { items } = await base44.asServiceRole.entities.RateSnapshot.filter(
        { source: 'bcv', currency, rate_type: { $in: ['vigente', 'proxima'] } },
        { sort: '-fetched_at', limit: 100 }
      );
      const byDate: Record<string, any> = {};
      for (const item of items) {
        const d = normFecha(item.fecha);
        if (!d) continue;
        if (!byDate[d] || item.fetched_at > byDate[d].fetched_at) {
          byDate[d] = item;
        }
      }
      return Object.values(byDate);
    };

    // Aplicar la misma lógica de vigencia por fecha efectiva
    const usdResuelto = resolver(await loadHist('usd'));
    const eurResuelto = resolver(await loadHist('eur'));

    const usd = usdResuelto.vigente ? {
      vigente: usdResuelto.vigente.value,
      vigenteFecha: usdResuelto.vigente.fecha,
      proxima: usdResuelto.proxima?.value ?? null,
      proximaFecha: usdResuelto.proxima?.fecha ?? null,
      fuente: 'BCV (caché)',
      actualizado: usdResuelto.vigente.fetched_at,
    } : null;

    const eur = eurResuelto.vigente ? {
      vigente: eurResuelto.vigente.value,
      vigenteFecha: eurResuelto.vigente.fecha,
      proxima: eurResuelto.proxima?.value ?? null,
      proximaFecha: eurResuelto.proxima?.fecha ?? null,
      fuente: 'BCV (caché)',
      actualizado: eurResuelto.vigente.fetched_at,
    } : null;

    const { items: parUsd } = await base44.asServiceRole.entities.RateSnapshot.filter(
      { source: 'paralelo', currency: 'usd', rate_type: 'paralelo' },
      { sort: '-fetched_at', limit: 1 }
    );
    const { items: parEur } = await base44.asServiceRole.entities.RateSnapshot.filter(
      { source: 'paralelo', currency: 'eur', rate_type: 'paralelo' },
      { sort: '-fetched_at', limit: 1 }
    );

    return {
      usd, eur,
      paraleloUsd: parUsd[0]?.value ?? null,
      paraleloEur: parEur[0]?.value ?? null,
    };
  } catch {
    return { usd: null, eur: null, paraleloUsd: null, paraleloEur: null };
  }
}

async function loadCachedBinance(base44: any) {
  try {
    const { items: med } = await base44.asServiceRole.entities.RateSnapshot.filter(
      { source: 'binance_p2p', currency: 'usd', rate_type: 'p2p_median' },
      { sort: '-fetched_at', limit: 1 }
    );
    if (!med[0]) return null;
    const { items: buy } = await base44.asServiceRole.entities.RateSnapshot.filter(
      { source: 'binance_p2p', currency: 'usd', rate_type: 'p2p_buy' },
      { sort: '-fetched_at', limit: 1 }
    );
    const { items: sell } = await base44.asServiceRole.entities.RateSnapshot.filter(
      { source: 'binance_p2p', currency: 'usd', rate_type: 'p2p_sell' },
      { sort: '-fetched_at', limit: 1 }
    );
    return {
      buy: buy[0]?.value ?? med[0].value,
      sell: sell[0]?.value ?? med[0].value,
      median: med[0].value,
      fuente: 'Binance P2P (caché)',
      actualizado: med[0].fetched_at,
    };
  } catch {
    return null;
  }
}