import { Image } from "@/components/ui/image";
import InstallButton from "./InstallButton";

const LOGO_URL =
  "https://media.base44.com/images/public/6ac0fc28989c2134a557b9fd/fd74ab23c_JGZ_LOGO__500_x_500_px_-removebg-preview.ico";

export default function Footer() {
  return (
    <footer className="mt-8 pt-6 border-t border-border flex flex-col items-center gap-3">
      <div className="flex items-center gap-2">
        <div className="h-5 w-5 rounded-md overflow-hidden dark:bg-white/90">
          <Image
            src={LOGO_URL}
            alt="JGZ"
            className="h-full w-full object-contain"
          />
        </div>
        <span className="text-xs text-muted-foreground">
          Hecho por Juan Gerardo Zubillaga
        </span>
      </div>
      <InstallButton />
    </footer>
  );
}