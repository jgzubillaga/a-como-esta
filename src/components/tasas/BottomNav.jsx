import { ChartNoAxesCombined, Calculator, History, HandCoins } from "lucide-react";

const tabs = [
  { id: "tasas", label: "Tasa", icon: ChartNoAxesCombined },
  { id: "calc", label: "Calculadora", icon: Calculator },
  { id: "historial", label: "Historial", icon: History },
  { id: "nere", label: "Ñereñere", icon: HandCoins, accent: true },
];

export default function BottomNav({ tab, setTab }) {
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-t border-border"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="max-w-md mx-auto flex justify-around items-center h-16 px-2">
        {tabs.map(({ id, label, icon: Icon, accent }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              onClick={() => setTab(id)}
              aria-current={active ? "page" : undefined}
              className="flex flex-col items-center justify-center gap-1 flex-1 min-h-[56px] py-1"
            >
              {accent ? (
                <div className={`w-8 h-8 rounded-full bg-primary flex items-center justify-center ${active ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : ""}`}>
                  <Icon className="w-4 h-4 text-primary-foreground" />
                </div>
              ) : (
                <Icon
                  className={`w-5 h-5 ${active ? "text-primary" : "text-muted-foreground"}`}
                />
              )}
              <span
                className={`font-heading text-[9px] min-[360px]:text-[10px] uppercase tracking-wide whitespace-nowrap ${
                  active ? "text-primary" : "text-muted-foreground"
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}