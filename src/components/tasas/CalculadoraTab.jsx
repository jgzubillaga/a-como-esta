import { useState } from "react";
import { ArrowLeftRight, Copy, Check } from "lucide-react";
import { fmtBs, fmtNum, fmtRate, parseFormattedAmount } from "./format";
import { useAmountInput } from "./useAmountInput";
import { useCopy } from "./useCopy";
import { withStamp } from "./share";
import { sendQuotePdf } from "@/lib/quotePdf";
import ShareWhatsAppButton from "./ShareWhatsAppButton";
import SharePdfButton from "./SharePdfButton";
import MontoCalculator from "./MontoCalculator";

export default function CalculadoraTab({ data }) {
  const [moneda, setMoneda] = useState("usd");
  const [rateSource, setRateSource] = useState("bcv");
  const [amount, setAmount] = useState("");
  const [direction, setDirection] = useState("toBs");
  const { copied, copy } = useCopy();
  const amountInput = useAmountInput(setAmount);

  const rates = data?.[moneda];
  const amt = parseFormattedAmount(amount);
  const symbol = moneda === "usd" ? "$" : "€";

  const rateValue = rateSource === "bcv"
    ? rates?.vigente
    : rateSource === "bcv_proxima"
    ? rates?.proxima
    : rates?.p2p?.median ?? rates?.paralelo;
  const rateLabel = rateSource === "bcv"
    ? "BCV vigente"
    : rateSource === "bcv_proxima"
    ? "BCV próximo"
    : rates?.p2p
    ? "Binance"
    : "Paralelo";

  const result = rateValue && amt > 0
    ? direction === "toBs"
      ? amt * rateValue
      : amt / rateValue
    : null;

  const resultDisplay = result != null
    ? direction === "toBs"
      ? fmtBs(result)
      : `${symbol} ${fmtNum(result)}`
    : null;

  const formula = rateValue && amt > 0
    ? direction === "toBs"
      ? `${fmtNum(amt)} ${symbol} × Bs. ${fmtRate(rateValue)} = ${fmtBs(result)}`
      : `${fmtNum(amt)} Bs. ÷ Bs. ${fmtRate(rateValue)} = ${symbol} ${fmtNum(result)}`
    : null;

  const shareText = resultDisplay
    ? `${resultDisplay} · Tasa ${rateLabel}: Bs. ${fmtRate(rateValue)} — ¿A cómo está?`
    : "";

  const pdfQuote = resultDisplay
    ? {
        currencyLabel: moneda === "usd" ? "Dólar ($)" : "Euro (€)",
        rateLabel,
        rateDisplay: `Bs. ${fmtRate(rateValue)}`,
        amountDisplay:
          direction === "toBs" ? `${fmtNum(amt)} ${symbol}` : `Bs. ${fmtNum(amt)}`,
        resultDisplay,
        formula,
      }
    : null;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={() => setMoneda("usd")}
          className={`py-3 rounded-xl font-medium text-sm transition-colors ${
            moneda === "usd"
              ? "bg-primary text-primary-foreground"
              : "bg-card text-muted-foreground border border-border"
          }`}
        >
          $ Dólar
        </button>
        <button
          onClick={() => setMoneda("eur")}
          className={`py-3 rounded-xl font-medium text-sm transition-colors ${
            moneda === "eur"
              ? "bg-primary text-primary-foreground"
              : "bg-card text-muted-foreground border border-border"
          }`}
        >
          € Euro
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <button
          onClick={() => setRateSource("bcv")}
          className={`py-2.5 rounded-xl font-medium text-[11px] transition-colors ${
            rateSource === "bcv"
              ? "bg-secondary text-foreground border border-border"
              : "bg-card text-muted-foreground border border-border"
          }`}
        >
          BCV Hoy
        </button>
        <button
          onClick={() => setRateSource("bcv_proxima")}
          disabled={!rates?.proxima}
          className={`py-2.5 rounded-xl font-medium text-[11px] transition-colors disabled:opacity-40 ${
            rateSource === "bcv_proxima"
              ? "bg-secondary text-foreground border border-border"
              : "bg-card text-muted-foreground border border-border"
          }`}
        >
          BCV Próx.
        </button>
        <button
          onClick={() => setRateSource("p2p")}
          className={`py-2.5 rounded-xl font-medium text-[11px] transition-colors ${
            rateSource === "p2p"
              ? "bg-secondary text-foreground border border-border"
              : "bg-card text-muted-foreground border border-border"
          }`}
        >
          {rates?.p2p ? "Binance" : "Paralelo"}
        </button>
      </div>

      <div className="relative">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl font-bold text-muted-foreground">
          {direction === "toBs" ? symbol : "Bs."}
        </span>
        <input
          ref={amountInput.ref}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={amount}
          onChange={amountInput.onChange}
          placeholder="0,00"
          className="w-full bg-card border border-border rounded-xl pl-10 pr-12 py-4 text-xl font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-primary"
        />
        <button
          onClick={() => setDirection(direction === "toBs" ? "fromBs" : "toBs")}
          className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-muted-foreground hover:text-primary"
        >
          <ArrowLeftRight className="w-4 h-4" />
        </button>
      </div>

      <p className="text-xs text-muted-foreground">
        {direction === "toBs" ? `${symbol} → Bs.` : `Bs. → ${symbol}`} · Tasa {rateLabel}: {rateValue ? `Bs. ${fmtRate(rateValue)}` : "—"}
      </p>

      {resultDisplay && (
        <div className="bg-card rounded-2xl p-5 border border-border">
          <div className="text-[11px] text-muted-foreground uppercase tracking-wider mb-2">
            Resultado
          </div>
          <div className="text-3xl font-extrabold tabular-nums text-figure mb-3">
            {resultDisplay}
          </div>
          {formula && (
            <div className="text-[11px] text-muted-foreground bg-secondary/50 rounded-lg px-3 py-2 mb-3 font-mono">
              {formula}
            </div>
          )}
          <div className="flex gap-2">
            <button
              onClick={() => copy(resultDisplay)}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-secondary text-foreground text-xs font-medium hover:bg-secondary/80 transition-colors"
            >
              {copied === resultDisplay ? (
                <><Check className="w-3.5 h-3.5 text-primary" /> Copiado</>
              ) : (
                <><Copy className="w-3.5 h-3.5" /> Copiar</>
              )}
            </button>
            <ShareWhatsAppButton
              text={shareText}
              className="flex-1 py-2 bg-secondary text-foreground hover:bg-secondary/80"
            />
          </div>
          <div className="mt-2">
            <SharePdfButton onSend={() => sendQuotePdf(withStamp(pdfQuote))} />
          </div>
        </div>
      )}

      <MontoCalculator />
    </div>
  );
}