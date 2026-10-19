import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

function normFecha(str: string): string {
  const m = String(str).match(/(\d{4})[-\/](\d{2})[-\/](\d{2})/);
  return m ? `${m[1]}-${m[2]}-${m[3]}` : String(str).slice(0, 10);
}

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const now = new Date().toISOString();

    // Fetch BCV history (from dolarapi.com)
    const bcvRes = await fetch('https://ve.dolarapi.com/v1/historicos/dolares/oficial', {
      signal: AbortSignal.timeout(15000),
    });
    const bcvData: any[] = bcvRes.ok ? await bcvRes.json() : [];

    // Fetch paralelo history (from dolarapi.com)
    const parRes = await fetch('https://ve.dolarapi.com/v1/historicos/dolares/paralelo', {
      signal: AbortSignal.timeout(15000),
    });
    const parData: any[] = parRes.ok ? await parRes.json() : [];

    // Build records (import all available data)
    const bcvRecords = bcvData
      .map((r: any) => ({
        source: 'bcv',
        currency: 'usd',
        rate_type: 'vigente',
        value: r.promedio ?? r.venta,
        fecha: normFecha(r.fecha),
        fetched_at: now,
      }))
      .filter((r: any) => r.value != null);

    const parRecords = parData
      .map((r: any) => ({
        source: 'paralelo',
        currency: 'usd',
        rate_type: 'paralelo',
        value: r.promedio ?? r.venta,
        fecha: normFecha(r.fecha),
        fetched_at: now,
      }))
      .filter((r: any) => r.value != null);

    // Upsert in batches of 500 (key prevents duplicates)
    let bcvImported = 0;
    let parImported = 0;

    for (let i = 0; i < bcvRecords.length; i += 500) {
      const batch = bcvRecords.slice(i, i + 500);
      await base44.asServiceRole.entities.RateSnapshot.upsert(
        batch,
        { key: ['source', 'currency', 'rate_type', 'fecha'] }
      );
      bcvImported += batch.length;
    }

    for (let i = 0; i < parRecords.length; i += 500) {
      const batch = parRecords.slice(i, i + 500);
      await base44.asServiceRole.entities.RateSnapshot.upsert(
        batch,
        { key: ['source', 'currency', 'rate_type', 'fecha'] }
      );
      parImported += batch.length;
    }

    const bcvRange = bcvRecords.length > 0
      ? { from: bcvRecords[0].fecha, to: bcvRecords[bcvRecords.length - 1].fecha }
      : null;
    const parRange = parRecords.length > 0
      ? { from: parRecords[0].fecha, to: parRecords[parRecords.length - 1].fecha }
      : null;

    return Response.json({
      bcv: { imported: bcvImported, range: bcvRange },
      paralelo: { imported: parImported, range: parRange },
      binance: { imported: 0, range: null, note: 'No Binance P2P historical API available' },
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}