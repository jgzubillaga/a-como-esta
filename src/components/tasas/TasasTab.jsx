import { RefreshCw, AlertTriangle, TrendingUp, TrendingDown } from "lucide-react";
import { fmtNum, fmtFecha, fmtRelative, fmtPct } from "./format";

function StaleBadge({ stale }) {
  if (!stale) return null;
  return (
    <span className="inline-flex items-center gap-1 text-[10px] text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded-full">
      <AlertTriangle className="w-3 h-3" />
      Dato antiguo
    </span>
  );
}

function RateCard({ title, symbol, d, isP2P }) {
  const rate = isP2P ? d?.p2p : d;
  const value = isP2P ? rate?.median : d?.vigente;
  const fecha = isP2P ? null : d?.vigenteFecha;
  const fuente = isP2P ? rate?.fuente : d?.bcvFuente;
  const actualizado = isP2P ? rate?.actualizado : d?.bcvActualizado;
  const stale = isP2P ? rate?.stale : d?.bcvStale;
  const variacion = isP2P ? null : d?.bcvVariacion;

  const delta =
    d?.proxima != null && d?.vigente
      ? ((d.proxima - d.vigente) / d.vigente) * 100
      : null;

  return (
    <div className="bg-card rounded-2xl p-5 border border-border">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold">{symbol}</span>
          <span className="text-sm font-medium">{title}</span>
        </div>
        <StaleBadge stale={stale} />
      </div>

      <div className="mb-4">
        <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">
          {isP2P ? "Referencia P2P" : "BCV hoy"}
        </div>
        {!isP2P && (
          <div className="text-[11px] text-muted-foreground mb-1">
            {fmtFecha(fecha)}
          </div>
        )}
        <div className="text-4xl font-extrabold tabular-nums text-figure">
          {fmtNum(value)}
          <span className="text-lg text-muted-foreground font-medium ml-1">Bs.</span>
        </div>
        {variacion != null && (
          <div className={`text-xs font-medium mt-1 ${variacion >= 0 ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}>
            {variacion >= 0 ? <TrendingUp className="w-3 h-3 inline mr-0.5" /> : <TrendingDown className="w-3 h-3 inline mr-0.5" />}
            {fmtPct(variacion)} vs mañana
          </div>
        )}
      </div>

      {isP2P && rate?.buy != null && rate?.sell != null && (
        <div className="grid grid-cols-2 gap-3 pt-3 border-t border-border">
          <div>
            <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">
              Compra
            </div>
            <div className="text-base font-bold tabular-nums text-figure">
              {fmtNum(rate.buy)}
              <span className="text-xs text-muted-foreground font-medium ml-0.5">Bs.</span>
            </div>
          </div>
          <div>
            <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">
              Venta
            </div>
            <div className="text-base font-bold tabular-nums text-figure">
              {fmtNum(rate.sell)}
              <span className="text-xs text-muted-foreground font-medium ml-0.5">Bs.</span>
            </div>
          </div>
        </div>
      )}

      {!isP2P && d?.proxima != null && (
        <div className="grid grid-cols-2 gap-3 pt-3 border-t border-border">
          <div>
            <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">
              BCV mañana
            </div>
            <div className="text-[11px] text-muted-foreground mb-0.5">
              {fmtFecha(d.proximaFecha)}
              {delta != null && (
                <span className={`ml-1 ${delta >= 0 ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}>
                  {delta >= 0 ? "▲" : "▼"} {Math.abs(delta).toFixed(1)}%
                </span>
              )}
            </div>
            <div className="text-base font-bold tabular-nums text-figure">
              {fmtNum(d.proxima)}
              <span className="text-xs text-muted-foreground font-medium ml-0.5">Bs.</span>
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between mt-3 pt-3 border-t border-border">
        <span className="text-[10px] text-muted-foreground truncate">{fuente}</span>
        {actualizado && (
          <span className="text-[10px] text-muted-foreground whitespace-nowrap ml-2">
            {fmtRelative(actualizado)}
          </span>
        )}
      </div>
    </div>
  );
}

export default function TasasTab({ data, loading, error, updatedTime, onRefresh }) {
  return (
    <div className="space-y-4">
      <RateCard title="Dólar BCV" symbol="$" d={data?.usd} />
      <RateCard title="Dólar P2P" symbol="$" d={data?.usd} isP2P />
      <RateCard title="Euro BCV" symbol="€" d={data?.eur} />

      {data?.usd?.brecha != null && (
        <div className="bg-secondary/50 rounded-xl p-3 flex items-center justify-between">
          <span className="text-xs text-muted-foreground">Brecha BCV vs P2P</span>
          <span className="text-sm font-bold tabular-nums text-figure">
            {data.usd.brecha.toFixed(2)}%
          </span>
        </div>
      )}

      <div className="flex items-center justify-between pt-2">
        <span className="text-xs text-muted-foreground">{updatedTime}</span>
        <button
          onClick={onRefresh}
          disabled={loading}
          className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-primary transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          Actualizar ahora
        </button>
      </div>

      {error && (
        <p className="text-xs text-red-600 dark:text-red-400">
          No se pudo actualizar. Reintentando…
        </p>
      )}
    </div>
  );
}