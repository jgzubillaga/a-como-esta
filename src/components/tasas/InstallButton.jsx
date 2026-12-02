import { useState, useEffect } from "react";
import { Download } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function InstallButton() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstall = async () => {
    base44.analytics.track({ eventName: "install_app_clicked" });
    if (deferredPrompt) {
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      setDeferredPrompt(null);
      return;
    }
    setShowHint((v) => !v);
  };

  return (
    <div className="flex flex-col items-center gap-1">
      <button
        onClick={handleInstall}
        className="flex items-center justify-center gap-1.5 min-h-[44px] px-3 rounded-lg text-xs text-muted-foreground hover:text-primary transition-colors"
      >
        <Download className="w-3.5 h-3.5" />
        Instalar app
      </button>
      {showHint && !deferredPrompt && (
        <p className="text-[10px] text-muted-foreground text-center leading-relaxed max-w-[220px]">
          En iPhone: toca el botón Compartir y selecciona "Agregar a pantalla de
          inicio". En Android/Chrome: usa el menú del navegador (⋮) y elige
          "Instalar app" o "Agregar a pantalla de inicio".
        </p>
      )}
    </div>
  );
}