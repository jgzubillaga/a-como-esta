import { fmtNum, fmtPct } from "./format";

const MONTHS_ES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];

const SERIES = [
  { key: "bcv", label: "BCV", color: "hsl(var(--chart-bcv))" },
  { key: "paralelo", label: "Paralela", color: "hsl(var(--chart-paralelo))" },
  { key: "binance", label: "Binance", color: "hsl(var(--chart-binance))" },
];

function fmtMonth(monthStr) {
  const [year, month] = monthStr.split("-");
  return `${MONTHS_ES[parseInt(month) - 1]} ${year}`;
}

function MonthRow({ month, monthly }) {
  return (
    <div className="bg-card rounded-xl border border-border p-3 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold">{fmtMonth(month)}</span>
        <span className="text-[9px] text-muted-foreground bg-secondary px-1.5 py-0.5 rounded">
          {monthly.bcv?.isCurrent ? "En curso" : "Completo"}
        </span>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {SERIES.map(s => {
          const m = monthly[s.key]?.find(x => x.month === month);
          if (!m) {
            return (
              <div key={s.key} className="text-center">
                <div className="text-[9px] font-medium mb-0.5" style={{ color: s.color }}>{s.label}</div>
                <div className="text-[10px] text-muted-foreground">—</div>
              </div>
            );
          }
          return (
            <div key={s.key} className="text-center">
              <div className="text-[9px] font-medium mb-0.5" style={{ color: s.color }}>{s.label}</div>
              <div className="text-[11px] font-bold tabular-nums text-figure">
                {fmtNum(m.latest.value)}
              </div>
              {m.pctVariation != null && (
                <div className="text-[9px] tabular-nums">{fmtPct(m.pctVariation)}</div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function HistorialMonthly({ monthly }) {
  if (!monthly) return null;
  const allMonths = new Set([
    ...Object.values(monthly).flat().map(m => m.month)
  ]);
  const sortedMonths = [...allMonths].sort((a, b) => b.localeCompare(a));

  if (sortedMonths.length === 0) {
    return (
      <div className="bg-card rounded-2xl p-6 border border-border text-center text-sm text-muted-foreground">
        No hay datos mensuales disponibles.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {sortedMonths.map(month => (
        <MonthRow key={month} month={month} monthly={monthly} />
      ))}
    </div>
  );
}