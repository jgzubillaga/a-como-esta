import { useState, useEffect, useCallback } from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend
} from "recharts";
import { base44 } from "@/api/base44Client";
import { fmtNum } from "./format";

const PERIODS = [
  { days: 7, label: "7 días" },
  { days: 30, label: "30 días" },
  { days: 90, label: "90 días" },
  { days: 0, label: "Todo" },
];

export default function HistorialTab() {
  const [days, setDays] = useState(30);
  const [currency, setCurrency] = useState("usd");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await base44.functions.invoke("getHistorial", { days, currency });
      setData(res.data);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [days, currency]);

  useEffect(() => {
    load();
  }, [load]);

  // Merge all dates into a single dataset
  const chartData = (() => {
    if (!data) return [];
    const dateMap = {};
    const addToMap = (arr, key) => {
      for (const item of arr) {
        const d = item.fecha;
        if (!dateMap[d]) dateMap[d] = { fecha: d };
        dateMap[d][key] = item.value;
      }
    };
    addToMap(data.bcv || [], "BCV");
    addToMap(data.binance || [], "Binance");
    addToMap(data.paralelo || [], "Paralelo");
    return Object.values(dateMap).sort((a, b) =>
      a.fecha.localeCompare(b.fecha)
    );
  })();

  const hasData = chartData.length > 1;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-4 gap-2">
        {PERIODS.map((p) => (
          <button
            key={p.days}
            onClick={() => setDays(p.days)}
            className={`py-2.5 rounded-xl font-medium text-[11px] transition-colors ${
              days === p.days
                ? "bg-primary text-primary-foreground"
                : "bg-card text-muted-foreground border border-border"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={() => setCurrency("usd")}
          className={`py-2.5 rounded-xl font-medium text-xs transition-colors ${
            currency === "usd"
              ? "bg-secondary text-foreground border border-border"
              : "bg-card text-muted-foreground border border-border"
          }`}
        >
          $ Dólar
        </button>
        <button
          onClick={() => setCurrency("eur")}
          className={`py-2.5 rounded-xl font-medium text-xs transition-colors ${
            currency === "eur"
              ? "bg-secondary text-foreground border border-border"
              : "bg-card text-muted-foreground border border-border"
          }`}
        >
          € Euro
        </button>
      </div>

      {loading && (
        <div className="bg-card rounded-2xl p-8 border border-border flex items-center justify-center">
          <div className="w-6 h-6 border-2 border-border border-t-primary rounded-full animate-spin" />
        </div>
      )}

      {error && (
        <div className="bg-card rounded-2xl p-6 border border-border text-center text-sm text-muted-foreground">
          No se pudo cargar el historial. Intenta de nuevo.
        </div>
      )}

      {!loading && !error && !hasData && (
        <div className="bg-card rounded-2xl p-6 border border-border text-center text-sm text-muted-foreground">
          Aún no hay suficientes datos históricos.
          <br />
          Vuelve en unos días para ver la evolución de las tasas.
        </div>
      )}

      {!loading && !error && hasData && (
        <div className="bg-card rounded-2xl p-4 border border-border">
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis
                dataKey="fecha"
                tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
                tickFormatter={(v) => {
                  const d = new Date(v + "T12:00:00");
                  return d.toLocaleDateString("es-VE", { day: "numeric", month: "short" });
                }}
              />
              <YAxis
                tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
                tickFormatter={(v) => fmtNum(v, 0)}
                width={50}
              />
              <Tooltip
                contentStyle={{
                  background: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                  fontSize: "12px",
                }}
                labelFormatter={(v) => {
                  const d = new Date(v + "T12:00:00");
                  return d.toLocaleDateString("es-VE", { day: "numeric", month: "long", year: "numeric" });
                }}
                formatter={(v) => "Bs. " + fmtNum(v)}
              />
              <Legend wrapperStyle={{ fontSize: "11px" }} />
              <Line type="monotone" dataKey="BCV" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="Binance" stroke="#f59e0b" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="Paralelo" stroke="#6366f1" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}