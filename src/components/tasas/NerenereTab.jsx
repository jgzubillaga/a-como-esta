import { useState } from "react";
import { Copy, Check } from "lucide-react";
import { fmtBs, fmtNum, fmtNumUpTo, fmtRate, parseAmount } from "./format";
import { useCopy } from "./useCopy";
import { withStamp } from "./share";
import { sendQuotePdf } from "@/lib/quotePdf";
import ShareWhatsAppButton from "./ShareWhatsAppButton";
import SharePdfButton from "./SharePdfButton";

export default function NerenereTab({ data }) {
  const [mode, setMode] = useState("hoy");
  const [amount, setAmount] = useState("");
  const { copied, copy } = useCopy();

  const amt = parseAmount(amount);
  const usdRate = mode === "hoy" ? data?.usd?.vigente : data?.usd?.proxima;
  const eurRate = mode === "hoy" ? data?.eur?.vigente : data?.eur?.proxima;

  const suma = usdRate != null && eurRate != null ? usdRate + eurRate : null;
  const promedio = suma != null ? suma / 2 : null;
  const total = promedio != null ? promedio * amt : null;
  const totalDisplay = amt > 0 && total != null ? fmtBs(total) : null;
  const mananaUnavailable = mode === "manana" && (usdRate == null || eurRate == null);
  const modeLabel = mode === "hoy" ? "hoy" : "próximo día hábil";

  const shareText = totalDisplay
    ? [
        `Total a pagar (Ñereñere): ${totalDisplay}`,
        `Promedio BCV ${modeLabel}: Bs. ${fmtRate(promedio)}`,
        `Monto: $ ${fmtNumUpTo(amt, 2)}`,
        "— ¿A cómo está?",
      ].join("\n")
    : "";

  const pdfQuote = totalDisplay
    ? {
        currencyLabel: "Dólar + Euro (Ñereñere)",
        rateLabel: `Promedio BCV ${modeLabel}`,
        rateDisplay: `Bs. ${fmtRate(promedio)}`,
        amountDisplay: `$ ${fmtNumUpTo(amt, 2)}`,
        resultDisplay: totalDisplay,
        formula: `(${fmtRate(usdRate)} + ${fmtRate(eurRate)}) ÷ 2 = Bs. ${fmtRate(
          promedio
        )} × $ ${fmtNumUpTo(amt, 2)}`,
      }
    : null;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={() => setMode("hoy")}
          className={`flex items-center justify-center min-h-[48px] px-2 rounded-xl font-medium text-[12px] min-[360px]:text-[13px] leading-tight text-center transition-colors ${
            mode === "hoy"
              ? "bg-primary text-primary-foreground"
              : "bg-card text-muted-foreground border border-border"
          }`}
        >
          Tasa de hoy
        </button>
        <button
          onClick={() => setMode("manana")}
          className={`flex items-center justify-center min-h-[48px] px-2 rounded-xl font-medium text-[12px] min-[360px]:text-[13px] leading-tight text-center transition-colors ${
            mode === "manana"
              ? "bg-primary text-primary-foreground"
              : "bg-card text-muted-foreground border border-border"
          }`}
        >
          Día hábil siguiente
        </button>
      </div>

      <div>
        <label className="text-[11px] text-muted-foreground uppercase tracking-wider mb-1 block">
          Monto en $
        </label>
        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl font-bold text-muted-foreground">
            $
          </span>
          <input
            type="text"
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0,00"
            className="w-full min-h-[48px] bg-card border border-border rounded-xl pl-10 pr-4 py-3 text-xl font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>

      {mananaUnavailable ? (
        <div className="bg-card rounded-xl p-4 border border-border text-sm text-muted-foreground">
          Aún no se publica la tasa de mañana. Vuelve después de las 6:00 pm.
        </div>
      ) : (
        <>
          <div className="bg-card rounded-2xl p-5 border border-border space-y-2.5">
            <div className="flex justify-between items-baseline">
              <span className="text-sm text-muted-foreground">Tasa $ BCV</span>
              <span className="font-bold tabular-nums text-figure">
                {usdRate != null ? `Bs. ${fmtRate(usdRate)}` : "—"}
              </span>
            </div>
            <div className="flex justify-between items-baseline">
              <span className="text-sm text-muted-foreground">Tasa € BCV</span>
              <span className="font-bold tabular-nums text-figure">
                {eurRate != null ? `Bs. ${fmtRate(eurRate)}` : "—"}
              </span>
            </div>
            <div className="flex justify-between items-baseline border-t border-border pt-2.5">
              <span className="text-sm text-muted-foreground">Suma</span>
              <span className="font-bold tabular-nums text-figure">
                {suma != null ? `Bs. ${fmtRate(suma)}` : "—"}
              </span>
            </div>
            <div className="flex justify-between items-baseline">
              <span className="text-sm text-muted-foreground">Promedio</span>
              <span className="font-bold tabular-nums text-figure">
                {promedio != null ? fmtRate(promedio) : "—"}
              </span>
            </div>
            <div className="flex justify-between items-baseline">
              <span className="text-sm text-muted-foreground">Monto</span>
              <span className="font-bold tabular-nums text-figure">{fmtNumUpTo(amt, 2)}</span>
            </div>
          </div>

          <div className="bg-primary text-primary-foreground rounded-2xl p-4 min-[360px]:p-6">
            <div className="flex justify-between items-center gap-3">
              <div className="min-w-0">
                <div className="text-[11px] uppercase tracking-wider opacity-80 mb-1">
                  Total a pagar
                </div>
                <div className="text-[length:clamp(22px,7vw,30px)] font-extrabold tabular-nums whitespace-nowrap">
                  {totalDisplay || "—"}
                </div>
              </div>
              <button
                onClick={() => totalDisplay && copy(totalDisplay)}
                disabled={!totalDisplay}
                className="p-3 rounded-full bg-primary-foreground/10 hover:bg-primary-foreground/20 transition-colors disabled:opacity-30"
              >
                {copied === totalDisplay ? (
                  <Check className="w-5 h-5" />
                ) : (
                  <Copy className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <ShareWhatsAppButton
              text={shareText}
              className="min-h-[44px] bg-card text-foreground border border-border hover:bg-secondary"
            />
            <SharePdfButton
              disabled={!pdfQuote}
              onSend={() => sendQuotePdf(withStamp(pdfQuote))}
            />
          </div>
        </>
      )}
    </div>
  );
}