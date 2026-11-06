import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend
} from "recharts";
import { fmtNum } from "./format";

const COLORS = {
  BCV: "hsl(var(--chart-bcv))",
  Paralela: "hsl(var(--chart-paralelo))",
  Binance: "hsl(var(--chart-binance))",
};

const MONTHS_ES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

function fmtDateShort(fecha) {
  const d = new Date(fecha + "T12:00:00");
  return `${d.getDate()} ${MONTHS_ES[d.getMonth()]}`;
}

function fmtDateFull(fecha) {
  const d = new Date(fecha + "T12:00:00");
  return d.toLocaleDateString("es-VE", { day: "numeric", month: "long", year: "numeric" });
}

function ChartTooltip({ active, payload, label, chartData }) {
  if (!active || !payload?.length) return null;
  const bcvValue = payload.find(p => p.dataKey === "BCV")?.value;
  const idx = chartData.findIndex(d => d.fecha === label);

  return (
    <div className="bg-card border border-border rounded-lg p-3 shadow-lg text-xs max-w-[220px]">
      <div className="font-bold mb-2">{fmtDateFull(label)}</div>
      {payload.map(p => {
        let prevValue = null;
        for (let i = idx - 1; i >= 0; i--) {
          if (chartData[i][p.dataKey] != null) {
            prevValue = chartData[i][p.dataKey];
            break;
          }
        }
        const variation = prevValue != null && prevValue !== 0
          ? ((p.value / prevValue) - 1) * 100 : null;
        const diff = p.dataKey !== "BCV" && bcvValue != null ? p.value - bcvValue : null;
        const diffPct = diff != null && bcvValue !== 0 ? ((p.value / bcvValue) - 1) * 100 : null;

        return (
          <div key={p.dataKey} className="mb-1.5">
            <div className="flex justify-between gap-3">
              <span style={{ color: p.color }} className="font-medium">{p.dataKey}</span>
              <span className="font-bold tabular-nums">Bs. {fmtNum(p.value)}</span>
            </div>
            <div className="flex justify-between text-[10px] text-muted-foreground ml-2">
              {variation != null && (
                <span>{variation >= 0 ? "+" : ""}{variation.toFixed(2)}% vs anterior</span>
              )}
              {diffPct != null && (
                <span>Brecha: {diffPct >= 0 ? "+" : ""}{diffPct.toFixed(2)}%</span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function HistorialChart({ chartData }) {
  const hasData = chartData.length > 1;
  if (!hasData) return null;

  const renderTooltip = (props) => <ChartTooltip {...props} chartData={chartData} />;

  return (
    <div className="bg-card rounded-2xl p-4 border border-border">
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
          <XAxis
            dataKey="fecha"
            tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
            tickFormatter={fmtDateShort}
            minTickGap={30}
          />
          <YAxis
            tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
            tickFormatter={(v) => fmtNum(v, 0)}
            width={50}
            domain={["auto", "auto"]}
          />
          <Tooltip content={renderTooltip} />
          <Legend wrapperStyle={{ fontSize: "11px" }} />
          <Line type="monotone" dataKey="BCV" stroke={COLORS.BCV} strokeWidth={2} dot={false} connectNulls />
          <Line type="monotone" dataKey="Paralela" stroke={COLORS.Paralela} strokeWidth={2} dot={false} connectNulls />
          <Line type="monotone" dataKey="Binance" stroke={COLORS.Binance} strokeWidth={2} dot={false} connectNulls />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}