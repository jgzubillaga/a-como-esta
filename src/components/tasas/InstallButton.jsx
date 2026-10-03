import { useState, useEffect } from "react";
import { Download } from "lucide-react";

export default function InstallButton() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isStandalone, setIsStandalone] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone === true;
    if (standalone) {
      setIsStandalone(true);
      return;
    }

    const isiOS =
      /iphone|ipad|ipod/.test(window.navigator.userAgent.toLowerCase()) &&
      !window.MSStream;
    if (isiOS) {
      setIsIOS(true);
      return;
    }

    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
  };

  if (isStandalone) return null;

  if (isIOS) {
    return (
      <p className="text-[10px] text-muted-foreground text-center leading-relaxed">
        En iPhone: toca el botón Compartir y selecciona "Agregar a pantalla de
        inicio"
      </p>
    );
  }

  if (!deferredPrompt) return null;

  return (
    <button
      onClick={handleInstall}
      className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors"
    >
      <Download className="w-3.5 h-3.5" />
      Instalar app
    </button>
  );
}