import { useState } from "react";
import { ArrowLeftRight, Copy, Check } from "lucide-react";
import {
  fmtBs,
  fmtNum,
  fmtNumUpTo,
  fmtRate,
  parseAmount,
  parseFormattedAmount,
} from "./format";
import { useAmountInput } from "./useAmountInput";
import { useCopy } from "./useCopy";
import { withStamp } from "./share";
import { sendQuotePdf } from "@/lib/quotePdf";
import ShareWhatsAppButton from "./ShareWhatsAppButton";
import SharePdfButton from "./SharePdfButton";

const CURRENCIES = [
  { id: "usd", symbol: "$", label: "$ Dólar" },
  { id: "eur", symbol: "€", label: "€ Euro" },
];

function parseInput(raw) {
  const s = String(raw).replace(/[^\d.,]/g, "");
  if (!s) return 0;
  if (!s.includes(",") && s.includes(".")) {
    const parts = s.split(".");
    if (parts.slice(1).every((p) => p.length === 3)) {
      return parseFloat(parts.join("")) || 0;
    }
  }
  return parseAmount(s);
}

export default function MontoCalculator() {
  const [currency, setCurrency] = useState("usd");
  const [direction, setDirection] = useState("toBs");
  const [amount, setAmount] = useState("");
  const [rate, setRate] = useState("");
  const { copied, copy } = useCopy();
  const amountInput = useAmountInput(setAmount);

  const cur = CURRENCIES.find((c) => c.id === currency) || CURRENCIES[0];
  const amt = parseFormattedAmount(amount);
  const rateValue = parseInput(rate);

  const result =
    amt > 0 && rateValue > 0
      ? direction === "toBs"
        ? amt * rateValue
        : amt / rateValue
      : null;

  const resultDisplay =
    result != null
      ? direction === "toBs"
        ? fmtBs(result)
        : `${cur.symbol} ${fmtNum(result)}`
      : null;

  const amountSymbol = direction === "toBs" ? cur.symbol : "Bs.";

  const formula =
    resultDisplay && direction === "toBs"
      ? `${fmtNumUpTo(amt, 4)} ${cur.symbol} × Bs. ${fmtNum(rateValue)} = ${resultDisplay}`
      : resultDisplay
      ? `Bs. ${fmtNumUpTo(amt, 4)} ÷ Bs. ${fmtNum(rateValue)} = ${resultDisplay}`
      : null;

  const shareText = resultDisplay
    ? [
        `Total: ${resultDisplay}`,
        formula,
        "— ¿A cómo está?",
      ].join("\n")
    : "";

  const pdfQuote = resultDisplay
    ? {
        currencyLabel:
          direction === "toBs"
            ? currency === "usd"
              ? "Dólar ($)"
              : "Euro (€)"
            : `Bolívares (Bs.) a ${cur.symbol}`,
        rateLabel: "Tasa negociada",
        rateDisplay: `Bs. ${fmtRate(rateValue)}`,
        amountDisplay:
          direction === "toBs"
            ? `${fmtNumUpTo(amt, 4)} ${cur.symbol}`
            : `Bs. ${fmtNumUpTo(amt, 4)}`,
        resultDisplay,
        formula,
      }
    : null;

  return (
    <div className="bg-card rounded-2xl border border-border p-4 min-[360px]:p-5">
      <div className="flex items-center justify-between mb-3">
        <span className="text-[11px] text-muted-foreground uppercase tracking-wider">
          Cualquier monto
        </span>
        <button
          onClick={() => setDirection(direction === "toBs" ? "fromBs" : "toBs")}
          className="p-2.5 rounded-lg text-muted-foreground hover:text-primary transition-colors"
          aria-label="Invertir conversión"
        >
          <ArrowLeftRight className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2 mb-3">
        <button
          onClick={() => setDirection("toBs")}
          className={`flex items-center justify-center min-h-[44px] rounded-xl font-medium text-[11px] transition-colors ${
            direction === "toBs"
              ? "bg-secondary text-foreground border border-border"
              : "bg-card text-muted-foreground border border-border"
          }`}
        >
          {cur.symbol} → Bs.
        </button>
        <button
          onClick={() => setDirection("fromBs")}
          className={`flex items-center justify-center min-h-[44px] rounded-xl font-medium text-[11px] transition-colors ${
            direction === "fromBs"
              ? "bg-secondary text-foreground border border-border"
              : "bg-card text-muted-foreground border border-border"
          }`}
        >
          Bs. → {cur.symbol}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2 mb-3">
        {CURRENCIES.map((c) => (
          <button
            key={c.id}
            onClick={() => setCurrency(c.id)}
            className={`flex items-center justify-center min-h-[44px] rounded-xl font-medium text-[11px] transition-colors ${
              currency === c.id
                ? "bg-card text-foreground border border-primary"
                : "bg-card text-muted-foreground border border-border"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm text-muted-foreground">Monto</span>
          <div className="relative w-[9.5rem] max-w-full">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-muted-foreground">
              {amountSymbol}
            </span>
            <input
              ref={amountInput.ref}
              type="text"
              inputMode="decimal"
              autoComplete="off"
              value={amount}
              onChange={amountInput.onChange}
              placeholder="0,00"
              className="w-full text-right bg-secondary/40 border border-border rounded-lg pl-10 pr-3 py-2 text-base font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-3">
          <span className="text-sm text-muted-foreground">Tasa</span>
          <div className="relative w-[9.5rem] max-w-full">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-muted-foreground">
              Bs.
            </span>
            <input
              type="text"
              inputMode="decimal"
              value={rate}
              onChange={(e) => setRate(e.target.value)}
              placeholder="0,00"
              className="w-full text-right bg-secondary/40 border border-border rounded-lg pl-10 pr-3 py-2 text-base font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-border pt-3">
          <span className="text-sm text-muted-foreground">Total</span>
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="text-[length:clamp(20px,6vw,24px)] font-extrabold tabular-nums text-figure truncate">
              {resultDisplay || "—"}
            </span>
            <button
              onClick={() => resultDisplay && copy(resultDisplay)}
              disabled={!resultDisplay}
              className="p-2 rounded-lg text-muted-foreground hover:text-primary transition-colors disabled:opacity-30 shrink-0"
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

      {formula && (
        <div className="text-[11px] text-muted-foreground bg-secondary/50 rounded-lg px-3 py-2 mt-3 font-mono">
          {formula}
        </div>
      )}

      <div className="grid grid-cols-2 gap-2 mt-2">
        <ShareWhatsAppButton
          text={shareText}
          className="min-h-[44px] bg-secondary text-foreground border border-border hover:bg-secondary/80"
        />
        <SharePdfButton
          disabled={!pdfQuote}
          onSend={() => sendQuotePdf(withStamp(pdfQuote))}
        />
      </div>
    </div>
  );
}