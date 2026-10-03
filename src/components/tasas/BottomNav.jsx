import { TrendingUp, Calculator, Coins } from "lucide-react";

const tabs = [
  { id: "tasas", label: "Tasas", icon: TrendingUp },
  { id: "calc", label: "Calculadora", icon: Calculator },
  { id: "nere", label: "Ñereñere", icon: Coins, accent: true },
];

export default function BottomNav({ tab, setTab }) {
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-t border-border"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="max-w-md mx-auto flex justify-around items-center h-16 px-4">
        {tabs.map(({ id, label, icon: Icon, accent }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              onClick={() => setTab(id)}
              className="flex flex-col items-center gap-1"
            >
              {accent ? (
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                  <Icon className="w-4 h-4 text-primary-foreground" />
                </div>
              ) : (
                <Icon
                  className={`w-5 h-5 ${active ? "text-primary" : "text-muted-foreground"}`}
                />
              )}
              <span
                className={`text-[10px] font-medium uppercase tracking-wide ${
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