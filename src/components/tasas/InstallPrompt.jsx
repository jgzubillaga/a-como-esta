import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { detectPlatform, installSteps, isStandalone } from "@/lib/installPlatform";

const SNOOZE_KEY = "acomoesta_install_dismissed";
const SNOOZE_MS = 7 * 24 * 60 * 60 * 1000;

export default function InstallPrompt() {
  const [open, setOpen] = useState(false);
  const [deferred, setDeferred] = useState(null);
  const [dismissed, setDismissed] = useState(false);
  const { title, steps } = installSteps(detectPlatform());

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setDeferred(e);
    };
    const installed = () => setOpen(false);
    window.addEventListener("beforeinstallprompt", handler);
    window.addEventListener("appinstalled", installed);
    return () => {
      window.removeEventListener("beforeinstallprompt", handler);
      window.removeEventListener("appinstalled", installed);
    };
  }, []);

  useEffect(() => {
    if (isStandalone()) return;
    const seen = Number(localStorage.getItem(SNOOZE_KEY) || 0);
    if (seen && Date.now() - seen < SNOOZE_MS) return;
    const timer = setTimeout(() => setOpen(true), 1800);
    return () => clearTimeout(timer);
  }, []);

  const close = () => {
    localStorage.setItem(SNOOZE_KEY, String(Date.now()));
    setDismissed(true);
    setTimeout(() => setOpen(false), 150);
  };

  const install = async () => {
    base44.analytics.track({ eventName: "install_app_clicked" });
    if (!deferred) return;
    deferred.prompt();
    await deferred.userChoice;
    setDeferred(null);
    close();
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/40 p-3 pb-[calc(0.75rem_+_env(safe-area-inset-bottom))]"
      onClick={close}
    >
      <div
        className={`w-full max-w-md bg-card border border-border rounded-2xl p-5 pb-4 shadow-xl transition-transform duration-150 ${
          dismissed ? "translate-y-6 opacity-0" : "translate-y-0 opacity-100"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <Download className="w-4 h-4 text-primary" />
            <h2 className="text-sm font-bold">{title}</h2>
          </div>
          <button
            onClick={close}
            aria-label="Cerrar"
            className="p-3 -m-2 rounded-lg text-muted-foreground hover:text-foreground"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {deferred ? (
          <p className="text-xs text-muted-foreground mb-4 leading-relaxed">
            Tenla siempre a mano como una app: se abre con un toque, sin buscar el
            enlace en el navegador.
          </p>
        ) : (
          <ol className="space-y-1.5 mb-4">
            {steps.map((step) => (
              <li key={step} className="text-xs text-muted-foreground leading-relaxed flex gap-1.5">
                <span className="text-primary font-bold">·</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        )}

        <div className="flex gap-2">
          {deferred && (
            <button
              onClick={install}
              className="flex-1 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-semibold"
            >
              Instalar ahora
            </button>
          )}
          <button
            onClick={close}
            className={`py-2.5 rounded-xl text-xs font-medium border border-border ${
              deferred ? "px-4 text-muted-foreground" : "flex-1 text-foreground"
            }`}
          >
            Ahora no
          </button>
        </div>
      </div>
    </div>
  );
}