import { useState } from "react";
import { FileText, Loader2 } from "lucide-react";

export default function SharePdfButton({
  onSend,
  label = "Compartir PDF",
  className = "",
  disabled = false,
}) {
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  const handleSend = async () => {
    if (disabled || busy) return;
    setNote("");
    setBusy(true);
    try {
      const result = await onSend();
      if (result === "fallback") {
        setNote("Descargamos el PDF: adjúntalo en el chat de WhatsApp.");
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={className}>
      <button
        onClick={handleSend}
        disabled={busy || disabled}
        className="w-full flex items-center justify-center gap-2 min-h-[44px] py-2.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90 transition-opacity disabled:opacity-60"
      >
        {busy ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <FileText className="w-4 h-4" />
        )}
        {busy ? "Generando PDF…" : label}
      </button>
      {note && (
        <p className="text-[10px] text-muted-foreground text-center mt-1.5">{note}</p>
      )}
    </div>
  );
}