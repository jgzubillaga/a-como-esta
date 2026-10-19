import { RefreshCw, AlertTriangle, TrendingUp, TrendingDown } from "lucide-react";
import { fmtNum, fmtFecha, fmtRelative, fmtPct } from "./format";
import RateLogo from "./RateLogo";

function StaleBadge({ stale }) {
  if (!stale) return null;
  return (
    <span className="inline-flex items-center gap-1 text-[10px] text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded-full">
      <AlertTriangle className="w-3 h-3" />
      Dato antiguo
    </span>
  );
}

function BcvCard({ title, d }) {
  const value = d?.vigente;
  const fecha = d?.vigenteFecha;
  const stale = d?.bcvStale;
  const variacion = d?.bcvVariacion;
  const delta =
    d?.proxima != null && d?.vigente
      ? ((d.proxima - d.vigente) / d.vigente) * 100
      : null;

  return (
    <div className="bg-card rounded-2xl p-5 border border-border">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <RateLogo type="bcv" />
          <span className="text-sm font-medium">{title}</span>
        </div>
        <StaleBadge stale={stale} />
      </div>

      <div className="mb-4">
        <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">
          BCV hoy
        </div>
        <div className="text-[11px] text-muted-foreground mb-1">
          {fmtFecha(fecha)}
        </div>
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

      {d?.proxima != null && (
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
    </div>
  );
}

function ParaleloCard({ d }) {
  const value = d?.paralelo;
  return (
    <div className="bg-card rounded-2xl p-5 border border-border">
      <div className="flex items-center gap-2 mb-4">
        <RateLogo type="paralelo" />
        <span className="text-sm font-medium">Tasa Paralela</span>
      </div>
      <div>
        <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">
          Referencia
        </div>
        <div className="text-4xl font-extrabold tabular-nums text-figure">
          {fmtNum(value)}
          <span className="text-lg text-muted-foreground font-medium ml-1">Bs.</span>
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
    <div className="bg-card rounded-2xl p-5 border border-border">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <RateLogo type="binance" />
          <span className="text-sm font-medium">Tasa Binance</span>
        </div>
        <StaleBadge stale={stale} />
      </div>

      <div className="mb-4">
        <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">
          Referencia
        </div>
        <div className="text-4xl font-extrabold tabular-nums text-figure">
          {fmtNum(value)}
          <span className="text-lg text-muted-foreground font-medium ml-1">Bs.</span>
        </div>
        {rate?.actualizado && (
          <div className="text-[11px] text-muted-foreground mt-1">
            {fmtRelative(rate.actualizado)}
          </div>
        )}
      </div>

      {rate?.buy != null && rate?.sell != null && (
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
    </div>
  );
}

export default function TasasTab({ data, loading, error, updatedTime, onRefresh }) {
  return (
    <div className="space-y-4">
      <BcvCard title="Dólar oficial BCV" d={data?.usd} />
      <BcvCard title="Euro oficial BCV" d={data?.eur} />
      <ParaleloCard d={data?.usd} />
      <BinanceCard d={data?.usd} />

      {data?.usd?.brecha != null && (
        <div className="bg-secondary/50 rounded-xl p-3 flex items-center justify-between">
          <span className="text-xs text-muted-foreground">Brecha BCV vs Binance</span>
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