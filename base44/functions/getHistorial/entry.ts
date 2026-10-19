import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

function normFecha(str: string): string {
  const m = String(str).match(/(\d{4})[-\/](\d{2})[-\/](\d{2})/);
  return m ? `${m[1]}-${m[2]}-${m[3]}` : String(str).slice(0, 10);
}

function hoyCaracas(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Caracas' }).format(new Date());
}

interface Point { fecha: string; value: number; }

function calcStats(values: Point[]) {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a.fecha.localeCompare(b.fecha));
  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  const max = sorted.reduce((m, v) => v.value > m.value ? v : m);
  const min = sorted.reduce((m, v) => v.value < m.value ? v : m);
  const absVar = last.value - first.value;
  const pctVar = first.value !== 0 ? ((last.value / first.value) - 1) * 100 : null;
  return {
    latest: { fecha: last.fecha, value: last.value },
    initial: { fecha: first.fecha, value: first.value },
    max: { fecha: max.fecha, value: max.value },
    min: { fecha: min.fecha, value: min.value },
    absVariation: absVar,
    pctVariation: pctVar,
    count: sorted.length,
  };
}

function monthlySummary(values: Point[]) {
  const byMonth: Record<string, Point[]> = {};
  for (const v of values) {
    const month = v.fecha.slice(0, 7);
    if (!byMonth[month]) byMonth[month] = [];
    byMonth[month].push(v);
  }
  const today = hoyCaracas();
  const currentMonth = today.slice(0, 7);

  return Object.keys(byMonth).sort().map(month => {
    const items = byMonth[month].sort((a, b) => a.fecha.localeCompare(b.fecha));
    const stats = calcStats(items);
    return { month, ...stats, isCurrent: month === currentMonth };
  }).filter(m => m !== null);
}

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    let currency = 'usd';
    let startDate: string | null = null;
    let endDate: string | null = null;
    let days = 30;

    try {
      const body = await req.json();
      if (body.currency) currency = String(body.currency);
      if (body.startDate) startDate = String(body.startDate);
      if (body.endDate) endDate = String(body.endDate);
      if (body.days != null) days = parseInt(String(body.days));
    } catch {}

    // Calculate date range
    if (!startDate) {
      if (days === 0) {
        startDate = '2023-01-01';
      } else if (days === -1) {
        startDate = '2026-01-01';
      } else {
        const d = new Date();
        d.setDate(d.getDate() - days);
        startDate = d.toISOString().slice(0, 10);
      }
    }
    if (!endDate) {
      endDate = hoyCaracas();
    }

    const fechaQuery = { $gte: startDate, $lte: endDate };

    // Fetch from database
    const { items: bcvItems } = await base44.asServiceRole.entities.RateSnapshot.filter(
      { source: 'bcv', currency, rate_type: 'vigente', fecha: fechaQuery },
      { sort: 'fecha', limit: 1000 }
    );
    const { items: paraleloItems } = await base44.asServiceRole.entities.RateSnapshot.filter(
      { source: 'paralelo', currency, rate_type: 'paralelo', fecha: fechaQuery },
      { sort: 'fecha', limit: 1000 }
    );
    const { items: binanceItems } = await base44.asServiceRole.entities.RateSnapshot.filter(
      { source: 'binance_p2p', currency, rate_type: 'p2p_median', fecha: fechaQuery },
      { sort: 'fecha', limit: 1000 }
    );

    // Deduplicate by fecha (keep latest fetched_at)
    const dedup = (items: any[]): Point[] => {
      const byDate: Record<string, any> = {};
      for (const item of items) {
        const d = normFecha(item.fecha);
        if (!byDate[d] || item.fetched_at > byDate[d].fetched_at) {
          byDate[d] = item;
        }
      }
      return Object.values(byDate)
        .map(i => ({ fecha: normFecha(i.fecha), value: i.value }))
        .sort((a, b) => a.fecha.localeCompare(b.fecha));
    };

    const bcv = dedup(bcvItems);
    const paralelo = dedup(paraleloItems);
    const binance = dedup(binanceItems);

    const bcvStats = calcStats(bcv);
    const paraleloStats = calcStats(paralelo);
    const binanceStats = calcStats(binance);

    const brechaParalelo = bcvStats && paraleloStats
      ? ((paraleloStats.latest.value / bcvStats.latest.value) - 1) * 100 : null;
    const brechaBinance = bcvStats && binanceStats
      ? ((binanceStats.latest.value / bcvStats.latest.value) - 1) * 100 : null;

    return Response.json({
      currency, startDate, endDate,
      bcv, paralelo, binance,
      stats: { bcv: bcvStats, paralelo: paraleloStats, binance: binanceStats, brechaParalelo, brechaBinance },
      monthly: { bcv: monthlySummary(bcv), paralelo: monthlySummary(paralelo), binance: monthlySummary(binance) },
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}