import { useState, useEffect, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import BottomNav from "@/components/tasas/BottomNav";
import TasasTab from "@/components/tasas/TasasTab";
import CalculadoraTab from "@/components/tasas/CalculadoraTab";
import NerenereTab from "@/components/tasas/NerenereTab";
import { todayLabel } from "@/components/tasas/format";
import { Image } from "@/components/ui/image";
import Footer from "@/components/tasas/Footer";

const LOGO_URL =
  "https://media.base44.com/images/public/6ac0fc28989c2134a557b9fd/dc6b32cf0_JGZ_LOGO__500_x_500_px_-removebg-preview.ico";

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
    <div className="min-h-screen bg-background text-foreground font-body pb-20">
      <div className="max-w-md mx-auto px-5 py-8">
        <header className="mb-8">
          <div className="flex items-center gap-2 mb-3">
            <div className="h-7 w-7 rounded-md overflow-hidden dark:bg-white/90">
              <Image
                src={LOGO_URL}
                alt="JGZ"
                className="h-full w-full object-contain"
              />
            </div>
            <span className="text-xs font-semibold text-muted-foreground">
              Juan Gerardo Zubillaga
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Tasas VES</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{todayLabel()}</p>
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
        {tab === "nere" && <NerenereTab data={data} />}

        <Footer />
      </div>

      <BottomNav tab={tab} setTab={setTab} />
    </div>
  );
}