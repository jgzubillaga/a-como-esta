import { useState } from "react";
import { base44 } from "@/api/base44Client";
import PageShell from "@/components/paginas/PageShell";
import { Check } from "lucide-react";

const fieldClass =
  "w-full min-h-[48px] rounded-xl bg-card border border-border px-3.5 py-3 text-[16px] text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-primary";

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email.trim() || !form.message.trim()) {
      setError("Escribe tu correo y tu mensaje para poder responderte.");
      return;
    }
    setSending(true);
    setError("");
    try {
      await base44.entities.ContactMessage.create({
        name: form.name.trim(),
        email: form.email.trim(),
        message: form.message.trim(),
      });
      setSent(true);
    } catch {
      setError("No se pudo enviar el mensaje. Inténtalo de nuevo.");
    } finally {
      setSending(false);
    }
  };

  return (
    <PageShell title="Contacto">
      <article className="space-y-5">
        <header className="space-y-1">
          <h1 className="font-heading text-[22px] font-extrabold leading-tight text-heading">
            Contacto
          </h1>
          <p className="text-[13px] leading-relaxed text-muted-foreground">
            Escríbenos si detectas una tasa desactualizada, un error de cálculo o
            quieres sugerir una función nueva. Leemos todos los mensajes y
            respondemos al correo que dejes en el formulario.
          </p>
        </header>

        {sent ? (
          <div className="rounded-2xl bg-card border border-border p-5 space-y-2 text-center">
            <span className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-primary/10 text-primary">
              <Check className="w-5 h-5" />
            </span>
            <p className="text-[14px] font-semibold text-foreground">
              Mensaje enviado
            </p>
            <p className="text-[12px] leading-relaxed text-muted-foreground">
              Gracias por escribir. Revisaremos tu mensaje y responderemos al correo
              que indicaste.
            </p>
            <button
              onClick={() => {
                setSent(false);
                setForm({ name: "", email: "", message: "" });
              }}
              className="min-h-[44px] px-4 rounded-full bg-muted border border-border text-[13px] font-medium text-foreground"
            >
              Enviar otro mensaje
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="space-y-1.5">
              <label htmlFor="name" className="text-[12px] font-medium text-foreground">
                Nombre
              </label>
              <input
                id="name"
                type="text"
                autoComplete="name"
                value={form.name}
                onChange={update("name")}
                placeholder="Tu nombre"
                className={fieldClass}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="email" className="text-[12px] font-medium text-foreground">
                Correo electrónico
              </label>
              <input
                id="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                value={form.email}
                onChange={update("email")}
                placeholder="tucorreo@ejemplo.com"
                className={fieldClass}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="message" className="text-[12px] font-medium text-foreground">
                Mensaje
              </label>
              <textarea
                id="message"
                rows={5}
                value={form.message}
                onChange={update("message")}
                placeholder="Cuéntanos qué necesitas"
                className={`${fieldClass} resize-none`}
              />
            </div>

            {error && (
              <p className="text-[12px] font-medium text-alert">{error}</p>
            )}

            <button
              type="submit"
              disabled={sending}
              className="w-full min-h-[48px] rounded-full bg-primary text-primary-foreground text-[14px] font-semibold disabled:opacity-60"
            >
              {sending ? "Enviando…" : "Enviar mensaje"}
            </button>

            <p className="text-[11px] leading-relaxed text-muted-foreground text-center">
              Usamos tu correo solo para responderte.
            </p>
          </form>
        )}
      </article>
    </PageShell>
  );
}