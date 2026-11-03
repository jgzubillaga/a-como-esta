import { useState } from "react";
import { Copy, Check } from "lucide-react";
import { fmtNum, fmtNumUpTo, parseAmount } from "./format";
import { useCopy } from "./useCopy";
import ShareWhatsAppButton from "./ShareWhatsAppButton";

const CURRENCIES = [
  { id: "usd", symbol: "$", label: "$" },
  { id: "eur", symbol: "€", label: "€" },
  { id: "ves", symbol: "Bs.", label: "Bs." },
];

export default function MontoCalculator() {
  const [currency, setCurrency] = useState("usd");
  const [qty, setQty] = useState("");
  const [price, setPrice] = useState("");
  const { copied, copy } = useCopy();

  const cur = CURRENCIES.find((c) => c.id === currency) || CURRENCIES[0];
  const quantity = parseAmount(qty);
  const unitPrice = parseAmount(price);
  const total = quantity > 0 && unitPrice > 0 ? quantity * unitPrice : null;
  const totalDisplay = total != null ? `${cur.symbol} ${fmtNum(total)}` : null;
  const shareText = totalDisplay
    ? [
        `Total: ${totalDisplay}`,
        `${fmtNumUpTo(quantity, 4)} × ${cur.symbol} ${fmtNum(unitPrice)}`,
        "— ¿A cómo está?",
      ].join("\n")
    : "";

  return (
    <div className="bg-card rounded-2xl border border-border p-5">
      <div className="text-[11px] text-muted-foreground uppercase tracking-wider mb-3">
        Cualquier monto
      </div>

      <div className="grid grid-cols-3 gap-2 mb-3">
        {CURRENCIES.map((c) => (
          <button
            key={c.id}
            onClick={() => setCurrency(c.id)}
            className={`py-2.5 rounded-xl font-medium text-[11px] transition-colors ${
              currency === c.id
                ? "bg-secondary text-foreground border border-border"
                : "bg-card text-muted-foreground border border-border"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm text-muted-foreground">Cantidad</span>
          <input
            type="text"
            inputMode="decimal"
            value={qty}
            onChange={(e) => setQty(e.target.value)}
            placeholder="0"
            className="w-32 text-right bg-secondary/40 border border-border rounded-lg px-3 py-2 text-base font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="flex items-center justify-between gap-3">
          <span className="text-sm text-muted-foreground">Precio</span>
          <div className="relative w-40">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-muted-foreground">
              {cur.symbol}
            </span>
            <input
              type="text"
              inputMode="decimal"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="0,00"
              className="w-full text-right bg-secondary/40 border border-border rounded-lg pl-9 pr-3 py-2 text-base font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-border pt-3">
          <span className="text-sm text-muted-foreground">Total</span>
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="text-2xl font-extrabold tabular-nums text-figure truncate">
              {totalDisplay || "—"}
            </span>
            <button
              onClick={() => totalDisplay && copy(totalDisplay)}
              disabled={!totalDisplay}
              className="p-2 rounded-lg text-muted-foreground hover:text-primary transition-colors disabled:opacity-30 shrink-0"
            >
              {copied === totalDisplay ? (
                <Check className="w-4 h-4 text-green-600 dark:text-green-400" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      </div>

      {total != null && (
        <div className="text-[11px] text-muted-foreground bg-secondary/50 rounded-lg px-3 py-2 mt-3 font-mono">
          {fmtNumUpTo(quantity, 4)} × {cur.symbol} {fmtNum(unitPrice)} = {totalDisplay}
        </div>
      )}

      <div className="mt-2">
        <ShareWhatsAppButton
          text={shareText}
          className="w-full py-2 bg-secondary text-foreground border border-border hover:bg-secondary/80"
        />
      </div>
    </div>
  );
}