import { useState, useEffect, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import HistorialChart from "./HistorialChart";
import HistorialStats from "./HistorialStats";
import HistorialMonthly from "./HistorialMonthly";

const PERIODS = [
  { days: 7, label: "7d" },
  { days: 30, label: "30d" },
  { days: 90, label: "90d" },
  { days: -1, label: "Este año" },
  { days: 0, label: "Todo" },
];

export default function HistorialTab() {
  const [days, setDays] = useState(-1);
  const [currency, setCurrency] = useState("usd");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [importing, setImporting] = useState(true);
  const [error, setError] = useState(false);
  const [view, setView] = useState("chart");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");

  useEffect(() => {
    (async () => {
      try {
        await base44.functions.invoke("importHistorial", {});
      } catch {} finally {
        setImporting(false);
      }
    })();
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const params = { currency };
      if (customStart && customEnd) {
        params.startDate = customStart;
        params.endDate = customEnd;
      } else {
        params.days = days;
      }
      const res = await base44.functions.invoke("getHistorial", params);
      setData(res.data);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [days, currency, customStart, customEnd]);

  useEffect(() => {
    if (!importing) load();
  }, [load, importing]);

  const chartData = (() => {
    if (!data) return [];
    const dateMap = {};
    const addToMap = (arr, key) => {
      for (const item of arr) {
        if (!dateMap[item.fecha]) dateMap[item.fecha] = { fecha: item.fecha };
        dateMap[item.fecha][key] = item.value;
      }
    };
    addToMap(data.bcv || [], "BCV");
    addToMap(data.paralelo || [], "Paralela");
    addToMap(data.binance || [], "Binance");
    return Object.values(dateMap).sort((a, b) => a.fecha.localeCompare(b.fecha));
  })();

  const hasData = chartData.length > 1;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2">
        {PERIODS.map(p => (
          <button
            key={p.label}
            onClick={() => { setDays(p.days); setCustomStart(""); setCustomEnd(""); }}
            className={`py-2 rounded-xl font-medium text-[11px] transition-colors ${
              days === p.days && !customStart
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

      <div className="flex gap-2 items-center">
        <input
          type="date"
          value={customStart}
          onChange={(e) => setCustomStart(e.target.value)}
          className="flex-1 bg-card border border-border rounded-lg px-2 py-1.5 text-[11px] text-foreground"
        />
        <span className="text-[10px] text-muted-foreground">→</span>
        <input
          type="date"
          value={customEnd}
          onChange={(e) => setCustomEnd(e.target.value)}
          className="flex-1 bg-card border border-border rounded-lg px-2 py-1.5 text-[11px] text-foreground"
        />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={() => setView("chart")}
          className={`py-2 rounded-xl font-medium text-xs transition-colors ${
            view === "chart"
              ? "bg-secondary text-foreground border border-border"
              : "bg-card text-muted-foreground border border-border"
          }`}
        >
          Gráfico
        </button>
        <button
          onClick={() => setView("monthly")}
          className={`py-2 rounded-xl font-medium text-xs transition-colors ${
            view === "monthly"
              ? "bg-secondary text-foreground border border-border"
              : "bg-card text-muted-foreground border border-border"
          }`}
        >
          Mensual
        </button>
      </div>

      {importing && (
        <div className="bg-card rounded-2xl p-4 border border-border flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <div className="w-4 h-4 border-2 border-border border-t-primary rounded-full animate-spin" />
          Importando datos históricos…
        </div>
      )}

      {loading && !importing && (
        <div className="bg-card rounded-2xl p-8 border border-border flex items-center justify-center">
          <div className="w-6 h-6 border-2 border-border border-t-primary rounded-full animate-spin" />
        </div>
      )}

      {error && (
        <div className="bg-card rounded-2xl p-6 border border-border text-center text-sm text-muted-foreground">
          No se pudo cargar el historial. Intenta de nuevo.
        </div>
      )}

      {!loading && !importing && !error && view === "chart" && (
        <>
          {hasData ? (
            <HistorialChart chartData={chartData} />
          ) : (
            <div className="bg-card rounded-2xl p-6 border border-border text-center text-sm text-muted-foreground">
              No hay suficientes datos para el período seleccionado.
            </div>
          )}
          <HistorialStats stats={data?.stats} />
        </>
      )}

      {!loading && !importing && !error && view === "monthly" && (
        <HistorialMonthly monthly={data?.monthly} />
      )}
    </div>
  );
}