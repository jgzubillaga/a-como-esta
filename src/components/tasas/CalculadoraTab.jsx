import { useState } from "react";
import { ArrowLeftRight, Copy, Check, Share2 } from "lucide-react";
import { fmtBs, fmtNum, fmtRate, parseAmount } from "./format";
import { useCopy } from "./useCopy";
import SendQuoteButton from "./SendQuoteButton";

export default function CalculadoraTab({ data }) {
  const [moneda, setMoneda] = useState("usd");
  const [rateSource, setRateSource] = useState("bcv");
  const [amount, setAmount] = useState("");
  const [direction, setDirection] = useState("toBs");
  const { copied, copy } = useCopy();

  const rates = data?.[moneda];
  const amt = parseAmount(amount);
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
    : "Binance";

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

  const handleShare = async () => {
    if (!resultDisplay) return;
    const text = `${resultDisplay} (tasa ${rateLabel}: ${fmtNum(rateValue)} Bs.) — ¿A cómo está?`;
    if (navigator.share) {
      try { await navigator.share({ title: "¿A cómo está?", text }); } catch {}
    } else {
      copy(text);
    }
  };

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
          Binance
        </button>
      </div>

      <div className="relative">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl font-bold text-muted-foreground">
          {direction === "toBs" ? symbol : "Bs."}
        </span>
        <input
          type="text"
          inputMode="decimal"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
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
                <><Check className="w-3.5 h-3.5 text-green-600 dark:text-green-400" /> Copiado</>
              ) : (
                <><Copy className="w-3.5 h-3.5" /> Copiar</>
              )}
            </button>
            <button
              onClick={handleShare}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-secondary text-foreground text-xs font-medium hover:bg-secondary/80 transition-colors"
            >
              <Share2 className="w-3.5 h-3.5" /> Compartir
            </button>
          </div>
          <div className="mt-2">
            <SendQuoteButton
              quote={{
                currencyLabel: moneda === "usd" ? "Dólar ($)" : "Euro (€)",
                rateLabel,
                rateDisplay: `Bs. ${fmtRate(rateValue)}`,
                amountDisplay:
                  direction === "toBs"
                    ? `${fmtNum(amt)} ${symbol}`
                    : `Bs. ${fmtNum(amt)}`,
                resultDisplay,
                formula,
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}