import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    let days = 30;
    let currency = 'usd';

    try {
      const body = await req.json();
      if (body.days) days = parseInt(String(body.days));
      if (body.currency) currency = String(body.currency);
    } catch {}

    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    const cutoffStr = cutoff.toISOString();

    const { items: bcvItems } = await base44.asServiceRole.entities.RateSnapshot.filter(
      { source: 'bcv', currency, rate_type: 'vigente', fetched_at: { $gte: cutoffStr } },
      { sort: 'fetched_at', limit: 500 }
    );

    const { items: binanceItems } = await base44.asServiceRole.entities.RateSnapshot.filter(
      { source: 'binance_p2p', currency, rate_type: 'p2p_median', fetched_at: { $gte: cutoffStr } },
      { sort: 'fetched_at', limit: 500 }
    );

    const { items: paraleloItems } = await base44.asServiceRole.entities.RateSnapshot.filter(
      { source: 'paralelo', currency, rate_type: 'paralelo', fetched_at: { $gte: cutoffStr } },
      { sort: 'fetched_at', limit: 500 }
    );

    const dedup = (items: any[]) => {
      const byDate: Record<string, any> = {};
      for (const item of items) {
        const d = (item.fecha || '').slice(0, 10);
        if (!d) continue;
        if (!byDate[d] || item.fetched_at > byDate[d].fetched_at) {
          byDate[d] = item;
        }
      }
      return Object.values(byDate).sort((a, b) =>
        (a.fecha || '').localeCompare(b.fecha || '')
      );
    };

    const bcv = dedup(bcvItems).map((i) => ({ fecha: i.fecha, value: i.value }));
    const binance = dedup(binanceItems).map((i) => ({ fecha: i.fecha, value: i.value }));
    const paralelo = dedup(paraleloItems).map((i) => ({ fecha: i.fecha, value: i.value }));

    return Response.json({ currency, days, bcv, binance, paralelo });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}