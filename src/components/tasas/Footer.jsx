import { Link } from "react-router-dom";
import { Image } from "@/components/ui/image";
import InstallButton from "./InstallButton";
import { dailyMessage } from "@/lib/dailyMessage";

const LOGO_URL =
  "https://media.base44.com/images/public/6ac0fc28989c2134a557b9fd/fd74ab23c_JGZ_LOGO__500_x_500_px_-removebg-preview.ico";

const CARORA_LOGO_URL =
  "https://media.base44.com/images/public/6ac0fc28989c2134a557b9fd/cca5cd333_4.png";

export default function Footer() {
  const message = dailyMessage();

  return (
    <footer className="mt-2 flex flex-col items-center gap-1.5">
      <InstallButton />

      <div className="w-full border-t border-border pt-1.5 flex flex-col items-center gap-1">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-md overflow-hidden dark:bg-white/90">
            <Image
              src={LOGO_URL}
              alt="JGZ"
              className="h-full w-full object-contain"
            />
          </div>
          <img
            src={CARORA_LOGO_URL}
            alt="Carora"
            className="h-8 w-8 opacity-80 object-contain"
          />
        </div>

        <p className="px-4 text-center text-[11px] italic leading-relaxed text-muted-foreground">
          {message.text}
          {message.source && (
            <span className="not-italic opacity-70"> — {message.source}</span>
          )}
        </p>

        <nav className="flex items-center gap-1 pb-1">
          <Link
            to="/acerca-de"
            className="inline-flex items-center min-h-[44px] px-2 text-[12px] font-medium text-muted-foreground hover:text-primary transition-colors"
          >
            Acerca de
          </Link>
          <span className="text-muted-foreground/40 text-[12px]">·</span>
          <Link
            to="/contacto"
            className="inline-flex items-center min-h-[44px] px-2 text-[12px] font-medium text-muted-foreground hover:text-primary transition-colors"
          >
            Contacto
          </Link>
        </nav>
      </div>
    </footer>
  );
}