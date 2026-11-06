import { fmtNum, fmtPct } from "./format";

const SERIES = [
  { key: "bcv", label: "Dólar BCV", color: "hsl(var(--chart-bcv))" },
  { key: "paralelo", label: "Paralela", color: "hsl(var(--chart-paralelo))" },
  { key: "binance", label: "Binance", color: "hsl(var(--chart-binance))" },
];

function StatCard({ label, stats, color }) {
  if (!stats) {
    return (
      <div className="bg-card rounded-xl p-3 border border-border">
        <div className="text-xs font-medium mb-1" style={{ color }}>{label}</div>
        <div className="text-[11px] text-muted-foreground">Sin datos</div>
      </div>
    );
  }
  return (
    <div className="bg-card rounded-xl p-3 border border-border space-y-1">
      <div className="flex items-center gap-1.5 mb-1">
        <span className="w-2 h-2 rounded-full" style={{ background: color }} />
        <span className="text-xs font-medium">{label}</span>
        <span className="text-[9px] text-muted-foreground ml-auto">{stats.count} datos</span>
      </div>
      <div className="flex justify-between text-[11px]">
        <span className="text-muted-foreground">Más reciente</span>
        <span className="font-bold tabular-nums text-figure">Bs. {fmtNum(stats.latest.value)}</span>
      </div>
      <div className="flex justify-between text-[11px]">
        <span className="text-muted-foreground">Inicial</span>
        <span className="tabular-nums text-figure">Bs. {fmtNum(stats.initial.value)}</span>
      </div>
      <div className="flex justify-between text-[11px]">
        <span className="text-muted-foreground">Máx</span>
        <span className="tabular-nums text-figure">Bs. {fmtNum(stats.max.value)}</span>
      </div>
      <div className="flex justify-between text-[11px]">
        <span className="text-muted-foreground">Mín</span>
        <span className="tabular-nums text-figure">Bs. {fmtNum(stats.min.value)}</span>
      </div>
      <div className="flex justify-between text-[11px] border-t border-border pt-1">
        <span className="text-muted-foreground">Variación</span>
        <div className="text-right">
          <div className="font-bold tabular-nums text-figure">{fmtNum(stats.absVariation)}</div>
          <div className="text-[10px]">{fmtPct(stats.pctVariation)}</div>
        </div>
      </div>
    </div>
  );
}

export default function HistorialStats({ stats }) {
  if (!stats) return null;
  return (
    <div className="space-y-2">
      <div className="grid grid-cols-1 gap-2">
        {SERIES.map(s => (
          <StatCard key={s.key} label={s.label} stats={stats[s.key]} color={s.color} />
        ))}
      </div>
      {(stats.brechaParalelo != null || stats.brechaBinance != null) && (
        <div className="bg-secondary/50 rounded-xl px-3 py-2 space-y-1">
          <div className="text-[11px] font-medium text-muted-foreground mb-1">Brecha cambiaria</div>
          {stats.brechaParalelo != null && (
            <div className="flex justify-between text-[11px]">
              <span className="text-muted-foreground">Paralela vs BCV</span>
              <span className="font-bold tabular-nums">{fmtPct(stats.brechaParalelo)}</span>
            </div>
          )}
          {stats.brechaBinance != null && (
            <div className="flex justify-between text-[11px]">
              <span className="text-muted-foreground">Binance vs BCV</span>
              <span className="font-bold tabular-nums">{fmtPct(stats.brechaBinance)}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}