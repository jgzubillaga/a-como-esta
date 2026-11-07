import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { normFecha } from '../../shared/rates.ts';
import { decidirImportacion } from '../../shared/importAuth.ts';

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);

    // --- Autorización verificada en el servidor ---
    // `createClientFromRequest` + `auth.me()` es el mecanismo oficial: el token de
    // sesión lo emite y lo verifica Base44, y el rol lo entrega la plataforma.
    // Ni el cuerpo, ni los encabezados, ni el query string aportan identidad.
    const user = await base44.auth.me().catch((e: any) =>
      (e?.status === 401 || e?.status === 403 ? null : Promise.reject(e))
    );

    const decision = decidirImportacion(user);
    if (!decision.ok) {
      return Response.json(
        { authorized: false, error: decision.error },
        { status: decision.status }
      );
    }

    const via = decision.role;

    const body = await req.json().catch(() => ({}));
    // Solo el cuerpo decide el modo ensayo, y cualquier forma razonable de pedirlo
    // (true, "true", 1, "1") evita la escritura. Nunca hay un valor que la active.
    const marca = body?.dryRun;
    const dryRun = marca === true || marca === 'true' || marca === 1 || marca === '1';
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

    if (!dryRun) {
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
    }

    const bcvRange = bcvRecords.length > 0
      ? { from: bcvRecords[0].fecha, to: bcvRecords[bcvRecords.length - 1].fecha }
      : null;
    const parRange = parRecords.length > 0
      ? { from: parRecords[0].fecha, to: parRecords[parRecords.length - 1].fecha }
      : null;

    return Response.json({
      authorized: true,
      via,
      dryRun,
      bcv: { imported: bcvImported, disponibles: bcvRecords.length, range: bcvRange },
      paralelo: { imported: parImported, disponibles: parRecords.length, range: parRange },
      binance: { imported: 0, range: null, note: 'No Binance P2P historical API available' },
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}