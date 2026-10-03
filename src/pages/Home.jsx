import { useState, useEffect, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import { RefreshCw } from "lucide-react";
import { Image } from "@/components/ui/image";

const fmt = new Intl.NumberFormat("es-VE", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const shortDateFmt = new Intl.DateTimeFormat("es-VE", {
  day: "numeric",
  month: "short",
});

function normFecha(str) {
  const m = String(str).match(/(\d{4})[-\/](\d{2})[-\/](\d{2})/);
  return m ? `${m[1]}-${m[2]}-${m[3]}` : String(str).slice(0, 10);
}

function fechaBonita(str) {
  if (!str) return "";
  const n = normFecha(str);
  const d = new Date(n + "T12:00:00");
  return shortDateFmt.format(d);
}

function money(v) {
  return v != null ? fmt.format(v) + " Bs." : "—";
}

function todayLabel() {
  return new Date()
    .toLocaleDateString("es-VE", {
      weekday: "long",
      day: "numeric",
      month: "long",
      timeZone: "America/Caracas",
    })
    .replace(/^\w/, (c) => c.toUpperCase());
}

const APP_ICON =
  "https://media.base44.com/images/public/user_6aa40dea50d451c968380f64/31f486012_ChatGPTImage21sept202608_21_35pm.png";

function RateRow({ label, d }) {
  const delta =
    d?.proxima != null && d?.vigente
      ? ((d.proxima - d.vigente) / d.vigente) * 100
      : null;

  return (
    <div className="border-t border-[rgba(239,234,217,0.14)] py-[22px]">
      <div className="flex items-baseline justify-between mb-4 flex-wrap gap-2">
        <div className="font-heading text-[17px] text-[#EFEAD9]">{label}</div>
        <div className="font-mono text-[12px] text-[#8FA69B]">
          Brecha{" "}
          <b className="text-[#C9A24B] font-medium">
            {d ? Math.abs(d.brecha).toFixed(1) + "%" : "—"}
          </b>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-[0.85fr_1.15fr] gap-4 sm:gap-6 items-start">
        {/* Paralelo */}
        <div>
          <div className="text-[11px] text-[#8FA69B] tracking-[0.03em] mb-2">
            Paralelo
          </div>
          <div className="font-mono text-[23px] sm:text-[28px] font-medium tabular-nums text-[#C9A24B]">
            {d ? fmt.format(d.paralelo) : "—"}{" "}
            <span className="text-[15px] text-[#8FA69B] font-normal ml-0.5">
              Bs.
            </span>
          </div>
        </div>
        {/* BCV */}
        <div>
          <div className="text-[11px] text-[#8FA69B] tracking-[0.03em] mb-2">
            Oficial (BCV)
          </div>
          <div className="flex flex-col gap-[9px]">
            <div className="flex items-baseline justify-between gap-2.5">
              <span className="text-[12px] text-[#8FA69B] whitespace-nowrap">
                Vigente{" "}
                <span className="font-mono text-[10.5px] text-[#5E7268] ml-1">
                  ({d ? fechaBonita(d.vigenteFecha) : ""})
                </span>
              </span>
              <span className="font-mono text-[19px] sm:text-[22px] font-medium tabular-nums text-[#EFEAD9] whitespace-nowrap">
                {d ? money(d.vigente) : "—"}
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-2.5">
              {d?.proxima != null ? (
                <>
                  <span className="text-[12px] text-[#C9A24B] whitespace-nowrap">
                    Mañana{" "}
                    <span className="font-mono text-[10.5px] text-[#5E7268] ml-1">
                      ({fechaBonita(d.proximaFecha)})
                    </span>
                  </span>
                  <span className="font-mono text-[19px] sm:text-[22px] font-medium tabular-nums text-[#EFEAD9] whitespace-nowrap">
                    {money(d.proxima)}
                    <span
                      className={`ml-1.5 text-[10.5px] ${
                        delta >= 0 ? "text-[#7CAE8F]" : "text-[#C0705A]"
                      }`}
                    >
                      {delta >= 0 ? "▲" : "▼"} {Math.abs(delta).toFixed(1)}%
                    </span>
                  </span>
                </>
              ) : (
                <>
                  <span className="text-[12px] text-[#8FA69B]">Mañana</span>
                  <span className="text-[11.5px] text-[#5E7268] italic">
                    se publica hoy ~6:00 pm
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [updatedTime, setUpdatedTime] = useState("Actualizando…");

  const loadRates = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await base44.functions.invoke("getTasasVES", {});
      setData(res.data);
      const now = new Date();
      setUpdatedTime(
        "Actualizado a las " +
          now.toLocaleTimeString("es-VE", {
            hour: "2-digit",
            minute: "2-digit",
            timeZone: "America/Caracas",
          })
      );
    } catch (e) {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRates();
    const interval = setInterval(loadRates, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [loadRates]);

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 sm:p-8"
      style={{
        background:
          "radial-gradient(1200px 600px at 15% -10%, rgba(201,162,75,0.08), transparent 60%), #0E1A16",
      }}
    >
      <div className="w-full max-w-[680px] bg-[#152420] border border-[rgba(239,234,217,0.14)] rounded-md p-7 sm:p-10 pb-7 relative overflow-hidden">
        {/* Inner gold border */}
        <div className="absolute inset-2 border border-[rgba(201,162,75,0.18)] rounded-sm pointer-events-none" />

        {/* Header */}
        <header className="flex justify-between items-baseline mb-[26px] flex-wrap gap-2 relative">
          <div>
            <div className="font-mono text-[11px] tracking-[0.08em] text-[#8FA69B]">
              TASAS DE CAMBIO —{" "}
              <b className="text-[#C9A24B] font-medium">VENEZUELA</b>
            </div>
            <h1 className="font-heading font-medium text-[22px] mt-1.5 tracking-[0.01em] text-[#EFEAD9]">
              {todayLabel()}
            </h1>
          </div>
        </header>

        {/* Rows */}
        <div className="flex flex-col relative">
          <RateRow label="Dólar estadounidense" d={data?.usd} />
          <RateRow label="Euro" d={data?.eur} />
        </div>

        {/* Error */}
        {error && (
          <div className="font-mono text-[12px] text-[#C0705A] mt-4">
            No se pudo actualizar. Reintentando…
          </div>
        )}

        {/* Footer */}
        <footer className="mt-6 pt-4 border-t border-[rgba(239,234,217,0.14)] flex justify-between items-center font-mono text-[11px] text-[#8FA69B] flex-wrap gap-2.5 relative">
          <span>{updatedTime}</span>
          <button
            onClick={loadRates}
            disabled={loading}
            className="bg-transparent border border-[rgba(239,234,217,0.14)] text-[#8FA69B] font-mono text-[11px] px-3 py-1.5 rounded-sm cursor-pointer transition-colors hover:border-[#C9A24B] hover:text-[#C9A24B] disabled:opacity-50 disabled:cursor-default flex items-center gap-1.5"
          >
            {loading && <RefreshCw className="w-3 h-3 animate-spin" />}
            {loading ? "Actualizando…" : "Actualizar ahora"}
          </button>
        </footer>

        {/* Credit */}
        <div className="mt-4 pt-3.5 border-t border-[rgba(239,234,217,0.14)] flex items-center justify-center gap-2 font-mono text-[10.5px] tracking-[0.02em] text-[#5E7268] relative">
          <Image
            src={APP_ICON}
            alt="JGZubillaga"
            className="w-4 h-4 rounded object-cover"
          />
          <span>Hecho por Juan Gerardo</span>
        </div>
      </div>
    </div>
  );
}