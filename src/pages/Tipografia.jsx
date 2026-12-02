import { useEffect, useState } from "react";
import MockScreen from "@/components/tipografia/MockScreen";
import TypographyTable from "@/components/tipografia/TypographyTable";
import TypographyVerdict from "@/components/tipografia/TypographyVerdict";

const FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=DM+Sans:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@400;500;600;700;800&display=swap";

const OPTIONS = [
  {
    key: "baumans",
    letter: "0",
    name: "Baumans",
    role: "Referencia actual",
    family: "'Baumans', sans-serif",
    note: "Un solo peso. La negrita la simula el navegador.",
  },
  {
    key: "manrope",
    letter: "A",
    name: "Manrope",
    role: "Geométrica y elegante",
    family: "'Manrope', sans-serif",
    note: "Pesos reales 400 · 500 · 700.",
  },
  {
    key: "dm-sans",
    letter: "B",
    name: "DM Sans",
    role: "Limpia y natural",
    family: "'DM Sans', sans-serif",
    note: "Pesos reales 400 · 500 · 700.",
  },
  {
    key: "jakarta",
    letter: "C",
    name: "Plus Jakarta Sans",
    role: "Contemporánea con carácter",
    family: "'Plus Jakarta Sans', sans-serif",
    note: "Pesos reales 400 · 500 · 700.",
  },
  {
    key: "inter",
    letter: "D",
    name: "Inter",
    role: "Sobria y financiera",
    family: "'Inter', sans-serif",
    note: "Pesos reales 400 · 500 · 700.",
  },
];

const NEUTRAL = "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif";

export default function Tipografia() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = FONTS_HREF;
    link.onload = () => setReady(true);
    document.head.appendChild(link);
    return () => link.remove();
  }, []);

  return (
    <div className="min-h-screen bg-background" style={{ fontFamily: NEUTRAL }}>
      <div className="max-w-5xl mx-auto px-4 py-6">
        <header className="mb-5">
          <p className="text-[10px] uppercase tracking-[0.2em] text-primary font-semibold">
            Prototipo de evaluación
          </p>
          <h1 className="mt-1 text-[22px] font-bold text-heading">
            Comparación tipográfica · ¿A cómo está?
          </h1>
          <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">
            Misma pantalla, mismos textos, tamaños y colores. La única variable es la familia
            tipográfica. No se modificó ninguna vista de la app publicada.
          </p>
          {!ready && (
            <p className="mt-2 text-[11px] text-muted-foreground">Cargando tipografías…</p>
          )}
        </header>

        <div className="grid gap-4 md:grid-cols-2">
          {OPTIONS.map((o) => (
            <section key={o.key} className="rounded-2xl border border-border bg-card p-3">
              <div className="flex items-baseline justify-between gap-2 px-1">
                <p className="text-[12px] font-bold text-heading">
                  {o.letter}. {o.name}
                </p>
                <span className="text-[10px] uppercase tracking-wide text-muted-foreground text-right">
                  {o.role}
                </span>
              </div>
              <div className="mt-2 rounded-xl border border-border p-4">
                <MockScreen fontFamily={o.family} />
              </div>
              <p className="mt-2 px-1 text-[10.5px] text-muted-foreground">{o.note}</p>
            </section>
          ))}
        </div>

        <section className="mt-8">
          <h2 className="text-[15px] font-bold text-heading mb-2">
            Evaluación técnica y visual
          </h2>
          <TypographyVerdict />
        </section>

        <section className="mt-8">
          <h2 className="text-[15px] font-bold text-heading mb-2">
            Puntuación comparativa (1 a 10)
          </h2>
          <TypographyTable />
          <p className="mt-2 text-[11px] text-muted-foreground">
            Se aplicó <span className="font-semibold">font-variant-numeric: tabular-nums</span> en
            las cinco opciones: donde la familia no incluye cifras tabulares, los números siguen
            siendo proporcionales y se desalinean al cambiar de dígito.
          </p>
        </section>

        <section className="mt-8 rounded-2xl border border-border bg-muted/40 p-4">
          <h2 className="text-[15px] font-bold text-heading mb-2">Recomendación</h2>
          <p className="text-[12.5px] leading-relaxed text-foreground">
            Una sola familia para toda la app:{" "}
            <span className="font-bold text-primary">Plus Jakarta Sans</span>, con 600 o 700 en las
            cifras y 500 en etiquetas. Es la que mejor combina elegancia, limpieza y personalidad
            sin perder legibilidad, y ya viene cargada en el proyecto como respaldo. Si el criterio
            decisivo fueran solo los números, <span className="font-semibold">Inter</span> es la más
            precisa por sus cifras tabulares nativas y su lectura financiera, a costa de un
            encabezado más neutro.
          </p>
          <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">
            No recomiendo combinar dos familias: la app es pequeña y muy densa en cifras, y mezclar
            suma ruido sin ganar legibilidad. Si aun así quisieras combinarlas, la única mezcla
            razonable es Plus Jakarta Sans para títulos y etiquetas con Inter solo en los valores
            grandes.
          </p>
          <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">
            Las cuatro candidatas existen en TTF en Google Fonts y se pueden incrustar en el PDF
            actual; a diferencia de Baumans, habría que cargar Regular y Bold.
          </p>
        </section>
      </div>
    </div>
  );
}