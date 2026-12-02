import { RefreshCw, AlertTriangle, CalendarClock } from "lucide-react";
import { fmtRate, fmtFecha, fmtTime, fmtPct } from "./format";
import RateRow from "./RateRow";
import RateLogo from "./RateLogo";
import RatesShare from "./RatesShare";

export default function TasasTab({ data, loading, error, updatedTime, onRefresh }) {
  const usd = data?.usd;
  const eur = data?.eur;
  const p2p = usd?.p2p;
  const paralelo = usd?.paraleloDetalle;
  const refLabel = p2p ? "USDT" : "paralelo";

  const usdtSub = p2p
    ? [
        `Tasa del ${fmtFecha(p2p.actualizado)}`,
        p2p.buy != null && p2p.sell != null
          ? `compra ${fmtRate(p2p.buy)} · venta ${fmtRate(p2p.sell)}`
          : null,
      ]
        .filter(Boolean)
        .join(" · ")
    : null;

  return (
    <div className="space-y-3">
      <div className="rounded-2xl bg-card border border-border overflow-hidden divide-y divide-border">
        <RateRow
          label="USD BCV"
          sub={`Tasa del ${fmtFecha(usd?.vigenteFecha)}`}
          value={usd?.vigente}
          icon={<RateLogo type="bcv" className="h-full w-full" />}
          tone="plain"
          desdeCache={!!usd?.bcvDesdeCache}
          stale={!!usd?.bcvStale && !usd?.bcvDesdeCache}
        />
        <RateRow
          label="EUR BCV"
          sub={`Tasa del ${fmtFecha(eur?.vigenteFecha)}`}
          value={eur?.vigente}
          icon={<RateLogo type="bcv" className="h-full w-full" />}
          tone="plain"
          desdeCache={!!eur?.bcvDesdeCache}
          stale={!!eur?.bcvStale && !eur?.bcvDesdeCache}
        />

        {p2p ? (
          <RateRow
            label="USDT promedio"
            sub={usdtSub}
            value={p2p.median}
            icon={<RateLogo type="binance" className="h-full w-full" />}
            tone="plain"
            desdeCache={!!p2p.desdeCache}
            stale={!!p2p.stale && !p2p.desdeCache}
          />
        ) : (
          <div className="flex items-center gap-3 px-4 py-3">
            <span className="w-9 h-9 rounded-full bg-alert/10 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-4 h-4 text-alert" />
            </span>
            <div className="min-w-0">
              <p className="text-[13px] font-semibold">USDT no disponible</p>
              <p className="text-[11px] text-muted-foreground">
                No se muestra otra tasa en su lugar.
              </p>
            </div>
          </div>
        )}

        {paralelo?.value != null && (
          <RateRow
            label="Tasa paralelo"
            sub={`${paralelo.fuente} · ${fmtTime(paralelo.actualizado)}`}
            value={paralelo.value}
            icon={<RateLogo type="paralelo" className="h-5 w-5" />}
            tone="gray"
            desdeCache={!!paralelo.desdeCache}
            stale={!!paralelo.stale && !paralelo.desdeCache}
          />
        )}

        <RateRow
          label="USD BCV próximo"
          sub={usd?.proxima != null ? fmtFecha(usd?.proximaFecha) : "Pendiente de publicación"}
          value={usd?.proxima}
          icon={<CalendarClock className="w-4 h-4" />}
          tone="gray"
          muted
        />
        <RateRow
          label="EUR BCV próximo"
          sub={eur?.proxima != null ? fmtFecha(eur?.proximaFecha) : "Pendiente de publicación"}
          value={eur?.proxima}
          icon={<CalendarClock className="w-4 h-4" />}
          tone="gray"
          muted
        />
      </div>

      {usd?.brecha != null && (
        <div className="rounded-2xl bg-muted border border-border px-4 py-3">
          <p className="text-[13px] font-semibold">
            Brecha entre el USD BCV y el {refLabel}
          </p>
          <p className="text-[11px] leading-relaxed text-muted-foreground mt-0.5">
            El {refLabel} está{" "}
            <span className="font-semibold text-foreground">{fmtPct(usd.brecha)}</span>{" "}
            {usd.brecha >= 0 ? "por encima" : "por debajo"} del USD BCV.
          </p>
        </div>
      )}

      <div className="flex items-center justify-between gap-2 px-1">
        <span className="text-[11px] font-bold text-primary leading-tight">{updatedTime}</span>
        <button
          onClick={onRefresh}
          disabled={loading}
          className="flex items-center gap-1 min-h-[44px] px-2 -mr-2 rounded-lg text-[11px] font-medium text-muted-foreground hover:text-primary transition-colors disabled:opacity-50 shrink-0"
        >
          <RefreshCw className={`w-3 h-3 ${loading ? "animate-spin" : ""}`} />
          Actualizar
        </button>
      </div>

      <RatesShare data={data} />

      {error && (
        <p className="text-[11px] font-medium text-alert">
          No se pudo actualizar. Reintentando…
        </p>
      )}
    </div>
  );
}