import { useState } from "react";
import { Send, Loader2 } from "lucide-react";
import { sendQuotePdf } from "@/lib/quotePdf";
import { fmtTime, todayLabel } from "./format";

export default function SendQuoteButton({ quote }) {
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  const handleSend = async () => {
    setNote("");
    setBusy(true);
    const now = new Date();
    try {
      const result = await sendQuotePdf({
        ...quote,
        dateLabel: `${todayLabel()} de ${now.getFullYear()}`,
        timeLabel: fmtTime(now.toISOString()),
        fileDate: now.toISOString().slice(0, 10),
        shareText: `${quote.resultDisplay} · Tasa ${quote.rateLabel}: ${quote.rateDisplay} — ¿A cómo está?`,
      });
      if (result === "fallback") {
        setNote("Descargamos el PDF: adjúntalo en el chat de WhatsApp.");
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <button
        onClick={handleSend}
        disabled={busy}
        className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90 transition-opacity disabled:opacity-60"
      >
        {busy ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Send className="w-4 h-4" />
        )}
        {busy ? "Generando PDF…" : "Enviar cotización por WhatsApp"}
      </button>
      {note && (
        <p className="text-[10px] text-muted-foreground text-center mt-1.5">{note}</p>
      )}
    </div>
  );
}