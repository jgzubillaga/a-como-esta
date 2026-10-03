export default async function(req: Request): Promise<Response> {
  try {
    const [usdParaleloRes, usdHistRes, eurHistRes, eurListRes] = await Promise.all([
      fetch('https://ve.dolarapi.com/v1/dolares/paralelo'),
      fetch('https://ve.dolarapi.com/v1/historicos/dolares/oficial'),
      fetch('https://ve.dolarapi.com/v1/historicos/euros/oficial'),
      fetch('https://ve.dolarapi.com/v1/euros'),
    ]);

    if (!usdParaleloRes.ok || !usdHistRes.ok || !eurHistRes.ok || !eurListRes.ok) {
      return Response.json({ error: 'Error al consultar dolarapi.com' }, { status: 502 });
    }

    const usdParalelo = await usdParaleloRes.json();
    const usdHist = await usdHistRes.json();
    const eurHist = await eurHistRes.json();
    const eurList = await eurListRes.json();

    const eurParalelo =
      eurList.find((x: any) => /paralelo|yadio/i.test(x.fuente || '')) ||
      eurList[1] ||
      eurList[0];

    function normFecha(str: string): string {
      const m = String(str).match(/(\d{4})[-\/](\d{2})[-\/](\d{2})/);
      return m ? `${m[1]}-${m[2]}-${m[3]}` : String(str).slice(0, 10);
    }

    function hoyCaracas(): string {
      return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Caracas' }).format(new Date());
    }

    function resolver(historico: any[]) {
      const ordenado = [...historico].sort(
        (a, b) => normFecha(a.fecha).localeCompare(normFecha(b.fecha))
      );
      const ultimo = ordenado[ordenado.length - 1];
      const anterior = ordenado[ordenado.length - 2];
      const hoy = hoyCaracas();
      if (ultimo && normFecha(ultimo.fecha) > hoy) {
        return { vigente: anterior || ultimo, proxima: ultimo };
      }
      return { vigente: ultimo, proxima: null };
    }

    const usdResuelto = resolver(usdHist);
    const eurResuelto = resolver(eurHist);

    const usdOficialVigente = usdResuelto.vigente.promedio ?? usdResuelto.vigente.venta;
    const eurOficialVigente = eurResuelto.vigente.promedio ?? eurResuelto.vigente.venta;
    const usdParVal = usdParalelo.promedio ?? usdParalelo.venta;
    const eurParVal = eurParalelo.promedio ?? eurParalelo.venta;

    return Response.json({
      fecha: new Date().toISOString(),
      usd: {
        paralelo: usdParVal,
        vigente: usdOficialVigente,
        vigenteFecha: usdResuelto.vigente.fecha,
        proxima: usdResuelto.proxima
          ? usdResuelto.proxima.promedio ?? usdResuelto.proxima.venta
          : null,
        proximaFecha: usdResuelto.proxima?.fecha || null,
        brecha: ((usdParVal - usdOficialVigente) / usdOficialVigente) * 100,
      },
      eur: {
        paralelo: eurParVal,
        vigente: eurOficialVigente,
        vigenteFecha: eurResuelto.vigente.fecha,
        proxima: eurResuelto.proxima
          ? eurResuelto.proxima.promedio ?? eurResuelto.proxima.venta
          : null,
        proximaFecha: eurResuelto.proxima?.fecha || null,
        brecha: ((eurParVal - eurOficialVigente) / eurOficialVigente) * 100,
      },
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}