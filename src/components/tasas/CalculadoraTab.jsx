import { useState } from "react";
import { ArrowLeftRight, Copy, Check } from "lucide-react";
import { fmtBs, fmtNum, parseAmount } from "./format";
import { useCopy } from "./useCopy";

export default function CalculadoraTab({ data }) {
  const [moneda, setMoneda] = useState("usd");
  const [amount, setAmount] = useState("");
  const [direction, setDirection] = useState("toBs");
  const { copied, copy } = useCopy();

  const rates = data?.[moneda];
  const amt = parseAmount(amount);
  const symbol = moneda === "usd" ? "$" : "€";

  const convert = (rate) => {
    if (!rate || amt <= 0) return null;
    return direction === "toBs" ? amt * rate : amt / rate;
  };

  const rows = [
    { label: "Paralelo", value: rates ? convert(rates.paralelo) : null },
    { label: "BCV hoy", value: rates ? convert(rates.vigente) : null },
    { label: "BCV mañana", value: rates ? convert(rates.proxima) : null },
  ];

  const displayValue = (val) => {
    if (val == null) return "—";
    return direction === "toBs" ? fmtBs(val) : `${symbol} ${fmtNum(val)}`;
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
        {direction === "toBs" ? `${symbol} → Bs.` : `Bs. → ${symbol}`}
      </p>

      <div className="space-y-2">
        {rows.map((row) => {
          const dv = displayValue(row.value);
          return (
            <div
              key={row.label}
              className="flex justify-between items-center bg-card rounded-xl p-4 border border-border"
            >
              <div>
                <div className="text-[11px] text-muted-foreground uppercase tracking-wider mb-0.5">
                  {row.label}
                </div>
                <div className="text-xl font-bold tabular-nums text-figure">{dv}</div>
              </div>
              <button
                onClick={() => copy(dv)}
                className="p-2 text-muted-foreground hover:text-primary"
              >
                {copied === dv ? (
                  <Check className="w-4 h-4 text-green-600 dark:text-green-400" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}