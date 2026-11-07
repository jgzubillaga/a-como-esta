import { RefreshCw, AlertTriangle, CalendarClock, Clock } from "lucide-react";
import { fmtRate, fmtFecha, fmtTime } from "./format";
import RateLogo from "./RateLogo";
import RatesShare from "./RatesShare";

function FreshnessBadge({ desdeCache, stale }) {
  if (!desdeCache && !stale) return null;
  const label = desdeCache ? "Caché" : "Antiguo";
  return (
    <span className="inline-flex items-center gap-0.5 text-[9px] font-medium text-alert bg-alert/10 border border-alert/25 px-1.5 py-0.5 rounded-full">
      <AlertTriangle className="w-2.5 h-2.5" />
      {label}
    </span>
  );
}

function MetaRow({ left, right, desdeCache, stale }) {
  return (
    <div className="flex items-center justify-between gap-2 mt-1 pt-1 border-t border-border">
      <span className="text-[10px] text-muted-foreground truncate">{left}</span>
      <span className="flex items-center gap-1 shrink-0">
        <FreshnessBadge desdeCache={desdeCache} stale={stale} />
        <span className="text-[10px] text-muted-foreground tabular-nums flex items-center gap-0.5">
          <Clock className="w-2.5 h-2.5" />
          {right}
        </span>
      </span>
    </div>
  );
}

function BcvCard({ title, d }) {
  const value = d?.vigente;
  const fecha = d?.vigenteFecha;
  const desdeCache = !!d?.bcvDesdeCache;
  const stale = !!d?.bcvStale;

  const left = `${d?.bcvFuente || "BCV"} · vigente ${fmtFecha(fecha)}`;
  const right = desdeCache
    ? `leído ${fmtTime(d?.bcvActualizado)}`
    : `consultado ${fmtTime(d?.bcvConsultado)}`;

  return (
    <div className="bg-card rounded-xl px-3 py-2 border border-border">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <RateLogo type="bcv" className="h-6 w-6" />
          <div className="min-w-0">
            <div className="text-xs font-medium truncate">{title}</div>
            <div className="text-[10px] text-muted-foreground">{fmtFecha(fecha)}</div>
          </div>
        </div>
        <div className="text-right shrink-0">
          <div className="text-2xl font-extrabold tabular-nums text-figure leading-tight">
            <span className="text-xs text-muted-foreground font-medium mr-0.5">Bs.</span>
            {fmtRate(value)}
          </div>
        </div>
      </div>
      <MetaRow left={left} right={right} desdeCache={desdeCache} stale={stale && !desdeCache} />
    </div>
  );
}

function BinanceCard({ p2p }) {
  const desdeCache = !!p2p?.desdeCache;
  return (
    <div className="bg-card rounded-xl px-3 py-2 border border-border">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <RateLogo type="binance" className="h-6 w-6" />
          <div className="min-w-0">
            <div className="text-xs font-medium truncate">Tasa Binance P2P</div>
            <div className="text-[10px] text-muted-foreground">USDT / VES</div>
          </div>
        </div>
        <div className="text-right shrink-0">
          <div className="text-2xl font-extrabold tabular-nums text-figure leading-tight">
            <span className="text-xs text-muted-foreground font-medium mr-0.5">Bs.</span>
            {fmtRate(p2p?.median)}
          </div>
        </div>
      </div>

      {p2p?.buy != null && p2p?.sell != null && (
        <div className="flex items-center justify-between mt-1.5 pt-1.5 border-t border-border">
          <span className="text-[10px] font-medium text-info">Compra</span>
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold tabular-nums text-figure">
              Bs. {fmtRate(p2p.buy)}
            </span>
            <span className="text-[10px] font-medium text-info">Venta</span>
            <span className="text-xs font-bold tabular-nums text-figure">
              Bs. {fmtRate(p2p.sell)}
            </span>
          </div>
        </div>
      )}

      <MetaRow
        left={p2p?.fuente || "Binance P2P"}
        right={`${desdeCache ? "leído" : "act."} ${fmtTime(p2p?.actualizado)}`}
        desdeCache={desdeCache}
        stale={!!p2p?.stale && !desdeCache}
      />
    </div>
  );
}

