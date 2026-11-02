import { fmtBs, fmtFecha, todayLabel } from "./format";
import { withStamp } from "./share";
import { sendRatesPdf } from "@/lib/quotePdf";
import ShareWhatsAppButton from "./ShareWhatsAppButton";
import SharePdfButton from "./SharePdfButton";

function buildRows(data) {
  const usd = data?.usd;
  const eur = data?.eur;
  const val = (v) => (v != null ? fmtBs(v) : "Pendiente");

  return [
    {
      label: "Dólar BCV — vigente",
      sub: fmtFecha(usd?.vigenteFecha),
      value: val(usd?.vigente),
    },
    {
      label: "Dólar BCV — próximo día hábil",
      sub: usd?.proxima != null ? fmtFecha(usd?.proximaFecha) : "Pendiente de publicación",
      value: val(usd?.proxima),
    },
    {
      label: "Euro BCV — vigente",
      sub: fmtFecha(eur?.vigenteFecha),
      value: val(eur?.vigente),
    },
    {
      label: "Euro BCV — próximo día hábil",
      sub: eur?.proxima != null ? fmtFecha(eur?.proximaFecha) : "Pendiente de publicación",
      value: val(eur?.proxima),
    },
    {
      label: "Tasa Binance",
      sub:
        usd?.p2p?.buy != null && usd?.p2p?.sell != null
          ? `Compra ${fmtBs(usd.p2p.buy)} · Venta ${fmtBs(usd.p2p.sell)}`
          : "",
      value: val(usd?.p2p?.median),
    },
  ];
}

export default function RatesShare({ data }) {
  const rows = buildRows(data);
  const note =
    data?.usd?.brecha != null
      ? `Brecha BCV vs Binance: ${data.usd.brecha.toFixed(2)}%`
      : "";

  const text = [
    `¿A cómo está? · ${todayLabel()}`,
    ...rows.map((r) => `${r.label}: ${r.value}`),
    note,
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <div className="grid grid-cols-2 gap-2 pt-0.5">
      <ShareWhatsAppButton
        text={text}
        className="py-2.5 bg-secondary text-foreground border border-border hover:bg-secondary/80"
      />
      <SharePdfButton onSend={() => sendRatesPdf(withStamp({ rows, note }))} />
    </div>
  );
}