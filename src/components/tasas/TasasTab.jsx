import { RefreshCw, AlertTriangle, CalendarClock } from "lucide-react";
import { fmtRate, fmtFecha, fmtRelative } from "./format";
import RateLogo from "./RateLogo";
import RatesShare from "./RatesShare";

function StaleBadge({ stale }) {
  if (!stale) return null;
  return (
    <span className="inline-flex items-center gap-0.5 text-[9px] text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-1.5 py-0.5 rounded-full">
      <AlertTriangle className="w-2.5 h-2.5" />
      Antiguo
    </span>
  );
}

function BcvCard({ title, d }) {
  const value = d?.vigente;
  const fecha = d?.vigenteFecha;
  const stale = d?.bcvStale;

  return (
    <div className="bg-card rounded-xl px-3 py-2 border border-border">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <RateLogo type="bcv" className="h-6 w-6" />
          <div className="min-w-0">
            <div className="text-xs font-medium truncate">{title}</div>
            <div className="text-[10px] text-muted-foreground">{fmtFecha(fecha)}</div>
          </div>
        </div>
        <div className="text-right shrink-0">
          <StaleBadge stale={stale} />
          <div className="text-2xl font-extrabold tabular-nums text-figure leading-tight">
            <span className="text-xs text-muted-foreground font-medium mr-0.5">Bs.</span>
            {fmtRate(value)}
          </div>
        </div>
      </div>
    </div>
  );
}

function BinanceCard({ d }) {
  const rate = d?.p2p;
  const value = rate?.median;
  const stale = rate?.stale;
  return (
    <div className="bg-card rounded-xl px-3 py-2 border border-border">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <RateLogo type="binance" className="h-6 w-6" />
          <div className="min-w-0">
            <div className="text-xs font-medium truncate">Tasa Binance</div>
            {rate?.actualizado && (
              <div className="text-[10px] text-muted-foreground">{fmtRelative(rate.actualizado)}</div>
            )}
          </div>
        </div>
        <div className="text-right shrink-0">
          <StaleBadge stale={stale} />
          <div className="text-2xl font-extrabold tabular-nums text-figure leading-tight">
            <span className="text-xs text-muted-foreground font-medium mr-0.5">Bs.</span>
            {fmtRate(value)}
          </div>
        </div>
      </div>

      {rate?.buy != null && rate?.sell != null && (
        <div className="flex items-center justify-between mt-1.5 pt-1.5 border-t border-border">
          <span className="text-[10px] text-muted-foreground">Compra</span>
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold tabular-nums text-figure">
              Bs. {fmtRate(rate.buy)}
            </span>
            <span className="text-[10px] text-muted-foreground">Venta</span>
            <span className="text-xs font-bold tabular-nums text-figure">
              Bs. {fmtRate(rate.sell)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

function BcvMananaCard({ title, d }) {
  const value = d?.proxima;
  const fecha = d?.proximaFecha;

  return (
    <div className="bg-secondary/40 rounded-xl px-3 py-2 border border-border">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <CalendarClock className="w-5 h-5 text-muted-foreground shrink-0" />
          <div className="min-w-0">
            <div className="text-xs font-medium truncate">{title}</div>
            <div className="text-[10px] text-muted-foreground">
              {value != null ? fmtFecha(fecha) : "Pendiente de publicación"}
            </div>
          </div>
        </div>
        <div className="text-right shrink-0">
          {value != null ? (
            <div className="text-xl font-extrabold tabular-nums text-figure leading-tight">
              <span className="text-xs text-muted-foreground font-medium mr-0.5">Bs.</span>
              {fmtRate(value)}
            </div>
          ) : (
            <div className="text-[11px] text-muted-foreground italic">Pendiente</div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function TasasTab({ data, loading, error, updatedTime, onRefresh }) {
  return (
    <div className="space-y-1.5">
      <BcvCard title="Dólar oficial BCV — Vigente" d={data?.usd} />
      <BcvMananaCard title="Dólar BCV — Próximo día hábil" d={data?.usd} />
      <BcvCard title="Euro oficial BCV — Vigente" d={data?.eur} />
      <BcvMananaCard title="Euro BCV — Próximo día hábil" d={data?.eur} />
      <BinanceCard d={data?.usd} />

      {data?.usd?.brecha != null && (
        <div className="bg-secondary/50 rounded-lg px-3 py-1 flex items-center justify-between">
          <span className="text-[11px] text-muted-foreground">Brecha BCV vs Binance</span>
          <span className="text-xs font-bold tabular-nums text-figure">
            {data.usd.brecha.toFixed(2)}%
          </span>
        </div>
      )}

      <div className="flex items-center justify-between pt-0.5">
        <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">{updatedTime}</span>
        <button
          onClick={onRefresh}
          disabled={loading}
          className="flex items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-primary transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-3 h-3 ${loading ? "animate-spin" : ""}`} />
          Actualizar
        </button>
      </div>

      <RatesShare data={data} />

      {error && (
        <p className="text-[11px] text-red-600 dark:text-red-400">
          No se pudo actualizar. Reintentando…
        </p>
      )}
    </div>
  );
}