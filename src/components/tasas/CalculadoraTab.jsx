import { useEffect, useRef, useState } from "react";
import { ArrowLeftRight, Copy, Check } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { fmtBs, fmtNum, fmtRate, fmtTime, parseFormattedAmount } from "./format";
import { useAmountInput } from "./useAmountInput";
import { useCopy } from "./useCopy";
import { withStamp } from "./share";
import { sendQuotePdf } from "@/lib/quotePdf";
import ShareWhatsAppButton from "./ShareWhatsAppButton";
import SharePdfButton from "./SharePdfButton";
import CalculadoraComun from "./CalculadoraComun";

export default function CalculadoraTab({ data }) {
  const [mode, setMode] = useState("conv");
  const [moneda, setMoneda] = useState("usd");
  const [rateSource, setRateSource] = useState("bcv");
  const [amount, setAmount] = useState("");
  const [customRate, setCustomRate] = useState("");
  const [direction, setDirection] = useState("toBs");
  const { copied, copy } = useCopy();
  const amountInput = useAmountInput(setAmount);
  const customRateInput = useAmountInput(setCustomRate);
  const cardRef = useRef(null);

  // Con el teclado numérico abierto, centra la tarjeta para que el resultado siga a la vista.
  const keepCardVisible = () => {
    setTimeout(() => {
      cardRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
    }, 300);
  };

  const rates = data?.[moneda];
  const amt = parseFormattedAmount(amount);
  const symbol = moneda === "usd" ? "$" : "€";
  const customRateValue = parseFormattedAmount(customRate) || null;

  const rateValue =
    rateSource === "bcv"
      ? rates?.vigente
      : rateSource === "bcv_proxima"
      ? rates?.proxima
      : rateSource === "paralelo"
      ? rates?.paralelo
      : rateSource === "p2p"
      ? rates?.p2p?.median
      : customRateValue;

  const rateLabel =
    rateSource === "bcv"
      ? "BCV vigente"
      : rateSource === "bcv_proxima"
      ? "BCV próximo"
      : rateSource === "paralelo"
      ? "Paralelo"
      : rateSource === "p2p"
      ? "Binance"
      : "Tasa propia";

  const updatedAt =
    rateSource === "paralelo"
      ? rates?.paraleloDetalle?.actualizado
      : rateSource === "p2p"
      ? rates?.p2p?.actualizado
      : rates?.bcvConsultado ?? rates?.bcvActualizado;

  // Si la tasa elegida no existe para la moneda activa, se vuelve a la BCV.
  useEffect(() => {
    const disponible =
      rateSource === "bcv" ||
      rateSource === "propia" ||
      (rateSource === "bcv_proxima" && !!rates?.proxima) ||
      (rateSource === "paralelo" && !!rates?.paralelo) ||
      (rateSource === "p2p" && !!rates?.p2p?.median);
    if (!disponible) setRateSource("bcv");
  }, [rateSource, rates]);

  const result =
    rateValue && amt > 0 ? (direction === "toBs" ? amt * rateValue : amt / rateValue) : null;

  const resultDisplay =
    result != null
      ? direction === "toBs"
        ? fmtBs(result)
        : `${symbol} ${fmtNum(result)}`
      : null;

  // KPI de marketing: una conversión mostrada cuenta como un uso de la calculadora.
  const usageTracked = useRef(false);
  useEffect(() => {
    if (!resultDisplay) {
      usageTracked.current = false;
      return;
    }
    if (usageTracked.current) return;
    usageTracked.current = true;
    base44.analytics.track({ eventName: "calculator_used" });
  }, [resultDisplay]);

  const formula =
    rateValue && amt > 0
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

  const unitOut = direction === "toBs" ? "Bs." : moneda === "usd" ? "USD" : "EUR";

  const pillClass = (active) =>
    `inline-flex items-center justify-center min-h-[40px] px-2 rounded-full text-[10.5px] font-medium whitespace-nowrap transition-colors ${
      active
        ? "bg-primary text-primary-foreground"
        : "bg-muted text-muted-foreground border border-border hover:text-foreground"
    }`;

  const modeClass = (active) =>
    `min-h-[40px] rounded-lg text-[12px] font-semibold transition-colors ${
      active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
    }`;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-1 rounded-xl border border-border bg-card p-1">
        <button onClick={() => setMode("conv")} className={modeClass(mode === "conv")}>
          Conversión
        </button>
        <button onClick={() => setMode("calc")} className={modeClass(mode === "calc")}>
          Calculadora
        </button>
      </div>

      {mode === "calc" ? (
        <CalculadoraComun />
      ) : (
        <>
          <div ref={cardRef} className="rounded-2xl bg-card border border-border overflow-hidden">
            <div className="px-4 pt-3.5 pb-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-heading text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                  Tengo
                </span>
                <div className="flex gap-0.5 rounded-full bg-muted border border-border p-0.5">
                  <button
                    onClick={() => setMoneda("usd")}
                    aria-label="Dólar"
                    className={`min-w-[44px] min-h-[34px] rounded-full text-[12px] font-semibold transition-colors ${
                      moneda === "usd"
                        ? "bg-card text-foreground shadow-sm"
                        : "text-muted-foreground"
                    }`}
                  >
                    $
                  </button>
                  <button
                    onClick={() => setMoneda("eur")}
                    aria-label="Euro"
                    className={`min-w-[44px] min-h-[34px] rounded-full text-[12px] font-semibold transition-colors ${
                      moneda === "eur"
                        ? "bg-card text-foreground shadow-sm"
                        : "text-muted-foreground"
                    }`}
                  >
                    €
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-1.5 mt-1">
                <span className="text-[24px] font-bold text-muted-foreground shrink-0">
                  {direction === "toBs" ? symbol : "Bs."}
                </span>
                <input
                  ref={amountInput.ref}
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  value={amount}
                  onChange={amountInput.onChange}
                  onFocus={keepCardVisible}
                  enterKeyHint="done"
                  placeholder="0,00"
                  className="w-full min-w-0 bg-transparent text-[30px] font-bold tabular-nums text-figure placeholder:text-muted-foreground/40 focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap gap-1.5 mt-2.5">
                <button onClick={() => setRateSource("bcv")} className={pillClass(rateSource === "bcv")}>
                  BCV
                </button>
                <button
                  onClick={() => setRateSource("bcv_proxima")}
                  disabled={!rates?.proxima}
                  className={`${pillClass(rateSource === "bcv_proxima")} disabled:opacity-40`}
                >
                  BCV próx.
                </button>
                <button
                  onClick={() => setRateSource("paralelo")}
                  disabled={!rates?.paralelo}
                  className={`${pillClass(rateSource === "paralelo")} disabled:opacity-40`}
                >
                  Paralelo
                </button>
                <button
                  onClick={() => setRateSource("p2p")}
                  disabled={!rates?.p2p?.median}
                  className={`${pillClass(rateSource === "p2p")} disabled:opacity-40`}
                >
                  USDT
                </button>
                <button
                  onClick={() => setRateSource("propia")}
                  className={pillClass(rateSource === "propia")}
                >
                  Propia
                </button>
              </div>

              {rateSource === "propia" && (
                <div className="flex items-center gap-2 mt-2.5">
                  <span className="text-[13px] font-semibold text-muted-foreground shrink-0">Bs.</span>
                  <input
                    ref={customRateInput.ref}
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    value={customRate}
                    onChange={customRateInput.onChange}
                    onFocus={keepCardVisible}
                    enterKeyHint="done"
                    placeholder="Tasa negociada"
                    className="w-full min-w-0 bg-muted border border-border rounded-lg px-3 py-2 text-[15px] font-bold tabular-nums text-figure placeholder:text-muted-foreground/60 placeholder:font-medium focus:outline-none"
                  />
                </div>
              )}
            </div>

            <div className="relative">
              <div className="h-px bg-border" />
              <button
                onClick={() => setDirection(direction === "toBs" ? "fromBs" : "toBs")}
                aria-label="Invertir conversión"
                className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-md active:scale-95 transition-transform"
              >
                <ArrowLeftRight className="w-4 h-4 rotate-90" />
              </button>
            </div>

            <div className="px-4 pt-6 pb-4 bg-muted/50">
              <div className="flex items-baseline justify-between">
                <span className="font-heading text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                  Son
                </span>
                <span className="text-[11px] font-semibold text-muted-foreground">{unitOut}</span>
              </div>
              <div className="flex items-center justify-between gap-2 mt-1">
                <div className="text-[length:clamp(24px,7.5vw,30px)] font-bold tabular-nums text-primary leading-tight truncate">
                  {resultDisplay || <span className="text-muted-foreground/40">—</span>}
                </div>
                <button
                  onClick={() => resultDisplay && copy(resultDisplay)}
                  disabled={!resultDisplay}
                  aria-label="Copiar resultado"
                  className="p-2.5 rounded-full text-muted-foreground hover:text-primary transition-colors disabled:opacity-30 shrink-0"
                >
                  {copied === resultDisplay ? (
                    <Check className="w-4 h-4 text-primary" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="px-1 space-y-0.5">
            <p className="text-[11px] text-muted-foreground">
              1 {symbol} · {rateLabel} ={" "}
              <span className="font-semibold text-foreground">
                {rateValue ? `Bs. ${fmtRate(rateValue)}` : "—"}
              </span>
            </p>
            <p className="text-[10px] text-muted-foreground">
              {rateSource === "propia"
                ? "Tasa ingresada por ti"
                : updatedAt
                ? `Actualizado ${fmtTime(updatedAt)}`
                : "Sin hora de consulta"}
            </p>
          </div>

          {formula && (
            <div className="text-[11px] text-muted-foreground bg-muted border border-border rounded-xl px-3 py-2">
              {formula}
            </div>
          )}

          {resultDisplay && (
            <div className="grid grid-cols-2 gap-2">
              <ShareWhatsAppButton
                text={shareText}
                className="min-h-[44px] bg-secondary text-foreground hover:bg-secondary/80"
              />
              <SharePdfButton onSend={() => sendQuotePdf(withStamp(pdfQuote))} />
            </div>
          )}
        </>
      )}
    </div>
  );
}