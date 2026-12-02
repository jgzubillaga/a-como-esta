const HEADS = ["Baumans", "Manrope", "DM Sans", "Plus Jakarta", "Inter"];

const CRITERIA = [
  { label: "Cifras grandes", scores: [5, 8, 7, 9, 10] },
  { label: "Claridad de decimales", scores: [4, 8, 7, 8, 9] },
  { label: "Diferenciación entre números", scores: [4, 8, 7, 8, 9] },
  { label: "Etiquetas pequeñas", scores: [4, 7, 8, 8, 9] },
  { label: "Encabezado", scores: [7, 8, 7, 9, 7] },
  { label: "Equilibrio títulos / textos / cifras", scores: [3, 8, 8, 9, 8] },
  { label: "Personalidad visual", scores: [8, 8, 7, 9, 6] },
  { label: "Confianza financiera", scores: [5, 8, 8, 8, 9] },
  { label: "Cifras tabulares", scores: [2, 7, 7, 8, 10] },
];

const AVERAGES = [4.7, 7.8, 7.3, 8.4, 8.6];

export default function TypographyTable() {
  return (
    <div className="overflow-x-auto rounded-2xl border border-border">
      <table className="w-full text-[12px] border-collapse">
        <thead>
          <tr className="bg-muted/60">
            <th className="text-left font-semibold px-3 py-2 whitespace-nowrap">Criterio</th>
            {HEADS.map((h) => (
              <th key={h} className="font-semibold px-2 py-2 whitespace-nowrap text-center">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {CRITERIA.map((row) => {
            const best = Math.max(...row.scores);
            return (
              <tr key={row.label} className="border-t border-border">
                <td className="px-3 py-2 text-muted-foreground">{row.label}</td>
                {row.scores.map((s, i) => (
                  <td
                    key={HEADS[i]}
                    className={`px-2 py-2 text-center tabular-nums ${
                      s === best ? "font-bold text-primary" : "text-foreground"
                    }`}
                  >
                    {s}
                  </td>
                ))}
              </tr>
            );
          })}
          <tr className="border-t-2 border-border bg-muted/40">
            <td className="px-3 py-2 font-semibold">Promedio</td>
            {AVERAGES.map((avg, i) => (
              <td
                key={HEADS[i]}
                className={`px-2 py-2 text-center font-bold tabular-nums ${
                  avg === Math.max(...AVERAGES) ? "text-primary" : "text-foreground"
                }`}
              >
                {avg.toFixed(1)}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}