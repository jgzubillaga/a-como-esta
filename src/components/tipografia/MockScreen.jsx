import { ChartNoAxesCombined, Calculator, History, HandCoins } from "lucide-react";

const RATES = [
  { label: "Dólar BCV", value: "321,45" },
  { label: "Euro BCV", value: "372,80" },
];

const NAV = [
  { label: "Tasa", Icon: ChartNoAxesCombined, active: true },
  { label: "Calculadora", Icon: Calculator },
  { label: "Historial", Icon: History },
  { label: "Ñereñere", Icon: HandCoins },
];

export default function MockScreen({ fontFamily }) {
  return (
    <div
      style={{ fontFamily, fontVariantNumeric: "tabular-nums" }}
      className="bg-background text-foreground"
    >
      <header className="flex items-center justify-between gap-2 leading-none">
        <h1 className="text-[17px] tracking-wide text-heading">¿A cómo está?</h1>
        <p className="text-[17px] text-muted-foreground">02 DIC 2026</p>
      </header>

      <div className="mt-3 rounded-2xl bg-card border border-border divide-y divide-border">
        {RATES.map((r) => (
          <div key={r.label} className="flex items-center justify-between gap-3 px-4 py-3">
            <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
              {r.label}
            </span>
            <div className="text-right leading-tight shrink-0">
              <span className="text-[11px] font-medium text-muted-foreground mr-0.5">Bs</span>
              <span className="text-[19px] font-bold text-figure">{r.value}</span>
            </div>
          </div>
        ))}

        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
            Fuentes
          </span>
          <div className="flex gap-1.5">
            {["Binance P2P", "Paralelo"].map((s) => (
              <span
                key={s}
                className="text-[10px] font-semibold uppercase tracking-wide rounded-full bg-muted px-2 py-1 text-muted-foreground"
              >
                {s}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-3 rounded-2xl bg-muted border border-border px-4 py-3 flex items-center justify-between gap-3">
        <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
          Brecha cambiaria
        </span>
        <span className="text-[22px] font-bold text-primary">8,4%</span>
      </div>

      <div className="mt-4 flex justify-around items-center border-t border-border pt-2">
        {NAV.map(({ label, Icon, active }) => (
          <div key={label} className="flex flex-col items-center gap-1">
            <Icon className={`w-5 h-5 ${active ? "text-primary" : "text-muted-foreground"}`} />
            <span
              className={`text-[10px] uppercase tracking-wide ${
                active ? "text-primary font-semibold" : "text-muted-foreground"
              }`}
            >
              {label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}