import { Link } from "react-router-dom";
import PageShell from "@/components/paginas/PageShell";

function Section({ title, children }) {
  return (
    <section className="space-y-1.5">
      <h2 className="font-heading text-[13px] uppercase tracking-[0.14em] text-primary">
        {title}
      </h2>
      <div className="space-y-2 text-[13px] leading-relaxed text-muted-foreground">
        {children}
      </div>
    </section>
  );
}

export default function About() {
  return (
    <PageShell title="Acerca de">
      <article className="space-y-5">
        <header className="space-y-1">
          <h1 className="font-heading text-[22px] font-extrabold leading-tight text-heading">
            Acerca de ¿A cómo está?
          </h1>
          <p className="text-[12px] text-muted-foreground">
            Tasas de referencia del dólar y el euro en Venezuela, claras y al día.
          </p>
        </header>

        <Section title="Qué hace la app">
          <p>
            ¿A cómo está? reúne en una sola pantalla las tasas que se necesitan a
            diario en Venezuela: la tasa oficial del BCV para el dólar y para el
            euro, tanto la vigente como la ya publicada para el próximo día hábil,
            el promedio del dólar en el mercado P2P de Binance y una referencia del
            mercado paralelo. Además calcula la brecha entre la tasa oficial y el
            mercado, convierte montos en ambas direcciones con una calculadora,
            permite revisar la evolución con gráficos y promedios históricos, y
            estima el Ñereñere a partir del promedio entre el BCV del dólar y el
            del euro. Todo se puede compartir por WhatsApp o como PDF.
          </p>
        </Section>

        <Section title="Para quién es">
          <p>
            Para quien vive en Venezuela y cobra, ahorra o paga en divisas. Para
            comerciantes que fijan precios todos los días, profesionales
            independientes que facturan en dólares, familias que envían o reciben
            remesas y contadores que necesitan una referencia ordenada. No hace
            falta crear una cuenta para consultar: la información está disponible
            al abrir la aplicación, y no hay publicidad ni registro obligatorio.
          </p>
        </Section>

        <Section title="Quién lo hace">
          <p>
            Es un proyecto independiente, hecho y mantenido en Venezuela por un
            desarrollador venezolano, sin publicidad ni fines comerciales. Nació de
            la necesidad cotidiana de tener las tasas a mano sin abrir cinco sitios
            distintos, y se actualiza a medida que cambian las fuentes y las
            necesidades de quienes lo usan. Puedes encontrarlo en
            acomoestapp.com y escribir directamente desde la página de contacto.
          </p>
        </Section>

        <Section title="De dónde vienen los datos">
          <p>
            Las tasas oficiales se consultan en las publicaciones del Banco Central
            de Venezuela y el mercado P2P en Binance. Cuando una fuente no responde,
            la app lo indica con claridad en lugar de mostrar un valor inventado.
            Los datos se ofrecen como referencia y no sustituyen la tasa oficial
            publicada por el ente emisor.
          </p>
        </Section>

        <div className="rounded-2xl bg-muted border border-border p-4 space-y-2">
          <p className="text-[13px] font-semibold text-foreground">
            ¿Encontraste un error o tienes una sugerencia?
          </p>
          <p className="text-[12px] leading-relaxed text-muted-foreground">
            Escríbenos y lo revisamos. También puedes reportar una tasa
            desactualizada.
          </p>
          <Link
            to="/contact"
            className="inline-flex items-center justify-center min-h-[44px] px-4 rounded-full bg-primary text-primary-foreground text-[13px] font-semibold"
          >
            Ir a contacto
          </Link>
        </div>
      </article>
    </PageShell>
  );
}