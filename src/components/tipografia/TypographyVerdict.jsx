const VERDICTS = [
  {
    name: "Baumans",
    tag: "Actual · 1 peso (400)",
    text: "Aporta carácter y un encabezado inconfundible, pero al tener un solo peso la jerarquía depende del tamaño y del color, y el navegador simula la negrita. Sus cifras geométricas pierden alineación y precisión en columnas de números, y en el PDF solo existe la regular.",
  },
  {
    name: "Manrope",
    tag: "Variable 200–800",
    text: "Moderna y geométrica, con cifras de trazo cerrado que se leen bien en tamaño grande. En etiquetas de 11 px en mayúsculas se ve algo estrecha, y sus cifras son proporcionales: la alineación vertical depende del ajuste manual.",
  },
  {
    name: "DM Sans",
    tag: "Variable 100–1000",
    text: "Muy limpia y legible, con un punto orgánico agradable. Rinde mejor en textos y etiquetas pequeñas que en cifras protagonistas, donde resulta algo menos rotunda que Manrope o Inter.",
  },
  {
    name: "Plus Jakarta Sans",
    tag: "Variable 200–800",
    text: "El mejor equilibrio entre personalidad y sobriedad: encabezado con carácter, cifras sólidas y buen comportamiento en tamaños pequeños. Es la que más se acerca a la identidad buscada sin perder legibilidad.",
  },
  {
    name: "Inter",
    tag: "Variable 100–900 · tabulares",
    text: "Diseñada para interfaces y datos: cifras claras, decimales inconfundibles y cifras tabulares nativas. En el encabezado es la más neutra, con menos personalidad de marca, y es la más 'bancaria' de las cuatro.",
  },
];

export default function TypographyVerdict() {
  return (
    <div className="space-y-2">
      {VERDICTS.map((v) => (
        <div key={v.name} className="rounded-xl border border-border px-3 py-2.5">
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-[13px] font-semibold">{v.name}</p>
            <span className="text-[10px] uppercase tracking-wide text-muted-foreground text-right">
              {v.tag}
            </span>
          </div>
          <p className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground">{v.text}</p>
        </div>
      ))}
    </div>
  );
}