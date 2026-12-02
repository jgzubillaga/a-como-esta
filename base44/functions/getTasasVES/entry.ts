import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import {
  normFecha,
  hoyCaracas,
  resolver,
  sanearEur,
  median,
  buildCurrency,
  FUENTES,
} from '../../shared/rates.ts';

function nowISO(): string {
  return new Date().toISOString();
}

// Nombre real de la fuente paralela: la API informa su propio origen.
function fuenteParalelo(fuente?: string | null): string {
  const f = String(fuente || '').trim();
  if (!f || /^paralelo$/i.test(f)) return FUENTES.paralelo;
  return `${FUENTES.paralelo} (${f})`;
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

// Respaldo: CriptoYa publica las mismas ofertas de Binance P2P para USDT/VES
// con su promedio (ask = compra, bid = venta).
async function fetchBinanceP2PCriptoYa(): Promise<{ buy: number; sell: number } | null> {
  const res = await fetch('https://criptoya.com/api/binancep2p/USDT/VES/1', {
    headers: { 'Accept': 'application/json' },
    signal: AbortSignal.timeout(12000),
  });
  if (!res.ok) throw new Error(`CriptoYa HTTP ${res.status}`);
  const json = await res.json();
  const buy = Number(json?.ask);
  const sell = Number(json?.bid);
  if (!isFinite(buy) || !isFinite(sell) || buy <= 0 || sell <= 0) return null;
  return { buy, sell };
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

    // --- BCV + paralelo (dolarapi.com) ---
    let bcvUsd: any = null;
    let bcvEur: any = null;
    let paraleloUsd: any = null;
    let paraleloEur: any = null;
    let bcvStale = false;

    if (usdParRes.status === 'fulfilled' && usdParRes.value.ok && usdHistRes.status === 'fulfilled' && usdHistRes.value.ok) {
      const usdParalelo = await usdParRes.value.json();
      const usdHist = await usdHistRes.value.json();
      const usdResuelto = resolver(usdHist);
      const usdVigente = usdResuelto.vigente.promedio ?? usdResuelto.vigente.venta;

      paraleloUsd = {
        value: usdParalelo.promedio ?? usdParalelo.venta,
        fuente: fuenteParalelo(usdParalelo.fuente),
        actualizado: usdParalelo.fechaActualizacion ?? now,
        desdeCache: false,
        stale: false,
      };

      bcvUsd = {
        vigente: usdVigente,
        vigenteFecha: usdResuelto.vigente.fecha,
        proxima: usdResuelto.proxima ? usdResuelto.proxima.promedio ?? usdResuelto.proxima.venta : null,
        proximaFecha: usdResuelto.proxima?.fecha || null,
        fuente: FUENTES.bcv,
        actualizado: now,
        consultado: now,
        stale: false,
        desdeCache: false,
      };

      storeSnapshot(base44, 'bcv', 'usd', 'vigente', usdVigente, normFecha(usdResuelto.vigente.fecha), now);
      if (usdResuelto.proxima) {
        storeSnapshot(base44, 'bcv', 'usd', 'proxima',
          usdResuelto.proxima.promedio ?? usdResuelto.proxima.venta,
          normFecha(usdResuelto.proxima.fecha), now);
      }
      storeSnapshot(base44, 'paralelo', 'usd', 'paralelo', paraleloUsd.value, today, now);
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

      paraleloEur = {
        value: eurParalelo.promedio ?? eurParalelo.venta,
        fuente: fuenteParalelo(eurParalelo.fuente),
        actualizado: eurParalelo.fechaActualizacion ?? now,
        desdeCache: false,
        stale: false,
      };

      bcvEur = {
        vigente: eurVigente,
        vigenteFecha: eurResuelto.vigente.fecha,
        proxima: eurProxima,
        proximaFecha: eurResuelto.proxima?.fecha || null,
        fuente: FUENTES.bcv,
        actualizado: now,
        consultado: now,
        stale: false,
        desdeCache: false,
      };

      if (eurVigente != null) {
        storeSnapshot(base44, 'bcv', 'eur', 'vigente', eurVigente, normFecha(eurResuelto.vigente.fecha), now);
      }
      if (eurResuelto.proxima && eurProxima != null) {
        storeSnapshot(base44, 'bcv', 'eur', 'proxima', eurProxima,
          normFecha(eurResuelto.proxima.fecha), now);
      }
      storeSnapshot(base44, 'paralelo', 'eur', 'paralelo', paraleloEur.value, today, now);
    }

    // If BCV failed, load from cache (marcado como caché, nunca como dato fresco)
    if (bcvStale) {
      const cached = await loadCachedBcv(base44);
      if (cached.usd) {
        bcvUsd = {
          ...cached.usd,
          fuente: FUENTES.bcvCache,
          consultado: now,
          stale: true,
          desdeCache: true,
        };
      }
      if (cached.eur) {
        const usdRef = cached.usd?.vigente ?? bcvUsd?.vigente ?? null;
        bcvEur = {
          ...cached.eur,
          vigente: sanearEur(cached.eur.vigente, usdRef),
          proxima: sanearEur(cached.eur.proxima, usdRef),
          fuente: FUENTES.bcvCache,
          consultado: now,
          stale: true,
          desdeCache: true,
        };
      }
      if (cached.paraleloUsd) paraleloUsd = cached.paraleloUsd;
      if (cached.paraleloEur) paraleloEur = cached.paraleloEur;
    }

    // --- Binance P2P ---
    // Solo se usa una lectura real de Binance o, en su defecto, una lectura
    // anterior de Binance marcada como caché. Nunca se sustituye por el paralelo.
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
          fuente: FUENTES.binance,
          actualizado: now,
          consultado: now,
          stale: false,
          desdeCache: false,
        };
        storeSnapshot(base44, 'binance_p2p', 'usd', 'p2p_buy', buyMed, today, now);
        storeSnapshot(base44, 'binance_p2p', 'usd', 'p2p_sell', sellMed, today, now);
        storeSnapshot(base44, 'binance_p2p', 'usd', 'p2p_median', allMed, today, now);
      }
    }

    // Respaldo: si la API directa no responde desde este entorno, se consulta
    // CriptoYa, que publica el promedio de las ofertas de Binance P2P.
    if (!p2pUsd) {
      const criptoya = await fetchBinanceP2PCriptoYa().catch((e) => {
        console.log('CriptoYa no disponible:', String(e?.message || e));
        return null;
      });
      if (criptoya) {
        const allMed = (criptoya.buy + criptoya.sell) / 2;
        p2pUsd = {
          buy: criptoya.buy,
          sell: criptoya.sell,
          median: allMed,
          fuente: FUENTES.binanceAgregado,
          actualizado: now,
          consultado: now,
          stale: false,
          desdeCache: false,
        };
        storeSnapshot(base44, 'binance_p2p', 'usd', 'p2p_buy', criptoya.buy, today, now);
        storeSnapshot(base44, 'binance_p2p', 'usd', 'p2p_sell', criptoya.sell, today, now);
        storeSnapshot(base44, 'binance_p2p', 'usd', 'p2p_median', allMed, today, now);
      }
    }

    if (!p2pUsd) {
      const cachedBinance = await loadCachedBinance(base44);
      if (cachedBinance) {
        p2pUsd = { ...cachedBinance, stale: true, desdeCache: true };
      }
    }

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
  if (value == null || !isFinite(value)) return;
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
      fuente: FUENTES.bcvCache,
      actualizado: usdResuelto.vigente.fetched_at,
      consultado: usdResuelto.vigente.fetched_at,
    } : null;

    const eur = eurResuelto.vigente ? {
      vigente: eurResuelto.vigente.value,
      vigenteFecha: eurResuelto.vigente.fecha,
      proxima: eurResuelto.proxima?.value ?? null,
      proximaFecha: eurResuelto.proxima?.fecha ?? null,
      fuente: FUENTES.bcvCache,
      actualizado: eurResuelto.vigente.fetched_at,
      consultado: eurResuelto.vigente.fetched_at,
    } : null;

    const paraleloCache = async (currency: string) => {
      const { items } = await base44.asServiceRole.entities.RateSnapshot.filter(
        { source: 'paralelo', currency, rate_type: 'paralelo' },
        { sort: '-fetched_at', limit: 1 }
      );
      if (!items[0]) return null;
      return {
        value: items[0].value,
        fuente: `${FUENTES.paralelo} (caché)`,
        actualizado: items[0].fetched_at,
        desdeCache: true,
        stale: true,
      };
    };

    return {
      usd, eur,
      paraleloUsd: await paraleloCache('usd'),
      paraleloEur: await paraleloCache('eur'),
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
      fuente: FUENTES.binanceCache,
      actualizado: med[0].fetched_at,
      consultado: med[0].fetched_at,
    };
  } catch {
    return null;
  }
}