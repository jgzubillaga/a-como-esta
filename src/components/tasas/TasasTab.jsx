import { RefreshCw } from "lucide-react";
import { fmtBs, fmtNum, fmtFecha } from "./format";
import Footer from "./Footer";

function RateCard({ title, symbol, d }) {
  const delta =
    d?.proxima != null && d?.vigente
      ? ((d.proxima - d.vigente) / d.vigente) * 100
      : null;

  return (
    <div className="bg-card rounded-2xl p-6 border border-border">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <span className="text-xl font-bold">{symbol}</span>
          <span className="text-sm font-medium">{title}</span>
        </div>
        <span className="text-[11px] text-muted-foreground uppercase tracking-wider">
          Brecha {d ? Math.abs(d.brecha).toFixed(1) + "%" : "—"}
        </span>
      </div>

      <div className="mb-6">
        <div className="text-[11px] text-muted-foreground uppercase tracking-wider mb-1">
          Paralelo
        </div>
        <div className="text-4xl sm:text-5xl font-extrabold tabular-nums">
          {d ? fmtNum(d.paralelo) : "—"}
          <span className="text-lg text-muted-foreground font-medium ml-1">Bs.</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
        <div>
          <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">
            BCV hoy
          </div>
          <div className="text-[11px] text-muted-foreground mb-1">
            {d ? fmtFecha(d.vigenteFecha) : ""}
          </div>
          <div className="text-xl font-bold tabular-nums">
            {d ? fmtNum(d.vigente) : "—"}
            <span className="text-xs text-muted-foreground font-medium ml-0.5">Bs.</span>
          </div>
        </div>
        <div>
          <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">
            BCV mañana
          </div>
          <div className="text-[11px] text-muted-foreground mb-1">
            {d ? fmtFecha(d.proximaFecha) : ""}
            {delta != null && (
              <span
                className={`ml-1 ${
                  delta >= 0
                    ? "text-green-600 dark:text-green-400"
                    : "text-red-600 dark:text-red-400"
                }`}
              >
                {delta >= 0 ? "▲" : "▼"} {Math.abs(delta).toFixed(1)}%
              </span>
            )}
          </div>
          <div className="text-xl font-bold tabular-nums">
            {d?.proxima != null ? fmtNum(d.proxima) : "—"}
            <span className="text-xs text-muted-foreground font-medium ml-0.5">Bs.</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TasasTab({ data, loading, error, updatedTime, onRefresh }) {
  return (
    <div className="space-y-4">
      <RateCard title="Dólar" symbol="$" d={data?.usd} />
      <RateCard title="Euro" symbol="€" d={data?.eur} />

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

      <Footer />
    </div>
  );
}