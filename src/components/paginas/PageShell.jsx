import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function PageShell({ title, children }) {
  useEffect(() => {
    const previous = document.title;
    if (title) document.title = `${title} · ¿A cómo está?`;
    return () => {
      document.title = previous;
    };
  }, [title]);

  return (
    <div className="app-viewport bg-background text-foreground font-body">
      <div className="max-w-md mx-auto px-4 pt-[calc(0.75rem_+_env(safe-area-inset-top))] pb-[calc(2rem_+_env(safe-area-inset-bottom))]">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 min-h-[44px] -ml-1 pr-2 text-[12px] font-medium text-muted-foreground hover:text-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver a las tasas
        </Link>
        {children}
      </div>
    </div>
  );
}