import { useState, useEffect, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import BottomNav from "@/components/tasas/BottomNav";
import TasasTab from "@/components/tasas/TasasTab";
import CalculadoraTab from "@/components/tasas/CalculadoraTab";
import HistorialTab from "@/components/tasas/HistorialTab";
import NerenereTab from "@/components/tasas/NerenereTab";
import { todayLabel, todayLabelShort } from "@/components/tasas/format";
import Footer from "@/components/tasas/Footer";
import InstallPrompt from "@/components/tasas/InstallPrompt";

export default function Home() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [updatedTime, setUpdatedTime] = useState("Actualizando…");
  const [tab, setTab] = useState("tasas");

  const loadRates = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await base44.functions.invoke("getTasasVES", {});
      setData(res.data);
      const now = new Date();
      const algunDatoEnCache = !!(
        res.data?.usd?.bcvDesdeCache ||
        res.data?.eur?.bcvDesdeCache ||
        res.data?.usd?.p2p?.desdeCache ||
        res.data?.usd?.paraleloDetalle?.desdeCache
      );
      setUpdatedTime(
        (algunDatoEnCache ? "Datos en caché · consultado a las " : "Actualizado a las ") +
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
    <div className="app-viewport bg-background text-foreground font-body pb-[calc(5rem_+_env(safe-area-inset-bottom))]">
      <div className="max-w-md mx-auto px-4 pt-[calc(0.75rem_+_env(safe-area-inset-top))] pb-3">
        <header className="mb-3 flex items-baseline justify-between gap-2 leading-none">
          <h1 className="font-heading text-[15px] min-[360px]:text-[16px] min-[390px]:text-[17px] tracking-wide text-heading shrink-0">
            ¿A cómo está?
          </h1>
          <p className="font-heading text-[15px] min-[360px]:text-[16px] min-[390px]:text-[17px] text-muted-foreground text-right whitespace-nowrap truncate">
            <span className="min-[420px]:hidden">{todayLabelShort()}</span>
            <span className="hidden min-[420px]:inline">{todayLabel()}</span>
          </p>
        </header>

        {tab === "tasas" && (
          <TasasTab
            data={data}
            loading={loading}
            error={error}
            updatedTime={updatedTime}
            onRefresh={loadRates}
          />
        )}
        {tab === "calc" && <CalculadoraTab data={data} />}
        {tab === "historial" && <HistorialTab />}
        {tab === "nere" && <NerenereTab data={data} />}

        <Footer />
      </div>

      <BottomNav tab={tab} setTab={setTab} />
      <InstallPrompt />
    </div>
  );
}