function BinanceUnavailable() {
  return (
    <div className="bg-card rounded-xl px-3 py-2 border border-border border-dashed flex items-center gap-2">
      <AlertTriangle className="w-4 h-4 text-alert shrink-0" />
      <div className="min-w-0">
        <div className="text-xs font-medium">Binance P2P no disponible</div>
        <div className="text-[10px] text-muted-foreground">
          No se muestra otra tasa en su lugar.
        </div>
      </div>
    </div>
  );
}

function ParaleloCard({ detalle }) {
  const desdeCache = !!detalle?.desdeCache;
  return (
    <div className="bg-card rounded-xl px-3 py-2 border border-border">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-6 h-6 rounded-md bg-info/15 flex items-center justify-center shrink-0">
            <span className="text-[10px] font-bold text-info">P</span>
          </div>
          <div className="min-w-0">
            <div className="text-xs font-medium truncate">Tasa paralelo</div>
            <div className="text-[10px] text-muted-foreground">USD / VES</div>
          </div>
        </div>
        <div className="text-right shrink-0">
          <div className="text-2xl font-extrabold tabular-nums text-figure leading-tight">
            <span className="text-xs text-muted-foreground font-medium mr-0.5">Bs.</span>
            {fmtRate(detalle?.value)}
          </div>
        </div>
      </div>
      <MetaRow
        left={detalle?.fuente || "Mercado paralelo"}
        right={`${desdeCache ? "leído" : "act."} ${fmtTime(detalle?.actualizado)}`}
        desdeCache={desdeCache}
        stale={!!detalle?.stale && !desdeCache}
      />
    </div>
  );
}

function BcvMananaCard({ title, d }) {
  const value = d?.proxima;
  const fecha = d?.proximaFecha;

  return (
    <div className="bg-secondary/40 rounded-xl px-3 py-2 border border-border">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <CalendarClock className="w-5 h-5 text-info shrink-0" />
          <div className="min-w-0">
            <div className="text-xs font-medium truncate">{title}</div>
            <div className="text-[10px] text-muted-foreground">
              {value != null ? fmtFecha(fecha) : "Pendiente de publicación"}
            </div>
          </div>
        </div>
        <div className="text-right shrink-0">
          {value != null ? (
            <div className="text-xl font-extrabold tabular-nums text-figure leading-tight">
              <span className="text-xs text-muted-foreground font-medium mr-0.5">Bs.</span>
              {fmtRate(value)}
            </div>
          ) : (
            <div className="text-[11px] text-muted-foreground italic">Pendiente</div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function TasasTab({ data, loading, error, updatedTime, onRefresh }) {
  const usd = data?.usd;
  const p2p = usd?.p2p;
  const paralelo = usd?.paraleloDetalle;

  return (
    <div className="space-y-1.5">
      <BcvCard title="Dólar oficial BCV — Vigente" d={usd} />
      <BcvMananaCard title="Dólar BCV — Próximo día hábil" d={usd} />
      <BcvCard title="Euro oficial BCV — Vigente" d={data?.eur} />
      <BcvMananaCard title="Euro BCV — Próximo día hábil" d={data?.eur} />

      {p2p ? <BinanceCard p2p={p2p} /> : <BinanceUnavailable />}
      {paralelo?.value != null && <ParaleloCard detalle={paralelo} />}

      {usd?.brecha != null && (
        <div className="bg-secondary/40 border border-border rounded-lg px-3 py-1 flex items-center justify-between">
          <span className="text-[11px] text-secondary-foreground/80">
            {usd.brechaLabel || "Brecha BCV vs Binance P2P"}
          </span>
          <span className="text-xs font-bold tabular-nums text-info">
            {usd.brecha.toFixed(2)}%
          </span>
        </div>
      )}

      <div className="flex items-center justify-between pt-0.5">
        <span className="text-[11px] font-bold text-primary">{updatedTime}</span>
        <button
          onClick={onRefresh}
          disabled={loading}
          className="flex items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-primary transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-3 h-3 ${loading ? "animate-spin" : ""}`} />
          Actualizar
        </button>
      </div>

      <RatesShare data={data} />

      {error && (
        <p className="text-[11px] font-medium text-alert">
          No se pudo actualizar. Reintentando…
        </p>
      )}
    </div>
  );
}