import { AlertTriangle } from "lucide-react";
import { fmtRate } from "./format";

const TONES = {
  emerald: "bg-primary/10 text-primary",
  teal: "bg-info/10 text-info",
  gold: "bg-secondary/60 text-heading",
  gray: "bg-muted text-muted-foreground",
  plain: "bg-card border border-border",
};

export default function RateRow({
  label,
  sub,
  value,
  symbol,
  icon,
  tone = "emerald",
  desdeCache,
  stale,
  muted,
}) {
  return (
    <div
      className={`flex items-center gap-2.5 min-[360px]:gap-3 px-3.5 min-[360px]:px-4 py-3 ${
        muted ? "bg-muted/50" : ""
      }`}
    >
      <span
        className={`w-8 h-8 min-[360px]:w-9 min-[360px]:h-9 rounded-full overflow-hidden flex items-center justify-center shrink-0 text-[15px] font-semibold ${TONES[tone]}`}
      >
        {icon || symbol}
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="text-[13px] font-semibold truncate">{label}</span>
          {(desdeCache || stale) && (
            <span className="inline-flex items-center gap-0.5 text-[9px] font-semibold text-alert bg-alert/10 px-1.5 py-0.5 rounded-full shrink-0">
              <AlertTriangle className="w-2.5 h-2.5" />
              {desdeCache ? "Caché" : "Antiguo"}
            </span>
          )}
        </div>
        <p className="text-[11px] text-muted-foreground truncate">{sub}</p>
      </div>

      {value != null ? (
        <div className="text-right shrink-0 leading-tight whitespace-nowrap">
          <span className="text-[11px] font-medium text-muted-foreground mr-0.5">Bs</span>
          <span className="text-[19px] font-bold tabular-nums text-figure">
            {fmtRate(value)}
          </span>
        </div>
      ) : (
        <span className="text-[11px] font-medium text-muted-foreground shrink-0">Pendiente</span>
      )}
    </div>
  );
}